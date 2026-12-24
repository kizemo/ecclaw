'use strict';

/**
 * E4 链接企划流水线核心（纯 Node CJS，零宿主依赖）。
 *
 * 覆盖：两表解析清洗 → 三源类目投票 → 成本估算/确认门 → 作业状态机
 *       → 模型批处理（关键词拆解 / 词根需求分类 / 售卖企划）→ linkmatrix 20 列清单
 *       → 人工复核（类目更正 / 分页保留排除 / 重编号封签）→ 导出请求 / EC_LINK_PLAN_V1。
 *
 * 约束：
 * - 不访问网络、不读写文件、不读时钟以外状态（时钟由调用方通过 now 注入）；
 * - 对上游 linkmatrix.cjs / linkmatrix-category.cjs 只读调用，不修改其文件；
 * - 非法模型输出 / 错类型 / 缺失键一律抛 PlanError（code 见各函数），由 runJob 统一重试；
 * - 所有状态变更函数返回新对象（不可变），不修改入参。
 */

const lm = require('./linkmatrix.cjs');
const cat = require('./linkmatrix-category.cjs');

const PLAN_CORE_VERSION = 'E4_LINK_PLAN_V1';
const JOB_SCHEMA = 'EC_LINK_PLAN_JOB_V1';

const JOB_STATUSES = Object.freeze([
  'draft',
  'estimated',
  'running',
  'paused',
  'reviewing',
  'done',
  'failed',
  'terminated'
]);

const TRANSITIONS = Object.freeze({
  draft: Object.freeze(['estimated', 'terminated']),
  estimated: Object.freeze(['running', 'terminated']),
  running: Object.freeze(['paused', 'reviewing', 'failed', 'terminated']),
  paused: Object.freeze(['running', 'terminated']),
  reviewing: Object.freeze(['done', 'terminated']),
  done: Object.freeze([]),
  failed: Object.freeze([]),
  terminated: Object.freeze([])
});

const DEMAND_TYPES = Object.freeze(['品类', '属性', '人群', '功能', '场景', '风格', '品牌', '定制']);

const LIMITS = Object.freeze({
  pageRows: 100,
  segmentRows: 100,
  maxRows: 100,
  allRows: 20000
});

const CATEGORY_VOTE = Object.freeze({
  weights: Object.freeze({ pageCategory: 35, hotWordCategory: 35, userCategory: 30 }),
  threshold: 50
});

const DEFAULTS = Object.freeze({
  keywordBatchSize: 20,
  classifyBatchSize: 40,
  briefBatchSize: 4,
  retries: 2
});

const COLUMNS = Object.freeze(lm.LINKMATRIX_COLUMNS.slice());

const PROMPT_IDS = Object.freeze({
  keywordRoot: 'linkmatrix-keyword-root',
  demandClassify: 'linkmatrix-demand-classify',
  sellingBrief: 'linkmatrix-selling-brief'
});

const EXPORT_SCHEMA_VERSION = 'EC_LINK_PLAN_V1';

class PlanError extends Error {
  constructor(code, message) {
    super(message || code);
    this.name = 'PlanError';
    this.code = code || 'PLAN_ERROR';
  }
}

/* ------------------------------------------------------------------ */
/* 基础工具                                                            */
/* ------------------------------------------------------------------ */

function nowIso(now) {
  if (now === undefined || now === null) return new Date().toISOString();
  if (now instanceof Date) return now.toISOString();
  if (typeof now === 'number') return new Date(now).toISOString();
  if (typeof now === 'string' && now.trim()) return now.trim();
  return new Date().toISOString();
}

function clone(value) {
  if (value === undefined) return undefined;
  return JSON.parse(JSON.stringify(value));
}

function cleanText(value) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/^\uFEFF/, '').normalize('NFKC').trim();
}

function hashText(text) {
  const str = String(text === null || text === undefined ? '' : text);
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 = (h2 + c) >>> 0;
    h2 = Math.imul(h2 ^ (h2 >>> 13), 0x5bd1e995) >>> 0;
  }
  return (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
}

function chunk(list, size) {
  const out = [];
  const step = Math.max(1, Math.floor(size) || 1);
  for (let i = 0; i < list.length; i += step) out.push(list.slice(i, i + step));
  return out;
}

function toPositiveInt(value, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return Math.floor(n);
}

function clampInt(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.floor(n)));
}

function normalizeStringList(value) {
  if (Array.isArray(value)) return value.map((v) => cleanText(v)).filter(Boolean);
  if (typeof value === 'string') {
    return value
      .split(/[\n,，;；]/)
      .map((v) => cleanText(v))
      .filter(Boolean);
  }
  return [];
}

function bump(next, action, now) {
  next.revision = (Number(next.revision) || 0) + 1;
  next.updatedAt = nowIso(now);
  if (!Array.isArray(next.history)) next.history = [];
  next.history.push({ rev: next.revision, status: next.status, action, at: next.updatedAt });
  return next;
}

function requireJob(job) {
  if (!job || typeof job !== 'object' || job.schema !== JOB_SCHEMA) {
    throw new PlanError('JOB_INVALID', '任务对象无效或 schema 不匹配');
  }
}

function ensureStatus(job, expected, action) {
  if (job.status !== expected) {
    throw new PlanError('INVALID_TRANSITION', `${action} 需要状态 ${expected}，当前状态 ${job.status}`);
  }
}

/* ------------------------------------------------------------------ */
/* 表解析与清洗                                                        */
/* ------------------------------------------------------------------ */

const KNOWN_HEADER_HINTS = [
  '关键词',
  '搜索人气',
  '搜索词',
  '热词',
  '词根',
  '核心词',
  '排名',
  '搜索关键词',
  '商品名称',
  '商品链接',
  '商品图片',
  '店铺名称',
  '支付买家数',
  '收货人数',
  '店铺类型',
  '入口价格',
  '卖点',
  '数据来源',
  '商品ID',
  '词根类型',
  '出现次数'
];

function normHeader(value) {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    if (typeof value.header === 'string') return normHeader(value.header);
    if (typeof value.name === 'string') return normHeader(value.name);
    if (typeof value.title === 'string') return normHeader(value.title);
  }
  return String(value === null || value === undefined ? '' : value)
    .replace(/^\uFEFF/, '')
    .normalize('NFKC')
    .replace(/[\s\u200B-\u200D\uFEFF]+/g, '')
    .trim();
}

function cellText(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (value instanceof Date) return value.toISOString();
  return String(value).trim();
}

function fixHeaders(headers) {
  const used = new Set();
  return headers.map((raw, index) => {
    const base = raw || `列${index + 1}`;
    let name = base;
    let n = 2;
    while (used.has(name)) {
      name = `${base}_${n}`;
      n += 1;
    }
    used.add(name);
    return name;
  });
}

function headerScore(headers) {
  let score = 0;
  for (const h of headers) {
    if (!h) continue;
    if (KNOWN_HEADER_HINTS.some((hint) => h === hint || h.includes(hint))) score += 1;
  }
  return score;
}

function headerKind(headers) {
  const hasIncl = (hint) => headers.some((h) => h === hint || h.includes(hint));
  const marketFields = ['商品名称', '商品链接', '店铺名称', '排名', '入口价格', '收货人数', '卖点', '数据来源', '商品图片'];
  const marketHits = marketFields.filter(hasIncl).length;
  if (marketHits >= 2 || hasIncl('商品名称') || hasIncl('排名') || hasIncl('商品链接')) return 'market';
  if (hasIncl('词根') || hasIncl('核心词')) return 'roots';
  if (hasIncl('关键词') || hasIncl('搜索词') || hasIncl('热词')) return 'keywords';
  return 'unknown';
}

function findHeader(headers, preferred) {
  for (const hint of preferred) {
    const exact = headers.find((h) => h === hint);
    if (exact) return exact;
  }
  for (const hint of preferred) {
    const partial = headers.find((h) => h.includes(hint));
    if (partial) return partial;
  }
  return '';
}

function parseNumberLoose(value) {
  const text = cleanText(value).replace(/[+,，\s]/g, '');
  if (!text) return 0;
  const m = /^(-?\d+(?:\.\d+)?)(万|w|W|千|k|K|亿)?/.exec(text);
  if (!m) return 0;
  let n = Number(m[1]);
  if (!Number.isFinite(n)) return 0;
  if (m[2] === '万' || m[2] === 'w' || m[2] === 'W') n *= 10000;
  else if (m[2] === '千' || m[2] === 'k' || m[2] === 'K') n *= 1000;
  else if (m[2] === '亿') n *= 100000000;
  if (n < 0) n = 0;
  return Math.round(n);
}

