"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// packages/xs/crm/index.ts
var crm_exports = {};
__export(crm_exports, {
  crmAuditListPage: () => crmAuditListPage,
  crmDataAnalysisPage: () => crmDataAnalysisPage,
  crmPlatformPackage: () => crmPlatformPackage,
  crmRetrainingStatusPage: () => crmRetrainingStatusPage,
  crmStudentManagementPage: () => crmStudentManagementPage,
  crmStudentStatusPage: () => crmStudentStatusPage,
  default: () => crm_default
});
module.exports = __toCommonJS(crm_exports);

// packages/xs/crm/shared/action-handler.ts
var import_plugins = require("@dabi/plugins");

// packages/xs/crm/shared/normalize.ts
function crmRecord(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function crmText(value, max = 4e3) {
  return value == null ? "" : String(value).replace(/\s+/gu, " ").trim().slice(0, max);
}
function crmNonNegativeInteger(value) {
  const number = Math.floor(Number(value));
  return Number.isFinite(number) && number >= 0 ? number : 0;
}
function normalizeColumn(value) {
  const raw = crmRecord(value);
  const key = crmText(raw?.key, 120);
  const header = crmText(raw?.header, 240);
  const normalizedKey = key.toLowerCase();
  if (!key || !header || ["__proto__", "prototype", "constructor"].includes(normalizedKey) || /password|passwd|pwd|token|secret|cookie|session|authorization|mima|密码/iu.test(`${key} ${header}`)) return null;
  const width = Math.floor(Number(raw?.width));
  return { key, header, width: Number.isFinite(width) ? Math.min(80, Math.max(8, width)) : 20 };
}
function normalizeCrmCsvExport(value, messages) {
  const raw = crmRecord(value);
  if (!raw || raw.ok !== true) {
    return { ok: false, message: crmText(raw?.message, 1e3) || messages.unavailable };
  }
  const columns = Array.isArray(raw.columns) ? raw.columns.map(normalizeColumn).filter((item) => Boolean(item)) : [];
  const allowedKeys = new Set(columns.map((column) => column.key));
  const rows = Array.isArray(raw.rows) ? raw.rows.flatMap((value2) => {
    const input = crmRecord(value2);
    if (!input) return [];
    const output = {};
    for (const key of allowedKeys) {
      const cell = input[key];
      if (cell == null) output[key] = "";
      else if (["string", "number", "boolean"].includes(typeof cell)) {
        output[key] = cell;
      } else output[key] = crmText(cell);
    }
    return [output];
  }) : [];
  const result = {
    ok: true,
    periodId: crmText(raw.periodId, 120),
    periodName: crmText(raw.periodName, 240) || "\u5F53\u524D\u671F\u6570",
    filterFingerprint: /^[0-9a-f]{8}$/u.test(crmText(raw.filterFingerprint, 8)) ? crmText(raw.filterFingerprint, 8) : "",
    fileSuffix: crmText(raw.fileSuffix, 240),
    sourceCount: crmNonNegativeInteger(raw.sourceCount),
    columns,
    rows
  };
  if (columns.length === 0) return { ok: false, message: messages.columnsUnavailable };
  if (rows.length === 0) return { ok: false, message: messages.empty };
  return result;
}

// packages/xs/crm/shared/action-handler.ts
var CRM_COLLECT_TIMEOUT_MS = 3e4;
function safeSegment(value, fallback) {
  const cleaned = value.trim().replace(/[\\/:*?"<>|]/gu, "").replace(/[\s.]+$/gu, "").replace(/^[\s.]+/gu, "").slice(0, 120);
  return cleaned || fallback;
}
function actionPayload(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}
function payloadText(value, max = 240) {
  return value == null ? "" : String(value).trim().slice(0, max);
}
function createCrmCsvActionHandler(config) {
  return async (context) => {
    const runId = `${config.runIdPrefix}:${context.capability}:${Date.now()}`;
    if (context.capability !== config.capability) {
      return { status: "error", runId, errorCode: "ACTION_NOT_SUPPORTED", message: config.unsupportedMessage };
    }
    (0, import_plugins.updateActionStatus)({ phase: "running", progress: 10, message: "\u6B63\u5728\u8BFB\u53D6\u5F53\u524D\u671F\u6570\u548C\u7B5B\u9009\u6761\u4EF6" });
    let rawExport;
    try {
      rawExport = await (0, import_plugins.evalPage)(config.collectorJs, { timeoutMs: CRM_COLLECT_TIMEOUT_MS });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error ?? "");
      return {
        status: "error",
        runId,
        errorCode: config.collectErrorCode,
        message: /timeout|timed out|超时/iu.test(message) ? "\u8BFB\u53D6\u6570\u636E\u8D85\u65F6\uFF0C\u8BF7\u91CD\u8BD5" : "\u8BFB\u53D6\u6570\u636E\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5"
      };
    }
    const collected = normalizeCrmCsvExport(rawExport, config.messages);
    if (!collected.ok) {
      return {
        status: "error",
        runId,
        errorCode: config.collectErrorCode,
        message: collected.message
      };
    }
    const expected = actionPayload(context.payload);
    const expectedPeriodId = payloadText(expected.periodId, 120);
    const expectedPeriodName = payloadText(expected.periodName);
    const expectedFilterIdentity = payloadText(expected.filterIdentity, 8);
    const periodChanged = expectedPeriodId ? collected.periodId !== expectedPeriodId : Boolean(expectedPeriodName && collected.periodName !== expectedPeriodName);
    const filterChanged = Boolean(
      expectedFilterIdentity && collected.filterFingerprint !== expectedFilterIdentity
    );
    if (periodChanged || filterChanged) {
      return {
        status: "error",
        runId,
        errorCode: "CRM_PAGE_CONTEXT_CHANGED",
        message: "\u9875\u9762\u671F\u6570\u6216\u7B5B\u9009\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u7B49\u5F85\u4FA7\u680F\u5237\u65B0\u540E\u91CD\u65B0\u5BFC\u51FA"
      };
    }
    const countUnit = config.countUnit ?? "\u5BB6\u4F01\u4E1A";
    (0, import_plugins.updateActionStatus)({
      phase: "running",
      progress: 82,
      message: `\u5DF2\u8BFB\u53D6 ${collected.sourceCount} ${countUnit}\uFF0C\u6B63\u5728\u751F\u6210 CSV`
    });
    const periodName = safeSegment(collected.periodName, config.fallbackPeriodName);
    const fileSuffix = safeSegment(collected.fileSuffix, "");
    const fileBaseName = [periodName, config.fileLabel, fileSuffix].filter(Boolean).join("_");
    const saved = await (0, import_plugins.saveCSV)({
      path: ["CRM", config.outputDirectory, periodName].join("/"),
      tables: [{
        fileName: `${fileBaseName}.csv`,
        columns: collected.columns.map((column) => ({
          key: column.key,
          header: column.header,
          format: column.key === "xh" ? "integer" : "text"
        })),
        rows: collected.rows
      }],
      resourceCacheMetadata: {
        periodId: collected.periodId,
        periodName: collected.periodName,
        sourceCount: collected.sourceCount,
        rowCount: collected.rows.length,
        columnCount: collected.columns.length
      }
    });
    if (!saved.ok || saved.saved.length === 0) {
      return {
        status: "error",
        runId,
        errorCode: config.saveErrorCode,
        message: saved.message || `${config.fileLabel} CSV \u4FDD\u5B58\u5931\u8D25`
      };
    }
    return {
      status: "done",
      runId,
      progress: 100,
      count: collected.sourceCount,
      collectedCount: collected.rows.length,
      outputFiles: saved.saved.map((file) => file.path),
      fileIds: saved.saved.map((file) => file.fileId),
      dataDir: saved.dataDir,
      message: `\u5DF2\u5BFC\u51FA ${collected.sourceCount} ${countUnit}`,
      context: {
        periodId: collected.periodId,
        periodName: collected.periodName,
        sourceCount: collected.sourceCount,
        rowCount: collected.rows.length
      }
    };
  };
}

// packages/xs/crm/shared/extract.ts
async function extractCrmPage(context, config) {
  let data = config.normalize(await context.eval(config.probeJs).catch(() => null));
  if (!data) {
    await context.sleep(500);
    const stillCurrent = await context.eval("location.href").catch(() => "");
    if (stillCurrent !== context.url) return null;
    data = config.normalize(await context.eval(config.probeJs).catch(() => null));
  }
  if (!data) return null;
  config.seed(context, data);
  return config.build(data, context);
}

// packages/xs/crm/shared/observation.ts
function createCrmPollObservation(config) {
  const observation = {
    id: config.id,
    mode: "poll",
    lifecycle: "sidepanel",
    intervalMs: 1e3,
    runImmediately: true
  };
  const signatures = /* @__PURE__ */ new Map();
  function key(context) {
    return context.tabId == null ? context.pageIdentitySeed ?? context.pageIdentity ?? context.url : `tab:${context.tabId}`;
  }
  function remember(context, data) {
    const contextKey = key(context);
    const next = config.signature(data);
    if (signatures.get(contextKey) === next) return false;
    signatures.delete(contextKey);
    signatures.set(contextKey, next);
    while (signatures.size > 40) {
      const oldest = signatures.keys().next().value;
      if (oldest == null) break;
      signatures.delete(oldest);
    }
    return true;
  }
  return {
    observation,
    observations: [observation],
    seed(context, data) {
      remember(context, data);
    },
    async observe(context) {
      if (context.event.mode !== "poll") return null;
      const data = config.normalize(await context.eval(config.probeJs).catch(() => null));
      if (!data || !remember(context, data)) return null;
      return config.build(data, context);
    },
    reset() {
      signatures.clear();
    }
  };
}

// packages/xs/crm/shared/viewmodel.ts
function buildCrmCsvPageResult(input, config) {
  const { data } = input;
  const periodIdentity = data.periodId || data.periodName;
  const entityKey = `${config.entityNamespace}:${periodIdentity}`;
  const filterIdentity = data.filterFingerprint;
  const datasetKey = `${entityKey}:filter:${filterIdentity}`;
  const referenceToken = `@${config.resourceTitle}`;
  const analysisLabel = `\u5206\u6790${config.resourceTitle}`;
  const analysisPrompt = `\u8BF7\u5206\u6790\u5F53\u524D\u5BFC\u51FA\u7684${config.resourceTitle} ${referenceToken}`;
  const resource = {
    id: config.resourceId,
    title: config.resourceTitle,
    type: "data-table",
    referenceToken,
    previewable: false,
    actions: [{
      id: config.actionId,
      type: "export",
      label: config.actionLabel,
      capability: config.capability,
      payload: {
        periodId: data.periodId,
        periodName: data.periodName,
        filterIdentity
      },
      defaultState: "ready",
      tooltip: config.tooltip,
      metadata: {
        cacheResourceKind: config.cacheResourceKind,
        cacheSourceIdentity: `${periodIdentity}:${filterIdentity}`,
        cacheLabel: `${data.periodName} ${config.resourceTitle}`,
        readyTooltip: config.tooltip,
        runningLabel: "\u5BFC\u51FA\u4E2D",
        runningMessage: config.runningMessage,
        doneLabel: "\u67E5\u770B\u7ED3\u679C",
        doneTooltip: "\u70B9\u51FB\u6253\u5F00csv",
        errorLabel: "\u91CD\u8BD5",
        errorTooltip: `\u91CD\u65B0\u5BFC\u51FA${config.resourceTitle}`,
        initialProgress: 10
      }
    }],
    metadata: { cardActionId: config.actionId, doneAction: "open-result" }
  };
  const viewModel = {
    schemaVersion: 1,
    site: "generic",
    platform: "generic",
    module: config.module,
    pageType: "report",
    identity: {
      key: datasetKey,
      stableKey: entityKey,
      displayKey: data.periodName,
      sourceUrl: input.url,
      sourceTitle: input.title,
      entityType: "report",
      entityId: periodIdentity
    },
    scope: {
      entityKey,
      datasetKey,
      pageKey: config.pageKey,
      cacheKey: datasetKey
    },
    refreshPolicy: {
      entityChange: "preserve-conversation",
      datasetChange: "replace-resources",
      pageChange: "ignore",
      urlChange: "refresh",
      contentChange: "refresh"
    },
    interaction: { composerEnabled: true },
    resources: [resource],
    card: {
      title: "CRM",
      info: { title: config.resourceTitle, tags: config.tags(data) },
      sections: [{
        kind: "resources",
        id: `${config.resourceId}-resources`,
        title: "\u8D44\u6E90/\u6570\u636E",
        resourceIds: [config.resourceId]
      }]
    },
    suggestions: [{
      id: `${config.module.replaceAll(".", "-")}-analyze-current-export`,
      label: analysisLabel,
      prompt: analysisPrompt,
      requiredResources: [{ resourceId: config.resourceId }]
    }],
    references: [{
      token: referenceToken,
      label: config.resourceTitle,
      resourceId: config.resourceId,
      description: `${config.tooltip} CSV`
    }],
    message: config.message(data)
  };
  return { data, viewModel };
}

// packages/xs/crm/shared/page.ts
function createCrmCsvPage(config) {
  const runAction = createCrmCsvActionHandler({
    ...config.action,
    capability: config.capability,
    collectorJs: config.collectorJs
  });
  const buildResult = (input) => buildCrmCsvPageResult(input, { ...config.viewModel, capability: config.capability });
  const observation = createCrmPollObservation({
    id: `${config.id}:state`,
    probeJs: config.probeJs,
    normalize: config.normalizeSummary,
    signature: config.signature,
    build: (data, context) => buildResult({ data, url: context.url, title: context.title })
  });
  const isUrl = (value) => {
    try {
      const url = new URL(value);
      const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/u, "") : url.pathname;
      return url.protocol === "https:" && url.hostname.toLowerCase() === "ltly.abujlb.com" && path === config.routePath;
    } catch {
      return false;
    }
  };
  const page = {
    id: config.id,
    match: (context) => isUrl(context.url),
    actions: { [config.capability]: runAction },
    observations: () => observation.observations,
    observe: observation.observe,
    extract: (context) => extractCrmPage(context, {
      probeJs: config.probeJs,
      normalize: config.normalizeSummary,
      seed: observation.seed,
      build: (data, pageContext) => buildResult({
        data,
        url: pageContext.url,
        title: pageContext.title
      })
    })
  };
  return {
    page,
    isUrl,
    runAction,
    buildResult,
    observe: observation.observe,
    resetObservation: observation.reset,
    normalizeExport: (value) => normalizeCrmCsvExport(value, config.action.messages)
  };
}

// packages/xs/crm/shared/component.ts
function buildCrmComponentFinderJs(input) {
  if (!/^[A-Za-z_$][\w$]*$/u.test(input.functionName)) {
    throw new Error(`\u65E0\u6548\u7684 CRM \u7EC4\u4EF6\u67E5\u627E\u51FD\u6570\u540D\uFF1A${input.functionName}`);
  }
  const checks = input.requiredMethods.map((method) => `typeof candidate[${JSON.stringify(method)}] === 'function'`);
  if (input.postUrl) {
    checks.unshift(`String(candidate.post_url || '').replace(/^\\/+|\\/+$/g, '') === ${JSON.stringify(input.postUrl)}`);
  }
  const matches = checks.join(" && ") || "true";
  return `
function ${input.functionName}() {
  var seen = new Set();
  function matchesCrmComponent(candidate) {
    return candidate && ${matches};
  }
  var root = document.querySelector('#app');
  var queue = root && root.__vue__ ? [root.__vue__] : [];
  while (queue.length) {
    var current = queue.shift();
    if (!current || seen.has(current)) continue;
    seen.add(current);
    if (matchesCrmComponent(current)) return current;
    if (Array.isArray(current.$children)) queue.push.apply(queue, current.$children);
  }
  var elements = document.querySelectorAll('*');
  for (var index = 0; index < elements.length; index += 1) {
    var component = elements[index].__vue__;
    while (component) {
      if (!seen.has(component)) {
        seen.add(component);
        if (matchesCrmComponent(component)) return component;
      }
      component = component.$parent;
    }
  }
  return null;
}
`;
}
var CRM_BROWSER_SCRIPT_HELPERS_JS = `
function crmWait(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); }
async function crmFindReadyComponent(finder) {
  var component = null;
  for (var attempt = 0; attempt < 20; attempt += 1) {
    component = finder();
    if (component && Array.isArray(component.cols) && component.cols.length > 0) return component;
    await crmWait(250);
  }
  return component;
}
function crmClean(value) {
  return value == null ? '' : String(value).replace(/\\s+/g, ' ').trim();
}
function crmSensitive(value) {
  return /password|passwd|pwd|token|secret|cookie|session|authorization|mima|\u5BC6\u7801/i.test(String(value || ''));
}
function crmSafeField(field, header) {
  return field && !crmSensitive(field) && !crmSensitive(header)
    && field !== '__proto__' && field !== 'prototype' && field !== 'constructor';
}
function crmFilterFingerprint(params) {
  var filterJson = JSON.stringify(params);
  var filterHash = 0x811c9dc5;
  for (var index = 0; index < filterJson.length; index += 1) {
    filterHash ^= filterJson.charCodeAt(index);
    filterHash = Math.imul(filterHash, 0x01000193);
  }
  return (filterHash >>> 0).toString(16).padStart(8, '0');
}
function crmAddColumn(columns, keys, key, header, width) {
  if (!crmSafeField(key, header) || !header || keys.has(key)) return;
  keys.add(key);
  columns.push({ key: key, header: header, width: width });
}
function crmProjectRows(inputRows, columns) {
  return inputRows.map(function (row) {
    var output = {};
    columns.forEach(function (column) {
      var value = row[column.key];
      if (value == null) output[column.key] = '';
      else if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
        output[column.key] = value;
      } else if (Array.isArray(value)) output[column.key] = value.map(crmClean).filter(Boolean).join(';');
      else output[column.key] = crmClean(value);
    });
    return output;
  });
}
`;

// packages/xs/crm/shared/period.ts
var CRM_CURRENT_PERIOD_RESOLVER_JS = `
function resolveCrmCurrentPeriod(component) {
  function periodText(value) {
    return value == null ? '' : String(value).replace(/\\s+/g, ' ').trim();
  }
  function periodRecord(value) {
    return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
  }
  function samePeriod(record, periodId) {
    if (!record) return false;
    if (!periodId) return true;
    return periodText(record.id || record.pqid) === periodId;
  }
  var periodId = periodText(component && component.pqid);
  var currentPeriod = periodRecord(component && component.pq);
  var periodDetails = periodRecord(component && component.pqxx);
  var selectedPeriod = samePeriod(currentPeriod, periodId) ? currentPeriod : null;
  if (!selectedPeriod && samePeriod(periodDetails, periodId)) selectedPeriod = periodDetails;
  if (!selectedPeriod && Array.isArray(component && component.pqList)) {
    selectedPeriod = component.pqList.find(function (period) {
      return samePeriod(periodRecord(period), periodId);
    }) || null;
  }
  if (!selectedPeriod) selectedPeriod = currentPeriod || periodDetails;
  if (!periodId && selectedPeriod) periodId = periodText(selectedPeriod.id || selectedPeriod.pqid);
  var periodName = '';
  try {
    if (selectedPeriod && component.$common && typeof component.$common.commonPq === 'function') {
      periodName = periodText(component.$common.commonPq(selectedPeriod));
    }
  } catch (_error) {}
  if (!periodName && selectedPeriod) {
    periodName = periodText(
      selectedPeriod.qs || selectedPeriod.pqmc || selectedPeriod.name
        || selectedPeriod.title || selectedPeriod.label,
    );
  }
  if (!periodName) periodName = periodText(component && component.qs);
  return { periodId: periodId, periodName: periodName };
}
`;

// packages/xs/crm/audit-list/adapter.ts
function normalizeCrmAuditListSummary(value) {
  const raw = crmRecord(value);
  if (!raw || raw.ready !== true) return null;
  const periodId = crmText(raw.periodId, 120);
  const periodName = crmText(raw.periodName, 240);
  if (!periodId && !periodName) return null;
  const filterFingerprint = crmText(raw.filterFingerprint, 8);
  return {
    ready: true,
    periodId,
    periodName: periodName || `\u671F\u6570 ${periodId}`,
    visibleRowCount: crmNonNegativeInteger(raw.visibleRowCount),
    totalCount: crmNonNegativeInteger(raw.totalCount),
    filterFingerprint: /^[0-9a-f]{8}$/u.test(filterFingerprint) ? filterFingerprint : "811c9dc5"
  };
}
var CRM_AUDIT_LIST_COMPONENT_FINDER_JS = buildCrmComponentFinderJs({
  functionName: "findCrmAuditListComponent",
  postUrl: "shmd",
  requiredMethods: ["downLoad", "exportXlsxAndTp"]
});
var CRM_AUDIT_LIST_HELPERS_JS = `
function crmAuditListFilterParams(component) {
  var params = {
    tjzs: component.tjzs,
    cznyd: component.cznyd,
    qyzt: component.qyzt,
  };
  var fileType = crmClean(component.fileType);
  var fileValue = crmClean(component.fileValue);
  if (fileValue && /^[A-Za-z0-9_]+$/.test(fileType) && !crmSensitive(fileType)) {
    params[fileType] = fileValue;
  }
  var safeParams = {};
  Object.keys(params).sort().forEach(function (key) {
    var value = params[key];
    if (value == null || typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      safeParams[key] = value;
    }
  });
  return safeParams;
}
`;
var CRM_AUDIT_LIST_PROBE_JS = `(() => {
  ${CRM_BROWSER_SCRIPT_HELPERS_JS}
  ${CRM_AUDIT_LIST_COMPONENT_FINDER_JS}
  ${CRM_CURRENT_PERIOD_RESOLVER_JS}
  ${CRM_AUDIT_LIST_HELPERS_JS}
  var component = findCrmAuditListComponent();
  if (!component) return { ready: false };
  var period = resolveCrmCurrentPeriod(component);
  var safeParams = crmAuditListFilterParams(component);
  return {
    ready: true,
    periodId: period.periodId,
    periodName: period.periodName,
    visibleRowCount: Array.isArray(component.shList) ? component.shList.length : 0,
    totalCount: Math.max(0, Math.floor(Number(component.total) || 0)),
    filterFingerprint: crmFilterFingerprint(safeParams),
  };
})()`;
var CRM_AUDIT_LIST_EXPORT_JS = `(async () => {
  ${CRM_BROWSER_SCRIPT_HELPERS_JS}
  ${CRM_AUDIT_LIST_COMPONENT_FINDER_JS}
  ${CRM_CURRENT_PERIOD_RESOLVER_JS}
  ${CRM_AUDIT_LIST_HELPERS_JS}
  var component = await crmFindReadyComponent(findCrmAuditListComponent);
  if (!component) return { ok: false, message: '\u672A\u627E\u5230 CRM \u5BA1\u6838\u540D\u5355\u9875\u9762\u7EC4\u4EF6' };
  if (!Array.isArray(component.cols) || component.cols.length === 0) {
    return { ok: false, message: 'CRM \u5BA1\u6838\u540D\u5355\u9875\u9762\u5C1A\u672A\u52A0\u8F7D\u5BFC\u51FA\u5217\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5' };
  }
  var period = resolveCrmCurrentPeriod(component);
  var filterParams = crmAuditListFilterParams(component);
  var params = {
    id: component.pqid,
    password: component.password,
    qsid: component.pqid,
    order: component.sortType,
    tjzs: component.tjzs,
    cznyd: component.cznyd,
    qyzt: component.qyzt,
  };
  var fileType = crmClean(component.fileType);
  var fileValue = crmClean(component.fileValue);
  if (fileValue && /^[A-Za-z0-9_]+$/.test(fileType) && !crmSensitive(fileType)) params[fileType] = fileValue;
  var response;
  try {
    var postUrl = String(component.post_url || '').replace(/^\\/+|\\/+$/g, '');
    response = await component.$post(postUrl + '/download', params);
  } catch (error) {
    return { ok: false, message: crmClean(error && error.message) || 'CRM \u5BA1\u6838\u540D\u5355\u63A5\u53E3\u8BF7\u6C42\u5931\u8D25' };
  }
  var payload = response && response.data;
  if (!payload || String(payload.code) !== '0') {
    return { ok: false, message: crmClean(payload && payload.content) || 'CRM \u5BA1\u6838\u540D\u5355\u63A5\u53E3\u8FD4\u56DE\u5931\u8D25' };
  }
  var sourceRows = Array.isArray(payload.data) ? payload.data : [];
  var preparedRows = sourceRows.flatMap(function (source, sourceIndex) {
    if (!source || typeof source !== 'object' || Array.isArray(source)) return [];
    var row = Object.assign({}, source);
    row.xh = sourceIndex + 1;
    row.sfxbqy = source.sfxbqy == 0 ? '\u5426' : '\u662F';
    return [row];
  });
  function displayFilterValue(field, value) {
    var rawValue = crmClean(value);
    if (!rawValue) return '';
    try {
      if (component.$common && typeof component.$common.getSjzdDictname === 'function') {
        var label = crmClean(component.$common.getSjzdDictname(component.sjzd || {}, field, value));
        if (label) return label;
      }
    } catch (_error) {}
    return rawValue;
  }
  var filterParts = [];
  function addFilterPart(label, field, value) {
    var displayValue = displayFilterValue(field, value);
    if (displayValue) filterParts.push(crmClean(label) + '-' + displayValue);
  }
  addFilterPart('\u7B7E\u7EA6\u72B6\u6001', 'qyzt', component.qyzt);
  addFilterPart('\u63A8\u8350\u6307\u6570', 'tjzs', component.tjzs);
  addFilterPart('\u6210\u957F\u96BE\u6613\u5EA6', 'cznyd', component.cznyd);
  if (fileValue) {
    var fileLabel = fileType;
    component.cols.some(function (column) {
      if (crmClean(column && column.field) !== fileType) return false;
      fileLabel = crmClean(column && column.title) || fileType;
      return true;
    });
    addFilterPart(fileLabel, fileType, fileValue);
  }
  var columns = [];
  var columnKeys = new Set();
  component.cols.forEach(function (column) {
    var title = crmClean(column && column.title);
    var field = crmClean(column && column.field);
    if (title === '\u5E8F\u53F7') crmAddColumn(columns, columnKeys, 'xh', title, 10);
    else if (field) {
      var width = title === '\u7EC4\u53F7' ? 10
        : title === '\u5E97\u94FA\u540D\u79F0' || title === '\u4F01\u4E1A\u540D\u79F0' ? 30 : 20;
      crmAddColumn(columns, columnKeys, field, title || field, width);
    }
  });
  var rows = crmProjectRows(preparedRows, columns);
  return {
    ok: true,
    periodId: period.periodId,
    periodName: period.periodName || '\u5F53\u524D\u671F\u6570',
    filterFingerprint: crmFilterFingerprint(filterParams),
    fileSuffix: filterParts.join('_'),
    sourceCount: sourceRows.length,
    columns: columns,
    rows: rows,
  };
})()`;

// packages/xs/crm/audit-list/index.ts
var CRM_AUDIT_LIST_EXPORT_CAPABILITY = "crm.audit-list.export";
var module2 = createCrmCsvPage({
  id: "builtin:crm-audit-list",
  routePath: "/shmd",
  capability: CRM_AUDIT_LIST_EXPORT_CAPABILITY,
  probeJs: CRM_AUDIT_LIST_PROBE_JS,
  collectorJs: CRM_AUDIT_LIST_EXPORT_JS,
  normalizeSummary: normalizeCrmAuditListSummary,
  signature: (data) => [
    data.periodId,
    data.periodName,
    data.visibleRowCount,
    data.totalCount,
    data.filterFingerprint
  ].join("\0"),
  action: {
    runIdPrefix: "crm-audit-list",
    outputDirectory: "\u5BA1\u6838\u540D\u5355",
    fileLabel: "\u5BA1\u6838\u540D\u5355",
    fallbackPeriodName: "\u5F53\u524D\u671F\u6570",
    unsupportedMessage: "\u4E0D\u652F\u6301\u7684 CRM \u5BA1\u6838\u540D\u5355\u52A8\u4F5C",
    collectErrorCode: "CRM_AUDIT_LIST_EXPORT_FAILED",
    saveErrorCode: "CRM_AUDIT_LIST_CSV_SAVE_FAILED",
    messages: {
      unavailable: "CRM \u9875\u9762\u6CA1\u6709\u8FD4\u56DE\u53EF\u5BFC\u51FA\u7684\u5BA1\u6838\u540D\u5355",
      columnsUnavailable: "CRM \u5BA1\u6838\u540D\u5355\u9875\u9762\u5C1A\u672A\u52A0\u8F7D\u5BFC\u51FA\u5217\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5",
      empty: "\u5F53\u524D CRM \u7B5B\u9009\u8303\u56F4\u6CA1\u6709\u53EF\u5BFC\u51FA\u7684\u5BA1\u6838\u540D\u5355"
    }
  },
  viewModel: {
    module: "crm.audit-list",
    entityNamespace: "crm:audit-list",
    pageKey: "audit-list",
    resourceId: "crm-audit-list:export",
    resourceTitle: "\u5BA1\u6838\u540D\u5355",
    actionId: "export-audit-list",
    actionLabel: "\u5B66\u5458\u5217\u8868",
    cacheResourceKind: "crm.audit-list.csv",
    tooltip: "\u5BFC\u51FA\u5F53\u524D\u671F\u6570\u548C\u7B5B\u9009\u8303\u56F4\u7684\u5BA1\u6838\u540D\u5355",
    runningMessage: "\u6B63\u5728\u8BFB\u53D6\u5E76\u5BFC\u51FA\u5BA1\u6838\u540D\u5355",
    tags: (data) => [data.periodName, `\u5171 ${data.totalCount} \u5BB6\u4F01\u4E1A`],
    message: (data) => `\u6B63\u5728\u67E5\u770B CRM\u300C**${data.periodName}**\u300D\u7684\u5BA1\u6838\u540D\u5355\u3002`
  }
});
var crmAuditListPage = module2.page;
var isCrmAuditListUrl = module2.isUrl;
var runCrmAuditListAction = module2.runAction;
var buildCrmAuditListResult = module2.buildResult;
var observeCrmAuditList = module2.observe;
var resetCrmAuditListObservation = module2.resetObservation;

// packages/xs/crm/data-analysis/adapter.ts
function normalizeCrmDataAnalysisSummary(value) {
  const raw = crmRecord(value);
  if (!raw || raw.ready !== true) return null;
  const periodId = crmText(raw.periodId, 160);
  const periodName = crmText(raw.periodName, 240);
  if (!periodId || !periodName) return null;
  const filterFingerprint = crmText(raw.filterFingerprint, 8);
  return {
    ready: true,
    periodId,
    periodName,
    courseLabel: crmText(raw.courseLabel, 160) || "\u5168\u90E8\u8BFE\u7A0B",
    teamName: crmText(raw.teamName, 160) || "\u5168\u90E8\u56E2\u961F",
    visibleRowCount: crmNonNegativeInteger(raw.visibleRowCount),
    totalCount: crmNonNegativeInteger(raw.totalCount),
    filterFingerprint: /^[0-9a-f]{8}$/u.test(filterFingerprint) ? filterFingerprint : "811c9dc5"
  };
}
var CRM_DATA_ANALYSIS_COMPONENT_FINDER_JS = buildCrmComponentFinderJs({
  functionName: "findCrmDataAnalysisComponent",
  requiredMethods: ["downLoad", "exportXlsxAndTp", "getPqlbParams", "zdlsxxAll"]
});
var CRM_DATA_ANALYSIS_HELPERS_JS = `
function crmDataAnalysisCourse(component) {
  var selected = Array.isArray(component.pqlb) ? component.pqlb : [component.pqlb];
  var options = Array.isArray(component.pqlbList) ? component.pqlbList : [];
  var labels = [];
  selected.forEach(function (value) {
    var match = options.find(function (option) {
      return String(option && (option.value != null ? option.value : option.dictvalue)) === String(value);
    });
    labels.push(crmClean(match && (match.label || match.dictname)) || crmClean(value));
    options = match && Array.isArray(match.children) ? match.children : [];
  });
  return labels.filter(Boolean).join('-') || '\u5168\u90E8\u8BFE\u7A0B';
}
function crmDataAnalysisTeam(component) {
  var teams = Array.isArray(component.zqzList) ? component.zqzList : [];
  var selected = teams.find(function (team) {
    return String(team && team.bmcode) === String(component.bmcode)
      || String(team && team.id) === String(component.zqzid);
  });
  return crmClean(selected && selected.bmmc) || (String(component.bmcode || '') === 'all' ? '\u5168\u90E8' : crmClean(component.bmcode)) || '\u5168\u90E8';
}
function crmDataAnalysisParams(component, includeSort) {
  var formData = component.formData || {};
  var params = {
    ksrq: crmClean(component.ksrq),
    jsrq: crmClean(component.jsrq),
    pagenow: Number(formData.pagenow) || 1,
    pagesize: Number(formData.pagesize) || 50,
    sfxz: 1,
    bmcode: crmClean(component.bmcode) || 'all',
    lsmc: crmClean(component.so_lsmc),
    region: crmClean(component.region),
  };
  if (includeSort) params.order = crmClean(component.sortType);
  var selected = Array.isArray(component.pqlb) ? component.pqlb : [component.pqlb];
  var last = selected[selected.length - 1];
  if (String(last) === '0' || selected.length === 1) params.pqlb = last;
  else {
    params.pqlb = selected[0];
    params.ssqd = selected[1];
  }
  return params;
}
function crmDataAnalysisFilterParams(component) {
  var params = crmDataAnalysisParams(component, false);
  delete params.pagenow;
  delete params.pagesize;
  delete params.sfxz;
  return params;
}
function crmDataAnalysisPeriodId(component, params) {
  return crmClean(component.ksrq) + ':' + crmClean(component.jsrq) + ':'
    + crmClean(params.pqlb) + ':' + crmClean(params.ssqd) + ':' + crmClean(params.region);
}
`;
var CRM_DATA_ANALYSIS_PROBE_JS = `(() => {
  ${CRM_BROWSER_SCRIPT_HELPERS_JS}
  ${CRM_DATA_ANALYSIS_COMPONENT_FINDER_JS}
  ${CRM_DATA_ANALYSIS_HELPERS_JS}
  var component = findCrmDataAnalysisComponent();
  if (!component) return { ready: false };
  var params = crmDataAnalysisFilterParams(component);
  var rangeStart = crmClean(component.ksrq);
  var rangeEnd = crmClean(component.jsrq);
  if (!rangeStart || !rangeEnd) return { ready: false };
  var courseLabel = crmDataAnalysisCourse(component);
  var teamName = crmDataAnalysisTeam(component);
  return {
    ready: true,
    periodId: crmDataAnalysisPeriodId(component, params),
    periodName: rangeStart + '\u81F3' + rangeEnd,
    courseLabel: courseLabel,
    teamName: teamName,
    visibleRowCount: Array.isArray(component.zdlslbData) ? component.zdlslbData.length : 0,
    totalCount: Number(component.total) || 0,
    filterFingerprint: crmFilterFingerprint(params),
  };
})()`;
var CRM_DATA_ANALYSIS_EXPORT_JS = `(async () => {
  ${CRM_BROWSER_SCRIPT_HELPERS_JS}
  ${CRM_DATA_ANALYSIS_COMPONENT_FINDER_JS}
  ${CRM_DATA_ANALYSIS_HELPERS_JS}
  var component = await crmFindReadyComponent(findCrmDataAnalysisComponent);
  if (!component) return { ok: false, message: '\u672A\u627E\u5230 CRM \u6570\u636E\u5206\u6790\u9875\u9762\u7EC4\u4EF6' };
  if (!Array.isArray(component.cols) || component.cols.length === 0) {
    return { ok: false, message: '\u5F53\u524D\u7B5B\u9009\u8303\u56F4\u6CA1\u6709\u6570\u636E' };
  }
  var params = crmDataAnalysisParams(component, true);
  var filterParams = crmDataAnalysisFilterParams(component);
  var response;
  try {
    response = await component.$post('sjfx/getAllZdlsData', params);
  } catch (error) {
    return { ok: false, message: crmClean(error && error.message) || 'CRM \u8BCA\u65AD\u8001\u5E08\u56E2\u961F\u540D\u5355\u63A5\u53E3\u8BF7\u6C42\u5931\u8D25' };
  }
  var payload = response && response.data;
  if (!payload || String(payload.code) !== '0') {
    return { ok: false, message: crmClean(payload && payload.content) || 'CRM \u8BCA\u65AD\u8001\u5E08\u56E2\u961F\u540D\u5355\u63A5\u53E3\u8FD4\u56DE\u5931\u8D25' };
  }
  var sourceRows = Array.isArray(payload.data) ? payload.data : [];
  var teams = Array.isArray(component.zqzList) ? component.zqzList : [];
  function rate(value) {
    var number = Number(value);
    return Number.isFinite(number) ? number.toFixed(2) + '%' : crmClean(value);
  }
  var preparedRows = sourceRows.flatMap(function (source, index) {
    if (!source || typeof source !== 'object' || Array.isArray(source)) return [];
    var row = Object.assign({}, source);
    row.xh = index + 1;
    row.zhl = rate(source.zhl);
    row.yxzhl = rate(source.yxzhl);
    var team = teams.find(function (item) {
      return crmClean(source.bmcode) && String(item && item.bmcode) === String(source.bmcode);
    });
    row.td = crmClean(team && team.bmmc);
    return [row];
  });
  var columns = [];
  var columnKeys = new Set();
  component.cols.forEach(function (column) {
    var title = crmClean(column && column.title);
    var field = crmClean(column && column.field);
    if (title === '\u5E8F\u53F7') crmAddColumn(columns, columnKeys, 'xh', title, 10);
    else if (field) crmAddColumn(columns, columnKeys, field, title || field, 20);
  });
  crmAddColumn(columns, columnKeys, 'td', '\u56E2\u961F', 20);
  var courseLabel = crmDataAnalysisCourse(component);
  var teamName = crmDataAnalysisTeam(component);
  var teacherName = crmClean(component.so_lsmc);
  var filterParts = [];
  if (courseLabel && courseLabel !== '\u5168\u90E8' && courseLabel !== '\u5168\u90E8\u8BFE\u7A0B') filterParts.push('\u8BFE\u7A0B-' + courseLabel);
  if (teamName && teamName !== '\u5168\u90E8' && teamName !== '\u5168\u90E8\u56E2\u961F') filterParts.push('\u56E2\u961F-' + teamName);
  if (teacherName) filterParts.push('\u8001\u5E08-' + teacherName);
  return {
    ok: true,
    periodId: crmDataAnalysisPeriodId(component, filterParams),
    periodName: crmClean(component.ksrq) + '\u81F3' + crmClean(component.jsrq),
    filterFingerprint: crmFilterFingerprint(filterParams),
    fileSuffix: filterParts.join('_'),
    sourceCount: sourceRows.length,
    columns: columns,
    rows: crmProjectRows(preparedRows, columns),
  };
})()`;

// packages/xs/crm/data-analysis/index.ts
var CRM_DATA_ANALYSIS_EXPORT_CAPABILITY = "crm.data-analysis.export";
var module3 = createCrmCsvPage({
  id: "builtin:crm-data-analysis",
  routePath: "/sjfx",
  capability: CRM_DATA_ANALYSIS_EXPORT_CAPABILITY,
  probeJs: CRM_DATA_ANALYSIS_PROBE_JS,
  collectorJs: CRM_DATA_ANALYSIS_EXPORT_JS,
  normalizeSummary: normalizeCrmDataAnalysisSummary,
  signature: (data) => [
    data.periodId,
    data.courseLabel,
    data.teamName,
    data.visibleRowCount,
    data.totalCount,
    data.filterFingerprint
  ].join("\0"),
  action: {
    runIdPrefix: "crm-data-analysis",
    outputDirectory: "\u8BCA\u65AD\u8001\u5E08\u56E2\u961F\u540D\u5355",
    fileLabel: "\u8BCA\u65AD\u8001\u5E08\u56E2\u961F\u540D\u5355",
    fallbackPeriodName: "\u5F53\u524D\u6708\u4EFD\u8303\u56F4",
    unsupportedMessage: "\u4E0D\u652F\u6301\u7684 CRM \u6570\u636E\u5206\u6790\u52A8\u4F5C",
    collectErrorCode: "CRM_DATA_ANALYSIS_EXPORT_FAILED",
    saveErrorCode: "CRM_DATA_ANALYSIS_CSV_SAVE_FAILED",
    countUnit: "\u4F4D\u8001\u5E08",
    messages: {
      unavailable: "\u5F53\u524D\u7B5B\u9009\u8303\u56F4\u6CA1\u6709\u6570\u636E",
      columnsUnavailable: "\u5F53\u524D\u7B5B\u9009\u8303\u56F4\u6CA1\u6709\u6570\u636E",
      empty: "\u5F53\u524D\u7B5B\u9009\u8303\u56F4\u6CA1\u6709\u6570\u636E"
    }
  },
  viewModel: {
    module: "crm.data-analysis",
    entityNamespace: "crm:data-analysis",
    pageKey: "diagnosis-team-list",
    resourceId: "crm-data-analysis:export",
    resourceTitle: "\u8BCA\u65AD\u8001\u5E08\u56E2\u961F\u540D\u5355",
    actionId: "export-diagnosis-team-list",
    actionLabel: "\u4E0B\u8F7D\u540D\u5355",
    cacheResourceKind: "crm.data-analysis.csv",
    tooltip: "\u5BFC\u51FA\u5F53\u524D\u8BCA\u65AD\u8001\u5E08\u56E2\u961F\u540D\u5355",
    runningMessage: "\u6B63\u5728\u8BFB\u53D6\u5E76\u5BFC\u51FA\u8BCA\u65AD\u8001\u5E08\u56E2\u961F\u540D\u5355",
    tags: (data) => [
      data.periodName,
      data.courseLabel,
      `\u56E2\u961F ${data.teamName}`,
      `\u5171 ${data.totalCount} \u4F4D\u8001\u5E08`
    ],
    message: (data) => `\u6B63\u5728\u67E5\u770B CRM\u300C**${data.periodName}**\u300D\u7684\u8BCA\u65AD\u8001\u5E08\u56E2\u961F\u6570\u636E\u3002`
  }
});
var crmDataAnalysisPage = module3.page;
var isCrmDataAnalysisUrl = module3.isUrl;
var runCrmDataAnalysisAction = module3.runAction;
var buildCrmDataAnalysisResult = module3.buildResult;
var observeCrmDataAnalysis = module3.observe;
var resetCrmDataAnalysisObservation = module3.resetObservation;
var normalizeCrmDataAnalysisExport = module3.normalizeExport;

// packages/xs/crm/manifest.ts
var crmPlatformManifest = {
  schemaVersion: 1,
  packageId: "crm",
  displayName: "CRM",
  version: "0.0.3",
  clientVersion: {
    stable: "3.0.1",
    preview: "2.1.5-beta.10"
  },
  platform: "generic",
  sites: ["generic"],
  pages: [{
    id: "builtin:crm-student-status",
    path: "student-status",
    type: "report",
    docs: "docs/xs/crm/student-status.md"
  }, {
    id: "builtin:crm-retraining-status",
    path: "retraining-status",
    type: "report",
    docs: "docs/xs/crm/retraining-status.md"
  }, {
    id: "builtin:crm-data-analysis",
    path: "data-analysis",
    type: "report",
    docs: "docs/xs/crm/data-analysis.md"
  }, {
    id: "builtin:crm-audit-list",
    path: "audit-list",
    type: "report",
    docs: "docs/xs/crm/audit-list.md"
  }, {
    id: "builtin:crm-student-management",
    path: "student-management",
    type: "report",
    docs: "docs/xs/crm/student-management.md"
  }]
};

// packages/xs/crm/shared/enterprise-status.ts
var CRM_ENTERPRISE_STATUS_HELPERS_JS = `
function crmEnterpriseStatusFilterParams(params) {
  var safeParams = {};
  Object.keys(params).sort().forEach(function (key) {
    if (crmSensitive(key)) return;
    if (key === 'id' || key === 'qsid') return;
    if (/^(order|orderBy|sort|sortBy|sortField|sortOrder|sortType)$/i.test(key)) return;
    var value = params[key];
    if (value == null || typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      safeParams[key] = value;
    } else if (Array.isArray(value) && value.every(function (item) {
      return item == null || typeof item === 'string' || typeof item === 'number' || typeof item === 'boolean';
    })) {
      safeParams[key] = value;
    }
  });
  return safeParams;
}
`;
function normalizeCrmEnterpriseStatusSummary(value) {
  const raw = crmRecord(value);
  if (!raw || raw.ready !== true) return null;
  const periodId = crmText(raw.periodId, 120);
  const periodName = crmText(raw.periodName, 240);
  if (!periodId && !periodName) return null;
  const hasAttendeeCount = raw.attendeeCount != null && crmText(raw.attendeeCount) !== "";
  const attendeeNumber = Number(raw.attendeeCount);
  const filterFingerprint = crmText(raw.filterFingerprint, 8);
  return {
    ready: true,
    periodId,
    periodName: periodName || `\u671F\u6570 ${periodId}`,
    attendeeCount: hasAttendeeCount && Number.isFinite(attendeeNumber) && attendeeNumber >= 0 ? Math.floor(attendeeNumber) : null,
    visibleRowCount: crmNonNegativeInteger(raw.visibleRowCount),
    filterFingerprint: /^[0-9a-f]{8}$/u.test(filterFingerprint) ? filterFingerprint : "811c9dc5"
  };
}
function createCrmEnterpriseStatusAdapter(config) {
  const componentFinderJs = buildCrmComponentFinderJs({
    functionName: config.componentFinderName,
    postUrl: config.postUrl,
    requiredMethods: ["getDatas", "downLoadList"]
  });
  const dictionaryFields = JSON.stringify(config.dictionaryFields);
  const percentageFields = JSON.stringify(config.percentageFields ?? []);
  const currencyFields = JSON.stringify(config.currencyFields ?? ["jfje"]);
  const includeAttendeePhone = config.includeAttendeePhone === true;
  const pageLabel = JSON.stringify(config.pageLabel);
  const probeJs = `(() => {
  ${CRM_BROWSER_SCRIPT_HELPERS_JS}
  ${componentFinderJs}
  ${CRM_ENTERPRISE_STATUS_HELPERS_JS}
  var component = ${config.componentFinderName}();
  if (!component) return { ready: false };
  var params = {};
  try {
    params = component.getDatas({}) || {};
    params = Object.assign({}, component.t_file || {}, params);
  } catch (_error) {
    params = {};
  }
  var safeParams = crmEnterpriseStatusFilterParams(params);
  var bodyText = document.body && document.body.innerText ? document.body.innerText : '';
  var attendeeMatch = bodyText.match(/\u53C2\u8BAD\u4EBA\u6570\\s*[\uFF08(](\\d+)[\uFF09)]/);
  return {
    ready: true,
    periodId: String(component.qs && component.qs.id || params.qsid || ''),
    periodName: String(component.qs && component.qs.pqmc || params.qs || '').trim(),
    attendeeCount: attendeeMatch ? Number(attendeeMatch[1]) : null,
    visibleRowCount: Array.isArray(component.tabData) ? component.tabData.length : 0,
    filterFingerprint: crmFilterFingerprint(safeParams),
  };
})()`;
  const collectorJs = `(async () => {
  ${CRM_BROWSER_SCRIPT_HELPERS_JS}
  ${componentFinderJs}
  ${CRM_ENTERPRISE_STATUS_HELPERS_JS}
  var component = await crmFindReadyComponent(${config.componentFinderName});
  if (!component) return { ok: false, message: '\u672A\u627E\u5230 CRM ' + ${pageLabel} + '\u9875\u9762\u7EC4\u4EF6' };
  if (!Array.isArray(component.cols) || component.cols.length === 0) {
    return { ok: false, message: 'CRM \u9875\u9762\u5C1A\u672A\u52A0\u8F7D\u5BFC\u51FA\u5217\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5' };
  }
  if (component.$common && typeof component.$common.checkTabs === 'function'
    && !component.$common.checkTabs(component.tabs, 'table')) {
    return { ok: false, message: '\u5F53\u524D CRM \u9875\u9762\u4E0D\u5728\u5B66\u5458\u5217\u8868\u89C6\u56FE' };
  }
  var params;
  try {
    params = component.getDatas({}) || {};
    params = Object.assign({}, component.t_file || {}, params);
  } catch (_error) {
    return { ok: false, message: '\u8BFB\u53D6 CRM \u5F53\u524D\u7B5B\u9009\u6761\u4EF6\u5931\u8D25' };
  }
  var filterFingerprint = crmFilterFingerprint(crmEnterpriseStatusFilterParams(params));
  if (!params.zdlsid) params.zdlsid = -1;
  if (!params.hwid) params.hwid = -1;
  params.yxSort = params.order === 'yxCount desc' ? 1 : params.order === 'yxCount asc' ? 2 : 0;
  var response;
  try {
    response = await component.$post(component.post_url + '/downLoadList', params);
  } catch (error) {
    return { ok: false, message: crmClean(error && error.message) || 'CRM ' + ${pageLabel} + '\u63A5\u53E3\u8BF7\u6C42\u5931\u8D25' };
  }
  var payload = response && response.data;
  if (!payload || String(payload.code) !== '0') {
    return { ok: false, message: crmClean(payload && payload.content) || 'CRM ' + ${pageLabel} + '\u63A5\u53E3\u8FD4\u56DE\u5931\u8D25' };
  }
  var sourceRows = Array.isArray(payload.data) ? payload.data : [];
  var common = component.$common || {};
  function dictionary(field, value) {
    if (typeof common.getSjzdDictname !== 'function') return value == null ? '' : value;
    try { return common.getSjzdDictname(component.sjzd, field, value); } catch (_error) { return value == null ? '' : value; }
  }
  function groupedNumber(value, decimals) {
    if (typeof common.formartQFW === 'function') {
      try { return common.formartQFW(value, decimals); } catch (_error) { /* use fallback */ }
    }
    var number = Number(value);
    return Number.isFinite(number)
      ? number.toLocaleString('zh-CN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
      : '';
  }
  function dateText(value) {
    var result = crmClean(value);
    return result ? result.replace(/-/g, '/').slice(0, 19) : '';
  }
  var dictionaryFields = ${dictionaryFields};
  var percentageFields = ${percentageFields};
  var currencyFields = ${currencyFields};
  var expanded = [];
  sourceRows.forEach(function (source, sourceIndex) {
    if (!source || typeof source !== 'object' || Array.isArray(source)) return;
    var row = Object.assign({}, source);
    row.xh = sourceIndex + 1;
    dictionaryFields.forEach(function (field) { row[field] = dictionary(field, source[field]); });
    percentageFields.forEach(function (field) {
      row[field] = source[field] != null && source[field] !== '-' ? source[field] + '%' : '-';
    });
    row.nxse = source.nxse == null ? '' : groupedNumber(Number(source.nxse) / 10000, 0) + '\u4E07\u5143';
    row.qysj = dateText(source.qysj);
    row.fksj = dateText(source.fksj);
    row.zdkssj = dateText(source.zdkssj);
    row.zdjssj = dateText(source.zdjssj);
    row.zdsj = row.zdkssj && row.zdjssj ? row.zdkssj.slice(0, 16) + '-' + row.zdjssj.slice(11, 16) : '';
    row.ssqy = Number(source.area) === 2 ? '\u534E\u5357' : '\u534E\u4E1C';
    row.dpbq = source.dpbq === 'AX' ? '\u2661' : '';
    currencyFields.forEach(function (field) {
      row[field] = source[field] == null ? '' : groupedNumber(source[field], 0) + '\u5143';
    });
    var participants = Array.isArray(source.chryList) ? source.chryList : [];
    if (participants.length > 0) {
      participants.forEach(function (participant) {
        var copy = Object.assign({}, row);
        copy.chryryxm = crmClean(participant && participant.ryxm);
        copy.chryryzw = crmClean(participant && participant.ryzw);
        if (${includeAttendeePhone}) copy.chrylxdh = crmClean(participant && participant.lxdh);
        expanded.push(copy);
      });
    } else {
      row.chryryxm = '';
      row.chryryzw = '';
      if (${includeAttendeePhone}) row.chrylxdh = '';
      expanded.push(row);
    }
  });
  var columns = [];
  var columnKeys = new Set();
  component.cols.forEach(function (column) {
    var title = crmClean(column && column.title);
    var field = crmClean(column && column.field);
    if (title === '\u5E8F\u53F7') crmAddColumn(columns, columnKeys, 'xh', title, 10);
    else if (title === '\u53C2\u4F1A\u4EBA\u5458') {
      crmAddColumn(columns, columnKeys, 'chryryxm', '\u53C2\u4F1A\u4EBA\u5458', 18);
      crmAddColumn(columns, columnKeys, 'chryryzw', '\u804C\u4F4D', 18);
      if (${includeAttendeePhone}) crmAddColumn(columns, columnKeys, 'chrylxdh', '\u8054\u7CFB\u7535\u8BDD', 18);
    } else if (field) {
      var width = title === '\u7EC4\u53F7' ? 10
        : ['\u5E97\u94FA\u540D\u79F0', '\u4F01\u4E1A\u540D\u79F0', '\u7ECF\u8425\u7C7B\u76EE', '\u4E3B\u8425\u5546\u54C1', '\u5B66\u5458\u540D\u79F0'].indexOf(title) >= 0 ? 30
          : title === '\u8BCA\u65AD\u65F6\u95F4' ? 25 : 20;
      crmAddColumn(columns, columnKeys, field, title || field, width);
    }
  });
  var rows = crmProjectRows(expanded, columns);
  return {
    ok: true,
    periodId: String(component.qs && component.qs.id || params.qsid || ''),
    periodName: crmClean(component.qs && component.qs.pqmc || params.qs || '') || '\u5F53\u524D\u671F\u6570',
    filterFingerprint: filterFingerprint,
    sourceCount: sourceRows.length,
    columns: columns,
    rows: rows,
  };
})()`;
  return { probeJs, collectorJs };
}

// packages/xs/crm/retraining-status/adapter.ts
var normalizeCrmRetrainingStatusSummary = normalizeCrmEnterpriseStatusSummary;
var adapter = createCrmEnterpriseStatusAdapter({
  componentFinderName: "findCrmRetrainingStatusComponent",
  postUrl: "fxqyzk",
  pageLabel: "\u590D\u8BAD\u4F01\u4E1A\u72B6\u51B5",
  dictionaryFields: [
    "qylx",
    "tjzs",
    "qyyxd",
    "xylx",
    "shxq",
    "ykqk",
    "qyzt",
    "shz",
    "jcq",
    "zjqk",
    "cznyd",
    "zsqd",
    "bmlx",
    "sfygc"
  ],
  currencyFields: ["jfje"],
  includeAttendeePhone: true
});
var CRM_RETRAINING_STATUS_PROBE_JS = adapter.probeJs;
var CRM_RETRAINING_STATUS_EXPORT_JS = adapter.collectorJs;

// packages/xs/crm/retraining-status/index.ts
var CRM_RETRAINING_STATUS_EXPORT_CAPABILITY = "crm.retraining-status.export";
var module4 = createCrmCsvPage({
  id: "builtin:crm-retraining-status",
  routePath: "/fxqyzk",
  capability: CRM_RETRAINING_STATUS_EXPORT_CAPABILITY,
  probeJs: CRM_RETRAINING_STATUS_PROBE_JS,
  collectorJs: CRM_RETRAINING_STATUS_EXPORT_JS,
  normalizeSummary: normalizeCrmRetrainingStatusSummary,
  signature: (data) => [
    data.periodId,
    data.periodName,
    data.attendeeCount ?? "",
    data.visibleRowCount,
    data.filterFingerprint
  ].join("\0"),
  action: {
    runIdPrefix: "crm-retraining-status",
    outputDirectory: "\u590D\u8BAD\u4F01\u4E1A\u72B6\u51B5",
    fileLabel: "\u590D\u8BAD\u4F01\u4E1A\u72B6\u51B5",
    fallbackPeriodName: "\u5F53\u524D\u671F\u6570",
    unsupportedMessage: "\u4E0D\u652F\u6301\u7684 CRM \u590D\u8BAD\u4F01\u4E1A\u72B6\u51B5\u52A8\u4F5C",
    collectErrorCode: "CRM_RETRAINING_STATUS_EXPORT_FAILED",
    saveErrorCode: "CRM_RETRAINING_STATUS_CSV_SAVE_FAILED",
    messages: {
      unavailable: "CRM \u9875\u9762\u6CA1\u6709\u8FD4\u56DE\u53EF\u5BFC\u51FA\u7684\u590D\u8BAD\u4F01\u4E1A\u6570\u636E",
      columnsUnavailable: "CRM \u9875\u9762\u5C1A\u672A\u52A0\u8F7D\u5BFC\u51FA\u5217\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5",
      empty: "\u5F53\u524D CRM \u7B5B\u9009\u8303\u56F4\u6CA1\u6709\u53EF\u5BFC\u51FA\u7684\u590D\u8BAD\u4F01\u4E1A\u6570\u636E"
    }
  },
  viewModel: {
    module: "crm.retraining-status",
    entityNamespace: "crm:retraining-status",
    pageKey: "student-list",
    resourceId: "crm-retraining-status:export",
    resourceTitle: "\u590D\u8BAD\u4F01\u4E1A\u72B6\u51B5",
    actionId: "export-retraining-status",
    actionLabel: "\u5B66\u5458\u5217\u8868",
    cacheResourceKind: "crm.retraining-status.csv",
    tooltip: "\u5BFC\u51FA\u5F53\u524D\u671F\u6570\u548C\u7B5B\u9009\u8303\u56F4\u7684\u590D\u8BAD\u4F01\u4E1A\u72B6\u51B5",
    runningMessage: "\u6B63\u5728\u8BFB\u53D6\u5E76\u5BFC\u51FA\u590D\u8BAD\u4F01\u4E1A\u72B6\u51B5",
    tags(data) {
      const tags = [data.periodName];
      if (data.attendeeCount != null) tags.push(`\u53C2\u8BAD\u4EBA\u6570 ${data.attendeeCount}`);
      tags.push(`\u5F53\u524D\u5217\u8868 ${data.visibleRowCount} \u5BB6\u4F01\u4E1A`);
      return tags;
    },
    message: (data) => `\u6B63\u5728\u67E5\u770B CRM\u300C**${data.periodName}**\u300D\u7684\u590D\u8BAD\u4F01\u4E1A\u72B6\u51B5\u3002`
  }
});
var crmRetrainingStatusPage = module4.page;
var isCrmRetrainingStatusUrl = module4.isUrl;
var runCrmRetrainingStatusAction = module4.runAction;
var buildCrmRetrainingStatusResult = module4.buildResult;
var observeCrmRetrainingStatus = module4.observe;
var resetCrmRetrainingStatusObservation = module4.resetObservation;
var normalizeCrmRetrainingStatusExport = module4.normalizeExport;

// packages/xs/crm/student-management/adapter.ts
function normalizeCrmStudentManagementSummary(value) {
  const raw = crmRecord(value);
  if (!raw || raw.ready !== true) return null;
  const periodId = crmText(raw.periodId, 120);
  const periodName = crmText(raw.periodName, 240);
  if (!periodId && !periodName) return null;
  const filterFingerprint = crmText(raw.filterFingerprint, 8);
  return {
    ready: true,
    periodId,
    periodName: periodName || `\u671F\u6570 ${periodId}`,
    visibleRowCount: crmNonNegativeInteger(raw.visibleRowCount),
    totalCount: crmNonNegativeInteger(raw.totalCount),
    filterFingerprint: /^[0-9a-f]{8}$/u.test(filterFingerprint) ? filterFingerprint : "811c9dc5"
  };
}
var CRM_STUDENT_MANAGEMENT_COMPONENT_FINDER_JS = buildCrmComponentFinderJs({
  functionName: "findCrmStudentManagementComponent",
  postUrl: "xygl",
  requiredMethods: ["downLoad", "exportXlsxAndTp", "getXyList"]
});
var CRM_STUDENT_MANAGEMENT_HELPERS_JS = `
function crmStudentManagementParams(component, includeRequestState) {
  var params = {
    xylx: component.xylx,
    ykqk: component.ykqk,
    qylx: component.qylx,
    area: component.area,
  };
  if (includeRequestState) {
    params.id = component.pqid;
    params.password = component.password;
    params.qsid = component.pqid;
    params.order = component.sortType;
  }
  var fileType = crmClean(component.fileType);
  var fileValue = crmClean(component.fileValue);
  if (fileValue && /^[A-Za-z0-9_]+$/.test(fileType) && !crmSensitive(fileType)) {
    params[fileType] = fileValue;
  }
  return params;
}
function crmStudentManagementFilterLabel(component, field, value) {
  var rawValue = crmClean(value);
  if (!rawValue) return '';
  if (field === 'area') {
    if (String(value) === '1') return '\u534E\u4E1C';
    if (String(value) === '2') return '\u534E\u5357';
    return '';
  }
  try {
    if (component.$common && typeof component.$common.getSjzdDictname === 'function') {
      var label = crmClean(component.$common.getSjzdDictname(component.sjzd || {}, field, value));
      if (label && label !== rawValue) return label;
    }
  } catch (_error) {}
  return rawValue;
}
`;
var CRM_STUDENT_MANAGEMENT_PROBE_JS = `(() => {
  ${CRM_BROWSER_SCRIPT_HELPERS_JS}
  ${CRM_STUDENT_MANAGEMENT_COMPONENT_FINDER_JS}
  ${CRM_CURRENT_PERIOD_RESOLVER_JS}
  ${CRM_STUDENT_MANAGEMENT_HELPERS_JS}
  var component = findCrmStudentManagementComponent();
  if (!component) return { ready: false };
  var period = resolveCrmCurrentPeriod(component);
  var params = crmStudentManagementParams(component, false);
  return {
    ready: true,
    periodId: period.periodId,
    periodName: period.periodName,
    visibleRowCount: Array.isArray(component.xyList) ? component.xyList.length : 0,
    totalCount: Math.max(0, Math.floor(Number(component.total) || 0)),
    filterFingerprint: crmFilterFingerprint(params),
  };
})()`;
var CRM_STUDENT_MANAGEMENT_EXPORT_JS = `(async () => {
  ${CRM_BROWSER_SCRIPT_HELPERS_JS}
  ${CRM_STUDENT_MANAGEMENT_COMPONENT_FINDER_JS}
  ${CRM_CURRENT_PERIOD_RESOLVER_JS}
  ${CRM_STUDENT_MANAGEMENT_HELPERS_JS}
  var component = await crmFindReadyComponent(findCrmStudentManagementComponent);
  if (!component) return { ok: false, message: '\u672A\u627E\u5230 CRM \u5B66\u5458\u7BA1\u7406\u9875\u9762\u7EC4\u4EF6' };
  if (!Array.isArray(component.cols) || component.cols.length === 0) {
    return { ok: false, message: '\u5F53\u524D\u7B5B\u9009\u8303\u56F4\u6CA1\u6709\u6570\u636E' };
  }
  var period = resolveCrmCurrentPeriod(component);
  var filterParams = crmStudentManagementParams(component, false);
  var params = crmStudentManagementParams(component, true);
  var response;
  try {
    response = await component.$post('xygl/download', params);
  } catch (error) {
    return { ok: false, message: crmClean(error && error.message) || 'CRM \u5B66\u5458\u540D\u5355\u63A5\u53E3\u8BF7\u6C42\u5931\u8D25' };
  }
  var payload = response && response.data;
  if (!payload || String(payload.code) !== '0') {
    return { ok: false, message: crmClean(payload && payload.content) || 'CRM \u5B66\u5458\u540D\u5355\u63A5\u53E3\u8FD4\u56DE\u5931\u8D25' };
  }
  var sourceRows = Array.isArray(payload.data) ? payload.data : [];
  var preparedRows = sourceRows.flatMap(function (source, index) {
    if (!source || typeof source !== 'object' || Array.isArray(source)) return [];
    var row = Object.assign({}, source);
    row.xh = index + 1;
    if (source.nxse == null) row.nxse = '0\u4E07\u5143';
    else {
      var amount = Number(source.nxse) / 10000;
      var amountText = Number.isFinite(amount) ? String(Math.round(amount)) : '0';
      try {
        if (component.$common && typeof component.$common.formartQFW === 'function') {
          amountText = crmClean(component.$common.formartQFW(amount, 0)) || amountText;
        }
      } catch (_error) {}
      row.nxse = amountText + '\u4E07\u5143';
    }
    row.area = String(source.area) === '2' ? '\u534E\u5357' : '\u534E\u4E1C';
    return [row];
  });
  var columns = [];
  var columnKeys = new Set();
  component.cols.forEach(function (column) {
    var title = crmClean(column && column.title);
    var field = crmClean(column && column.field);
    if (title === '\u5E8F\u53F7') crmAddColumn(columns, columnKeys, 'xh', title, 10);
    else if (field) {
      var width = title === '\u7EC4\u53F7' ? 10
        : title === '\u5E97\u94FA\u540D\u79F0' || title === '\u4F01\u4E1A\u540D\u79F0' || title === '\u7ECF\u8425\u7C7B\u76EE' ? 30 : 20;
      crmAddColumn(columns, columnKeys, field, title || field, width);
    }
  });
  var filterParts = [];
  function addFilter(label, field, value) {
    var displayValue = crmStudentManagementFilterLabel(component, field, value);
    if (displayValue) filterParts.push(label + '-' + displayValue);
  }
  addFilter('\u5B66\u5458\u7C7B\u578B', 'xylx', component.xylx);
  addFilter('\u4F01\u4E1A\u7C7B\u578B', 'qylx', component.qylx);
  addFilter('\u76C8\u4E8F\u60C5\u51B5', 'ykqk', component.ykqk);
  addFilter('\u533A\u57DF', 'area', component.area);
  var fileType = crmClean(component.fileType);
  var fileValue = crmClean(component.fileValue);
  if (fileValue) {
    var searchLabel = fileType;
    var searchOptions = Array.isArray(component.soList) ? component.soList : [];
    var searchOption = searchOptions.find(function (item) {
      return crmClean(item && item.key) === fileType;
    });
    searchLabel = crmClean(searchOption && searchOption.name) || searchLabel;
    addFilter(searchLabel, fileType, fileValue);
  }
  return {
    ok: true,
    periodId: period.periodId,
    periodName: period.periodName || '\u5F53\u524D\u671F\u6570',
    filterFingerprint: crmFilterFingerprint(filterParams),
    fileSuffix: filterParts.join('_'),
    sourceCount: sourceRows.length,
    columns: columns,
    rows: crmProjectRows(preparedRows, columns),
  };
})()`;

// packages/xs/crm/student-management/index.ts
var CRM_STUDENT_MANAGEMENT_EXPORT_CAPABILITY = "crm.student-management.export";
var module5 = createCrmCsvPage({
  id: "builtin:crm-student-management",
  routePath: "/xygl",
  capability: CRM_STUDENT_MANAGEMENT_EXPORT_CAPABILITY,
  probeJs: CRM_STUDENT_MANAGEMENT_PROBE_JS,
  collectorJs: CRM_STUDENT_MANAGEMENT_EXPORT_JS,
  normalizeSummary: normalizeCrmStudentManagementSummary,
  signature: (data) => [
    data.periodId,
    data.periodName,
    data.visibleRowCount,
    data.totalCount,
    data.filterFingerprint
  ].join("\0"),
  action: {
    runIdPrefix: "crm-student-management",
    outputDirectory: "\u5B66\u5458\u7BA1\u7406",
    fileLabel: "\u5B66\u5458\u7BA1\u7406",
    fallbackPeriodName: "\u5F53\u524D\u671F\u6570",
    unsupportedMessage: "\u4E0D\u652F\u6301\u7684 CRM \u5B66\u5458\u7BA1\u7406\u52A8\u4F5C",
    collectErrorCode: "CRM_STUDENT_MANAGEMENT_EXPORT_FAILED",
    saveErrorCode: "CRM_STUDENT_MANAGEMENT_CSV_SAVE_FAILED",
    countUnit: "\u540D\u5B66\u5458",
    messages: {
      unavailable: "\u5F53\u524D\u7B5B\u9009\u8303\u56F4\u6CA1\u6709\u6570\u636E",
      columnsUnavailable: "\u5F53\u524D\u7B5B\u9009\u8303\u56F4\u6CA1\u6709\u6570\u636E",
      empty: "\u5F53\u524D\u7B5B\u9009\u8303\u56F4\u6CA1\u6709\u6570\u636E"
    }
  },
  viewModel: {
    module: "crm.student-management",
    entityNamespace: "crm:student-management",
    pageKey: "student-management",
    resourceId: "crm-student-management:export",
    resourceTitle: "\u5B66\u5458\u7BA1\u7406",
    actionId: "export-student-management",
    actionLabel: "\u5B66\u5458\u5217\u8868",
    cacheResourceKind: "crm.student-management.csv",
    tooltip: "\u5BFC\u51FA\u5F53\u524D\u5B66\u5458\u540D\u5355",
    runningMessage: "\u6B63\u5728\u8BFB\u53D6\u5E76\u5BFC\u51FA\u5B66\u5458\u540D\u5355",
    tags: (data) => [data.periodName, `\u5171 ${data.totalCount} \u540D\u5B66\u5458`],
    message: (data) => `\u6B63\u5728\u67E5\u770B CRM\u300C**${data.periodName}**\u300D\u7684\u5B66\u5458\u7BA1\u7406\u6570\u636E\u3002`
  }
});
var crmStudentManagementPage = module5.page;
var isCrmStudentManagementUrl = module5.isUrl;
var runCrmStudentManagementAction = module5.runAction;
var buildCrmStudentManagementResult = module5.buildResult;
var observeCrmStudentManagement = module5.observe;
var resetCrmStudentManagementObservation = module5.resetObservation;

// packages/xs/crm/student-status/adapter.ts
var normalizeCrmStudentStatusSummary = normalizeCrmEnterpriseStatusSummary;
var adapter2 = createCrmEnterpriseStatusAdapter({
  componentFinderName: "findCrmStudentStatusComponent",
  postUrl: "xsqyzk",
  pageLabel: "\u65B0\u751F\u4F01\u4E1A\u72B6\u51B5",
  dictionaryFields: [
    "qylx",
    "tjzs",
    "qyyxd",
    "xylx",
    "shxq",
    "ykqk",
    "qyzt",
    "shz",
    "jcq",
    "zjqk",
    "cznyd",
    "zsqd",
    "bmlx",
    "sfygc",
    "wxqy"
  ],
  percentageFields: ["biknx", "jlbknx"],
  currencyFields: ["jfje", "hyje"]
});
var CRM_STUDENT_STATUS_PROBE_JS = adapter2.probeJs;
var CRM_STUDENT_STATUS_EXPORT_JS = adapter2.collectorJs;

// packages/xs/crm/student-status/index.ts
var CRM_STUDENT_STATUS_EXPORT_CAPABILITY = "crm.student-status.export";
var module6 = createCrmCsvPage({
  id: "builtin:crm-student-status",
  routePath: "/xsqyzk",
  capability: CRM_STUDENT_STATUS_EXPORT_CAPABILITY,
  probeJs: CRM_STUDENT_STATUS_PROBE_JS,
  collectorJs: CRM_STUDENT_STATUS_EXPORT_JS,
  normalizeSummary: normalizeCrmStudentStatusSummary,
  signature: (data) => [
    data.periodId,
    data.periodName,
    data.attendeeCount ?? "",
    data.visibleRowCount,
    data.filterFingerprint
  ].join("\0"),
  action: {
    runIdPrefix: "crm-student-status",
    outputDirectory: "\u65B0\u751F\u4F01\u4E1A\u72B6\u51B5",
    fileLabel: "\u65B0\u751F\u4F01\u4E1A\u72B6\u51B5",
    fallbackPeriodName: "\u5F53\u524D\u671F\u6570",
    unsupportedMessage: "\u4E0D\u652F\u6301\u7684 CRM \u52A8\u4F5C",
    collectErrorCode: "CRM_STUDENT_STATUS_EXPORT_FAILED",
    saveErrorCode: "CSV_SAVE_FAILED",
    messages: {
      unavailable: "CRM \u9875\u9762\u6CA1\u6709\u8FD4\u56DE\u53EF\u5BFC\u51FA\u7684\u6570\u636E",
      columnsUnavailable: "CRM \u9875\u9762\u5C1A\u672A\u52A0\u8F7D\u5BFC\u51FA\u5217\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5",
      empty: "\u5F53\u524D CRM \u7B5B\u9009\u8303\u56F4\u6CA1\u6709\u53EF\u5BFC\u51FA\u7684\u65B0\u751F\u4F01\u4E1A\u6570\u636E"
    }
  },
  viewModel: {
    module: "crm.student-status",
    entityNamespace: "crm:student-status",
    pageKey: "student-list",
    resourceId: "crm-student-status:export",
    resourceTitle: "\u65B0\u751F\u4F01\u4E1A\u72B6\u51B5",
    actionId: "export-student-status",
    actionLabel: "\u5B66\u5458\u5217\u8868",
    cacheResourceKind: "crm.student-status.csv",
    tooltip: "\u5BFC\u51FA\u5F53\u524D\u671F\u6570\u548C\u7B5B\u9009\u8303\u56F4\u7684\u65B0\u751F\u4F01\u4E1A\u72B6\u51B5",
    runningMessage: "\u6B63\u5728\u8BFB\u53D6\u5E76\u5BFC\u51FA\u65B0\u751F\u4F01\u4E1A\u72B6\u51B5",
    tags(data) {
      const tags = [data.periodName];
      if (data.attendeeCount != null) tags.push(`\u53C2\u8BAD\u4EBA\u6570 ${data.attendeeCount}`);
      tags.push(`\u5F53\u524D\u5217\u8868 ${data.visibleRowCount} \u5BB6\u4F01\u4E1A`);
      return tags;
    },
    message: (data) => `\u6B63\u5728\u67E5\u770B CRM\u300C**${data.periodName}**\u300D\u7684\u65B0\u751F\u4F01\u4E1A\u72B6\u51B5\u3002`
  }
});
var crmStudentStatusPage = module6.page;
var isCrmStudentStatusUrl = module6.isUrl;
var runCrmStudentStatusAction = module6.runAction;
var buildCrmStudentStatusResult = module6.buildResult;
var observeCrmStudentStatus = module6.observe;
var resetCrmStudentStatusObservation = module6.resetObservation;
var normalizeCrmStudentStatusExport = module6.normalizeExport;

// packages/xs/crm/navigation.ts
function pageKind(value) {
  if (isCrmStudentStatusUrl(value)) return "student-status";
  if (isCrmRetrainingStatusUrl(value)) return "retraining-status";
  if (isCrmDataAnalysisUrl(value)) return "data-analysis";
  if (isCrmAuditListUrl(value)) return "audit-list";
  if (isCrmStudentManagementUrl(value)) return "student-management";
  return null;
}
function resolveCrmSidePanelNavigation(previousUrl, url) {
  const nextKind = pageKind(url);
  if (!nextKind) return { openable: false };
  if (previousUrl === url) return { openable: true, action: "keep" };
  return {
    openable: true,
    action: pageKind(previousUrl) === nextKind ? "update" : "reload"
  };
}

// packages/xs/crm/index.ts
var crmPlatformPackage = {
  manifest: crmPlatformManifest,
  pages: [
    crmStudentStatusPage,
    crmRetrainingStatusPage,
    crmDataAnalysisPage,
    crmAuditListPage,
    crmStudentManagementPage
  ],
  canOpenSidePanel({ url }) {
    const context = { url, tabId: null };
    return { openable: this.pages.some((page) => page.match(context)) };
  },
  resolveSidePanelNavigation({ previousUrl, url }) {
    return resolveCrmSidePanelNavigation(previousUrl, url);
  }
};
var crm_default = crmPlatformPackage;
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  crmAuditListPage,
  crmDataAnalysisPage,
  crmPlatformPackage,
  crmRetrainingStatusPage,
  crmStudentManagementPage,
  crmStudentStatusPage
});