function candidateFromSheet(sheet, index) {
  const src = sheet && typeof sheet === 'object' ? sheet : {};
  const name = typeof src.name === 'string' ? src.name : typeof src.sheetName === 'string' ? src.sheetName : '';
  const rawCols = Array.isArray(src.columns)
    ? src.columns
    : Array.isArray(src.headers)
      ? src.headers
      : null;
  const rawRows = Array.isArray(src.rows) ? src.rows : Array.isArray(src.values) ? src.values : [];
  if (!rawRows.length) {
    return {
      name,
      headers: rawCols ? fixHeaders(rawCols.map(normHeader)) : [],
      dataRows: [],
      headerRow: 0,
      index
    };
  }
  const allObjects = rawRows.every((r) => r && typeof r === 'object' && !Array.isArray(r));
  if (allObjects) {
    let headers = rawCols ? fixHeaders(rawCols.map(normHeader)) : [];
    if (!headers.length) {
      const seen = new Set();
      headers = [];
      for (const r of rawRows) {
        for (const k of Object.keys(r)) {
          const h = normHeader(k);
          if (!seen.has(h)) {
            seen.add(h);
            headers.push(h);
          }
        }
      }
      headers = fixHeaders(headers);
    }
    const dataRows = rawRows.map((r) => {
      const obj = {};
      for (const k of Object.keys(r)) obj[normHeader(k)] = r[k];
      return obj;
    });
    return { name, headers, dataRows, headerRow: 0, index };
  }
  let rows2d = rawRows.map((r) => (Array.isArray(r) ? r.map(cellText) : [cellText(r)]));
  let headers = rawCols ? fixHeaders(rawCols.map(normHeader)) : null;
  let headerRow = 0;
  if (!headers || !headers.length) {
    let best = 0;
    let bestScore = -1;
    const scan = Math.min(5, rows2d.length);
    for (let i = 0; i < scan; i++) {
      const line = fixHeaders(rows2d[i].map(normHeader));
      const score = headerScore(line);
      if (score > bestScore) {
        bestScore = score;
        best = i;
      }
    }
    headerRow = bestScore > 0 ? best : 0;
    headers = fixHeaders(rows2d[headerRow].map(normHeader));
    rows2d = rows2d.slice(headerRow + 1);
  } else if (rows2d.length) {
    // 若同时给了 columns 且首行与 columns 完全相同，视为表头行去掉
    const firstLine = rows2d[0].map(normHeader);
    if (firstLine.length === headers.length && firstLine.every((h, i) => h === headers[i])) {
      rows2d = rows2d.slice(1);
    }
  }
  const dataRows = rows2d.map((cells) => {
    const obj = {};
    for (let i = 0; i < headers.length; i++) obj[headers[i]] = cellText(cells[i]);
    return obj;
  });
  return { name, headers, dataRows, headerRow, index };
}

function sheetInputs(input) {
  if (input === null || input === undefined) return [];
  if (Array.isArray(input)) return [{ name: '', rows: input }];
  if (typeof input === 'object') {
    if (Array.isArray(input.sheets)) {
      return input.sheets.map((s, i) => (s && typeof s === 'object' ? { ...s, __index: i } : { rows: [], __index: i }));
    }
    if (
      Array.isArray(input.tables) &&
      input.tables.length > 0 &&
      input.tables.every((t) => t && typeof t === 'object' && Array.isArray(t.rows))
    ) {
      return input.tables.map((t, i) => ({ ...t, __index: i }));
    }
    return [input];
  }
  return [];
}

/**
 * 解析一张表（支持 xlsx 抽取结果 {sheets:[{name,columns,rows}]}、{columns,rows}、2D 数组、对象数组）。
 * 输出 {kind,sheet,columns,records,counts:{total,empty,duplicate,kept},headerRow}。
 */
function parseTable(input) {
  const candidates = sheetInputs(input).map((sheet, i) => candidateFromSheet(sheet, i));
  let best = null;
  for (const c of candidates) {
    if (!c.headers || !c.headers.length) continue;
    const kind = headerKind(c.headers);
    const score = headerScore(c.headers) + (kind !== 'unknown' ? 100 : 0);
    if (!best || score > best.score) best = { ...c, kind, score };
  }
  if (!best) throw new PlanError('TABLE_EMPTY', '表格为空或缺少表头');
  if (best.kind === 'unknown') {
    throw new PlanError('TABLE_HEADER_INVALID', '无法识别表头：' + best.headers.join(','));
  }
  const headers = best.headers;

  if (best.kind === 'keywords') {
    const kwCol =
      findHeader(headers, ['关键词', '搜索词', '热词', '商品关键词', '核心词']) ||
      headers.find((h) => h.includes('关键词')) ||
      headers[0];
    const popCol = findHeader(headers, ['搜索人气', '人气', '搜索热度', '热度', '搜索指数', '展现指数', '浏览量']);
    const map = new Map();
    let total = 0;
    let empty = 0;
    let duplicate = 0;
    for (const rec of best.dataRows) {
      total += 1;
      const keyword = cleanText(rec[kwCol]);
      if (!keyword) {
        empty += 1;
        continue;
      }
      const popularity = popCol ? parseNumberLoose(rec[popCol]) : 0;
      if (map.has(keyword)) {
        duplicate += 1;
        const prev = map.get(keyword);
        if (popularity > prev.popularity) prev.popularity = popularity;
        continue;
      }
      map.set(keyword, { keyword, popularity });
    }
    return {
      kind: 'keywords',
      sheet: best.name,
      columns: headers,
      records: Array.from(map.values()),
      counts: { total, empty, duplicate, kept: map.size },
      headerRow: best.headerRow
    };
  }

  if (best.kind === 'roots') {
    const rootCol = findHeader(headers, ['词根', '核心词']) || headers[0];
    const typeCol = findHeader(headers, ['词根类型', '需求类型', '类型', '类别', '分类']);
    const countCol = findHeader(headers, ['出现次数', '次数', '命中词数', '词数']);
    const popCol = findHeader(headers, ['搜索人气', '合计人气', '人气', '热度', '搜索指数']);
    const map = new Map();
    let total = 0;
    let empty = 0;
    let duplicate = 0;
    for (const rec of best.dataRows) {
      total += 1;
      const root = cleanText(rec[rootCol]);
      if (!root) {
        empty += 1;
        continue;
      }
      const type = typeCol ? normalizeDemandType(rec[typeCol]) || '' : '';
      const count = Math.max(1, countCol ? parseNumberLoose(rec[countCol]) : 1);
      const pop = popCol ? parseNumberLoose(rec[popCol]) : 0;
      if (map.has(root)) {
        duplicate += 1;
        const prev = map.get(root);
        if (!prev.type && type) prev.type = type;
        prev.count = Math.max(prev.count, count);
        prev.pop = Math.max(prev.pop, pop);
        continue;
      }
      map.set(root, { root, type, count, pop });
    }
    return {
      kind: 'roots',
      sheet: best.name,
      columns: headers,
      records: Array.from(map.values()),
      counts: { total, empty, duplicate, kept: map.size },
      headerRow: best.headerRow
    };
  }

  // market
  const seen = new Set();
  const records = [];
  let total = 0;
  let empty = 0;
  let duplicate = 0;
  for (const rec of best.dataRows) {
    total += 1;
    const cleaned = {};
    for (const h of headers) cleaned[h] = cellText(rec[h]);
    const name = cleanText(cleaned['商品名称'] || '');
    const kw = cleanText(cleaned['搜索关键词'] || '');
    const link = cleanText(cleaned['商品链接'] || '');
    if (!name && !kw && !link) {
      empty += 1;
      continue;
    }
    const key = link || `${name}|${cleanText(cleaned['店铺名称'] || '')}`;
    if (seen.has(key)) {
      duplicate += 1;
      continue;
    }
    seen.add(key);
    records.push(cleaned);
  }
  return {
    kind: 'market',
    sheet: best.name,
    columns: headers,
    records,
    counts: { total, empty, duplicate, kept: records.length },
    headerRow: best.headerRow
  };
}

/* ------------------------------------------------------------------ */
/* 模型输出解析与校验                                                  */
/* ------------------------------------------------------------------ */

function parseModelJson(raw) {
  if (typeof raw !== 'string') throw new PlanError('MODEL_OUTPUT_INVALID', '模型输出不是文本');
  let text = raw.replace(/^\uFEFF/, '').trim();
  if (!text) throw new PlanError('MODEL_OUTPUT_INVALID', '模型输出为空');
  const fence = text.match(/```[a-zA-Z0-9_-]*\s*([\s\S]*?)```/);
  if (fence) text = fence[1].trim();
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (_) {
    const objStart = text.indexOf('{');
    const arrStart = text.indexOf('[');
    let start = -1;
    let close = '';
    if (objStart >= 0 && (arrStart < 0 || objStart < arrStart)) {
      start = objStart;
      close = '}';
    } else if (arrStart >= 0) {
      start = arrStart;
      close = ']';
    }
    if (start >= 0) {
      const end = text.lastIndexOf(close);
      if (end > start) {
        try {
          parsed = JSON.parse(text.slice(start, end + 1));
        } catch (_) {
          parsed = undefined;
        }
      }
    }
  }
  if (parsed === undefined) throw new PlanError('MODEL_OUTPUT_INVALID', '模型输出不是合法 JSON');
  if (parsed === null || typeof parsed !== 'object') {
    throw new PlanError('MODEL_OUTPUT_INVALID', '模型输出必须是 JSON 对象或数组');
  }
  return parsed;
}

const DEMAND_TYPE_ALIASES = Object.freeze({
  品类: '品类',
  品类词: '品类',
  类目: '品类',
  类目词: '品类',
  属性: '属性',
  属性词: '属性',
  材质: '属性',
  材质词: '属性',
  材质类型: '属性',
  人群: '人群',
  人群词: '人群',
  目标人群: '人群',
  功能: '功能',
  功能词: '功能',
  功效: '功能',
  用途: '功能',
  场景: '场景',
  场景词: '场景',
  适配对象: '场景',
  风格: '风格',
  风格词: '风格',
  外观: '风格',
  品牌: '品牌',
  品牌词: '品牌',
  竞品: '品牌',
  定制: '定制',
  定制词: '定制',
  订制: '定制',
  规格: '定制',
  规格词: '定制'
});

function normalizeDemandType(raw) {
  const text = cleanText(raw).replace(/\s+/g, '');
  if (!text) return '';
  if (Object.prototype.hasOwnProperty.call(DEMAND_TYPE_ALIASES, text)) return DEMAND_TYPE_ALIASES[text];
  return '';
}

function normalizeDemandTypes(list) {
  if (list === undefined || list === null) return DEMAND_TYPES.slice();
  const arr = Array.isArray(list) ? list : [list];
  const out = [];
  for (const item of arr) {
    const t = normalizeDemandType(item);
    if (!t) throw new PlanError('DEMAND_TYPE_INVALID', `需求类型不合法：${String(item)}`);
    if (!out.includes(t)) out.push(t);
  }
  if (!out.length) throw new PlanError('DEMAND_TYPE_INVALID', '需求类型不能为空');
  return out;
}

function lookupKey(source, key) {
  if (Object.prototype.hasOwnProperty.call(source, key)) return { found: true, value: source[key] };
  const alt = Object.keys(source).find((k) => k.trim() === key);
  if (alt !== undefined) return { found: true, value: source[alt] };
  return { found: false, value: undefined };
}

function validateKeywordRootMap(requested, raw) {
  const keywords = (Array.isArray(requested) ? requested : [])
    .map((k) => (typeof k === 'string' ? k : k && k.keyword) || '')
    .map((k) => cleanText(k))
    .filter(Boolean);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new PlanError('MODEL_WRONG_TYPE', '关键词拆解结果必须是按键映射的对象');
  }
  const out = {};
  for (const keyword of keywords) {
    const hit = lookupKey(raw, keyword);
    if (!hit.found || hit.value === undefined) {
      throw new PlanError('MODEL_MISSING_KEY', `关键词拆解结果缺少关键词「${keyword}」`);
    }
    const value = hit.value;
    if (!Array.isArray(value) || value.length === 0) {
      throw new PlanError('MODEL_WRONG_TYPE', `关键词「${keyword}」的拆解结果必须是非空数组`);
    }
    const list = [];
    const seen = new Set();
    for (const item of value) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) {
        throw new PlanError('MODEL_WRONG_TYPE', `关键词「${keyword}」的拆解项必须是 {r,t} 对象`);
      }
      const rootRaw = typeof item.r === 'string' ? item.r : typeof item.root === 'string' ? item.root : '';
      const typeRaw = item.t !== undefined ? item.t : item.type;
      const root = cleanText(rootRaw);
      if (!root) throw new PlanError('MODEL_WRONG_TYPE', `关键词「${keyword}」的拆解项缺少词根`);
      const type = normalizeDemandType(typeRaw);
      if (!type) {
        throw new PlanError('MODEL_WRONG_TYPE', `词根「${root}」的需求类型不合法：${String(typeRaw)}`);
      }
      if (seen.has(root)) continue;
      seen.add(root);
      list.push({ root, type });
    }
    out[keyword] = list;
  }
  return out;
}

function validateDemandClassifyMap(roots, raw) {
  const list = (Array.isArray(roots) ? roots : [])
    .map((r) => (typeof r === 'string' ? r : r && r.root) || '')
    .map((r) => cleanText(r))
    .filter(Boolean);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new PlanError('MODEL_WRONG_TYPE', '词根分类结果必须是按键映射的对象');
  }
  const out = {};
  for (const root of list) {
    const hit = lookupKey(raw, root);
    if (!hit.found || hit.value === undefined) {
      throw new PlanError('MODEL_MISSING_KEY', `词根分类结果缺少词根「${root}」`);
    }
    let typeRaw = hit.value;
    if (hit.value && typeof hit.value === 'object' && !Array.isArray(hit.value)) {
      typeRaw = hit.value.t !== undefined ? hit.value.t : hit.value.type;
    }
    const type = normalizeDemandType(typeRaw);
    if (!type) {
      const shown = hit.value && typeof hit.value === 'object' ? JSON.stringify(hit.value) : String(hit.value);
      throw new PlanError('MODEL_WRONG_TYPE', `词根「${root}」的分类不合法：${shown}`);
    }
    out[root] = type;
  }
  return out;
}

function validateSellingBriefMap(combos, raw) {
  const ids = (Array.isArray(combos) ? combos : [])
    .map((c) => (typeof c === 'string' ? c : c && c.comboId) || '')
    .map((c) => cleanText(c))
    .filter(Boolean);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new PlanError('MODEL_WRONG_TYPE', '售卖企划结果必须是按键映射的对象');
  }
  const out = {};
  for (const id of ids) {
    const hit = lookupKey(raw, id);
    if (!hit.found || hit.value === undefined) {
      throw new PlanError('MODEL_MISSING_KEY', `售卖企划结果缺少组合「${id}」`);
    }
    const value = hit.value;
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      throw new PlanError('MODEL_WRONG_TYPE', `组合「${id}」的售卖企划必须是对象`);
    }
    const hasSignal = ['商品定义', '总主张', '论点', '论点数量', '场景承接'].some((k) =>
      Object.prototype.hasOwnProperty.call(value, k)
    );
    if (!hasSignal) {
      throw new PlanError('MODEL_WRONG_TYPE', `组合「${id}」的售卖企划缺少 MARKETING_PLAN_V1 字段`);
    }
    let norm;
    try {
      norm = lm.normalizeMarketingPlan(clone(value));
    } catch (err) {
      throw new PlanError(
        'MODEL_WRONG_TYPE',
        `组合「${id}」的售卖企划无法规范化：${err && err.message ? err.message : String(err)}`
      );
    }
    if (!norm || norm['版本'] !== 'MARKETING_PLAN_V1') {
      throw new PlanError('MODEL_WRONG_TYPE', `组合「${id}」的售卖企划版本不正确`);
    }
    out[id] = norm;
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* 三源类目投票                                                        */
/* ------------------------------------------------------------------ */

function sameCategory(a, b) {
  const x = cleanText(a);
  const y = cleanText(b);
  if (!x || !y) return false;
  try {
    if (typeof cat.sameCategory === 'function') return !!cat.sameCategory(x, y);
  } catch (_) {
    /* fall through */
  }
  return x === y;
}

/**
 * 三源类目投票：pageCategory(35) / hotWordCategory(35) / userCategory(30)。
 * 分母只计「已提供（非空）」来源的权重和；支持率 = 匹配候选的权重和 / 分母 × 100；
 * 严格 > 50 才算通过（50 不通过）。
 */
function resolveCategoryVote(sources, candidateOverride) {
  const src = sources && typeof sources === 'object' ? sources : {};
  const page = cleanText(src.pageCategory);
  const hot = cleanText(src.hotWordCategory);
  const user = cleanText(src.userCategory);
  const candidate = cleanText(candidateOverride) || user || page || hot;
  if (!candidate) {
    return {
      ok: false,
      candidate: '',
      matchedWeight: 0,
      totalWeight: 0,
      rate: 0,
      threshold: CATEGORY_VOTE.threshold,
      thresholdMet: false,
      sources: {}
    };
  }
  let totalWeight = 0;
  let matchedWeight = 0;
  const detail = {};
  const add = (name, weight, value) => {
    if (!value) {
      detail[name] = { provided: false, value: '', weight, matched: false };
      return;
    }
    totalWeight += weight;
    const matched = sameCategory(value, candidate);
    if (matched) matchedWeight += weight;
    detail[name] = { provided: true, value, weight, matched };
  };
  add('pageCategory', CATEGORY_VOTE.weights.pageCategory, page);
  add('hotWordCategory', CATEGORY_VOTE.weights.hotWordCategory, hot);
  add('userCategory', CATEGORY_VOTE.weights.userCategory, user);
  const rawRate = totalWeight > 0 ? (matchedWeight / totalWeight) * 100 : 0;
  const rate = Math.round(rawRate * 100) / 100;
  const thresholdMet = totalWeight > 0 && rawRate > CATEGORY_VOTE.threshold;
  return {
    ok: thresholdMet,
    candidate,
    matchedWeight,
    totalWeight,
    rate,
    threshold: CATEGORY_VOTE.threshold,
    thresholdMet,
    sources: detail
  };
}

/**
 * 类目投票落到词根：非「品类」根原样保留；「品类」根只有当投票通过且与候选类目一致时保留，
 * 否则降级为「场景」。返回 {roots, vote, downgraded}。
 */
function applyCategoryVoteToRoots(roots, sources, candidateOverride) {
  const list = (Array.isArray(roots) ? roots : [])
    .map((r) => {
      const root = cleanText(r && r.root);
      const type = normalizeDemandType(r && r.type) || cleanText(r && r.type) || '属性';
      const out = { root, type };
      if (r && r.count !== undefined) out.count = Number(r.count) || 0;
      if (r && r.pop !== undefined) out.pop = Number(r.pop) || 0;
      return out;
    })
    .filter((r) => r.root);
  const vote = resolveCategoryVote(sources, candidateOverride);
  const downgraded = [];
  const out = list.map((r) => {
    if (r.type === '品类' && !(vote.thresholdMet && sameCategory(r.root, vote.candidate))) {
      downgraded.push(r.root);
      return { ...r, type: '场景', downgradedFrom: '品类' };
    }
    return { ...r };
  });
  return { roots: out, vote, downgraded };
}

/* ------------------------------------------------------------------ */
/* 作业状态机                                                          */
/* ------------------------------------------------------------------ */

const JOB_ID_PATTERN = /^[A-Za-z0-9_-][A-Za-z0-9._-]{0,79}$/;

function normalizeOptions(rawOptions, taskInput) {
  const raw = rawOptions && typeof rawOptions === 'object' ? rawOptions : {};
  const demandTypes = normalizeDemandTypes(raw.demandTypes);
  const all = raw.all === true;
  const limit = all
    ? Math.min(LIMITS.allRows, toPositiveInt(raw.limit, LIMITS.allRows))
    : Math.min(LIMITS.maxRows, toPositiveInt(raw.limit, LIMITS.maxRows));
  const rawBatch = raw.batch && typeof raw.batch === 'object' ? raw.batch : {};
  const batch = {
    keywordBatchSize: clampInt(
      rawBatch.keywordBatchSize !== undefined ? rawBatch.keywordBatchSize : rawBatch.keyword,
      1,
      200,
      DEFAULTS.keywordBatchSize
    ),
    classifyBatchSize: clampInt(
      rawBatch.classifyBatchSize !== undefined ? rawBatch.classifyBatchSize : rawBatch.classify,
      1,
      200,
      DEFAULTS.classifyBatchSize
    ),
    briefBatchSize: clampInt(
      rawBatch.briefBatchSize !== undefined ? rawBatch.briefBatchSize : rawBatch.brief,
      1,
      50,
      DEFAULTS.briefBatchSize
    )
  };
  const retries = clampInt(raw.retries, 0, 5, DEFAULTS.retries);
  const primaryObjective = cleanText(
    raw.primaryObjective !== undefined ? raw.primaryObjective : taskInput.primaryObjective
  ) || 'balanced';
  return { demandTypes, all, limit, batch, retries, primaryObjective };
}

function createJob(spec) {
  const input = spec && typeof spec === 'object' ? spec : {};
  const category = cleanText(input.category);
  if (!category) throw new PlanError('CATEGORY_INVALID', '类目不能为空');
  let assessment;
  try {
    assessment = cat.assess(category);
  } catch (_) {
    assessment = null;
  }
  // 空类目已拒绝；非空但 assess 无效的类目放行（记录原因，留待人工复核阶段更正）。
  const categoryAssessment = {
    ok: !!(assessment && assessment.ok),
    value: (assessment && assessment.value) || category,
    reason: (assessment && assessment.reason) || ''
  };

  let jobId = input.jobId === undefined || input.jobId === null ? '' : String(input.jobId);
  if (jobId) {
    if (!JOB_ID_PATTERN.test(jobId) || jobId.includes('..')) {
      throw new PlanError('JOB_ID_INVALID', `任务编号不合法：${jobId}`);
    }
  } else {
    jobId = `job-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  const tablesIn = input.tables && typeof input.tables === 'object' ? input.tables : {};
  const keywords = parseTable(tablesIn.keywords);
  if (keywords.kind !== 'keywords') {
    throw new PlanError('TABLE_KIND_INVALID', '关键词表缺少可识别的关键词列');
  }
  if (!keywords.records.length) throw new PlanError('KEYWORDS_EMPTY', '关键词表没有有效行');
  let roots = null;
  if (tablesIn.roots) {
    roots = parseTable(tablesIn.roots);
    if (roots.kind !== 'roots') throw new PlanError('TABLE_KIND_INVALID', '词根表缺少可识别的词根列');
  }
  let market = null;
  if (tablesIn.market) {
    market = parseTable(tablesIn.market);
    if (market.kind !== 'market') {
      throw new PlanError('TABLE_KIND_INVALID', '市场排行表缺少商品名称/排名/搜索关键词等列');
    }
  }

  const rawSources = input.sources && typeof input.sources === 'object' ? input.sources : {};
  const sources = {
    pageCategory: cleanText(rawSources.pageCategory),
    hotWordCategory: cleanText(rawSources.hotWordCategory),
    userCategory: cleanText(rawSources.userCategory) || category
  };

  const taskInput = input.businessTask && typeof input.businessTask === 'object' ? input.businessTask : {};
  const options = normalizeOptions(input.options, taskInput);
  const businessTask = {
    primaryObjective: options.primaryObjective,
    constraints: normalizeStringList(
      input.options && input.options.constraints !== undefined ? input.options.constraints : taskInput.constraints
    ),
    exclude: normalizeStringList(
      input.options && input.options.exclude !== undefined ? input.options.exclude : taskInput.exclude
    )
  };

  const at = nowIso(input.now);
  const job = {
    schema: JOB_SCHEMA,
    coreVersion: PLAN_CORE_VERSION,
    jobId,
    revision: 1,
    status: 'draft',
    createdAt: at,
    updatedAt: at,
    history: [{ rev: 1, status: 'draft', action: 'create', at }],
    category,
    categoryAssessment,
    categoryCorrection: null,
    categoryVote: resolveCategoryVote(sources, category),
    sources,
    businessTask,
    options,
    tables: { keywords, roots, market },
    estimate: null,
    estimateFingerprint: '',
    budget: {
      estimatedModelCalls: 0,
      estimatedRuntimeCalls: 0,
      maxModelCalls: 0,
      maxRuntimeCalls: 0,
      confirmedByUser: false,
      confirmedAt: null,
      estimateFingerprint: '',
      note: ''
    },
    usage: { modelCalls: 0, runtimeCalls: 0, aiUsed: 0, aiFallbackUsed: 0, warnings: 0 },
    work: null,
    result: null,
    failure: null,
    manualReview: { categoryCorrections: [], keptPages: [], excludedPages: [], confirmedKeep: false },
    note: ''
  };
  return job;
}

function estimateJob(job, deps) {
  const now = deps && deps.now;
  requireJob(job);
  ensureStatus(job, 'draft', 'estimateJob');
  const kwCount = job.tables.keywords.records.length;
  const options = job.options;
  const estRoots = Math.min(2000, Math.max(1, kwCount * 3));
  const cap = options.all ? LIMITS.allRows : Math.min(LIMITS.maxRows, options.limit || LIMITS.maxRows);
  const predictedLinks = Math.min(cap, Math.max(1, kwCount * 2));
  const batch = options.batch;
  const keywordCalls = Math.ceil(kwCount / batch.keywordBatchSize);
  const classifyCalls = Math.ceil(estRoots / batch.classifyBatchSize);
  const briefCalls = Math.ceil(predictedLinks / batch.briefBatchSize);
  const estimatedModelCalls = keywordCalls + classifyCalls + briefCalls;
  const estimatedRuntimeCalls = Math.ceil(predictedLinks / LIMITS.segmentRows);
  const next = clone(job);
  next.estimate = {
    keywordCount: kwCount,
    estimatedRoots: estRoots,
    predictedLinks,
    cap,
    keywordCalls,
    classifyCalls,
    briefCalls,
    at: nowIso(now)
  };
  next.estimateFingerprint = hashText(
    JSON.stringify({
      jobId: next.jobId,
      category: next.category,
      keywordCount: kwCount,
      predictedLinks,
      estimatedModelCalls,
      estimatedRuntimeCalls,
      options: next.options,
      tablesFingerprint: hashText(
        JSON.stringify({
          keywords: next.tables.keywords.records,
          roots: next.tables.roots ? next.tables.roots.records : null,
          market: next.tables.market ? next.tables.market.records : null
        })
      )
    })
  );
  next.budget = {
    ...next.budget,
    estimatedModelCalls,
    estimatedRuntimeCalls,
    maxModelCalls: 0,
    maxRuntimeCalls: 0,
    confirmedByUser: false,
    confirmedAt: null,
    estimateFingerprint: ''
  };
  next.status = 'estimated';
  bump(next, 'estimate', now);
  return next;
}

function confirmBudget(job, confirmation, now) {
  requireJob(job);
  ensureStatus(job, 'estimated', 'confirmBudget');
  const c = confirmation && typeof confirmation === 'object' ? confirmation : {};
  if (c.confirmedByUser !== true) {
    throw new PlanError('CONFIRMATION_REQUIRED', '需要用户明确确认估算预算后才能继续');
  }
  if (typeof c.estimateFingerprint === 'string' && c.estimateFingerprint !== job.estimateFingerprint) {
    throw new PlanError('ESTIMATE_MISMATCH', '估算指纹与当前任务不一致，请重新估算');
  }
  if (typeof c.estimatedModelCalls === 'number' && c.estimatedModelCalls !== job.budget.estimatedModelCalls) {
    throw new PlanError('ESTIMATE_MISMATCH', '确认的模型调用估算与当前任务不一致');
  }
  const est = job.budget.estimatedModelCalls;
  const maxModel = Number.isFinite(c.maxModelCalls)
    ? Math.floor(c.maxModelCalls)
    : Math.max(est * 2, est + 1);
  if (maxModel < est) {
    throw new PlanError('BUDGET_BELOW_ESTIMATE', `模型调用上限 ${maxModel} 低于估算 ${est}`);
  }
  const estRt = job.budget.estimatedRuntimeCalls;
  const maxRt = Number.isFinite(c.maxRuntimeCalls)
    ? Math.floor(c.maxRuntimeCalls)
    : Math.max(estRt * 2, estRt + 1);
  if (maxRt < estRt) {
    throw new PlanError('BUDGET_BELOW_ESTIMATE', `运行时调用上限 ${maxRt} 低于估算 ${estRt}`);
  }
  const next = clone(job);
  next.budget = {
    ...next.budget,
    maxModelCalls: maxModel,
    maxRuntimeCalls: maxRt,
    confirmedByUser: true,
    confirmedAt: nowIso(now),
    estimateFingerprint: job.estimateFingerprint
  };
  bump(next, 'confirmBudget', now);
  return next;
}

function startJob(job, now) {
  requireJob(job);
  ensureStatus(job, 'estimated', 'startJob');
  if (!job.budget || job.budget.confirmedByUser !== true) {
    throw new PlanError('CONFIRMATION_REQUIRED', '预算尚未确认，不能开始运行');
  }
  if (job.budget.estimateFingerprint !== job.estimateFingerprint) {
    throw new PlanError('ESTIMATE_MISMATCH', '预算确认时的估算指纹已失效');
  }
  const next = clone(job);
  next.status = 'running';
  bump(next, 'start', now);
  return next;
}

function pauseJob(job, now) {
  requireJob(job);
  if (job.status !== 'running') {
    throw new PlanError('INVALID_TRANSITION', `pauseJob 需要 running，当前状态 ${job.status}`);
  }
  const next = clone(job);
  next.status = 'paused';
  bump(next, 'pause', now);
  return next;
}

function resumeJob(job, now) {
  requireJob(job);
  if (job.status !== 'paused') {
    throw new PlanError('INVALID_TRANSITION', `resumeJob 需要 paused，当前状态 ${job.status}`);
  }
  const next = clone(job);
  next.status = 'running';
  bump(next, 'resume', now);
  return next;
}

function terminateJob(job, now, reason) {
  requireJob(job);
  if (['done', 'failed', 'terminated'].includes(job.status)) {
    throw new PlanError('INVALID_TRANSITION', `terminateJob 不能从 ${job.status} 状态终止`);
  }
  const next = clone(job);
  next.status = 'terminated';
  next.result = null;
  next.note = reason ? String(reason) : next.note || '用户终止';
  bump(next, 'terminate', now);
  return next;
}

function failJob(job, code, message, now) {
  requireJob(job);
  if (['done', 'failed', 'terminated'].includes(job.status)) {
    throw new PlanError('INVALID_TRANSITION', `failJob 不能从 ${job.status} 状态失败`);
  }
  const next = clone(job);
  next.status = 'failed';
  next.result = null;
  next.failure = {
    code: code || 'JOB_FAILED',
    message: message || code || '任务失败',
    stage: (next.work && next.work.stage) || '',
    attempts: 1,
    at: nowIso(now)
  };
  bump(next, 'fail:' + next.failure.code, now);
  return next;
}

/* ------------------------------------------------------------------ */
/* 行数上限                                                           */
/* ------------------------------------------------------------------ */

function rowLimitCap(options) {
  const opts = options && typeof options === 'object' ? options : {};
  const all = opts.all === true;
  const requested = toPositiveInt(opts.limit, all ? LIMITS.allRows : LIMITS.maxRows);
  return all ? Math.min(LIMITS.allRows, requested) : Math.min(LIMITS.maxRows, requested);
}

function enforceRowLimits(rows, options) {
  const list = Array.isArray(rows) ? rows : [];
  const cap = rowLimitCap(options);
  if (list.length > cap) {
    throw new PlanError('ROW_LIMIT_EXCEEDED', `行数 ${list.length} 超过上限 ${cap}`);
  }
  return list.length;
}

/* ------------------------------------------------------------------ */
/* 运行（模型批处理 + 重试 + 暂停/继续/终止）                           */
/* ------------------------------------------------------------------ */

function buildSheets(rows) {
  const list = Array.isArray(rows) ? rows : [];
  const sheets = [];
  for (let i = 0; i < list.length; i += LIMITS.segmentRows) {
    const chunkRows = list.slice(i, i + LIMITS.segmentRows);
    const index = Math.floor(i / LIMITS.segmentRows);
    sheets.push({
      name: index === 0 ? '链接上架清单' : `链接上架清单_${index + 1}`,
      headers: COLUMNS.slice(),
      rows: chunkRows.map((r) => COLUMNS.map((c) => (r && r[c] !== undefined && r[c] !== null ? String(r[c]) : '')))
    });
  }
  if (!sheets.length) {
    sheets.push({ name: '链接上架清单', headers: COLUMNS.slice(), rows: [] });
  }
  return sheets;
}

function contractOrder(source) {
  const out = {};
  for (const c of COLUMNS) {
    const v = source && source[c] !== undefined && source[c] !== null ? source[c] : '';
    out[c] = String(v);
  }
  return out;
}

function collectUniqueRoots(work, keywords, rootsTable) {
  const seen = new Set();
  const list = [];
  const add = (root) => {
    const r = cleanText(root);
    if (!r || seen.has(r)) return;
    seen.add(r);
    list.push(r);
  };
  for (const kw of keywords) {
    const parts = work.keywordRoots[kw] || [];
    for (const p of parts) add(p.root);
  }
  if (rootsTable && Array.isArray(rootsTable.records)) {
    for (const rec of rootsTable.records) add(rec.root);
  }
  return list;
}

function aggregateRoots(job, work) {
  const map = new Map();
  const kwRecords = job.tables.keywords.records;
  for (const rec of kwRecords) {
    const parts = work.keywordRoots[rec.keyword] || [];
    if (!parts.length) continue;
    const share = (Number(rec.popularity) || 0) / parts.length;
    for (const p of parts) {
      let entry = map.get(p.root);
      if (!entry) {
        entry = { root: p.root, type: '', count: 0, pop: 0 };
        map.set(p.root, entry);
      }
      entry.count += 1;
      entry.pop += share;
    }
  }
  const rootsTable = job.tables.roots;
  if (rootsTable && Array.isArray(rootsTable.records)) {
    for (const rec of rootsTable.records) {
      const root = cleanText(rec.root);
      if (!root) continue;
      let entry = map.get(root);
      if (!entry) {
        entry = { root, type: '', count: 0, pop: 0 };
        map.set(root, entry);
      }
      entry.count += Math.max(1, Number(rec.count) || 1);
      entry.pop += Math.max(0, Number(rec.pop) || 0);
      if (rec.type && normalizeDemandType(rec.type)) entry.type = normalizeDemandType(rec.type);
    }
  }
  const roots = [];
  for (const entry of map.values()) {
    const type = work.rootTypes[entry.root] || entry.type || '属性';
    roots.push({
      root: entry.root,
      type,
      count: entry.count,
      pop: Math.round(entry.pop)
    });
  }
  roots.sort((a, b) => b.pop - a.pop || (a.root < b.root ? -1 : a.root > b.root ? 1 : 0));
  return roots;
}

function readControl(control) {
  if (!control || typeof control !== 'object') return '';
  let terminated = false;
  let paused = false;
  try {
    terminated = typeof control.terminated === 'function' ? !!control.terminated() : !!control.terminated;
    paused = typeof control.paused === 'function' ? !!control.paused() : !!control.paused;
  } catch (_) {
    terminated = false;
    paused = false;
  }
  if (terminated) return 'terminated';
  if (paused) return 'paused';
  return '';
}

function stopInRun(next, stop, now, work) {
  next.work = work;
  next.status = stop === 'terminated' ? 'terminated' : 'paused';
  if (stop === 'terminated') {
    next.result = null;
    next.note = next.note || '运行中终止';
  }
  bump(next, stop, now);
  return { ok: true, outcome: stop, job: next };
}

/**
 * 运行（或续跑）一个 running 状态的作业。
 * runtime: {callModel, now, control, onUpdate}
 *   callModel({promptId, input, attempt}) → Promise<string>（模型原始文本，由 core 解析与校验）
 *   control: {paused?: boolean|()=>boolean, terminated?: boolean|()=>boolean}
 * 返回 {ok, outcome:'reviewing'|'paused'|'terminated'|'failed', job, error?}
 * 注意：状态不满足 / 未确认预算 / 估算不一致时抛 PlanError；模型/业务失败则不抛，写 failed 状态返回。
 */
async function runJob(job, runtime) {
  requireJob(job);
  const opts = runtime && typeof runtime === 'object' ? runtime : {};
  const callModel = opts.callModel;
  if (typeof callModel !== 'function') throw new PlanError('MODEL_UNAVAILABLE', '缺少 callModel 适配器');
  if (job.status !== 'running') {
    if ((job.status === 'draft' || job.status === 'estimated') && !(job.budget && job.budget.confirmedByUser)) {
      throw new PlanError('CONFIRMATION_REQUIRED', '预算尚未确认，不能运行');
    }
    throw new PlanError('INVALID_TRANSITION', `runJob 需要 running 状态，当前状态 ${job.status}`);
  }
  if (!job.budget || job.budget.confirmedByUser !== true) {
    throw new PlanError('CONFIRMATION_REQUIRED', '预算尚未确认，不能运行');
  }
  if (job.budget.estimateFingerprint !== job.estimateFingerprint) {
    throw new PlanError('ESTIMATE_MISMATCH', '估算指纹与确认时不一致');
  }
  const now = opts.now;
  const control = opts.control;
  const next = clone(job);
  next.usage = next.usage || { modelCalls: 0, runtimeCalls: 0, aiUsed: 0, aiFallbackUsed: 0, warnings: 0 };
  next.usage.runtimeCalls = (Number(next.usage.runtimeCalls) || 0) + 1;
  const work = next.work && typeof next.work === 'object' ? clone(next.work) : null;
  const state = work || {
    stage: 'keywords',
    keywordRoots: {},
    rootTypes: {},
    briefs: {},
    warnings: [],
    planMeta: null,
    rootVote: null
  };
  if (!state.keywordRoots || typeof state.keywordRoots !== 'object') state.keywordRoots = {};
  if (!state.rootTypes || typeof state.rootTypes !== 'object') state.rootTypes = {};
  if (!state.briefs || typeof state.briefs !== 'object') state.briefs = {};
  if (!Array.isArray(state.warnings)) state.warnings = [];

  const notifyUpdate = () => {
    if (typeof opts.onUpdate === 'function') {
      try {
        opts.onUpdate(clone(next));
      } catch (_) {
        /* 忽略回调错误 */
      }
    }
  };

  const recordWarning = (warning) => {
    if (state.warnings.length < 100) state.warnings.push(warning);
    next.usage.warnings = (Number(next.usage.warnings) || 0) + 1;
  };

  const modelJson = async (promptId, input, validate) => {
    const attempts = Math.max(1, (Number(next.options.retries) || 0) + 1);
    let lastErr = null;
    for (let attempt = 1; attempt <= attempts; attempt++) {
      const stop = readControl(control);
      if (stop) return { stopped: stop };
      const used = Number(next.usage.modelCalls) || 0;
      if (used >= Number(next.budget.maxModelCalls)) {
        const err = new PlanError('BUDGET_EXCEEDED', `模型调用次数已达上限 ${next.budget.maxModelCalls}`);
        err.attempts = attempt;
        throw err;
      }
      next.usage.modelCalls = used + 1;
      let raw;
      try {
        raw = await callModel({ promptId, input: clone(input), attempt });
      } catch (err) {
        lastErr = new PlanError(
          'MODEL_CALL_FAILED',
          `${promptId} 调用失败：${err && err.message ? err.message : String(err)}`
        );
        recordWarning({ promptId, attempt, code: lastErr.code });
        continue;
      }
      try {
        const parsed = parseModelJson(raw);
        const value = validate(parsed);
        return { value };
      } catch (err) {
        lastErr =
          err instanceof PlanError
            ? err
            : new PlanError('MODEL_OUTPUT_INVALID', err && err.message ? err.message : String(err));
        recordWarning({ promptId, attempt, code: lastErr.code });
      }
    }
    const finalErr = new PlanError(
      lastErr ? lastErr.code : 'MODEL_CALL_FAILED',
      lastErr ? lastErr.message : `${promptId} 调用失败`
    );
    finalErr.attempts = attempts;
    throw finalErr;
  };

  try {
    const keywords = next.tables.keywords.records.map((r) => r.keyword);
    const kwRecords = next.tables.keywords.records;
    const batch = next.options.batch;
    const marketRows = next.tables.market && Array.isArray(next.tables.market.records)
      ? next.tables.market.records
      : [];

    /* ---- 阶段 A：关键词拆解为词根 ---- */
    const missingKeywords = keywords.filter((k) => !Array.isArray(state.keywordRoots[k]) || !state.keywordRoots[k].length);
    if (missingKeywords.length) {
      state.stage = 'keywords';
      for (const batchKeywords of chunk(missingKeywords, batch.keywordBatchSize)) {
        const stop = readControl(control);
        if (stop) return stopInRun(next, stop, now, state);
        const result = await modelJson(
          PROMPT_IDS.keywordRoot,
          {
            pageCategory: next.sources.pageCategory || '',
            userCategory: next.sources.userCategory || next.category,
            category: next.category,
            keywords: batchKeywords
          },
          (parsed) => validateKeywordRootMap(batchKeywords, parsed)
        );
        if (result.stopped) return stopInRun(next, result.stopped, now, state);
        Object.assign(state.keywordRoots, result.value);
        next.work = state;
        notifyUpdate();
      }
    }

    /* ---- 阶段 B：词根需求分类 ---- */
    state.stage = 'classify';
    const uniqueRoots = collectUniqueRoots(state, keywords, next.tables.roots);
    const missingRoots = uniqueRoots.filter((r) => !normalizeDemandType(state.rootTypes[r]));
    for (const batchRoots of chunk(missingRoots, batch.classifyBatchSize)) {
      const stop = readControl(control);
      if (stop) return stopInRun(next, stop, now, state);
      const result = await modelJson(
        PROMPT_IDS.demandClassify,
        { category: next.category, roots: batchRoots },
        (parsed) => validateDemandClassifyMap(batchRoots, parsed)
      );
      if (result.stopped) return stopInRun(next, result.stopped, now, state);
      Object.assign(state.rootTypes, result.value);
      next.work = state;
      notifyUpdate();
    }

    /* ---- 组装 extra（词根 + 需求类型）并构造链接计划 ---- */
    state.stage = 'plan';
    const aggregated = aggregateRoots(next, state);
    const voted = applyCategoryVoteToRoots(aggregated, next.sources, next.category);
    for (const root of voted.downgraded) state.rootTypes[root] = '场景';
    state.rootVote = voted.vote;
    next.categoryVote = voted.vote;
    const rootsExtra = voted.roots.map((r) => ({
      ...r,
      type: normalizeDemandType(state.rootTypes[r.root]) || r.type
    }));

    const words = [];
    for (const rec of kwRecords) {
      const parts = state.keywordRoots[rec.keyword] || [];
      if (!parts.length) continue;
      const keptParts = [];
      const keptTypes = [];
      for (const p of parts) {
        const type = normalizeDemandType(state.rootTypes[p.root]) || normalizeDemandType(p.type) || '属性';
        if (!next.options.demandTypes.includes(type)) continue;
        keptParts.push(p.root);
        keptTypes.push(type);
      }
      if (!keptParts.length) continue;
      words.push({
        kw: rec.keyword,
        pop: Number(rec.popularity) || 0,
        parts: keptParts,
        partTypes: keptTypes,
        demands: keptTypes.slice()
      });
    }

    const planOpts = {
      category: next.category,
      businessTask: clone(next.businessTask),
      extra: { words, roots: rootsExtra },
      mr: { rows: clone(marketRows) },
      exclude: (next.businessTask.exclude || []).slice(),
      all: !!next.options.all,
      limit: next.options.limit
    };
    let plan;
    try {
      lm.prepareDemandCandidates(clone(planOpts));
      plan = lm.preparePlan(clone(planOpts));
    } catch (err) {
      throw new PlanError(
        'PLAN_BUILD_FAILED',
        `构造链接计划失败：${err && err.message ? err.message : String(err)}`
      );
    }
    const picked = plan && plan.P && Array.isArray(plan.P.picked) ? plan.P.picked : [];
    if (!picked.length) throw new PlanError('NO_CANDIDATES', '没有可生成的链接组合');
    enforceRowLimits(picked, next.options);
    if (Number(plan.segmentSize) > LIMITS.segmentRows) {
      throw new PlanError('ROW_LIMIT_EXCEEDED', `分段行数 ${plan.segmentSize} 超过上限 ${LIMITS.segmentRows}`);
    }
    state.planMeta = {
      totalCandidates: plan.totalCandidates,
      segmentSize: plan.segmentSize,
      segmentCount: plan.segmentCount,
      dataStatus: (plan.P && plan.P.dataStatus) || ''
    };

    /* ---- 阶段 C：售卖企划（按组合批次）---- */
    state.stage = 'briefs';
    const combosAll = picked.map((p) => ({
      comboId: p.comboId,
      keyword: p.keyword,
      parts: Array.isArray(p.parts) ? p.parts.slice() : [],
      partTypes: Array.isArray(p.partTypes) ? p.partTypes.slice() : [],
      demands: Array.isArray(p.demands) ? p.demands.slice() : [],
      positioning: p.positioning || '',
      userNeed: p.userNeed || ''
    }));
    const missingCombos = combosAll.filter((c) => !state.briefs[c.comboId]);
    for (const batchCombos of chunk(missingCombos, batch.briefBatchSize)) {
      const stop = readControl(control);
      if (stop) return stopInRun(next, stop, now, state);
      const result = await modelJson(
        PROMPT_IDS.sellingBrief,
        {
          category: next.category,
          businessConstraints: clone(next.businessTask),
          combos: clone(batchCombos),
          marketSample: clone(marketRows.slice(0, 8))
        },
        (parsed) => validateSellingBriefMap(batchCombos, parsed)
      );
      if (result.stopped) return stopInRun(next, result.stopped, now, state);
      Object.assign(state.briefs, result.value);
      next.work = state;
      notifyUpdate();
    }

    /* ---- 生成 20 列清单 ---- */
    state.stage = 'generate';
    const ai = {};
    for (const c of combosAll) {
      if (state.briefs[c.comboId]) ai[c.comboId] = state.briefs[c.comboId];
    }
    let gen;
    try {
      gen = lm.generate({ preparedPlan: plan, ai, aiMeta: {}, applicability: {} });
    } catch (err) {
      throw new PlanError(
        'PLAN_GENERATE_FAILED',
        `生成链接清单失败：${err && err.message ? err.message : String(err)}`
      );
    }
    const rows = (gen.entries || []).map((e) => contractOrder(e.row));
    enforceRowLimits(rows, next.options);
    const aiUsed = Number(gen.aiUsed) || 0;
    const aiFallbackUsed = Number(gen.aiFallbackUsed) || 0;
    next.usage.aiUsed = aiUsed;
    next.usage.aiFallbackUsed = aiFallbackUsed;
    const result = {
      rows,
      sheets: buildSheets(rows),
      links: rows.length,
      linksJson: rows.map((r) => clone(r)),
      linkMetadata: clone(gen.linkMetadata || {}),
      fileName: lm.exportFileBaseName(next.category, rows.length, aiUsed > 0),
      dataStatus: gen.dataStatus || '',
      aiUsed,
      aiFallbackUsed,
      titleFailures: Array.isArray(gen.titleFailures) ? gen.titleFailures.slice(0, 50) : [],
      planMeta: state.planMeta
    };
    state.stage = 'done';
    next.work = state;
    next.result = result;
    next.failure = null;
    next.status = 'reviewing';
    bump(next, 'generate', now);
    return { ok: true, outcome: 'reviewing', job: next };
  } catch (err) {
    const code = err instanceof PlanError ? err.code : 'JOB_FAILED';
    const message = err && err.message ? err.message : code;
    next.status = 'failed';
    next.result = null;
    next.work = state;
    next.failure = {
      code,
      message,
      stage: state.stage || '',
      attempts: err && err.attempts ? err.attempts : 1,
      at: nowIso(now)
    };
    bump(next, 'fail:' + code, now);
    return {
      ok: false,
      outcome: 'failed',
      error: { code, message, stage: next.failure.stage, attempts: next.failure.attempts },
      job: next
    };
  }
}

/* ------------------------------------------------------------------ */
/* 人工复核                                                           */
/* ------------------------------------------------------------------ */

function requireReviewing(job, action) {
  requireJob(job);
  if (job.status !== 'reviewing') {
    throw new PlanError('INVALID_TRANSITION', `${action} 只能在 reviewing 状态执行，当前状态 ${job.status}`);
  }
  if (!job.result || !Array.isArray(job.result.rows)) {
    throw new PlanError('NO_RESULT', '任务没有可复核的清单结果');
  }
}

function totalPagesOf(rows) {
  return Math.max(1, Math.ceil(rows.length / LIMITS.pageRows));
}

function parsePageId(page, totalPages) {
  let n = 0;
  if (typeof page === 'number' && Number.isFinite(page)) {
    n = Math.floor(page);
  } else if (typeof page === 'string') {
    const text = page.trim();
    const m = /^page-(\d+)$/i.exec(text);
    if (m) n = Number(m[1]);
    else if (/^\d+$/.test(text)) n = Number(text);
  }
  if (!Number.isInteger(n) || n < 1 || n > totalPages) {
    throw new PlanError('PAGE_NOT_FOUND', `页不存在：${String(page)}`);
  }
  return n;
}

function pageIdOfIndex(index) {
  return 'page-' + (Math.floor(index / LIMITS.pageRows) + 1);
}

function previewReview(job, params) {
  requireReviewing(job, 'previewReview');
  const rows = job.result.rows;
  const totalRows = rows.length;
  const totalPages = totalPagesOf(rows);
  const p = params && typeof params === 'object' ? params : {};
  const n = parsePageId(p.page === undefined ? 1 : p.page, totalPages);
  const pageId = 'page-' + n;
  const start = (n - 1) * LIMITS.pageRows;
  const end = Math.min(totalRows, start + LIMITS.pageRows);
  const mr = job.manualReview || { keptPages: [], excludedPages: [] };
  const keptSet = new Set(mr.keptPages || []);
  const excludedSet = new Set(mr.excludedPages || []);
  const pagesSummary = [];
  for (let i = 1; i <= totalPages; i++) {
    const id = 'page-' + i;
    const from = (i - 1) * LIMITS.pageRows;
    const to = Math.min(totalRows, from + LIMITS.pageRows);
    pagesSummary.push({
      id,
      from: from + 1,
      to,
      count: to - from,
      status: excludedSet.has(id) ? 'excluded' : keptSet.has(id) ? 'kept' : 'undecided'
    });
  }
  return {
    ok: true,
    page: {
      id: pageId,
      index: n - 1,
      from: start + 1,
      to: end,
      count: end - start,
      pageSize: LIMITS.pageRows,
      totalPages,
      totalRows
    },
    pages: pagesSummary,
    rows: rows.slice(start, end).map((row, offset) => ({
      index: start + offset,
      pageId,
      linkId: row['链接编号'] || lm.linkIdOf(start + offset),
      excluded: excludedSet.has(pageId),
      row
    })),
    manualReview: clone(job.manualReview)
  };
}

function reviewCorrectCategory(job, requestedCategory, now) {
  requireReviewing(job, 'reviewCorrectCategory');
  const requested = cleanText(requestedCategory);
  if (!requested) throw new PlanError('CATEGORY_INVALID', '更正后的类目不能为空');
  const payload = { rows: clone(job.result.rows), category: job.category };
  if (job.categoryCorrection) payload.categoryCorrection = clone(job.categoryCorrection);
  if (job.result.linkMetadata && typeof job.result.linkMetadata === 'object') {
    payload.linkMetadata = clone(job.result.linkMetadata);
  }
  let res;
  try {
    res = cat.planCorrection(payload, requested);
  } catch (err) {
    throw new PlanError(
      'CATEGORY_CORRECTION_FAILED',
      `类目更正失败：${err && err.message ? err.message : String(err)}`
    );
  }
  if (!res || !res.ok) {
    return {
      ok: false,
      code: (res && res.code) || 'CATEGORY_CORRECTION_FAILED',
      error: (res && res.error) || '类目更正未通过',
      job
    };
  }
  const next = clone(job);
  const nextCategory = cleanText(res.to) || requested;
  const fixedRows = (Array.isArray(res.rows) ? res.rows : []).map((r) => contractOrder(r));
  next.category = nextCategory;
  next.categoryCorrection = res.record ? clone(res.record) : next.categoryCorrection;
  next.manualReview = next.manualReview || { categoryCorrections: [], keptPages: [], excludedPages: [], confirmedKeep: false };
  const label = `${cleanText(res.from) || job.category}→${nextCategory}`;
  next.manualReview.categoryCorrections = (next.manualReview.categoryCorrections || []).concat([label]);
  if (next.result) {
    next.result.rows = fixedRows;
    next.result.linksJson = fixedRows.map((r) => clone(r));
    next.result.links = fixedRows.length;
    next.result.sheets = buildSheets(fixedRows);
    next.result.fileName = lm.exportFileBaseName(nextCategory, fixedRows.length, Number(next.result.aiUsed) > 0);
    if (res.linkMetadata && typeof res.linkMetadata === 'object') {
      next.result.linkMetadata = clone(res.linkMetadata);
    }
  }
  bump(next, 'reviewCorrectCategory', now);
  return {
    ok: true,
    code: 'corrected',
    from: cleanText(res.from) || job.category,
    to: nextCategory,
    rowsChanged: !!res.rowsChanged,
    slotCount: Number(res.slotCount) || 0,
    job: next
  };
}

function reviewKeepPage(job, page, now) {
  requireReviewing(job, 'reviewKeepPage');
  const rows = job.result.rows;
  const n = parsePageId(page, totalPagesOf(rows));
  const pageId = 'page-' + n;
  const mr = job.manualReview || { keptPages: [], excludedPages: [] };
  const excluded = (mr.excludedPages || []).slice();
  const kept = (mr.keptPages || []).slice();
  if (excluded.includes(pageId)) {
    throw new PlanError('PAGE_STATE_CONFLICT', `页 ${pageId} 已被排除，请先恢复`);
  }
  const next = clone(job);
  next.manualReview = next.manualReview || { categoryCorrections: [], keptPages: [], excludedPages: [], confirmedKeep: false };
  if (!kept.includes(pageId)) {
    kept.push(pageId);
    kept.sort((a, b) => Number(String(a).replace(/\D+/g, '')) - Number(String(b).replace(/\D+/g, '')));
  }
  next.manualReview.keptPages = kept;
  bump(next, 'reviewKeepPage', now);
  return { ok: true, pageId, job: next };
}

function reviewExcludePage(job, page, now) {
  requireReviewing(job, 'reviewExcludePage');
  const rows = job.result.rows;
  const n = parsePageId(page, totalPagesOf(rows));
  const pageId = 'page-' + n;
  const mr = job.manualReview || { keptPages: [], excludedPages: [] };
  const kept = (mr.keptPages || []).slice();
  const excluded = (mr.excludedPages || []).slice();
  if (kept.includes(pageId)) {
    throw new PlanError('PAGE_STATE_CONFLICT', `页 ${pageId} 已标记保留，如要排除请先取消保留`);
  }
  const next = clone(job);
  next.manualReview = next.manualReview || { categoryCorrections: [], keptPages: [], excludedPages: [], confirmedKeep: false };
  if (!excluded.includes(pageId)) {
    excluded.push(pageId);
    excluded.sort((a, b) => Number(String(a).replace(/\D+/g, '')) - Number(String(b).replace(/\D+/g, '')));
  }
  next.manualReview.excludedPages = excluded;
  bump(next, 'reviewExcludePage', now);
  return { ok: true, pageId, job: next };
}

function reviewRestorePage(job, page, now) {
  requireReviewing(job, 'reviewRestorePage');
  const rows = job.result.rows;
  const n = parsePageId(page, totalPagesOf(rows));
  const pageId = 'page-' + n;
  const mr = job.manualReview || { keptPages: [], excludedPages: [] };
  const excluded = (mr.excludedPages || []).slice();
  if (!excluded.includes(pageId)) {
    throw new PlanError('PAGE_NOT_EXCLUDED', `页 ${pageId} 未被排除，无需恢复`);
  }
  const next = clone(job);
  next.manualReview = next.manualReview || { categoryCorrections: [], keptPages: [], excludedPages: [], confirmedKeep: false };
  next.manualReview.excludedPages = excluded.filter((id) => id !== pageId);
  bump(next, 'reviewRestorePage', now);
  return { ok: true, pageId, job: next };
}

function reviewConfirmKeep(job, now) {
  requireReviewing(job, 'reviewConfirmKeep');
  if (job.manualReview && job.manualReview.confirmedKeep === true) {
    return { ok: true, rowCount: job.result.rows.length, job };
  }
  const rows = job.result.rows;
  const mr = job.manualReview || { keptPages: [], excludedPages: [] };
  const excluded = new Set(mr.excludedPages || []);
  const oldMeta = job.result.linkMetadata && typeof job.result.linkMetadata === 'object'
    ? job.result.linkMetadata
    : {};
  const newMeta = {};
  const keptRows = [];
  for (let i = 0; i < rows.length; i++) {
    const pageId = pageIdOfIndex(i);
    if (excluded.has(pageId)) continue;
    const oldId = String(rows[i]['链接编号'] || lm.linkIdOf(i));
    const newId = lm.linkIdOf(keptRows.length);
    if (oldMeta[oldId] !== undefined) newMeta[newId] = clone(oldMeta[oldId]);
    keptRows.push(contractOrder({ ...rows[i], 链接编号: newId }));
  }
  if (!keptRows.length) throw new PlanError('NO_ROWS_LEFT', '排除后没有剩余行，无法确认保留');
  const next = clone(job);
  const aiUsed = Number(next.result.aiUsed) > 0;
  next.result = {
    ...next.result,
    rows: keptRows,
    linksJson: keptRows.map((r) => clone(r)),
    links: keptRows.length,
    sheets: buildSheets(keptRows),
    linkMetadata: newMeta,
    fileName: lm.exportFileBaseName(next.category, keptRows.length, aiUsed)
  };
  next.manualReview = next.manualReview || { categoryCorrections: [], keptPages: [], excludedPages: [], confirmedKeep: false };
  next.manualReview.confirmedKeep = true;
  next.status = 'done';
  bump(next, 'reviewConfirmKeep', now);
  return { ok: true, rowCount: keptRows.length, job: next };
}

function buildExportRequests(job, format) {
  requireJob(job);
  const fmt = String(format || 'xlsx').toLowerCase();
  if (fmt !== 'xlsx' && fmt !== 'csv') {
    throw new PlanError('EXPORT_FORMAT_INVALID', '导出格式只支持 xlsx 或 csv');
  }
  if (job.status !== 'done' || !job.manualReview || job.manualReview.confirmedKeep !== true) {
    throw new PlanError('EXPORT_NOT_CONFIRMED', '人工复核尚未确认保留，不能导出');
  }
  if (!job.budget || job.budget.confirmedByUser !== true) {
    throw new PlanError('CONFIRMATION_REQUIRED', '预算尚未确认，不能导出');
  }
  const rows = job.result && Array.isArray(job.result.rows) ? job.result.rows : [];
  if (!rows.length) throw new PlanError('NO_ROWS_LEFT', '没有可导出的行');
  const aiUsed = Number(job.result.aiUsed) > 0;
  const base = lm.exportFileBaseName(job.category, rows.length, aiUsed);
  const segments = [];
  for (let i = 0; i < rows.length; i += LIMITS.segmentRows) {
    const index = Math.floor(i / LIMITS.segmentRows);
    segments.push({
      index,
      name: index === 0 ? '链接上架清单' : `链接上架清单_${index + 1}`,
      rows: rows
        .slice(i, i + LIMITS.segmentRows)
        .map((r) => COLUMNS.map((c) => (r && r[c] !== undefined && r[c] !== null ? String(r[c]) : '')))
    });
  }
  if (fmt === 'xlsx') {
    return {
      op: 'save-xlsx',
      format: 'xlsx',
      input: {
        workbooks: [
          {
            fileName: base + '.xlsx',
            sheets: segments.map((s) => ({ name: s.name, columns: COLUMNS.slice(), rows: s.rows }))
          }
        ]
      }
    };
  }
  const multi = segments.length > 1;
  return {
    op: 'save-csv',
    format: 'csv',
    input: {
      tables: segments.map((s) => ({
        fileName: base + (multi ? '_' + (s.index + 1) : '') + '.csv',
        columns: COLUMNS.slice(),
        rows: s.rows
      }))
    }
  };
}

/* ------------------------------------------------------------------ */
/* 输出合同与序列化                                                    */
/* ------------------------------------------------------------------ */

function toPlanOutput(job) {
  requireJob(job);
  const rowsIn = job.result && Array.isArray(job.result.rows) ? job.result.rows : [];
  const rows = rowsIn.map((r) => contractOrder(r));
  const budget = job.budget || {};
  const mr = job.manualReview || {};
  const constraints = job.businessTask && typeof job.businessTask === 'object' ? job.businessTask : {};
  return {
    schemaVersion: EXPORT_SCHEMA_VERSION,
    budget: {
      estimatedModelCalls: Number(budget.estimatedModelCalls) || 0,
      estimatedRuntimeCalls: Number(budget.estimatedRuntimeCalls) || 0,
      confirmedByUser: budget.confirmedByUser === true,
      note: typeof budget.note === 'string' ? budget.note : ''
    },
    manualReview: {
      categoryCorrections: Array.isArray(mr.categoryCorrections) ? mr.categoryCorrections.map(String) : [],
      keptPages: Array.isArray(mr.keptPages) ? mr.keptPages.map(String) : [],
      excludedPages: Array.isArray(mr.excludedPages) ? mr.excludedPages.map(String) : [],
      confirmedKeep: mr.confirmedKeep === true
    },
    businessConstraints: clone(constraints),
    columns: COLUMNS.slice(),
    rows
  };
}

function serializeJob(job) {
  return JSON.stringify(job);
}

function deserializeJob(text) {
  let obj;
  try {
    obj = typeof text === 'string' ? JSON.parse(text) : text;
  } catch (_) {
    throw new PlanError('JOB_JSON_INVALID', '任务 JSON 无法解析');
  }
  if (!obj || typeof obj !== 'object' || obj.schema !== JOB_SCHEMA) {
    throw new PlanError('JOB_SCHEMA_INVALID', '任务 JSON 缺少有效 schema');
  }
  if (!JOB_STATUSES.includes(obj.status)) {
    throw new PlanError('JOB_SCHEMA_INVALID', `任务状态非法：${String(obj.status)}`);
  }
  return obj;
}

module.exports = Object.freeze({
  PLAN_CORE_VERSION,
  JOB_SCHEMA,
  JOB_STATUSES,
  TRANSITIONS,
  DEMAND_TYPES,
  LIMITS,
  CATEGORY_VOTE,
  DEFAULTS,
  COLUMNS,
  PROMPT_IDS,
  EXPORT_SCHEMA_VERSION,
  PlanError,
  parseTable,
  parseModelJson,
  normalizeDemandType,
  normalizeDemandTypes,
  validateKeywordRootMap,
  validateDemandClassifyMap,
  validateSellingBriefMap,
  resolveCategoryVote,
  applyCategoryVoteToRoots,
  createJob,
  estimateJob,
  confirmBudget,
  startJob,
  pauseJob,
  resumeJob,
  terminateJob,
  failJob,
  enforceRowLimits,
  runJob,
  previewReview,
  reviewCorrectCategory,
  reviewKeepPage,
  reviewExcludePage,
  reviewRestorePage,
  reviewConfirmKeep,
  buildExportRequests,
  toPlanOutput,
  serializeJob,
  deserializeJob
});
