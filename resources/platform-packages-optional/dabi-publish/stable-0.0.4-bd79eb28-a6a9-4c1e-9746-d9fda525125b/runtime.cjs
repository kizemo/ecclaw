"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc2) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc2 = __getOwnPropDesc(from, key)) || desc2.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// packages/dabi/dabi-publish/index.ts
var dabi_publish_exports = {};
__export(dabi_publish_exports, {
  dabiPublish: () => dabiPublish,
  default: () => dabi_publish_default
});
module.exports = __toCommonJS(dabi_publish_exports);

// packages/dabi/dabi-publish/manifest.ts
var manifest = {
  schemaVersion: 1,
  packageId: "dabi-publish",
  displayName: "\u8FBE\u6BD4\u53D1\u5E03",
  version: "0.0.4",
  clientVersion: { stable: "3.0.22", preview: "3.0.23" },
  platform: "dabi",
  sites: ["douyin", "xiaohongshu", "kuaishou", "wechat-channels", "alipay", "bilibili", "weibo", "zhihu", "guanghe", "baijiahao", "hupu", "dayu", "xueqiu", "tiktok"],
  pages: []
};

// packages/dabi/dabi-publish/douyin/douyin.json
var douyin_default = {
  id: "douyin",
  platform: "douyin",
  name: "\u6296\u97F3 \xB7 \u53D1\u5E03\u77ED\u89C6\u9891",
  taskName: "douyin_publish_video",
  dedupeWindowMs: 3e5,
  startUrl: "https://creator.douyin.com/creator-micro/content/upload",
  humanize: {
    mouseSpeed: "normal",
    typingSpeed: "normal",
    mistakeRate: 0.03,
    extraPauseRate: 0.1
  },
  variables: [
    {
      key: "title",
      label: "\u89C6\u9891\u6807\u9898\uFF08\u6700\u591A 30 \u5B57\uFF0Cemoji \u6309\u5E73\u53F0\u8BA1\u6570\uFF0C\u8D85\u51FA\u622A\u65AD\uFF09",
      type: "text",
      placeholder: "\u5438\u5F15\u4EBA\u7684\u6807\u9898"
    },
    {
      key: "desc",
      label: "\u89C6\u9891\u63CF\u8FF0\uFF08\u6700\u591A 1000 \u5B57\uFF0C\u8D85\u51FA\u622A\u65AD\uFF09",
      type: "textarea",
      placeholder: "\u4ECB\u7ECD\u89C6\u9891\u5185\u5BB9\u2026"
    },
    {
      key: "video",
      label: "\u89C6\u9891\uFF08\u4EC5 1 \u4E2A\u6587\u4EF6\uFF09",
      type: "files",
      placeholder: '\u8FD0\u884C Desktop \u7684\u672C\u673A\u5355\u4E2A\u89C6\u9891\u7EDD\u5BF9\u8DEF\u5F84\u6570\u7EC4\uFF0C\u5982 ["/path/video.mp4"]\uFF1B\u4E0D\u8981\u4F20\u76F8\u5BF9\u8DEF\u5F84\u3001\u6587\u4EF6 ID \u6216 URL',
      accept: "video/*"
    },
    {
      key: "tags",
      label: "\u8BDD\u9898\u6807\u7B7E\uFF08\u751F\u6210\u65F6\u6700\u591A 5 \u4E2A\uFF1B\u8D85\u9650\u9700\u91CD\u65B0\u751F\u6210\u8BDD\u9898\uFF09",
      type: "text",
      placeholder: "#\u8BDD\u98981 #\u8BDD\u98982"
    }
  ],
  steps: [
    {
      action: "waitForElement",
      target: {
        selector: ".upload-btn-input, input[type=file][accept*=video]",
        text: "\u4E0A\u4F20\u89C6\u9891"
      },
      timeout: 12e3,
      description: "\u7B49\u5F85\u4E0A\u4F20\u533A\u57DF"
    },
    {
      action: "upload",
      inputSelector: "input[type=file][accept*=video], .upload-input",
      value: "{{video}}",
      description: "\u4E0A\u4F20\u89C6\u9891\u6587\u4EF6",
      params: {
        verify: {
          strategy: "observed",
          mediaType: "video",
          maxFiles: 1,
          allowedExtensions: [
            ".mp4",
            ".mov"
          ],
          stabilityMs: 3e3,
          timeout: 36e4,
          verifier: "douyin-vod"
        }
      }
    },
    {
      action: "waitForElement",
      target: {
        selector: ".input-title, input[placeholder*='\u6807\u9898']"
      },
      timeout: 3e4,
      description: "\u7B49\u5F85\u89C6\u9891\u7F16\u8F91\u5668"
    },
    {
      action: "wait",
      duration: [
        800,
        1800
      ],
      description: "\u89C2\u5BDF\u7F16\u8F91\u5668"
    },
    {
      action: "execute",
      description: "\u8BBE\u7F6E\u9ED8\u8BA4\u7AD6\u5C01\u9762",
      postWait: 0,
      params: {
        fn: `async function(ctx) { var COVER_ENTRY_TIMEOUT_MS = 5000; var COVER_DIALOG_TIMEOUT_MS = 5000; var COVER_READY_TIMEOUT_MS = 120000; var COVER_OPTIONAL_PROMPT_TIMEOUT_MS = 3000; var COVER_APPLY_TIMEOUT_MS = 8000; var COVER_POLL_INTERVAL_MS = 500; var COVER_SUCCESS_STABLE_PASSES = 2; var wait = function(ms) { return new Promise(function(r) { setTimeout(r, ms); }); }; var timeoutToAttempts = function(t) { return Math.ceil(t / COVER_POLL_INTERVAL_MS); }; var isVisible = function(el) { var style = getComputedStyle(el); var rect = el.getBoundingClientRect(); return style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity || '1') > 0 && rect.width > 0 && rect.height > 0; }; var normalize = function(value) { return (value || '').replace(/\\s+/g, ' ').trim(); }; function dismissKnownModals() { var targets = ['\u6211\u77E5\u9053\u4E86', '\u77E5\u9053\u4E86', '\u5173\u95ED']; for (var i = 0; i < targets.length; i++) { var text = targets[i]; var btn = Array.from(document.querySelectorAll('button,[role="button"]')).find(function(el) { return (el.textContent || '').trim() === text; }); if (btn instanceof HTMLElement) { btn.click(); return; } } } function buildCoverCardState() { var card = null; var tipNode = Array.from(document.querySelectorAll('div,span,p')).find(function(el) { return normalize(el.textContent) === '\u7AD6\u5C01\u97623:4'; }); if (tipNode instanceof HTMLElement) { var cursor = tipNode.parentElement; while (cursor && cursor !== document.body) { var cls = cursor.className || ''; if (typeof cls === 'string' && cls.includes('coverControl')) { card = cursor; break; } cursor = cursor.parentElement; } if (!card) { var grandparent = tipNode.parentElement && tipNode.parentElement.parentElement; card = grandparent instanceof HTMLElement ? grandparent : null; } } if (!(card instanceof HTMLElement)) { var textNode = Array.from(document.querySelectorAll('div,span,p,button,label')).filter(function(el) { return normalize(el.textContent) === '\u9009\u62E9\u5C01\u9762'; }).pop() || Array.from(document.querySelectorAll('div,span,p,button,label')).find(function(el) { return normalize(el.textContent).includes('\u9009\u62E9\u5C01\u9762'); }); if (textNode instanceof HTMLElement) { var gp = textNode.parentElement && textNode.parentElement.parentElement; card = gp instanceof HTMLElement ? gp : null; } } if (!(card instanceof HTMLElement)) { return { found: false, textSummary: '', hasSelectText: false, hasDefaultHint: false, hasImagePreview: false }; } document.querySelectorAll('[data-opencli-cover-card="1"]').forEach(function(el) { el.removeAttribute('data-opencli-cover-card'); }); card.setAttribute('data-opencli-cover-card', '1'); document.querySelectorAll('[data-opencli-cover-click="1"]').forEach(function(el) { el.removeAttribute('data-opencli-cover-click'); }); var clickTarget = null; for (var ci = 0; ci < card.children.length; ci++) { var child = card.children[ci]; if (!(child instanceof HTMLElement)) continue; var childCls = typeof child.className === 'string' ? child.className : ''; if (childCls.includes('controlContainer')) continue; if (childCls.includes('cover-') && !childCls.includes('coverControl') && !childCls.includes('cover-tip')) { clickTarget = child; break; } } if (!(clickTarget instanceof HTMLElement)) { var selectTextNode = Array.from(card.querySelectorAll('div,span,p')).find(function(el) { return normalize(el.textContent) === '\u9009\u62E9\u5C01\u9762'; }); var cur = selectTextNode instanceof HTMLElement ? selectTextNode : null; while (cur && cur.parentElement && cur.parentElement !== card) { cur = cur.parentElement; } if (cur instanceof HTMLElement && cur.parentElement === card) { clickTarget = cur; } } if (!(clickTarget instanceof HTMLElement)) { clickTarget = card; } clickTarget.setAttribute('data-opencli-cover-click', '1'); var textSummary = normalize(card.innerText).slice(0, 300); var hasSelectText = textSummary.includes('\u9009\u62E9\u5C01\u9762'); var hasDefaultHint = textSummary.includes('\u7AD6\u5C01\u97623:4'); var hasImagePreview = !!card.querySelector('img') || Array.from(card.querySelectorAll('*')).some(function(el) { var bg = getComputedStyle(el).backgroundImage || ''; return bg.includes('url('); }); return { found: true, textSummary: textSummary, hasSelectText: hasSelectText, hasDefaultHint: hasDefaultHint, hasImagePreview: hasImagePreview }; } function buildCoverDialogState() { var titleNode = Array.from(document.querySelectorAll('div,span,p,h1,h2,h3')).find(function(el) { return isVisible(el) && normalize(el.textContent).includes('\u8BBE\u7F6E\u7AD6\u5C01\u9762'); }); var dialog = titleNode || null; while (dialog && dialog !== document.body) { var buttons = Array.from(dialog.querySelectorAll('button,[role="button"]')); var completeButton = buttons.find(function(el) { return isVisible(el) && normalize(el.textContent) === '\u5B8C\u6210'; }); if (completeButton && dialog instanceof HTMLElement) { document.querySelectorAll('[data-opencli-cover-dialog="1"]').forEach(function(el) { el.removeAttribute('data-opencli-cover-dialog'); }); dialog.setAttribute('data-opencli-cover-dialog', '1'); var disabled = completeButton.hasAttribute('disabled') || completeButton.getAttribute('aria-disabled') === 'true'; return { found: true, textSummary: normalize(dialog.innerText).slice(0, 300), hasTitle: true, hasComplete: true, completeDisabled: disabled }; } dialog = dialog.parentElement; } return { found: false, textSummary: '', hasTitle: false, hasComplete: false, completeDisabled: false }; } async function openCoverSelectionDialog() { var lastCardState = null; for (var attempt = 0; attempt < timeoutToAttempts(COVER_ENTRY_TIMEOUT_MS); attempt++) { var cardState = buildCoverCardState(); lastCardState = cardState; if (cardState && cardState.found) { var target = document.querySelector('[data-opencli-cover-click="1"]') || document.querySelector('[data-opencli-cover-card="1"]'); if (target instanceof HTMLElement) { target.click(); var lastDialogState = null; for (var dialogAttempt = 0; dialogAttempt < timeoutToAttempts(COVER_DIALOG_TIMEOUT_MS); dialogAttempt++) { var dialogState = buildCoverDialogState(); lastDialogState = dialogState; if (dialogState && dialogState.found && dialogState.hasTitle && dialogState.hasComplete) { return { cardStateBefore: cardState, dialogState: dialogState }; } await wait(COVER_POLL_INTERVAL_MS); } throw new Error('\u5C01\u9762\u8BBE\u7F6E\u5931\u8D25: cover-dialog-timeout'); } } await wait(COVER_POLL_INTERVAL_MS); } throw new Error('\u5C01\u9762\u8BBE\u7F6E\u5931\u8D25: cover-entry-missing'); } async function confirmCoverSelection() { var deadline = Date.now() + COVER_READY_TIMEOUT_MS; var reason = 'cover-dialog-missing'; while (Date.now() < deadline) { var state = buildCoverDialogState(); var dialog = state.found ? document.querySelector('[data-opencli-cover-dialog="1"]') : null; var button = dialog ? Array.from(dialog.querySelectorAll('button,[role="button"]')).find(function(el) { return isVisible(el) && normalize(el.textContent) === '\u5B8C\u6210'; }) : null; if (button instanceof HTMLElement) { var disabled = button.hasAttribute('disabled') || button.getAttribute('aria-disabled') === 'true' || button.getAttribute('aria-busy') === 'true'; if (!disabled) { button.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }); button.click(); return; } reason = 'cover-complete-disabled'; } else { reason = 'cover-dialog-missing'; } await wait(COVER_POLL_INTERVAL_MS); } throw new Error('\u5C01\u9762\u8BBE\u7F6E\u7B49\u5F85\u8D85\u65F6: ' + reason); } async function handleOptionalCoverPrompt() { for (var attempt = 0; attempt < timeoutToAttempts(COVER_OPTIONAL_PROMPT_TIMEOUT_MS); attempt++) { var btn = Array.from(document.querySelectorAll('button,[role="button"],div,span')).find(function(el) { return normalize(el.textContent) === '\u6682\u4E0D\u8BBE\u7F6E'; }); if (btn instanceof HTMLElement) { btn.click(); return true; } await wait(COVER_POLL_INTERVAL_MS); } return false; } async function waitForCoverCardApplied(cardStateBefore) { var stablePasses = 0; var lastCardState = cardStateBefore; for (var attempt = 0; attempt < timeoutToAttempts(COVER_APPLY_TIMEOUT_MS); attempt++) { var target = document.querySelector('[data-opencli-cover-click="1"]') || document.querySelector('[data-opencli-cover-card="1"]'); var cardState; if (!(target instanceof HTMLElement)) { cardState = { found: false, textSummary: '', hasSelectText: false, hasDefaultHint: false, hasImagePreview: false }; } else { var textSummary = normalize(target.innerText).slice(0, 300); var hasImagePreview = !!target.querySelector('img') || Array.from(target.querySelectorAll('*')).some(function(el) { var bg = getComputedStyle(el).backgroundImage || ''; return bg.includes('url('); }); cardState = { found: true, textSummary: textSummary, hasSelectText: textSummary.includes('\u9009\u62E9\u5C01\u9762'), hasDefaultHint: textSummary.includes('\u7AD6\u5C01\u97623:4'), hasImagePreview: hasImagePreview }; } lastCardState = cardState; var changed = !cardState.hasSelectText && !cardState.hasDefaultHint && cardState.hasImagePreview; if (changed) { stablePasses++; if (stablePasses >= COVER_SUCCESS_STABLE_PASSES) return cardState; } else { stablePasses = 0; } await wait(COVER_POLL_INTERVAL_MS); } throw new Error('\u5C01\u9762\u8BBE\u7F6E\u5931\u8D25: cover-apply-timeout'); } dismissKnownModals(); var opened = await openCoverSelectionDialog(); await confirmCoverSelection(); await handleOptionalCoverPrompt(); await waitForCoverCardApplied(opened.cardStateBefore); return true; }`
      }
    },
    {
      action: "click",
      target: {
        selector: ".input-title, input[placeholder*='\u6807\u9898']"
      },
      description: "\u70B9\u51FB\u6807\u9898\u8F93\u5165\u6846"
    },
    {
      action: "type",
      target: {
        selector: ".input-title, input[placeholder*='\u6807\u9898']"
      },
      value: "{{title}}",
      maxChars: 30,
      maxLengthUnit: "utf16",
      description: "\u8F93\u5165\u6807\u9898"
    },
    {
      action: "wait",
      duration: [
        600,
        1200
      ]
    },
    {
      action: "waitForElement",
      target: {
        selector: ".notranslate, .zone-container, div[contenteditable='true']"
      },
      timeout: 1e4,
      description: "\u7B49\u5F85\u63CF\u8FF0\u7F16\u8F91\u5668"
    },
    {
      action: "click",
      target: {
        selector: ".notranslate, .zone-container, div[contenteditable='true']"
      },
      description: "\u70B9\u51FB\u63CF\u8FF0\u8F93\u5165\u6846"
    },
    {
      action: "type",
      target: {
        selector: ".notranslate, .zone-container, div[contenteditable='true']"
      },
      value: "{{desc}}",
      maxChars: 1e3,
      description: "\u8F93\u5165\u63CF\u8FF0"
    },
    {
      action: "wait",
      duration: [
        800,
        1500
      ]
    },
    {
      action: "type",
      target: {
        selector: ".zone-container, .notranslate, div[contenteditable='true']"
      },
      value: " {{tags}}",
      noClick: true,
      tagMode: true,
      description: "\u8F93\u5165\u8BDD\u9898\u6807\u7B7E"
    },
    {
      action: "wait",
      duration: [
        400,
        800
      ]
    },
    {
      action: "activateAndWaitForNavigation",
      target: {
        selector: "button",
        text: "\u53D1\u5E03"
      },
      timeout: 15e3,
      params: {
        successUrl: "https://creator.douyin.com/creator-micro/content/manage",
        verification: {
          selectors: [
            "[class*='captcha']:not(input)",
            "iframe[src*='captcha']",
            "input[placeholder*='\u9A8C\u8BC1\u7801']"
          ],
          texts: [
            "\u63A5\u6536\u77ED\u4FE1\u9A8C\u8BC1\u7801",
            "\u8BF7\u5B8C\u6210\u4E0B\u65B9\u9A8C\u8BC1",
            "\u4F7F\u7528\u539F\u8BBE\u5907\u626B\u7801"
          ],
          timeout: 3e5
        },
        activation: "mouseClickWithFallback"
      },
      description: "\u53D1\u5E03\u5E76\u7B49\u5F85\u9875\u9762\u786E\u8BA4"
    }
  ]
};

// packages/dabi/dabi-publish/douyin/douyin-image.json
var douyin_image_default = {
  id: "douyin-image",
  platform: "douyin",
  name: "\u6296\u97F3 \xB7 \u53D1\u5E03\u56FE\u6587",
  taskName: "douyin_publish_image",
  dedupeWindowMs: 3e5,
  startUrl: "https://creator.douyin.com/creator-micro/content/upload?default-tab=3",
  humanize: {
    mouseSpeed: "normal",
    typingSpeed: "normal",
    mistakeRate: 0.03,
    extraPauseRate: 0.1
  },
  variables: [
    {
      key: "title",
      label: "\u56FE\u6587\u6807\u9898\uFF08\u6700\u591A 20 \u5B57\uFF0Cemoji \u6309\u5E73\u53F0\u8BA1\u6570\uFF0C\u8D85\u51FA\u622A\u65AD\uFF09",
      type: "text",
      placeholder: "\u6DFB\u52A0\u4F5C\u54C1\u6807\u9898"
    },
    {
      key: "desc",
      label: "\u56FE\u6587\u63CF\u8FF0\uFF08\u6700\u591A 1000 \u5B57\uFF0C\u8D85\u51FA\u622A\u65AD\uFF09",
      type: "textarea",
      placeholder: "\u6DFB\u52A0\u4F5C\u54C1\u63CF\u8FF0\u2026"
    },
    {
      key: "images",
      label: "\u56FE\u7247\uFF08\u6700\u591A 35 \u5F20\uFF0C\u4EC5\u652F\u6301 JPG/JPEG/PNG/WEBP\uFF09",
      type: "files",
      accept: ".jpg,.jpeg,.png,.webp"
    },
    {
      key: "tags",
      label: "\u8BDD\u9898\u6807\u7B7E\uFF08\u6700\u591A 5 \u4E2A\uFF09",
      type: "text",
      placeholder: "#\u8BDD\u98981 #\u8BDD\u98982"
    }
  ],
  steps: [
    {
      id: "assertDouyinImageReady",
      description: "\u7B49\u5F85\u6296\u97F3\u56FE\u6587\u9875\u767B\u5F55\u4E0E\u98CE\u63A7\u72B6\u6001\u53EF\u5224\u5B9A",
      action: "assertPageState",
      timeout: 12e3,
      params: {
        passWhen: [
          {
            type: "exist",
            selector: "input[type='file'][multiple][accept*='image/png']"
          }
        ],
        failWhen: [
          {
            type: "text",
            value: "\u8BF7\u5B8C\u6210\u4E0B\u65B9\u9A8C\u8BC1",
            errorCode: "RISK_CAPTCHA",
            errorMessage: "\u5F53\u524D\u6296\u97F3\u89E6\u53D1\u98CE\u63A7\u9A8C\u8BC1\uFF0C\u8BF7\u5148\u5B8C\u6210\u9A8C\u8BC1\u540E\u518D\u91CD\u8BD5"
          },
          {
            type: "visible",
            selector: "[class*='captcha'], iframe[src*='captcha']",
            errorCode: "RISK_CAPTCHA",
            errorMessage: "\u5F53\u524D\u6296\u97F3\u89E6\u53D1\u98CE\u63A7\u9A8C\u8BC1\uFF0C\u8BF7\u5148\u5B8C\u6210\u9A8C\u8BC1\u540E\u518D\u91CD\u8BD5"
          },
          {
            type: "text",
            value: "\u626B\u7801\u767B\u5F55",
            errorCode: "AUTH_REQUIRED",
            errorMessage: "\u5F53\u524D\u6296\u97F3\u521B\u4F5C\u8005\u4E2D\u5FC3\u672A\u767B\u5F55\uFF0C\u8BF7\u5148\u767B\u5F55\u540E\u518D\u91CD\u8BD5"
          },
          {
            type: "visible",
            selector: "[class*='login-container'], [class*='login-mask']",
            errorCode: "AUTH_REQUIRED",
            errorMessage: "\u5F53\u524D\u6296\u97F3\u521B\u4F5C\u8005\u4E2D\u5FC3\u672A\u767B\u5F55\uFF0C\u8BF7\u5148\u767B\u5F55\u540E\u518D\u91CD\u8BD5"
          }
        ],
        errorCode: "PUBLISH_BUTTON_UNAVAILABLE",
        errorMessage: "\u6296\u97F3\u56FE\u6587\u4E0A\u4F20\u9875\u672A\u5728\u9650\u5B9A\u65F6\u95F4\u5185\u8FDB\u5165\u53EF\u7528\u72B6\u6001"
      }
    },
    {
      action: "waitForElement",
      target: {
        selector: "input[type='file'][multiple][accept*='image/png']"
      },
      timeout: 12e3,
      description: "\u7B49\u5F85\u56FE\u6587\u4E0A\u4F20\u63A7\u4EF6"
    },
    {
      action: "upload",
      inputSelector: "input[type='file'][multiple][accept*='image/png']",
      value: "{{images}}",
      params: {
        verify: {
          uploadedSelector: "[class*='content-child']:has(button[class*='continue-add']) [class*='img-'] img",
          pendingSelectors: [
            "[class*='uploading']",
            "[class*='upload-progress']",
            "[class*='uploadProgress']",
            "[class*='image'][class*='loading']"
          ],
          failureSelectors: [
            ".semi-toast-content",
            ".semi-notification-content",
            "[role='alert']",
            "[class*='toast']",
            "[class*='upload'][class*='error']",
            "[class*='image'][class*='error']",
            "[class*='image'][class*='fail']"
          ],
          failureTexts: [
            "\u56FE\u7247\u4E0A\u4F20\u5931\u8D25",
            "\u4E0A\u4F20\u56FE\u7247\u5931\u8D25",
            "\u4E0A\u4F20\u5931\u8D25",
            "\u91CD\u8BD5\u4E0A\u4F20",
            "\u8BF7\u91CD\u65B0\u4E0A\u4F20"
          ],
          allowedExtensions: [
            ".jpg",
            ".jpeg",
            ".png",
            ".webp"
          ],
          maxFiles: 35,
          stabilityMs: 3e3,
          timeout: 6e4,
          pollInterval: 500
        }
      },
      description: "\u4E0A\u4F20\u56FE\u7247\u5E76\u786E\u8BA4\u5168\u90E8\u5B8C\u6210"
    },
    {
      action: "waitForElement",
      target: {
        selector: "input[placeholder='\u6DFB\u52A0\u4F5C\u54C1\u6807\u9898']"
      },
      timeout: 3e4,
      retry: 2,
      description: "\u7B49\u5F85\u56FE\u6587\u7F16\u8F91\u533A\u52A0\u8F7D"
    },
    {
      action: "type",
      target: {
        selector: "input[placeholder='\u6DFB\u52A0\u4F5C\u54C1\u6807\u9898']"
      },
      value: "{{title}}",
      maxChars: 20,
      maxLengthUnit: "utf16",
      description: "\u8F93\u5165\u56FE\u6587\u6807\u9898"
    },
    {
      action: "wait",
      duration: [600, 1200]
    },
    {
      action: "waitForElement",
      target: {
        selector: ".zone-container[data-zone-id='0'][contenteditable='true']"
      },
      timeout: 12e3,
      description: "\u7B49\u5F85\u4F5C\u54C1\u63CF\u8FF0\u7F16\u8F91\u5668"
    },
    {
      action: "type",
      target: {
        selector: ".zone-container[data-zone-id='0'][contenteditable='true']"
      },
      value: "{{desc}}",
      maxChars: 1e3,
      description: "\u8F93\u5165\u56FE\u6587\u63CF\u8FF0"
    },
    {
      action: "wait",
      duration: [600, 1200]
    },
    {
      action: "type",
      target: {
        selector: ".zone-container[data-zone-id='0'][contenteditable='true']"
      },
      value: " {{tags}}",
      noClick: true,
      tagMode: true,
      maxTags: 5,
      description: "\u8F93\u5165\u8BDD\u9898\u6807\u7B7E"
    },
    {
      action: "wait",
      duration: [400, 800]
    },
    {
      action: "click",
      target: {
        selector: "[class*='container-right-']",
        text: "\u9009\u62E9\u97F3\u4E50"
      },
      description: "\u6253\u5F00\u97F3\u4E50\u9009\u62E9\u62BD\u5C49"
    },
    {
      action: "waitForElement",
      target: {
        selector: "[class*='card-container-']:has([class*='song-name-'])"
      },
      timeout: 15e3,
      description: "\u7B49\u5F85\u63A8\u8350\u97F3\u4E50\u5217\u8868\u52A0\u8F7D\u5B8C\u6210"
    },
    {
      action: "click",
      target: {
        selector: "[class*='card-container-']:has([class*='song-name-']) button[class*='apply-btn-']",
        text: "\u4F7F\u7528"
      },
      hoverTarget: {
        selector: "[class*='card-container-']:has([class*='song-name-'])"
      },
      description: "\u9009\u62E9\u7B2C\u4E00\u9996\u63A8\u8350\u97F3\u4E50"
    },
    {
      action: "wait",
      duration: [500, 900]
    },
    {
      action: "activateAndWaitForNavigation",
      target: {
        selector: "button",
        text: "\u53D1\u5E03"
      },
      timeout: 3e4,
      params: {
        successUrl: "https://creator.douyin.com/creator-micro/content/manage",
        verification: {
          selectors: [
            "[class*='captcha']:not(input)",
            "iframe[src*='captcha']",
            "input[placeholder*='\u9A8C\u8BC1\u7801']"
          ],
          texts: [
            "\u63A5\u6536\u77ED\u4FE1\u9A8C\u8BC1\u7801",
            "\u8BF7\u5B8C\u6210\u4E0B\u65B9\u9A8C\u8BC1",
            "\u4F7F\u7528\u539F\u8BBE\u5907\u626B\u7801"
          ],
          timeout: 3e5
        },
        activation: "mouseClickWithFallback"
      },
      description: "\u53D1\u5E03\u56FE\u6587\u5E76\u7B49\u5F85\u9875\u9762\u786E\u8BA4"
    }
  ]
};

// packages/dabi/dabi-publish/shared/input.ts
function publishError(errorCode, message) {
  return Object.assign(new Error(message), { errorCode });
}
function tokenizeTags(text5) {
  const hasLeadingLineBreak = /^[^\S\r\n]*\r?\n/u.test(text5);
  const tokens = text5.match(/#[^#\s,，;；、]+|[^#\s,，;；、]+/gu) ?? [];
  if (hasLeadingLineBreak && tokens.length > 0) tokens[0] = `
${tokens[0]}`;
  return tokens;
}
function prepareShortVideo(variables, platform, maxTags, errorCode) {
  const count = tokenizeTags(String(variables.tags ?? "")).length;
  if (count > maxTags) throw publishError(
    errorCode,
    `${platform}\u6709\u6548\u8BDD\u9898\u4E3A ${count} \u4E2A\uFF0C\u8D85\u8FC7\u4E0A\u9650 ${maxTags}\uFF1B\u8BF7\u91CD\u65B0\u751F\u6210\u4E0D\u8D85\u8FC7 ${maxTags} \u4E2A\u7684\u5B8C\u6574\u8BDD\u9898\u96C6\u5408\u540E\u518D\u63D0\u4EA4\uFF0C\u5DE5\u5177\u4E0D\u4F1A\u9759\u9ED8\u4E22\u5F03\u8BDD\u9898`
  );
  return { ...variables };
}
function requireSingleVideo(variables) {
  const value = variables.video;
  const files2 = Array.isArray(value) ? value : value == null ? [] : [value];
  const nonEmpty = files2.filter((file2) => typeof file2 === "string" && file2.trim().length > 0);
  if (files2.length === 1 && nonEmpty.length === 1) return;
  throw publishError("INVALID_FILE_INPUT", files2.length === 0 || nonEmpty.length === 0 ? "\u77ED\u89C6\u9891\u53D1\u5E03\u5FC5\u987B\u4F20\u5165 1 \u4E2A\u975E\u7A7A\u89C6\u9891\u6587\u4EF6\uFF1B\u8BF7\u4F20\u5165\u4E00\u4E2A\u89C6\u9891\u540E\u518D\u63D0\u4EA4" : `\u77ED\u89C6\u9891\u53D1\u5E03\u53EA\u652F\u6301 1 \u4E2A\u89C6\u9891\u6587\u4EF6\uFF0C\u5F53\u524D\u4F20\u5165 ${files2.length} \u4E2A\uFF1B\u8BF7\u4FDD\u7559\u4E00\u4E2A\u89C6\u9891\u540E\u518D\u63D0\u4EA4`);
}

// packages/dabi/dabi-publish/douyin/upload-verifier.ts
var MAX_BODY_BYTES = 256 * 1024;
var MAX_REQUESTS = 32;
var VOD_HOSTS = /* @__PURE__ */ new Set(["vod.bytedanceapi.com", "open.bytedanceapi.com"]);
var cancelled = () => publishError("ACTION_CANCELLED", "\u52A8\u4F5C\u5DF2\u53D6\u6D88");
var unconfirmed = (reason) => Object.assign(publishError(
  "VIDEO_UPLOAD_UNCONFIRMED",
  "\u672A\u80FD\u786E\u8BA4\u89C6\u9891\u4E0A\u4F20\u5B8C\u6210\u3002\u5DF2\u4FDD\u7559\u9875\u9762\uFF0C\u8BF7\u6838\u9A8C\u539F\u9875\u9762\uFF0C\u4E0D\u8981\u81EA\u52A8\u91CD\u4F20"
), { diagnosticReason: reason });
var record = (value) => value !== null && typeof value === "object" && !Array.isArray(value) ? value : void 0;
var creatorRecord = (value) => {
  const source = record(value);
  if (!source) return void 0;
  return Object.fromEntries(Object.entries(source).map(([key, item]) => [
    key.replace(/^[A-Z]/, (letter) => letter.toLowerCase()).replace(/_([a-z])/, (_match, letter) => letter.toUpperCase()),
    item
  ]));
};
async function observeDouyinVideoUpload(context) {
  const { file: file2, network, ...options } = context;
  if (options.signal.aborted) throw cancelled();
  let active = false;
  let settled = false;
  let disposed = false;
  let startedAt = 0;
  let deadlineTimer;
  let stabilityTimer;
  let resolve;
  let reject;
  let reason = "\u672A\u6536\u5230\u4E0E\u672C\u6B21\u89C6\u9891\u5339\u914D\u7684\u5E73\u53F0\u786E\u8BA4\u56DE\u6267";
  let requestOrder = 0;
  let dispatchTime;
  let stableCommit;
  let lastPhase;
  const requests = /* @__PURE__ */ new Map();
  const sessions = /* @__PURE__ */ new Map();
  const commits = /* @__PURE__ */ new Map();
  const completed = new Promise((yes, no) => {
    resolve = yes;
    reject = no;
  });
  void completed.catch(() => {
  });
  const progress = (phase, description) => {
    if (dispatchTime === void 0 && (phase === "uploading" || phase === "processing" || phase === "ready" || phase === "failed")) return;
    if (phase === lastPhase) return;
    if (phase === "uploading" && lastPhase === "processing") return;
    lastPhase = phase;
    try {
      options.onProgress?.({ phase, description });
    } catch {
    }
  };
  const finish = (error) => {
    if (settled || disposed) return;
    settled = true;
    clearTimeout(deadlineTimer);
    clearTimeout(stabilityTimer);
    if (error) reject(error);
    else {
      progress("ready", "\u89C6\u9891\u4E0A\u4F20\u5DF2\u5B8C\u6210");
      resolve();
    }
  };
  const latestCommit = () => {
    if (dispatchTime === void 0) return void 0;
    return [...commits.values()].filter((value) => (value.wallTime === void 0 || value.wallTime >= dispatchTime) && (!value.sessionKey || !sessions.has(value.sessionKey) || sessions.get(value.sessionKey).wallTime === void 0 || sessions.get(value.sessionKey).wallTime >= dispatchTime)).at(-1);
  };
  const checkCommit = () => {
    if (settled || disposed) return;
    const commit = latestCommit();
    if (commit !== stableCommit) {
      clearTimeout(stabilityTimer);
      stabilityTimer = void 0;
      stableCommit = void 0;
    }
    const session = commit?.sessionKey ? sessions.get(commit.sessionKey) : void 0;
    if (!commit || !session || !commit.body) return;
    if (commit.wallTime === void 0 || session.wallTime === void 0 || session.order >= commit.order) {
      reason = "\u7533\u8BF7\u4E0E\u63D0\u4EA4\u7684\u6D3E\u53D1\u65F6\u95F4\u6216\u5148\u540E\u987A\u5E8F\u65E0\u6CD5\u6838\u9A8C";
      return;
    }
    progress("uploading", "\u89C6\u9891\u6B63\u5728\u4E0A\u4F20\uFF0C\u8BF7\u7A0D\u5019");
    progress("processing", "\u6B63\u5728\u786E\u8BA4\u89C6\u9891\u662F\u5426\u4E0A\u4F20\u5B8C\u6210");
    if (commit.status === void 0) {
      reason = "\u5E73\u53F0\u786E\u8BA4\u56DE\u6267\u7F3A\u5C11 HTTP \u72B6\u6001";
      return;
    }
    const businessError = record(record(commit.body.ResponseMetadata)?.Error);
    const code = typeof businessError?.Code === "string" ? businessError.Code : void 0;
    if (commit.status >= 500 || [401, 403, 408, 429].includes(commit.status) || code?.startsWith("InternalError") || code?.startsWith("RequestLimitExceeded")) {
      reason = "\u5E73\u53F0\u786E\u8BA4\u8BF7\u6C42\u6682\u672A\u6210\u529F\uFF0C\u5C1A\u672A\u6536\u5230\u540E\u7EED\u53EF\u6838\u9A8C\u7684\u56DE\u6267";
      clearTimeout(stabilityTimer);
      stabilityTimer = void 0;
      return;
    }
    if (commit.status >= 400 && commit.status < 500 || code && code.trim()) {
      progress("failed", "\u5E73\u53F0\u660E\u786E\u62D2\u7EDD\u4E86\u672C\u6B21\u89C6\u9891\u7684\u4E0A\u4F20\u786E\u8BA4");
      finish(publishError("VIDEO_UPLOAD_FAILED", "\u5E73\u53F0\u89C6\u9891\u4E0A\u4F20\u786E\u8BA4\u5931\u8D25\uFF0C\u5DF2\u4FDD\u7559\u9875\u9762\uFF0C\u4E0D\u8981\u81EA\u52A8\u91CD\u4F20"));
      return;
    }
    const result = record(commit.body.Result);
    const items = result?.Results;
    const item = Array.isArray(items) && items.length === 1 ? creatorRecord(items[0]) : void 0;
    const meta = creatorRecord(item?.videoMeta);
    const positive = (value) => typeof value === "number" && Number.isFinite(value) && value > 0;
    if (commit.status < 200 || commit.status >= 300 || record(commit.body.ResponseMetadata)?.Error || !record(commit.body.ResponseMetadata) || !item || !meta || item.vid !== session.vid || meta.uri !== session.storeUri || meta.size !== file2.size || meta.md5 !== void 0 && (typeof meta.md5 !== "string" || meta.md5.toLowerCase() !== file2.md5) || !positive(meta.width) || !positive(meta.height) || !positive(meta.duration)) {
      reason = "\u5E73\u53F0\u56DE\u6267\u7F3A\u5C11\u89C6\u9891\u5143\u6570\u636E\uFF0C\u6216\u4F1A\u8BDD\u3001\u89C6\u9891 ID\u3001\u5B58\u50A8\u5BF9\u8C61\u4E0E\u672C\u6B21\u6587\u4EF6\u4E0D\u4E00\u81F4";
      clearTimeout(stabilityTimer);
      stabilityTimer = void 0;
      return;
    }
    stableCommit = commit;
    stabilityTimer ??= setTimeout(() => {
      if (latestCommit() === commit) finish();
    }, Math.max(0, options.stabilityMs));
  };
  const readResponse = async (id, request) => {
    try {
      await request.readKey;
      if (settled || disposed || requests.get(id) !== request) return;
      const response = await network.readResponseBody(id);
      if (settled || disposed || requests.get(id) !== request) return;
      if (response.base64Encoded || typeof response.body !== "string" || Buffer.byteLength(response.body) > MAX_BODY_BYTES) {
        reason = "\u5E73\u53F0\u56DE\u6267\u4E0D\u53EF\u8BFB\u6216\u8D85\u51FA\u68C0\u67E5\u9884\u7B97";
        return;
      }
      const body = record(JSON.parse(response.body));
      if (!body) {
        reason = "\u5E73\u53F0\u56DE\u6267\u683C\u5F0F\u65E0\u6CD5\u6838\u9A8C";
        return;
      }
      if (request.kind === "apply") {
        if ((request.status ?? 0) < 200 || (request.status ?? 0) >= 300 || record(body.ResponseMetadata)?.Error) return;
        const nodes = record(record(body.Result)?.InnerUploadAddress)?.UploadNodes;
        if (!Array.isArray(nodes)) return;
        for (const node of nodes.slice(0, MAX_REQUESTS)) {
          const allocation = record(node);
          const key = allocation?.SessionKey;
          const vid = allocation?.Vid;
          const infos = allocation?.StoreInfos;
          const storeUri = Array.isArray(infos) && infos.length === 1 ? record(infos[0])?.StoreUri : void 0;
          if (typeof key !== "string" || !key || key.length > 8192) continue;
          if (typeof vid !== "string" || !vid.trim() || typeof storeUri !== "string" || !storeUri.trim()) {
            reason = "\u5E73\u53F0\u7533\u8BF7\u56DE\u6267\u7F3A\u5C11\u53EF\u5173\u8054\u7684\u89C6\u9891 ID \u6216\u5B58\u50A8\u5BF9\u8C61";
            continue;
          }
          const previous = sessions.get(key);
          if (previous && (previous.vid !== vid || previous.storeUri !== storeUri)) {
            finish(unconfirmed("\u540C\u4E00\u4E0A\u4F20\u4F1A\u8BDD\u8FD4\u56DE\u4E86\u51B2\u7A81\u7684\u89C6\u9891\u8EAB\u4EFD"));
            return;
          }
          if (!previous && sessions.size >= MAX_REQUESTS) {
            finish(unconfirmed("\u4E0A\u4F20\u4F1A\u8BDD\u6570\u91CF\u8D85\u51FA\u68C0\u67E5\u9884\u7B97"));
            return;
          }
          sessions.set(key, {
            vid,
            storeUri,
            order: Math.min(previous?.order ?? Infinity, request.order),
            wallTime: !previous ? request.wallTime : previous.wallTime === void 0 || request.wallTime === void 0 ? void 0 : Math.min(previous.wallTime, request.wallTime)
          });
          if (dispatchTime !== void 0 && request.wallTime !== void 0 && request.wallTime >= dispatchTime) progress("uploading", "\u89C6\u9891\u6B63\u5728\u4E0A\u4F20\uFF0C\u8BF7\u7A0D\u5019");
          if (latestCommit()?.sessionKey === key) {
            progress("processing", "\u6B63\u5728\u786E\u8BA4\u89C6\u9891\u662F\u5426\u4E0A\u4F20\u5B8C\u6210");
          }
          checkCommit();
        }
      } else {
        request.body = body;
        checkCommit();
      }
    } catch {
      if (!settled && !disposed && requests.get(id) === request) reason = "\u65E0\u6CD5\u8BFB\u53D6\u6216\u89E3\u6790\u5E73\u53F0\u4E0A\u4F20\u56DE\u6267";
    } finally {
      if (requests.get(id) === request) requests.delete(id);
    }
  };
  const onMessage = (event) => {
    if (!active || settled || disposed) return;
    const id = event.requestId;
    if (event.kind === "request") {
      requests.delete(id);
      const request = event;
      if (!request || typeof request.url !== "string") return;
      let url;
      try {
        url = new URL(request.url);
      } catch {
        return;
      }
      if (url.protocol !== "https:" || !VOD_HOSTS.has(url.hostname) || url.port || url.searchParams.get("SpaceName") !== "aweme" || url.searchParams.get("Version") !== "2020-11-19") return;
      const action = url.searchParams.get("Action");
      const kind = action === "ApplyUploadInner" ? "apply" : action === "CommitUploadInner" ? "commit" : void 0;
      if (!kind || kind === "apply" && (request.method !== "GET" || url.searchParams.get("FileType") !== "video" || url.searchParams.get("FileSize") !== String(file2.size)) || kind === "commit" && request.method !== "POST") return;
      if (requests.size >= MAX_REQUESTS) {
        finish(unconfirmed("\u5E76\u53D1\u4E0A\u4F20\u8BF7\u6C42\u8D85\u51FA\u68C0\u67E5\u9884\u7B97"));
        return;
      }
      const wallTime = typeof event.wallTime === "number" && Number.isFinite(event.wallTime) && event.wallTime > 0 ? event.wallTime : void 0;
      if (wallTime === void 0) reason = "\u4E0A\u4F20\u8BF7\u6C42\u7F3A\u5C11\u53EF\u6838\u9A8C\u7684\u6D3E\u53D1\u65F6\u95F4";
      const entry = { kind, order: ++requestOrder, wallTime };
      requests.set(id, entry);
      if (kind === "commit") {
        if (commits.size >= MAX_REQUESTS) {
          finish(unconfirmed("\u5E73\u53F0\u786E\u8BA4\u6B21\u6570\u8D85\u51FA\u68C0\u67E5\u9884\u7B97"));
          return;
        }
        commits.set(entry.order, entry);
        reason = "\u6B63\u5728\u7B49\u5F85\u6700\u65B0\u7684\u5E73\u53F0\u786E\u8BA4\u8BF7\u6C42\u8FD4\u56DE\u53EF\u6838\u9A8C\u56DE\u6267";
        const readKey = (text5) => {
          if (disposed || settled || requests.get(id) !== entry || typeof text5 !== "string" || text5.length > MAX_BODY_BYTES) return;
          const key = record(JSON.parse(text5))?.SessionKey;
          if (typeof key === "string" && key.length > 0 && key.length <= 8192) {
            entry.sessionKey = key;
            checkCommit();
          }
        };
        if (typeof request.postData === "string") {
          try {
            readKey(request.postData);
          } catch {
            reason = "\u4E0A\u4F20\u786E\u8BA4\u8BF7\u6C42\u683C\u5F0F\u65E0\u6CD5\u6838\u9A8C";
          }
        } else {
          entry.readKey = network.readRequestBody(id).then(readKey).catch(() => {
            reason = "\u4E0A\u4F20\u786E\u8BA4\u8BF7\u6C42\u65E0\u6CD5\u5173\u8054\u5230\u672C\u6B21\u89C6\u9891";
          });
        }
        checkCommit();
      }
    } else if (event.kind === "response") {
      const entry = requests.get(id);
      const response = event;
      if (entry && typeof response?.status === "number" && Number.isInteger(response.status) && response.status >= 100 && response.status <= 599) entry.status = response.status;
    } else if (event.kind === "finished") {
      const entry = requests.get(id);
      if (!entry || entry.reading) return;
      entry.reading = true;
      if (typeof event.encodedDataLength === "number" && event.encodedDataLength > MAX_BODY_BYTES) {
        requests.delete(id);
        reason = "\u5E73\u53F0\u56DE\u6267\u8D85\u51FA\u68C0\u67E5\u9884\u7B97";
        return;
      }
      void readResponse(id, entry);
    } else if (event.kind === "failed") {
      if (requests.delete(id)) reason = "\u5E73\u53F0\u4E0A\u4F20\u8BF7\u6C42\u4E2D\u65AD\uFF0C\u5C1A\u672A\u53D6\u5F97\u53EF\u6838\u9A8C\u7684\u5B8C\u6210\u56DE\u6267";
    }
  };
  const onAbort = () => finish(cancelled());
  const onLost = () => {
    if (settled || disposed) return;
    progress("unconfirmed", "\u4E0A\u4F20\u8FC7\u7A0B\u5DF2\u4E2D\u65AD\uFF0C\u6682\u65F6\u65E0\u6CD5\u786E\u8BA4\u662F\u5426\u5B8C\u6210");
    finish(unconfirmed("\u4E0A\u4F20\u671F\u95F4\u9875\u9762\u6216\u7F51\u7EDC\u89C2\u5BDF\u8FDE\u63A5\u5DF2\u5931\u6548"));
  };
  const unsubscribe = network.subscribe(onMessage);
  const unsubscribeLost = network.onLost(onLost);
  options.signal?.addEventListener("abort", onAbort, { once: true });
  if (options.signal?.aborted) onAbort();
  return {
    start: () => {
      if (active || disposed || settled) return;
      active = true;
      startedAt = Date.now();
      progress("observing", "\u6B63\u5728\u51C6\u5907\u4E0A\u4F20\u89C6\u9891");
      if (settled || disposed) return;
      deadlineTimer = setTimeout(() => {
        progress("unconfirmed", "\u7B49\u5F85\u8D85\u65F6\uFF0C\u6682\u65F6\u65E0\u6CD5\u786E\u8BA4\u89C6\u9891\u662F\u5426\u4E0A\u4F20\u5B8C\u6210");
        finish(unconfirmed(reason));
      }, Math.max(1, options.timeout));
    },
    completed,
    confirmDispatch: (wallTime) => {
      if (!active || settled || disposed) return;
      if (!Number.isSafeInteger(wallTime) || wallTime <= 0 || dispatchTime !== void 0) {
        finish(unconfirmed("\u5B9E\u9645\u6587\u4EF6\u6D3E\u53D1\u65F6\u95F4\u4E0D\u53EF\u6838\u9A8C"));
        return;
      }
      dispatchTime = (wallTime + 1) / 1e3;
      if ([...sessions.values()].some((value) => value.wallTime !== void 0 && value.wallTime >= dispatchTime)) progress("uploading", "\u89C6\u9891\u6B63\u5728\u4E0A\u4F20\uFF0C\u8BF7\u7A0D\u5019");
      checkCommit();
    },
    dispose: async () => {
      if (disposed) return;
      if (!settled) finish(cancelled());
      disposed = true;
      clearTimeout(deadlineTimer);
      clearTimeout(stabilityTimer);
      unsubscribe();
      unsubscribeLost();
      options.signal?.removeEventListener("abort", onAbort);
      requests.clear();
      sessions.clear();
      commits.clear();
    }
  };
}

// packages/dabi/dabi-publish/douyin/index.ts
var douyinAutomations = [
  {
    script: douyin_default,
    prepareVariables: (variables) => prepareShortVideo(variables, "\u6296\u97F3", 5, "DOUYIN_TOO_MANY_TAGS"),
    validateVariables: requireSingleVideo,
    uploadVerifiers: {
      "douyin-vod": {
        urlPatterns: ["https://vod.bytedanceapi.com/*", "https://open.bytedanceapi.com/*"],
        create: observeDouyinVideoUpload
      }
    }
  },
  { script: douyin_image_default }
];

// packages/dabi/dabi-publish/xiaohongshu/xiaohongshu.json
var xiaohongshu_default = {
  id: "xiaohongshu",
  platform: "xiaohongshu",
  name: "\u5C0F\u7EA2\u4E66 \xB7 \u53D1\u5E03\u56FE\u6587\u7B14\u8BB0",
  taskName: "xiaohongshu_publish_note",
  dedupeWindowMs: 3e5,
  startUrl: "https://creator.xiaohongshu.com/new/home",
  humanize: {
    mouseSpeed: "normal",
    typingSpeed: "normal",
    mistakeRate: 0.03,
    extraPauseRate: 0.1
  },
  variables: [
    {
      key: "title",
      label: "\u7B14\u8BB0\u6807\u9898\uFF08\u751F\u6210\u65F6\u542B\u6807\u70B9\u4E0D\u8D85\u8FC7 20 \u4E2A UTF-16 \u5B57\u7B26\uFF1B\u6309\u6700\u7EC8\u539F\u5B57\u7B26\u4E32\u7684 JavaScript title.length \u590D\u6838\uFF0C\u4E0D\u8981\u51ED\u5206\u7EC4\u53E3\u7B97\uFF1B\u4E0D\u786E\u5B9A\u65F6\u4E0D\u8981\u8F93\u51FA\u5206\u9879\u603B\u6570\uFF1B\u8D85\u9650\u9700\u91CD\u65B0\u751F\u6210\u6807\u9898\uFF09",
      type: "text",
      placeholder: "\u586B\u5199\u6807\u9898\u4F1A\u6709\u66F4\u591A\u8D5E\u54E6"
    },
    {
      key: "content",
      label: "\u6B63\u6587\u5185\u5BB9\uFF08\u4E0D\u542B\u8BDD\u9898\u6807\u7B7E\uFF0C\u6700\u591A 1000 \u5B57\uFF0C\u8D85\u51FA\u622A\u65AD\uFF09",
      type: "textarea",
      placeholder: "\u5206\u4EAB\u4F60\u7684\u6545\u4E8B\u2026"
    },
    {
      key: "images",
      label: "\u56FE\u7247\uFF08\u4EC5\u652F\u6301 JPG/JPEG/PNG/WEBP\uFF09",
      type: "files",
      placeholder: '\u8FD0\u884C Desktop \u7684\u672C\u673A\u6587\u4EF6\u7EDD\u5BF9\u8DEF\u5F84\u6570\u7EC4\uFF0C\u5982 ["/path/1.png"]\uFF1B\u4E0D\u8981\u4F20\u76F8\u5BF9\u8DEF\u5F84\u3001\u6587\u4EF6 ID \u6216 URL',
      accept: ".jpg,.jpeg,.png,.webp"
    },
    {
      key: "tags",
      label: "\u8BDD\u9898\u6807\u7B7E\uFF08\u751F\u6210\u65F6\u6700\u591A 10 \u4E2A\u6709\u6548\u8BDD\u9898\uFF1B\u663E\u5F0F tags \u4E0E\u6B63\u6587 hashtag \u5408\u5E76\u5F52\u4E00\u5316\u53BB\u91CD\uFF0C#\u3001\u7A7A\u683C\u548C\u91CD\u590D\u9879\u4E0D\u91CD\u590D\u8BA1\u6570\uFF1B\u8D85\u9650\u9700\u91CD\u65B0\u751F\u6210\u8BDD\u9898\uFF09",
      type: "text",
      placeholder: "#\u8BDD\u98981 #\u8BDD\u98982"
    }
  ],
  steps: [
    {
      id: "assertXhsReady",
      description: "\u7B49\u5F85\u5C0F\u7EA2\u4E66\u767B\u5F55\u4E0E\u98CE\u63A7\u72B6\u6001\u53EF\u5224\u5B9A",
      action: "assertPageState",
      timeout: 1e4,
      params: {
        passWhen: [
          {
            type: "visible",
            selector: ".btn-wrapper",
            value: "\u53D1\u5E03\u7B14\u8BB0"
          }
        ],
        failWhen: [
          {
            type: "text",
            value: "\u5F53\u524D\u8BBF\u95EE\u73AF\u5883\u5B58\u5728\u5F02\u5E38",
            errorCode: "RISK_CAPTCHA",
            errorMessage: "\u5F53\u524D\u5C0F\u7EA2\u4E66\u89E6\u53D1\u98CE\u63A7\u9A8C\u8BC1\uFF0C\u8BF7\u5148\u5B8C\u6210\u9A8C\u8BC1\u540E\u518D\u91CD\u8BD5"
          },
          {
            type: "text",
            value: "\u8BF7\u5B8C\u6210\u4E0B\u65B9\u9A8C\u8BC1",
            errorCode: "RISK_CAPTCHA",
            errorMessage: "\u5F53\u524D\u5C0F\u7EA2\u4E66\u89E6\u53D1\u98CE\u63A7\u9A8C\u8BC1\uFF0C\u8BF7\u5148\u5B8C\u6210\u9A8C\u8BC1\u540E\u518D\u91CD\u8BD5"
          },
          {
            type: "visible",
            selector: ".captcha-container",
            errorCode: "RISK_CAPTCHA",
            errorMessage: "\u5F53\u524D\u5C0F\u7EA2\u4E66\u89E6\u53D1\u98CE\u63A7\u9A8C\u8BC1\uFF0C\u8BF7\u5148\u5B8C\u6210\u9A8C\u8BC1\u540E\u518D\u91CD\u8BD5"
          },
          {
            type: "visible",
            selector: ".login-container",
            errorCode: "AUTH_REQUIRED",
            errorMessage: "\u5F53\u524D\u5C0F\u7EA2\u4E66\u672A\u767B\u5F55\uFF0C\u8BF7\u5148\u767B\u5F55\u540E\u518D\u91CD\u8BD5"
          },
          {
            type: "visible",
            selector: '[class*="login-mask"]',
            errorCode: "AUTH_REQUIRED",
            errorMessage: "\u5F53\u524D\u5C0F\u7EA2\u4E66\u672A\u767B\u5F55\uFF0C\u8BF7\u5148\u767B\u5F55\u540E\u518D\u91CD\u8BD5"
          },
          {
            type: "text",
            value: "\u626B\u7801\u767B\u5F55",
            errorCode: "AUTH_REQUIRED",
            errorMessage: "\u5F53\u524D\u5C0F\u7EA2\u4E66\u672A\u767B\u5F55\uFF0C\u8BF7\u5148\u767B\u5F55\u540E\u518D\u91CD\u8BD5"
          }
        ],
        errorCode: "PUBLISH_BUTTON_UNAVAILABLE",
        errorMessage: "\u5C0F\u7EA2\u4E66\u521B\u4F5C\u9875\u672A\u5728\u9650\u5B9A\u65F6\u95F4\u5185\u8FDB\u5165\u53EF\u53D1\u5E03\u72B6\u6001"
      }
    },
    {
      action: "waitForElement",
      target: {
        selector: ".btn-wrapper",
        text: "\u53D1\u5E03\u7B14\u8BB0"
      },
      timeout: 1e4,
      description: "\u7B49\u5F85\u53D1\u5E03\u7B14\u8BB0\u6309\u94AE"
    },
    {
      action: "hover",
      target: {
        selector: ".btn-wrapper",
        text: "\u53D1\u5E03\u7B14\u8BB0"
      },
      description: "\u60AC\u505C\u5C55\u5F00\u53D1\u5E03\u83DC\u5355"
    },
    {
      action: "wait",
      duration: [
        400,
        700
      ]
    },
    {
      action: "waitForElement",
      target: {
        selector: ".publish-video-popover .container",
        text: "\u4E0A\u4F20\u56FE\u6587"
      },
      timeout: 5e3,
      description: "\u7B49\u5F85\u4E0B\u62C9\u83DC\u5355"
    },
    {
      action: "click",
      target: {
        selector: ".publish-video-popover .container",
        text: "\u4E0A\u4F20\u56FE\u6587"
      },
      description: "\u70B9\u51FB\u4E0A\u4F20\u56FE\u6587"
    },
    {
      action: "wait",
      duration: [
        600,
        1e3
      ]
    },
    {
      action: "upload",
      inputSelector: "input.upload-input",
      value: "{{images}}",
      params: {
        verify: {
          uploadedSelector: ".img-preview-area .pr",
          pendingSelectors: [
            ".img-preview-area .uploading",
            ".img-preview-area [class*='uploading']",
            ".img-preview-area .d-upload__picture-uploading",
            ".img-preview-area .d-upload-uploading"
          ],
          failureSelectors: [
            ".d-toast",
            ".d-message",
            ".d-notification",
            "[role='alert']",
            "[class*='toast']",
            "[class*='upload'][class*='error']",
            ".img-preview-area [class*='error']",
            ".img-preview-area [class*='fail']"
          ],
          failureTexts: [
            "\u56FE\u7247\u4E0A\u4F20\u5931\u8D25",
            "\u4E0A\u4F20\u56FE\u7247\u5931\u8D25",
            "\u4E0A\u4F20\u5931\u8D25",
            "\u91CD\u8BD5\u4E0A\u4F20",
            "\u8BF7\u91CD\u65B0\u4E0A\u4F20"
          ],
          allowedExtensions: [
            ".jpg",
            ".jpeg",
            ".png",
            ".webp"
          ],
          stabilityMs: 3e3,
          timeout: 6e4,
          pollInterval: 500
        }
      },
      description: "\u4E0A\u4F20\u56FE\u7247\u5E76\u786E\u8BA4\u5168\u90E8\u5B8C\u6210"
    },
    {
      action: "waitForElement",
      target: {
        selector: "input[placeholder='\u586B\u5199\u6807\u9898\u4F1A\u6709\u66F4\u591A\u8D5E\u54E6']"
      },
      timeout: 25e3,
      retry: 2,
      description: "\u7B49\u5F85\u7F16\u8F91\u533A\u57DF\u52A0\u8F7D"
    },
    {
      action: "type",
      target: {
        selector: "input[placeholder='\u586B\u5199\u6807\u9898\u4F1A\u6709\u66F4\u591A\u8D5E\u54E6']"
      },
      value: "{{title}}",
      description: "\u8F93\u5165\u6807\u9898"
    },
    {
      action: "wait",
      duration: [
        800,
        1500
      ]
    },
    {
      action: "type",
      target: {
        selector: ".ProseMirror"
      },
      value: "{{content}}",
      maxChars: 1e3,
      description: "\u8F93\u5165\u6B63\u6587"
    },
    {
      action: "wait",
      duration: [
        600,
        1200
      ]
    },
    {
      action: "type",
      target: {
        selector: ".ProseMirror"
      },
      value: "\n{{tags}}",
      noClick: true,
      tagMode: true,
      description: "\u8F93\u5165\u5DF2\u901A\u8FC7\u6570\u91CF\u6821\u9A8C\u7684\u8BDD\u9898\u6807\u7B7E\uFF08\u6B63\u6587\u4E2D\u7684 hashtag \u5DF2\u79FB\u51FA\uFF09"
    },
    {
      action: "wait",
      duration: [
        400,
        800
      ]
    },
    {
      action: "activateAndWaitForResponse",
      target: {
        shadowHost: "xhs-publish-btn:not([is-publish='false']):not([submit-disabled='true'])",
        selector: "button.bg-red:not(:disabled):not([aria-disabled='true'])"
      },
      timeout: 3e4,
      params: {
        activation: "mouseClickWithFallback",
        urlPattern: "*/web_api/sns/v2/note*",
        successPath: "success",
        successEquals: true,
        requiredPaths: [],
        saveAs: "publishReceipt",
        responseHandler: "publish-receipt"
      },
      description: "\u6FC0\u6D3B\u53D1\u5E03\u6309\u94AE\u5E76\u7B49\u5F85\u53D1\u5E03\u7ED3\u679C"
    }
  ]
};

// packages/dabi/dabi-publish/xiaohongshu/xiaohongshu-video.json
var xiaohongshu_video_default = {
  id: "xiaohongshu-video",
  platform: "xiaohongshu",
  name: "\u5C0F\u7EA2\u4E66 \xB7 \u53D1\u5E03\u89C6\u9891\u7B14\u8BB0",
  taskName: "xiaohongshu_publish_video",
  dedupeWindowMs: 3e5,
  startUrl: "https://creator.xiaohongshu.com/new/home",
  humanize: {
    mouseSpeed: "normal",
    typingSpeed: "normal",
    mistakeRate: 0.03,
    extraPauseRate: 0.1
  },
  variables: [
    {
      key: "title",
      label: "\u7B14\u8BB0\u6807\u9898\uFF08\u751F\u6210\u65F6\u542B\u6807\u70B9\u4E0D\u8D85\u8FC7 20 \u4E2A UTF-16 \u5B57\u7B26\uFF1B\u6309\u6700\u7EC8\u539F\u5B57\u7B26\u4E32\u7684 JavaScript title.length \u590D\u6838\uFF0C\u4E0D\u8981\u51ED\u5206\u7EC4\u53E3\u7B97\uFF1B\u4E0D\u786E\u5B9A\u65F6\u4E0D\u8981\u8F93\u51FA\u5206\u9879\u603B\u6570\uFF1B\u8D85\u9650\u9700\u91CD\u65B0\u751F\u6210\u6807\u9898\uFF09",
      type: "text",
      placeholder: "\u586B\u5199\u6807\u9898\u4F1A\u6709\u66F4\u591A\u8D5E\u54E6"
    },
    {
      key: "content",
      label: "\u6B63\u6587\u5185\u5BB9\uFF08\u4E0D\u542B\u8BDD\u9898\u6807\u7B7E\uFF0C\u6700\u591A 1000 \u5B57\uFF0C\u8D85\u51FA\u622A\u65AD\uFF09",
      type: "textarea",
      placeholder: "\u5206\u4EAB\u4F60\u7684\u6545\u4E8B\u2026"
    },
    {
      key: "video",
      label: "\u89C6\u9891\uFF08\u5355\u4E2A\u6587\u4EF6\uFF0C\u6700\u5927 20GB\uFF0C\u652F\u6301\u65F6\u957F 4 \u5C0F\u65F6\u4EE5\u5185\uFF09",
      type: "files",
      placeholder: '\u8FD0\u884C Desktop \u7684\u672C\u673A\u6587\u4EF6\u7EDD\u5BF9\u8DEF\u5F84\u6570\u7EC4\uFF0C\u5982 ["/path/video.mp4"]\uFF1B\u4E0D\u8981\u4F20\u76F8\u5BF9\u8DEF\u5F84\u3001\u6587\u4EF6 ID \u6216 URL',
      accept: ".mp4,.mov,.flv,.f4v,.mkv,.rm,.rmvb,.m4v,.mpg,.mpeg,.ts"
    },
    {
      key: "tags",
      label: "\u8BDD\u9898\u6807\u7B7E\uFF08\u751F\u6210\u65F6\u6700\u591A 10 \u4E2A\u6709\u6548\u8BDD\u9898\uFF1B\u663E\u5F0F tags \u4E0E\u6B63\u6587 hashtag \u5408\u5E76\u5F52\u4E00\u5316\u53BB\u91CD\uFF0C#\u3001\u7A7A\u683C\u548C\u91CD\u590D\u9879\u4E0D\u91CD\u590D\u8BA1\u6570\uFF1B\u8D85\u9650\u9700\u91CD\u65B0\u751F\u6210\u8BDD\u9898\uFF09",
      type: "text",
      placeholder: "#\u8BDD\u98981 #\u8BDD\u98982"
    }
  ],
  steps: [
    {
      id: "assertXhsReady",
      description: "\u7B49\u5F85\u5C0F\u7EA2\u4E66\u767B\u5F55\u4E0E\u98CE\u63A7\u72B6\u6001\u53EF\u5224\u5B9A",
      action: "assertPageState",
      timeout: 1e4,
      params: {
        passWhen: [
          {
            type: "visible",
            selector: ".btn-wrapper",
            value: "\u53D1\u5E03\u7B14\u8BB0"
          }
        ],
        failWhen: [
          {
            type: "text",
            value: "\u5F53\u524D\u8BBF\u95EE\u73AF\u5883\u5B58\u5728\u5F02\u5E38",
            errorCode: "RISK_CAPTCHA",
            errorMessage: "\u5F53\u524D\u5C0F\u7EA2\u4E66\u89E6\u53D1\u98CE\u63A7\u9A8C\u8BC1\uFF0C\u8BF7\u5148\u5B8C\u6210\u9A8C\u8BC1\u540E\u518D\u91CD\u8BD5"
          },
          {
            type: "text",
            value: "\u8BF7\u5B8C\u6210\u4E0B\u65B9\u9A8C\u8BC1",
            errorCode: "RISK_CAPTCHA",
            errorMessage: "\u5F53\u524D\u5C0F\u7EA2\u4E66\u89E6\u53D1\u98CE\u63A7\u9A8C\u8BC1\uFF0C\u8BF7\u5148\u5B8C\u6210\u9A8C\u8BC1\u540E\u518D\u91CD\u8BD5"
          },
          {
            type: "visible",
            selector: ".captcha-container",
            errorCode: "RISK_CAPTCHA",
            errorMessage: "\u5F53\u524D\u5C0F\u7EA2\u4E66\u89E6\u53D1\u98CE\u63A7\u9A8C\u8BC1\uFF0C\u8BF7\u5148\u5B8C\u6210\u9A8C\u8BC1\u540E\u518D\u91CD\u8BD5"
          },
          {
            type: "visible",
            selector: ".login-container",
            errorCode: "AUTH_REQUIRED",
            errorMessage: "\u5F53\u524D\u5C0F\u7EA2\u4E66\u672A\u767B\u5F55\uFF0C\u8BF7\u5148\u767B\u5F55\u540E\u518D\u91CD\u8BD5"
          },
          {
            type: "visible",
            selector: '[class*="login-mask"]',
            errorCode: "AUTH_REQUIRED",
            errorMessage: "\u5F53\u524D\u5C0F\u7EA2\u4E66\u672A\u767B\u5F55\uFF0C\u8BF7\u5148\u767B\u5F55\u540E\u518D\u91CD\u8BD5"
          },
          {
            type: "text",
            value: "\u626B\u7801\u767B\u5F55",
            errorCode: "AUTH_REQUIRED",
            errorMessage: "\u5F53\u524D\u5C0F\u7EA2\u4E66\u672A\u767B\u5F55\uFF0C\u8BF7\u5148\u767B\u5F55\u540E\u518D\u91CD\u8BD5"
          }
        ],
        errorCode: "PUBLISH_BUTTON_UNAVAILABLE",
        errorMessage: "\u5C0F\u7EA2\u4E66\u521B\u4F5C\u9875\u672A\u5728\u9650\u5B9A\u65F6\u95F4\u5185\u8FDB\u5165\u53EF\u53D1\u5E03\u72B6\u6001"
      }
    },
    {
      action: "waitForElement",
      target: {
        selector: ".btn-wrapper",
        text: "\u53D1\u5E03\u7B14\u8BB0"
      },
      timeout: 1e4,
      description: "\u7B49\u5F85\u53D1\u5E03\u7B14\u8BB0\u6309\u94AE"
    },
    {
      action: "hover",
      target: {
        selector: ".btn-wrapper",
        text: "\u53D1\u5E03\u7B14\u8BB0"
      },
      description: "\u60AC\u505C\u5C55\u5F00\u53D1\u5E03\u83DC\u5355"
    },
    {
      action: "wait",
      duration: [
        400,
        700
      ]
    },
    {
      action: "waitForElement",
      target: {
        selector: ".publish-video-popover .container",
        text: "\u4E0A\u4F20\u89C6\u9891"
      },
      timeout: 5e3,
      description: "\u7B49\u5F85\u4E0B\u62C9\u83DC\u5355"
    },
    {
      action: "click",
      target: {
        selector: ".publish-video-popover .container",
        text: "\u4E0A\u4F20\u89C6\u9891"
      },
      description: "\u70B9\u51FB\u4E0A\u4F20\u89C6\u9891"
    },
    {
      action: "wait",
      duration: [
        600,
        1e3
      ]
    },
    {
      action: "waitForElement",
      target: {
        selector: "button.upload-button",
        text: "\u4E0A\u4F20\u89C6\u9891"
      },
      timeout: 12e3,
      description: "\u7B49\u5F85\u89C6\u9891\u4E0A\u4F20\u533A\u57DF"
    },
    {
      action: "upload",
      inputSelector: "input.upload-input[type='file'][accept*='.mp4']",
      value: "{{video}}",
      params: {
        verify: {
          mediaType: "video",
          uploadedSelector: "xhs-publish-btn[is-publish='true'][submit-disabled='false'][submit-loading='false']",
          pendingSelectors: [
            ".cover-container [class*='uploading']",
            ".cover-container [class*='progress']",
            ".cover-container [class*='processing']"
          ],
          failureSelectors: [
            ".d-toast",
            ".d-message",
            ".d-notification",
            "[role='alert']",
            "[class*='toast']",
            ".cover-container [class*='error']",
            ".cover-container [class*='fail']"
          ],
          failureTexts: [
            "\u89C6\u9891\u4E0A\u4F20\u5931\u8D25",
            "\u4E0A\u4F20\u89C6\u9891\u5931\u8D25",
            "\u89C6\u9891\u5904\u7406\u5931\u8D25",
            "\u4E0A\u4F20\u5931\u8D25",
            "\u91CD\u8BD5\u4E0A\u4F20",
            "\u8BF7\u91CD\u65B0\u4E0A\u4F20"
          ],
          allowedExtensions: [
            ".mp4",
            ".mov",
            ".flv",
            ".f4v",
            ".mkv",
            ".rm",
            ".rmvb",
            ".m4v",
            ".mpg",
            ".mpeg",
            ".ts"
          ],
          maxFiles: 1,
          stabilityMs: 3e3,
          timeout: 6e5,
          pollInterval: 1e3
        }
      },
      description: "\u4E0A\u4F20\u89C6\u9891\u5E76\u7B49\u5F85\u5E73\u53F0\u4E0A\u4F20\u3001\u5904\u7406\u5B8C\u6210"
    },
    {
      action: "waitForElement",
      target: {
        selector: "input[placeholder='\u586B\u5199\u6807\u9898\u4F1A\u6709\u66F4\u591A\u8D5E\u54E6']"
      },
      timeout: 3e4,
      description: "\u7B49\u5F85\u89C6\u9891\u7F16\u8F91\u533A\u57DF\u52A0\u8F7D"
    },
    {
      action: "type",
      target: {
        selector: "input[placeholder='\u586B\u5199\u6807\u9898\u4F1A\u6709\u66F4\u591A\u8D5E\u54E6']"
      },
      value: "{{title}}",
      description: "\u8F93\u5165\u6807\u9898"
    },
    {
      action: "wait",
      duration: [
        800,
        1500
      ]
    },
    {
      action: "type",
      target: {
        selector: ".ProseMirror"
      },
      value: "{{content}}",
      maxChars: 1e3,
      description: "\u8F93\u5165\u6B63\u6587"
    },
    {
      action: "wait",
      duration: [
        600,
        1200
      ]
    },
    {
      action: "type",
      target: {
        selector: ".ProseMirror"
      },
      value: "\n{{tags}}",
      noClick: true,
      tagMode: true,
      description: "\u8F93\u5165\u5DF2\u901A\u8FC7\u6570\u91CF\u6821\u9A8C\u7684\u8BDD\u9898\u6807\u7B7E\uFF08\u6B63\u6587\u4E2D\u7684 hashtag \u5DF2\u79FB\u51FA\uFF09"
    },
    {
      action: "wait",
      duration: [
        400,
        800
      ]
    },
    {
      action: "activateAndWaitForResponse",
      target: {
        shadowHost: "xhs-publish-btn:not([is-publish='false']):not([submit-disabled='true'])",
        selector: "button.bg-red:not(:disabled):not([aria-disabled='true'])"
      },
      timeout: 3e4,
      params: {
        activation: "mouseClickWithFallback",
        urlPattern: "*/web_api/sns/v2/note*",
        successPath: "success",
        successEquals: true,
        requiredPaths: [],
        saveAs: "publishReceipt",
        responseHandler: "publish-receipt"
      },
      description: "\u6FC0\u6D3B\u53D1\u5E03\u6309\u94AE\u5E76\u7B49\u5F85\u53D1\u5E03\u7ED3\u679C"
    }
  ]
};

// packages/dabi/dabi-publish/xiaohongshu/input.ts
var XIAOHONGSHU_MAX_TAGS = 10;
var XIAOHONGSHU_MAX_TITLE_CHARS = 20;
var XIAOHONGSHU_TITLE_TOO_LONG_ERROR = "XIAOHONGSHU_TITLE_TOO_LONG";
var XIAOHONGSHU_TOO_MANY_TAGS_ERROR = "XIAOHONGSHU_TOO_MANY_TAGS";
var CONTENT_HASHTAG_PATTERN = /[#＃](?:(?:[^#＃`~\s\p{P}\p{Co}]|[_-])+\[话题\][#＃]?|(?:[^#＃`~\s\p{P}\p{Co}]|[_-])+)/gu;
var TOPIC_MARKER_SUFFIX = /\[话题\][#＃]?$/u;
var TAG_REMOVAL_MARKER_BASE = "\uE000";
var RELATIVE_URL_FRAGMENT_PATTERN = (() => {
  const boundary = String.raw`(?:^|[^A-Za-z0-9_#＃])`;
  const segment = String.raw`[A-Za-z0-9._~!$&'()*+,;=@%:-]+`;
  const relativePath = String.raw`[A-Za-z0-9._~!$&'()*+,;=@%:/-]*`;
  const path = String.raw`(?:(?:\.{1,2}|~)?/${relativePath}|${segment}(?:/${segment})+|${segment}(?:/${segment})*/)(?:[?][^\s#＃]*)?`;
  return new RegExp(`${boundary}${path}$`, "u");
})();
var URL_FRAGMENT_PATTERN = /(?:^|[^A-Za-z0-9_#＃])(?:[a-z][a-z\d+.-]*:\/\/\S+|\/\/\S+|www\.\S+|(?:mailto|tel|sms|urn|data|blob|javascript):\S+|[a-z]:[\\/]\S*)$/iu;
function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function createTagRemovalMarker(content2) {
  let marker = TAG_REMOVAL_MARKER_BASE;
  while (content2.includes(marker)) marker += "\uE001";
  return marker;
}
function toText(value) {
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean" || typeof value === "bigint") {
    return String(value);
  }
  if (Array.isArray(value)) return value.map(toText).filter(Boolean).join(" ");
  return "";
}
function trimTagBoundaryPunctuation(value) {
  const chars = Array.from(value);
  let start = 0;
  let end = chars.length;
  const isBoundaryPunctuation = (char) => char !== "_" && char !== "-" && /\p{P}/u.test(char);
  while (start < end) {
    const char = chars[start];
    if (!isBoundaryPunctuation(char)) break;
    start++;
  }
  while (end > start) {
    const char = chars[end - 1];
    if (!isBoundaryPunctuation(char)) break;
    end--;
  }
  return chars.slice(start, end).join("");
}
function normalizeTagToken(raw) {
  let token = raw.trim().replace(/^[\r\n]+/u, "");
  if (!token) return "";
  if (token.startsWith("\uFF03")) token = `#${token.slice(1)}`;
  token = token.replace(TOPIC_MARKER_SUFFIX, "");
  const name = trimTagBoundaryPunctuation(token.replace(/^#/u, "").trim());
  if (!name || !/[^\s\p{P}]/u.test(name)) return "";
  return `#${name}`;
}
function tagKey(token) {
  return token.replace(/^[#＃]/u, "").replace(TOPIC_MARKER_SUFFIX, "").trim().normalize("NFKC").toLowerCase();
}
function splitExplicitTags(value) {
  return tokenizeTags(toText(value).replaceAll("\uFF03", "#")).map(normalizeTagToken).filter(Boolean);
}
function isEscapedAt(content2, offset) {
  let slashCount = 0;
  for (let i = offset - 1; i >= 0 && content2[i] === "\\"; i--) slashCount++;
  return slashCount % 2 === 1;
}
function markdownLinkDestinations(content2) {
  const ranges = [];
  let cursor = 0;
  while (cursor < content2.length) {
    const linkStart = content2.indexOf("](", cursor);
    if (linkStart < 0) break;
    let start = linkStart + 2;
    while (/[ \t]/u.test(content2[start] ?? "")) start++;
    let end = start;
    if (content2[start] === "<") {
      end++;
      while (end < content2.length && !/[>\r\n]/u.test(content2[end])) end++;
    } else {
      let nestedParens = 0;
      while (end < content2.length) {
        const char = content2[end];
        if (/\s/u.test(char)) break;
        if (char === ")") {
          if (nestedParens === 0) break;
          nestedParens--;
        } else if (char === "(") {
          nestedParens++;
        }
        end++;
      }
    }
    if (end > start) ranges.push([start, end]);
    cursor = Math.max(linkStart + 2, end);
  }
  return ranges;
}
function markdownFenceRanges(content2) {
  const ranges = [];
  let lineStart = 0;
  while (lineStart < content2.length) {
    const newline = content2.indexOf("\n", lineStart);
    const lineEnd = newline < 0 ? content2.length : newline;
    const line = content2.slice(lineStart, lineEnd).replace(/\r$/u, "");
    const opener = /^(?: {0,3})(`{3,}|~{3,})(.*)$/u.exec(line);
    const fence = opener?.[1];
    const info = opener?.[2] ?? "";
    if (!fence || fence[0] === "`" && info.includes("`")) {
      lineStart = newline < 0 ? content2.length : newline + 1;
      continue;
    }
    const fenceChar = fence[0];
    const minimumLength = fence.length;
    let searchStart = newline < 0 ? content2.length : newline + 1;
    let rangeEnd = content2.length;
    while (searchStart < content2.length) {
      const closingNewline = content2.indexOf("\n", searchStart);
      const closingLineEnd = closingNewline < 0 ? content2.length : closingNewline;
      const closingLine = content2.slice(searchStart, closingLineEnd).replace(/\r$/u, "");
      const closing = /^(?: {0,3})(`+|~+)[ \t]*$/u.exec(closingLine)?.[1];
      if (closing?.[0] === fenceChar && closing.length >= minimumLength) {
        rangeEnd = closingNewline < 0 ? content2.length : closingNewline + 1;
        break;
      }
      searchStart = closingNewline < 0 ? content2.length : closingNewline + 1;
    }
    ranges.push([lineStart, rangeEnd]);
    lineStart = rangeEnd;
  }
  return ranges;
}
function markdownInlineCodeRanges(content2, start, end) {
  const runs = [];
  let cursor = start;
  while (cursor < end) {
    const runStart = content2.indexOf("`", cursor);
    if (runStart < 0 || runStart >= end) break;
    let runEnd = runStart + 1;
    while (runEnd < end && content2[runEnd] === "`") runEnd++;
    runs.push({ start: runStart, end: runEnd, length: runEnd - runStart });
    cursor = runEnd;
  }
  const nextSameLength = new Array(runs.length).fill(-1);
  const nextByLength = /* @__PURE__ */ new Map();
  for (let i = runs.length - 1; i >= 0; i--) {
    const run5 = runs[i];
    nextSameLength[i] = nextByLength.get(run5.length) ?? -1;
    nextByLength.set(run5.length, i);
  }
  const ranges = [];
  for (let i = 0; i < runs.length; ) {
    if (isEscapedAt(content2, runs[i].start)) {
      i++;
      continue;
    }
    const closeIndex = nextSameLength[i];
    if (closeIndex < 0) {
      i++;
      continue;
    }
    ranges.push([runs[i].start, runs[closeIndex].end]);
    i = closeIndex + 1;
  }
  return ranges;
}
function markdownCodeRanges(content2) {
  const fences = markdownFenceRanges(content2);
  const ranges = [...fences];
  let segmentStart = 0;
  for (const [fenceStart, fenceEnd] of fences) {
    for (const range of markdownInlineCodeRanges(content2, segmentStart, fenceStart)) {
      ranges.push(range);
    }
    segmentStart = fenceEnd;
  }
  for (const range of markdownInlineCodeRanges(content2, segmentStart, content2.length)) {
    ranges.push(range);
  }
  return ranges;
}
function mergeTextRanges(ranges) {
  ranges.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const merged = [];
  for (const range of ranges) {
    const previous = merged[merged.length - 1];
    if (!previous || range[0] > previous[1]) {
      merged.push([...range]);
    } else if (range[1] > previous[1]) {
      previous[1] = range[1];
    }
  }
  return merged;
}
function isRelativeUrlFragment(prefix) {
  return RELATIVE_URL_FRAGMENT_PATTERN.test(prefix);
}
function urlFragmentKind(prefix) {
  if (URL_FRAGMENT_PATTERN.test(prefix)) return "absolute";
  return isRelativeUrlFragment(prefix) ? "relative" : null;
}
function isHtmlEntity(content2, offset) {
  if (content2[offset - 1] !== "&") return false;
  return /^(?:\d+|x[\da-f]+);/iu.test(content2.slice(offset + 1));
}
function isContentHashtagAllowed(content2, offset, previousAcceptedEnd, isUrlFragmentAt) {
  if (previousAcceptedEnd === offset) return true;
  if (isEscapedAt(content2, offset) || isHtmlEntity(content2, offset)) {
    return false;
  }
  const previous = content2[offset - 1] ?? "";
  if (previous === "#" || previous === "\uFF03") return previousAcceptedEnd === offset;
  if (/[A-Za-z0-9_]/u.test(previous) && previousAcceptedEnd !== offset) return false;
  if (isUrlFragmentAt(offset)) return false;
  return true;
}
function extractContentTagsOnce(content2) {
  const tags = [];
  const marker = createTagRemovalMarker(content2);
  const escapedMarker = escapeRegExp(marker);
  const protectedRanges = mergeTextRanges([
    ...markdownLinkDestinations(content2),
    ...markdownCodeRanges(content2)
  ]);
  let protectedRangeIndex = 0;
  let tokenScanOffset = 0;
  let tokenStart = 0;
  let absoluteUrlTokenStart = -1;
  const isUrlFragmentAt = (offset) => {
    while (tokenScanOffset < offset) {
      if (/\s/u.test(content2[tokenScanOffset])) {
        tokenStart = tokenScanOffset + 1;
        absoluteUrlTokenStart = -1;
      }
      tokenScanOffset++;
    }
    if (absoluteUrlTokenStart === tokenStart) return true;
    const kind = urlFragmentKind(content2.slice(tokenStart, offset));
    if (kind === "absolute") absoluteUrlTokenStart = tokenStart;
    return kind !== null;
  };
  let previousAcceptedEnd = -1;
  let stripped = content2.replace(CONTENT_HASHTAG_PATTERN, (raw, offset) => {
    while (protectedRangeIndex < protectedRanges.length && protectedRanges[protectedRangeIndex][1] <= offset) protectedRangeIndex++;
    const protectedRange = protectedRanges[protectedRangeIndex];
    if (protectedRange && protectedRange[0] <= offset && offset < protectedRange[1]) return raw;
    if (!isContentHashtagAllowed(content2, offset, previousAcceptedEnd, isUrlFragmentAt)) return raw;
    const tag = normalizeTagToken(raw);
    if (!tag) return raw;
    tags.push(tag);
    previousAcceptedEnd = offset + raw.length;
    return marker;
  });
  if (tags.length === 0) return { content: content2, tags };
  const tagLine = `[ \\t]*(?:${escapedMarker}[ \\t]*)+`;
  const leadingTagLine = new RegExp(
    `^((?:[ \\t]*\\r?\\n)*)${tagLine}(?:\\r?\\n|$)(?:${tagLine}(?:\\r?\\n|$))*`,
    "u"
  );
  const trailingTagLine = new RegExp(
    `(?:\\r?\\n${tagLine})+(?:\\r?\\n(?<suffix>(?:\\r?\\n[ \\t]*)*))?$`,
    "u"
  );
  const leadingCandidate = new RegExp(`^(?:[ \\t]*\\r?\\n)*[ \\t]*${escapedMarker}`, "u").test(stripped);
  if (leadingCandidate) {
    stripped = stripped.replace(leadingTagLine, (_match, prefix) => prefix);
  }
  const lastMarker = stripped.lastIndexOf(marker);
  let trailingCandidate = lastMarker >= 0;
  for (let i = lastMarker + marker.length; trailingCandidate && i < stripped.length; i++) {
    const char = stripped[i];
    if (char !== " " && char !== "	" && char !== "\r" && char !== "\n") trailingCandidate = false;
  }
  if (trailingCandidate) {
    stripped = stripped.replace(trailingTagLine, (_match, suffix) => suffix ?? "");
  }
  const isHorizontalWhitespace = (char) => char === " " || char === "	";
  let cleaned = "";
  let index = 0;
  let precedingTokenHasHash = false;
  const advanceTokenState = (start, end, whole) => {
    for (let i = start; i < end; i++) {
      const char = whole[i];
      if (char === " " || char === "	" || char === "\r" || char === "\n") {
        precedingTokenHasHash = false;
      } else if (char === "#" || char === "\uFF03") {
        precedingTokenHasHash = true;
      }
    }
  };
  while (index < stripped.length) {
    const runStart = index;
    let markerStart = index;
    if (!stripped.startsWith(marker, markerStart)) {
      if (!isHorizontalWhitespace(stripped[index])) {
        cleaned += stripped[index];
        advanceTokenState(index, index + 1, stripped);
        index++;
        continue;
      }
      while (isHorizontalWhitespace(stripped[markerStart] ?? "")) markerStart++;
      if (!stripped.startsWith(marker, markerStart)) {
        cleaned += stripped.slice(index, markerStart);
        advanceTokenState(index, markerStart, stripped);
        index = markerStart;
        continue;
      }
    }
    let lastMarkerEnd = markerStart + marker.length;
    let runEnd = lastMarkerEnd;
    while (true) {
      let nextMarker = runEnd;
      while (isHorizontalWhitespace(stripped[nextMarker] ?? "")) nextMarker++;
      if (!stripped.startsWith(marker, nextMarker)) {
        runEnd = nextMarker;
        break;
      }
      lastMarkerEnd = nextMarker + marker.length;
      runEnd = lastMarkerEnd;
    }
    const before = stripped[runStart - 1] ?? "";
    const after = stripped[runEnd] ?? "";
    const isBoundary = !before || !after || /[\r\n]/u.test(before) || /[\r\n]/u.test(after);
    const isPunctuation = (char) => /\p{P}/u.test(char);
    const leadingWhitespace = stripped.slice(runStart, markerStart);
    const trailingWhitespace = stripped.slice(lastMarkerEnd, runEnd);
    let replacement = "";
    if (!isBoundary && precedingTokenHasHash && (leadingWhitespace || trailingWhitespace)) {
      replacement = " ";
    } else if (!isBoundary && !isPunctuation(before) && !isPunctuation(after)) {
      if (leadingWhitespace || trailingWhitespace) {
        replacement = leadingWhitespace.length >= trailingWhitespace.length ? leadingWhitespace : trailingWhitespace;
      }
    }
    cleaned += replacement;
    advanceTokenState(runStart, runEnd, stripped);
    index = runEnd;
  }
  return { content: cleaned, tags };
}
function extractContentTags(content2) {
  let current = content2;
  const tags = [];
  const seen = /* @__PURE__ */ new Set();
  while (!seen.has(current)) {
    seen.add(current);
    const pass = extractContentTagsOnce(current);
    for (const tag of pass.tags) tags.push(tag);
    if (pass.content === current) return { content: current, tags };
    current = pass.content;
  }
  return { content: current, tags };
}
function mergeTags(explicitTags, contentTags) {
  const seen = /* @__PURE__ */ new Set();
  const merged = [];
  for (const tag of [...explicitTags, ...contentTags]) {
    const key = tagKey(tag);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    merged.push(tag);
  }
  return merged;
}
function normalizeXiaohongshuPublishVariables(variables) {
  const normalized = { ...variables };
  const hasContent = Object.prototype.hasOwnProperty.call(variables, "content");
  const hasTags = Object.prototype.hasOwnProperty.call(variables, "tags");
  const content2 = toText(variables.content);
  const extracted = extractContentTags(content2);
  const explicitTags = splitExplicitTags(variables.tags);
  const mergedTags = mergeTags(explicitTags, extracted.tags);
  if (hasContent || extracted.tags.length > 0) normalized.content = extracted.content;
  if (hasTags || mergedTags.length > 0) normalized.tags = mergedTags.join(" ");
  return normalized;
}
function countNormalizedTags(value) {
  const seen = /* @__PURE__ */ new Set();
  for (const tag of splitExplicitTags(value)) {
    const key = tagKey(tag);
    if (key) seen.add(key);
  }
  return seen.size;
}
function validateXiaohongshuPublishVariables(variables) {
  const titleLength5 = String(variables.title ?? "").length;
  if (titleLength5 > XIAOHONGSHU_MAX_TITLE_CHARS) {
    return {
      errorCode: XIAOHONGSHU_TITLE_TOO_LONG_ERROR,
      message: `\u5C0F\u7EA2\u4E66\u6807\u9898\u4E3A ${titleLength5} \u4E2A UTF-16 code unit\uFF0C\u8D85\u8FC7\u4E0A\u9650 ${XIAOHONGSHU_MAX_TITLE_CHARS}\uFF1B\u8BF7\u91CD\u65B0\u751F\u6210\u6807\u9898\u540E\u518D\u63D0\u4EA4\uFF0C\u5DE5\u5177\u4E0D\u4F1A\u622A\u65AD\u6807\u9898`
    };
  }
  const tagCount = countNormalizedTags(variables.tags);
  if (tagCount > XIAOHONGSHU_MAX_TAGS) {
    return {
      errorCode: XIAOHONGSHU_TOO_MANY_TAGS_ERROR,
      message: `\u5C0F\u7EA2\u4E66\u6709\u6548\u8BDD\u9898\u4E3A ${tagCount} \u4E2A\uFF08\u542B\u6B63\u6587 hashtag\uFF09\uFF0C\u8D85\u8FC7\u4E0A\u9650 ${XIAOHONGSHU_MAX_TAGS}\uFF1B\u8BF7\u91CD\u65B0\u751F\u6210\u4E0D\u8D85\u8FC7 ${XIAOHONGSHU_MAX_TAGS} \u4E2A\u7684\u5B8C\u6574\u8BDD\u9898\u96C6\u5408\u540E\u518D\u63D0\u4EA4\uFF08\u5148\u8FC1\u51FA\u6B63\u6587\u4E2D\u7684\u65E7 hashtag\uFF0C\u6B63\u6587\u6587\u5B57\u548C\u7D20\u6750\u4E0D\u53D8\uFF09\uFF0C\u5DE5\u5177\u4E0D\u4F1A\u9759\u9ED8\u4E22\u5F03\u8BDD\u9898`
    };
  }
  return null;
}

// packages/dabi/dabi-publish/xiaohongshu/receipt.ts
function record2(value) {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
function parsePublishReceipt(response) {
  if (!response || !Number.isFinite(response.status) || response.status <= 0) {
    throw publishError("PUBLISH_RESULT_UNKNOWN", "\u672A\u80FD\u786E\u8BA4\u53D1\u5E03\u7ED3\u679C\uFF0C\u8BF7\u5148\u5230\u7B14\u8BB0\u7BA1\u7406\u6838\u5B9E");
  }
  if (response.status === 461 || response.status === 471) {
    throw publishError("RISK_CAPTCHA", "\u5E73\u53F0\u9700\u8981\u5B89\u5168\u9A8C\u8BC1\uFF0C\u8BF7\u5728\u539F\u9875\u9762\u5B8C\u6210\u9A8C\u8BC1\u5E76\u6838\u5B9E\u53D1\u5E03\u7ED3\u679C");
  }
  const body = response.body;
  if ([401, 403].includes(response.status) || record2(body) && [-100, -101].includes(Number(body.code))) {
    throw publishError("AUTH_REQUIRED", "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u5728\u539F\u9875\u9762\u5904\u7406\u5E76\u6838\u5B9E\u53D1\u5E03\u7ED3\u679C");
  }
  if (response.status < 200 || response.status >= 300) throw publishError("PUBLISH_REJECTED", "\u5E73\u53F0\u62D2\u7EDD\u4E86\u672C\u6B21\u53D1\u5E03");
  if (!record2(body) || body.success === void 0) {
    throw publishError("PUBLISH_RESULT_UNKNOWN", "\u672A\u80FD\u786E\u8BA4\u53D1\u5E03\u7ED3\u679C\uFF0C\u8BF7\u5148\u5230\u7B14\u8BB0\u7BA1\u7406\u6838\u5B9E");
  }
  if (body.success !== true) throw publishError("PUBLISH_REJECTED", "\u5E73\u53F0\u8FD4\u56DE\u7684\u53D1\u5E03\u7ED3\u679C\u672A\u6210\u529F");
  const id = record2(body.data) ? body.data.note_id : void 0;
  return { accepted: true, ...(typeof id === "string" || typeof id === "number") && String(id).trim() ? { noteId: String(id).trim() } : {} };
}

// packages/dabi/dabi-publish/xiaohongshu/publish-guard.ts
var publishGuard = `function(host) {
  function visible(el) {
    if (!(el instanceof Element)) return false;
    var s = getComputedStyle(el), r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.right > 0 && r.bottom > 0
      && r.left < (window.innerWidth || document.documentElement.clientWidth)
      && r.top < (window.innerHeight || document.documentElement.clientHeight)
      && s.display !== 'none' && s.visibility !== 'hidden' && Number(s.opacity || '1') > 0;
  }
  function anyVisible(selector) { return Array.from(document.querySelectorAll(selector)).some(visible); }
  function blocked(errorCode, message) { return { errorCode: errorCode, message: message }; }
  var text = (document.body && document.body.innerText || '').trim();
  // \u53EF\u64CD\u4F5C\u76EE\u6807\u5E26\u7981\u7528\u6001\u8FC7\u6EE4\uFF1B\u7EC4\u4EF6\u5B58\u5728\u65F6\u4E0D\u80FD\u628A\u7B14\u8BB0\u6B63\u6587\u5F53\u6210\u767B\u5F55/\u9A8C\u8BC1\u9875\u9762\u3002
  var publishHostExists = !!document.querySelector('xhs-publish-btn');
  var riskSelector = [
    '[id*="captcha" i]', '[class*="captcha" i]', '[data-testid*="captcha" i]',
    '[id*="geetest" i]', '[class*="geetest" i]',
    'iframe[src*="captcha" i]', 'iframe[src*="verify" i]',
    'iframe[title*="captcha" i]', '[aria-label*="\u9A8C\u8BC1\u7801"]', '[aria-label*="\u4EBA\u673A\u9A8C\u8BC1"]'
  ].join(',');
  if (anyVisible(riskSelector) || (!publishHostExists && /(\u5F53\u524D\u8BBF\u95EE\u73AF\u5883\u5B58\u5728\u5F02\u5E38|\u8BF7\u5B8C\u6210\u4E0B\u65B9\u9A8C\u8BC1|\u5B89\u5168\u9A8C\u8BC1|\u6ED1\u5757\u9A8C\u8BC1|\u4EBA\u673A\u9A8C\u8BC1)/.test(text))) {
    return blocked('RISK_CAPTCHA', '\u8BF7\u5728\u539F\u9875\u9762\u5B8C\u6210\u5B89\u5168\u9A8C\u8BC1\u540E\u6838\u5B9E\u53D1\u5E03\u7ED3\u679C');
  }
  if (anyVisible('.login-container, [class*="login-mask"]') || (!publishHostExists && /\u626B\u7801\u767B\u5F55/.test(text))) {
    return blocked('AUTH_REQUIRED', '\u8BF7\u5148\u5728\u5F53\u524D\u53D1\u5E03\u9875\u9762\u767B\u5F55');
  }
  if (!host) return null;
  function falseish(value) { return /^(false|0|no|off)$/i.test(String(value == null ? '' : value).trim()); }
  var publishAttr = host.getAttribute('is-publish');
  if ((publishAttr !== null && falseish(publishAttr)) || (host.isPublish !== undefined && falseish(host.isPublish))) {
    return blocked('PUBLISH_BUTTON_UNAVAILABLE', '\u5F53\u524D\u63A7\u4EF6\u4E0D\u662F\u53D1\u5E03\u6309\u94AE');
  }
  var disabledAttr = host.getAttribute('submit-disabled');
  if ((disabledAttr !== null && (disabledAttr.trim() === '' || !falseish(disabledAttr)))
    || host.submitDisabled === true || /^(true|1|yes|on)$/i.test(String(host.submitDisabled == null ? '' : host.submitDisabled).trim())) {
    return blocked('PUBLISH_BUTTON_UNAVAILABLE', '\u53D1\u5E03\u6309\u94AE\u6682\u4E0D\u53EF\u7528');
  }
  var modals = document.querySelectorAll('dialog[open], [aria-modal="true"], [role="dialog"][aria-modal="true"]');
  for (var i = 0; i < modals.length; i++) {
    var modal = modals[i];
    if (modal.tagName === 'DIALOG' && modal.getAttribute('aria-modal') !== 'true' && !modal.matches(':modal')) continue;
    if (visible(modal) && /(\u9A8C\u8BC1\u7801|\u5B89\u5168\u9A8C\u8BC1|\u6ED1\u5757\u9A8C\u8BC1|\u4EBA\u673A\u9A8C\u8BC1|\u8BF7\u5B8C\u6210\u9A8C\u8BC1)/.test((modal.innerText || modal.textContent || '').trim())) {
      return blocked('RISK_CAPTCHA', '\u8BF7\u5728\u539F\u9875\u9762\u5B8C\u6210\u5B89\u5168\u9A8C\u8BC1\u540E\u6838\u5B9E\u53D1\u5E03\u7ED3\u679C');
    }
  }
  return null;
}`;

// packages/dabi/dabi-publish/xiaohongshu/index.ts
function prepareVariables(variables) {
  const prepared = normalizeXiaohongshuPublishVariables(variables);
  const error = validateXiaohongshuPublishVariables(prepared);
  if (error) throw publishError(error.errorCode, error.message);
  return prepared;
}
var xiaohongshuAutomations = [xiaohongshu_default, xiaohongshu_video_default].map((script4) => ({
  script: { ...script4, steps: script4.steps.map((step) => step.action === "activateAndWaitForResponse" ? { ...step, target: { ...step.target, activationGuard: publishGuard } } : step) },
  prepareVariables,
  responseHandlers: { "publish-receipt": parsePublishReceipt }
}));

// packages/dabi/dabi-publish/kuaishou/kuaishou.json
var kuaishou_default = {
  id: "kuaishou",
  platform: "kuaishou",
  name: "\u5FEB\u624B \xB7 \u53D1\u5E03\u77ED\u89C6\u9891",
  taskName: "kuaishou_publish_video",
  dedupeWindowMs: 3e5,
  startUrl: "https://cp.kuaishou.com/article/publish/video",
  humanize: {
    mouseSpeed: "normal",
    typingSpeed: "normal",
    mistakeRate: 0.03,
    extraPauseRate: 0.1
  },
  variables: [
    {
      key: "title",
      label: "\u4F5C\u54C1\u6807\u9898\uFF08\u5199\u5165\u63CF\u8FF0\u7B2C\u4E00\u884C\uFF09",
      type: "text",
      placeholder: "\u5438\u5F15\u7C89\u4E1D\u7684\u6807\u9898"
    },
    {
      key: "desc",
      label: "\u4F5C\u54C1\u63CF\u8FF0\uFF08\u6807\u9898\u4E4B\u540E\uFF0C\u542B\u8BDD\u9898\u6700\u591A 500 \u5B57\uFF0C\u8D85\u51FA\u622A\u65AD\uFF09",
      type: "textarea",
      placeholder: "\u4ECB\u7ECD\u4F60\u7684\u4F5C\u54C1\u2026"
    },
    {
      key: "video",
      label: "\u89C6\u9891\uFF08\u4EC5 1 \u4E2A\u6587\u4EF6\uFF09",
      type: "files",
      placeholder: '\u8FD0\u884C Desktop \u7684\u672C\u673A\u5355\u4E2A\u89C6\u9891\u7EDD\u5BF9\u8DEF\u5F84\u6570\u7EC4\uFF0C\u5982 ["/path/video.mp4"]\uFF1B\u4E0D\u8981\u4F20\u76F8\u5BF9\u8DEF\u5F84\u3001\u6587\u4EF6 ID \u6216 URL',
      accept: "video/*"
    },
    {
      key: "tags",
      label: "\u8BDD\u9898\u6807\u7B7E\uFF08\u751F\u6210\u65F6\u6700\u591A 4 \u4E2A\uFF1B\u8D85\u9650\u9700\u91CD\u65B0\u751F\u6210\u8BDD\u9898\uFF09",
      type: "text",
      placeholder: "#\u8BDD\u98981 #\u8BDD\u98982"
    }
  ],
  steps: [
    {
      action: "waitForElement",
      target: { selector: ".upload-area, [class*='upload']", text: "\u4E0A\u4F20\u89C6\u9891" },
      timeout: 12e3,
      description: "\u7B49\u5F85\u4E0A\u4F20\u533A\u57DF"
    },
    {
      action: "upload",
      inputSelector: "input[type=file]",
      value: "{{video}}",
      description: "\u4E0A\u4F20\u89C6\u9891\u6587\u4EF6"
    },
    {
      action: "wait",
      duration: [5e3, 5e3],
      description: "\u7B49\u5F85\u4E0A\u4F20\u5F00\u59CB\uFF08\u8FD1\u4F3C graceMs 5000\uFF09"
    },
    {
      action: "waitForElement",
      target: {
        selector: "textarea[placeholder*='\u4F5C\u54C1\u63CF\u8FF0'], input[placeholder*='\u4F5C\u54C1\u63CF\u8FF0'], div[contenteditable='true']"
      },
      timeout: 12e4,
      description: "\u7B49\u5F85\u89C6\u9891\u4E0A\u4F20\u5B8C\u6210\uFF08\u8F6E\u8BE2\u63CF\u8FF0\u7F16\u8F91\u533A\u51FA\u73B0\uFF09"
    },
    {
      action: "click",
      target: {
        selector: "textarea[placeholder*='\u4F5C\u54C1\u63CF\u8FF0'], input[placeholder*='\u4F5C\u54C1\u63CF\u8FF0'], div[contenteditable='true']"
      },
      description: "\u70B9\u51FB\u4F5C\u54C1\u63CF\u8FF0"
    },
    {
      action: "type",
      target: {
        selector: "textarea[placeholder*='\u4F5C\u54C1\u63CF\u8FF0'], input[placeholder*='\u4F5C\u54C1\u63CF\u8FF0'], div[contenteditable='true']"
      },
      value: "{{title}}\n{{desc}}",
      maxChars: 500,
      description: "\u8F93\u5165\u6807\u9898\u4E0E\u63CF\u8FF0\uFF08\u6807\u9898\u4E3A\u7B2C\u4E00\u884C\uFF09"
    },
    {
      action: "wait",
      duration: [800, 1500]
    },
    {
      action: "type",
      target: {
        selector: "textarea[placeholder*='\u4F5C\u54C1\u63CF\u8FF0'], input[placeholder*='\u4F5C\u54C1\u63CF\u8FF0'], div[contenteditable='true']"
      },
      value: " {{tags}}",
      noClick: true,
      tagMode: true,
      description: "\u8F93\u5165\u8BDD\u9898\u6807\u7B7E"
    },
    {
      action: "wait",
      duration: [400, 800]
    },
    {
      action: "waitForElement",
      target: { selector: "button", text: "\u53D1\u5E03" },
      timeout: 15e3,
      description: "\u7B49\u5F85\u53D1\u5E03\u6309\u94AE\u51FA\u73B0"
    },
    {
      action: "scroll",
      target: { selector: "button", text: "\u53D1\u5E03" },
      description: "\u6EDA\u52A8\u5230\u53D1\u5E03\u6309\u94AE\uFF08\u66FF\u4EE3 scrollAllToBottom\uFF09"
    },
    {
      action: "activateAndWaitForNavigation",
      target: { selector: "button", text: "\u53D1\u5E03" },
      timeout: 3e4,
      description: "\u53D1\u5E03\u5E76\u7B49\u5F85\u9875\u9762\u786E\u8BA4"
    }
  ]
};

// packages/dabi/dabi-publish/kuaishou/kuaishou-image.json
var kuaishou_image_default = {
  id: "kuaishou-image",
  platform: "kuaishou",
  name: "\u5FEB\u624B \xB7 \u53D1\u5E03\u56FE\u6587",
  taskName: "kuaishou_publish_image",
  dedupeWindowMs: 3e5,
  startUrl: "https://cp.kuaishou.com/article/publish/video?tabType=2",
  humanize: {
    mouseSpeed: "normal",
    typingSpeed: "normal",
    mistakeRate: 0.03,
    extraPauseRate: 0.1
  },
  variables: [
    {
      key: "title",
      label: "\u56FE\u6587\u6807\u9898\uFF08\u5199\u5165\u63CF\u8FF0\u7B2C\u4E00\u884C\uFF09",
      type: "text"
    },
    {
      key: "desc",
      label: "\u4F5C\u54C1\u63CF\u8FF0\uFF08\u6807\u9898\u3001\u6B63\u6587\u548C\u8BDD\u9898\u5408\u8BA1\u6700\u591A 500 \u5B57\uFF09",
      type: "textarea"
    },
    {
      key: "images",
      label: "\u56FE\u7247\uFF081\u201331 \u5F20\uFF0C\u6BCF\u5F20\u5C0F\u4E8E 15MB\uFF0CJPG/JPEG/PNG/WEBP\uFF09",
      type: "files",
      accept: ".jpg,.jpeg,.png,.webp",
      placeholder: '\u8FD0\u884C Desktop \u7684\u672C\u673A\u56FE\u7247\u7EDD\u5BF9\u8DEF\u5F84\u6570\u7EC4\uFF0C\u5982 ["/path/1.png", "/path/2.png"]\uFF1B\u4E0D\u8981\u4F20\u76F8\u5BF9\u8DEF\u5F84\u3001\u6587\u4EF6 ID \u6216 URL'
    },
    {
      key: "tags",
      label: "\u8BDD\u9898\u6807\u7B7E\uFF08\u6700\u591A 4 \u4E2A\uFF09",
      type: "text",
      placeholder: "#\u8BDD\u98981 #\u8BDD\u98982"
    }
  ],
  steps: [
    {
      action: "execute",
      description: "\u6821\u9A8C\u56FE\u6587\u6587\u6848\u548C\u8BDD\u9898\u957F\u5EA6",
      params: {
        fn: "(ctx) => { const caption = String(ctx.title ?? '') + '\\n' + String(ctx.desc ?? '') + '\\n'; const tags = String(ctx.tags ?? '').match(/#[^#\\s,\uFF0C;\uFF1B\u3001]+|[^#\\s,\uFF0C;\uFF1B\u3001]+/gu) ?? []; if (!caption.trim()) throw new Error('\u8BF7\u63D0\u4F9B\u56FE\u6587\u6807\u9898\u6216\u6B63\u6587'); if (tags.length > 4) throw new Error('\u5FEB\u624B\u8BDD\u9898\u6700\u591A 4 \u4E2A\uFF0C\u8BF7\u91CD\u65B0\u751F\u6210\u8BDD\u9898'); if (tags.some(tag => !tag.startsWith('#'))) throw new Error('\u8BF7\u4F7F\u7528 #\u8BDD\u9898 \u683C\u5F0F'); if (caption.length + tags.reduce((n, tag) => n + tag.length + 1, 0) > 500) throw new Error('\u5FEB\u624B\u6807\u9898\u3001\u6B63\u6587\u548C\u8BDD\u9898\u5408\u8BA1\u4E0D\u80FD\u8D85\u8FC7 500 \u5B57\uFF0C\u8BF7\u7F29\u77ED\u6587\u6848'); }"
      }
    },
    {
      action: "assertPageState",
      description: "\u7B49\u5F85\u5FEB\u624B\u56FE\u6587\u4E0A\u4F20\u9875\u5C31\u7EEA",
      timeout: 15e3,
      params: {
        passWhen: [
          {
            type: "visible",
            selector: "button[class*='_upload-btn_']",
            value: "\u4E0A\u4F20\u56FE\u7247"
          }
        ],
        failWhen: [
          {
            type: "visible",
            selector: "a.login",
            errorCode: "AUTH_REQUIRED",
            errorMessage: "\u5FEB\u624B\u5C1A\u672A\u767B\u5F55\uFF0C\u8BF7\u5728\u8FBE\u6BD4\u5185\u767B\u5F55\u5FEB\u624B\u540E\u91CD\u8BD5"
          },
          {
            type: "text",
            value: "\u626B\u7801\u767B\u5F55",
            errorCode: "AUTH_REQUIRED",
            errorMessage: "\u5FEB\u624B\u767B\u5F55\u5DF2\u5931\u6548\uFF0C\u8BF7\u5728\u5F53\u524D\u9875\u9762\u5B8C\u6210\u767B\u5F55\u540E\u91CD\u8BD5"
          }
        ],
        errorCode: "PUBLISH_BUTTON_UNAVAILABLE",
        errorMessage: "\u672A\u8FDB\u5165\u5FEB\u624B\u56FE\u6587\u4E0A\u4F20\u9875\uFF0C\u8BF7\u68C0\u67E5\u5F53\u524D\u9875\u9762\u6216\u5904\u7406\u5DF2\u6709\u8349\u7A3F\u540E\u91CD\u8BD5"
      }
    },
    {
      action: "upload",
      target: {
        selector: "button[class*='_upload-btn_']",
        text: "\u4E0A\u4F20\u56FE\u7247"
      },
      value: "{{images}}",
      description: "\u4E0A\u4F20\u56FE\u7247\u5E76\u6838\u5BF9\u6574\u6279\u5B8C\u6210\u72B6\u6001",
      params: {
        verify: {
          uploadedSelector: "[class*='_upload-main_'] [class*='_upload-item_'] > img[src]:not([src='']):not([src^='blob:'])",
          includeHiddenUploaded: true,
          pendingSelectors: [
            "[class*='_upload-loading_']",
            "[class*='_preview-loading_']",
            "[class*='_mask-progress_']"
          ],
          failureSelectors: [
            ".ant-message-notice-content",
            ".ant-notification-notice",
            "[role='alert']"
          ],
          failureTexts: [
            "\u4E0A\u4F20\u5931\u8D25",
            "\u8BF7\u91CD\u65B0\u4E0A\u4F20",
            "\u65E0\u6548\u6587\u4EF6\u7C7B\u578B",
            "\u7F51\u7EDC\u9519\u8BEF",
            "\u6700\u591A\u652F\u6301\u6DFB\u52A031\u5F20\u56FE\u7247"
          ],
          allowedExtensions: [
            ".jpg",
            ".jpeg",
            ".png",
            ".webp"
          ],
          maxFiles: 31,
          stabilityMs: 3e3,
          timeout: 12e4,
          pollInterval: 500
        }
      }
    },
    {
      action: "waitForElement",
      target: {
        selector: "#work-description-edit[contenteditable='true']"
      },
      timeout: 15e3,
      description: "\u7B49\u5F85\u56FE\u6587\u63CF\u8FF0\u7F16\u8F91\u533A"
    },
    {
      action: "type",
      target: {
        selector: "#work-description-edit[contenteditable='true']"
      },
      value: "{{title}}\n{{desc}}\n",
      description: "\u586B\u5199\u6807\u9898\u4E0E\u6B63\u6587"
    },
    {
      action: "type",
      target: {
        selector: "#work-description-edit[contenteditable='true']"
      },
      value: "{{tags}}",
      noClick: true,
      tagMode: true,
      maxTags: 4,
      description: "\u586B\u5199\u8BDD\u9898\u6807\u7B7E"
    },
    {
      action: "click",
      target: {
        selector: "[class*='_idle_']:has([class*='_idle-text_']) > div[class*='_button_']",
        text: "\u6DFB\u52A0\u97F3\u4E50"
      },
      description: "\u6253\u5F00\u97F3\u4E50\u9009\u62E9\u5217\u8868"
    },
    {
      action: "assertPageState",
      timeout: 15e3,
      description: "\u7B49\u5F85\u7B2C\u4E00\u9996\u63A8\u8350\u97F3\u4E50\u52A0\u8F7D",
      params: {
        passWhen: [
          {
            type: "visible",
            selector: ".ant-drawer-open [class*='_drawer_']:has(input[placeholder='\u641C\u7D22\u97F3\u4E50']) [class*='_item_']:first-child [class*='_info-title_']"
          }
        ],
        failWhen: [],
        errorCode: "MUSIC_LIST_UNAVAILABLE",
        errorMessage: "\u5FEB\u624B\u97F3\u4E50\u5217\u8868\u672A\u52A0\u8F7D\u51FA\u7B2C\u4E00\u9996\u97F3\u4E50\uFF0C\u5C1A\u672A\u63D0\u4EA4\u53D1\u5E03\uFF0C\u8BF7\u68C0\u67E5\u97F3\u4E50\u5217\u8868\u540E\u91CD\u8BD5"
      }
    },
    {
      action: "click",
      target: {
        selector: ".ant-drawer-open [class*='_drawer_']:has(input[placeholder='\u641C\u7D22\u97F3\u4E50']) [class*='_item_']:first-child [class*='_item-section_'] > span[class*='_button_'] > div[class*='_button_']",
        text: "\u6DFB\u52A0"
      },
      hoverTarget: {
        selector: ".ant-drawer-open [class*='_drawer_']:has(input[placeholder='\u641C\u7D22\u97F3\u4E50']) [class*='_item_']:first-child"
      },
      description: "\u6DFB\u52A0\u5F53\u524D\u5217\u8868\u7B2C\u4E00\u9996\u97F3\u4E50"
    },
    {
      action: "assertPageState",
      timeout: 15e3,
      description: "\u786E\u8BA4\u97F3\u4E50\u5DF2\u6DFB\u52A0\u5E76\u5173\u95ED\u9009\u62E9\u5217\u8868",
      params: {
        passWhen: [
          {
            type: "exist",
            selector: "body:not(:has(.ant-drawer-open input[placeholder='\u641C\u7D22\u97F3\u4E50'])) [class*='_preview_']:has([class*='_preview-info-title_']) [class*='_preview-btns_'] > div[class*='_button_']"
          }
        ],
        failWhen: [],
        errorCode: "MUSIC_SELECTION_FAILED",
        errorMessage: "\u672A\u786E\u8BA4\u5FEB\u624B\u97F3\u4E50\u6DFB\u52A0\u6210\u529F\uFF0C\u5C1A\u672A\u63D0\u4EA4\u53D1\u5E03\uFF0C\u8BF7\u68C0\u67E5\u5F53\u524D\u9875\u9762"
      }
    },
    {
      action: "execute",
      description: "\u68C0\u67E5\u5E73\u53F0\u662F\u5426\u8981\u6C42\u586B\u5199\u4F5C\u8005\u58F0\u660E",
      params: {
        fn: `() => { const required = Array.from(document.querySelectorAll('[class*=\\"select-selection-placeholder\\"]')).some(el => el.textContent.trim() === '\u8BF7\u9009\u62E9\u4F5C\u8005\u58F0\u660E' && el.getClientRects().length > 0); if (required) throw new Error('\u5FEB\u624B\u8981\u6C42\u9009\u62E9\u4F5C\u8005\u58F0\u660E\uFF0C\u8BF7\u5148\u5728\u5F53\u524D\u9875\u9762\u6309\u4F5C\u54C1\u5B9E\u9645\u60C5\u51B5\u586B\u5199\uFF0C\u5C1A\u672A\u63D0\u4EA4\u53D1\u5E03'); }`
      }
    },
    {
      action: "activateAndWaitForNavigation",
      target: {
        selector: "[class*='_section-form-btns_'] > div[class*='_button_'][class*='_button-primary_']",
        text: "\u53D1\u5E03"
      },
      timeout: 3e4,
      description: "\u53D1\u5E03\u56FE\u6587\u5E76\u7B49\u5F85\u4F5C\u54C1\u7BA1\u7406\u9875\u786E\u8BA4",
      params: {
        activation: "mouseClickWithFallback",
        successUrl: "https://cp.kuaishou.com/article/manage/video",
        customTarget: {
          disabledSelector: "[class*='_disabled_']"
        }
      }
    }
  ]
};

// packages/dabi/dabi-publish/kuaishou/index.ts
var kuaishouAutomations = [
  {
    script: kuaishou_default,
    prepareVariables: (variables) => prepareShortVideo(variables, "\u5FEB\u624B", 4, "KUAISHOU_TOO_MANY_TAGS"),
    validateVariables: requireSingleVideo
  },
  { script: kuaishou_image_default }
];

// packages/dabi/dabi-publish/wechat-channels/input.ts
var descriptionLength = (value) => value.replace(/[^\x00-\xff]/g, "aa").length;
function prepareVariables2(variables) {
  requireSingleVideo(variables);
  for (const key of ["content", "shortTitle", "tags"]) {
    if (variables[key] !== void 0 && typeof variables[key] !== "string") {
      throw publishError("INVALID_INPUT", "\u63CF\u8FF0\u3001\u77ED\u6807\u9898\u548C\u8BDD\u9898\u5FC5\u987B\u662F\u6587\u5B57");
    }
  }
  const shortTitle = String(variables.shortTitle ?? "").replace(/\u200b/g, "").trim();
  if (shortTitle && (shortTitle.length < 6 || shortTitle.length > 16)) {
    throw publishError("WECHAT_CHANNELS_INVALID_TITLE", "\u89C6\u9891\u53F7\u77ED\u6807\u9898\u987B\u4E3A 6\u201316 \u4E2A\u5B57\u7B26\uFF0C\u4E5F\u53EF\u4EE5\u7559\u7A7A\uFF1B\u8BF7\u4FEE\u6539\u540E\u518D\u63D0\u4EA4");
  }
  if (shortTitle && !/^[\u2103\u4E00-\u9FA5A-Za-z0-9《》"“”:：+?？%\s]+$/.test(shortTitle)) {
    throw publishError("WECHAT_CHANNELS_INVALID_TITLE", "\u77ED\u6807\u9898\u542B\u4E0D\u652F\u6301\u7684\u5B57\u7B26\uFF1B\u53EF\u4F7F\u7528\u6C49\u5B57\u3001\u82F1\u6587\u3001\u6570\u5B57\u3001\u7A7A\u683C\u53CA\u4E66\u540D\u53F7\u3001\u5F15\u53F7\u3001\u5192\u53F7\u3001\u52A0\u53F7\u3001\u95EE\u53F7\u3001\u767E\u5206\u53F7\u3001\u6444\u6C0F\u5EA6");
  }
  const content2 = String(variables.content ?? "").replace(/\r\n?/g, "\n").trim();
  const tags = [...new Set(tokenizeTags(String(variables.tags ?? "")).map((tag) => tag.trim().replace(/^#/, "")).filter(Boolean))].map((tag) => `#${tag}`).join(" ");
  const description = content2 + (tags ? `
${tags} ` : "");
  if (descriptionLength(description) > 2e3) {
    throw publishError("WECHAT_CHANNELS_DESCRIPTION_TOO_LONG", "\u89C6\u9891\u53F7\u63CF\u8FF0\u548C\u8BDD\u9898\u5408\u8BA1\u8D85\u8FC7\u5B57\u6570\u9650\u5236\uFF1B\u6700\u591A\u7EA6 1000 \u4E2A\u6C49\u5B57\u6216 2000 \u4E2A\u82F1\u6587\u5B57\u7B26\uFF0C\u8BF7\u7CBE\u7B80\u540E\u518D\u63D0\u4EA4");
  }
  return { ...variables, content: content2, shortTitle, tags };
}

// packages/dabi/dabi-publish/wechat-channels/receipt.ts
var record3 = (v) => !!v && typeof v === "object" && !Array.isArray(v);
function parsePublishReceipt2(receipt) {
  const { status, body } = receipt;
  if (status === 401 || status === 403) throw publishError("AUTH_REQUIRED", "\u8BF7\u5728\u539F\u9875\u9762\u5904\u7406\u767B\u5F55\u6216\u6743\u9650\u95EE\u9898\uFF0C\u5E76\u6838\u5B9E\u53D1\u8868\u7ED3\u679C");
  if (!Number.isFinite(status) || status <= 0 || status >= 500) {
    throw publishError("PUBLISH_RESULT_UNKNOWN", "\u672A\u80FD\u786E\u8BA4\u53D1\u8868\u7ED3\u679C\uFF0C\u8BF7\u5148\u5230\u89C6\u9891\u53F7\u5185\u5BB9\u7BA1\u7406\u6838\u5B9E\uFF0C\u4E0D\u8981\u91CD\u590D\u53D1\u8868");
  }
  if (status < 200 || status >= 300) throw publishError("PUBLISH_REJECTED", "\u89C6\u9891\u53F7\u672A\u63A5\u53D7\u672C\u6B21\u53D1\u8868\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762\u63D0\u793A");
  if (!record3(body)) throw publishError("PUBLISH_RESULT_UNKNOWN", "\u672A\u80FD\u786E\u8BA4\u53D1\u8868\u7ED3\u679C\uFF0C\u8BF7\u5148\u5230\u89C6\u9891\u53F7\u5185\u5BB9\u7BA1\u7406\u6838\u5B9E");
  const data = record3(body.data) ? body.data : void 0;
  const base = record3(data?.baseResp) ? data.baseResp : void 0;
  if (base?.errcode === -11233) {
    throw publishError("PUBLISH_RESULT_UNKNOWN", "\u672C\u6B21\u53D1\u8868\u9700\u8981\u7BA1\u7406\u5458\u786E\u8BA4\uFF0C\u8BF7\u5728\u539F\u9875\u9762\u5904\u7406\u5E76\u6838\u5B9E\u7ED3\u679C\uFF0C\u4E0D\u8981\u91CD\u65B0\u53D1\u8868");
  }
  if (typeof body.errCode === "number" && body.errCode !== 0 || typeof base?.errcode === "number" && base.errcode !== 0 || body.error) {
    throw publishError("PUBLISH_REJECTED", "\u89C6\u9891\u53F7\u672A\u63A5\u53D7\u672C\u6B21\u53D1\u8868\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762\u63D0\u793A");
  }
  if (body.errCode !== 0 || base?.errcode !== 0) {
    throw publishError("PUBLISH_RESULT_UNKNOWN", "\u672A\u80FD\u786E\u8BA4\u53D1\u8868\u7ED3\u679C\uFF0C\u8BF7\u5148\u5230\u89C6\u9891\u53F7\u5185\u5BB9\u7BA1\u7406\u6838\u5B9E");
  }
  return { accepted: true };
}

// packages/dabi/dabi-publish/wechat-channels/page.ts
var editorHost = 'wujie-app[data-wujie-id="content"]';
var titleSelector = 'input[placeholder="\u586B\u5199\u77ED\u6807\u9898\u6709\u673A\u4F1A\u83B7\u5F97\u66F4\u591A\u6D41\u91CF"]';
var publishSelector = ".form-btns button.weui-desktop-btn_primary:not(.weui-desktop-btn_disabled):not([disabled])";
var publishGuard2 = `function(host) {
  function blocked(message) { return { errorCode: 'PUBLISH_BUTTON_UNAVAILABLE', message: message }; }
  function visible(el) {
    var s = getComputedStyle(el), r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && s.display !== 'none'
      && s.visibility !== 'hidden' && Number(s.opacity || '1') > 0;
  }
  if (location.pathname === '/login.html' || location.pathname.startsWith('/platform/login')) {
    return { errorCode: 'AUTH_REQUIRED', message: '\u8BF7\u5148\u5728\u89C6\u9891\u53F7\u52A9\u624B\u767B\u5F55' };
  }
  var root = host && host.shadowRoot;
  if (!root || location.pathname !== '/platform/post/create') return blocked('\u89C6\u9891\u53F7\u53D1\u8868\u9875\u5C1A\u672A\u5C31\u7EEA');
  var dialogs = '.weui-desktop-dialog__wrp, .weui-desktop-dialog, .ant-modal-wrap, [role="dialog"]';
  if ([root, document].some(function(scope) { return Array.from(scope.querySelectorAll(dialogs)).some(visible); })) {
    return blocked('\u8BF7\u5148\u5728\u539F\u9875\u9762\u5904\u7406\u9A8C\u8BC1\u6216\u786E\u8BA4\u63D0\u793A\uFF0C\u518D\u6838\u5B9E\u53D1\u8868\u7ED3\u679C');
  }
  if (Array.from(root.querySelectorAll('.error-title, .length-error, .error-link')).some(visible)) {
    return blocked('\u8BF7\u68C0\u67E5\u63CF\u8FF0\u3001\u77ED\u6807\u9898\u6216\u94FE\u63A5\u7684\u586B\u5199\u63D0\u793A');
  }
  var immediate = root.querySelector('input[type="radio"][value="0"]');
  if (!immediate || !immediate.checked) return blocked('\u5F53\u524D\u672A\u9009\u62E9\u7ACB\u5373\u53D1\u8868\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  var buttons = root.querySelectorAll('${publishSelector}');
  if (buttons.length !== 1 || buttons[0].textContent.trim() !== '\u53D1\u8868'
      || buttons[0].querySelector('[class*="loading"]')) return blocked('\u89C6\u9891\u5C1A\u672A\u5904\u7406\u5B8C\u6210\uFF0C\u6216\u53D1\u8868\u6309\u94AE\u6682\u4E0D\u53EF\u7528');
  return null;
}`;
var assertEmptyEditor = `function() {
  var root = document.querySelector('${editorHost}')?.shadowRoot;
  var editor = root?.querySelector('.input-editor');
  var title = root?.querySelector('${titleSelector}');
  if (!editor || !title || editor.innerText.trim() || title.value.trim()) {
    throw new Error('\u53D1\u8868\u9875\u4E0D\u662F\u7A7A\u767D\u7F16\u8F91\u9875\uFF0C\u8BF7\u5148\u68C0\u67E5\u539F\u9875\u9762\u4E2D\u7684\u8349\u7A3F');
  }
}`;

// packages/dabi/dabi-publish/wechat-channels/index.ts
var homeTarget = { shadowHost: 'wujie-app[data-wujie-id="postCard"]', selector: ".post-list-header .post button.weui-desktop-btn_primary" };
var fileTarget = { shadowHost: editorHost, selector: '.ant-upload-btn:has(input[type="file"][accept*="video/"])' };
var wechatChannelsAutomation = {
  prepareVariables: prepareVariables2,
  validateVariables: requireSingleVideo,
  responseHandlers: { "publish-receipt": parsePublishReceipt2 },
  script: {
    id: "wechat-channels-video",
    platform: "wechat-channels",
    name: "\u5FAE\u4FE1\u89C6\u9891\u53F7 \xB7 \u53D1\u8868\u89C6\u9891",
    taskName: "wechat_channels_publish_video",
    dedupeWindowMs: 3e5,
    startUrl: "https://channels.weixin.qq.com/platform",
    humanize: { typingSpeed: "normal", mouseSpeed: "normal", mistakeRate: 0, extraPauseRate: 0 },
    variables: [
      { key: "video", type: "files", label: "\u4E00\u4E2A MP4 \u89C6\u9891\uFF088 \u5C0F\u65F6\u4EE5\u5185\u300120GB \u4EE5\u5185\uFF0C\u63A8\u8350 H.264 \u7F16\u7801\uFF09", accept: ".mp4", placeholder: '\u672C\u673A\u771F\u5B9E\u7EDD\u5BF9\u8DEF\u5F84\u6570\u7EC4\uFF0C\u4F8B\u5982 ["/path/video.mp4"]' },
      { key: "content", type: "textarea", label: "\u63CF\u8FF0\uFF08\u542B\u8BDD\u9898\u6700\u591A\u7EA6 1000 \u4E2A\u6C49\u5B57\u6216 2000 \u4E2A\u82F1\u6587\u5B57\u7B26\uFF0C\u8D85\u9650\u9700\u4FEE\u6539\uFF09" },
      { key: "shortTitle", type: "text", label: "\u53EF\u9009\u77ED\u6807\u9898\uFF086\u201316 \u4E2A\u5B57\u7B26\uFF1B\u4E0D\u81EA\u52A8\u8865\u5B57\u6216\u622A\u65AD\uFF09" },
      { key: "tags", type: "text", label: "\u53EF\u9009\u8BDD\u9898\uFF08#\u8BDD\u98981 #\u8BDD\u98982\uFF0C\u8BA1\u5165\u63CF\u8FF0\u5B57\u6570\uFF09" }
    ],
    steps: [
      { action: "assertPageState", timeout: 3e4, description: "\u7B49\u5F85\u89C6\u9891\u53F7\u52A9\u624B\u767B\u5F55", params: {
        passWhen: [{ type: "exist", selector: 'wujie-app[data-wujie-id="postCard"]' }],
        failWhen: [
          { type: "url", value: "https://channels.weixin.qq.com/login.html", errorCode: "AUTH_REQUIRED", errorMessage: "\u8BF7\u5148\u5728\u89C6\u9891\u53F7\u52A9\u624B\u767B\u5F55" },
          { type: "url", value: "https://channels.weixin.qq.com/platform/login", errorCode: "AUTH_REQUIRED", errorMessage: "\u8BF7\u5148\u5728\u89C6\u9891\u53F7\u52A9\u624B\u767B\u5F55" }
        ],
        errorCode: "PUBLISH_BUTTON_UNAVAILABLE",
        errorMessage: "\u89C6\u9891\u53F7\u52A9\u624B\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762"
      } },
      { action: "waitForElement", target: homeTarget, timeout: 3e4, description: "\u7B49\u5F85\u53D1\u8868\u89C6\u9891\u5165\u53E3" },
      { action: "click", target: homeTarget, description: "\u8FDB\u5165\u89C6\u9891\u53D1\u8868\u9875" },
      { action: "waitForElement", target: fileTarget, timeout: 3e4, description: "\u7B49\u5F85\u89C6\u9891\u4E0A\u4F20\u533A\u57DF" },
      { action: "execute", params: { fn: assertEmptyEditor }, description: "\u68C0\u67E5\u7A7A\u767D\u53D1\u8868\u9875" },
      { action: "upload", target: fileTarget, value: "{{video}}", description: "\u4E0A\u4F20\u89C6\u9891\u5E76\u7B49\u5F85\u89C6\u9891\u4E0E\u5C01\u9762\u5904\u7406\u5B8C\u6210", params: { verify: {
        mediaType: "video",
        shadowHost: editorHost,
        uploadedSelector: publishSelector,
        pendingSelectors: [".form-btns button.weui-desktop-btn_primary.weui-desktop-btn_disabled"],
        failureSelectors: [".common-toptip", ".weui-desktop-dialog__bd"],
        failureTexts: ["\u4E0A\u4F20\u5931\u8D25", "\u5904\u7406\u5931\u8D25", "\u683C\u5F0F\u4E0D\u652F\u6301", "\u6587\u4EF6\u8FC7\u5927", "\u8D85\u8FC7\u5927\u5C0F\u9650\u5236", "\u8BF7\u91CD\u65B0\u4E0A\u4F20"],
        allowedExtensions: [".mp4"],
        maxFiles: 1,
        stabilityMs: 3e3,
        timeout: 6e5,
        pollInterval: 500
      } } },
      { action: "type", when: "shortTitle", target: { shadowHost: editorHost, selector: titleSelector }, value: "{{shortTitle}}", description: "\u586B\u5199\u77ED\u6807\u9898" },
      { action: "type", target: { shadowHost: editorHost, selector: ".input-editor[contenteditable]" }, value: "{{content}}", description: "\u586B\u5199\u89C6\u9891\u63CF\u8FF0" },
      { action: "type", when: "tags", target: { shadowHost: editorHost, selector: ".input-editor[contenteditable]" }, value: "\n{{tags}}", noClick: true, tagMode: true, description: "\u586B\u5199\u8BDD\u9898" },
      {
        action: "activateAndWaitForResponse",
        target: { shadowHost: editorHost, selector: publishSelector, activationGuard: publishGuard2 },
        timeout: 45e3,
        description: "\u53D1\u8868\u89C6\u9891\u5E76\u6838\u5B9E\u5E73\u53F0\u53D7\u7406\u7ED3\u679C",
        params: {
          activation: "mouseClickWithFallback",
          urlPattern: "https://channels.weixin.qq.com/micro/content/cgi-bin/mmfinderassistant-bin/post/post_create*",
          successPath: "errCode",
          successEquals: 0,
          requiredPaths: ["data.baseResp.errcode"],
          saveAs: "publishReceipt",
          responseHandler: "publish-receipt"
        }
      }
    ]
  }
};

// packages/dabi/dabi-publish/alipay/input.ts
var statements = {
  none: ["NO_STATEMENT", "\u5185\u5BB9\u65E0\u9700\u6807\u6CE8"],
  opinion: ["S_AT2", "\u4E2A\u4EBA\u89C2\u70B9\uFF0C\u4EC5\u4F9B\u53C2\u8003"],
  ai: ["A_AG3", "\u5185\u5BB9\u7531AI\u751F\u6210"],
  fiction: ["S_AT1", "\u5185\u5BB9\u865A\u6784\u6F14\u7ECE\uFF0C\u4EC5\u4F9B\u5A31\u4E50"],
  marketing: ["S_AT4", "\u5185\u5BB9\u542B\u8425\u9500\u4FE1\u606F"]
};
function titleLength(value) {
  return Array.from(value).reduce((n, char) => n + (char.codePointAt(0) <= 126 ? 0.5 : 1), 0);
}
function text(value, field, required = false) {
  if (value == null && !required) return "";
  if (typeof value !== "string" || required && !value.trim()) {
    throw publishError("ALIPAY_INVALID_INPUT", `\u8BF7\u63D0\u4F9B${field}${required ? "\uFF0C\u4E0D\u80FD\u4E3A\u7A7A" : "\u6587\u672C"}`);
  }
  return value;
}
function prepareVariables3(kind, variables) {
  const title4 = text(variables.title, "\u6807\u9898", true);
  const limit = kind === "article" ? 64 : 30;
  if (titleLength(title4) > limit || /[\r\n^<>]/u.test(title4) || kind === "article" && /['"&]/u.test(title4)) {
    throw publishError("ALIPAY_INVALID_INPUT", `\u652F\u4ED8\u5B9D\u6807\u9898\u6700\u591A ${limit} \u5B57\uFF08ASCII \u8BA1\u534A\u5B57\uFF09\uFF0C\u4E0D\u80FD\u5305\u542B\u6362\u884C\u6216\u9875\u9762\u7981\u6B62\u7684\u7279\u6B8A\u5B57\u7B26\uFF1B\u8BF7\u4FEE\u6539\u5B8C\u6574\u6807\u9898\uFF0C\u5DE5\u5177\u4E0D\u622A\u65AD`);
  }
  for (const key of ["tags", "scheduleTime", "music", "collection", "reprintUrl", "html"]) {
    if (variables[key] != null && variables[key] !== "") {
      throw publishError("ALIPAY_UNSUPPORTED_OPTION", `\u5F53\u524D\u652F\u4ED8\u5B9D\u53D1\u5E03\u5C1A\u672A\u63A5\u5165 ${key}\uFF0C\u8BF7\u79FB\u9664\u8BE5\u9009\u9879\uFF1B\u4E0D\u4F1A\u9759\u9ED8\u5FFD\u7565`);
    }
  }
  if (kind === "article") {
    const content2 = text(variables.content, "\u6587\u7AE0\u6B63\u6587", true).replace(/\r\n?/gu, "\n");
    const summary = text(variables.summary, "\u6587\u7AE0\u6458\u8981");
    if (content2.length > 5e4) throw publishError("ALIPAY_INVALID_INPUT", "\u6587\u7AE0\u6B63\u6587\u6700\u591A 50000 \u4E2A UTF-16 \u5B57\u7B26\uFF0C\u8BF7\u7F29\u77ED\u6B63\u6587");
    if (summary.length > 120 || /[\^<>'"&\p{Extended_Pictographic}]/u.test(summary)) {
      throw publishError("ALIPAY_INVALID_INPUT", "\u6587\u7AE0\u6458\u8981\u6700\u591A 120 \u4E2A UTF-16 \u5B57\u7B26\uFF0C\u4E0D\u80FD\u5305\u542B\u8868\u60C5\u6216\u9875\u9762\u7981\u6B62\u7684\u7279\u6B8A\u5B57\u7B26");
    }
    return { ...variables, title: title4, content: content2, summary, alipayKind: kind };
  }
  const desc2 = text(variables.desc, "\u4F5C\u54C1\u63CF\u8FF0");
  if (desc2.length > 1e3) throw publishError("ALIPAY_INVALID_INPUT", "\u4F5C\u54C1\u63CF\u8FF0\u6700\u591A 1000 \u4E2A UTF-16 \u5B57\u7B26\uFF0C\u8BF7\u7F29\u77ED\u63CF\u8FF0");
  const statement3 = variables.statement;
  if (typeof statement3 !== "string" || !Object.hasOwn(statements, statement3)) {
    throw publishError("ALIPAY_STATEMENT_REQUIRED", "\u8BF7\u6309\u5185\u5BB9\u5B9E\u9645\u60C5\u51B5\u6307\u5B9A\u4F5C\u8005\u58F0\u660E\uFF1Anone / opinion / ai / fiction / marketing");
  }
  if (kind === "image" && statement3 !== "none" && statement3 !== "ai") {
    throw publishError("ALIPAY_INVALID_INPUT", "\u5F53\u524D\u652F\u4ED8\u5B9D\u56FE\u96C6\u9875\u4EC5\u63D0\u4F9B AI \u751F\u6210\u58F0\u660E\uFF1B\u8BF7\u6309\u5B9E\u9645\u5185\u5BB9\u6307\u5B9A none \u6216 ai");
  }
  const [statementValue, statementLabel] = statements[statement3];
  return {
    ...variables,
    title: title4,
    desc: desc2,
    statementValue,
    statementLabel,
    alipayKind: kind,
    alipaySelectStatement: kind === "image" && statement3 === "ai"
  };
}
function validateFiles(kind, variables) {
  const key = kind === "video" ? "video" : kind === "image" ? "images" : "cover";
  const files2 = variables[key];
  const max = kind === "image" ? 20 : 1;
  if (!Array.isArray(files2) || files2.length < 1 || files2.length > max || files2.some((file2) => typeof file2 !== "string" || !file2.trim())) {
    throw publishError("INVALID_FILE_INPUT", `${key} \u5FC5\u987B\u662F ${max === 1 ? "1 \u4E2A" : "1\u201320 \u4E2A"}\u975E\u7A7A\u672C\u673A\u6587\u4EF6\u7EDD\u5BF9\u8DEF\u5F84\u6570\u7EC4`);
  }
  const extensions = kind === "video" ? /\.mp4$/iu : /\.(?:png|jpe?g)$/iu;
  if (files2.some((file2) => !extensions.test(file2))) throw publishError("INVALID_FILE_INPUT", kind === "video" ? "\u652F\u4ED8\u5B9D\u89C6\u9891\u5F53\u524D\u652F\u6301 MP4 \u6587\u4EF6" : "\u652F\u4ED8\u5B9D\u56FE\u7247\u4EC5\u652F\u6301 JPG\u3001JPEG\u3001PNG \u6587\u4EF6");
}

// packages/dabi/dabi-publish/alipay/receipt.ts
var record4 = (v) => !!v && typeof v === "object" && !Array.isArray(v);
function parsePublishReceipt3(receipt, requireResult = false) {
  const { status, body } = receipt;
  if (status === 401 || status === 403) throw publishError("AUTH_REQUIRED", "\u8BF7\u5728\u652F\u4ED8\u5B9D\u539F\u9875\u9762\u5904\u7406\u767B\u5F55\u6216\u6743\u9650\u95EE\u9898\uFF0C\u5E76\u6838\u5B9E\u53D1\u5E03\u7ED3\u679C");
  const unknown4 = () => publishError("PUBLISH_RESULT_UNKNOWN", "\u652F\u4ED8\u5B9D\u53D1\u5E03\u7ED3\u679C\u672A\u786E\u8BA4\uFF0C\u8BF7\u5728\u539F\u9875\u9762\u5904\u7406\u63D0\u793A\u5E76\u5230\u5185\u5BB9\u7BA1\u7406\u6838\u5B9E\uFF1B\u4E0D\u8981\u91CD\u590D\u53D1\u5E03");
  if (!Number.isFinite(status) || status <= 0 || status >= 500) throw unknown4();
  if (status < 200 || status >= 300) throw publishError("PUBLISH_REJECTED", "\u652F\u4ED8\u5B9D\u672A\u63A5\u53D7\u672C\u6B21\u53D1\u5E03\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762");
  if (!record4(body)) throw unknown4();
  if (String(body.errorCode ?? "") === "100071") throw unknown4();
  if (body.stat === "failed") throw publishError("PUBLISH_REJECTED", "\u652F\u4ED8\u5B9D\u8FD4\u56DE\u53D1\u5E03\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762\u63D0\u793A");
  if (body.stat !== "ok" || requireResult && !body.result) throw unknown4();
  const id = record4(body.result) ? body.result.contentId : void 0;
  return { accepted: true, ...typeof id === "string" && id.trim() ? { contentId: id.trim() } : {} };
}

// packages/dabi/dabi-publish/alipay/page.ts
var entrySelector = 'a[href^="/page/content-creation/entry?"]';
var titleSelector2 = 'input#title, input[id$="_title"]';
var descSelector = 'textarea[placeholder="\u586B\u5199\u4F5C\u54C1\u63CF\u8FF0\uFF0C\u8BA9\u4F60\u7684\u4F5C\u54C1\u66F4\u5BB9\u6613\u88AB\u770B\u5230"]';
var videoNav = '#video-publisher-nav-list-popover-wrapper [id^="nav-"]';
var videoPending = `${videoNav} [class*="content-pc-components-ed04__sc-1x6blm1-0"]`;
var videoReady = `${videoNav}:not(:has([class*="content-pc-components-ed04__sc-1x6blm1-0"])) img[src^="https://mdn.alipayobjects.com/"]`;
var albumReady = '.ant-upload-list-item-done img.ant-upload-list-item-image[src^="https://mdn.alipayobjects.com/"]';
var albumMusicRow = ":is(.ant-modal-content, .antd5-modal-content) .px-6.mt-2 > .group:first-child:has(> audio)";
var albumMusicUse = `${albumMusicRow} button.antd5-btn-primary[type="button"]:not(:disabled)`;
var albumSelectedMusic = ".mb-8.mt-4 .group:has(> audio)";
var rememberAlbumMusic = `function() {
  var row = document.querySelector('${albumMusicRow}');
  var modal = row?.closest('.ant-modal-content, .antd5-modal-content');
  if (!modal || modal.querySelector('.text-lg.font-medium')?.textContent.trim() !== '\u9009\u62E9\u97F3\u4E50') {
    throw new Error('\u672A\u80FD\u786E\u8BA4\u56FE\u96C6\u97F3\u4E50\u5217\u8868\uFF0C\u5C1A\u672A\u63D0\u4EA4');
  }
  var name = row.querySelector('[title]')?.getAttribute('title')?.trim();
  if (!name || row.querySelector('[title]').textContent.trim() !== name) throw new Error('\u7B2C\u4E00\u9996\u97F3\u4E50\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6210');
  var buttons = row.querySelectorAll('button.antd5-btn-primary[type="button"]:not(:disabled)');
  if (buttons.length !== 1 || buttons[0].textContent.replace(/\\s+/g, '') !== '\u4F7F\u7528') {
    throw new Error('\u7B2C\u4E00\u9996\u97F3\u4E50\u7684\u4F7F\u7528\u6309\u94AE\u5C1A\u672A\u5C31\u7EEA');
  }
  return name;
}`;
var verifyAlbumMusic = `function(ctx) {
  var cards = document.querySelectorAll('${albumSelectedMusic}');
  var card = cards[0];
  var section = card?.closest('.mb-8.mt-4');
  if (!ctx.execute_alipayMusicName || cards.length !== 1
    || card.querySelector('[title]')?.getAttribute('title') !== ctx.execute_alipayMusicName
    || !Array.from(section.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === '\u66F4\u6362\u97F3\u4E50'; })) {
    throw new Error('\u56FE\u96C6\u97F3\u4E50\u5C1A\u672A\u6B63\u786E\u56DE\u586B\uFF0C\u5C1A\u672A\u63D0\u4EA4');
  }
}`;
var videoCover = '[id$="_cover_static"] [class*="coverWrapper"] > div > img[src^="https://mdn.alipayobjects.com/"]';
var videoCoverConfirm = '.antd5-modal-content button[data-aspm-desc="\u5C01\u9762\u56FE\u9009\u62E9-\u786E\u8BA4"]:not(:disabled)';
var articleCoverModal = ".ant-modal-content:has(.cm-cropper-view-container)";
var articleCoverConfirm = `${articleCoverModal} button.ant-btn-primary[type="button"]:not(:disabled)`;
var verifyArticleCoverConfirm = `function() {
  var modals = document.querySelectorAll('${articleCoverModal}');
  var modal = modals[0];
  if (modals.length !== 1 || modal.querySelector('.ant-modal-title')?.textContent.trim() !== '\u6DFB\u52A0\u5C01\u9762\u56FE\u7247') {
    throw new Error('\u672A\u80FD\u786E\u8BA4\u6587\u7AE0\u5C01\u9762\u88C1\u526A\u7A97\u53E3\uFF0C\u5C1A\u672A\u63D0\u4EA4');
  }
  var buttons = modal.querySelectorAll('button.ant-btn-primary[type="button"]:not(:disabled)');
  if (buttons.length !== 1 || buttons[0].textContent.replace(/\\s+/g, '') !== '\u63D0\u4EA4') {
    throw new Error('\u6587\u7AE0\u5C01\u9762\u786E\u8BA4\u6309\u94AE\u5C1A\u672A\u5C31\u7EEA');
  }
}`;
var videoPublishConfirmation = {
  target: { selector: ".antd5-modal-content .flex.mt-6 button", text: "\u7EE7\u7EED\u53D1\u5E03" },
  guard: `function(button) {
    if (location.origin !== 'https://c.alipay.com'
      || location.pathname !== '/page/content-creation/publish/short-video') return false;
    var modal = button.closest('.antd5-modal-content');
    if (!modal || !modal.closest('[role="dialog"][aria-modal="true"]')) return false;
    var text = function(el) { return (el?.textContent || '').trim(); };
    if (text(modal.querySelector('.text-lg.font-medium')) !== '\u53D1\u5E03\u8BF7\u6CE8\u610F') return false;
    var titles = document.querySelectorAll('${titleSelector2}');
    if (titles.length !== 1 || !titles[0].value.trim()) return false;
    var list = modal.querySelector('[class~="bg-[#fafafa]"]');
    if (!list || text(list.querySelector('.font-medium.text-base')) !== '\u60A8\u63D0\u4EA4\u7684\u5185\u5BB9\u6709\u5982\u4E0B\u4F18\u5316\u9879\uFF1A') return false;
    var issues = Array.from(list.querySelectorAll('[class~="max-w-[300px]"]')).map(text);
    var allowed = ['\u5C01\u9762\u6A21\u7CCA\u6216\u62C9\u4F38', '\u753B\u8D28\u6E05\u6670\u5EA6\u8F83\u4F4E'].map(function(s) { return titles[0].value + '\uFF0C' + s; });
    if (!issues.length || issues.length > 2 || new Set(issues).size !== issues.length
      || issues.some(function(s) { return !allowed.includes(s); })) return false;
    if (text(modal.querySelector('.mt-4.text-opacity-65.text-sm')) !== '\u53D1\u73B0' + issues.length
      + '\u4E2A\u4F18\u5316\u9879\uFF0C\u53EF\u80FD\u4F1A\u5BFC\u81F4\u89C6\u9891\u4E0D\u88AB\u63A8\u8350\u548C\u65E0\u6CD5\u83B7\u5F97\u5206\u6210\u6536\u76CA\uFF0C\u5EFA\u8BAE\u4F18\u5316\u540E\u518D\u53D1\u5E03\u3002') return false;
    var buttons = Array.from(modal.querySelectorAll('.flex.mt-6 button'));
    return buttons.length === 2 && text(buttons[0]) === '\u8FD4\u56DE\u66F4\u6362' && buttons[1] === button
      && text(button).replace(/\\s+/g, '') === '\u7EE7\u7EED\u53D1\u5E03';
  }`
};
var resolveEntry = `function(ctx) {
  var links = Array.from(document.querySelectorAll('${entrySelector}'));
  var ids = [...new Set(links.map(function(a) { return new URL(a.href).searchParams.get('appId'); }))];
  if (location.origin !== 'https://c.alipay.com' || ids.length !== 1 || !/^\\d+$/.test(ids[0] || '')) {
    throw new Error('\u672A\u80FD\u786E\u8BA4\u5F53\u524D\u751F\u6D3B\u53F7\uFF0C\u8BF7\u5148\u5728\u652F\u4ED8\u5B9D\u5185\u5BB9\u521B\u4F5C\u5E73\u53F0\u9009\u62E9\u8D26\u53F7');
  }
  var routes = { video: 'short-video', image: 'short-content', article: 'single-content' };
  if (!routes[ctx.alipayKind]) throw new Error('\u4E0D\u652F\u6301\u7684\u652F\u4ED8\u5B9D\u5185\u5BB9\u7C7B\u578B');
  var url = new URL('/page/content-creation/publish/' + routes[ctx.alipayKind], location.origin);
  url.searchParams.set('appId', ids[0]);
  return url.href;
}`;
var assertIdentity = `function(ctx) {
  var expected = new URL(ctx.execute_publishUrl);
  var actual = new URL(location.href);
  if (actual.origin !== expected.origin || actual.pathname !== expected.pathname
    || actual.searchParams.get('appId') !== expected.searchParams.get('appId')) {
    throw new Error('\u652F\u4ED8\u5B9D\u9875\u9762\u6216\u751F\u6D3B\u53F7\u53D1\u751F\u53D8\u5316\uFF0C\u5DF2\u505C\u6B62\u672C\u6B21\u53D1\u5E03');
  }
}`;
var assertEmpty = `function(ctx) {
  (${assertIdentity})(ctx);
  var inputs = Array.from(document.querySelectorAll('${titleSelector2}, ${descSelector}, #summary'));
  var editor = Object.values(window.UE?.instants || {}).find(function(e) { return e.body?.isConnected; });
  if (inputs.some(function(e) { return e.value.trim(); }) || (editor && editor.getContentTxt().trim())
    || document.querySelector('.ant-upload-list-item, .life-uploader img.coverMain, ${videoNav}')) {
    throw new Error('\u652F\u4ED8\u5B9D\u7F16\u8F91\u9875\u6062\u590D\u4E86\u5DF2\u6709\u5185\u5BB9\uFF0C\u8BF7\u5148\u5904\u7406\u539F\u9875\u9762\u8349\u7A3F\uFF0C\u5DE5\u5177\u4E0D\u4F1A\u8986\u76D6');
  }
}`;
var selectVideoTitle = `function(ctx) {
  (${assertIdentity})(ctx);
  var input = document.querySelector('${titleSelector2}');
  if (!input || input.disabled || input.readOnly) throw new Error('\u89C6\u9891\u6807\u9898\u5C1A\u4E0D\u53EF\u7F16\u8F91');
  input.focus();
  input.select();
}`;
var fillArticle = `function(ctx) {
  var editors = Object.values(window.UE?.instants || {}).filter(function(e) { return e.body?.isConnected; });
  if (editors.length !== 1) throw new Error('\u6587\u7AE0\u7F16\u8F91\u5668\u5C1A\u672A\u5C31\u7EEA');
  var escape = function(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var html = ctx.content.split('\\n').map(function(line) { return '<p>' + (line ? escape(line) : '<br>') + '</p>'; }).join('');
  editors[0].setContent(html);
  editors[0].fireEvent('contentchange');
  if (editors[0].body.querySelector('script, iframe, img, a')) throw new Error('\u6587\u7AE0\u6B63\u6587\u51FA\u73B0\u975E\u9884\u671F\u5185\u5BB9\uFF0C\u5DF2\u505C\u6B62');
}`;
var verifyForm = `function(ctx) {
  (${assertIdentity})(ctx);
  var title = document.querySelector('${titleSelector2}');
  if (!title || title.value !== ctx.title) throw new Error('\u6807\u9898\u56DE\u8BFB\u4E0D\u4E00\u81F4\uFF0C\u5C1A\u672A\u63D0\u4EA4');
  if (ctx.alipayKind === 'article') {
    var editor = Object.values(window.UE?.instants || {}).find(function(e) { return e.body?.isConnected; });
    // UEditor.getContentTxt() \u4F1A\u62FC\u63A5\u6BB5\u843D\uFF1B\u4ECE\u5B9E\u9645 P \u8282\u70B9\u6838\u5BF9\u987A\u5E8F\u4E0E\u7A7A\u884C\u3002
    var paragraphs = Array.from(editor?.body.children || []);
    var content = paragraphs.map(function(p) { return p.textContent.replace(/\\u00a0/g, ' '); }).join('\\n');
    if (!editor || paragraphs.some(function(p) { return p.tagName !== 'P'; }) || content !== ctx.content.replace(/\\u00a0/g, ' ')
      || document.querySelector('#summary')?.value !== ctx.summary
      || !document.querySelector('.life-uploader img.coverMain[src^="https://mdn.alipayobjects.com/"]')
      || !document.querySelector('.life-uploader img.coverSub[src^="https://mdn.alipayobjects.com/"]')
      || !document.querySelector('#cover')?.value) throw new Error('\u6587\u7AE0\u6B63\u6587\u3001\u6458\u8981\u6216\u5C01\u9762\u5C1A\u672A\u6B63\u786E\u56DE\u586B');
  } else {
    if (document.querySelector('${descSelector}')?.value !== ctx.desc) throw new Error('\u4F5C\u54C1\u63CF\u8FF0\u56DE\u8BFB\u4E0D\u4E00\u81F4\uFF0C\u5C1A\u672A\u63D0\u4EA4');
    if (ctx.alipayKind === 'video') {
      if (document.querySelectorAll('${videoReady}').length !== 1 || document.querySelector('${videoPending}')
        || !document.querySelector('${videoCover}')) throw new Error('\u89C6\u9891\u6216\u5C01\u9762\u5C1A\u672A\u5904\u7406\u5B8C\u6210');
      var statement = document.querySelector('input[type="radio"][value="' + ctx.statementValue + '"]');
      if (!statement?.checked) throw new Error('\u4F5C\u8005\u58F0\u660E\u672A\u6B63\u786E\u9009\u62E9');
      if (!document.querySelector('input[value="immediately"]')?.checked) throw new Error('\u5F53\u524D\u4E0D\u662F\u7ACB\u5373\u53D1\u5E03');
    } else {
      if (document.querySelectorAll('${albumReady}').length !== ctx.images.length
        || document.querySelector('.ant-upload-list-item-uploading, .ant-upload-list-item-error')) throw new Error('\u56FE\u96C6\u56FE\u7247\u6570\u91CF\u6216\u4E0A\u4F20\u72B6\u6001\u4E0D\u4E00\u81F4');
      (${verifyAlbumMusic})(ctx);
      var select = document.querySelector('#tagList')?.closest('.ant-select');
      var items = Array.from(select?.querySelectorAll('.ant-select-selection-item') || []);
      if (!select || (ctx.statement === 'none' ? items.length !== 0
        : !items.some(function(e) { return e.textContent.trim() === ctx.statementLabel; }))) throw new Error('\u4F5C\u8005\u58F0\u660E\u672A\u6B63\u786E\u9009\u62E9');
    }
    if (!document.querySelector('input[value="public"]')?.checked) throw new Error('\u5F53\u524D\u4E0D\u662F\u516C\u5F00\u53D1\u5E03\uFF0C\u8BF7\u6838\u5BF9\u9875\u9762\u8BBE\u7F6E');
  }
  var errors = Array.from(document.querySelectorAll('.ant-form-item-explain-error, .antd5-form-item-explain-error, .ant-legacy-form-explain'));
  if (errors.some(function(e) { return e.getClientRects().length && e.textContent.trim(); })) throw new Error('\u9875\u9762\u4ECD\u6709\u8868\u5355\u6821\u9A8C\u63D0\u793A\uFF0C\u5C1A\u672A\u63D0\u4EA4');
}`;

// packages/dabi/dabi-publish/alipay/index.ts
var filePlaceholder = '\u8FD0\u884C\u8FBE\u6BD4\u7684\u672C\u673A\u771F\u5B9E\u6587\u4EF6\u7EDD\u5BF9\u8DEF\u5F84\u6570\u7EC4\uFF0C\u4F8B\u5982 ["/path/file.png"]\uFF1B\u4E0D\u80FD\u4F20 URL \u6216\u6587\u4EF6 ID';
var failureSelectors = [".ant-message-notice-content", ".antd5-message-notice-content", '[role="alert"]'];
var failureTexts = ["\u4E0A\u4F20\u5931\u8D25", "\u4E0A\u4F20\u4E2D\u65AD", "\u8F6C\u7801\u5931\u8D25", "\u83B7\u53D6\u8F6C\u7801\u7ED3\u679C\u5931\u8D25", "\u83B7\u53D6\u4E0A\u4F20\u5730\u5740\u5931\u8D25", "\u683C\u5F0F\u4E0D\u652F\u6301", "\u5355\u5F20\u56FE\u7247\u5927\u5C0F\u4E0D\u53EF\u8D85\u8FC710M", "\u6587\u4EF6\u8FC7\u5927"];
function wait(selector, description, timeout = 3e4) {
  return { action: "waitForElement", target: { selector }, description, timeout };
}
function execute(fn4, description) {
  return { action: "execute", params: { fn: fn4 }, description };
}
function ready(selector, description, timeout = 3e4) {
  return { action: "assertPageState", description, timeout, params: {
    passWhen: [{ type: "exist", selector }],
    failWhen: [],
    errorCode: "ALIPAY_EDITOR_UNAVAILABLE",
    errorMessage: description + "\u672A\u5B8C\u6210\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762"
  } };
}
function submit(kind, selector) {
  return {
    action: "activateAndWaitForResponse",
    target: { selector, text: "\u786E\u8BA4\u53D1\u5E03" },
    timeout: 12e4,
    description: kind === "video" ? "\u786E\u8BA4\u53D1\u5E03\uFF1B\u9047\u5230\u5DF2\u77E5\u5C01\u9762\u6216\u753B\u8D28\u63D0\u793A\u65F6\u7EE7\u7EED\u53D1\u5E03\u5E76\u6838\u5B9E\u53D7\u7406\u56DE\u6267" : "\u63D0\u4EA4\u4E00\u6B21\u5E76\u6838\u5B9E\u652F\u4ED8\u5B9D\u53D7\u7406\u56DE\u6267",
    params: {
      activation: "mouseClickWithFallback",
      ...kind === "video" ? { confirmation: videoPublishConfirmation } : {},
      urlPattern: `https://*.alipay.com/*/${kind === "video" ? "publishShortVideo" : "publishRichText"}.json*`,
      successPath: "stat",
      successEquals: "ok",
      requiredPaths: kind === "article" ? ["result"] : [],
      saveAs: "publishReceipt",
      responseHandler: "alipay-publish-receipt"
    }
  };
}
function commonSteps(kind) {
  return [
    ready(entrySelector, "\u7B49\u5F85\u652F\u4ED8\u5B9D\u5F53\u524D\u751F\u6D3B\u53F7\u5165\u53E3"),
    { action: "execute", params: { fn: resolveEntry, saveAs: "publishUrl" }, description: "\u4ECE\u5F53\u524D\u751F\u6D3B\u53F7\u5165\u53E3\u8BFB\u53D6\u8D26\u53F7\u5E76\u786E\u5B9A\u53D1\u5E03\u9875" },
    // DSL 模板在任务开始时解析；这里直接消费上一 execute 写入的动态 context。
    execute("function(ctx) { location.assign(ctx.execute_publishUrl); }", "\u8FDB\u5165\u5F53\u524D\u751F\u6D3B\u53F7\u5BF9\u5E94\u7684\u7F16\u8F91\u9875"),
    kind === "video" ? ready('input[type="file"][accept="video/*"]', "\u7B49\u5F85\u89C6\u9891\u4E0A\u4F20\u533A") : wait("#title", "\u7B49\u5F85\u7F16\u8F91\u8868\u5355"),
    // 官方图集 Vr.componentDidMount 在 2 秒后从 articles 重建 fileList。
    // 先让初始化完成，再确认空页，避免上传中的状态被重置。
    ...kind === "image" ? [{ action: "wait", duration: [2500, 2500], description: "\u7B49\u5F85\u56FE\u96C6\u5EF6\u8FDF\u521D\u59CB\u5316\u5B8C\u6210" }] : [],
    execute(assertEmpty, "\u786E\u8BA4\u5F53\u524D\u8D26\u53F7\u4E0E\u7A7A\u767D\u7F16\u8F91\u9875")
  ];
}
var title = { key: "title", type: "text", label: "\u6807\u9898\uFF08\u89C6\u9891/\u56FE\u96C6 30 \u5B57\uFF0C\u6587\u7AE0 64 \u5B57\uFF1BASCII \u8BA1\u534A\u5B57\uFF0C\u4E0D\u622A\u65AD\uFF09" };
var desc = { key: "desc", type: "textarea", label: "\u53EF\u9009\u4F5C\u54C1\u63CF\u8FF0\uFF08\u6700\u591A 1000 \u4E2A UTF-16 \u5B57\u7B26\uFF1B\u5F53\u524D\u4E0D\u6DFB\u52A0\u5E73\u53F0\u8BDD\u9898\uFF09" };
var statement = { key: "statement", type: "text", label: "\u5FC5\u586B\u4F5C\u8005\u58F0\u660E\uFF1Anone \u65E0\u9700\u6807\u6CE8 / opinion \u4E2A\u4EBA\u89C2\u70B9 / ai AI\u751F\u6210 / fiction \u865A\u6784\u6F14\u7ECE / marketing \u8425\u9500\u4FE1\u606F\uFF1B\u6309\u5B9E\u9645\u5185\u5BB9\u586B\u5199" };
function automation(kind, variables, steps) {
  return {
    prepareVariables: (variables2) => prepareVariables3(kind, variables2),
    validateVariables: (variables2) => validateFiles(kind, variables2),
    responseHandlers: { "alipay-publish-receipt": (receipt) => parsePublishReceipt3(receipt, kind === "article") },
    script: {
      id: `alipay-${kind}`,
      platform: "alipay",
      name: `\u652F\u4ED8\u5B9D\u751F\u6D3B\u53F7 \xB7 \u53D1\u5E03${{ video: "\u89C6\u9891", image: "\u56FE\u96C6", article: "\u6587\u7AE0" }[kind]}`,
      taskName: `alipay_publish_${kind}`,
      dedupeWindowMs: 3e5,
      startUrl: "https://c.alipay.com/page/life-account/index?_appScene=CONTENT",
      humanize: { typingSpeed: "normal", mouseSpeed: "normal", mistakeRate: 0, extraPauseRate: 0 },
      variables,
      steps: [...commonSteps(kind), ...steps]
    }
  };
}
var video = automation("video", [
  title,
  desc,
  statement,
  { key: "video", type: "files", label: "\u4E00\u4E2A MP4 \u89C6\u9891\uFF08\u5E73\u53F0\u4E0A\u9650 8GB\uFF1B\u9ED8\u8BA4\u4F7F\u7528\u9996\u5E27\u88C1\u526A\u5C01\u9762\uFF09", accept: ".mp4", placeholder: filePlaceholder }
], [
  { action: "upload", inputSelector: 'input[type="file"][accept="video/*"]', value: "{{video}}", description: "\u4E0A\u4F20\u89C6\u9891\u5E76\u7B49\u5F85\u670D\u52A1\u5668\u622A\u5E27\u548C\u5904\u7406\u72B6\u6001\u5C31\u7EEA", params: { verify: {
    mediaType: "video",
    uploadedSelector: videoReady,
    pendingSelectors: [videoPending],
    failureSelectors: [...failureSelectors, videoNav],
    failureTexts,
    allowedExtensions: [".mp4"],
    maxFiles: 1,
    stabilityMs: 3e3,
    timeout: 6e5,
    pollInterval: 500
  } } },
  execute(selectVideoTitle, "\u9009\u4E2D\u4E0A\u4F20\u540E\u81EA\u52A8\u586B\u5165\u7684\u6587\u4EF6\u540D\u6807\u9898"),
  { action: "type", target: { selector: titleSelector2 }, noClick: true, value: "{{title}}", description: "\u66FF\u6362\u4E3A\u5B8C\u6574\u89C6\u9891\u6807\u9898" },
  { action: "type", target: { selector: descSelector }, value: "{{desc}}", description: "\u586B\u5199\u89C6\u9891\u63CF\u8FF0" },
  { action: "click", target: { selector: '[id$="_cover_static"] [class*="coverWrapper"]', text: "\u4E0A\u4F20\u5C01\u9762" }, description: "\u6253\u5F00\u9996\u5E27\u5C01\u9762\u88C1\u526A" },
  wait(videoCoverConfirm, "\u7B49\u5F85\u5C01\u9762\u88C1\u526A\u5C31\u7EEA"),
  { action: "click", target: { selector: videoCoverConfirm }, description: "\u786E\u8BA4\u9ED8\u8BA4\u9996\u5E27\u5C01\u9762" },
  ready(videoCover, "\u7B49\u5F85\u5C01\u9762\u4E0A\u4F20\u5E76\u56DE\u586B", 6e4),
  { action: "click", target: { selector: 'label:has(input[type="radio"][value="{{statementValue}}"])' }, description: "\u586B\u5199\u7528\u6237\u786E\u8BA4\u7684\u4F5C\u8005\u58F0\u660E" },
  execute(verifyForm, "\u56DE\u8BFB\u89C6\u9891\u3001\u6587\u6848\u3001\u5C01\u9762\u548C\u53D1\u5E03\u8BBE\u7F6E"),
  submit("video", 'button[data-aspm-desc="\u786E\u8BA4\u53D1\u5E03"]')
]);
var image = automation("image", [
  title,
  desc,
  { key: "statement", type: "text", label: "\u5FC5\u586B\u58F0\u660E\uFF1Anone \u65E0\u9700\u6807\u6CE8 / ai \u5185\u5BB9\u7531AI\u751F\u6210\uFF1B\u5F53\u524D\u56FE\u96C6\u9875\u4EC5\u63D0\u4F9BAI\u58F0\u660E\u9009\u9879" },
  { key: "images", type: "files", label: "\u56FE\u96C6\u56FE\u7247\uFF081\u201320 \u5F20 JPG/JPEG/PNG\uFF0C\u6BCF\u5F20\u4E0D\u8D85\u8FC7 10MB\uFF1B\u7B2C\u4E00\u5F20\u4E3A\u5C01\u9762\uFF09", accept: ".jpg,.jpeg,.png", placeholder: filePlaceholder }
], [
  ready('input[type="file"][accept="image/jpeg,image/png"]:not(:disabled)', "\u7B49\u5F85\u56FE\u96C6\u4E0A\u4F20\u533A\u5C31\u7EEA"),
  { action: "upload", inputSelector: 'input[type="file"][accept="image/jpeg,image/png"]:not(:disabled)', value: "{{images}}", description: "\u6309\u987A\u5E8F\u9010\u5F20\u4E0A\u4F20\u56FE\u96C6\u5E76\u786E\u8BA4\u6BCF\u5F20\u5B8C\u6210", params: { verify: {
    dispatchMode: "sequential",
    uploadedSelector: albumReady,
    pendingSelectors: [".ant-upload-list-item-uploading"],
    failureSelectors: [...failureSelectors, ".ant-upload-list-item-error"],
    failureTexts,
    allowedExtensions: [".jpg", ".jpeg", ".png"],
    maxFiles: 20,
    stabilityMs: 3e3,
    timeout: 18e4,
    pollInterval: 500
  } } },
  { action: "type", target: { selector: "#title" }, value: "{{title}}", description: "\u586B\u5199\u56FE\u96C6\u6807\u9898" },
  { action: "type", target: { selector: descSelector }, value: "{{desc}}", description: "\u586B\u5199\u56FE\u96C6\u63CF\u8FF0" },
  { action: "waitForElement", target: { selector: ".mb-8.mt-4 button", text: "\u6DFB\u52A0\u97F3\u4E50" }, timeout: 3e4, description: "\u7B49\u5F85\u56FE\u96C6\u80CC\u666F\u97F3\u4E50\u5C31\u7EEA" },
  { action: "click", target: { selector: ".mb-8.mt-4 button", text: "\u6DFB\u52A0\u97F3\u4E50" }, description: "\u6253\u5F00\u56FE\u96C6\u97F3\u4E50\u5217\u8868" },
  wait(albumMusicRow, "\u7B49\u5F85\u7B2C\u4E00\u9996\u80CC\u666F\u97F3\u4E50"),
  { action: "execute", params: { fn: rememberAlbumMusic, saveAs: "alipayMusicName" }, description: "\u8BB0\u4E0B\u7B2C\u4E00\u9996\u80CC\u666F\u97F3\u4E50" },
  { action: "click", hoverTarget: { selector: albumMusicRow }, target: { selector: albumMusicUse }, description: "\u4F7F\u7528\u5217\u8868\u7B2C\u4E00\u9996\u80CC\u666F\u97F3\u4E50" },
  ready(albumSelectedMusic, "\u7B49\u5F85\u80CC\u666F\u97F3\u4E50\u56DE\u586B"),
  execute(verifyAlbumMusic, "\u6838\u5BF9\u9009\u4E2D\u7684\u80CC\u666F\u97F3\u4E50"),
  { action: "click", when: "alipaySelectStatement", target: { selector: ".ant-select:has(#tagList) .ant-select-selector" }, description: "\u6253\u5F00\u4F5C\u8005\u58F0\u660E\u9009\u9879" },
  { action: "waitForElement", when: "alipaySelectStatement", target: { selector: ".ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option", text: "{{statementLabel}}" }, timeout: 1e4 },
  { action: "click", when: "alipaySelectStatement", target: { selector: ".ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option", text: "{{statementLabel}}" }, description: "\u9009\u62E9\u7528\u6237\u786E\u8BA4\u7684\u4F5C\u8005\u58F0\u660E" },
  execute(verifyForm, "\u56DE\u8BFB\u56FE\u96C6\u6570\u91CF\u3001\u6587\u6848\u548C\u53D1\u5E03\u8BBE\u7F6E"),
  // 官方 MaterialEditor 的第一步仅校验并打开确认框，onOk 才发发布请求。
  { action: "click", target: { selector: '[class*="toolbar"] button.ant-btn-primary', text: "\u786E\u8BA4\u53D1\u5E03" }, description: "\u6253\u5F00\u652F\u4ED8\u5B9D\u56FE\u96C6\u53D1\u5E03\u786E\u8BA4\u6846" },
  wait(".ant-modal-confirm .ant-modal-confirm-btns button.ant-btn-primary", "\u7B49\u5F85\u56FE\u96C6\u53D1\u5E03\u786E\u8BA4\u6846"),
  submit("image", ".ant-modal-confirm .ant-modal-confirm-btns button.ant-btn-primary")
]);
var article = automation("article", [
  title,
  { key: "content", type: "textarea", label: "\u6587\u7AE0\u6B63\u6587\uFF08\u7EAF\u6587\u672C\uFF0C\u4FDD\u7559\u5206\u6BB5\uFF0C\u6700\u591A 50000 \u4E2A UTF-16 \u5B57\u7B26\uFF1B\u4E0D\u89E3\u6790 Markdown/HTML\uFF09" },
  { key: "summary", type: "textarea", label: "\u53EF\u9009\u6587\u7AE0\u6458\u8981\uFF08\u6700\u591A 120 \u4E2A UTF-16 \u5B57\u7B26\uFF0C\u4E0D\u542B\u8868\u60C5\u6216\u7279\u6B8A\u5B57\u7B26\uFF09" },
  { key: "cover", type: "files", label: "\u4E00\u5F20 JPG/JPEG/PNG \u5C01\u9762\uFF08\u5C0F\u4E8E 10MB\uFF0C\u4F7F\u7528\u9875\u9762\u9ED8\u8BA4 3:4 \u548C 2:1 \u88C1\u526A\uFF09", accept: ".jpg,.jpeg,.png", placeholder: filePlaceholder }
], [
  wait("#ueditor_0", "\u7B49\u5F85\u6587\u7AE0\u6B63\u6587\u7F16\u8F91\u5668"),
  { action: "type", target: { selector: "#title" }, value: "{{title}}", description: "\u586B\u5199\u6587\u7AE0\u6807\u9898" },
  execute(fillArticle, "\u6309\u5206\u6BB5\u586B\u5199\u7EAF\u6587\u672C\u6587\u7AE0\u6B63\u6587"),
  { action: "type", target: { selector: "#summary" }, value: "{{summary}}", description: "\u586B\u5199\u6587\u7AE0\u6458\u8981" },
  { action: "click", target: { selector: '.life-uploader [class*="coverBlock"]', text: "\u4E0A\u4F20\u56FE\u7247" }, description: "\u6253\u5F00\u6587\u7AE0\u5C01\u9762\u4E0A\u4F20" },
  ready('.ant-modal input[type="file"][accept="image/jpeg,image/jpg,image/png"]', "\u7B49\u5F85\u5C01\u9762\u6587\u4EF6\u8F93\u5165"),
  { action: "upload", inputSelector: '.ant-modal input[type="file"][accept="image/jpeg,image/jpg,image/png"]', value: "{{cover}}", description: "\u4E0A\u4F20\u5C01\u9762\u5E76\u7B49\u5F85\u670D\u52A1\u5668\u56FE\u7247\u8FDB\u5165\u88C1\u526A\u533A", params: { verify: {
    uploadedSelector: '.cm-cropper-view-cropper-active img[src^="https://mdn.alipayobjects.com/"]',
    pendingSelectors: [".ant-modal .ant-spin-spinning"],
    failureSelectors,
    failureTexts,
    allowedExtensions: [".jpg", ".jpeg", ".png"],
    maxFiles: 1,
    stabilityMs: 1500,
    timeout: 12e4,
    pollInterval: 500
  } } },
  wait(articleCoverConfirm, "\u7B49\u5F85\u6587\u7AE0\u5C01\u9762\u88C1\u526A\u786E\u8BA4\u6309\u94AE\u5C31\u7EEA"),
  execute(verifyArticleCoverConfirm, "\u6838\u5BF9\u6587\u7AE0\u5C01\u9762\u88C1\u526A\u7A97\u53E3\u4E0E\u786E\u8BA4\u6309\u94AE"),
  { action: "click", target: { selector: articleCoverConfirm }, description: "\u786E\u8BA4\u6587\u7AE0\u5C01\u9762\u53CC\u6BD4\u4F8B\u88C1\u526A" },
  ready('.life-uploader:has(img.coverMain[src^="https://mdn.alipayobjects.com/"]) img.coverSub[src^="https://mdn.alipayobjects.com/"]', "\u7B49\u5F85\u6587\u7AE0\u53CC\u5C01\u9762\u56DE\u586B", 6e4),
  execute(verifyForm, "\u56DE\u8BFB\u6587\u7AE0\u6B63\u6587\u3001\u6458\u8981\u548C\u53CC\u5C01\u9762"),
  submit("article", '[class*="toolbar"] button.ant-btn-primary')
]);
var alipayAutomations = [video, image, article];

// packages/dabi/dabi-publish/bilibili/input.ts
var statements2 = {
  none: [-1, "\u5185\u5BB9\u65E0\u9700\u6807\u6CE8"],
  ai: [1, "\u542BAI\u751F\u6210\u5185\u5BB9"],
  fiction: [2, "\u542B\u865A\u6784\u6F14\u7ECE\u5185\u5BB9"],
  marketing: [3, "\u5185\u5BB9\u542B\u8425\u9500\u4FE1\u606F"],
  opinion: [4, "\u4E2A\u4EBA\u89C2\u70B9\uFF0C\u4EC5\u4F9B\u53C2\u8003"]
};
var videoExtensions = [
  ".mp4",
  ".flv",
  ".avi",
  ".wmv",
  ".mov",
  ".webm",
  ".mpeg4",
  ".ts",
  ".mpg",
  ".rm",
  ".rmvb",
  ".mkv",
  ".m4v",
  ".vob",
  ".swf",
  ".3gp",
  ".mts",
  ".m2v",
  ".m2ts",
  ".f4v",
  ".m2t",
  ".3g2",
  ".asf"
];
function invalid(message) {
  throw publishError("BILIBILI_INVALID_INPUT", message);
}
function text2(value, label, max, required = true) {
  if (!required && value == null) return "";
  if (typeof value !== "string" || required && !value.trim() || value.length > max || value.includes("\0")) {
    invalid(`${label}${required ? "\u4E0D\u80FD\u4E3A\u7A7A\uFF0C\u4E14" : ""}\u6700\u591A ${max} \u4E2A\u5B57\u7B26\uFF0C\u8BF7\u4FEE\u6539\u540E\u518D\u53D1\u5E03`);
  }
  return value;
}
function prepareVariables4(variables) {
  const title4 = text2(variables.title, "B\u7AD9\u6807\u9898", 80);
  if (/[\r\n]/u.test(title4)) invalid("B\u7AD9\u6807\u9898\u4E0D\u80FD\u5305\u542B\u6362\u884C");
  const desc2 = text2(variables.desc, "B\u7AD9\u7B80\u4ECB", 2e3, false).replace(/\r\n?/gu, "\n");
  const category = variables.category;
  if (typeof category !== "string" || !category.trim() || category !== category.trim() || /[\r\n\0]/u.test(category)) {
    invalid("\u8BF7\u63D0\u4F9B\u9875\u9762\u4E2D\u7684\u5B8C\u6574\u5206\u533A\u540D\u79F0\uFF0C\u63D0\u4EA4\u524D\u8FD8\u9700\u4E0E\u5F53\u524D\u9875\u9762\u9009\u9879\u6838\u5BF9");
  }
  let tags = variables.tags;
  if (typeof tags === "string") {
    try {
      tags = JSON.parse(tags);
    } catch {
      invalid("B\u7AD9\u6807\u7B7E\u8BF7\u4F7F\u7528\u6587\u672C\u6570\u7EC4\uFF1B\u6807\u7B7E\u4E0E\u7B80\u4ECB\u5206\u5F00\u586B\u5199");
    }
  }
  if (!Array.isArray(tags) || tags.length < 1 || tags.length > 10 || tags.some((tag) => typeof tag !== "string" || !tag.trim() || tag !== tag.trim() || tag.length > 20 || /[,\r\n\0]/u.test(tag)) || new Set(tags).size !== tags.length) {
    invalid("B\u7AD9\u9700\u8981 1\u201310 \u4E2A\u4E0D\u91CD\u590D\u7684\u6807\u7B7E\uFF0C\u6BCF\u4E2A\u6700\u591A 20 \u4E2A\u5B57\u7B26\uFF0C\u4E0D\u80FD\u5305\u542B\u9017\u53F7\u3001\u6362\u884C\u6216\u9996\u5C3E\u7A7A\u683C");
  }
  const statement3 = variables.statement ?? "none";
  if (typeof statement3 !== "string" || !Object.hasOwn(statements2, statement3)) {
    invalid("\u8BF7\u9009\u62E9\u5185\u5BB9\u65E0\u9700\u6807\u6CE8\u3001AI\u751F\u6210\u3001\u865A\u6784\u6F14\u7ECE\u3001\u8425\u9500\u4FE1\u606F\u6216\u4E2A\u4EBA\u89C2\u70B9\uFF1B\u5F53\u524D\u4E0D\u652F\u6301\u8F6C\u8F7D");
  }
  for (const key of ["scheduleTime", "collection", "commercial", "reprintUrl", "cover", "tid"]) {
    if (variables[key] != null && variables[key] !== "") {
      throw publishError("BILIBILI_UNSUPPORTED_OPTION", "\u5F53\u524DB\u7AD9\u4EC5\u652F\u6301\u5355\u4E2A\u89C6\u9891\u7ACB\u5373\u6295\u7A3F\u3001\u9875\u9762\u9ED8\u8BA4\u5C01\u9762\u53CA\u6309\u540D\u79F0\u9009\u62E9\u5206\u533A");
    }
  }
  const [statementId, statementLabel] = statements2[statement3];
  return {
    ...variables,
    title: title4,
    desc: desc2,
    category,
    tags: [...tags],
    statement: statement3,
    statementId,
    statementLabel,
    ...Object.fromEntries(Array.from({ length: 10 }, (_, index) => [`bilibiliTag${index}`, tags[index] ?? ""]))
  };
}
function validateFiles2(variables) {
  const files2 = variables.video;
  if (!Array.isArray(files2) || files2.length !== 1 || typeof files2[0] !== "string" || !files2[0].trim()) {
    throw publishError("INVALID_FILE_INPUT", "B\u7AD9\u89C6\u9891\u5FC5\u987B\u662F\u4E00\u4E2A\u975E\u7A7A\u672C\u673A\u6587\u4EF6\u7EDD\u5BF9\u8DEF\u5F84\u6570\u7EC4");
  }
  const extension = files2[0].slice(files2[0].lastIndexOf(".")).toLowerCase();
  if (!videoExtensions.includes(extension)) {
    throw publishError("INVALID_FILE_INPUT", "\u5F53\u524D\u89C6\u9891\u683C\u5F0F\u4E0D\u5728B\u7AD9\u4E0A\u4F20\u9875\u9762\u652F\u6301\u7684\u8303\u56F4\u5185");
  }
}

// packages/dabi/dabi-publish/bilibili/receipt.ts
var record5 = (value) => !!value && typeof value === "object" && !Array.isArray(value);
function parsePublishReceipt4({ status, body }) {
  const unknown4 = () => publishError("PUBLISH_RESULT_UNKNOWN", "B\u7AD9\u6295\u7A3F\u7ED3\u679C\u5C1A\u672A\u786E\u8BA4\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762\u548C\u5185\u5BB9\u7BA1\u7406\uFF0C\u4E0D\u8981\u91CD\u590D\u6295\u7A3F");
  if (status === 401 || status === 403) {
    throw publishError("AUTH_REQUIRED", "\u8BF7\u5728B\u7AD9\u539F\u9875\u9762\u5904\u7406\u767B\u5F55\u6216\u6743\u9650\u95EE\u9898\uFF0C\u5E76\u6838\u5B9E\u6295\u7A3F\u7ED3\u679C");
  }
  if (!Number.isFinite(status) || status <= 0 || status >= 500 || status === 412) throw unknown4();
  if (status < 200 || status >= 300 || !record5(body)) throw unknown4();
  const code = body.code;
  if (typeof code !== "number" || !Number.isSafeInteger(code)) throw unknown4();
  if ([601, 602, 21515, 21612].includes(code)) throw unknown4();
  if (code !== 0) throw publishError("PUBLISH_REJECTED", "B\u7AD9\u672A\u63A5\u53D7\u672C\u6B21\u6295\u7A3F\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762\u63D0\u793A");
  const data = body.data;
  if (!record5(data) || typeof data.aid !== "number" || !Number.isSafeInteger(data.aid) || data.aid <= 0 || typeof data.bvid !== "string" || !/^BV[0-9A-Za-z]+$/u.test(data.bvid)) throw unknown4();
  return { accepted: true, aid: data.aid, bvid: data.bvid };
}

// packages/dabi/dabi-publish/bilibili/page.ts
var startUrl = "https://member.bilibili.com/platform/upload/video/frame";
var rootSelector = 'micro-app[name="video-up"] .video-up-app';
var selectors = {
  upload: `${rootSelector} .video-entrance .bcc-upload-wrapper > input[type="file"]`,
  uploaded: `${rootSelector} .file-item-content-status-text > .success`,
  pending: `${rootSelector} .file-item-content-operate .progress-text`,
  failed: `${rootSelector} .file-item-content-status-text-fail`,
  title: `${rootSelector} .video-basic-wrp .video-title input.input-val`,
  statement: `${rootSelector} .creation-statement-container .bcc-select-input-wrap`,
  statementOption: `${rootSelector} .creation-statement-container .bcc-select-option-list .bcc-option`,
  category: `${rootSelector} .video-human-type .select-controller`,
  categoryOption: `${rootSelector} .human-type-list .drop-list-v2-item`,
  tags: `${rootSelector} .video-basic-wrp #tag-container input.input-val`,
  tagChip: `${rootSelector} .video-basic-wrp #tag-container .label-item-v2-content`,
  desc: `${rootSelector} .video-basic-wrp .desc-container .ql-editor[contenteditable="true"]`,
  cover: `${rootSelector} .cover-empty-pill`,
  coverConfirm: `${rootSelector} .cover-editor .cover-editor-button .button.submit:not(.submit-disabled)`,
  submit: `${rootSelector} .submit-button-anchor > .submit-add`,
  submitDisabled: ".submit-add-disabled, .btn-loading"
};
var readPage = `function() {
  if (location.origin !== 'https://member.bilibili.com'
    || location.pathname !== '/platform/upload/video/frame') throw new Error('\u5F53\u524D\u4E0D\u662FB\u7AD9\u89C6\u9891\u6295\u7A3F\u9875');
  var root = document.querySelector('${rootSelector}');
  var state = root?.__vue__?.$store?.state;
  if (!root || !state?.pre?.myinfo?.mid || !Array.isArray(state?.taskConfig?.tasks)) {
    throw new Error('B\u7AD9\u6295\u7A3F\u9875\u5C1A\u672A\u51C6\u5907\u597D\uFF0C\u8BF7\u68C0\u67E5\u767B\u5F55\u72B6\u6001\u548C\u539F\u9875\u9762');
  }
  var query = new URL(location.href).searchParams;
  if (state.isEditMode || state.isEditDraftMode || state.isInteractive
    || ['edit', 'draft'].includes(query.get('type')) || ['aid', 'bvid', 'draftId'].some(function(k) { return query.has(k); })) {
    throw new Error('\u5F53\u524D\u9875\u9762\u6B63\u5728\u7F16\u8F91\u5DF2\u6709\u7A3F\u4EF6\uFF0C\u5DE5\u5177\u4E0D\u4F1A\u8986\u76D6');
  }
  if (state.pre.type_mode !== 2 || !Array.isArray(state.humanTypeList) || !state.humanTypeList.length) {
    throw new Error('\u5F53\u524DB\u7AD9\u5206\u533A\u5217\u8868\u5C1A\u672A\u5C31\u7EEA\u6216\u9875\u9762\u7248\u672C\u5C1A\u672A\u6838\u5B9E');
  }
  return { root: root, state: state };
}`;
var assertEmptyPage = `function() {
  var page = (${readPage})();
  var root = page.root, state = page.state;
  // \u5386\u53F2\u6062\u590D\u63D0\u793A\u4E0E\u65B0\u4E0A\u4F20\u5165\u53E3\u53EF\u4EE5\u540C\u65F6\u5B58\u5728\uFF1B\u53EA\u6709\u6062\u590D\u540E\u7684\u4EFB\u52A1\u624D\u5C5E\u4E8E\u5F53\u524D\u7F16\u8F91\u9875\u3002
  if (state.taskConfig.tasks.length || root.querySelector('.video-basic-wrp')) {
    throw new Error('\u5F53\u524DB\u7AD9\u9875\u9762\u6B63\u5728\u7F16\u8F91\u7A3F\u4EF6\uFF0C\u8BF7\u4F7F\u7528\u65B0\u7684\u6295\u7A3F\u9875\uFF1B\u5DE5\u5177\u4E0D\u4F1A\u8986\u76D6\u5F53\u524D\u5185\u5BB9');
  }
  var inputs = root.querySelectorAll('.video-entrance .bcc-upload-wrapper > input[type="file"]');
  if (!root.querySelector('.video-entrance') || inputs.length !== 1 || inputs[0].disabled) {
    throw new Error('B\u7AD9\u7A7A\u767D\u4E0A\u4F20\u9875\u5C1A\u672A\u5C31\u7EEA\uFF0C\u5C1A\u672A\u4E0A\u4F20');
  }
  return { accountKey: String(state.pre.myinfo.mid), categories: state.humanTypeList.map(function(x) { return { id: x.id, name: x.name }; }) };
}`;
var readFormState = `function() {
  var page = (${readPage})();
  var root = page.root, state = page.state;
  var tasks = state.taskConfig.tasks;
  var form = root.querySelector('.video-basic-wrp')?.__vue__;
  if (tasks.length !== 1 || !form || form.id !== tasks[0].id
    || !Array.isArray(tasks[0].videoTasks) || tasks[0].videoTasks.length !== 1) {
    throw new Error('B\u7AD9\u5F53\u524D\u7A3F\u4EF6\u6216\u89C6\u9891\u6570\u91CF\u4E0E\u5355\u89C6\u9891\u6D41\u7A0B\u4E0D\u4E00\u81F4');
  }
  var task = tasks[0], video = task.videoTasks[0], current = state['task_' + task.id];
  var cover = current?.mainCover;
  var category = state.humanTypeList.find(function(x) { return x.id === current?.human_type2; });
  var tags = root.querySelector('.video-basic-wrp #tag-container')?.__vue__?.submitTags;
  var desc = root.querySelector('.video-basic-wrp .desc-container')?.__vue__;
  var quill = desc?.$refs?.desc_editor?.quill;
  if (!current || !Array.isArray(tags) || !quill) throw new Error('B\u7AD9\u8868\u5355\u5C1A\u672A\u5B8C\u6574\u5C31\u7EEA');
  return {
    accountKey: String(state.pre.myinfo.mid), taskId: task.id,
    video: { status: video.status, fileTitle: video.fileTitle, size: video.size, serverReady: !!video.filename && !!video.cid,
      serverFile: video.filename, cid: video.cid },
    title: form.title, titleInput: root.querySelector('.video-basic-wrp .video-title input.input-val')?.value,
    desc: form.desc, descText: quill.getText().replace(/\\n$/, ''), tags: tags.slice(),
    category: category?.name || '', statementId: current.creationStatementId,
    coversReady: [cover?.main?.edited, cover?.extra?.edited].every(function(url) { return typeof url === 'string' && url.startsWith('https://archive.biliimg.com/bfs/archive/'); }),
    timed: !!form.dtime, inSeason: !!form.inSeason || !!form.seasonId, commercial: !!form.porder,
    onlySelf: !!current.isOnlySelf,
  };
}`;
var beginPublish = `function(ctx) {
  var page = (${assertEmptyPage})();
  var matches = page.categories.filter(function(x) { return x.name === ctx.category; });
  if (matches.length !== 1) throw new Error('\u5F53\u524DB\u7AD9\u6CA1\u6709\u552F\u4E00\u5339\u914D\u7684\u5206\u533A\uFF0C\u8BF7\u6309\u539F\u9875\u9762\u9009\u9879\u4FEE\u6539\u5206\u533A\u540D\u79F0');
  return { accountKey: page.accountKey, categoryId: matches[0].id };
}`;
var rememberUpload = `function(ctx) {
  var form = (${readFormState})();
  var name = ctx.video[0].split(/[\\\\/]/).pop();
  if (form.accountKey !== ctx.execute_bilibiliPage?.accountKey || form.video.status !== 3
    || !form.video.serverReady || form.video.fileTitle !== name || !(form.video.size > 0)) {
    throw new Error('\u5F53\u524D\u8D26\u53F7\u6216\u4E0A\u4F20\u7684\u89C6\u9891\u4E0E\u672C\u6B21\u4EFB\u52A1\u4E0D\u4E00\u81F4\uFF0C\u5DF2\u505C\u6B62');
  }
  return { accountKey: form.accountKey, taskId: form.taskId, video: form.video };
}`;
var ownedForm = `function(ctx) {
  var form = (${readFormState})();
  var expected = ctx.execute_bilibiliUpload;
  if (!expected || form.accountKey !== expected.accountKey || form.taskId !== expected.taskId
    || form.video.status !== 3 || !form.video.serverReady
    || form.video.serverFile !== expected.video.serverFile || form.video.cid !== expected.video.cid
    || form.video.size !== expected.video.size) throw new Error('B\u7AD9\u8D26\u53F7\u6216\u7A3F\u4EF6\u5DF2\u53D8\u5316\uFF0C\u5DF2\u505C\u6B62\u672C\u6B21\u64CD\u4F5C');
  return form;
}`;
function waitForForm(predicate, message, timeout = 15e3) {
  return `function(ctx) {
    var deadline = Date.now() + ${timeout};
    return new Promise(function(resolve, reject) {
      function check() {
        try {
          var form = (${ownedForm})(ctx);
          if ((${predicate})(form, ctx)) return resolve(true);
          if (Date.now() >= deadline) throw new Error(${JSON.stringify(message)});
          setTimeout(check, 200);
        } catch (error) { reject(error); }
      }
      check();
    });
  }`;
}
var selectTitle = `function(ctx) {
  (${ownedForm})(ctx);
  var input = document.querySelector('${selectors.title}');
  input.focus(); input.select();
}`;
var fillDescription = `function(ctx) {
  (${ownedForm})(ctx);
  var editor = document.querySelector('${rootSelector} .video-basic-wrp .desc-container').__vue__.$refs.desc_editor.quill;
  // Quill \u672B\u5C3E\u6362\u884C\u7531\u5B98\u65B9\u8F6C\u6362\u5668\u79FB\u9664\u4E00\u6B21\uFF1B\u989D\u5916\u4FDD\u7559\u7528\u6237\u6B63\u6587\u539F\u6709\u7684\u672B\u5C3E\u6362\u884C\u3002
  editor.setText(ctx.desc + '\\n', 'user');
}`;
var removeFirstTag = `function(ctx) {
  var form = (${ownedForm})(ctx);
  var count = form.tags.length;
  if (count) {
    var vm = document.querySelector('${rootSelector} .video-basic-wrp #tag-container').__vue__;
    if (vm.checkCustomTagLoading || typeof vm.deleteTag !== 'function') throw new Error('\u6807\u7B7E\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
    vm.deleteTag(form.tags[0]);
  }
  return count;
}`;
var readTagProgress = `function(ctx, count) {
  var tags = [], skippedTags = [];
  for (var i = 0; i < count; i++) {
    var result = ctx['execute_bilibiliTagResult' + i];
    if (!result || result.tag !== ctx.tags[i] || typeof result.accepted !== 'boolean') {
      throw new Error('B\u7AD9\u6807\u7B7E\u6821\u9A8C\u8BB0\u5F55\u4E0D\u5B8C\u6574\uFF0C\u5DF2\u505C\u6B62\u6295\u7A3F');
    }
    if (result.accepted) tags.push(result.tag);
    else {
      var reasons = { topic_only: '\u8BDD\u9898\u4E13\u7528\uFF0C\u4E0D\u80FD\u4F5C\u4E3A\u666E\u901A\u6807\u7B7E\u6DFB\u52A0', custom_tag_unavailable: '\u4E0D\u5141\u8BB8\u4F5C\u4E3A\u81EA\u5B9A\u4E49\u6807\u7B7E\u6DFB\u52A0' };
      if (!Object.prototype.hasOwnProperty.call(reasons, result.reason)) throw new Error('B\u7AD9\u6807\u7B7E\u672A\u786E\u8BA4\uFF0C\u5DF2\u505C\u6B62\u6295\u7A3F');
      skippedTags.push({ tag: result.tag, reason: reasons[result.reason] });
    }
  }
  if (skippedTags.length > 2) throw new Error('B\u7AD9\u4E0D\u652F\u6301\u7684\u6807\u7B7E\u8D85\u8FC72\u4E2A\uFF0C\u5DF2\u4FDD\u7559\u539F\u7A3F\uFF0C\u8BF7\u8C03\u6574\u6807\u7B7E');
  return { tags: tags, skippedTags: skippedTags };
}`;
function addTag(index, timeout = 15e3) {
  return `function(ctx) {
    var form = (${ownedForm})(ctx);
    var progress = (${readTagProgress})(ctx, ${index});
    if (JSON.stringify(form.tags) !== JSON.stringify(progress.tags)) throw new Error('B\u7AD9\u6807\u7B7E\u4E0E\u672C\u6B21\u4EFB\u52A1\u4E0D\u4E00\u81F4\uFF0C\u5DF2\u505C\u6B62');
    var vm = document.querySelector('${rootSelector} .video-basic-wrp #tag-container').__vue__;
    if (vm.checkCustomTagLoading || typeof vm.setCustomTag !== 'function') throw new Error('\u6807\u7B7E\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
    var tag = ctx.tags[${index}], expected = progress.tags.concat(tag);
    var toastSelector = '#video-up > .toaster-v2-wrp.error .msg-text';
    var previousToasts = new Set(document.querySelectorAll(toastSelector));
    var reason = '', deadline = Date.now() + ${timeout};
    function readReason() {
      document.querySelectorAll(toastSelector).forEach(function(node) {
        if (previousToasts.has(node)) return;
        var text = node.textContent || '';
        if (text.includes('\u5F53\u524Dtag\u4E3A\u8BDD\u9898\u4E13\u7528\uFF0C\u4E0D\u5141\u8BB8\u81EA\u5B9A\u4E49\u6DFB\u52A0')) reason = 'topic_only';
        else if (text.includes('\u8BE5\u6807\u7B7E\u4E0D\u53EF\u4EE5\u6DFB\u52A0\u4E3A\u81EA\u5B9A\u4E49\u6807\u7B7E')) reason = 'custom_tag_unavailable';
      });
    }
    // Enter \u56DE\u8C03\u4E0D\u8FD4\u56DE\u6821\u9A8C\u8BF7\u6C42\u7684 Promise\uFF1B\u77ED\u6682\u9519\u8BEF\u63D0\u793A\u5FC5\u987B\u5728\u8C03\u7528\u524D\u5F00\u59CB\u89C2\u5BDF\u3002
    return new Promise(function(resolve, reject) {
      var timer, finished = false;
      var observer = new MutationObserver(readReason);
      function finish(error, result) {
        if (finished) return;
        finished = true; observer.disconnect(); clearTimeout(timer);
        if (error) reject(error); else resolve(result);
      }
      function check() {
        try {
          var current = (${ownedForm})(ctx);
          readReason();
          if (!vm.checkCustomTagLoading && JSON.stringify(current.tags) === JSON.stringify(expected)
            && !vm.custom_input_content) return finish(null, { tag: tag, accepted: true });
          if (!vm.checkCustomTagLoading && reason && !vm.custom_input_content
            && JSON.stringify(current.tags) === JSON.stringify(progress.tags)) {
            if (progress.skippedTags.length >= 2) throw new Error('B\u7AD9\u4E0D\u652F\u6301\u7684\u6807\u7B7E\u8D85\u8FC72\u4E2A\uFF0C\u5DF2\u4FDD\u7559\u539F\u7A3F\uFF0C\u8BF7\u8C03\u6574\u6807\u7B7E');
            return finish(null, { tag: tag, accepted: false, reason: reason });
          }
          if (Date.now() >= deadline) {
            throw new Error('B\u7AD9\u6807\u7B7E\u300C' + tag + '\u300D\u5C1A\u672A\u786E\u8BA4\uFF0C\u4E0D\u80FD\u5224\u65AD\u4E3A\u5E73\u53F0\u62D2\u7EDD\uFF1B\u5C1A\u672A\u6295\u7A3F\uFF0C\u539F\u7A3F\u5DF2\u4FDD\u7559\uFF0C\u8BF7\u52FF\u91CD\u65B0\u4E0A\u4F20\u6216\u91CD\u8DD1\u53D1\u5E03');
          }
          timer = setTimeout(check, 200);
        } catch (error) { finish(error); }
      }
      try {
        observer.observe(document.querySelector('#video-up') || document.body, { childList: true, subtree: true, characterData: true });
        // \u4E0E\u8F93\u5165\u6846\u7684 Enter \u76F8\u540C\uFF0C\u53EA\u8C03\u7528\u4E00\u6B21\uFF1B\u540E\u7EED\u89C2\u5BDF\u4EC5\u56DE\u8BFB\uFF0C\u4E0D\u91CD\u8BD5\u6DFB\u52A0\u3002
        Promise.resolve(vm.setCustomTag(tag)).catch(finish);
        check();
      } catch (error) { finish(error); }
    });
  }`;
}
var verifyDefaultCover = `function(ctx) {
  (${ownedForm})(ctx);
  var vm = document.querySelector('${rootSelector} .cover')?.__vue__?.$children?.find(function(x) { return x.coverForEditor; });
  var cover = vm?.coverForEditor;
  if (!vm?.imageEditor_4_3 || !vm?.imageEditor_16_9 || vm.submitDisabled
    || cover.source_4_3 !== 'pick' || cover.source_16_9 !== 'pick'
    || cover.timestamp_4_3 !== 0 || cover.timestamp_16_9 !== 0) {
    throw new Error('\u9ED8\u8BA4\u9996\u5E27\u5C01\u9762\u5C1A\u672A\u5C31\u7EEA\u6216\u5DF2\u7ECF\u53D8\u5316\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  }
}`;
var verifyForm2 = `function(ctx) {
  var form = (${ownedForm})(ctx);
  var progress = (${readTagProgress})(ctx, ctx.tags.length);
  if (form.title !== ctx.title || form.titleInput !== ctx.title) throw new Error('B\u7AD9\u6807\u9898\u56DE\u8BFB\u4E0D\u4E00\u81F4\uFF0C\u5DF2\u505C\u6B62\u6295\u7A3F');
  if (form.desc !== ctx.desc || form.descText !== ctx.desc) throw new Error('B\u7AD9\u7B80\u4ECB\u56DE\u8BFB\u4E0D\u4E00\u81F4\uFF0C\u5DF2\u505C\u6B62\u6295\u7A3F');
  if (!progress.tags.length) throw new Error('B\u7AD9\u5C1A\u65E0\u53EF\u7528\u6807\u7B7E\uFF0C\u5DF2\u4FDD\u7559\u539F\u7A3F\uFF0C\u8BF7\u63D0\u4F9B\u81F3\u5C111\u4E2A\u53EF\u7528\u6807\u7B7E');
  if (JSON.stringify(form.tags) !== JSON.stringify(progress.tags)) throw new Error('B\u7AD9\u6807\u7B7E\u56DE\u8BFB\u4E0D\u4E00\u81F4\uFF0C\u5DF2\u505C\u6B62\u6295\u7A3F');
  if (form.category !== ctx.category || form.statementId !== ctx.statementId) throw new Error('B\u7AD9\u5206\u533A\u6216\u521B\u4F5C\u58F0\u660E\u56DE\u8BFB\u4E0D\u4E00\u81F4\uFF0C\u5DF2\u505C\u6B62\u6295\u7A3F');
  if (!form.coversReady) throw new Error('B\u7AD9\u53CC\u6BD4\u4F8B\u5C01\u9762\u5C1A\u672A\u5C31\u7EEA\uFF0C\u5DF2\u505C\u6B62\u6295\u7A3F');
  if (form.timed || form.inSeason || form.commercial || form.onlySelf) throw new Error('\u5F53\u524D\u7A3F\u4EF6\u5B58\u5728\u989D\u5916\u53D1\u5E03\u8BBE\u7F6E\uFF0C\u8BF7\u5148\u5728\u539F\u9875\u9762\u6838\u5BF9');
  var input = document.querySelector('${selectors.tags}');
  if (input?.value) throw new Error('\u4ECD\u6709\u672A\u786E\u8BA4\u7684\u6807\u7B7E\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  return { tags: progress.tags, skippedTags: progress.skippedTags, category: form.category, statement: ctx.statement };
}`;

// packages/dabi/dabi-publish/bilibili/index.ts
var execute2 = (fn4, description, saveAs) => ({
  action: "execute",
  params: { fn: fn4, ...saveAs ? { saveAs } : {} },
  description
});
var wait2 = (selector, description, text5) => ({
  action: "waitForElement",
  target: { selector, ...text5 ? { text: text5 } : {} },
  timeout: 3e4,
  description
});
var check = () => execute2(ownedForm, "\u6838\u5BF9\u5F53\u524D\u8D26\u53F7\u4E0E\u672C\u6B21\u89C6\u9891");
var bilibiliAutomation = {
  prepareVariables: prepareVariables4,
  validateVariables: validateFiles2,
  responseHandlers: { "bilibili-publish-receipt": parsePublishReceipt4 },
  script: {
    id: "bilibili-video",
    platform: "bilibili",
    name: "B\u7AD9 \xB7 \u89C6\u9891\u6295\u7A3F",
    taskName: "bilibili_publish_video",
    startUrl,
    dedupeWindowMs: 3e5,
    humanize: { typingSpeed: "normal", mouseSpeed: "normal", mistakeRate: 0, extraPauseRate: 0 },
    variables: [
      { key: "video", type: "files", label: "\u4E00\u4E2A\u672C\u673A\u89C6\u9891\uFF08\u5355\u89C6\u9891\u6295\u7A3F\uFF0C\u9ED8\u8BA4\u9996\u5E27\u5C01\u9762\uFF09", accept: videoExtensions.join(","), placeholder: '\u672C\u673A\u771F\u5B9E\u7EDD\u5BF9\u8DEF\u5F84\u6570\u7EC4\uFF0C\u4F8B\u5982 ["/path/video.mp4"]' },
      { key: "title", type: "text", label: "\u6807\u9898\uFF08\u6700\u591A80\u4E2AUTF-16\u5B57\u7B26\uFF09" },
      { key: "category", type: "text", label: "\u6309\u4E3B\u8981\u5185\u5BB9\u9009\u62E9\u9875\u9762\u5206\u533A\uFF1BChatGPT\u3001\u5927\u6A21\u578B\u3001AI\u53D1\u5C55\u53F2\u9009\u4EBA\u5DE5\u667A\u80FD\uFF0C\u6570\u7801\u786C\u4EF6\u9009\u79D1\u6280\u6570\u7801" },
      { key: "tags", type: "text", label: "1\u201310\u4E2A\u76F8\u5173\u6807\u7B7E\u7684JSON\u6570\u7EC4\uFF0C\u6BCF\u4E2A\u6700\u591A20\u5B57\u7B26\uFF1B\u9875\u9762\u9010\u4E2A\u6821\u9A8C\uFF0C\u5141\u8BB8\u8DF3\u8FC7\u6700\u591A2\u4E2A\u4E0D\u652F\u6301\u7684\u6807\u7B7E\uFF0C\u81F3\u5C11\u4FDD\u75591\u4E2A", placeholder: '["ChatGPT","\u4EBA\u5DE5\u667A\u80FD","\u5927\u6A21\u578B"]' },
      { key: "desc", type: "textarea", label: "\u72EC\u7ACB\u7B80\u4ECB\uFF08\u53EF\u9009\uFF0C\u6700\u591A2000\u4E2AUTF-16\u5B57\u7B26\uFF0C\u4E0D\u8FFD\u52A0\u6807\u7B7E\uFF09" },
      { key: "statement", type: "text", label: "\u521B\u4F5C\u58F0\u660E\uFF1Anone \u65E0\u9700\u6807\u6CE8\uFF08\u9ED8\u8BA4\uFF09/ ai / fiction / marketing / opinion" }
    ],
    steps: [
      { action: "assertPageState", timeout: 3e4, description: "\u7B49\u5F85B\u7AD9\u6295\u7A3F\u9875", params: {
        passWhen: [{ type: "exist", selector: `${rootSelector} .video-entrance, ${rootSelector} .video-basic-wrp` }],
        failWhen: [],
        errorCode: "BILIBILI_EDITOR_UNAVAILABLE",
        errorMessage: "B\u7AD9\u6295\u7A3F\u9875\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u68C0\u67E5\u767B\u5F55\u548C\u539F\u9875\u9762"
      } },
      execute2(beginPublish, "\u51C6\u5907\u672C\u6B21\u6295\u7A3F\u5E76\u6838\u5BF9\u5206\u533A", "bilibiliPage"),
      { action: "upload", inputSelector: selectors.upload, value: "{{video}}", description: "\u4E0A\u4F20\u89C6\u9891\u5E76\u7B49\u5F85\u5904\u7406\u5B8C\u6210", params: { verify: {
        mediaType: "video",
        uploadedSelector: selectors.uploaded,
        pendingSelectors: [selectors.pending],
        failureSelectors: [selectors.failed],
        failureTexts: ["\u4E0A\u4F20\u5931\u8D25", "\u8F6C\u7801\u5931\u8D25", "\u4E0A\u4F20\u4E2D\u65AD", "\u683C\u5F0F\u4E0D\u652F\u6301"],
        allowedExtensions: [...videoExtensions],
        maxFiles: 1,
        stabilityMs: 3e3,
        timeout: 6e5,
        pollInterval: 500
      } } },
      wait2(selectors.title, "\u7B49\u5F85\u89C6\u9891\u7F16\u8F91\u8868\u5355"),
      execute2(rememberUpload, "\u6838\u5BF9\u672C\u6B21\u4E0A\u4F20\u7684\u89C6\u9891", "bilibiliUpload"),
      execute2(selectTitle, "\u9009\u4E2D\u81EA\u52A8\u586B\u5165\u7684\u89C6\u9891\u6807\u9898"),
      { action: "type", target: { selector: selectors.title }, noClick: true, value: "{{title}}", description: "\u586B\u5199\u5B8C\u6574\u6807\u9898" },
      execute2(fillDescription, "\u586B\u5199\u72EC\u7ACB\u89C6\u9891\u7B80\u4ECB"),
      check(),
      { action: "click", target: { selector: selectors.cover, text: "\u6DFB\u52A0\u5C01\u9762" }, description: "\u6253\u5F00\u9ED8\u8BA4\u5C01\u9762" },
      wait2(selectors.coverConfirm, "\u7B49\u5F85\u53CC\u6BD4\u4F8B\u5C01\u9762\u5C31\u7EEA", "\u5B8C\u6210"),
      execute2(verifyDefaultCover, "\u6838\u5BF9\u53CC\u6BD4\u4F8B\u9996\u5E27\u5C01\u9762"),
      { action: "click", target: { selector: selectors.coverConfirm, text: "\u5B8C\u6210" }, description: "\u786E\u8BA4\u9ED8\u8BA4\u9996\u5E27\u5C01\u9762" },
      execute2(waitForForm("form => form.coversReady", "\u53CC\u6BD4\u4F8B\u5C01\u9762\u5C1A\u672A\u56DE\u586B\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762", 6e4), "\u7B49\u5F85\u53CC\u6BD4\u4F8B\u5C01\u9762\u56DE\u586B"),
      check(),
      { action: "click", target: { selector: selectors.statement }, description: "\u6253\u5F00\u521B\u4F5C\u58F0\u660E" },
      wait2(selectors.statementOption, "\u7B49\u5F85\u521B\u4F5C\u58F0\u660E\u9009\u9879", "{{statementLabel}}"),
      { action: "click", target: { selector: selectors.statementOption, text: "{{statementLabel}}" }, description: "\u9009\u62E9\u521B\u4F5C\u58F0\u660E" },
      check(),
      { action: "click", target: { selector: selectors.category }, description: "\u6253\u5F00\u89C6\u9891\u5206\u533A" },
      wait2(selectors.categoryOption, "\u7B49\u5F85\u89C6\u9891\u5206\u533A\u9009\u9879", "{{category}}"),
      { action: "click", target: { selector: selectors.categoryOption, text: "{{category}}" }, description: "\u9009\u62E9\u89C6\u9891\u5206\u533A" },
      // 最多十个已有标签，每次移除后等待 Vue 回填，不并发覆盖父组件更新。
      ...Array.from({ length: 10 }, () => [
        execute2(removeFirstTag, "\u6574\u7406\u81EA\u52A8\u5E26\u5165\u7684\u6807\u7B7E", "tagRemoval"),
        { ...execute2(waitForForm("(form, ctx) => form.tags.length < ctx.execute_tagRemoval", "\u539F\u6807\u7B7E\u5C1A\u672A\u79FB\u9664\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762"), "\u7B49\u5F85\u6807\u7B7E\u79FB\u9664"), when: "execute_tagRemoval" }
      ]).flat(),
      ...Array.from({ length: 10 }, (_, index) => ({ ...execute2(addTag(index), "\u6DFB\u52A0\u5E76\u786E\u8BA4\u672C\u6B21\u89C6\u9891\u6807\u7B7E", `bilibiliTagResult${index}`), when: `bilibiliTag${index}` })),
      execute2(verifyForm2, "\u56DE\u8BFB\u89C6\u9891\u3001\u5C01\u9762\u3001\u6587\u6848\u548C\u53D1\u5E03\u8BBE\u7F6E", "bilibiliForm"),
      {
        action: "activateAndWaitForResponse",
        target: { selector: selectors.submit, text: "\u7ACB\u5373\u6295\u7A3F" },
        timeout: 12e4,
        description: "\u6295\u7A3F\u4E00\u6B21\u5E76\u6838\u5B9E\u5E73\u53F0\u53D7\u7406\u7ED3\u679C",
        params: {
          activation: "mouseClickWithFallback",
          customTarget: { disabledSelector: selectors.submitDisabled },
          urlPattern: "https://member.bilibili.com/x/vu/web/add/v3*",
          successPath: "code",
          successEquals: 0,
          requiredPaths: ["data.aid", "data.bvid"],
          saveAs: "publishReceipt",
          responseHandler: "bilibili-publish-receipt"
        }
      }
    ]
  }
};

// packages/dabi/dabi-publish/weibo/input.ts
var imageExtensions = [".jpg", ".jpeg", ".png", ".gif"];
var videoExtensions2 = [".mp4", ".m4v", ".mov", ".webm", ".mkv", ".flv"];
var invalid2 = (message) => {
  throw publishError("WEIBO_INVALID_INPUT", message);
};
function weightedLength(value) {
  let length = 0;
  for (let i = 0; i < value.length; i++) length += value.charCodeAt(i) <= 255 ? 0.5 : 1;
  return Math.ceil(length);
}
function string(value, label) {
  if (value == null) return "";
  if (typeof value !== "string" || value.includes("\0")) invalid2(`${label}\u8BF7\u4F7F\u7528\u4E0D\u542B\u7A7A\u5B57\u7B26\u7684\u6587\u672C`);
  return value.replace(/\r\n?/gu, "\n");
}
function prepare(kind, variables) {
  if (variables.mode !== void 0 && variables.mode !== "publish") {
    throw publishError("WEIBO_LEGACY_PREPARE_UNSUPPORTED", "\u5F53\u524D\u5FAE\u535A\u80FD\u529B\u53EA\u652F\u6301\u4E00\u6B21\u5B8C\u6210\u53D1\u5E03\uFF0C\u4E0D\u652F\u6301\u65E7\u7248\u53EA\u51C6\u5907\u65B9\u5F0F\u3002\u8BF7\u91CD\u65B0\u8BFB\u53D6\u8FBE\u6BD4\u53D1\u5E03\u6280\u80FD\u548C\u80FD\u529B\u53C2\u6570\uFF1B\u7528\u6237\u5DF2\u8981\u6C42\u53D1\u5E03\u65F6\u79FB\u9664\u65E7\u6A21\u5F0F\u53C2\u6570\uFF0C\u4EC5\u9884\u89C8\u65F6\u5728\u5BF9\u8BDD\u4E2D\u5C55\u793A\u6587\u6848\uFF0C\u4E0D\u542F\u52A8\u53D1\u5E03\u4EFB\u52A1\u3002\u672C\u6B21\u672A\u521B\u5EFA\u4EFB\u52A1\u6216\u64CD\u4F5C\u9875\u9762\u3002");
  }
  const text5 = string(variables.text, "\u5FAE\u535A\u6587\u6848");
  const title4 = string(variables.title, "\u6807\u9898");
  const summary = string(variables.summary, "\u5BFC\u8BED");
  const body = string(variables.body, "\u6587\u7AE0\u6B63\u6587");
  let rawTopics = variables.topics ?? [];
  if (typeof rawTopics === "string") {
    try {
      rawTopics = JSON.parse(rawTopics);
    } catch {
      invalid2("\u8BDD\u9898\u8BF7\u63D0\u4F9B\u4E0D\u5E26\u4E95\u53F7\u7684\u6587\u672C\u6570\u7EC4");
    }
  }
  if (!Array.isArray(rawTopics) || rawTopics.length > 6 || rawTopics.some((topic) => typeof topic !== "string" || !/^[\w\u4e00-\u9fa5-]{1,20}$/u.test(topic)) || new Set(rawTopics).size !== rawTopics.length) {
    invalid2("\u672C\u80FD\u529B\u6BCF\u6B21\u6DFB\u52A0\u81F3\u591A6\u4E2A\u4E0D\u91CD\u590D\u8BDD\u9898\uFF0C\u6BCF\u4E2A1\u201320\u5B57\u7B26\uFF0C\u4F7F\u7528\u4E2D\u6587\u3001\u5B57\u6BCD\u3001\u6570\u5B57\u3001\u4E0B\u5212\u7EBF\u6216\u77ED\u6A2A\u7EBF\uFF0C\u4E0D\u5E26\u4E95\u53F7");
  }
  const topics = rawTopics;
  if (topics.some((topic) => text5.includes(`#${topic}#`))) invalid2("\u6587\u6848\u4E2D\u5DF2\u6709\u76F8\u540C\u8BDD\u9898\uFF0C\u8BF7\u52FF\u5728\u8BDD\u9898\u53C2\u6570\u4E2D\u91CD\u590D\u6DFB\u52A0");
  const caption = kind === "article" && !text5 ? `\u53D1\u5E03\u4E86\u5934\u6761\u6587\u7AE0\uFF1A\u300A${title4}\u300B` : text5;
  const finalText = caption + (topics.length ? (caption ? "\n" : "") + topics.map((t) => `#${t}# `).join("") : "");
  if (!finalText.trim()) invalid2("\u8BF7\u63D0\u4F9B\u5FAE\u535A\u6587\u6848\u6216\u8BDD\u9898");
  if (kind === "article" ? finalText.length > 2e3 : weightedLength(finalText) > 1e4) invalid2("\u5FAE\u535A\u6587\u6848\u8FC7\u957F\uFF0C\u8BF7\u7F29\u77ED\u540E\u518D\u586B\u5199");
  if (kind === "article" || kind === "video") {
    const limit = kind === "video" ? 30 : 32;
    if (!title4.trim() || title4.includes("\n") || weightedLength(title4) > limit) invalid2(`\u6807\u9898\u4E0D\u80FD\u4E3A\u7A7A\u3001\u4E0D\u80FD\u6362\u884C\uFF0C\u6700\u591A${limit}\u4E2A\u9875\u9762\u8BA1\u6570\u5355\u4F4D`);
  } else if (title4 || body || summary) invalid2("\u56FE\u7247\u548C\u7EAF\u6587\u5B57\u5FAE\u535A\u53EA\u4F7F\u7528\u6587\u6848\u53CA\u8BDD\u9898\uFF0C\u4E0D\u586B\u5199\u72EC\u7ACB\u6807\u9898\u3001\u5BFC\u8BED\u6216\u6587\u7AE0\u6B63\u6587");
  if (kind === "article") {
    if (!body.trim()) invalid2("\u8BF7\u63D0\u4F9B\u6587\u7AE0\u6B63\u6587\uFF0C\u5F53\u524D\u652F\u6301\u4FDD\u7559\u6BB5\u843D\u7684\u7EAF\u6587\u672C");
    if (summary.includes("\n") || weightedLength(summary) > 44) invalid2("\u6587\u7AE0\u5BFC\u8BED\u4E0D\u80FD\u6362\u884C\uFF0C\u6700\u591A44\u4E2A\u9875\u9762\u8BA1\u6570\u5355\u4F4D");
  } else if (body || summary) invalid2("\u53EA\u6709\u5934\u6761\u6587\u7AE0\u4F7F\u7528\u6B63\u6587\u548C\u5BFC\u8BED\u53C2\u6570");
  for (const key of ["scheduleTime", "category", "collection", "relatedVideo", "highlights", "statement", "html"]) {
    if (variables[key] != null && variables[key] !== "") invalid2("\u5F53\u524D\u5FAE\u535A\u80FD\u529B\u4FDD\u6301\u9875\u9762\u9644\u52A0\u8BBE\u7F6E\uFF0C\u4E0D\u652F\u6301\u5B9A\u65F6\u3001\u5206\u7C7B\u3001\u58F0\u660E\u6216\u9644\u52A0\u7F16\u8F91\u53C2\u6570");
  }
  for (const key of ["images", "video", "cover"]) {
    if (key !== (kind === "image" ? "images" : kind === "video" ? "video" : kind === "article" ? "cover" : "") && variables[key] != null && variables[key] !== "" && !(Array.isArray(variables[key]) && variables[key].length === 0)) {
      invalid2("\u5F53\u524D\u53D1\u5E03\u7C7B\u578B\u4E0D\u80FD\u6DF7\u5165\u5176\u4ED6\u7C7B\u578B\u7684\u7D20\u6750");
    }
  }
  const result = {
    ...variables,
    title: title4,
    summary,
    body,
    text: caption,
    topics: [...topics],
    weiboKind: kind,
    weiboFinalText: finalText,
    ...Object.fromEntries(Array.from({ length: 6 }, (_, i) => [`weiboTopic${i}`, topics[i] ?? ""]))
  };
  delete result.mode;
  delete result.weiboSubmit;
  return result;
}
function validateFiles3(kind, variables) {
  if (kind === "text") return;
  const key = kind === "image" ? "images" : kind === "video" ? "video" : "cover";
  const files2 = variables[key];
  const extensions = kind === "video" ? videoExtensions2 : imageExtensions;
  if (!Array.isArray(files2) || files2.length < 1 || files2.length > (kind === "image" ? 18 : 1) || files2.some((file2) => typeof file2 !== "string" || !file2.trim() || !extensions.includes(file2.slice(file2.lastIndexOf(".")).toLowerCase())) || new Set(files2).size !== files2.length) {
    throw publishError("INVALID_FILE_INPUT", kind === "image" ? "\u8BF7\u63D0\u4F9B1\u201318\u5F20\u4E0D\u91CD\u590D\u7684JPG\u3001PNG\u6216GIF\u672C\u673A\u56FE\u7247\u8DEF\u5F84" : kind === "video" ? "\u8BF7\u63D0\u4F9B\u4E00\u4E2A\u652F\u6301\u683C\u5F0F\u7684\u672C\u673A\u89C6\u9891\u8DEF\u5F84" : "\u8BF7\u63D0\u4F9B\u4E00\u5F20JPG\u3001PNG\u6216GIF\u672C\u673A\u6587\u7AE0\u5C01\u9762\u8DEF\u5F84");
  }
}

// packages/dabi/dabi-publish/weibo/receipt.ts
var record6 = (v) => !!v && typeof v === "object" && !Array.isArray(v);
var unknown = () => {
  throw publishError("PUBLISH_RESULT_UNKNOWN", "\u5FAE\u535A\u53D1\u5E03\u7ED3\u679C\u5C1A\u672A\u786E\u8BA4\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762\u548C\u53D1\u5E03\u8BB0\u5F55\uFF0C\u4E0D\u8981\u91CD\u590D\u63D0\u4EA4");
};
function object({ status, body }) {
  if (!Number.isFinite(status) || status < 200 || status >= 300 || !record6(body)) return unknown();
  return body;
}
function parsePostReceipt(receipt) {
  const body = object(receipt);
  if (record6(body.data) && body.data.verify || body.error_type === "none" || body.task_state) return unknown();
  if (body.ok === 0) throw publishError("PUBLISH_REJECTED", "\u5FAE\u535A\u672A\u63A5\u53D7\u672C\u6B21\u53D1\u5E03\uFF0C\u8BF7\u67E5\u770B\u539F\u9875\u9762\u63D0\u793A");
  if (body.ok !== 1 || body.error || !record6(body.data)) return unknown();
  const id = body.data.idstr;
  if (typeof id !== "string" || !/^\d+$/u.test(id)) return unknown();
  return { accepted: true, postId: id };
}
function parseArticleReceipt(receipt) {
  const body = object(receipt);
  if (body.code !== "100000" && body.code !== 1e5 && body.code !== "A00006") {
    return unknown();
  }
  if (body.verify || record6(body.data) && (body.data.verify || body.data.verify_url)) return unknown();
  return { accepted: true };
}

// packages/dabi/dabi-publish/weibo/browser.ts
var helpers = String.raw`
const fail = (message, code = 'WEIBO_PAGE_CHANGED') => { const e = new Error(message); e.errorCode = code; throw e; };
const visible = el => !!el && el.isConnected && typeof el.getBoundingClientRect === 'function' && el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height > 0 && getComputedStyle(el).visibility !== 'hidden' && getComputedStyle(el).display !== 'none';
const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const one = (items, label) => { if (items.length !== 1) fail(label + '尚未就绪或无法唯一确认，请检查原页面'); return items[0]; };
const mark = (el, key) => { all('[data-dabi-weibo-' + key + ']').forEach(x => x.removeAttribute('data-dabi-weibo-' + key)); el.setAttribute('data-dabi-weibo-' + key, ''); return el; };
const components = () => {
  const result = [], seen = new Set();
  const walk = v => {
    if (!v || typeof v !== 'object' || seen.has(v) || seen.size > 10000) return;
    seen.add(v);
    if (v.component) { result.push(v.component); walk(v.component.subTree); }
    if (Array.isArray(v.children)) v.children.forEach(walk);
    if (v.suspense) walk(v.suspense.activeBranch);
  };
  walk(document.querySelector('#app')?._vnode); return result;
};
const stores = () => document.querySelector('#app')?.__vue_app__?.config?.globalProperties?.$pinia?._s;
const account = () => { const id = location.hostname === 'card.weibo.com' ? stores()?.get('editor-config')?.uid : window.$CONFIG?.uid; if (!id) fail('请先登录微博', 'AUTH_REQUIRED'); return String(id); };
const root = () => one(all('[data-dabi-weibo-root]').filter(visible), '本次编辑区域');
const owned = () => {
  const el = root(), saved = ctx.execute_weiboPage;
  if (!saved || el.__dabiWeibo !== saved.key || account() !== saved.account) fail('账号或编辑页面已变化，请检查原任务');
  return el;
};
const bind = el => { mark(el, 'root'); const key = crypto.randomUUID(); el.__dabiWeibo = key; return { key, account: account() }; };
const publisher = el => one(components().filter(c => c.data && 'preUpdate' in c.data && 'pic_id' in c.data && el.contains(c.proxy?.$refs?.form?.$el)), '微博文案组件').proxy;
const field = p => { const el = p.$refs.form.$refs.form; if (!(el instanceof HTMLTextAreaElement) || !visible(el)) fail('微博文案框尚未就绪'); return el; };
const setText = (el, value) => {
  if (!visible(el) || el.disabled || el.readOnly) fail('输入框当前不可编辑');
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
};
const basename = path => path.split(/[\\/]/).pop();
// Electron CDP 回传会重排对象键；只忽略对象键顺序，数组次序与字段值仍严格比较。
const comparable = value => JSON.stringify(value, (_key, item) => item && typeof item === 'object' && !Array.isArray(item)
  ? Object.fromEntries(Object.keys(item).sort().map(key => [key, item[key]])) : item);
const same = (a, b) => comparable(a) === comparable(b);
// CDP returnByValue 会把 Vue Proxy 数组/对象回传为 {}；先在页面内生成普通快照。
const postSettings = p => JSON.parse(JSON.stringify({ visible: p.visible, sgid: p.sgid, schedule: p.schedule_timestamp, scheduleId: p.schedule_id,
  statement: p.mblog_statement, required: p.selectedDeclarationRequired, optional: p.selectedDeclarationOptional,
  reprint: p.declarationReprintSource, position: p.position, vote: p.vote, share: p.share_id }));
const noOtherMedia = p => {
  if (p.ispost || p.editData && Object.keys(p.editData).length || p.preUpdate
    || p.schedule_timestamp || p.schedule_id || p.media && Object.keys(p.media).length || p.blog_audio) fail('当前稿件含有其他内容或发布设置，请保留原页面检查');
};
const postImages = (p, expected, originals) => {
  const list = p.$refs.image?.upload_list;
  if (!Array.isArray(list)) fail('无法读取本次图片上传状态');
  if (list.length !== expected.length) return null;
  // 页面 change 将原始 File 放入 upload_list，图片上传成功后仍保留；不能只比文件名。
  if (!Array.isArray(originals) || originals.length !== expected.length
    || !list.every((item, i) => item.file === originals[i] && item.file?.name === basename(expected[i])
      && item.file.size > 0 && item.file.size <= 30 * 1024 * 1024)) fail('图片清单、顺序或大小与本次任务不符');
  if (list.some(x => x.status !== 3 || !x.pid || !/^https:\/\//.test(x.url))) return null;
  if (!Array.isArray(p.pic_id) || !same(p.pic_id.map(x => x.pid), list.map(x => x.pid))) return null;
  return list.map(x => ({ name: x.file.name, size: x.file.size, pid: x.pid }));
};
const button = (scope, label) => one(all('button', scope).filter(x => visible(x) && x.textContent.trim() === label), label + '按钮');
const bindUpload = (el, input, expected, maxSize) => {
  if (!input || input.disabled || input.type !== 'file') fail('上传入口尚未就绪');
  mark(input, 'upload');
  el.__dabiWeiboFiles = null;
  input.addEventListener('change', () => {
    const originals = Array.from(input.files || []);
    const files = originals.map(f => ({ name: f.name, size: f.size, lastModified: f.lastModified }));
    const previous = el.__dabiWeiboFiles;
    el.__dabiWeiboFiles = { changes: (previous?.changes || 0) + 1, files, originals,
      valid: files.length === expected.length && files.every((f, i) => f.name === basename(expected[i]) && f.size > 0 && f.size <= maxSize) };
  }, { capture: true });
};
const injected = el => { const info = el.__dabiWeiboFiles; if (!info || !info.valid || info.changes !== 1) fail('本次上传的文件不完整、超限或已被替换，请检查原页面'); return info.files; };
`;
var script = (body) => `function(ctx) { ${helpers}
${body}
 }`;
function poll(body, message, timeout = 3e4) {
  return script(`return new Promise((resolve, reject) => {
    const end = Date.now() + ${timeout}; let last = '', stable = 0;
    const read = () => { try {
      const value = (() => { ${body} })();
      const json = JSON.stringify(value);
      if (value && json === last) stable++; else stable = 0;
      last = json;
      if (value && stable >= 2) return resolve(value);
      if (Date.now() >= end) fail(${JSON.stringify(message)}, 'WEIBO_NOT_READY');
      setTimeout(read, 300);
    } catch (e) { reject(e); } }; read();
  });`);
}

// packages/dabi/dabi-publish/weibo/composer.ts
var openMenu = script(`
  account();
  if (all('.woo-modal-main').some(x => visible(x) && x.textContent.includes('\u5FEB\u6377\u53D1\u5E03'))) return;
  const direct = all('[role="navigation"] button[title="\u53D1\u5FAE\u535A"]').filter(visible);
  if (direct.length === 1) { direct[0].click(); return; }
  const expand = one(all('[role="navigation"] button[title="\u5C55\u5F00"]').filter(visible), '\u53D1\u5FAE\u535A\u5165\u53E3');
  expand.click();
`);
var openComposer = script(`
  account();
  if (all('.woo-modal-main').some(x => visible(x) && x.textContent.includes('\u5FEB\u6377\u53D1\u5E03'))) return;
  button(document, '\u53D1\u5FAE\u535A').click();
`);
var beginComposer = script(`
  const el = one(all('.woo-modal-main').filter(x => visible(x) && x.textContent.includes('\u5FEB\u6377\u53D1\u5E03')), '\u5FEB\u6377\u53D1\u5E03');
  const p = publisher(el); noOtherMedia(p);
  if (field(p).value || p.content || p.pic_id?.length || p.$refs.image?.upload_list?.length) fail('\u5F53\u524D\u5FEB\u6377\u53D1\u5E03\u5DF2\u6709\u5185\u5BB9\uFF0C\u8BF7\u4FDD\u7559\u539F\u7A3F\uFF0C\u4E0D\u8981\u8986\u76D6', 'WEIBO_EXISTING_DRAFT');
  const result = bind(el);
  result.settings = postSettings(p);
  if (ctx.weiboKind === 'image') {
    if (!Number.isInteger(p.$refs.image?.fileCount)) fail('\u65E0\u6CD5\u8BFB\u53D6\u5F53\u524D\u56FE\u7247\u4E0A\u4F20\u5BB9\u91CF');
    if (p.$refs.image.fileCount < ctx.images.length) fail('\u5F53\u524D\u8D26\u53F7\u53EF\u4E0A\u4F20\u7684\u56FE\u7247\u6570\u91CF\u4E0D\u8DB3');
    bindUpload(el, one(all('input[type=file]', p.$refs.image.$el), '\u56FE\u7247\u4E0A\u4F20\u5165\u53E3'), ctx.images, 30 * 1024 * 1024);
  }
  return result;
`);
var waitImages = poll(`const el = owned(); injected(el); return postImages(publisher(el), ctx.images, el.__dabiWeiboFiles.originals);`, "\u56FE\u7247\u5C1A\u672A\u5168\u90E8\u4E0A\u4F20\u6210\u529F\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762\uFF0C\u4E0D\u80FD\u5FFD\u7565\u5931\u8D25\u56FE\u7247", 3e5);
var fillCaption = script(`
  const el = owned(), p = publisher(el); noOtherMedia(p);
  if (p.content || field(p).value) fail('\u7B49\u5F85\u7D20\u6750\u65F6\u6587\u6848\u5DF2\u53D8\u5316\uFF0C\u4E0D\u80FD\u8986\u76D6\u65B0\u5185\u5BB9');
  setText(field(p), ctx.text);
`);
function startTopic(index) {
  return script(`
    const el = owned(), p = publisher(el), input = field(p);
    const previous = ctx.text + (${index} ? (ctx.text ? '\\n' : '') + ctx.topics.slice(0, ${index}).map(t => '#' + t + '# ').join('') : '');
    if (input.value !== previous || p.content !== previous) fail('\u5FAE\u535A\u6587\u6848\u5DF2\u53D8\u5316\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
    const value = previous + (${index} === 0 && previous ? '\\n' : '') + '#' + ctx.topics[${index}];
    setText(input, value); input.focus(); input.setSelectionRange(value.length, value.length);
    input.dispatchEvent(new KeyboardEvent('keyup', { key: ctx.topics[${index}].slice(-1), bubbles: true }));
  `);
}
function waitTopic(index) {
  return poll(`
    const p = publisher(owned()), form = p.$refs.form, suggest = form.$refs.suggest;
    if (form.suggest?.type !== '#' || form.suggest?.word !== ctx.topics[${index}]) return null;
    if (suggest?.act_type !== '#' || !visible(suggest.$el)) return null;
    return Array.isArray(suggest.list) && suggest.list.some(x => x === ctx.topics[${index}] || x?.topic === ctx.topics[${index}]) ? true : null;
  `, "\u672A\u627E\u5230\u5B8C\u5168\u4E00\u81F4\u7684\u8BDD\u9898\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762\uFF1B\u4E0D\u4F1A\u66FF\u6362\u4E3A\u5176\u4ED6\u63A8\u8350\u8BDD\u9898");
}
function markTopic(index) {
  return script(`
    const form = publisher(owned()).$refs.form, suggest = form.$refs.suggest;
    if (form.suggest?.type !== '#' || form.suggest?.word !== ctx.topics[${index}] || suggest?.act_type !== '#' || !visible(suggest.$el)) fail('\u8BDD\u9898\u641C\u7D22\u72B6\u6001\u5DF2\u53D8\u5316');
    if (!Array.isArray(suggest.list)) fail('\u8BDD\u9898\u5019\u9009\u4ECD\u5728\u66F4\u65B0\uFF0C\u8BF7\u4FDD\u7559\u539F\u9875\u9762');
    const names = suggest.list.map(x => typeof x === 'string' ? x : x?.topic);
    const items = all('[class*="_item_"]', suggest.$el);
    // \u5B98\u65B9\u5019\u9009\u7684\u672B\u5C3E\u53EF\u80FD\u542B\u7A7A\u683C/FEFF\uFF1Btrim \u4F1A\u628A\u4E0D\u540C\u8BDD\u9898\u5408\u5E76\u6210\u591A\u4E2A\u540C\u540D\u9879\u3002
    // \u6309\u5F53\u524D\u7EC4\u4EF6\u7684\u539F\u59CB\u5217\u8868\u9010\u9879\u7ED1\u5B9A\u6E32\u67D3\u884C\uFF0C\u4E0D\u731C\u7B2C\u4E00\u4E2A\u5019\u9009\uFF0C\u4E5F\u4E0D\u88C1\u526A\u8BDD\u9898\u8EAB\u4EFD\u3002
    if (!Array.isArray(names) || items.length !== names.length || !items.every((x, i) => x.textContent === names[i])) fail('\u8BDD\u9898\u5019\u9009\u4ECD\u5728\u66F4\u65B0\uFF0C\u8BF7\u4FDD\u7559\u539F\u9875\u9762');
    const matches = names.map((name, i) => name === ctx.topics[${index}] ? i : -1).filter(i => i >= 0);
    const selected = items[one(matches, '\u6307\u5B9A\u8BDD\u9898')];
    if (!visible(selected)) fail('\u6307\u5B9A\u8BDD\u9898\u5C1A\u672A\u663E\u793A\uFF0C\u8BF7\u4FDD\u7559\u539F\u9875\u9762');
    mark(selected, 'topic');
  `);
}
function verifyTopic(index) {
  return poll(`
    const p = publisher(owned());
    const expected = ctx.text + (ctx.text ? '\\n' : '') + ctx.topics.slice(0, ${index + 1}).map(t => '#' + t + '# ').join('');
    return field(p).value === expected && p.content === expected ? true : null;
  `, "\u672C\u6B21\u8BDD\u9898\u5C1A\u672A\u5B8C\u6574\u56DE\u586B\uFF0C\u8BF7\u4FDD\u7559\u539F\u9875\u9762\uFF1B\u4E0D\u4F1A\u7EE7\u7EED\u6DFB\u52A0\u540E\u7EED\u8BDD\u9898");
}
var verifyCaption = poll(`
  const el = owned(), p = publisher(el); noOtherMedia(p);
  if (field(p).value !== ctx.weiboFinalText || p.content !== ctx.weiboFinalText) return null;
  if (!Number.isFinite(p.formCount?.count) || p.formCount.count < 0 || !Number.isFinite(p.formCount?.maxcount) || p.formCount.maxcount <= 0) fail('\u65E0\u6CD5\u8BFB\u53D6\u5F53\u524D\u5FAE\u535A\u6587\u6848\u7684\u5B57\u6570\u9650\u5236');
  if (p.formCount.count > p.formCount.maxcount) fail('\u5FAE\u535A\u6587\u6848\u8D85\u8FC7\u5F53\u524D\u8D26\u53F7\u7684\u5B57\u6570\u9650\u5236');
  if (!same(postSettings(p), ctx.execute_weiboPage.settings)) fail('\u5FAE\u535A\u53EF\u89C1\u8303\u56F4\u6216\u9644\u52A0\u8BBE\u7F6E\u5DF2\u53D8\u5316\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  if (ctx.weiboKind === 'image') {
    injected(el); const images = postImages(p, ctx.images, el.__dabiWeiboFiles.originals);
    if (!images || !same(images, ctx.execute_weiboUpload)) fail('\u56FE\u7247\u5C1A\u672A\u5168\u90E8\u5B8C\u6210\u6216\u5DF2\u7ECF\u53D8\u5316');
  } else if (p.pic_id?.length || p.$refs.image?.upload_list?.length) fail('\u7EAF\u6587\u5B57\u6216\u89C6\u9891\u5FAE\u535A\u6DF7\u5165\u4E86\u56FE\u7247');
  return true;
`, "\u5FAE\u535A\u6587\u6848\u5C1A\u672A\u5B8C\u6574\u56DE\u586B\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762");
var readyPost = script(`
  const el = owned(), p = publisher(el); noOtherMedia(p);
  if (field(p).value !== ctx.weiboFinalText || p.content !== ctx.weiboFinalText || !same(postSettings(p), ctx.execute_weiboPage.settings)) fail('\u5F85\u53D1\u5E03\u6587\u6848\u6216\u8BBE\u7F6E\u5DF2\u53D8\u5316');
  if (ctx.weiboKind === 'image') {
    injected(el); const images = postImages(p, ctx.images, el.__dabiWeiboFiles.originals);
    if (!images || !same(images, ctx.execute_weiboUpload)) fail('\u5F85\u53D1\u5E03\u56FE\u7247\u5DF2\u53D8\u5316\u6216\u5C1A\u672A\u5168\u90E8\u5B8C\u6210');
  } else if (p.pic_id?.length || p.$refs.image?.upload_list?.length) fail('\u5F53\u524D\u7A3F\u4EF6\u6DF7\u5165\u4E86\u56FE\u7247');
  const submit = button(el, ctx.weiboKind === 'video' ? '\u53D1\u5E03' : '\u53D1\u9001');
  if (submit.disabled || p.doneDisabled || p.statementConfigLoading) fail('\u5FAE\u535A\u6682\u4E0D\u80FD\u53D1\u5E03\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762\u63D0\u793A');
  if (p.statementRequired && !p.selectedDeclarationRequired) fail('\u9875\u9762\u8981\u6C42\u9009\u62E9\u5185\u5BB9\u58F0\u660E\uFF0C\u8BF7\u5148\u5904\u7406\u539F\u9875\u9762');
  mark(submit, 'submit');
  return { ready: true, kind: ctx.weiboKind, topics: ctx.topics.length };
`);

// packages/dabi/dabi-publish/weibo/video.ts
var videoHelpers = String.raw`
const uploader = el => one(components().filter(c => c.data && 'wbUploader' in c.data && 'uploadProgress' in c.data && el.contains(c.proxy?.$el)), '视频上传组件').proxy;
const payload = el => { const p = publisher(el); if (typeof p.set?.getSuccessData !== 'function') fail('视频编辑数据尚未就绪'); return p.set.getSuccessData(); };
const videoSettings = data => {
  const copy = JSON.parse(JSON.stringify(data)); delete copy.titles;
  if (copy.contribution) delete copy.contribution.type;
  if (copy.homemade) delete copy.homemade.type;
  return copy;
};
const videoReady = el => {
  const u = uploader(el), p = publisher(el);
  const originals = el.__dabiWeiboFiles?.originals;
  const queue = u.wbUploader.fileList;
  // 官方上传器校验成功后从队列移除文件，但currFile仍保留本次File及媒体数据。
  if (!originals || u.wbUploader.currFile !== originals[0] || !Array.isArray(queue) || queue.length > 1
    || queue.length === 1 && queue[0] !== originals[0]) fail('当前视频文件已变化，请保留原页面检查');
  if (u.status !== 'success' || u.uploadProgress !== 100 || p.sendDesc !== '发布' || p.set?.autoPublish || p.set?.publish !== true) return null;
  const data = payload(el);
  if (!data.media_id || !data.covers?.length || data.covers.some(x => !x.pid || !/^https?:\/\//.test(x.url))) return null;
  return data;
};
`;
var run = (body) => script(videoHelpers + body);
var waitVideoEntry = poll(videoHelpers + `
  const c = components().find(c => c.type?.__name === 'VideoPublish');
  if (!c?.subTree.el?.querySelectorAll) return null;
  const matches = components().filter(x => x.data && 'wbUploader' in x.data && 'uploadProgress' in x.data && c.subTree.el.contains(x.proxy?.$el));
  if (matches.length !== 1) return null;
  const u = matches[0].proxy;
  return typeof u.wbUploader?.on === 'function' && all('button', u.$el).some(x => x.id === u.id && visible(x) && !x.disabled) ? true : null;
`, "\u89C6\u9891\u4E0A\u4F20\u5165\u53E3\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762");
var beginVideo = run(`
  if (location.origin !== 'https://weibo.com' || location.pathname !== '/upload/channel' || location.search) fail('\u8BF7\u4F7F\u7528\u6807\u51C6\u5FAE\u535A\u89C6\u9891\u53D1\u5E03\u5165\u53E3');
  const c = one(components().filter(c => c.type?.__name === 'VideoPublish'), '\u89C6\u9891\u53D1\u5E03\u9875');
  const el = c.subTree.el, u = uploader(el), p = publisher(el);
  noOtherMedia(p);
  if (p.set?.autoPublish) fail('\u5F53\u524D\u89C6\u9891\u9875\u5DF2\u542F\u7528\u81EA\u52A8\u53D1\u5E03\uFF0C\u8BF7\u4FDD\u7559\u539F\u9875\u9762\u68C0\u67E5');
  if (!u.wbUploader || u.status !== 'upload' || u.fileSize || u.uploadProgress || p.content || p.pic_id?.length
    || all('input[type=text],textarea', el).some(x => x.value)) fail('\u5F53\u524D\u89C6\u9891\u9875\u5DF2\u6062\u590D\u4E86\u7A3F\u4EF6\u6216\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u4FDD\u7559\u539F\u5185\u5BB9', 'WEIBO_EXISTING_DRAFT');
  const result = bind(el); result.settings = postSettings(p);
  const limit = Number(u.maxFileSize);
  if (!Number.isFinite(limit) || limit <= 0) fail('\u65E0\u6CD5\u786E\u8BA4\u5F53\u524D\u89C6\u9891\u5927\u5C0F\u9650\u5236');
  if (typeof u.wbUploader.on !== 'function') fail('\u89C6\u9891\u4E0A\u4F20\u5668\u5C1A\u672A\u5C31\u7EEA');
  mark(one(all('button', u.$el).filter(x => x.id === u.id && visible(x) && !x.disabled), '\u89C6\u9891\u4E0A\u4F20\u6309\u94AE'), 'upload');
  // \u5B98\u65B9\u6309\u94AE\u521B\u5EFA\u672A\u6302\u8F7D\u5230DOM\u7684\u4E34\u65F6input\uFF1B\u516C\u5F00upload\u62E6\u622A\u539F\u751F\u9009\u62E9\u5668\uFF0CbeforeInit\u53EA\u8BB0\u5F55\u672C\u6B21File\u3002
  el.__dabiWeiboFiles = null;
  u.wbUploader.on('beforeInit', () => {
    const originals = Array.from(u.wbUploader.fileList || []);
    const files = originals.map(f => ({ name: f.name, size: f.size, lastModified: f.lastModified }));
    el.__dabiWeiboFiles = { changes: (el.__dabiWeiboFiles?.changes || 0) + 1, files, originals,
      valid: files.length === 1 && files[0].name === basename(ctx.video[0]) && files[0].size > 0 && files[0].size <= limit };
  });
  return result;
`);
var waitVideo = poll(videoHelpers + `
  const el = owned(), files = injected(el), data = videoReady(el);
  if (!data) return null;
  const title = all('input', el).find(x => x.placeholder?.includes('\u586B\u5199\u6807\u9898') && visible(x));
  const type = components().find(c => c.type?.__name === 'Type' && el.contains(c.subTree.el));
  if (!title || !type || !visible(type.subTree.el)) return null;
  return { files, mediaId: data.media_id, settings: videoSettings(data) };
`, "\u89C6\u9891\u5C1A\u672A\u4E0A\u4F20\u5B8C\u6210\u6216\u7F16\u8F91\u63A7\u4EF6\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762", 6e5);
var chooseOriginal = run(`
  const el = owned(), data = videoReady(el); injected(el);
  if (!data || data.media_id !== ctx.execute_weiboUpload.mediaId) fail('\u672C\u6B21\u89C6\u9891\u5DF2\u53D8\u5316');
  const type = one(components().filter(c => c.type?.__name === 'Type' && el.contains(c.subTree.el)), '\u89C6\u9891\u7C7B\u578B');
  const label = one(all('label', type.subTree.el).filter(x => visible(x) && x.textContent.trim() === '\u539F\u521B'), '\u539F\u521B\u7C7B\u578B');
  if (label.querySelector('input')?.disabled || label.getAttribute('aria-disabled') === 'true') fail('\u539F\u521B\u7C7B\u578B\u6682\u4E0D\u53EF\u9009');
  mark(label, 'original');
`);
var fillVideoTitle = run(`
  const el = owned(), data = videoReady(el);
  if (!data || data.media_id !== ctx.execute_weiboUpload.mediaId) fail('\u672C\u6B21\u89C6\u9891\u5DF2\u53D8\u5316');
  setText(one(all('input', el).filter(x => visible(x) && x.placeholder?.includes('\u586B\u5199\u6807\u9898')), '\u89C6\u9891\u6807\u9898'), ctx.title);
`);
var verifyVideo = poll(videoHelpers + `
  const el = owned(), files = injected(el), data = videoReady(el);
  if (!data) return null;
  if (data.media_id !== ctx.execute_weiboUpload.mediaId || !same(files, ctx.execute_weiboUpload.files)
    || !same(videoSettings(data), ctx.execute_weiboUpload.settings)) fail('\u89C6\u9891\u3001\u5C01\u9762\u3001\u5206\u7C7B\u6216\u9644\u52A0\u8BBE\u7F6E\u5DF2\u53D8\u5316\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  const kind = data.contribution || data.homemade;
  if (kind?.type !== 0 || data.titles?.[0]?.title !== ctx.title) return null;
  if (kind.channel_ids?.some(x => x)) fail('\u89C6\u9891\u5206\u7C7B\u4E0D\u662F\u7A7A\u503C\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  return true;
`, "\u539F\u521B\u7C7B\u578B\u6216\u89C6\u9891\u6807\u9898\u5C1A\u672A\u5B8C\u6574\u56DE\u586B\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762");

// packages/dabi/dabi-publish/weibo/article.ts
var articleHelpers = String.raw`
const article = () => {
  const d = stores()?.get('draft-detail'), list = stores()?.get('draft-list');
  if (!d || !list || d.isEditArticle) fail('文章编辑器尚未就绪或正在编辑已发布文章');
  return { d, list };
};
const ownArticle = () => {
  const el = owned(), { d, list } = article(), saved = ctx.execute_weiboDraft;
  if (!saved || String(d.draft.id) !== saved.id || !location.hash.endsWith('/draft/' + saved.id)) fail('当前文章不是本任务创建的草稿，请检查原页面');
  if (d.status === 'save_error' || d.status === 'load_error') fail('文章保存或读取失败，请检查原页面');
  return { el, d, list };
};
const editor = () => { const el = one(all('.tiptap.ProseMirror[contenteditable=true]').filter(visible), '文章正文'); if (!el.editor?.view) fail('文章编辑器尚未初始化'); return el.editor; };
const paragraphs = e => e.getJSON().content?.map(p => p.type === 'paragraph' && (!p.content || p.content.every(n => n.type === 'text' && !n.marks)) ? (p.content || []).map(n => n.text).join('') : null);
const articleSettings = d => JSON.parse(JSON.stringify({ followToRead: d.draft.follow_to_read, pay: {
    ispay: d.draft.pay_setting?.ispay ?? 0, isvclub: d.draft.pay_setting?.isvclub ?? 0,
    isSinglePay: d.draft.pay_setting?.is_single_pay ?? 0, singlePrice: d.draft.pay_setting?.single_price ?? 0,
  }, onlyRender: d.draft.only_render_h5,
  aigc: d.draft.is_aigc_used, singlePay: d.draft.is_single_pay_new, vclub: d.draft.is_vclub_single_pay, collection: d.collection }));
const picker = () => one(all('[role=dialog]').filter(x => visible(x) && x.querySelector('.image-list')), '封面图片库');
const imageList = scope => one(components().filter(c => c.type?.name === 'ImageList' && scope.contains(c.subTree.el)), '封面图片列表');
const publishModal = () => one(all('.publish-modal').filter(visible), '文章发布弹窗');
const mention = modal => one(components().filter(c => Array.isArray(c.props?.prefix) && c.props.prefix.includes('#') && modal.contains(c.subTree.el)), '文章配文组件');
const publishSettings = modal => components().filter(c => modal.contains(c.subTree.el) && (c.props?.rank !== undefined || c.props?.checked !== undefined))
  .map(c => ({ name: c.type?.name || c.type?.__name, rank: c.props.rank, statement: c.props.mblog_statement, checked: c.props.checked }));
// FollowToRead 在资格 result=0 时由官网 watcher 关闭。只接受数据、组件和复选框三方一致的关闭状态。
const followDisabledByPlatform = d => {
  if (d.draft.follow_to_read_detail?.result !== 0 || d.isPayCollection || d.draft.follow_to_read !== 0) return false;
  const matches = components().filter(c => c.type?.name === 'FollowToRead' && visible(c.subTree.el));
  if (matches.length !== 1) return false;
  const scope = matches[0].subTree.el;
  const boxes = components().filter(c => c.type?.name === 'Checkbox' && c.props?.checkedValue === 1 && c.props?.uncheckedValue === 0 && scope.contains(c.subTree.el));
  return boxes.length === 1 && boxes[0].props.disabled === true && boxes[0].props.checked === 0
    && boxes[0].subTree.el.getAttribute('aria-checked') === 'false';
};
const checkArticle = () => {
  const { d } = ownArticle(), e = editor();
  if (d.draft.title !== ctx.title || d.draft.summary !== ctx.summary || !same(paragraphs(e), ctx.body.split('\n')) || d.draft.content !== e.getHTML()) fail('文章标题、导语或正文尚未完整回填');
  const currentSettings = articleSettings(d), savedSettings = ctx.execute_weiboDraft.settings;
  if (!same(currentSettings, savedSettings)) {
    const labels = { followToRead: '仅粉丝阅读全文', pay: '付费阅读', onlyRender: '仅在移动端展示', aigc: '内容声明', singlePay: '单篇付费', vclub: '订阅阅读', collection: '专栏' };
    const changed = Object.keys(labels).filter(key => !same(currentSettings[key], savedSettings[key]));
    if (changed.length === 1 && changed[0] === 'followToRead' && savedSettings.followToRead === 1 && followDisabledByPlatform(d)) {
      owned().__dabiWeiboArticleNotice = '仅粉丝阅读全文当前不可用，已保留页面的关闭状态';
    } else {
      console.warn('[weibo-article] settings-mismatch', JSON.stringify(changed.map(key => ({ key, before: savedSettings[key], after: currentSettings[key] }))));
      fail('文章阅读权限或附加设置已变化（' + changed.map(key => labels[key]).join('、') + '），已停止；请保留原稿核对，不要重新创建文章', 'WEIBO_ARTICLE_SETTINGS_CHANGED');
    }
  }
  return d;
};
`;
var run2 = (body) => script(articleHelpers + body);
var wait3 = (body, message, timeout) => poll(articleHelpers + body, message, timeout);
var prepareNewArticle = run2(`
  if (location.origin !== 'https://card.weibo.com' || location.pathname !== '/article/v5/editor') fail('\u8BF7\u4F7F\u7528\u5FAE\u535A\u5934\u6761\u6587\u7AE0\u7F16\u8F91\u5165\u53E3');
  const { d, list } = article(); account();
  if (list.isFetching) fail('\u5F53\u524D\u6587\u7AE0\u4ECD\u5728\u52A0\u8F7D\u6216\u4FDD\u5B58\uFF0C\u8BF7\u4FDD\u7559\u539F\u9875\u7A0D\u540E\u5904\u7406');
  if (!Array.isArray(list.list) || !Number.isFinite(list.max) || list.list.length >= list.max) fail('\u8349\u7A3F\u7BB1\u5DF2\u6EE1\u6216\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u5148\u5904\u7406\u539F\u9875\u9762');
  // \u5B98\u65B9\u7A7A\u7A3F\u5165\u53E3\u4E5F\u4F7F\u7528 load_error\u3002\u8FD9\u91CC\u53EA\u8BC6\u522B\u5176\u4E13\u7528\u6B22\u8FCE\u63D0\u793A\uFF0C\u4E0D\u628A\u5217\u8868\u4E3A\u7A7A\u5F53\u4F5C\u8BFB\u53D6\u6210\u529F\u3002
  // \u540E\u7EED\u4ECD\u901A\u8FC7\u539F\u751F\u201C\u5199\u6587\u7AE0\u201D\u65B0\u5EFA\uFF0C\u5E76\u6838\u5BF9\u65B0\u8EAB\u4EFD\u548C\u7A7A\u767D\u5185\u5BB9\uFF0C\u7EDD\u4E0D\u8986\u76D6\u6216\u5220\u9664\u5DF2\u6709\u7A3F\u4EF6\u3002
  const emptyEntry = list.list.length === 0 && !list.currentDraftId && !d.draft.id
    && d.status === 'load_error' && d.statusContent === '\u70B9\u51FB\u5199\u6587\u7AE0\uFF0C' && d.statusButton?.text === '\u521B\u4F5C\u4E00\u7BC7\u65B0\u6587\u7AE0'
    && !d.draft.title && !d.draft.summary && !d.draft.cover && !d.draft.content
    && all('button').filter(x => visible(x) && x.textContent.trim() === '\u521B\u4F5C\u4E00\u7BC7\u65B0\u6587\u7AE0').length === 1;
  if (!['editing', 'saved'].includes(d.status) && !emptyEntry) fail('\u5F53\u524D\u6587\u7AE0\u4ECD\u5728\u52A0\u8F7D\u6216\u4FDD\u5B58\uFF0C\u8BF7\u4FDD\u7559\u539F\u9875\u7A0D\u540E\u5904\u7406');
  const el = one(all('#app'), '\u6587\u7AE0\u7F16\u8F91\u5668'); const result = bind(el);
  result.previous = list.list.map(x => String(x.id));
  mark(one(all('button', el).filter(x => visible(x) && x.textContent.replace(/\\s/g, '') === '\u5199\u6587\u7AE0'), '\u5199\u6587\u7AE0'), 'new');
  return result;
`);
var waitNewArticle = wait3(`
  owned(); const { d, list } = article();
  const id = String(d.draft.id || '');
  if (!id || ctx.execute_weiboPage.previous.includes(id) || !location.hash.endsWith('/draft/' + id) || list.isFetching || d.status !== 'editing') return null;
  if (d.draft.title || d.draft.summary || d.draft.cover || !editor().isEmpty) fail('\u65B0\u5EFA\u6587\u7AE0\u4E0D\u662F\u7A7A\u7A3F\uFF0C\u4E0D\u80FD\u8986\u76D6\u73B0\u6709\u5185\u5BB9');
  return { id, settings: articleSettings(d) };
`, "\u5C1A\u672A\u53D6\u5F97\u672C\u4EFB\u52A1\u7684\u65B0\u6587\u7AE0\u8349\u7A3F\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762");
var fillArticle2 = run2(`
  const { el } = ownArticle(), e = editor();
  const d = article().d;
  if (!e.isEmpty || d.draft.title || d.draft.summary || d.draft.cover) fail('\u672C\u4EFB\u52A1\u6587\u7AE0\u5DF2\u6709\u5185\u5BB9\uFF0C\u4E0D\u80FD\u8986\u76D6');
  setText(one(all('textarea', el).filter(x => visible(x) && x.placeholder.includes('\u8BF7\u8F93\u5165\u6807\u9898')), '\u6587\u7AE0\u6807\u9898'), ctx.title);
  setText(one(all('textarea', el).filter(x => visible(x) && x.placeholder.includes('\u5BFC\u8BED')), '\u6587\u7AE0\u5BFC\u8BED'), ctx.summary);
  const state = e.view.state;
  const nodes = ctx.body.split('\\n').map(text => state.schema.nodes.paragraph.create(null, text ? state.schema.text(text) : undefined));
  e.view.dispatch(state.tr.replaceWith(0, state.doc.content.size, nodes));
`);
var openCover = run2(`ownArticle(); one(all('.cover-empty').filter(visible), '\u6587\u7AE0\u5C01\u9762\u5165\u53E3').click();`);
var prepareCoverUpload = run2(`
  const { el } = ownArticle(), scope = picker();
  const c = imageList(scope);
  if (!Array.isArray(c.props.list) || c.props.list.some(x => x.status !== 0)) fail('\u56FE\u7247\u5E93\u4ECD\u6709\u4E0A\u4F20\u4EFB\u52A1\uFF0C\u8BF7\u7A0D\u540E\u68C0\u67E5');
  bindUpload(el, one(all('input[type=file]', scope), '\u5C01\u9762\u4E0A\u4F20\u5165\u53E3'), ctx.cover, 20 * 1024 * 1024);
`);
var waitCoverInput = wait3(`
  ownArticle(); const inputs = all('input[type=file]', picker());
  return inputs.length === 1 && !inputs[0].disabled ? true : null;
`, "\u5C01\u9762\u4E0A\u4F20\u5165\u53E3\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762");
var waitCoverUpload = wait3(`
  const { el } = ownArticle(); injected(el); const list = imageList(picker()).props.list;
  const matches = list.filter(x => x.file?.name === basename(ctx.cover[0]) && x.file?.size === el.__dabiWeiboFiles.files[0].size);
  if (matches.length !== 1) return null;
  const item = matches[0]; if (item.status === 2) fail('\u6587\u7AE0\u5C01\u9762\u4E0A\u4F20\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  if (item.status !== 0 || !item.id || !String(item.url).startsWith('https://')) return null;
  return { url: item.url, id: item.id, files: injected(el) };
`, "\u6587\u7AE0\u5C01\u9762\u5C1A\u672A\u4E0A\u4F20\u6210\u529F\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762", 18e4);
var selectCover = run2(`
  const { el } = ownArticle(); if (!same(injected(el), ctx.execute_weiboCoverUpload.files)) fail('\u6587\u7AE0\u5C01\u9762\u6587\u4EF6\u5DF2\u53D8\u5316');
  const scope = picker(), list = imageList(scope).props.list;
  const index = list.findIndex(x => x.id === ctx.execute_weiboCoverUpload.id && x.url === ctx.execute_weiboCoverUpload.url && x.status === 0);
  if (index < 0) fail('\u672A\u627E\u5230\u672C\u6B21\u4E0A\u4F20\u7684\u5C01\u9762');
  const items = all('.image-list .image-item', scope);
  if (items.length !== list.length || !items[index]?.querySelector('img')) fail('\u5C01\u9762\u5217\u8868\u4E0E\u9884\u89C8\u4E0D\u4E00\u81F4');
  mark(items[index], 'cover-item');
`);
var prepareCrop = run2(`
  ownArticle(); const scope = picker(), list = imageList(scope);
  if (!Array.isArray(list.props.modelValue) || list.props.modelValue.length !== 1 || list.props.modelValue[0] !== ctx.execute_weiboCoverUpload.url) fail('\u5F53\u524D\u9009\u4E2D\u7684\u4E0D\u662F\u672C\u6B21\u5C01\u9762');
  mark(button(scope, '\u4E0B\u4E00\u6B65'), 'cover-next');
`);
var waitCrop = wait3(`
  ownArticle(); const cs = components().filter(c => c.type?.name === 'ImageCropperContent' && visible(c.subTree.el));
  if (cs.length !== 1) return null;
  if (cs[0].props.pic !== ctx.execute_weiboCoverUpload.url) fail('\u5C01\u9762\u88C1\u526A\u6765\u6E90\u5DF2\u53D8\u5316');
  const selection = cs[0].subTree.el.querySelector('cropper-selection');
  return selection && selection.width > 0 && selection.height > 0 ? true : null;
`, "\u5C01\u9762\u88C1\u526A\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762");
var confirmCrop = run2(`
  ownArticle(); const c = one(components().filter(c => c.type?.name === 'ImageCropperContent' && visible(c.subTree.el)), '\u5C01\u9762\u88C1\u526A');
  if (c.props.pic !== ctx.execute_weiboCoverUpload.url) fail('\u5C01\u9762\u88C1\u526A\u6765\u6E90\u5DF2\u53D8\u5316');
  mark(button(c.subTree.el, '\u786E\u5B9A'), 'cover-confirm');
`);
var waitCover = wait3(`
  const { d } = ownArticle();
  if (!d.draft.cover || !String(d.draft.cover).startsWith('https://') || all('cropper-selection').some(visible)) return null;
  return { cover: d.draft.cover };
`, "\u6587\u7AE0\u5C01\u9762\u5C1A\u672A\u56DE\u586B\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762", 18e4);
var prepareArticleNext = run2(`
  const d = checkArticle();
  if (d.draft.cover !== ctx.execute_weiboCover.cover) fail('\u6587\u7AE0\u5C01\u9762\u5DF2\u7ECF\u53D8\u5316');
  mark(button(owned(), '\u4E0B\u4E00\u6B65'), 'article-next');
`);
var waitArticleModal = wait3(`
  if (location.origin !== 'https://card.weibo.com' || location.pathname !== '/article/v5/editor') {
    // \u76EE\u7684\u9875\u53EA\u8FDB\u5165\u5185\u90E8\u8BCA\u65AD\uFF0C\u4E0D\u542B\u67E5\u8BE2\u53C2\u6570\uFF1B\u4E0D\u6062\u590D\u5BFC\u822A\u3001\u4E0D\u91CD\u65B0\u4FDD\u5B58\u6216\u70B9\u51FB\u3002
    console.warn('[weibo-article] editor-navigation', { origin: location.origin, pathname: location.pathname });
    if (location.origin === 'https://security.weibo.com' && location.pathname === '/captcha/geetest') {
      fail('\u5FAE\u535A\u8981\u6C42\u5B8C\u6210\u8EAB\u4EFD\u9A8C\u8BC1\uFF0C\u6587\u7AE0\u5C1A\u672A\u53D1\u5E03\u3002\u8BF7\u5728\u539F\u9875\u9762\u5904\u7406\u9A8C\u8BC1\u540E\u518D\u7EE7\u7EED', 'WEIBO_ARTICLE_VERIFICATION_REQUIRED');
    }
    fail('\u6587\u7AE0\u5DF2\u79BB\u5F00\u7F16\u8F91\u9875\u9762\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762\u7684\u9A8C\u8BC1\u6216\u63D0\u793A\uFF1B\u4E0D\u4F1A\u81EA\u52A8\u91CD\u8BD5', 'WEIBO_ARTICLE_NAVIGATED');
  }
  checkArticle(); return all('.publish-modal').filter(visible).length === 1 ? true : null;
`, "\u672A\u51FA\u73B0\u6587\u7AE0\u53D1\u5E03\u5F39\u7A97\uFF0C\u8BF7\u68C0\u67E5\u4FDD\u5B58\u3001\u9A8C\u8BC1\u6216\u534F\u8BAE\u63D0\u793A\uFF1B\u4E0D\u4F1A\u81EA\u52A8\u540C\u610F\u534F\u8BAE", 6e4);
var fillArticleCaption = run2(`
  checkArticle(); const modal = publishModal(); mention(modal);
  const settings = publishSettings(modal);
  // \u6309\u7528\u6237\u7EA6\u5B9A\uFF0C\u6587\u7AE0\u8BDD\u9898\u53EA\u4F5C\u4E3A\u5B8C\u6574\u914D\u6587\u7684\u666E\u901A\u6587\u672C\uFF0C\u4E0D\u67E5\u8BE2\u3001\u7B49\u5F85\u6216\u70B9\u51FB\u5019\u9009\u3002
  setText(one(all('textarea', modal).filter(visible), '\u6587\u7AE0\u53D1\u5E03\u914D\u6587'), ctx.weiboFinalText);
  return settings;
`);
var waitArticleCaption = wait3(`
  checkArticle(); const modal = publishModal();
  return one(all('textarea', modal).filter(visible), '\u6587\u7AE0\u53D1\u5E03\u914D\u6587').value === ctx.weiboFinalText
    && mention(modal).props.value === ctx.weiboFinalText ? true : null;
`, "\u6587\u7AE0\u53D1\u5E03\u914D\u6587\u5C1A\u672A\u5B8C\u6574\u56DE\u586B\uFF0C\u8BF7\u4FDD\u7559\u539F\u9875\u9762");
var readyArticle = run2(`
  const d = checkArticle(), modal = publishModal(), m = mention(modal);
  if (d.draft.cover !== ctx.execute_weiboCover.cover || m.props.value !== ctx.weiboFinalText
    || one(all('textarea', modal).filter(visible), '\u6587\u7AE0\u914D\u6587').value !== ctx.weiboFinalText) fail('\u6587\u7AE0\u5C01\u9762\u6216\u53D1\u5E03\u914D\u6587\u5C1A\u672A\u5B8C\u6574\u56DE\u586B');
  if (!same(publishSettings(modal), ctx.execute_weiboArticleSettings)) fail('\u6587\u7AE0\u53D1\u5E03\u8BBE\u7F6E\u5DF2\u53D8\u5316\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  const submit = button(modal, '\u53D1\u5E03');
  if (submit.disabled) fail('\u6587\u7AE0\u6682\u4E0D\u53EF\u53D1\u5E03\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  mark(submit, 'submit');
  return { ready: true, kind: 'article', topics: ctx.topics.length,
    ...(owned().__dabiWeiboArticleNotice ? { notice: owned().__dabiWeiboArticleNotice } : {}) };
`);

// packages/dabi/dabi-publish/weibo/index.ts
var execute3 = (fn4, description, saveAs) => ({
  action: "execute",
  params: { fn: fn4, ...saveAs ? { saveAs } : {} },
  description
});
var wait4 = (selector, description) => ({ action: "waitForElement", target: { selector }, timeout: 3e4, description });
var click = (name, description) => ({ action: "click", target: { selector: `[data-dabi-weibo-${name}]` }, description });
var upload = (key, description) => ({ action: "upload", inputSelector: "[data-dabi-weibo-upload]", value: `{{${key}}}`, description });
var topicSteps = () => Array.from({ length: 6 }, (_, i) => [
  execute3(startTopic(i), "\u8F93\u5165\u672C\u6B21\u8BDD\u9898"),
  execute3(waitTopic(i), "\u7B49\u5F85\u540C\u540D\u8BDD\u9898\u5019\u9009"),
  execute3(markTopic(i), "\u6838\u5BF9\u6307\u5B9A\u8BDD\u9898"),
  click("topic", "\u9009\u62E9\u5B8C\u5168\u4E00\u81F4\u7684\u8BDD\u9898"),
  execute3(verifyTopic(i), "\u56DE\u8BFB\u672C\u6B21\u8BDD\u9898\u540E\u518D\u7EE7\u7EED")
].map((step) => ({ ...step, when: `weiboTopic${i}` }))).flat();
function create(kind) {
  const isArticle = kind === "article", isVideo = kind === "video";
  const label = { text: "\u7EAF\u6587\u5B57", image: "\u56FE\u7247", video: "\u89C6\u9891", article: "\u5934\u6761\u6587\u7AE0" }[kind];
  const variables = [
    { key: "text", type: "textarea", label: isArticle ? "\u53D1\u5E03\u65F6\u7684\u5FAE\u535A\u914D\u6587\uFF0C\u7701\u7565\u5219\u4FDD\u7559\u6587\u7AE0\u6807\u9898\u914D\u6587\uFF1B\u4E0E\u6B63\u6587\u5206\u5F00" : "\u5FAE\u535A\u6587\u6848\uFF08\u4E0D\u9759\u9ED8\u622A\u65AD\uFF09" },
    { key: "topics", type: "text", label: isArticle ? "\u9ED8\u8BA4\u4E0D\u586B\uFF1B\u4EC5\u7528\u6237\u8981\u6C42\u65F6\u63D0\u4F9B\u81F3\u591A6\u4E2A\u8BDD\u9898\u7684JSON\u6570\u7EC4\uFF0C\u4E0D\u5E26\u4E95\u53F7\uFF1B\u6309#\u8BDD\u9898#\u7EAF\u6587\u672C\u8FFD\u52A0\uFF0C\u4E0D\u9009\u62E9\u5019\u9009" : "\u81F3\u591A6\u4E2A\u76F8\u5173\u8BDD\u9898\u7684JSON\u6570\u7EC4\uFF0C\u4E0D\u5E26\u4E95\u53F7\uFF1B\u5FC5\u987B\u4E0E\u9875\u9762\u5019\u9009\u5B8C\u5168\u4E00\u81F4", placeholder: '["AI","\u4EBA\u5DE5\u667A\u80FD"]' }
  ];
  if (kind === "image") variables.unshift({ key: "images", type: "files", label: "1\u201318\u5F20\u672C\u673A\u56FE\u7247\uFF0C\u6BCF\u5F20\u4E0D\u8D85\u8FC730MiB\uFF0C\u4FDD\u6301\u4F20\u5165\u987A\u5E8F", accept: imageExtensions.join(",") });
  if (isVideo) variables.unshift(
    { key: "video", type: "files", label: "\u4E00\u4E2A\u672C\u673A\u89C6\u9891\uFF0C\u539F\u521B\uFF0C\u4FDD\u7559\u9875\u9762\u81EA\u52A8\u622A\u5E27\u5C01\u9762", accept: videoExtensions2.join(",") },
    { key: "title", type: "text", label: "\u89C6\u9891\u6807\u9898\uFF0C\u6700\u591A30\u4E2A\u9875\u9762\u8BA1\u6570\u5355\u4F4D" }
  );
  if (isArticle) variables.unshift(
    { key: "title", type: "text", label: "\u6587\u7AE0\u6807\u9898\uFF0C\u6700\u591A32\u4E2A\u9875\u9762\u8BA1\u6570\u5355\u4F4D" },
    { key: "summary", type: "text", label: "\u53EF\u9009\u5BFC\u8BED\uFF0C\u6700\u591A44\u4E2A\u9875\u9762\u8BA1\u6570\u5355\u4F4D" },
    { key: "body", type: "textarea", label: "\u6587\u7AE0\u6B63\u6587\uFF0C\u7EAF\u6587\u672C\u5E76\u4FDD\u7559\u6BB5\u843D\uFF1B\u4E0D\u89E3\u6790HTML\u6216Markdown" },
    { key: "cover", type: "files", label: "\u4E00\u5F20\u672C\u673A\u6587\u7AE0\u5C01\u9762\uFF0C\u4E0D\u8D85\u8FC720MiB\uFF0C\u4F7F\u7528\u9875\u9762\u9ED8\u8BA4\u88C1\u526A", accept: imageExtensions.join(",") }
  );
  const steps = isArticle ? [
    wait4(".tiptap.ProseMirror", "\u7B49\u5F85\u5934\u6761\u6587\u7AE0\u7F16\u8F91\u5668"),
    execute3(prepareNewArticle, "\u4FDD\u7559\u5DF2\u6709\u7A3F\u4EF6\uFF0C\u51C6\u5907\u521B\u5EFA\u65B0\u6587\u7AE0", "weiboPage"),
    click("new", "\u521B\u5EFA\u672C\u6B21\u6587\u7AE0\u8349\u7A3F"),
    execute3(waitNewArticle, "\u6838\u5BF9\u672C\u6B21\u65B0\u5EFA\u7684\u7A7A\u767D\u8349\u7A3F", "weiboDraft"),
    execute3(fillArticle2, "\u586B\u5199\u6807\u9898\u3001\u5BFC\u8BED\u548C\u6587\u7AE0\u6B63\u6587"),
    execute3(openCover, "\u6253\u5F00\u6587\u7AE0\u5C01\u9762\u9009\u62E9"),
    wait4("[role=dialog] [data-name=album]", "\u7B49\u5F85\u5C01\u9762\u56FE\u7247\u5E93\u5165\u53E3"),
    { action: "click", target: { selector: "[role=dialog] [data-name=album]" }, description: "\u6253\u5F00\u5C01\u9762\u56FE\u7247\u5E93" },
    execute3(waitCoverInput, "\u7B49\u5F85\u672C\u673A\u5C01\u9762\u4E0A\u4F20\u5165\u53E3"),
    execute3(prepareCoverUpload, "\u6838\u5BF9\u5C01\u9762\u4E0A\u4F20\u533A\u57DF"),
    upload("cover", "\u4E0A\u4F20\u672C\u6B21\u6587\u7AE0\u5C01\u9762"),
    execute3(waitCoverUpload, "\u7B49\u5F85\u672C\u6B21\u5C01\u9762\u4E0A\u4F20\u5B8C\u6210", "weiboCoverUpload"),
    execute3(selectCover, "\u5B9A\u4F4D\u672C\u6B21\u4E0A\u4F20\u7684\u5C01\u9762"),
    click("cover-item", "\u9009\u62E9\u672C\u6B21\u6587\u7AE0\u5C01\u9762"),
    execute3(prepareCrop, "\u6838\u5BF9\u5DF2\u9009\u5C01\u9762"),
    click("cover-next", "\u8FDB\u5165\u9ED8\u8BA4\u5C01\u9762\u88C1\u526A"),
    execute3(waitCrop, "\u7B49\u5F85\u5C01\u9762\u88C1\u526A\u5C31\u7EEA"),
    execute3(confirmCrop, "\u6838\u5BF9\u88C1\u526A\u6765\u6E90"),
    click("cover-confirm", "\u786E\u8BA4\u9875\u9762\u9ED8\u8BA4\u5C01\u9762\u88C1\u526A"),
    execute3(waitCover, "\u7B49\u5F85\u5C01\u9762\u56DE\u586B", "weiboCover"),
    execute3(prepareArticleNext, "\u56DE\u8BFB\u6587\u7AE0\u5185\u5BB9\u53CA\u9605\u8BFB\u8BBE\u7F6E"),
    click("article-next", "\u8FDB\u5165\u6587\u7AE0\u53D1\u5E03\u914D\u6587"),
    execute3(waitArticleModal, "\u7B49\u5F85\u6587\u7AE0\u53D1\u5E03\u914D\u6587\u5F39\u7A97"),
    execute3(fillArticleCaption, "\u586B\u5199\u72EC\u7ACB\u5FAE\u535A\u914D\u6587\uFF0C\u4FDD\u7559\u9875\u9762\u8BBE\u7F6E", "weiboArticleSettings"),
    execute3(waitArticleCaption, "\u56DE\u8BFB\u5B8C\u6574\u6587\u7AE0\u914D\u6587"),
    execute3(readyArticle, "\u6838\u5BF9\u6587\u7AE0\u3001\u914D\u6587\u548C\u53D1\u5E03\u8BBE\u7F6E", "weiboForm")
  ] : [
    ...isVideo ? [
      execute3(waitVideoEntry, "\u7B49\u5F85\u5FAE\u535A\u89C6\u9891\u4E0A\u4F20\u9875"),
      execute3(beginVideo, "\u68C0\u67E5\u6062\u590D\u7A3F\u4EF6\u5E76\u7ED1\u5B9A\u672C\u6B21\u89C6\u9891\u9875", "weiboPage"),
      { action: "upload", target: { selector: "[data-dabi-weibo-upload]" }, value: "{{video}}", description: "\u9009\u62E9\u672C\u6B21\u89C6\u9891\u5E76\u4E0A\u4F20" },
      execute3(waitVideo, "\u7B49\u5F85\u4E0A\u4F20\u5B8C\u6210\u53CA\u7F16\u8F91\u5C31\u7EEA", "weiboUpload"),
      execute3(chooseOriginal, "\u6838\u5BF9\u539F\u521B\u7C7B\u578B\u662F\u5426\u53EF\u9009"),
      click("original", "\u9009\u62E9\u539F\u521B"),
      execute3(fillVideoTitle, "\u586B\u5199\u89C6\u9891\u6807\u9898")
    ] : [
      wait4("[role=navigation]", "\u7B49\u5F85\u5FAE\u535A\u9996\u9875"),
      execute3(openMenu, "\u6253\u5F00\u5FEB\u6377\u53D1\u5E03\u5165\u53E3"),
      execute3(openComposer, "\u6253\u5F00\u5FEB\u6377\u53D1\u5E03\u5F39\u7A97"),
      wait4(".woo-modal-main textarea", "\u7B49\u5F85\u5FEB\u6377\u53D1\u5E03\u6587\u6848\u6846"),
      execute3(beginComposer, "\u6838\u5BF9\u7A7A\u767D\u5F39\u7A97\u4E0E\u672C\u6B21\u7D20\u6750", "weiboPage"),
      ...kind === "image" ? [upload("images", "\u6309\u4F20\u5165\u987A\u5E8F\u4E0A\u4F20\u56FE\u7247"), execute3(waitImages, "\u9010\u5F20\u6838\u5BF9\u56FE\u7247\u4E0A\u4F20\u7ED3\u679C", "weiboUpload")] : []
    ],
    execute3(fillCaption, "\u586B\u5199\u672C\u6B21\u5FAE\u535A\u6587\u6848"),
    ...topicSteps(),
    execute3(verifyCaption, "\u56DE\u8BFB\u5B8C\u6574\u6587\u6848\u3001\u8BDD\u9898\u548C\u7D20\u6750"),
    ...isVideo ? [execute3(verifyVideo, "\u6838\u5BF9\u539F\u521B\u3001\u6807\u9898\u3001\u5C01\u9762\u548C\u9ED8\u8BA4\u8BBE\u7F6E")] : [],
    execute3(readyPost, "\u6838\u5BF9\u672C\u6B21\u5185\u5BB9\u548C\u53D1\u5E03\u8BBE\u7F6E", "weiboForm")
  ];
  steps.push({
    action: "activateAndWaitForResponse",
    target: { selector: "[data-dabi-weibo-submit]", text: isArticle || isVideo ? "\u53D1\u5E03" : "\u53D1\u9001" },
    timeout: 12e4,
    description: "\u63D0\u4EA4\u4E00\u6B21\u5E76\u6838\u5B9E\u5FAE\u535A\u53D7\u7406\u7ED3\u679C",
    params: {
      activation: "mouseClickWithFallback",
      urlPattern: isArticle ? "https://card.weibo.com/article/v5/aj/editor/draft/publish*" : "https://weibo.com/ajax/statuses/update*",
      successPath: isArticle ? "code" : "ok",
      successEquals: isArticle ? "100000" : 1,
      requiredPaths: [],
      saveAs: "publishReceipt",
      responseHandler: isArticle ? "weibo-article-receipt" : "weibo-post-receipt"
    }
  });
  return {
    prepareVariables: (variables2) => prepare(kind, variables2),
    validateVariables: (variables2) => validateFiles3(kind, variables2),
    responseHandlers: { "weibo-post-receipt": parsePostReceipt, "weibo-article-receipt": parseArticleReceipt },
    script: {
      id: `weibo-${kind}`,
      platform: "weibo",
      name: `\u5FAE\u535A \xB7 ${label}`,
      taskName: `weibo_publish_${kind}`,
      description: (isArticle ? "\u6587\u7AE0\u9ED8\u8BA4\u4E0D\u5E26\u8BDD\u9898\uFF1B\u7528\u6237\u8981\u6C42\u7684\u8BDD\u9898\u4EC5\u6309#\u8BDD\u9898#\u7EAF\u6587\u672C\u5199\u5165\u914D\u6587\uFF0C\u4E0D\u7B49\u5F85\u6216\u9009\u62E9\u5019\u9009\u3002" : "") + "\u4E00\u6B21\u5B8C\u6210\u7D20\u6750\u3001\u6587\u6848\u3001\u70B9\u51FB\u53D1\u9001\u6216\u53D1\u5E03\u53CA\u53D7\u7406\u786E\u8BA4\u3002\u4E0D\u652F\u6301\u53EA\u586B\u5199\u8349\u7A3F\uFF0C\u4E0D\u4F20mode\uFF1B\u4EC5\u9884\u89C8\u6587\u6848\u65F6\u4E0D\u8981\u8C03\u7528\u3002\u672A\u77E5\u7ED3\u679C\u4FDD\u7559\u539F\u9875\uFF0C\u4E0D\u81EA\u52A8\u91CD\u8BD5\u3002",
      startUrl: isArticle ? "https://card.weibo.com/article/v5/editor" : isVideo ? "https://weibo.com/upload/channel" : "https://weibo.com/",
      dedupeWindowMs: 3e5,
      humanize: { mistakeRate: 0, extraPauseRate: 0 },
      variables,
      steps
    }
  };
}
var weiboAutomations = ["text", "image", "video", "article"].map(create);

// packages/dabi/dabi-publish/zhihu/input.ts
var imageExtensions2 = [".jpg", ".jpeg", ".png", ".webp", ".gif"];
var videoExtensions3 = [".3gp", ".asf", ".avi", ".dat", ".f4v", ".flv", ".m4v", ".mkv", ".mov", ".mp4", ".mp4v", ".mpe", ".mpeg", ".mpg", ".ra", ".ram", ".rm", ".rmvb", ".vob", ".webm", ".wm", ".wmv"];
var videoStatements = { none: "\u5185\u5BB9\u65E0\u9700\u6807\u6CE8", ai: "\u542B AI \u751F\u6210\u5185\u5BB9", fiction: "\u542B\u865A\u6784\u6F14\u7ECE\u5185\u5BB9", marketing: "\u5185\u5BB9\u542B\u8425\u9500\u4FE1\u606F", opinion: "\u4E2A\u4EBA\u89C2\u70B9\u4EC5\u4F9B\u53C2\u8003" };
var articleStatements = { none: "\u65E0\u58F0\u660E", ai: "\u5305\u542B AI \u8F85\u52A9\u521B\u4F5C \u4F5C\u8005\u5BF9\u5185\u5BB9\u8D1F\u8D23", fiction: "\u865A\u6784\u521B\u4F5C", spoiler: "\u5305\u542B\u5267\u900F", medical: "\u5305\u542B\u533B\u7597\u5EFA\u8BAE", finance: "\u5305\u542B\u7406\u8D22\u5185\u5BB9" };
function prepareVariables5(kind, v) {
  const fail6 = (message) => {
    throw publishError("ZHIHU_INVALID_INPUT", message);
  };
  for (const key of ["mode", "scheduleTime", "html", "questionId", "circle", "column", "reprintUrl"]) {
    if (v[key] != null && v[key] !== "") fail6(`\u77E5\u4E4E\u5F53\u524D\u652F\u6301\u4E00\u6B21\u4EFB\u52A1\u7ACB\u5373\u53D1\u5E03\uFF0C\u4E0D\u652F\u6301 ${key}\uFF1B\u8BF7\u91CD\u8BFB\u77E5\u4E4E\u53D1\u5E03\u8BF4\u660E`);
  }
  const title4 = v.title ?? "";
  const content2 = v.content ?? "";
  if (typeof title4 !== "string" || typeof content2 !== "string") fail6("\u6807\u9898\u548C\u6B63\u6587\u987B\u5206\u522B\u4F20\u5165\u6587\u672C");
  const t = title4, c = content2.replace(/\r\n?/g, "\n");
  if (kind !== "idea" && !t.trim() || /[\r\n]/.test(t) || Array.from(t).length > (kind === "article" ? 100 : 50)) fail6(`\u8BF7\u63D0\u4F9B\u5B8C\u6574\u6807\u9898\uFF0C\u6700\u591A ${kind === "article" ? 100 : 50} \u5B57\u4E14\u4E0D\u542B\u6362\u884C\uFF1B\u5DE5\u5177\u4E0D\u4F1A\u622A\u65AD`);
  if (kind !== "video" && !c.trim()) fail6("\u8BF7\u63D0\u4F9B\u6B63\u6587");
  let topics = v.topics ?? [];
  if (typeof topics === "string") {
    try {
      topics = JSON.parse(topics);
    } catch {
      fail6("\u8BDD\u9898\u8BF7\u4F20\u5165 JSON \u641C\u7D22\u8BCD\u6570\u7EC4");
    }
  }
  if (!Array.isArray(topics) || topics.length > (kind === "article" ? 3 : 10) || topics.some((x) => typeof x !== "string" || !x.trim() || /[\r\n#]/.test(x))) fail6(`\u8BF7\u63D0\u4F9B\u4E0D\u5E26 # \u7684\u8BDD\u9898\u641C\u7D22\u8BCD\u6570\u7EC4\uFF0C${kind === "article" ? "\u5F53\u524D\u6587\u7AE0\u6700\u591A 3 \u4E2A" : "\u6700\u591A 10 \u4E2A"}`);
  const ts = topics.map((x) => x.trim());
  if (new Set(ts).size !== ts.length) fail6("\u8BDD\u9898\u4E0D\u80FD\u91CD\u590D");
  const statement3 = v.statement ?? "none";
  const choices = kind === "article" ? articleStatements : videoStatements;
  if (typeof statement3 !== "string" || !Object.hasOwn(choices, statement3)) fail6("\u8BF7\u6309\u5B9E\u9645\u5185\u5BB9\u9009\u62E9\u521B\u4F5C\u58F0\u660E");
  if (kind === "idea" && statement3 !== "none") fail6("\u60F3\u6CD5\u6682\u672A\u63A5\u5165\u521B\u4F5C\u58F0\u660E\uFF0C\u8BF7\u628A\u5FC5\u8981\u8BF4\u660E\u5199\u5165\u6B63\u6587");
  const category = v.category ?? "";
  if (typeof category !== "string" || kind === "video" && !category.trim()) fail6("\u89C6\u9891\u8BF7\u63D0\u4F9B\u9875\u9762\u6240\u5C5E\u9886\u57DF\u540D\u79F0");
  const result = {
    ...v,
    title: t,
    content: c,
    topics: ts,
    category,
    statement: statement3,
    statementLabel: choices[statement3],
    zhihuKind: kind,
    hasImages: Array.isArray(v.images) && v.images.length > 0,
    hasCover: Array.isArray(v.cover) && v.cover.length > 0
  };
  ts.forEach((name, i) => {
    result[`topic${i}`] = name;
  });
  return result;
}
function validateFiles4(kind, v) {
  const check2 = (key, min, max, extensions) => {
    const files2 = v[key] ?? [];
    if (!Array.isArray(files2) || files2.length < min || files2.length > max || files2.some((f) => typeof f !== "string" || !extensions.some((ext) => f.toLowerCase().endsWith(ext)))) {
      throw publishError("INVALID_FILE_INPUT", `${key} \u987B\u4E3A ${min}\u2013${max} \u4E2A\u672C\u673A\u6587\u4EF6\u7EDD\u5BF9\u8DEF\u5F84\u6570\u7EC4\uFF0C\u683C\u5F0F\uFF1A${extensions.join("\u3001")}`);
    }
  };
  check2("images", 0, kind === "idea" ? 18 : kind === "article" ? 20 : 0, imageExtensions2);
  check2("video", kind === "video" ? 1 : 0, kind === "video" ? 1 : 0, videoExtensions3);
  check2("cover", 0, 0, [".jpg", ".jpeg", ".png"]);
}

// packages/dabi/dabi-publish/zhihu/receipt.ts
var record7 = (v) => !!v && typeof v === "object" && !Array.isArray(v);
function parsePublishReceipt5(kind, { status, body }) {
  const unknown4 = () => publishError("PUBLISH_RESULT_UNKNOWN", "\u77E5\u4E4E\u53D1\u5E03\u7ED3\u679C\u5C1A\u672A\u786E\u8BA4\uFF0C\u8BF7\u4FDD\u7559\u539F\u9875\u9762\u5E76\u6838\u67E5\u5185\u5BB9\u7BA1\u7406\uFF0C\u4E0D\u8981\u91CD\u590D\u53D1\u5E03");
  if (status === 401 || status === 403) throw publishError("AUTH_REQUIRED", "\u8BF7\u5904\u7406\u77E5\u4E4E\u539F\u9875\u9762\u7684\u767B\u5F55\u6216\u9A8C\u8BC1\u63D0\u793A\uFF0C\u5E76\u6838\u67E5\u53D1\u5E03\u7ED3\u679C");
  if (status < 200 || status >= 500 || !record7(body)) throw unknown4();
  if (status >= 300 || body.error || body.code != null && body.code !== 0) {
    const error = record7(body.error) ? body.error : body;
    const reason = typeof error.message === "string" ? error.message.replace(/[\u0000-\u001f]/g, " ").trim().slice(0, 200) : "";
    throw publishError("PUBLISH_REJECTED", reason ? `\u77E5\u4E4E\u672A\u63A5\u53D7\u672C\u6B21\u53D1\u5E03\uFF1A${reason}` : "\u77E5\u4E4E\u672A\u63A5\u53D7\u672C\u6B21\u53D1\u5E03\uFF0C\u8BF7\u67E5\u770B\u539F\u9875\u9762\u63D0\u793A");
  }
  const data = body.data;
  if (!record7(data) || data.publishType === "auto" || record7(data.write) && data.write.instruction === true || typeof data.result !== "string") throw unknown4();
  let result;
  try {
    result = JSON.parse(data.result);
  } catch {
    throw unknown4();
  }
  if (!record7(result)) throw unknown4();
  const published = kind === "article" ? result.publish : result;
  if (!record7(published) || !/^\d+$/.test(String(published.id ?? ""))) throw unknown4();
  const id = String(published.id);
  const type = String(published.type ?? "");
  const url = kind === "article" ? `https://zhuanlan.zhihu.com/p/${id}` : kind === "idea" || type === "pin" ? `https://www.zhihu.com/pin/${id}` : type === "zvideo" ? `https://www.zhihu.com/zvideo/${id}` : void 0;
  return { accepted: true, contentId: id, ...url ? { url } : {} };
}

// packages/dabi/dabi-publish/zhihu/topics.ts
var topicHelpers = String.raw`
const validTopic = t => !!t && typeof t.name === 'string' && /^\d+$/.test(String(t.id || ''));
function selectedArticleTopic(name) {
 return articleForm().topicsRef.getSelectedTopics().find(t => t.name === name && validTopic(t)) || null;
}
function articleTopicChoice(topic) {
 for (const element of all('button').filter(visible)) {
  if (element.textContent !== topic.name) continue;
  for (let f = fiber(element); f; f = f.return) {
   if (String(f.key) === String(topic.id) && f.memoizedProps?.children === topic.name && typeof f.memoizedProps.onClick === 'function') return element;
  }
 }
 return null;
}
function articleSearchState() {
 const input = all('input[placeholder="搜索话题..."]').find(visible);
 if (!input) return null;
 const selected = articleForm().topicsRef.getSelectedTopics();
 for (let f = fiber(input); f; f = f.return) {
  const p = f.memoizedProps;
  if (!p?.draft || typeof p.showErrorMessage !== 'function') continue;
  const values = []; for (let h = f.memoizedState; h; h = h.next) values.push(h.memoizedState);
  const arrays = values.filter(v => Array.isArray(v) && v.every(validTopic));
  const query = values.find(v => v && typeof v.current === 'string');
  // Official vU keeps selected topics, search results, and the latest query ref.
  if (arrays.length === 2 && arrays.includes(selected) && query) return { input, query: query.current, results: arrays.find(v => v !== selected) };
 }
 return null;
}
function pinTopicApi() {
 const plugin = editor().EditableCore.topicPlugin;
 const props = plugin?.components?.find(c => c.key === 'TopicSuggestions')?.props;
 if (typeof props?.fetchTopicByKeyword !== 'function') fail('知乎话题搜索暂不可用，请保留原页面');
 return props;
}
function unchangedPin(work) {
 if (editor().toHTML() !== work.beforeHtml) fail('话题搜索期间正文已变化，请检查原页面');
}
function topicWork(ctx, i) {
 const work = document.documentElement.__dabiZhihuTopic;
 if (!work || work.index !== i || work.query !== ctx.topics[i] || work.kind !== ctx.zhihuKind) fail('本次话题搜索已变化');
 return work;
}
function beginTopic(ctx, i) {
 const work = { index: i, query: ctx.topics[i], kind: ctx.zhihuKind };
 document.documentElement.__dabiZhihuTopic = work;
 if (ctx.zhihuKind === 'article') {
  const existing = selectedArticleTopic(work.query);
  if (existing) work.existing = { id: String(existing.id), name: existing.name };
  else if (articleForm().topicsRef.getSelectedTopics().length >= 3) work.skipReason = 'limit_reached';
 } else {
  work.beforeHtml = editor().toHTML();
  // Search through this editor's official callback. Typing a spaced keyword in
  // DraftJS commits a partial suggestion at the space and corrupts the body.
  Promise.resolve().then(() => pinTopicApi().fetchTopicByKeyword(work.query)).then(results => {
   if (document.documentElement.__dabiZhihuTopic !== work) return;
   if (!Array.isArray(results)) { work.skipReason = 'search_unconfirmed'; return; }
   work.results = results;
  }, () => { if (document.documentElement.__dabiZhihuTopic === work) work.skipReason = 'search_failed'; });
 }
 return work;
}
function topicSearchResult(ctx, i) {
 const work = topicWork(ctx, i);
 if (work.existing) return { status: 'ready', ...work.existing };
 if (work.skipReason) return { status: 'skipped', reason: work.skipReason };
 if (ctx.zhihuKind === 'article') {
  const state = articleSearchState();
  if (!state || state.query !== work.query || state.results === work.beforeResults) return null;
  if (!state.results.length) return { status: 'skipped', reason: 'no_results' };
  const first = state.results[0];
  return articleTopicChoice(first) ? { status: 'ready', id: String(first.id), name: first.name } : null;
 }
 if (!work.results) return null;
 const first = work.results.find(t => t.type !== 'new' && typeof t.name === 'string' && /^\d+$/.test(String(t.topicId || '')));
 if (!first) return { status: 'skipped', reason: 'no_results' };
 // The official insert command separates ID and name with this delimiter.
 if (first.name.includes('---') || first.name.includes('insert-topic:')) return { status: 'skipped', reason: 'unsupported_name' };
 return { status: 'ready', id: String(first.topicId), name: first.name };
}
function waitTopicSearch(ctx, i) {
 const deadline = Date.now() + 15000;
 return new Promise((resolve, reject) => {
  const read = () => { try {
   owned(ctx); const result = topicSearchResult(ctx, i);
   if (result) return resolve(result);
   if (Date.now() >= deadline) return resolve({ status: 'skipped', reason: 'search_unconfirmed' });
   setTimeout(read, 250);
  } catch (error) { reject(error); } }; read();
 });
}
function selectSearchedTopic(ctx, i) {
 const result = ctx['execute_zhihuTopicSearch' + i];
 if (!result) fail('缺少本次话题搜索结果');
 if (result.status === 'skipped') {
  if (ctx.zhihuKind !== 'article') unchangedPin(topicWork(ctx, i));
  return { query: ctx.topics[i], ...result };
 }
 const current = topicSearchResult(ctx, i);
 if (!current || current.id !== result.id || current.name !== result.name) fail('本次话题候选已变化');
 if (ctx.zhihuKind === 'article') {
  const selected = articleForm().topicsRef.getSelectedTopics();
  if (!selected.some(t => String(t.id) === result.id)) {
   const choice = articleTopicChoice(result); if (!choice) fail('本次话题候选已变化'); choice.click();
  }
 } else {
  const work = topicWork(ctx, i); unchangedPin(work);
  if (!pinTopics().some(t => t.id === result.id)) {
   editor().focus();
   return poll(() => {
    owned(ctx); unchangedPin(work);
    const state = editor().getEditorState(), selection = state.getSelection(), last = state.getCurrentContent().getLastBlock();
    return selection.isCollapsed() && selection.getEndKey() === last.getKey() && selection.getEndOffset() === last.getLength();
   }, '正文末尾尚未就绪').then(() => {
    owned(ctx); unchangedPin(work);
    if (!editor().handleCommand('insert-topic:' + result.id + '---' + result.name)) fail('话题尚未添加，请检查原页面');
    return { query: ctx.topics[i], status: 'selected', id: result.id, name: result.name };
   });
  }
 }
 return { query: ctx.topics[i], status: 'selected', id: result.id, name: result.name };
}
function topicConfirmed(ctx, i) {
 const result = ctx['execute_zhihuTopic' + i];
 if (!result) return false;
 if (result.status === 'skipped') return ctx.zhihuKind === 'article' || editor().toHTML() === topicWork(ctx, i).beforeHtml;
 const selected = ctx.zhihuKind === 'article' ? articleForm().topicsRef.getSelectedTopics() : pinTopics();
 return selected.some(t => String(t.id) === result.id && t.name === result.name);
}
function topicsConfirmed(ctx) {
 const selected = ctx.zhihuKind === 'article' ? articleForm().topicsRef.getSelectedTopics() : pinTopics();
 return ctx.topics.every((_, i) => {
  const result = ctx['execute_zhihuTopic' + i];
  return result?.status === 'skipped' || (result?.status === 'selected' && selected.some(t => String(t.id) === result.id && t.name === result.name));
 });
}
`;

// packages/dabi/dabi-publish/zhihu/page.ts
var helpers2 = String.raw`
const fail = (message, errorCode = 'ZHIHU_FORM_CHANGED') => { throw Object.assign(new Error(message), { errorCode }); };
const visible = e => !!e && e.isConnected && !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length) && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).display !== 'none';
const clean = s => String(s || '').replace(/[\u200b\ufeff]/g, '').trim();
const all = selector => [...document.querySelectorAll(selector)];
function fiber(element) {
  let f = element && element[Object.keys(element).find(k => k.startsWith('__reactFiber'))];
  let root = f; while (root?.return) root = root.return;
  return root?.stateNode?.current && root.stateNode.current !== root ? f.alternate || f : f;
}
function propsWhere(element, predicate) {
  for (let f = fiber(element); f; f = f.return) {
    const p = f.stateNode?.props || f.memoizedProps;
    if (p && predicate(p)) return p;
  }
  return null;
}
function editor() {
  const elements = all('.public-DraftEditor-content[contenteditable=true]').filter(visible);
  if (elements.length !== 1) fail('知乎正文编辑器尚未就绪');
  for (let f = fiber(elements[0]); f; f = f.return) if (f.stateNode?.EditableCore && typeof f.stateNode.toHTML === 'function') return f.stateNode;
  fail('知乎编辑器已变化，请保留原页面');
}
function account() {
  const first = document.querySelector('.public-DraftEditor-content, input.VideoUploadButton-fileInput');
  const provider = propsWhere(first, p => p.store && typeof p.store.getState === 'function');
  const state = provider?.store.getState();
  const source = state || JSON.parse(document.getElementById('js-initialData')?.textContent || '{}').initialState;
  const id = source?.entities?.users?.[source.currentUser]?.id;
  if (!id) fail('请在知乎页面登录后继续', 'AUTH_REQUIRED');
  return String(id);
}
function owned(ctx) {
  const before = ctx.execute_zhihuPage;
  if (!before || account() !== before.account) fail('知乎账号已变化，请检查本次任务原页面');
  if (before.editorKey && editor().EditableCore.getEditorKey() !== before.editorKey) fail('知乎编辑器已被替换，请检查本次任务原页面');
}
function button(text, selector = 'button') {
  const found = all(selector).filter(e => visible(e) && clean(e.innerText) === text);
  if (found.length !== 1) fail('未找到唯一的“' + text + '”按钮');
  return found[0];
}
function setText(element, value) {
  if (!element) fail('未找到标题输入框');
  const proto = element.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(element, value);
  element.dispatchEvent(new Event('input', { bubbles: true }));
}
function titleInput() { const items = all('textarea[placeholder="标题"], textarea[placeholder*="请输入标题"]').filter(visible); if(items.length !== 1) fail('标题输入框尚未唯一就绪'); return items[0]; }
function plain() { return editor().getEditorState().getCurrentContent().getPlainText('\n'); }
function bodyText() {
  const content = editor().getEditorState().getCurrentContent();
  return content.getBlockMap().toArray().filter(b => !['atomic', 'image'].includes(b.getType())).map(b => {
    const text = b.getText(); let result = '';
    for(let i = 0; i < text.length; i++) { const key = b.getEntityAt(i); if(key == null || content.getEntity(key).getType() !== 'topic') result += text[i]; }
    return result;
  }).join('\n');
}
function bindFile(input, expected) {
  if (!input || input.disabled) fail('本机素材上传入口尚未就绪');
  const root = document.documentElement;
  root.__dabiZhihuUpload = null;
  input.addEventListener('change', () => {
    const files = [...(input.files || [])], previous = root.__dabiZhihuUpload;
    root.__dabiZhihuUpload = { changes: (previous?.changes || 0) + 1, files,
      valid: files.length === expected.length && files.every((f, i) => f.name === expected[i].split(/[\\/]/).pop() && f.size > 0) };
  }, { capture: true });
}
function injected() {
  const info = document.documentElement.__dabiZhihuUpload;
  if (!info || !info.valid || info.changes !== 1) fail('本次上传文件不完整或已被替换，请检查原页面');
  return info.files;
}
function ideaData() {
  return propsWhere(all('.WritePinV2-Form .public-DraftEditor-content').find(visible), p => p.originalData && 'imageList' in p.originalData)?.originalData;
}
function imagePanel() {
  const input = document.querySelector('input[type=file][accept="image/*"]');
  if (!input) return null;
  // The official insert footer receives only the successful uploads as dataList.
  const insert = all('button').find(e => visible(e) && clean(e.innerText) === '插入图片');
  const footer = propsWhere(insert, p => Array.isArray(p.dataList) && typeof p.insertImages === 'function');
  const header = all('input[type=file][accept="image/*"]').map(e => propsWhere(e, p => Array.isArray(p.errorList))).find(Boolean);
  return { input, insert, footer, header };
}
function uploadedImages() {
  const data = ideaData();
  if (data) return data.imageList || [];
  const list = editor().getImages(editor().getEditorState());
  return list ? list.toArray().map(e => e.getData()) : [];
}
function imagePath(value) {
  try { const u = new URL(value); return u.protocol === 'https:' ? u.origin + u.pathname : ''; } catch { return ''; }
}
function imagesMatch(ctx) {
  const images = uploadedImages(), expected = ctx.execute_zhihuImages;
  if (!Array.isArray(expected) || images.length !== ctx.images.length || expected.length !== images.length) return false;
  return images.every((img, i) => {
    const uploaded = expected[i];
    // The official pin image plugin replaces server hashes with local image IDs.
    // It retains the returned asset URL and only appends a draft_token query.
    const sameImage = ctx.zhihuKind === 'idea'
      ? uploaded.paths.includes(imagePath(img.url || img.src))
      : img.id === uploaded.id;
    return sameImage && !!imagePath(img.url || img.src) && (img.rawWidth || img.width || img['data-rawwidth']) > 0;
  });
}
function pinTopics() { return all('.public-DraftEditor-content a.zed-topic').filter(visible).map(e => ({ name: String(e.textContent || e.innerText).replace(/^#/, ''), id: e.getAttribute('data-topic-id') })); }
function articleForm(required = true) {
  const buttons = all('button').filter(e => visible(e) && clean(e.innerText) === '发布');
  for (let f = buttons.length === 1 ? fiber(buttons[0]) : null; f; f = f.return) {
    const instance = f.stateNode;
    if (instance?.topicsRef?.getSelectedTopics && instance?.disclaimersRef?.getReshipmentDisclaimers) return instance;
  }
  if (required) fail('文章发布表单尚未就绪');
  return null;
}
${topicHelpers}
function poll(check, message, timeout = 20000, errorCode = 'ZHIHU_FORM_NOT_READY') {
  const deadline = Date.now() + timeout;
  return new Promise((resolve, reject) => {
    const read = () => { try { const value = check(); if (value) return resolve(value); if (Date.now() >= deadline) return reject(Object.assign(new Error(message), { errorCode })); setTimeout(read, 250); } catch (e) { reject(e); } }; read();
  });
}
`;
var fn = (body) => `function(ctx) { ${helpers2}
${body}
}`;
var begin = fn(String.raw`
const id = account();
if (ctx.zhihuKind === 'video') {
  bindFile(document.querySelector('input.VideoUploadButton-fileInput'), ctx.video);
  if (!document.querySelector('input.VideoUploadButton-fileInput') || all('textarea[placeholder="标题"]').some(visible)) fail('当前视频页已有编辑内容，请保留原草稿并使用新上传页');
  return { account: id };
}
const e = editor();
if (clean(plain()) || clean(titleInput()?.value) || uploadedImages().length) fail('当前编辑器已有内容，请保留原草稿并使用新编辑页');
return { account: id, editorKey: e.EditableCore.getEditorKey() };
`);
var fill = fn(String.raw`
owned(ctx);
const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
editor().resetWithValue(ctx.content.split('\n').map(line => '<p>' + esc(line) + '</p>').join(''));
setText(titleInput(), ctx.title);
return { account: account(), editorKey: editor().EditableCore.getEditorKey() };
`);
var waitText = fn(String.raw`return poll(() => { owned(ctx); return titleInput()?.value === ctx.title && plain() === ctx.content; }, '知乎标题或正文尚未完整回填');`);
var searchPinTopic = (i) => fn(String.raw`owned(ctx); beginTopic(ctx, ${i});`);
var openImages = fn(String.raw`owned(ctx); editor().focus();
const target = ctx.zhihuKind === 'article' ? document.querySelector('button[aria-label="图片"]') : all('.WritePinToolbar .ZDI--Image24').find(visible)?.closest('button');
if (!target) fail('未找到图片入口'); target.click();`);
var verifyPanel = fn(String.raw`return poll(() => {
owned(ctx);
injected(); const panel = imagePanel();
if (panel?.header?.errorList?.length) fail('知乎图片上传失败，请保留原页面检查，不要整批重传', 'IMAGE_UPLOAD_FAILED');
const files = panel?.footer?.dataList;
if (!files || files.length !== ctx.images.length) return false;
if (!files.every(f => f.status === 'success' && f.data?.id && /^https:\/\//.test(f.data?.url || f.data?.src || ''))) return false;
return files.map(f => ({ id: f.data.id, paths: [...new Set([f.data.src, f.data.url, f.data.originalSrc].map(imagePath).filter(Boolean))] }));
}, '图片尚未全部上传成功，请检查原页面', 90000, 'IMAGE_UPLOAD_FAILED');`);
var insertImages = fn(String.raw`owned(ctx); const panel = imagePanel();
if (!panel?.footer || panel.footer.dataList.length !== ctx.images.length || panel.footer.dataList.some(f => f.status !== 'success' || !f.data?.id)) fail('图片上传结果已变化', 'IMAGE_UPLOAD_FAILED');
panel.insert.click();`);
var waitImages2 = fn(String.raw`return poll(() => {
owned(ctx); return imagesMatch(ctx);
}, '图片尚未完整插入正文，请检查原页面', 30000, 'IMAGE_UPLOAD_FAILED');`);
var waitTopic2 = (i) => fn(String.raw`return waitTopicSearch(ctx, ${i});`);
var selectTopic = (i) => fn(String.raw`owned(ctx); return selectSearchedTopic(ctx, ${i});`);
var verifyTopic2 = (i) => fn(String.raw`return poll(() => { owned(ctx); return topicConfirmed(ctx, ${i}); }, '话题尚未添加或清理完成，请检查原页面');`);
var openArticleTopic = (i) => fn(String.raw`return poll(() => { owned(ctx); return !!articleForm(false); }, '文章发布设置尚未就绪').then(() => {
owned(ctx); const work = beginTopic(ctx, ${i}); if (work.existing || work.skipReason) return;
if (!all('input[placeholder="搜索话题..."]').some(visible)) button('添加话题').click(); });`);
var waitArticleTopic = (i) => fn(String.raw`return poll(() => { owned(ctx); const work = topicWork(ctx, ${i}); return !!(work.existing || work.skipReason || articleSearchState()); }, '文章话题搜索尚未就绪');`);
var fillArticleTopic = (i) => fn(String.raw`owned(ctx); const work = topicWork(ctx, ${i}); if (work.existing || work.skipReason) return;
const state = articleSearchState(); if (!state) fail('文章话题搜索状态已变化'); work.beforeResults = state.results;
if (state.query === work.query) setText(state.input, ''); setText(state.input, work.query);`);
var articleStatement = fn(String.raw`owned(ctx); const choices = all('button[role=combobox]').filter(e => /无声明|包含|虚构创作/.test(e.innerText)); if (choices.length !== 1) fail('未找到文章创作声明'); choices[0].click();`);
var chooseStatement = fn(String.raw`owned(ctx); const items = all('[role=option]').filter(visible).filter(e => clean(e.innerText) === ctx.statementLabel); if(items.length !== 1) fail('未找到指定的创作声明');items[0].click();`);
var verify = fn(String.raw`return poll(() => {
owned(ctx);
if (titleInput()?.value !== ctx.title) fail('知乎标题与本次任务不一致');
const text = clean(bodyText()); const expected = clean(ctx.content);
if (text !== expected) fail('知乎正文与本次任务不一致');
if (!topicsConfirmed(ctx)) fail('已选话题尚未保存完成');
if (ctx.hasImages && !imagesMatch(ctx)) fail('图片数量、顺序或素材与本次任务不一致');
if (ctx.zhihuKind === 'idea') {
  const data = ideaData();
  if (!data || data.title !== ctx.title || data.content !== editor().toHTML()) return false;
  if (data.ringConfig?.selectedRing || data.commentPermission !== 'all') fail('发布设置已变化，请检查原页面');
}
if (ctx.zhihuKind === 'article') {
  const form = articleForm(), p = form.props, draft = p.draft;
  if (!draft?.id || draft.state !== 'draft') fail('当前文章不是本次新建草稿');
  if (draft.updating || draft.title !== ctx.title || draft.content !== editor().toHTML()) return false;
  if (form.disclaimersRef.getReshipmentDisclaimers()?.description !== ctx.statementLabel) fail('文章创作声明与本次任务不一致');
  if (p.scheduledPublishAt || p.selectedColumnId != null || form.state?.checkedQuestionId || draft.commentPermission !== 'all') fail('文章发布设置已变化，请检查原页面');
}
const submit = button(ctx.zhihuKind === 'video' ? '发布视频' : '发布');
if(submit.disabled) return false;
const selected = ctx.zhihuKind === 'article' ? articleForm().topicsRef.getSelectedTopics() : pinTopics();
return { ready: true, imageCount: uploadedImages().length, topicCount: selected.length, skippedTopics: ctx.topics.filter((_, i) => ctx['execute_zhihuTopic' + i]?.status === 'skipped') };
}, '知乎尚未允许发布，请检查原页面提示', 30000);`);
var prepareImages = fn(String.raw`owned(ctx); const panel = imagePanel(); if(!panel || panel.footer?.dataList?.length) fail('图片面板已有素材或尚未就绪'); bindFile(panel.input, ctx.images);`);
var waitImagePanel = fn(String.raw`return poll(() => { owned(ctx); const p = imagePanel(); return !!p?.input && !p.input.disabled; }, '本机图片面板尚未就绪');`);
var waitVideoEntry2 = fn(String.raw`return poll(() => { const input = document.querySelector('input.VideoUploadButton-fileInput'); return !!input && !input.disabled; }, '知乎视频上传入口尚未就绪');`);
var openIdea = fn(String.raw`if(!all('.public-DraftEditor-content[contenteditable=true]').some(visible)) button('发想法').click();`);

// packages/dabi/dabi-publish/zhihu/video.ts
var script2 = (body) => `function(ctx) { ${helpers2}

// Official upload page constant 71795.Ms is an HTTPS placeholder, not a video cover.
const placeholderPath = '/v2-66ed97d7224a9e0b713556aa9b67336a.png';
function coverPath(value) {
 const url = imagePath(value); if (!url) return '';
 const path = new URL(url).pathname; return path === placeholderPath ? '' : path;
}
function videoForm() {
 const el = document.querySelector('.VideoUploadForm');
 return propsWhere(el, p => p.defaultVideo && typeof p.status === 'string');
}
function draft() {
 const el = document.querySelector('.VideoUploadForm .publishGroup');
 for(const child of el?.querySelectorAll('*') || []) {
  const p = propsWhere(child, p => p.draft && typeof p.autoSaveDraft === 'function');
  if(p) return p.draft;
 }
 return null;
}
${body}
}`;
var waitVideo2 = script2(String.raw`return poll(() => {
 owned(ctx); const files = injected(); if (files[0].size > 20 * 1024 * 1024 * 1024) fail('视频超过20GB', 'VIDEO_UPLOAD_FAILED'); const p = videoForm();
 if(p?.status === 'uploadError') fail('知乎视频上传失败，请检查原页面，不要重新上传', 'VIDEO_UPLOAD_FAILED');
 if(!p || p.status !== 'uploaded' || !p.defaultVideo.draftId || !p.defaultVideo.video || !document.querySelector('textarea[placeholder="标题"]')) return false;
 const v = p.defaultVideo;
 if(!coverPath(v.imageUrl) || v.imageUrlFrom !== 2 || !/^\d+$/.test(String(v.video.id || ''))) return false;
 return { draftId: String(v.draftId), video: JSON.parse(JSON.stringify(v.video)), cover: v.imageUrl, coverPath: coverPath(v.imageUrl) };
}, '知乎视频尚未完成上传，请检查原页面，不要重新上传', 300000, 'VIDEO_UPLOAD_UNCONFIRMED');`);
var openCategory = script2(String.raw`owned(ctx); button('选择领域', '.VideoUploadForm button[role=combobox]').click();`);
var chooseCategory = script2(String.raw`owned(ctx); button(ctx.category, '[role=option]').click();`);
var chooseStatement2 = script2(String.raw`owned(ctx);
const modal = all('[role=dialog],.Modal').filter(e => visible(e) && e.innerText.includes('视频标记'))[0];
if(!modal) fail('视频标记选择尚未就绪');
const texts = [...modal.querySelectorAll('.VideoUploadForm-videoTypeModalOption[role=button]')].filter(e => visible(e) && clean(e.innerText) === ctx.statementLabel);
if(texts.length !== 1) fail('未找到唯一的视频标记选项'); texts[0].click();`);
var verifyVideo2 = script2(String.raw`return poll(() => {
 owned(ctx); const p = videoForm(), d = draft(), expected = ctx.execute_zhihuVideo;
 if(!p || p.status !== 'uploaded' || String(p.defaultVideo.draftId) !== expected.draftId || String(p.defaultVideo.video?.id) !== String(expected.video.id)) fail('本次视频已变化');
 if(!coverPath(p.defaultVideo.imageUrl) || coverPath(p.defaultVideo.imageUrl) !== expected.coverPath || p.defaultVideo.imageUrlFrom !== 2) fail('本次视频封面已变化');
 if(!d || d.title !== ctx.title || d.content !== editor().toHTML()) return false;
 if(d.schedule || d.columns?.length || d.ringConfig?.selectedRing) fail('视频含有本次未指定的发布设置');
 if(d.originalReprint !== 'original' || !d.creationStatement?.disclaimer_type || !d.category?.firstLevel) return false;
 if(String(d.video?.id) !== String(expected.video.id) || d.video?.isCustomThumbnail !== false) fail('待发布视频或自动封面设置已变化');
 const labels = all('.VideoUploadForm button[role=combobox]').map(e => clean(e.innerText));
 if(!labels.includes(ctx.statementLabel) || !labels.includes(ctx.category)) return false;
 return { draftId: expected.draftId, cover: expected.cover, statement: ctx.statementLabel, category: ctx.category };
}, '视频正文、标记或所属领域尚未回填，请检查原页面');`);

// packages/dabi/dabi-publish/zhihu/index.ts
var execute4 = (fn4, description, saveAs) => ({ action: "execute", params: { fn: fn4, ...saveAs ? { saveAs } : {} }, description });
var wait5 = (selector, description) => ({ action: "waitForElement", target: { selector }, timeout: 3e4, description });
function create2(kind) {
  const article2 = kind === "article", isVideo = kind === "video";
  const variables = [
    { key: "title", type: "text", label: `\u72EC\u7ACB\u6807\u9898\uFF0C${article2 ? "\u6700\u591A100\u5B57" : "\u6700\u591A50\u5B57"}${kind === "idea" ? "\uFF0C\u53EF\u4E0D\u586B" : ""}` },
    { key: "content", type: "textarea", label: "\u72EC\u7ACB\u6B63\u6587\uFF0C\u7EAF\u6587\u672C\u5E76\u4FDD\u7559\u6BB5\u843D\uFF1B\u4E0D\u89E3\u6790 HTML \u6216 Markdown" },
    { key: "topics", type: "text", label: `\u8BDD\u9898\u641C\u7D22\u8BCD JSON \u6570\u7EC4\uFF0C\u4E0D\u5E26#\uFF1B${article2 ? "\u5F53\u524D\u6700\u591A3\u4E2A" : "\u6700\u591A10\u4E2A"}\uFF0C\u641C\u7D22\u540E\u9009\u62E9\u7B2C\u4E00\u4E2A\u5DF2\u6709\u8BDD\u9898\uFF0C\u6CA1\u7ED3\u679C\u8DF3\u8FC7`, placeholder: '["AI"]' }
  ];
  if (isVideo) variables.push({ key: "video", type: "files", label: "\u4E00\u4E2A\u539F\u521B\u672C\u673A\u89C6\u9891\uFF1B\u4FDD\u7559\u81EA\u52A8\u622A\u5E27\u5C01\u9762", accept: videoExtensions3.join(",") }, { key: "category", type: "text", label: "\u6240\u5C5E\u9886\u57DF\uFF0C\u4F8B\u5982\u79D1\u6280\u4E92\u8054\u7F51\u3001\u6559\u80B2\u3001\u5176\u4ED6\uFF1B\u6309\u5B9E\u9645\u5185\u5BB9\u9009\u62E9" });
  else variables.push({ key: "images", type: "files", label: `\u53EF\u9009\u672C\u673A\u56FE\u7247\u6570\u7EC4\uFF0C\u6700\u591A${article2 ? 20 : 18}\u5F20\uFF1B${article2 ? "\u6309\u987A\u5E8F\u653E\u5728\u6B63\u6587\u672B\u5C3E" : "\u4F5C\u4E3A\u60F3\u6CD5\u9644\u4EF6"}`, accept: imageExtensions2.join(",") });
  if (kind !== "idea") variables.push({ key: "statement", type: "text", label: article2 ? "\u521B\u4F5C\u58F0\u660E\uFF1Anone\uFF08\u9ED8\u8BA4\uFF09/ ai / fiction / spoiler / medical / finance" : "\u89C6\u9891\u6807\u8BB0\uFF1Anone\uFF08\u9ED8\u8BA4\uFF09/ ai / fiction / marketing / opinion" });
  const steps = [
    ...kind === "idea" ? [wait5("button", "\u7B49\u5F85\u521B\u4F5C\u4E2D\u5FC3"), execute4(openIdea, "\u6253\u5F00\u53D1\u60F3\u6CD5\u7F16\u8F91\u5668")] : [],
    isVideo ? execute4(waitVideoEntry2, "\u7B49\u5F85\u77E5\u4E4E\u89C6\u9891\u4E0A\u4F20\u5165\u53E3") : wait5(".public-DraftEditor-content[contenteditable=true]", "\u7B49\u5F85\u77E5\u4E4E\u7F16\u8F91\u5165\u53E3"),
    execute4(begin, "\u6838\u5BF9\u8D26\u53F7\u53CA\u7A7A\u767D\u7F16\u8F91\u533A\u57DF", "zhihuPage"),
    ...isVideo ? [
      { action: "upload", inputSelector: "input.VideoUploadButton-fileInput", value: "{{video}}", description: "\u4E0A\u4F20\u672C\u6B21\u89C6\u9891" },
      execute4(waitVideo2, "\u7B49\u5F85\u77E5\u4E4E\u63A5\u6536\u89C6\u9891\u548C\u751F\u6210\u5C01\u9762", "zhihuVideo")
    ] : [],
    execute4(fill, "\u5206\u522B\u586B\u5199\u5B8C\u6574\u6807\u9898\u548C\u6B63\u6587", "zhihuPage"),
    execute4(waitText, "\u56DE\u8BFB\u6807\u9898\u4E0E\u6B63\u6587"),
    ...!isVideo ? [
      execute4(openImages, "\u6253\u5F00\u56FE\u7247\u7D20\u6750\u9762\u677F"),
      execute4(waitImagePanel, "\u7B49\u5F85\u672C\u673A\u56FE\u7247\u4E0A\u4F20\u5165\u53E3"),
      execute4(prepareImages, "\u6838\u5BF9\u672C\u6B21\u56FE\u7247\u4E0A\u4F20\u5165\u53E3"),
      { action: "upload", inputSelector: 'input[type=file][accept="image/*"]', value: "{{images}}", description: "\u6309\u987A\u5E8F\u4E0A\u4F20\u672C\u6B21\u56FE\u7247" },
      execute4(verifyPanel, "\u6838\u5BF9\u5168\u90E8\u56FE\u7247\u7684\u670D\u52A1\u7AEF\u4E0A\u4F20\u7ED3\u679C", "zhihuImages"),
      execute4(insertImages, "\u63D2\u5165\u672C\u6B21\u4E0A\u4F20\u56FE\u7247"),
      execute4(waitImages2, "\u786E\u8BA4\u56FE\u7247\u5DF2\u7ECF\u5B8C\u6574\u56DE\u586B")
    ].map((step) => ({ ...step, when: "hasImages" })) : [],
    ...Array.from({ length: article2 ? 3 : 10 }, (_, i) => [
      ...article2 ? [execute4(openArticleTopic(i), "\u6253\u5F00\u6587\u7AE0\u8BDD\u9898"), execute4(waitArticleTopic(i), "\u7B49\u5F85\u8BDD\u9898\u641C\u7D22"), execute4(fillArticleTopic(i), "\u641C\u7D22\u672C\u6B21\u8BDD\u9898")] : [execute4(searchPinTopic(i), "\u641C\u7D22\u672C\u6B21\u8BDD\u9898")],
      execute4(waitTopic2(i), "\u7B49\u5F85\u8BDD\u9898\u641C\u7D22\u7ED3\u679C", `zhihuTopicSearch${i}`),
      execute4(selectTopic(i), "\u9009\u62E9\u9996\u4E2A\u5DF2\u6709\u8BDD\u9898\u6216\u8DF3\u8FC7", `zhihuTopic${i}`),
      execute4(verifyTopic2(i), "\u786E\u8BA4\u8BDD\u9898\u5DF2\u4FDD\u5B58\u6216\u5DF2\u8DF3\u8FC7")
    ].map((step) => ({ ...step, when: `topic${i}` }))).flat(),
    ...article2 ? [
      execute4(articleStatement, "\u6253\u5F00\u521B\u4F5C\u58F0\u660E"),
      execute4(chooseStatement, "\u9009\u62E9\u672C\u6B21\u521B\u4F5C\u58F0\u660E")
    ] : isVideo ? [
      { action: "click", target: { selector: 'button[aria-label="\u9009\u62E9\u89C6\u9891\u6807\u8BB0"]' }, description: "\u6253\u5F00\u89C6\u9891\u6807\u8BB0" },
      execute4(chooseStatement2, "\u9009\u62E9\u672C\u6B21\u89C6\u9891\u6807\u8BB0"),
      { action: "click", target: { selector: ".Modal button", text: "\u786E\u8BA4" }, description: "\u786E\u8BA4\u89C6\u9891\u6807\u8BB0" },
      execute4(openCategory, "\u6253\u5F00\u6240\u5C5E\u9886\u57DF"),
      execute4(chooseCategory, "\u9009\u62E9\u6240\u5C5E\u9886\u57DF"),
      execute4(verifyVideo2, "\u6838\u5BF9\u672C\u6B21\u89C6\u9891\u3001\u5C01\u9762\u3001\u58F0\u660E\u548C\u9886\u57DF")
    ] : [],
    execute4(verify, "\u6838\u5BF9\u5B8C\u6574\u5185\u5BB9\u4E0E\u53D1\u5E03\u8BBE\u7F6E", "zhihuForm"),
    {
      action: "activateAndWaitForResponse",
      target: { selector: isVideo ? ".VideoUploadForm-submitButton" : "button", text: isVideo ? "\u53D1\u5E03\u89C6\u9891" : "\u53D1\u5E03" },
      timeout: 12e4,
      description: "\u53D1\u5E03\u4E00\u6B21\u5E76\u786E\u8BA4\u77E5\u4E4E\u53D7\u7406\u7ED3\u679C",
      params: {
        activation: "mouseClickWithFallback",
        urlPattern: "https://www.zhihu.com/api/v4/content/publish*",
        successPath: "code",
        successEquals: 0,
        requiredPaths: ["data.result"],
        saveAs: "publishReceipt",
        responseHandler: "zhihu-publish"
      }
    }
  ];
  return {
    prepareVariables: (v) => prepareVariables5(kind, v),
    validateVariables: (v) => validateFiles4(kind, v),
    responseHandlers: { "zhihu-publish": (r) => parsePublishReceipt5(kind, r) },
    script: {
      id: `zhihu-${kind}`,
      platform: "zhihu",
      name: `\u77E5\u4E4E \xB7 ${{ idea: "\u53D1\u60F3\u6CD5", article: "\u5199\u6587\u7AE0", video: "\u53D1\u89C6\u9891" }[kind]}`,
      taskName: `zhihu_publish_${kind}`,
      description: "\u4E00\u6B21\u5B8C\u6210\u4E0A\u4F20\u3001\u586B\u5199\u3001\u8BDD\u9898\u9009\u62E9\u3001\u6700\u7EC8\u53D1\u5E03\u53CA\u7ED3\u679C\u6838\u9A8C\u3002\u4E0D\u652F\u6301\u53EA\u5B58\u8349\u7A3F\uFF0C\u4E0D\u4F20mode\u3002\u7ED3\u679C\u672A\u77E5\u65F6\u4FDD\u7559\u539F\u9875\uFF0C\u4E0D\u91CD\u590D\u63D0\u4EA4\u3002",
      startUrl: article2 ? "https://zhuanlan.zhihu.com/write" : isVideo ? "https://www.zhihu.com/upload-video?entry=navPanel" : "https://www.zhihu.com/creator",
      dedupeWindowMs: 3e5,
      humanize: { mistakeRate: 0, extraPauseRate: 0 },
      variables,
      steps
    }
  };
}
var zhihuAutomations = ["idea", "article", "video"].map(create2);

// packages/dabi/dabi-publish/guanghe/content-review.ts
var fail = (message) => {
  throw publishError("GUANGHE_CONTENT_REVIEW_FAILED", message);
};
var record8 = (value) => !!value && typeof value === "object" && !Array.isArray(value);
var text3 = (value) => typeof value === "string" && !!value.trim();
var evidence = (value) => Array.isArray(value) && value.length > 0 && value.every(text3);
function parseContentReview(value) {
  let review = value;
  if (typeof review === "string") {
    try {
      review = JSON.parse(review);
    } catch {
      return fail("\u56FE\u6587\u6838\u5BF9\u8BB0\u5F55\u987B\u4E3A\u5B8C\u6574\u7684 JSON \u5BF9\u8C61\uFF0C\u8BF7\u5148\u9010\u5F20\u67E5\u770B\u6700\u7EC8\u56FE\u7247");
    }
  }
  if (!record8(review)) return fail("\u8BF7\u5148\u9010\u5F20\u67E5\u770B\u6700\u7EC8\u56FE\u7247\uFF0C\u518D\u63D0\u4F9B\u56FE\u6587\u6838\u5BF9\u8BB0\u5F55");
  return review;
}
function validateContentReview(variables) {
  if (variables.contentReview === void 0) {
    throw publishError("GUANGHE_CONTENT_REVIEW_REQUIRED", "\u7F3A\u5C11\u56FE\u6587\u6838\u5BF9\u8BB0\u5F55\uFF0C\u8BF7\u5148\u9010\u5F20\u67E5\u770B\u6700\u7EC8\u56FE\u7247\u5E76\u636E\u6B64\u751F\u6210\u6807\u9898\u3001\u6B63\u6587\uFF0C\u4E0D\u80FD\u76F4\u63A5\u53D1\u5E03");
  }
  const review = parseContentReview(variables.contentReview);
  if (!["concept", "product", "experience"].includes(review.kind)) return fail("\u56FE\u6587\u987B\u660E\u786E\u533A\u5206\u6982\u5FF5\u5C55\u793A\u3001\u771F\u5B9E\u5546\u54C1\u4ECB\u7ECD\u6216\u771F\u5B9E\u4F53\u9A8C");
  if (!text3(review.title) || review.title !== variables.title || !text3(review.content) || review.content !== variables.content) {
    return fail("\u6807\u9898\u6216\u6B63\u6587\u4E0E\u5DF2\u6838\u5BF9\u7248\u672C\u4E0D\u4E00\u81F4\uFF0C\u8BF7\u6309\u6700\u7EC8\u56FE\u7247\u91CD\u65B0\u6838\u5BF9\u5BF9\u5E94\u6587\u6848\uFF0C\u4FDD\u7559\u5408\u683C\u7D20\u6750");
  }
  const files2 = variables.images;
  if (!Array.isArray(review.images) || review.images.length !== files2.length) return fail("\u8BF7\u6309\u672C\u6B21\u56FE\u7247\u6570\u91CF\u548C\u987A\u5E8F\u9010\u5F20\u63D0\u4F9B\u6838\u5BF9\u8BB0\u5F55");
  for (const [index, image2] of review.images.entries()) {
    if (!record8(image2) || image2.path !== files2[index]) return fail("\u6838\u5BF9\u8BB0\u5F55\u7684\u56FE\u7247\u8DEF\u5F84\u6216\u987A\u5E8F\u4E0E\u672C\u6B21\u7D20\u6750\u4E0D\u4E00\u81F4\uFF0C\u8BF7\u91CD\u65B0\u6838\u5BF9");
    if (!["generated", "original", "unknown"].includes(image2.source) || !text3(image2.subject) || !evidence(image2.visibleFacts)) {
      return fail("\u6BCF\u5F20\u56FE\u7247\u987B\u8BB0\u5F55\u771F\u5B9E\u6765\u6E90\u3001\u6240\u89C1\u4E3B\u4F53\u548C\u53EF\u89C1\u4E8B\u5B9E\uFF0C\u4E0D\u80FD\u4EE5\u63D0\u793A\u8BCD\u4EE3\u66FF\u67E5\u770B\u56FE\u7247");
    }
  }
  const checks2 = review.checks;
  if (!record8(checks2) || ["sameSubject", "textSupported", "noInventedExperience"].some((key) => checks2[key] !== true)) {
    return fail("\u5546\u54C1\u4E00\u81F4\u6027\u3001\u6587\u6848\u4F9D\u636E\u6216\u771F\u5B9E\u4F53\u9A8C\u6838\u5BF9\u5C1A\u672A\u901A\u8FC7\uFF0C\u8BF7\u4FEE\u6B63\u5BF9\u5E94\u95EE\u9898\u540E\u518D\u53D1\u5E03");
  }
  if (review.kind === "concept") {
    if (!text3(review.conceptDisclosure) || !/概念|示意/.test(review.conceptDisclosure) || !variables.title.includes(review.conceptDisclosure) && !variables.content.includes(review.conceptDisclosure)) {
      return fail("\u6982\u5FF5\u5C55\u793A\u987B\u5728\u6807\u9898\u6216\u6B63\u6587\u4E2D\u660E\u786E\u5199\u51FA\u6982\u5FF5\u6216\u793A\u610F\u6027\u8D28\uFF0C\u4E0D\u80FD\u5192\u5145\u5728\u552E\u5546\u54C1\u6216\u5B9E\u62CD\u4F53\u9A8C");
    }
    if (variables.brands?.length || variables.itemIds?.length) {
      return fail("\u6982\u5FF5\u5C55\u793A\u4E0D\u80FD\u5173\u8054\u771F\u5B9E\u54C1\u724C\u6807\u7B7E\u6216\u5728\u552E\u5546\u54C1\uFF0C\u8BF7\u5148\u6838\u5B9E\u5177\u4F53\u5546\u54C1\u4F9D\u636E");
    }
  } else if (!evidence(review.productEvidence)) {
    return fail("\u4ECB\u7ECD\u771F\u5B9E\u5546\u54C1\u987B\u6709\u53EF\u6838\u5B9E\u7684\u5546\u54C1\u8D44\u6599\u6216\u5B9E\u7269\u4F9D\u636E\uFF0C\u751F\u6210\u753B\u9762\u672C\u8EAB\u4E0D\u80FD\u4F5C\u4E3A\u5546\u54C1\u8BC1\u636E");
  }
  if (review.kind === "experience") {
    if (review.images.some((image2) => image2.source !== "original") || !evidence(review.experienceEvidence)) {
      return fail("\u4F53\u9A8C\u578B\u79CD\u8349\u987B\u6709\u771F\u5B9E\u62CD\u6444\u7D20\u6750\u548C\u771F\u5B9E\u4F53\u9A8C\u4F9D\u636E\uFF0C\u751F\u6210\u56FE\u7247\u6216\u6765\u6E90\u4E0D\u660E\u7684\u56FE\u7247\u4E0D\u80FD\u66FF\u4EE3");
    }
  }
}

// packages/dabi/dabi-publish/guanghe/input.ts
var statements3 = {
  none: "\u5185\u5BB9\u65E0\u9700\u6807\u6CE8",
  fiction: "\u542B\u865A\u6784\u6F14\u7ECE\u5185\u5BB9",
  reprint: "\u5185\u5BB9\u4E3A\u8F6C\u8F7D",
  opinion: "\u4E2A\u4EBA\u89C2\u70B9\uFF0C\u4EC5\u4F9B\u53C2\u8003",
  marketing: "\u5185\u5BB9\u542B\u8425\u9500\u4FE1\u606F"
};
var statementValues = { none: "0", fiction: "2", reprint: "4", opinion: "5", marketing: "6" };
var excludedContentWording = /(?:^|[^a-z])(?:ai|aigc)(?=$|[^a-z])/i;
var promotionalTagWording = /安利|必买|必入|闭眼入|下单|领券|优惠|购买推荐/;
var experienceTagWording = /亲测|测评|评测|回购/;
var fail2 = (message) => {
  throw publishError("GUANGHE_INVALID_INPUT", message);
};
function imageCount(value) {
  const count = typeof value === "string" && /^[1-9]$/.test(value) ? Number(value) : value;
  if (typeof count !== "number" || !Number.isInteger(count) || count < 1 || count > 9) return fail2("\u56FE\u7247\u5F20\u6570\u987B\u4E3A1\uFF5E9\u7684\u6574\u6570");
  return count;
}
function names(value, label) {
  if (value === void 0 || value === "") return [];
  let parsed = value;
  if (typeof value === "string") {
    try {
      parsed = JSON.parse(value);
    } catch {
      return fail2(`${label}\u8BF7\u4F7F\u7528\u540D\u79F0\u7684 JSON \u6570\u7EC4`);
    }
  }
  if (!Array.isArray(parsed) || parsed.some((x) => typeof x !== "string" || !x.trim())) return fail2(`${label}\u5FC5\u987B\u662F\u975E\u7A7A\u540D\u79F0\u6570\u7EC4`);
  const result = parsed.map((x) => x.trim());
  if (new Set(result).size !== result.length) return fail2(`${label}\u5B58\u5728\u91CD\u590D\u9879\uFF0C\u8BF7\u5148\u6838\u5BF9`);
  return result;
}
function prepareContent(input, kind) {
  const allowed = ["title", "content", "images", "imageCount", "category", "activityMode", "statement", "sourceUrl", "itemIds", "activity", "music", "musicMode", "brands", "tags", "tagMode", "mentions"];
  const keys = kind === "image" ? allowed.concat("contentReview") : allowed.filter((k) => !["images", "imageCount", "itemIds"].includes(k)).concat("video");
  if (Object.keys(input).some((k) => !keys.includes(k))) return fail2("\u5B58\u5728\u672A\u652F\u6301\u7684\u53D1\u5E03\u53C2\u6570\uFF0C\u8BF7\u6309\u5149\u5408\u80FD\u529B\u6E05\u5355\u586B\u5199");
  const title4 = typeof input.title === "string" ? input.title.trim() : input.title, content2 = input.content;
  if (typeof title4 !== "string" || !title4 || title4.length > 30) return fail2("\u5149\u5408\u6807\u9898\u987B\u4E3A 1\uFF5E30 \u4E2A UTF-16 \u5B57\u7B26\uFF0C\u5DE5\u5177\u4E0D\u4F1A\u622A\u65AD");
  if (/[\r\n]/.test(title4)) return fail2("\u5149\u5408\u6807\u9898\u987B\u4E3A\u5355\u884C\u6587\u5B57\uFF0C\u8BF7\u5C06\u6362\u884C\u6539\u4E3A\u7A7A\u683C\u540E\u518D\u53D1\u5E03");
  if (typeof content2 !== "string" || content2.trim().length < (kind === "image" ? 10 : 1) || content2.length > 1e3) return fail2(kind === "image" ? "\u56FE\u6587\u6B63\u6587\u987B\u4E3A 10\uFF5E1000 \u4E2A UTF-16 \u5B57\u7B26\uFF0C\u5DE5\u5177\u4E0D\u4F1A\u622A\u65AD" : "\u5546\u54C1\u89C6\u9891\u63CF\u8FF0\u987B\u4E3A 1\uFF5E1000 \u4E2A UTF-16 \u5B57\u7B26\uFF0C\u5DE5\u5177\u4E0D\u4F1A\u622A\u65AD");
  const statement3 = input.statement ?? "none";
  if (typeof statement3 !== "string" || !Object.hasOwn(statements3, statement3)) return fail2("\u672C\u6B21\u53D1\u5E03\u4F7F\u7528\u5185\u5BB9\u65E0\u9700\u6807\u6CE8\uFF0C\u8BF7\u4F20\u5165 none\uFF1B\u5176\u4ED6\u53D7\u652F\u6301\u58F0\u660E\u4E3A fiction\u3001reprint\u3001opinion \u6216 marketing");
  const sourceUrl = input.sourceUrl ?? "";
  if (typeof sourceUrl !== "string") return fail2("\u8F6C\u8F7D\u6765\u6E90\u5FC5\u987B\u662F\u5B8C\u6574\u94FE\u63A5");
  if (statement3 === "reprint") {
    try {
      const u = new URL(sourceUrl);
      if (!["http:", "https:"].includes(u.protocol) || u.username || u.password) return fail2("\u8BF7\u63D0\u4F9B\u6709\u6548\u7684\u8F6C\u8F7D\u6765\u6E90\u94FE\u63A5");
    } catch {
      return fail2("\u8F6C\u8F7D\u5185\u5BB9\u5FC5\u987B\u63D0\u4F9B\u6765\u6E90\u94FE\u63A5");
    }
  } else if (sourceUrl) return fail2("\u53EA\u6709\u8F6C\u8F7D\u58F0\u660E\u53EF\u4EE5\u586B\u5199\u6765\u6E90\u94FE\u63A5");
  const itemIds = names(input.itemIds, "\u5173\u8054\u5546\u54C1");
  if (itemIds.length > 6 || itemIds.some((id) => !/^\d+$/.test(id))) return fail2("\u5173\u8054\u5546\u54C1\u8BF7\u63D0\u4F9B\u6700\u591A 6 \u4E2A\u51C6\u786E\u7684\u5546\u54C1 ID");
  const result = {
    ...input,
    title: title4,
    content: content2,
    statement: statement3,
    sourceUrl,
    ...kind === "image" && input.imageCount !== void 0 ? { imageCount: imageCount(input.imageCount) } : {},
    statementLabel: statements3[statement3],
    statementValue: statementValues[statement3],
    itemIds,
    brands: names(input.brands, "\u54C1\u724C\u6807\u7B7E"),
    tags: names(input.tags, "\u5185\u5BB9\u6807\u7B7E"),
    mentions: names(input.mentions, "@\u597D\u53CB")
  };
  if (kind === "image" && input.contentReview !== void 0) result.contentReview = parseContentReview(input.contentReview);
  if (kind === "image" && result.tags.some((tag) => promotionalTagWording.test(tag) || result.contentReview?.kind !== "experience" && experienceTagWording.test(tag))) {
    return fail2("\u5185\u5BB9\u6807\u7B7E\u4E0D\u80FD\u5305\u542B\u8D2D\u4E70\u63A8\u8350\u6216\u65E0\u4F9D\u636E\u7684\u4F53\u9A8C\u6D4B\u8BC4\uFF0C\u8BF7\u9009\u62E9\u4E0E\u753B\u9762\u76F8\u7B26\u7684\u4E2D\u6027\u54C1\u7C7B\u6807\u7B7E");
  }
  for (const key of ["activity", "music"]) {
    if (input[key] !== void 0 && (typeof input[key] !== "string" || !input[key].trim())) return fail2(`${key === "activity" ? "\u8BDD\u9898\u6D3B\u52A8" : "\u97F3\u4E50"}\u987B\u586B\u5199\u51C6\u786E\u5B8C\u6574\u540D\u79F0`);
    result[key] = typeof input[key] === "string" ? input[key].trim() : "";
  }
  const musicMode = input.musicMode ?? (result.music ? "specified" : "recommended");
  if (!["recommended", "specified", "none"].includes(musicMode)) return fail2("\u97F3\u4E50\u9009\u62E9\u65B9\u5F0F\u987B\u4E3A recommended\u3001specified \u6216 none");
  if (musicMode === "specified" ? !result.music : !!result.music) return fail2("\u6307\u5B9A\u6B4C\u66F2\u65F6\u8BF7\u4F7F\u7528 specified\uFF0C\u63A8\u8350\u97F3\u4E50\u6216\u4E0D\u52A0\u97F3\u4E50\u65F6\u4E0D\u80FD\u540C\u65F6\u586B\u5199\u6B4C\u540D");
  result.musicMode = musicMode;
  result.guangheRecommendedMusic = musicMode === "recommended";
  result.guangheHasMusic = musicMode !== "none";
  if (input.category !== void 0 && (typeof input.category !== "string" || !input.category.trim())) return fail2("\u8BF7\u63D0\u4F9B\u7528\u4E8E\u9009\u62E9\u5185\u5BB9\u6807\u7B7E\u7684\u5546\u54C1\u54C1\u7C7B");
  result.category = typeof input.category === "string" ? input.category.trim() : "";
  const activityMode = input.activityMode ?? "none";
  if (activityMode !== "none" || result.activity) return fail2("\u5149\u5408\u56FE\u6587\u548C\u89C6\u9891\u5747\u4E0D\u53C2\u4E0E\u8BDD\u9898\u6D3B\u52A8\uFF0C\u8BF7\u79FB\u9664\u6D3B\u52A8\u540D\u79F0\u5E76\u4F7F\u7528 activityMode=none");
  result.activityMode = "none";
  result.guangheActivityQuery = "";
  result.guangheHasActivity = false;
  for (let i = 0; i < 6; i++) result[`guangheItem${i}`] = itemIds[i] ?? "";
  result.guangheHasItems = itemIds.length > 0;
  const tagMode = input.tagMode ?? (result.tags.length ? "specified" : "auto");
  if (!["auto", "specified", "none"].includes(tagMode)) return fail2("\u5185\u5BB9\u6807\u7B7E\u987B\u4E3A auto\u3001specified \u6216 none");
  if (tagMode !== "specified" && result.tags.length) return fail2("\u6307\u5B9A\u5185\u5BB9\u6807\u7B7E\u65F6\u8BF7\u4F7F\u7528 specified\uFF0C\u4E0D\u80FD\u540C\u65F6\u81EA\u52A8\u9009\u62E9\u6216\u8DF3\u8FC7");
  if (tagMode === "specified" && !result.tags.length) return fail2("\u8BF7\u63D0\u4F9B\u9700\u8981\u9009\u62E9\u7684\u5185\u5BB9\u6807\u7B7E\u5B8C\u6574\u540D\u79F0");
  if (result.tags.length > 4) return fail2("\u5185\u5BB9\u6807\u7B7E\u6700\u591A\u9009\u62E9 4 \u4E2A");
  if (tagMode === "auto" && !result.category) return fail2("\u81EA\u52A8\u9009\u62E9\u5185\u5BB9\u6807\u7B7E\u9700\u8981\u672C\u6B21\u5546\u54C1\u54C1\u7C7B category");
  result.tagMode = tagMode;
  result.guangheAutoTags = tagMode === "auto";
  result.guangheHasInline = result.guangheAutoTags || ["brands", "tags", "mentions"].some((k) => result[k].length > 0);
  if ([title4, content2, ...["brands", "tags", "mentions"].flatMap((k) => result[k])].some((text5) => excludedContentWording.test(text5))) return fail2("\u6807\u9898\u3001\u6B63\u6587\u548C\u9644\u52A0\u6807\u7B7E\u542B\u6709\u672C\u6B21\u8981\u6C42\u6392\u9664\u7684\u5B57\u6837\uFF0C\u8BF7\u4FEE\u6539\u5BF9\u5E94\u6587\u6848\u540E\u518D\u53D1\u5E03");
  if (content2.length + ["brands", "tags", "mentions"].reduce((n, k) => n + result[k].reduce((a, x) => a + x.length + 2, 0), 0) > 1e3) return fail2("\u6B63\u6587\u52A0\u6807\u7B7E\u6216\u597D\u53CB\u540E\u53EF\u80FD\u8D85\u8FC7 1000 \u5B57\uFF0C\u8BF7\u7F29\u77ED\u540E\u518D\u63D0\u4EA4");
  return result;
}
function prepareVariables6(input) {
  return prepareContent(input, "image");
}
function prepareVideoVariables(input) {
  return prepareContent(input, "video");
}
function validateVideo(variables) {
  const files2 = variables.video;
  if (!Array.isArray(files2) || files2.length !== 1 || typeof files2[0] !== "string" || !files2[0].trim()) return fail2("\u5149\u5408\u89C6\u9891\u9700\u8981\u4E14\u53EA\u5141\u8BB8\u4E00\u4E2A\u672C\u673A\u5546\u54C1\u89C6\u9891");
  if (!/\.mp4$/i.test(files2[0])) return fail2("\u5149\u5408\u5546\u54C1\u89C6\u9891\u8BF7\u4F7F\u7528 MP4 \u6587\u4EF6");
}
function validateImages(variables) {
  const files2 = variables.images;
  if (!Array.isArray(files2) || files2.length < 1 || files2.length > 9 || files2.some((x) => typeof x !== "string" || !x.trim())) return fail2("\u5149\u5408\u56FE\u6587\u9700\u8981 1\uFF5E9 \u5F20\u672C\u673A\u56FE\u7247");
  if (new Set(files2).size !== files2.length) return fail2("\u56FE\u7247\u5217\u8868\u5305\u542B\u91CD\u590D\u6587\u4EF6\uFF0C\u8BF7\u5148\u6838\u5BF9\u56FE\u7247\u987A\u5E8F");
  const imageNames = /* @__PURE__ */ new Set();
  for (const file2 of files2) {
    const name = file2.split(/[\\/]/).at(-1) ?? "";
    if (!/\.(jpe?g|png|webp)$/i.test(name)) return fail2("\u672C\u6B21\u56FE\u6587\u4EC5\u652F\u6301 JPG\u3001JPEG\u3001PNG \u6216 WEBP \u56FE\u7247");
    if (name.length > 50) return fail2("\u56FE\u7247\u6587\u4EF6\u540D\u4E0D\u80FD\u8D85\u8FC7 50 \u4E2A\u5B57\u7B26\uFF0C\u8BF7\u5148\u91CD\u547D\u540D\u7D20\u6750");
    const stem = name.replace(/\.(jpe?g|png|webp)$/i, "");
    if (imageNames.has(stem)) return fail2("\u56FE\u7247\u4E3B\u6587\u4EF6\u540D\u91CD\u590D\uFF0C\u65E0\u6CD5\u6838\u5BF9\u4E0A\u4F20\u987A\u5E8F\uFF0C\u8BF7\u5148\u91CD\u547D\u540D\u7D20\u6750");
    imageNames.add(stem);
  }
  if (variables.imageCount !== void 0) {
    const expected = imageCount(variables.imageCount);
    if (files2.length !== expected) return fail2(`\u672C\u6B21\u9700\u8981${expected}\u5F20\u56FE\u7247\uFF0C\u5B9E\u9645\u4E3A${files2.length}\u5F20\uFF1B\u8BF7\u6309\u672C\u6B21\u8981\u6C42\u51C6\u5907\u7D20\u6750\uFF0C\u4E0D\u80FD\u6539\u7528\u5176\u4ED6\u56FE\u7247\u7EE7\u7EED\u53D1\u5E03`);
  }
  validateContentReview(variables);
}

// packages/dabi/dabi-publish/guanghe/receipt.ts
function record9(value) {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
function parsePublishReceipt6(response) {
  const unknown4 = () => {
    throw publishError("PUBLISH_RESULT_UNKNOWN", "\u672A\u80FD\u786E\u8BA4\u5149\u5408\u53D1\u5E03\u7ED3\u679C\uFF0C\u8BF7\u5148\u5230\u5185\u5BB9\u7BA1\u7406\u6838\u5B9E\uFF0C\u4E0D\u8981\u91CD\u590D\u53D1\u5E03");
  };
  if (!response || !Number.isFinite(response.status) || response.status <= 0) return unknown4();
  if ([401, 403].includes(response.status)) throw publishError("AUTH_REQUIRED", "\u5149\u5408\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u5728\u539F\u9875\u9762\u5904\u7406\u5E76\u6838\u5B9E\u53D1\u5E03\u7ED3\u679C");
  if ([461, 471].includes(response.status)) throw publishError("RISK_CAPTCHA", "\u5149\u5408\u9700\u8981\u5B89\u5168\u9A8C\u8BC1\uFF0C\u8BF7\u5728\u539F\u9875\u9762\u5904\u7406\u5E76\u6838\u5B9E\u53D1\u5E03\u7ED3\u679C");
  if (response.status >= 500) return unknown4();
  if (response.status < 200 || response.status >= 300) throw publishError("PUBLISH_REJECTED", "\u5E73\u53F0\u672A\u53D7\u7406\u672C\u6B21\u5185\u5BB9\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762");
  const body = response.body;
  if (!record9(body) || !Array.isArray(body.ret) || !body.ret.length || body.ret.some((x) => typeof x !== "string")) return unknown4();
  const codes = body.ret.map((x) => x.split("::")[0]);
  if (codes.some((x) => /SESSION_EXPIRED|TOKEN_EXPIRED|TOKEN_EMPTY|USER_NOT_LOGIN|LOGIN_REQUIRED/.test(x))) throw publishError("AUTH_REQUIRED", "\u5149\u5408\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u5728\u539F\u9875\u9762\u767B\u5F55\u5E76\u6838\u5B9E\u53D1\u5E03\u7ED3\u679C");
  if (codes.some((x) => /RGV587|CAPTCHA|VALIDATE|USER_VALIDATE|TRAFFIC_LIMIT/.test(x))) throw publishError("RISK_CAPTCHA", "\u5149\u5408\u9700\u8981\u4EBA\u5DE5\u9A8C\u8BC1\uFF0C\u8BF7\u5728\u539F\u9875\u9762\u5904\u7406\u5E76\u6838\u5B9E\u53D1\u5E03\u7ED3\u679C");
  if (codes.some((x) => x !== "SUCCESS")) throw publishError("PUBLISH_REJECTED", "\u5149\u5408\u672A\u53D7\u7406\u672C\u6B21\u5185\u5BB9\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762\u63D0\u793A");
  const id = record9(body.data) ? body.data.result : void 0;
  if (!(typeof id === "string" && id.trim() || typeof id === "number" && Number.isSafeInteger(id) && id > 0)) return unknown4();
  return { accepted: true, contentId: String(id).trim() };
}

// packages/dabi/dabi-publish/guanghe/page.ts
function createPage(kind) {
  const isVideo = kind === "video";
  const startUrl4 = `https://huodong.taobao.com/wow/z/guang/gg_publish/gg-${isVideo ? "video" : "picture"}?ugc_scene=pc_newcreator_${isVideo ? "video" : "pic"}&pageType=${isVideo ? "video" : "article"}&site=guangguang`;
  const selectors6 = {
    title: 'input[placeholder="\u52A0\u4E2A\u6807\u9898\u8BA9\u5185\u5BB9\u66F4\u5438\u5F15\u4EBA"]',
    picture: "#picture-upload-wrapper .next-picture-uploader",
    imageDialog: "#ice-add-image-dialog",
    upload: '#ice-add-image-dialog input[type="file"][accept="image/*"]',
    uploaded: "#picture-upload-wrapper .picture-cover-wrapper",
    itemTrigger: '[class*="item-v2--items-trigger--"]',
    itemDialog: '[role="dialog"][class*="item-v2--dialog-wrapper--"]',
    itemSearch: '[role="dialog"] input[placeholder="\u8F93\u5165\u5546\u54C1\u5173\u952E\u8BCD\u6216\u5546\u54C1ID"]',
    itemSearchButton: '[role="dialog"] [role="button"][aria-label="\u641C\u7D22"]',
    itemConfirm: '[role="dialog"][class*="item-v2--dialog-wrapper--"] .next-dialog-footer button.next-btn-primary',
    statement: "label.next-radio-wrapper",
    submit: "button.next-btn-primary"
  };
  const runtime5 = `function() {
    function fail(message) { throw new Error(message); }
    function visible(el) { if (!el || el.nodeType !== 1) return false; var s=getComputedStyle(el),r=el.getBoundingClientRect(); return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'&&Number(s.opacity||1)>0; }
    function all(selector,root) { return Array.from((root||document).querySelectorAll(selector)).filter(visible); }
    function one(selector,root) { var a=all(selector,root); if(a.length!==1) fail('\u5F53\u524D\u63A7\u4EF6\u5C1A\u672A\u5C31\u7EEA\u6216\u5B58\u5728\u591A\u4E2A\u5339\u914D\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762'); return a[0]; }
    function fiber(el,test) {
      if(!el)return null;var k=Object.keys(el).find(function(k){return /^__react(Fiber|InternalInstance)\\$/.test(k)}),f=el[k],root=f;
      for(var i=0;root?.return&&i<150;i++)root=root.return;
      // DOM \u4FDD\u5B58\u7684 Fiber \u53CA\u5176 return \u53EF\u80FD\u6307\u5411\u4E0A\u6B21\u6E32\u67D3\uFF1B\u5373\u4F7F\u6839\u76F8\u540C\uFF0C\u7236\u94FE\u4E5F\u672A\u5FC5\u662F current\u3002
      // \u4ECE\u5DF2\u63D0\u4EA4\u6839\u6309 child/sibling \u627E\u5230\u8BE5 DOM\uFF0C\u5E76\u4F7F\u7528\u5B9E\u9645\u904D\u5386\u8DEF\u5F84\u8BFB\u53D6\u5F53\u524D\u7236\u7EC4\u4EF6\u3002
      var current=root?.stateNode?.current;
      if(current){var pending=[{node:current,parent:null}],visited=0;
        while(pending.length&&visited++<30000){var entry=pending.pop(),n=entry.node;
          if(n.stateNode===el){for(var a=entry;a;a=a.parent){var props=a.node.memoizedProps;if(props&&test(props))return props}return null}
          if(n.sibling)pending.push({node:n.sibling,parent:entry.parent});if(n.child)pending.push({node:n.child,parent:entry});
        }return null;
      }
      for(var i=0;f&&i<45;i++,f=f.return){var p=f.memoizedProps;if(p&&test(p))return p;}return null;
    }
    function editor() { var p=fiber(document.querySelector('[data-cangjie-content]'),function(p){return !!p.value?.controller?.value?.document}); if(!p)fail('\u6B63\u6587\u7F16\u8F91\u5668\u5C1A\u672A\u5C31\u7EEA');return p.value.controller; }
    var u=new URL(location.href);
    if(u.origin!=='https://huodong.taobao.com'||u.pathname!=='/wow/z/guang/gg_publish/gg-${isVideo ? "video" : "picture"}'||u.searchParams.get('ugc_scene')!=='pc_newcreator_${isVideo ? "video" : "pic"}'||u.searchParams.get('pageType')!=='${isVideo ? "video" : "article"}'||u.searchParams.has('contentId')||u.searchParams.has('content_data'))fail('\u5F53\u524D\u4E0D\u662F\u65B0\u7684\u5149\u5408${isVideo ? "\u89C6\u9891" : "\u56FE\u6587"}\u53D1\u5E03\u9875\uFF0C\u5DF2\u505C\u6B62');
    var user=window.__USER_INFO__,config=window.publishConfig;
    if(!user?.userId)fail('\u5149\u5408\u5C1A\u672A\u767B\u5F55\uFF0C\u8BF7\u5148\u5728\u5F53\u524D\u8D26\u53F7\u767B\u5F55');
    if(!config?.publishParams||config.pageConfig?.publishMtop!=='mtop.taobao.media.guang.pcPublish.publish')fail('\u5149\u5408\u53D1\u5E03\u9875\u9762\u5C1A\u672A\u5C31\u7EEA\u6216\u5DF2\u53D8\u5316');
    var p=fiber(document.querySelector('${isVideo ? ".creator-add-video-v2" : "#picture-upload-wrapper"}'),function(p){return !!p.store?.getState&&typeof p.selectContentAll==='function'${isVideo ? "&&p.isVideo===true" : ""}});
    if(!p)fail('\u5149\u5408\u8868\u5355\u5C1A\u672A\u5C31\u7EEA');
    var form=p.selectContentAll(p.store.getState());
    function own(ctx){var a=ctx?.execute_guanghePage;if(!a||a.accountKey!==String(user.userId)||a.documentId!==performance.timeOrigin)fail('\u5149\u5408\u8D26\u53F7\u6216\u7F16\u8F91\u9875\u9762\u5DF2\u53D8\u5316\uFF0C\u5DF2\u505C\u6B62');return a;}
    function boundImages(){return (form.pics||[]).map(function(x){return {url:x.url||x.picUrl||'',width:Number(x.width),height:Number(x.height),name:x.name||x.fileName||''}})}
    function body(){return editor().value.document.nodes.map(function(n){return n.text}).join('\\n');}
    // \u4E0E\u5B98\u65B9 getValue \u7684\u4E09\u4EFD\u6587\u6848\u4E00\u81F4\uFF1A\u5C55\u793A\u6587\u5B57\u3001\u5E26\u6807\u7B7E\u5360\u4F4D\u7684\u539F\u6587\u3001\u539F\u751F\u6807\u7B7E\u6570\u636E\u3002
    function copy(){var elements=[];function read(n,raw){if(['topic','brand','at'].includes(n.type)){if(raw){elements.push(n.data.data);return '{##['+n.data.data?.type+']##}'}return String(n.data.text||'')}return n.nodes?n.nodes.map(function(child){return read(child,raw)}).join(''):String(n.text||'')}var nodes=editor().value.document.nodes;var text=nodes.map(function(n){return read(n,false)}).join('\\n'),raw=nodes.map(function(n){return read(n,true)}).join('\\n');return {text:text,raw:raw,elements:elements};}
    function sameValue(a,b){if(a===b)return true;if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;var keys=Object.keys(a);return keys.length===Object.keys(b).length&&keys.every(function(k){return Object.prototype.hasOwnProperty.call(b,k)&&sameValue(a[k],b[k])})}
    function savedCopyMatches(){var current=copy();return form.title===current.text&&form.titleRaw===current.raw&&sameValue(form.titleElements,current.elements);}
    function inlineIdentity(n){return {text:n.data.text,id:String(n.data.id||''),subType:n.data.data?.subType||''}}
    function validInline(n){var raw=n.data.data||{};return !!n.data.id||(n.type==='topic'&&raw.subType==='hashtag_customize'&&raw.name===n.data.text&&((typeof raw.popularity==='string'&&/^\\d+$/.test(raw.popularity))||(typeof raw.popularity==='number'&&Number.isFinite(raw.popularity)&&raw.popularity>=0)))}
    function inlineLength(){return editor().value.document.getInlines().reduce(function(total,n){return total+String(n.data.text||'').length+2},0)}
    function snapshot(){return {accountKey:String(user.userId),title:one('${selectors6.title}').value,boundTitle:String(form.shortTitle||''),body:body(),pictures:boundImages(),items:(form.items||[]).map(function(x){return String(x.itemId||x.id)}),topicId:String(form.topicId||''),topics:form.topics||[],music:form.music||null,source:form.contentSource||null,onlineTime:form.onlineTime||form.online_time||''${isVideo ? ",video:form.video||{},videoStatus:form.videoStatus,fileId:String(form.fileId||''),cover:form.coverUser||{}" : ""}};}
    async function wait(test,message,timeout){var until=Date.now()+(timeout||20000);while(Date.now()<until){var v=test();if(v)return v;await new Promise(function(r){setTimeout(r,250)})}fail(message)}
    function setInput(el,value){var proto=el.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(proto,'value').set.call(el,value);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));}
    function exact(selector,text,root){var a=all(selector,root).filter(function(e){return e.textContent.trim()===text});if(a.length!==1)fail('\u672A\u627E\u5230\u552F\u4E00\u7684 '+text+'\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');return a[0]}
    return {component:p,form:form,user:user,config:config,visible:visible,all:all,one:one,fiber:fiber,editor:editor,copy:copy,savedCopyMatches:savedCopyMatches,inlineIdentity:inlineIdentity,validInline:validInline,inlineLength:inlineLength,own:own,images:boundImages,body:body,snapshot:snapshot,wait:wait,setInput:setInput,exact:exact,fail:fail};
  }`;
  const beginPublish3 = `function(ctx){
    var p=(${runtime5})();var s=p.snapshot();
    if(s.title||s.boundTitle||s.body.trim()||s.pictures.length||s.items.length||s.topicId||s.music||s.source||s.onlineTime${isVideo ? "||s.fileId||Object.keys(s.video).length||Object.keys(s.cover).length||s.videoStatus" : ""})p.fail('\u5F53\u524D\u9875\u9762\u5DF2\u6709\u5185\u5BB9\u3001\u8349\u7A3F\u6216\u53D1\u5E03\u8BBE\u7F6E\uFF0C\u5DE5\u5177\u4E0D\u4F1A\u8986\u76D6\uFF0C\u8BF7\u4F7F\u7528\u7A7A\u767D\u53D1\u5E03\u9875');
    var params=p.config.publishParams;
    if(Number(params.${isVideo ? "video_short_title_max" : "short_title_max"})!==30||Number(params.text_max)!==1000||Number(params.${isVideo ? "video_text_min" : "text_min"})!==${isVideo ? 0 : 10}${isVideo ? "||params.media_type!=='video'" : ""})p.fail('\u5149\u5408\u6587\u6848\u89C4\u5219\u5DF2\u53D8\u5316\uFF0C\u8BF7\u5148\u6838\u5BF9\u9875\u9762');
    return {accountKey:String(p.user.userId),documentId:performance.timeOrigin};
  }`;
  const waitForImageUpload2 = `async function(ctx){
    var p=(${runtime5})();p.own(ctx);
    await p.wait(function(){
      var dialogs=p.all('${selectors6.imageDialog}');
      if(dialogs.length>1)p.fail('\u5B58\u5728\u591A\u4E2A\u56FE\u7247\u9009\u62E9\u7A97\u53E3\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
      if(!dialogs.length)return false;
      var inputs=dialogs[0].querySelectorAll('input[type="file"][accept="image/*"]');
      if(inputs.length>1)p.fail('\u56FE\u7247\u4E0A\u4F20\u5165\u53E3\u4E0D\u552F\u4E00\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
      var input=inputs[0];if(!input||input.disabled)return false;
      if(ctx.images.length>1&&!input.multiple)p.fail('\u5F53\u524D\u4E0A\u4F20\u5165\u53E3\u4E0D\u652F\u6301\u591A\u5F20\u56FE\u7247\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
      return true;
    },'\u56FE\u7247\u7A7A\u95F4\u5C1A\u672A\u51C6\u5907\u597D\u63A5\u6536\u672C\u6B21\u56FE\u7247\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
    (${runtime5})().own(ctx);return {ready:true};
  }`;
  const verifyUploadedImages2 = `function(ctx){
    var p=(${runtime5})();p.own(ctx);
    if(p.all('${selectors6.imageDialog}').length)p.fail('\u56FE\u7247\u5C1A\u672A\u5B8C\u6210\u56DE\u586B\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
    var images=p.images();
    if(images.length!==ctx.images.length)p.fail('\u672C\u6B21\u56FE\u7247\u5C1A\u672A\u5168\u90E8\u4E0A\u4F20\u5E76\u56DE\u586B\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
    function stem(name){return String(name).replace(/\\.(jpe?g|png|webp)$/i,'')}
    images.forEach(function(x,i){var name=String(ctx.images[i]).split(/[\\\\/]/).pop();if(!/^https:\\/\\//.test(x.url)||!Number.isFinite(x.width)||!Number.isFinite(x.height)||stem(x.name)!==stem(name))p.fail('\u7B2C'+(i+1)+'\u5F20\u56FE\u7247\u7684\u987A\u5E8F\u6216\u4E0A\u4F20\u7ED3\u679C\u4E0E\u6307\u5B9A\u7D20\u6750\u4E0D\u4E00\u81F4\uFF0C\u5DF2\u505C\u6B62\u53D1\u5E03\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');if(x.width<720||x.height<720)p.fail('\u7B2C'+(i+1)+'\u5F20\u56FE\u7247\u5C3A\u5BF8\u4E3A'+x.width+'\xD7'+x.height+'\u50CF\u7D20\uFF0C\u5BBD\u548C\u9AD8\u5747\u987B\u81F3\u5C11720\u50CF\u7D20\uFF0C\u5DF2\u505C\u6B62\u53D1\u5E03')});
    if(new Set(images.map(function(x){return x.url})).size!==images.length)p.fail('\u672C\u6B21\u56FE\u7247\u5B58\u5728\u91CD\u590D\u7684\u4E0A\u4F20\u7ED3\u679C\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
    return images;
  }`;
  const waitForImagesReady2 = `async function(ctx){
    var p=(${runtime5})();p.own(ctx);var last='',since=0;
    return await p.wait(function(){
      var q=(${runtime5})();q.own(ctx);
      if(q.all('.next-message-error').length)q.fail('\u672C\u6B21\u56FE\u7247\u5904\u7406\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
      var images=q.images();
      if(images.length>ctx.images.length)q.fail('\u672C\u6B21\u56FE\u7247\u6570\u91CF\u4E0E\u8981\u6C42\u4E0D\u4E00\u81F4\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
      if(q.all('${selectors6.imageDialog}').length||images.length!==ctx.images.length||images.some(function(x){return !x.url||!x.name||!Number.isFinite(x.width)||!Number.isFinite(x.height)||x.width<=0||x.height<=0})){last='';since=0;return false}
      var ready=(${verifyUploadedImages2})(ctx),key=JSON.stringify(ready);
      if(key!==last){last=key;since=Date.now();return false}
      return Date.now()-since>=3000?ready:false;
    },'\u672C\u6B21\u56FE\u7247\u4FE1\u606F\u5C1A\u672A\u5B8C\u6574\u56DE\u586B\uFF0C\u8BF7\u4FDD\u7559\u539F\u9875\u9762\u548C\u7D20\u6750',30000);
  }`;
  function selectItem2(index) {
    return `async function(ctx){
    var p=(${runtime5})();p.own(ctx);var id=ctx.itemIds[${index}];
    var root=p.one('${selectors6.itemDialog}'),input=p.one('input[placeholder="\u8F93\u5165\u5546\u54C1\u5173\u952E\u8BCD\u6216\u5546\u54C1ID"]',root);
    p.setInput(input,id);p.one('[role="button"][aria-label="\u641C\u7D22"]',root).click();
    var card=await p.wait(function(){var links=p.all('a[href]',root).filter(function(a){try{return new URL(a.href).searchParams.get('id')===id}catch(e){return false}});if(links.length!==1)return false;return links[0].closest('[class*="item-v2--itemCard--"]')},'\u672A\u627E\u5230\u6307\u5B9A\u5546\u54C1\uFF0C\u8BF7\u6838\u5BF9\u5546\u54C1 ID');
    var check=p.one('input[type="checkbox"]',card);if(!check.checked)check.click();
    await p.wait(function(){return check.checked},'\u5546\u54C1\u672A\u9009\u4E2D\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  }`;
  }
  const verifyItems2 = `async function(ctx){var p=(${runtime5})();p.own(ctx);await p.wait(function(){var q=(${runtime5})();return JSON.stringify((q.form.items||[]).map(function(x){return String(x.itemId||x.id)}))===JSON.stringify(ctx.itemIds)},'\u5173\u8054\u5546\u54C1\u5C1A\u672A\u6B63\u786E\u56DE\u586B');}`;
  const selectTitle3 = `function(ctx){var p=(${runtime5})();p.own(ctx);var input=p.one('${selectors6.title}');input.focus();input.select();}`;
  const fillTitle2 = `async function(ctx){
    var p=(${runtime5})();p.own(ctx);var input=p.one('${selectors6.title}');
    input.focus();p.setInput(input,ctx.title);input.blur();var since=0;
    await p.wait(function(){var q=(${runtime5})();q.own(ctx);var s=q.snapshot();
      if(s.title!==ctx.title||s.boundTitle!==ctx.title){since=0;return false}
      if(!since){since=Date.now();return false}return Date.now()-since>=750;
    },'\u6807\u9898\u5C1A\u672A\u5B8C\u6574\u5199\u5165\uFF0C\u8BF7\u4FDD\u7559\u539F\u9875\u9762\u548C\u7D20\u6750',10000);
    return {verified:true};
  }`;
  const fillBody2 = `function(ctx){var p=(${runtime5})();p.own(ctx);var E=window.everCangjie,c=p.editor();
    if(!E?.Text?.create||!E?.Block?.create||!E?.Document?.create||!E?.Value?.create)p.fail('\u6B63\u6587\u7F16\u8F91\u5668\u5DF2\u53D8\u5316\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
    var nextDocument=E.Document.create({nodes:String(ctx.content).split('\\n').map(function(line){return E.Block.create({type:'paragraph',nodes:[E.Text.create(line)]})})});
    c.setValue(E.Value.create({document:nextDocument})).command('moveToEndOfDocument').flush();
    if(p.body()!==ctx.content)p.fail('\u6B63\u6587\u672A\u5B8C\u6574\u5199\u5165\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  }`;
  const commitBody2 = `async function(ctx){var p=(${runtime5})();p.own(ctx);
    if(p.all('.richText-search-modal').length)p.fail('\u8FD8\u6709\u672A\u5B8C\u6210\u7684\u6807\u7B7E\u9009\u62E9\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
    if(p.body()!==ctx.content)p.fail('\u6B63\u6587\u4E0E\u672C\u6B21\u786E\u8BA4\u5185\u5BB9\u4E0D\u4E00\u81F4\uFF0C\u8BF7\u4FDD\u7559\u539F\u9875\u9762\u548C\u7D20\u6750');
    p.one('${selectors6.title}').dispatchEvent(new MouseEvent('mousedown',{bubbles:true}));var since=0;
    await p.wait(function(){var q=(${runtime5})();q.own(ctx);
      if(q.body()!==ctx.content)q.fail('\u6B63\u6587\u4E0E\u672C\u6B21\u786E\u8BA4\u5185\u5BB9\u4E0D\u4E00\u81F4\uFF0C\u8BF7\u4FDD\u7559\u539F\u9875\u9762\u548C\u7D20\u6750');
      if(!q.savedCopyMatches()){since=0;return false}
      if(!since){since=Date.now();return false}return Date.now()-since>=750;
    },'\u6B63\u6587\u53CA\u6807\u7B7E\u5C1A\u672A\u5B8C\u6574\u4FDD\u5B58\uFF0C\u8BF7\u4FDD\u7559\u539F\u9875\u9762\u548C\u7D20\u6750',10000);
    return {verified:true};
  }`;
  const selectRecommendedMusic2 = `async function(ctx){var p=(${runtime5})();p.own(ctx);
    if(p.form.music?.id)p.fail('\u5F53\u524D\u5DF2\u6709\u97F3\u4E50\uFF0C\u5DE5\u5177\u4E0D\u4F1A\u66FF\u6362\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
    function bound(card){var title=card.querySelector('.card-right-name');return title&&p.fiber(title,function(v){return !!v.value?.id&&typeof v.onPlay==='function'})}
    var selected=await p.wait(function(){
      var cards=p.all('.music-recommend-list .music-recommend-card');if(!cards.length)return false;
      var card=cards[0],props=bound(card);if(!props)return false;
      if(['-1','-2'].includes(String(props.value.status)))p.fail('\u7B2C\u4E00\u9996\u63A8\u8350\u97F3\u4E50\u5DF2\u4E0B\u67B6\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
      return {card:card,id:String(props.value.id)};
    },'\u672C\u6B21\u63A8\u8350\u97F3\u4E50\u5C1A\u672A\u5C31\u7EEA\u6216\u6CA1\u6709\u53EF\u7528\u6B4C\u66F2\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
    (${runtime5})().own(ctx);var current=bound(selected.card);
    if(!selected.card.isConnected||!current||String(current.value.id)!==selected.id)p.fail('\u63A8\u8350\u97F3\u4E50\u5DF2\u53D8\u5316\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
    selected.card.click();
    await p.wait(function(){var fresh=(${runtime5})();fresh.own(ctx);
      var cards=fresh.all('.music-selected-card');if(cards.length!==1)return false;
      var props=bound(cards[0]);return String(fresh.form.music?.id||'')===selected.id&&!!props&&String(props.value.id)===selected.id;
    },'\u6240\u9009\u63A8\u8350\u97F3\u4E50\u5C1A\u672A\u6B63\u786E\u56DE\u586B\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
    return selected.id;
  }`;
  const selectMusic2 = `async function(ctx){var p=(${runtime5})();p.own(ctx);
    p.one('[data-autolog-container="music-selector-card"]').click();
    var input=await p.wait(function(){return p.all('input[placeholder="\u641C\u7D22\u6B4C\u66F2\u540D\u79F0/\u6B4C\u624B"]')[0]},'\u97F3\u4E50\u9009\u62E9\u7A97\u53E3\u5C1A\u672A\u6253\u5F00');
    p.setInput(input,ctx.music);
    var title=await p.wait(function(){var a=p.all('.music-space-list .card-right-name').filter(function(e){return e.textContent.trim()===ctx.music});if(a.length>1)p.fail('\u5B58\u5728\u540C\u540D\u97F3\u4E50\uFF0C\u8BF7\u660E\u786E\u6B4C\u66F2\u548C\u6B4C\u624B');return a[0]},'\u672A\u627E\u5230\u6307\u5B9A\u97F3\u4E50\uFF0C\u8BF7\u6838\u5BF9\u5B8C\u6574\u540D\u79F0');
    var card=title.closest('.card-style');if(!card)p.fail('\u97F3\u4E50\u9009\u62E9\u63A7\u4EF6\u5DF2\u53D8\u5316');card.click();p.one('.music-space-footer button.confirm').click();
    await p.wait(function(){return !p.all('.music-space-content').length&&p.all('.music-selected-card .card-right-name').some(function(e){return e.textContent.trim()===ctx.music})},'\u97F3\u4E50\u5C1A\u672A\u56DE\u586B');
    var id=String((${runtime5})().form.music?.id||'');if(!id)p.fail('\u97F3\u4E50\u8EAB\u4EFD\u672A\u80FD\u786E\u8BA4\uFF0C\u5DF2\u505C\u6B62');return id;
  }`;
  const selectInline2 = `async function(ctx){var p=(${runtime5})();p.own(ctx);
    var groups=[['brands','\u54C1\u724C\u6807\u7B7E','.brand-card','.brand-card-name','brand'],['tags','\u5185\u5BB9\u6807\u7B7E','.hashTag-card','.hashTag-card-desc','topic'],['mentions','\u597D\u53CB','.at-card','.at-card-name','at']];
    function inlines(type){return p.editor().value.document.getInlines().filter(function(n){return n.type===type}).map(function(n){return Object.assign(p.inlineIdentity(n),{valid:p.validInline(n)})})}
    async function search(group,query){
      p.editor().command('moveToEndOfDocument').flush();p.exact('.richText-foot-operation-text',group[1]).click();
      await p.wait(function(){return p.all('.richText-search-modal').length===1},'\u6807\u7B7E\u9009\u62E9\u7A97\u53E3\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
      p.editor().command('insertText',query).flush();
      var readySince=0,lastSignature='';
      return await p.wait(function(){
        var root=p.all('.richText-search-modal')[0];if(!root)return false;
        if(group[0]==='tags'){
          var list=root.querySelector('.richText-search-list-box');
          var search=p.fiber(list,function(v){return typeof v.text==='string'&&!!v.controller&&typeof v.handleSelect==='function'});
          var loading=p.fiber(list,function(v){return v.tip==='\u52A0\u8F7D\u4E2D'&&typeof v.visible==='boolean'});
          if(!search||search.text.trim()!==query||!loading||loading.visible){readySince=0;return false;}
          var signature=p.all(group[3],root).map(function(e){return e.textContent}).join('|');
          if(!readySince||signature!==lastSignature){readySince=Date.now();lastSignature=signature;return false;}
          if(Date.now()-readySince<750)return false;
          return {root:root,search:search};
        }
        return p.all(group[3],root).length?{root:root}:false;
      },'\u6807\u7B7E\u5019\u9009\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
    }
    async function choose(group,name,el){
      if(p.body().length+p.inlineLength()+name.length+2>1000)p.fail('\u6DFB\u52A0\u5E73\u53F0\u5185\u5BB9\u6807\u7B7E\u540E\u6B63\u6587\u5C06\u8D85\u957F\uFF0C\u8BF7\u7F29\u77ED\u6B63\u6587');
      var card=el.closest(group[2]);if(!card)p.fail('\u6807\u7B7E\u9009\u62E9\u63A7\u4EF6\u5DF2\u53D8\u5316');
      var before=inlines(group[4]);card.click();
      await p.wait(function(){var actual=inlines(group[4]);return actual.length===before.length+1&&actual.some(function(n){return n.text===name&&n.valid})&&!p.all('.richText-search-modal').length},'\u6240\u9009\u6807\u7B7E\u6216\u597D\u53CB\u5C1A\u672A\u52A0\u5165\u6B63\u6587');
    }
    for(var g of groups){
      if(g[0]==='tags'&&ctx.guangheAutoTags){
        for(var i=0;i<3;i++){
          var result=await search(g,ctx.category),existing=inlines('topic');
          var candidates=p.all(g[3],result.root).filter(function(el){
            var name=el.textContent.trim().replace(/^#\\s*/,''),card=el.closest(g[2]);
            return name.toLocaleLowerCase().includes(ctx.category.toLocaleLowerCase())&&!(${!isVideo}&&(${promotionalTagWording}.test(name)||(ctx.contentReview?.kind!=='experience'&&${experienceTagWording}.test(name))))&&!existing.some(function(n){return n.text===name})&&card&&!card.textContent.includes('\u65B0\u5EFA\u6807\u7B7E')&&card.getAttribute('aria-disabled')!=='true';
          });
          var el=candidates[0];
          if(!el){p.editor().command(result.search.removeHashTagMask).flush();await p.wait(function(){return !p.all('.richText-search-modal').length},'\u6807\u7B7E\u9009\u62E9\u7A97\u53E3\u5C1A\u672A\u5173\u95ED');if(!existing.length)p.fail('\u6CA1\u6709\u53EF\u7528\u7684\u54C1\u7C7B\u76F8\u5173\u5185\u5BB9\u6807\u7B7E\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');break;}
          await choose(g,el.textContent.trim().replace(/^#\\s*/,''),el);
        }
      }else for(var name of ctx[g[0]]){
        var result=await search(g,name);
        var matches=p.all(g[3],result.root).filter(function(e){return e.textContent.trim().replace(/^#\\s*/,'')===name&&!e.closest(g[2])?.textContent.includes('\u65B0\u5EFA\u6807\u7B7E')});
        if(matches.length!==1)p.fail('\u672A\u627E\u5230\u552F\u4E00\u7684\u6307\u5B9A\u6807\u7B7E\u6216\u597D\u53CB\uFF0C\u8BF7\u6838\u5BF9\u540D\u79F0');
        await choose(g,name,matches[0]);
      }
    }
    return {tags:inlines('topic').map(function(n){return {text:n.text,id:n.id,subType:n.subType}})};
  }`;
  const selectStatement3 = `async function(ctx){var p=(${runtime5})();p.own(ctx);p.exact('label.next-radio-wrapper',ctx.statementLabel).click();
    await p.wait(function(){var fresh=(${runtime5})();fresh.own(ctx);return fresh.exact('label.next-radio-wrapper',ctx.statementLabel).querySelector('input').checked&&fresh.form.contentSource?.fromType===ctx.statementValue},'\u521B\u4F5C\u8005\u58F0\u660E\u5C1A\u672A\u6B63\u786E\u56DE\u586B');
    if(ctx.statement==='reprint'){var input=await p.wait(function(){return p.all('input').find(function(e){return e.placeholder&&/\u94FE\u63A5|\u6765\u6E90/.test(e.placeholder)})},'\u8F6C\u8F7D\u6765\u6E90\u8F93\u5165\u6846\u5C1A\u672A\u51FA\u73B0');p.setInput(input,ctx.sourceUrl);if(input.value!==ctx.sourceUrl)p.fail('\u8F6C\u8F7D\u6765\u6E90\u672A\u5B8C\u6574\u5199\u5165')}
  }`;
  const verifyForm5 = `function(ctx){var p=(${runtime5})();p.own(ctx);var s=p.snapshot(),expected=ctx.execute_guangheImages;
    if(s.title!==ctx.title||s.boundTitle!==ctx.title)p.fail('\u6807\u9898\u4E0E\u672C\u6B21\u786E\u8BA4\u5185\u5BB9\u4E0D\u4E00\u81F4\uFF0C\u8BF7\u4FDD\u7559\u539F\u9875\u9762\u548C\u7D20\u6750');
    if(s.body!==ctx.content||s.body.length+p.inlineLength()>1000||s.body.trim().length<${isVideo ? 1 : 10})p.fail('\u6B63\u6587\u4E0E\u672C\u6B21\u786E\u8BA4\u5185\u5BB9\u4E0D\u4E00\u81F4\uFF0C\u8BF7\u4FDD\u7559\u539F\u9875\u9762\u548C\u7D20\u6750');
    var inline=p.editor().value.document.getInlines();var groups=[['brands','brand'],['tags','topic'],['mentions','at']];
    if([s.title,s.body].concat(inline.map(function(n){return n.data.text})).some(function(text){return ${excludedContentWording}.test(text)}))p.fail('\u6807\u9898\u3001\u6B63\u6587\u548C\u9644\u52A0\u6807\u7B7E\u542B\u6709\u672C\u6B21\u8981\u6C42\u6392\u9664\u7684\u5B57\u6837\uFF0C\u8BF7\u4FDD\u7559\u539F\u9875\u9762\u548C\u7D20\u6750');
    if(${!isVideo}&&inline.some(function(n){return n.type==='topic'&&(${promotionalTagWording}.test(n.data.text)||(ctx.contentReview?.kind!=='experience'&&${experienceTagWording}.test(n.data.text)))}))p.fail('\u5185\u5BB9\u6807\u7B7E\u542B\u8D2D\u4E70\u63A8\u8350\u6216\u65E0\u4F9D\u636E\u7684\u4F53\u9A8C\u6D4B\u8BC4\uFF0C\u8BF7\u4FDD\u7559\u539F\u9875\u9762\u548C\u7D20\u6750');
    for(var g of groups){var actual=inline.filter(function(n){return n.type===g[1]});var expectedNames=g[0]==='tags'&&ctx.guangheAutoTags?ctx.execute_guangheInline?.tags:ctx[g[0]].map(function(text){return {text:text}});if(!expectedNames||(g[0]==='tags'&&ctx.guangheAutoTags&&(!expectedNames.length||expectedNames.length>3))||actual.length!==expectedNames.length||actual.some(function(n,i){return n.data.text!==expectedNames[i].text||!p.validInline(n)||(typeof expectedNames[i].id==='string'&&String(n.data.id||'')!==expectedNames[i].id)||(expectedNames[i].subType&&n.data.data?.subType!==expectedNames[i].subType)}))p.fail('\u54C1\u724C\u3001\u5185\u5BB9\u6807\u7B7E\u6216\u597D\u53CB\u4E0E\u672C\u6B21\u9009\u62E9\u4E0D\u4E00\u81F4');}
    if(!p.savedCopyMatches())p.fail('\u6B63\u6587\u6216\u6807\u7B7E\u7684\u4FDD\u5B58\u5185\u5BB9\u4E0D\u4E00\u81F4\uFF0C\u8BF7\u4FDD\u7559\u539F\u9875\u9762\u548C\u7D20\u6750');
    ${isVideo ? "" : `if(!Array.isArray(expected)||s.pictures.length!==expected.length||s.pictures.some(function(x,i){return ['url','width','height','name'].some(function(k){return x[k]!==expected[i]?.[k]})}))p.fail('\u56FE\u7247\u6570\u91CF\u3001\u987A\u5E8F\u6216\u5185\u5BB9\u5DF2\u53D8\u5316\uFF0C\u5DF2\u505C\u6B62');`}

    if(JSON.stringify(s.items)!==JSON.stringify(ctx.itemIds))p.fail('\u5173\u8054\u5546\u54C1\u4E0E\u672C\u6B21\u9009\u62E9\u4E0D\u4E00\u81F4\uFF0C\u5DF2\u505C\u6B62');
    if(s.topicId)p.fail('\u672C\u6B21\u4E0D\u53C2\u4E0E\u8BDD\u9898\u6D3B\u52A8\uFF0C\u5F53\u524D\u9875\u9762\u5DF2\u6709\u6D3B\u52A8\uFF0C\u5DF2\u505C\u6B62\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
    if(ctx.guangheHasMusic?(!ctx.execute_guangheMusic||String(s.music?.id||'')!==ctx.execute_guangheMusic||p.all('.music-selected-card').length!==1):!!s.music?.id)p.fail('\u97F3\u4E50\u4E0E\u672C\u6B21\u5355\u66F2\u9009\u62E9\u4E0D\u4E00\u81F4');
    if(p.all('input[placeholder="\u8BF7\u9009\u62E9\u65E5\u671F\u548C\u65F6\u95F4"]')[0]?.disabled!==true||s.onlineTime)p.fail('\u672C\u6B21\u8981\u6C42\u7ACB\u5373\u53D1\u5E03\uFF0C\u8BF7\u5148\u53D6\u6D88\u5B9A\u65F6\u8BBE\u7F6E');
    if(!p.exact('label.next-radio-wrapper',ctx.statementLabel).querySelector('input').checked||s.source?.fromType!==ctx.statementValue)p.fail('\u521B\u4F5C\u8005\u58F0\u660E\u4E0E\u672C\u6B21\u8981\u6C42\u4E0D\u4E00\u81F4');
    if(ctx.statement==='reprint'&&s.source?.forwardFrom!==ctx.sourceUrl)p.fail('\u8F6C\u8F7D\u6765\u6E90\u4E0E\u672C\u6B21\u8981\u6C42\u4E0D\u4E00\u81F4');
    if(p.all('[role="dialog"],[aria-modal="true"]').length)p.fail('\u8FD8\u6709\u672A\u5B8C\u6210\u7684\u9009\u62E9\u7A97\u53E3\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
    return {verified:true};
  }`;
  return { startUrl: startUrl4, selectors: selectors6, runtime: runtime5, beginPublish: beginPublish3, waitForImageUpload: waitForImageUpload2, verifyUploadedImages: verifyUploadedImages2, waitForImagesReady: waitForImagesReady2, selectItem: selectItem2, verifyItems: verifyItems2, selectTitle: selectTitle3, fillTitle: fillTitle2, fillBody: fillBody2, commitBody: commitBody2, selectRecommendedMusic: selectRecommendedMusic2, selectMusic: selectMusic2, selectInline: selectInline2, selectStatement: selectStatement3, verifyForm: verifyForm5 };
}
var { startUrl: startUrl2, selectors: selectors2, runtime, beginPublish: beginPublish2, waitForImageUpload, verifyUploadedImages, waitForImagesReady, selectItem, verifyItems, selectTitle: selectTitle2, fillTitle, fillBody, commitBody, selectRecommendedMusic, selectMusic, selectInline, selectStatement, verifyForm: verifyForm3 } = createPage("image");

// packages/dabi/dabi-publish/guanghe/index.ts
var execute5 = (fn4, description, saveAs) => ({ action: "execute", params: { fn: fn4, ...saveAs ? { saveAs } : {} }, description });
var names2 = (key, label) => ({ key, type: "text", label, placeholder: '["\u5B8C\u6574\u540D\u79F0"]' });
var guangheImageAutomation = {
  prepareVariables: prepareVariables6,
  validateVariables: validateImages,
  responseHandlers: { "guanghe-publish-receipt": parsePublishReceipt6 },
  script: {
    id: "guanghe-image",
    platform: "guanghe",
    name: "\u6DD8\u5B9D\u5149\u5408 \xB7 \u53D1\u5E03\u56FE\u6587",
    taskName: "guanghe_publish_image",
    description: "\u53D1\u5E03\u6DD8\u5B9D\u5149\u5408\u56FE\u6587\u3002\u8C03\u7528\u524D\u8BFB\u53D6 dabi-publish \u6280\u80FD\u7684 references/guanghe.md\uFF0C\u6309\u5176\u4E2D\u7684\u7D20\u6750\u51C6\u5907\u3001\u5185\u5BB9\u6838\u5BF9\u548C\u53C2\u6570\u89C4\u5219\u6267\u884C\uFF1B\u4E00\u6B21\u5B8C\u6210\u4E0A\u4F20\u3001\u586B\u5199\u3001\u63D0\u4EA4\u53CA\u53D7\u7406\u786E\u8BA4\u3002",
    // 用户确认使用光合创作者账号；不进入淘宝/天猫商家店铺选择。
    merchantTargetPolicy: "none",
    dedupeWindowMs: 3e5,
    startUrl: startUrl2,
    humanize: { typingSpeed: "normal", mouseSpeed: "normal", mistakeRate: 0, extraPauseRate: 0 },
    variables: [
      { key: "title", type: "text", label: "\u6807\u9898\uFF081\uFF5E30\u4E2AUTF-16\u5B57\u7B26\uFF0C\u5355\u884C\uFF09" },
      { key: "content", type: "textarea", label: "\u6B63\u6587\uFF0810\uFF5E1000\u4E2AUTF-16\u5B57\u7B26\uFF0C\u4FDD\u7559\u5206\u6BB5\uFF09" },
      { key: "images", type: "files", label: "\u672C\u673A\u56FE\u7247\u7EDD\u5BF9\u8DEF\u5F84JSON\u6570\u7EC4\uFF081\uFF5E9\u5F20\uFF09", accept: ".jpg,.jpeg,.png,.webp", placeholder: '["\u672C\u673A\u771F\u5B9E\u56FE\u7247\u7EDD\u5BF9\u8DEF\u5F84"]' },
      { key: "imageCount", type: "number", label: "\u53EF\u9009\u76EE\u6807\u5F20\u6570\uFF081\uFF5E9\uFF09" },
      { key: "contentReview", type: "textarea", label: "\u5FC5\u586B\u56FE\u6587\u6838\u5BF9\u8BB0\u5F55JSON\uFF0C\u7ED3\u6784\u89C1references/guanghe.md" },
      { key: "category", type: "text", label: "\u5546\u54C1\u54C1\u7C7B\uFF08\u7528\u4E8E\u5185\u5BB9\u6807\u7B7E\uFF09" },
      { key: "activityMode", type: "select", label: "\u8BDD\u9898\u6D3B\u52A8", default: "none", options: [{ value: "none", label: "\u4E0D\u53C2\u4E0E\u8BDD\u9898\u6D3B\u52A8" }] },
      { key: "statement", type: "text", label: "\u521B\u4F5C\u8005\u58F0\u660E", default: "none" },
      { key: "sourceUrl", type: "text", label: "\u8F6C\u8F7D\u6765\u6E90\u94FE\u63A5\uFF08\u4EC5reprint\uFF09" },
      { key: "itemIds", type: "text", label: "\u53EF\u9009\u5173\u8054\u5546\u54C1ID\u7684JSON\u6570\u7EC4\uFF08\u6700\u591A6\u4E2A\uFF09", placeholder: '["\u5546\u54C1ID"]' },
      { key: "musicMode", type: "select", label: "\u97F3\u4E50\u9009\u62E9\u65B9\u5F0F", default: "recommended", options: [{ value: "recommended", label: "\u7B2C\u4E00\u9996\u63A8\u8350\u97F3\u4E50" }, { value: "specified", label: "\u6307\u5B9A\u4E00\u9996\u6B4C\u66F2" }, { value: "none", label: "\u4E0D\u6DFB\u52A0\u97F3\u4E50" }] },
      { key: "music", type: "text", label: "\u6307\u5B9A\u6B4C\u66F2\u5B8C\u6574\u540D\u79F0\uFF08\u4EC5specified\uFF09" },
      { key: "tagMode", type: "text", label: "\u5185\u5BB9\u6807\u7B7E\u9009\u62E9\u65B9\u5F0F\uFF1Aauto / specified / none" },
      names2("brands", "\u53EF\u9009\u54C1\u724C\u6807\u7B7E\u540D\u79F0JSON\u6570\u7EC4"),
      names2("tags", "\u6307\u5B9A\u5185\u5BB9\u6807\u7B7E\u540D\u79F0JSON\u6570\u7EC4\uFF08\u6700\u591A4\u4E2A\uFF09"),
      names2("mentions", "\u53EF\u9009@\u597D\u53CB\u51C6\u786E\u540D\u79F0JSON\u6570\u7EC4")
    ],
    steps: [
      { action: "assertPageState", timeout: 3e4, description: "\u7B49\u5F85\u5149\u5408\u521B\u4F5C\u8005\u767B\u5F55\u53CA\u56FE\u6587\u7F16\u8F91\u9875", params: {
        passWhen: [{ type: "exist", selector: selectors2.title }],
        failWhen: [
          { type: "visible", selector: "#login, .login-container", errorCode: "AUTH_REQUIRED", errorMessage: "\u8BF7\u5148\u767B\u5F55\u5F53\u524D\u5149\u5408\u521B\u4F5C\u8005\u8D26\u53F7" },
          { type: "visible", selector: "#nc_1_wrapper, #baxia-dialog-content", errorCode: "RISK_CAPTCHA", errorMessage: "\u8BF7\u5728\u539F\u9875\u9762\u5B8C\u6210\u4EBA\u5DE5\u9A8C\u8BC1" }
        ],
        errorCode: "GUANGHE_EDITOR_UNAVAILABLE",
        errorMessage: "\u5149\u5408\u56FE\u6587\u7F16\u8F91\u9875\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u68C0\u67E5\u767B\u5F55\u548C\u539F\u9875\u9762"
      } },
      execute5(beginPublish2, "\u56FA\u5B9A\u5F53\u524D\u521B\u4F5C\u8005\u8D26\u53F7\u5E76\u6838\u5BF9\u7A7A\u767D\u7F16\u8F91\u9875", "guanghePage"),
      execute5(selectStatement, "\u9884\u5148\u9009\u4E2D\u672C\u6B21\u521B\u4F5C\u8005\u58F0\u660E"),
      { action: "click", target: { selector: selectors2.picture }, description: "\u6253\u5F00\u5149\u5408\u56FE\u7247\u7A7A\u95F4" },
      execute5(waitForImageUpload, "\u7B49\u5F85\u56FE\u7247\u7A7A\u95F4\u5C31\u7EEA\u540E\u76F4\u63A5\u5BFC\u5165\u672C\u6B21\u56FE\u7247"),
      { action: "upload", inputSelector: selectors2.upload, value: "{{images}}", description: "\u4E0A\u4F20\u56FE\u7247\u5E76\u7B49\u5F85\u7F16\u8F91\u9875\u56DE\u586B\u548C\u7A33\u5B9A", params: { verify: {
        uploadedSelector: selectors2.uploaded,
        includeHiddenUploaded: true,
        pendingSelectors: [".next-message-loading", "#ice-add-image-dialog .next-loading-tip"],
        failureSelectors: [".next-message-error", ".next-message-warning", '[role="alert"]'],
        failureTexts: ["\u4E0A\u4F20\u5931\u8D25", "\u8BF7\u9009\u62E9\u5408\u9002\u7684\u56FE\u7247", "\u5927\u4E8E", "\u5C0F\u4E8E", "\u4E2A\u6570\u8D85\u8FC7", "\u56FE\u7247\u6587\u4EF6\u540D\u79F0", "\u56FE\u7247\u5BFC\u51FA\u5931\u8D25"],
        allowedExtensions: [".jpg", ".jpeg", ".png", ".webp"],
        maxFiles: 9,
        stabilityMs: 3e3,
        timeout: 18e4,
        pollInterval: 500
      } } },
      { ...execute5(waitForImagesReady, "\u7B49\u5F85\u672C\u6B21\u56FE\u7247\u4FE1\u606F\u7A33\u5B9A\u5E76\u6838\u5BF9\u5C3A\u5BF8\u548C\u987A\u5E8F", "guangheImages"), timeout: 35e3 },
      { action: "click", when: "guangheHasItems", target: { selector: selectors2.itemTrigger }, description: "\u6253\u5F00\u5173\u8054\u5546\u54C1\u7A97\u53E3" },
      ...Array.from({ length: 6 }, (_, index) => ({ ...execute5(selectItem(index), "\u6309\u51C6\u786E\u5546\u54C1ID\u67E5\u627E\u5E76\u9009\u62E9"), when: `guangheItem${index}` })),
      { action: "click", when: "guangheHasItems", target: { selector: selectors2.itemConfirm, text: "\u786E\u5B9A" }, description: "\u786E\u8BA4\u5173\u8054\u5546\u54C1" },
      execute5(verifyItems, "\u6838\u5BF9\u5173\u8054\u5546\u54C1\u53CA\u63A8\u8350\u6807\u9898\u66F4\u65B0"),
      { ...execute5(selectRecommendedMusic, "\u53EA\u9009\u62E9\u7B2C\u4E00\u9996\u63A8\u8350\u97F3\u4E50\u5E76\u6838\u5BF9\u56DE\u586B", "guangheMusic"), when: "guangheRecommendedMusic" },
      { ...execute5(selectMusic, "\u9009\u62E9\u5E76\u6838\u5BF9\u80CC\u666F\u97F3\u4E50", "guangheMusic"), when: "music" },
      // 关联商品可能更新推荐内容，最终文案在这些操作之后填写。
      execute5(fillTitle, "\u6574\u6BB5\u586B\u5199\u5B8C\u6574\u6807\u9898\u5E76\u786E\u8BA4\u4FDD\u5B58\uFF0C\u4FDD\u7559\u4E2D\u95F4\u7A7A\u683C"),
      execute5(fillBody, "\u901A\u8FC7\u6B63\u6587\u7F16\u8F91\u5668\u586B\u5199\u5B8C\u6574\u5206\u6BB5\u6B63\u6587"),
      { ...execute5(selectInline, "\u6309\u54C1\u7C7B\u9009\u62E9\u5E73\u53F0\u5185\u5BB9\u6807\u7B7E\uFF0C\u5E76\u586B\u5199\u6307\u5B9A\u54C1\u724C\u53CA\u597D\u53CB", "guangheInline"), when: "guangheHasInline" },
      execute5(selectStatement, "\u586B\u5199\u521B\u4F5C\u8005\u58F0\u660E\u53CA\u8F6C\u8F7D\u6765\u6E90"),
      execute5(commitBody, "\u4FDD\u5B58\u5B8C\u6574\u6B63\u6587\u548C\u6807\u7B7E\u5E76\u6838\u5BF9\u5B9E\u9645\u53D1\u5E03\u5185\u5BB9"),
      execute5(verifyForm3, "\u6838\u5BF9\u8D26\u53F7\u3001\u56FE\u7247\u3001\u5546\u54C1\u3001\u5B8C\u6574\u6587\u6848\u53CA\u7ACB\u5373\u53D1\u5E03\u8BBE\u7F6E"),
      {
        action: "activateAndWaitForResponse",
        target: { selector: selectors2.submit, text: "\u7ACB\u5373\u53D1\u5E03" },
        timeout: 12e4,
        description: "\u63D0\u4EA4\u4E00\u6B21\u5E76\u6838\u5B9E\u5149\u5408\u5E73\u53F0\u53D7\u7406\u7ED3\u679C",
        params: {
          activation: "mouseClickWithFallback",
          urlPattern: "https://h5api.m.taobao.com/h5/mtop.taobao.media.guang.pcpublish.publish/1.0/*",
          successPath: "ret.0",
          successEquals: "SUCCESS::\u8C03\u7528\u6210\u529F",
          requiredPaths: ["data.result"],
          saveAs: "publishReceipt",
          responseHandler: "guanghe-publish-receipt"
        }
      }
    ]
  }
};

// packages/dabi/dabi-publish/baijiahao/input.ts
var imageExtensions3 = [".jpg", ".jpeg", ".png", ".gif"];
var coverExtensions = [".jpg", ".jpeg", ".png"];
var videoExtensions4 = [".mp4", ".mov", ".mkv", ".avi", ".flv", ".mpeg", ".ogg", ".vob", ".webm", ".wmv", ".rmvb"];
var videoStatements2 = { none: 1, ai: 2, fiction: 4, marketing: 8, reprint: 16, opinion: 32 };
var fullWidth = /[\u4e00-\u9fa5\u3002\uff1f\uff01\uff0c\u3001\uff1b\uff1a\u201c\u201d\u2018\u2019\uff08\uff09\u300a\u300b\u3008\u3009\u3010\u3011\u300e\u300f\u300c\u300d\ufe43\ufe44\u3014\u3015\u2026\u2014\uff5e\ufe4f\uffe5]/g;
function titleLength2(value) {
  const full = value.match(fullWidth);
  return Math.ceil((value.length + (full?.length ?? 0)) / 2);
}
var countScript = `function(value){var full=value.match(new RegExp(${JSON.stringify(fullWidth.source)},'g'));return Math.ceil((value.length+(full?full.length:0))/2)}`;
function prepareVariables7(kind, input) {
  const fail6 = (message) => {
    throw publishError("BAIJIAHAO_INVALID_INPUT", message);
  };
  const allowed = {
    article: ["title", "content", "images", "cover", "statement", "overwriteDraft"],
    video: ["title", "video", "statement"],
    dynamic: ["content", "images", "statement"],
    collection: ["title", "content", "cover", "videoIds", "completed", "statement"]
  };
  if (Object.keys(input).some((key) => !allowed[kind].includes(key))) fail6("\u767E\u5BB6\u53F7\u53C2\u6570\u4E0D\u5728\u672C\u6B21\u80FD\u529B\u6E05\u5355\u5185\uFF0C\u8BF7\u6309\u56FE\u6587\u3001\u89C6\u9891\u3001\u52A8\u6001\u6216\u89C6\u9891\u5408\u96C6\u7684\u8D44\u6599\u586B\u5199");
  if (kind === "article" && input.overwriteDraft != null && ![true, false, "true", "false"].includes(input.overwriteDraft)) fail6("overwriteDraft\u987B\u4E3Atrue\u6216false\uFF1B\u5931\u8D25\u91CD\u53D1\u65F6\u4F20true\u8986\u76D6\u5F53\u524D\u672A\u63D0\u4EA4\u8349\u7A3F");
  let title4 = "";
  if (kind !== "dynamic") {
    if (typeof input.title !== "string" || !input.title.trim() || /[\r\n]/.test(input.title)) fail6("\u8BF7\u63D0\u4F9B\u5B8C\u6574\u7684\u5355\u884C\u6807\u9898\u6216\u89C6\u9891\u63CF\u8FF0\uFF0C\u5DE5\u5177\u4E0D\u4F1A\u622A\u65AD");
    title4 = input.title.trim();
    const length = titleLength2(title4), min = kind === "article" ? 2 : kind === "collection" ? 3 : 1, max = kind === "article" ? 64 : kind === "collection" ? 15 : 50;
    if (length < min || length > max || kind === "collection" && title4.length > 15) fail6(`\u672C\u6B21${kind === "collection" ? "\u5408\u96C6\u6807\u9898" : kind === "article" ? "\u6587\u7AE0\u6807\u9898" : "\u89C6\u9891\u63CF\u8FF0"}\u987B\u4E3A${min}\uFF5E${max}\u5B57\uFF0C\u6309\u5E73\u53F0\u534A\u5B57\u89C4\u5219\u8BA1\u7B97\uFF1B\u5408\u96C6\u540C\u65F6\u9075\u5B88\u8F93\u5165\u684615\u4E2AUTF-16\u5B57\u7B26\u9650\u5236\uFF0C\u5DE5\u5177\u4E0D\u4F1A\u622A\u65AD`);
  }
  const statement3 = input.statement ?? "none";
  if (typeof statement3 !== "string" || !(kind !== "video" ? ["none", "ai"] : Object.keys(videoStatements2)).includes(statement3)) fail6("\u521B\u4F5C\u58F0\u660E\u9ED8\u8BA4none\uFF1B\u56FE\u6587\u3001\u52A8\u6001\u548C\u5408\u96C6\u652F\u6301none\u6216ai\uFF0C\u89C6\u9891\u53E6\u652F\u6301fiction\u3001marketing\u3001reprint\u3001opinion");
  const content2 = input.content ?? "";
  if (kind === "article" && (typeof content2 !== "string" || !content2.trim() || content2.replace(/\s/g, "").length > 1e4)) fail6("\u6587\u7AE0\u6B63\u6587\u987B\u4E3A\u975E\u7A7A\u7EAF\u6587\u672C\uFF0C\u5F53\u524D\u5DE5\u5177\u6700\u591A\u652F\u630110000\u4E2A\u975E\u7A7A\u767DUTF-16\u5B57\u7B26\uFF1B\u4E0D\u4F1A\u622A\u65AD\u6216\u89E3\u6790HTML");
  if (kind === "dynamic" && (typeof content2 !== "string" || !content2.trim() || titleLength2(content2) > 2e3)) fail6("\u52A8\u6001\u6B63\u6587\u987B\u975E\u7A7A\u4E14\u4E0D\u8D85\u8FC72000\u5B57\uFF1B\u8FDB\u5165\u9875\u9762\u540E\u8FD8\u4F1A\u6838\u5BF9\u5F53\u524D\u8D26\u53F7\u7684200\u62162000\u5B57\u6743\u9650");
  if (kind === "collection" && (typeof content2 !== "string" || content2.length > 100 || titleLength2(content2) > 100)) fail6("\u5408\u96C6\u7B80\u4ECB\u6700\u591A100\u4E2AUTF-16\u5B57\u7B26\uFF0C\u4E0D\u622A\u65AD");
  let videoIds = [];
  if (kind === "collection") {
    let ids = input.videoIds;
    if (typeof ids === "string") {
      try {
        ids = JSON.parse(ids);
      } catch {
        fail6("videoIds\u987B\u4E3A\u51C6\u786E\u4F5C\u54C1ID\u7684JSON\u5B57\u7B26\u4E32\u6570\u7EC4");
      }
    }
    if (!Array.isArray(ids) || ids.length < 2 || ids.length > 300 || ids.some((id) => typeof id !== "string" || !/^\d+$/.test(id)) || new Set(ids).size !== ids.length) fail6("\u5408\u96C6\u987B\u5305\u542B2\uFF5E300\u4E2A\u4E0D\u91CD\u590D\u7684\u5F53\u524D\u8D26\u53F7\u5DF2\u53D1\u5E03\u89C6\u9891nid\uFF0CID\u5FC5\u987B\u7528\u5B57\u7B26\u4E32\u4FDD\u7559\u7CBE\u5EA6");
    videoIds = ids;
    if (!["ongoing", "completed"].includes(String(input.completed))) fail6("\u8BF7\u660E\u786E\u5408\u96C6\u72B6\u6001\uFF1Aongoing\u66F4\u65B0\u4E2D\u6216completed\u5DF2\u5B8C\u7ED3");
  }
  const images2 = input.images ?? [];
  return {
    ...input,
    title: title4,
    videoIds,
    content: typeof content2 === "string" ? content2.replace(/\r\n?/g, "\n") : "",
    images: images2,
    cover: input.cover ?? [],
    statement: statement3,
    statementValue: videoStatements2[statement3],
    hasImages: Array.isArray(images2) && images2.length > 0,
    // 兼容旧对话传入的覆盖开关；用户已要求图文新建页始终主动清理残留，不再由该开关决定。
    ...kind === "article" ? { overwriteDraft: true } : {},
    baijiahaoKind: kind
  };
}
function validateFiles5(kind, variables) {
  const check2 = (key, min, max, extensions) => {
    const files2 = variables[key] ?? [];
    if (!Array.isArray(files2) || files2.length < min || files2.length > max || files2.some((file2) => typeof file2 !== "string" || !/^(?:\/|[A-Za-z]:[\\/])/.test(file2) || !extensions.some((ext) => file2.toLowerCase().endsWith(ext)))) {
      throw publishError("INVALID_FILE_INPUT", `${key}\u987B\u4E3A${min}\uFF5E${max}\u4E2A\u672C\u673A\u6587\u4EF6\u7EDD\u5BF9\u8DEF\u5F84\u7684\u6570\u7EC4\uFF0C\u652F\u6301${extensions.join("\u3001")}`);
    }
    if (new Set(files2).size !== files2.length) throw publishError("INVALID_FILE_INPUT", "\u672C\u6B21\u7D20\u6750\u5B58\u5728\u91CD\u590D\u6587\u4EF6\uFF0C\u8BF7\u6838\u5BF9\u6240\u9009\u7D20\u6750\u548C\u987A\u5E8F");
  };
  check2("images", 0, kind === "article" ? 60 : kind === "dynamic" ? 9 : 0, imageExtensions3);
  if (kind === "article" && Array.isArray(variables.cover) && variables.cover.length === 0) throw publishError("BAIJIAHAO_COVER_REQUIRED", "\u8BF7\u5148\u51C6\u5907\u672C\u6B21\u5355\u56FE\u5C01\u9762\uFF1B\u4F7F\u7528\u7528\u6237\u63D0\u4F9B\u7684\u5C01\u9762\uFF0C\u672A\u63D0\u4F9B\u65F6\u751F\u6210\u4E00\u5F20\u5C01\u9762\u5E76\u4FDD\u5B58\u5230\u672C\u673A\u540E\u518D\u53D1\u5E03");
  check2("cover", ["article", "collection"].includes(kind) ? 1 : 0, ["article", "collection"].includes(kind) ? 1 : 0, coverExtensions);
  check2("video", kind === "video" ? 1 : 0, kind === "video" ? 1 : 0, videoExtensions4);
}

// packages/dabi/dabi-publish/baijiahao/receipt.ts
var record10 = (value) => !!value && typeof value === "object" && !Array.isArray(value);
var requiresVerification = (body) => {
  if (!record10(body) || (body.errno === 0 || body.errno === "0")) return false;
  if (typeof body.errmsg !== "string" || body.errmsg.length > 4096) return false;
  const message = body.errmsg.replace(/[\s\u200b-\u200d\ufeff]/g, "");
  return /百度安全验证|(?:请|需要|需先|必须).{0,20}(?:安全验证|滑块验证|人机验证|验证码验证)|验证未通过|验证码(?:已)?(?:错误|失效|过期)/u.test(message);
};
function parsePublishReceipt7({ status, body }, dynamic = false) {
  const unknown4 = () => publishError("PUBLISH_RESULT_UNKNOWN", "\u767E\u5BB6\u53F7\u53D1\u5E03\u7ED3\u679C\u5C1A\u672A\u786E\u8BA4\uFF0C\u8BF7\u4FDD\u7559\u539F\u9875\u9762\u5E76\u6838\u67E5\u4F5C\u54C1\u7BA1\u7406\uFF0C\u4E0D\u8981\u91CD\u590D\u53D1\u5E03");
  if (status === 403 && requiresVerification(body)) throw publishError("RISK_CAPTCHA", "\u8BF7\u5728\u767E\u5BB6\u53F7\u539F\u9875\u9762\u624B\u52A8\u5B8C\u6210\u5B89\u5168\u9A8C\u8BC1\u5E76\u6838\u5BF9\u672C\u6B21\u53D1\u5E03\u7ED3\u679C\uFF0C\u4E0D\u8981\u91CD\u65B0\u8FD0\u884C\u53D1\u5E03\u4EFB\u52A1");
  if (status === 401 || status === 403) throw publishError("AUTH_REQUIRED", "\u8BF7\u5728\u767E\u5BB6\u53F7\u539F\u9875\u9762\u5904\u7406\u767B\u5F55\u6216\u5B89\u5168\u9A8C\u8BC1\uFF0C\u5E76\u6838\u67E5\u672C\u6B21\u53D1\u5E03\u7ED3\u679C");
  if (status < 200 || status >= 300 || !record10(body) || !Object.hasOwn(body, "errno")) throw unknown4();
  if (body.errno !== 0 && body.errno !== "0") {
    if (typeof body.errno !== "number" && !(typeof body.errno === "string" && /^\d+$/.test(body.errno))) throw unknown4();
    if (requiresVerification(body)) throw publishError("RISK_CAPTCHA", "\u8BF7\u5728\u767E\u5BB6\u53F7\u539F\u9875\u9762\u624B\u52A8\u5B8C\u6210\u5B89\u5168\u9A8C\u8BC1\u5E76\u6838\u5BF9\u672C\u6B21\u53D1\u5E03\u7ED3\u679C\uFF0C\u4E0D\u8981\u91CD\u65B0\u8FD0\u884C\u53D1\u5E03\u4EFB\u52A1");
    throw publishError("PUBLISH_REJECTED", "\u767E\u5BB6\u53F7\u672A\u63A5\u53D7\u672C\u6B21\u63D0\u4EA4\uFF1B\u82E5\u539F\u9875\u51FA\u73B0\u5B89\u5168\u9A8C\u8BC1\uFF0C\u8BF7\u624B\u52A8\u5B8C\u6210\u5E76\u6838\u67E5\u4F5C\u54C1\u7BA1\u7406\uFF0C\u5176\u4ED6\u60C5\u51B5\u6309\u9875\u9762\u63D0\u793A\u5904\u7406\u3002\u4E0D\u8981\u91CD\u65B0\u8FD0\u884C\u53D1\u5E03\u4EFB\u52A1");
  }
  if (dynamic) return { accepted: true };
  const ret = body.ret;
  if (!record10(ret) || typeof ret.nid !== "string" || !/^\d+$/.test(ret.nid)) throw unknown4();
  const articleId = ret.article_id ?? ret.id;
  return {
    accepted: true,
    contentId: ret.nid,
    ...typeof articleId === "string" && /^\d+$/.test(articleId) ? { articleId } : {}
  };
}
var parseDynamicReceipt = (receipt) => parsePublishReceipt7(receipt, true);

// packages/dabi/dabi-publish/baijiahao/page.ts
var selectors3 = {
  article: "#bjhNewsTitle [data-lexical-editor=true]",
  video: ".pages-videoV2-index",
  dynamic: "[contenteditable=true][data-lexical-editor=true]",
  collection: "form.pages_videoSet_index #title",
  videoUpload: '.pages-videoV2-index input[type=file][accept*=".mp4"]',
  images: '.cheetah-ui-pro-image-modal input[type=file][accept="image/*"]',
  cover: '[role=dialog][aria-modal=true] input[type=file][accept="image/*"]',
  submit: "button.cheetah-btn-primary"
};
var runtime2 = String.raw`function(kind) {
  function fail(message){throw new Error(message)}
  // 原生图片上传成功也会返回百家号HTTP地址；只接受完整远程地址，不把blob预览当作完成。
  function remoteImage(value){if(typeof value!=='string'||!/^https?:\/\//i.test(value)||/[\x00-\x20\x7f]/.test(value))return false;try{var u=new URL(value);return ['http:','https:'].includes(u.protocol)&&!!u.hostname&&!u.username&&!u.password}catch{return false}}
  // CDP返回对象会重排键名；跨步骤比较只忽略对象键顺序，数组顺序和字段值必须保留。
  function same(a,b){function ordered(k,v){if(v&&typeof v==='object'&&!Array.isArray(v)){var out={};Object.keys(v).sort().forEach(function(key){out[key]=v[key]});return out}return v}return JSON.stringify(a,ordered)===JSON.stringify(b,ordered)}
  function visible(el){if(!el||el.nodeType!==1)return false;var r=el.getBoundingClientRect(),s=getComputedStyle(el);if(!(r.width>0&&r.height>0)||s.display==='none'||s.visibility==='hidden')return false;for(var a=el;a;a=a.parentElement)if(Number(getComputedStyle(a).opacity||1)===0)return false;return true}
  function all(selector,root){return Array.from((root||document).querySelectorAll(selector)).filter(visible)}
  function one(selector,root){var a=all(selector,root);if(a.length!==1)fail('百家号当前控件尚未就绪或存在多个匹配，请检查原页面');return a[0]}
  function path(el){if(!el)return null;var f=el[Object.keys(el).find(function(k){return /^__react(Fiber|InternalInstance)\$/.test(k)})],root=f;for(var i=0;root?.return&&i<200;i++)root=root.return;var current=root?.stateNode?.current;if(!current)return null;var q=[{node:current,parent:null}],n=0;while(q.length&&n++<50000){var a=q.pop(),f=a.node;if(f.stateNode===el)return a;if(f.sibling)q.push({node:f.sibling,parent:a.parent});if(f.child)q.push({node:f.child,parent:a})}return null}
  function ancestor(el,test){for(var a=path(el);a;a=a.parent)if(test(a.node))return a.node;return null}
  function find(el,test){var a=path(el);if(!a)return [];var q=[a.node],out=[],n=0;while(q.length&&n++<30000){var f=q.pop();if(test(f))out.push(f);for(var c=f.child;c;c=c.sibling)q.push(c)}return out}
  function exact(selector,text,root){var a=all(selector,root).filter(function(e){return e.textContent.replace(/\s/g,'')===text});if(a.length!==1)fail('未找到唯一可用的'+text+'，请检查百家号原页面');return a[0]}
  function origin(){var u=new URL(location.href);if(u.origin!=='https://baijiahao.baidu.com'||u.pathname!=='/builder/rc/edit'||u.searchParams.get('type')!==({article:'news',video:'videoV2',dynamic:'events',collection:'set'}[kind])||Array.from(u.searchParams.keys()).some(function(k){return !(kind==='collection'?['type','sub_type','is_from_cms']:['type','is_from_cms']).includes(k)})||(kind==='collection'&&u.searchParams.get('sub_type')!=='video_set'))fail('当前不是新的百家号编辑页，已停止发布')}
  origin();
  function anchor(){return one({article:'#bjhNewsTitle',video:'.pages-videoV2-index',dynamic:'[contenteditable=true][data-lexical-editor=true]',collection:'form.pages_videoSet_index #title'}[kind])}
  function page(){var f=ancestor(anchor(),function(f){return !!f.memoizedProps?.data?.ability&&!!f.memoizedProps?.user?.app_id});if(!f)fail('百家号账号和发布规则尚未就绪，请检查登录');return f.memoizedProps}
  function own(ctx){var saved=ctx.execute_baijiahaoPage,p=page();if(!saved||saved.accountKey!==String(p.user.app_id)||saved.documentId!==performance.timeOrigin)fail('百家号账号或编辑页面已变化，已停止发布')}
  function form(){if(kind!=='video'){var f=ancestor(anchor(),function(f){return typeof f.memoizedProps?.value?.getFieldsValue==='function'});if(f)return f.memoizedProps.value}else{var f=ancestor(anchor(),function(f){return typeof f.stateNode?.getData==='function'&&'hasVideo' in (f.stateNode.state||{})});if(f?.stateNode?.formModuleRef?.formInstance)return f.stateNode.formModuleRef.formInstance}return null}
  function fields(){var f=form();return f?f.getFieldsValue(true):{}}
  function editor(){var a=Object.values(window.UE_V2?.instants||{}).filter(function(e){return e.body&&e.iframe?.isConnected&&document.querySelector('#ueditor')?.contains(e.iframe)});if(a.length!==1)fail('文章正文编辑器尚未就绪');return a[0]}
  function articleImages(){return Array.from(editor().body.querySelectorAll('img')).map(function(e){return {url:e.getAttribute('src')||'',original:e.getAttribute('data-bjh-origin-src')||'',width:e.naturalWidth,height:e.naturalHeight}})}
  // getContentTxt仅返回textContent，会丢掉段落换行；getPlainTxt保留换行，但仍需解码HTML实体。
  function text(){var ed=editor(),body=ed.body.cloneNode(true),hint='请点击输入图片描述（最多18字）';
    // 原生getPlainTxt也会读到图片的编辑工具栏和空图注；只在副本移除已核实的界面节点。
    Array.from(body.querySelectorAll('.bjh-image-container[data-bjh-caption-id]')).forEach(function(container){if(!container.querySelector('img[data-bjh-type="IMG"]'))return;
      Array.from(container.querySelectorAll('.bjh-image-helper.bjh-clear-at-out-put[contenteditable="false"]')).forEach(function(el){el.remove()});
      var id=container.getAttribute('data-bjh-caption-id');Array.from(body.querySelectorAll('.bjh-image-caption.ue_t[data-bjh-caption-for]')).forEach(function(el){if(el.getAttribute('data-bjh-caption-for')===id&&el.getAttribute('data-bjh-caption-text')===hint&&el.textContent===hint)el.remove()});
    });
    // 当前原生方法只读取this.body.innerHTML，沿用它的段落、空行和填充字符规则，不改真实编辑器。
    var plain=ed.getPlainTxt.call({body:body}),el=document.createElement('div');el.innerHTML=plain;return el.textContent.replace(/\r\n?/g,'\n').replace(/\n+$/,'');
  }
  function articleHasContent(){var v=fields(),saved=document.createElement('div');saved.innerHTML=typeof v.content?.value==='string'?v.content.value:'';var hasCover=function(value){return !/^\s*(?:\[\s*\])?\s*$/.test(String(value?.cover_images||''))};return !!((typeof v.title==='string'?v.title:v.title?.title)||one('#bjhNewsTitle [data-lexical-editor=true]').textContent.trim()||hasCover(v.cover)||hasCover(v.rowCover)||text().trim()||editor().body.querySelector('img,video,audio,iframe,[data-bjh-box]')||saved.textContent.trim()||saved.querySelector('img,video,audio,iframe,[data-bjh-box]'))}
  function videoNotices(){if(kind!=='video')return;var errors=all('span',anchor()).filter(function(el){return /^上传失败[，,]视频无声音[，,]请$/.test(el.textContent.replace(/\s/g,''))});if(errors.some(function(el){var row=el.parentElement;return !!row?.querySelector('input[type=file]')&&Array.from(row.children).some(function(child){return child!==el&&visible(child)&&child.textContent.trim()==='更换视频'})}))fail('百家号提示本次视频无声音，请补充可听见的配乐并核验最终视频后再发布；本次已停止，不会自动重传')}
  function video(){videoNotices();var root=anchor(),a=find(root,function(f){var p=f.memoizedProps;return !!p?.videoId&&p.file&&p.source&&typeof p.batchUploadInfoLength==='number'&&typeof f.stateNode?.uploaderInit==='function'&&typeof f.stateNode?.uploaderEvents==='function'});if(!a.length)return null;if(a.length!==1||a[0].memoizedProps.batchUploadInfoLength!==1)fail('本次只支持一个百家号视频，请保留原页面核对素材');var p=a[0].memoizedProps,source=p.source,file=p.file||{},local=file.local||{},transcode=file.transcode||{};var process=a[0].stateNode?.file?.process||file.process||'';
    var arrays=find(root,function(f){for(var h=f.memoizedState,i=0;h&&i<60;i++,h=h.next){var v=h.memoizedState;if(Array.isArray(v)&&v.length&&v.every(function(x){return x?.videoId&&x.file&&typeof x.process==='string'}))return true}return false});
    for(var f of arrays)for(var h=f.memoizedState,i=0;h&&i<60;i++,h=h.next){var v=h.memoizedState;if(Array.isArray(v)&&v.length&&v.every(function(x){return x?.videoId&&x.file&&typeof x.process==='string'})){if(v.length!==1||v[0].videoId!==p.videoId)fail('当前视频列表与本次任务不一致');if(v[0].mount?.selectValue?.length||v[0].redpackData?.length)fail('当前视频含本次未指定的挂载或附加内容');process=v[0].process}}
    if(['uploadError','transcodeError'].includes(process))fail('本次百家号视频上传或转码失败，请查看原页面，不要重复上传');
    return {id:String(file.mediaId||''),videoId:p.videoId,name:source.name,size:Number(source.size),process:process,width:Number(local.videoWidth||transcode.videoWidth),height:Number(local.videoHeight||transcode.videoHeight),duration:Number(local.duration||transcode.duration)}
  }
  function cover(value){if(!value?.cover_images)return [];try{return JSON.parse(value.cover_images).map(function(x){return {src:x.src,width:x.width,height:x.height}})}catch{fail('封面信息尚未完整回填')}}
  function flags(v){return {statement:v.creation_statement||v.publish_statement,statementSub:v.publish_statement_sub,setting:v.setting_new||v.setting,activity:v.activity_list,creation:v.creation_statement_activity_list,external:v.external_conf_activity_list,other:v.other_activity_list,original:v.first_exclusive_publish_v2,task:v.task,goods:v.goods_list,schedule:v.publish_time||v.time||v.timer||v.send_time,pay:v.payReadSetting}}
  function snapshot(){var p=page(),v=fields();return {accountKey:String(p.user.app_id),documentId:performance.timeOrigin,title:v.title,content:kind==='article'?text():v.content||v.abstract||'',images:kind==='article'?articleImages():v.images_list||[],collection:v.feed_content||[],completed:v.set_is_over,allFields:v,video:kind==='video'?video():null,mountMode:kind==='video'?videoMount().value:null,cover:cover(v.cover),vertical:cover(v.vertical_cover),row:cover(v.rowCover),flags:flags(v)}}
  function notices(){videoNotices();if(all('.cheetah-message-error,.cheetah-message-warning').length)fail('百家号提示素材或发布设置需要处理，请查看原页面；本次已停止，不会自动重试')}
  async function wait(test,message,timeout){var until=Date.now()+(timeout||30000);while(Date.now()<until){notices();var v=test();if(v)return v;await new Promise(function(r){setTimeout(r,500)})}fail(message)}
  function modal(){var a=all('[role=dialog][aria-modal=true]');if(a.length!==1)fail('百家号素材窗口尚未就绪或不唯一');return a[0]}
  function imagePanel(){var d=modal(),f=ancestor(d,function(f){return f.stateNode?.pannels&&f.memoizedProps?.type===(kind==='dynamic'?'events':'news')&&f.memoizedProps?.visible===true});if(!f)fail('正文图片选择窗口尚未就绪');return f.stateNode}
  function checkbox(name,required){var text={aigc_bjh_status:'采用AI生成内容',ai_tts:'自动生成播客'}[name],a=all('label.cheetah-checkbox-wrapper').filter(function(x){return !!x.querySelector('.'+name)||(!!text&&(x.innerText||x.textContent||'').replace(/\s/g,'')===text)});if(!a.length&&required===false)return null;if(a.length!==1)fail((text||'创作选项')+'入口尚未就绪或不唯一');var input=a[0].querySelector('input[type=checkbox]');if(!input)fail((text||'创作选项')+'入口尚未就绪');return input}
  async function setCheckbox(name,value,required){var input=checkbox(name,required);if(!input)return;if(input.checked!==value){if(input.disabled)fail('当前声明或创作选项无法修改，请检查原页面');input.click()}await wait(function(){return checkbox(name,required)?.checked===value},'本次声明或创作选项尚未保存')}
  async function clearActivities(){var v=fields(),patch={},changed=false,account=String(page().user.app_id),documentId=performance.timeOrigin,keys=['activity_list','creation_statement_activity_list','external_conf_activity_list','other_activity_list','setting','setting_new'];var extra=function(x){return +x?.is_checked===1&&!['ai_tts','ttv','vtv','aigc_bjh_status'].includes(x.id)};var clear=function(list){return list.map(function(x){if(!extra(x))return x;changed=true;return Object.assign({},x,{is_checked:0})})};for(var key of keys){var value=v[key];if(Array.isArray(value))patch[key]=clear(value);else if(Array.isArray(value?.activity_list))patch[key]=Object.assign({},value,{activity_list:clear(value.activity_list)})}if(!changed)return;if(typeof form()?.setFieldsValue!=='function')fail('活动选项尚未就绪');form().setFieldsValue(patch);await wait(function(){if(String(page().user.app_id)!==account||performance.timeOrigin!==documentId)fail('百家号账号或编辑页面已变化，已停止清理');var values=fields();return keys.every(function(key){var value=values[key],list=Array.isArray(value)?value:value?.activity_list;return !Array.isArray(list)||!list.some(extra)})},'本次未指定的活动尚未取消')}
  function videoRoot(){var f=ancestor(anchor(),function(f){return typeof f.stateNode?.getData==='function'&&typeof f.stateNode?.clearLocal==='function'&&'hasVideo' in (f.stateNode.state||{})});if(!f)fail('视频编辑器尚未就绪');return f.stateNode}
  function videoMount(){var a=all('.cheetah-select').map(function(el){var f=ancestor(el,function(f){var p=f.memoizedProps,options=Array.isArray(p?.children)?p.children:[];return typeof p?.onChange==='function'&&options.some(function(x){return x?.props?.value==='none'&&x.props.children==='不挂载'})&&options.some(function(x){return x?.props?.value==='manual'&&x.props.children==='手动挂载'})});return f?.memoizedProps}).filter(Boolean);if(a.length!==1||!['none','manual','auto'].includes(a[0].value))fail('视频挂载选项尚未就绪或不唯一');return a[0]}
  async function setVideoMountNone(ctx){own(ctx);var v=videoMount();if(v.value!=='none'){if(v.disabled)fail('当前视频挂载选项无法修改');v.onChange('none')}await wait(function(){own(ctx);return videoMount().value==='none'},'视频不挂载设置尚未保存');video()}
  function videoHasContent(){var v=fields();return !!(videoRoot().state.hasVideo||find(anchor(),function(f){return !!f.memoizedProps?.videoId&&!!f.memoizedProps?.file}).length||v.title?.title||v.cover?.cover_images||v.vertical_cover?.cover_images||v.rowCover?.cover_images)}
  function dynamicHasContent(){var v=fields();return !!(v.content?.trim()||one('[contenteditable=true][data-lexical-editor=true]').innerText.trim()||v.images_list?.images?.length||v.topic_list?.length||v.bgMusic?.id||v.position?.position_lat_lng?.name||v.mount?.type||v.mount_list?.length)}
  // 原生insertParsedContent按输入换行建立paragraph，Lexical根文本以两个换行分隔段落。
  function dynamicExpected(content){return content.replace(/\n/g,'\n\n')}
  function noExtras(v){var selected=[];for(var key of ['activity_list','creation_statement_activity_list','external_conf_activity_list','other_activity_list'])if(Array.isArray(v[key]))selected.push(...v[key]);if(Array.isArray(v.setting_new))selected.push(...v.setting_new);if(Array.isArray(v.setting))selected.push(...v.setting);if(Array.isArray(v.setting?.activity_list))selected.push(...v.setting.activity_list);if(selected.some(function(x){return +x.is_checked===1&&!['aigc_bjh_status'].includes(x.id)}))fail('当前存在本次未指定的活动、自动创作或附加设置，已停止发布');if(Number(v.is_pay)===1||Number(v.setting?.is_pay)===1||Number(v.is_free)===1||Number(v.showtofans)===1||v.nryx_mount_list?.length||v.mount_list?.length||v.mount?.type||v.bgMusic?.id||v.position_lat_lng?.name||v.music?.id||v.position?.position_lat_lng?.name||v.topic_list?.length||v.task?.id||(Array.isArray(v.goods_list)&&v.goods_list.length)||v.publish_time||v.timer||v.send_time||v.time||v.is_original||['1','2','first_24h','first_48h','first_72h'].includes(String(v.first_exclusive_publish_v2||'')))fail('当前存在本次未指定的挂载、定时或原创承诺，已停止发布')}
  return {fail:fail,remoteImage:remoteImage,same:same,visible:visible,all:all,one:one,path:path,ancestor:ancestor,find:find,exact:exact,page:page,own:own,form:form,fields:fields,editor:editor,text:text,articleHasContent:articleHasContent,articleImages:articleImages,video:video,videoRoot:videoRoot,videoMount:videoMount,setVideoMountNone:setVideoMountNone,videoHasContent:videoHasContent,dynamicHasContent:dynamicHasContent,dynamicExpected:dynamicExpected,checkbox:checkbox,setCheckbox:setCheckbox,clearActivities:clearActivities,cover:cover,snapshot:snapshot,wait:wait,modal:modal,imagePanel:imagePanel,noExtras:noExtras,notices:notices};
}`;
var script3 = (kind, code) => `async function(ctx){var p=(${runtime2})(${JSON.stringify(kind)});${code}}`;
var begin2 = (kind) => script3(kind, String.raw`
  var data=p.page(),v=p.fields();if(${kind !== "video"}&&!p.form())p.fail('百家号表单尚未就绪');
  if(${kind === "video" || kind === "dynamic"}){
    if(data.articleId||data.data.article?.article_id||v.nid||v.article_id)p.fail('当前是已有作品编辑页，不能按残留草稿覆盖');
    var accountKey=String(data.user.app_id),documentId=performance.timeOrigin,dirty=${kind === "video" ? "p.videoHasContent()" : kind === "dynamic" ? "p.dynamicHasContent()" : "false"};
    if(dirty){
      ${kind === "video" ? "p.videoRoot().clearLocal();" : kind === "dynamic" ? "p.form().setFieldsValue({content:'',images_list:{images:[]},topic_list:[],bgMusic:undefined,position:undefined,mount:undefined,mount_list:[]});" : ""}
      var since=0;await p.wait(function(){if(String(p.page().user.app_id)!==accountKey||performance.timeOrigin!==documentId)p.fail('百家号账号或编辑页面已变化，已停止草稿覆盖');var a=p.page(),v=p.fields();if(a.articleId||a.data.article?.article_id||v.nid||v.article_id)p.fail('当前是已有作品编辑页，不能按残留草稿覆盖');if(${kind === "video" ? "p.videoHasContent()" : kind === "dynamic" ? "p.dynamicHasContent()" : "false"}){since=0;return false}if(!since)since=Date.now();return Date.now()-since>=1000},'上次素材或正文尚未清理完整，已停止重新上传');
      data=p.page();v=p.fields();
    }
  }
  if(${kind === "article"}){var initialAccount=String(data.user.app_id),initialDocument=performance.timeOrigin;await p.wait(function(){if(p.all('#bjhNewsTitle').length!==1)return false;if(String(p.page().user.app_id)!==initialAccount||performance.timeOrigin!==initialDocument)p.fail('百家号账号或编辑页面已变化，已停止草稿覆盖');return Object.values(window.UE_V2?.instants||{}).filter(function(e){return e.body&&e.iframe?.isConnected&&document.querySelector('#ueditor')?.contains(e.iframe)}).length===1},'文章正文编辑器尚未就绪，请保留原页面');data=p.page();v=p.fields()}
  if(${kind === "article"}&&(data.articleId||data.data.article?.article_id||v.nid||v.article_id))p.fail('当前是已有作品编辑页，不能按残留草稿覆盖');
  if(${kind === "article"}&&p.articleHasContent()){
    // 只覆盖新建页恢复的未提交草稿；已有作品编辑页仍然拒绝，不删除平台作品或草稿列表。
    if(data.articleId||data.data.article?.article_id||v.nid||v.article_id)p.fail('当前是已有作品编辑页，不能按失败草稿覆盖');
    var accountKey=String(data.user.app_id),documentId=performance.timeOrigin,form=p.form();
    if(typeof form.setFieldsValue!=='function')p.fail('草稿清理入口尚未就绪，请保留原页面');
    var cleared={title:{title:''},content:{value:'',isBeautify:false,usingImgFilter:false},cover:{cover_layout:'one',cover_images:''}};if(v.rowCover)cleared.rowCover={cover_images:''};form.setFieldsValue(cleared);
    await new Promise(function(resolve){setTimeout(resolve,500)});
    await p.wait(function(){var a=p.all('#bjhNewsTitle');if(a.length!==1||!p.ancestor(a[0],function(f){return !!f.memoizedProps?.data?.ability&&!!f.memoizedProps?.user?.app_id}))return false;if(String(p.page().user.app_id)!==accountKey||performance.timeOrigin!==documentId)p.fail('百家号账号或编辑页面已变化，已停止草稿覆盖');return Object.values(window.UE_V2?.instants||{}).filter(function(e){return e.body&&e.iframe?.isConnected&&document.querySelector('#ueditor')?.contains(e.iframe)}).length===1},'文章编辑器尚未完成重置');
    p.editor().setContent('');p.editor().fireEvent('contentchange');
    var since=0;
    await p.wait(function(){var anchors=p.all('#bjhNewsTitle');if(anchors.length!==1||p.all('#bjhNewsTitle [data-lexical-editor=true]').length!==1){since=0;return false}if(String(p.page().user.app_id)!==accountKey||performance.timeOrigin!==documentId)p.fail('百家号账号或编辑页面已变化，已停止草稿覆盖');var a=p.page(),v=p.fields();if(a.articleId||a.data.article?.article_id||v.nid||v.article_id)p.fail('当前是已有作品编辑页，不能按失败草稿覆盖');if(p.articleHasContent()){since=0;return false}if(!since)since=Date.now();return Date.now()-since>=1000},'上次草稿尚未清理完整，已停止重新上传');
    data=p.page();v=p.fields();
  }
  ${kind !== "collection" ? "" : `if(data.articleId||data.data.article?.article_id||v.title||v.cover?.cover_images||v.nid||v.article_id||v.abstract?.trim()||v.feed_content?.length)p.fail('\u5F53\u524D\u9875\u9762\u5DF2\u6709\u5408\u96C6\u8349\u7A3F\uFF0C\u8BF7\u4F7F\u7528\u65B0\u5EFA\u5408\u96C6\u9875');`}
  if(${kind !== "collection"}){await p.clearActivities();data=p.page();v=p.fields()}
  if(${kind === "video" ? "true" : "false"}){var upload=document.querySelector('.pages-videoV2-index input[type=file]');if(!upload||upload.disabled)p.fail('视频上传入口尚未就绪');var limit=p.ancestor(upload,function(f){return Number(f.memoizedProps?.fileSingleSizeLimit)>0})?.memoizedProps.fileSingleSizeLimit;if(limit!==12884901888&&limit!==21474836480)p.fail('百家号视频大小规则已变化，请核对原页面');return {accountKey:String(data.user.app_id),documentId:performance.timeOrigin,maxVideoBytes:limit}}
  p.noExtras({...v,setting:undefined,setting_new:undefined});if(${kind === "dynamic"}){var max=Number(data.data.ability.can_dynamic_long)===1?2000:200;if((${countScript})(p.dynamicExpected(ctx.content))>max)p.fail('当前账号动态正文最多'+max+'字，含实际分段，请修改完整文案后再发布')}
  return {accountKey:String(data.user.app_id),documentId:performance.timeOrigin};
`);
var verifyBeforeSubmit = (kind) => script3(kind, String.raw`
  p.own(ctx);p.notices();var button=p.exact(${JSON.stringify(selectors3.submit)},'发布'),expected=button.getAttribute('data-dabi-baijiahao-checkpoint');
  if(!expected||expected!==JSON.stringify(p.snapshot()))p.fail('百家号账号、素材或发布设置已变化，已停止本次提交');
  return {ready:true};
`);

// packages/dabi/dabi-publish/baijiahao/article.ts
var article_exports2 = {};
__export(article_exports2, {
  configureArticle: () => configureArticle,
  confirmCover: () => confirmCover,
  fillArticle: () => fillArticle3,
  insertImages: () => insertImages2,
  openCover: () => openCover2,
  openImages: () => openImages2,
  verifyArticle: () => verifyArticle,
  waitImages: () => waitImages3
});
var openImages2 = script3("article", String.raw`
  p.own(ctx);p.editor().focus(true);p.one('#ueditor [data-function="insertimage"]').closest('.edui-button-body').click();
  await p.wait(function(){var a=p.all('.cheetah-ui-pro-image-modal');return a.length===1&&a[0].querySelector('input[type=file][accept="image/*"]')},'图片上传窗口尚未就绪');
  var panel=p.imagePanel(),config=panel.props.actions.find(function(x){return x?.key==='upload'});
  if(panel.state.tab!=='upload'||panel.pannels.upload?.state.value?.length||config?.max!==60||config?.maxSize!==20||config?.accept!=='jpg,jpeg,png,gif')p.fail('图片上传配置或初始素材列表与已核实规则不一致，请检查原页面');
`);
var waitImages3 = script3("article", String.raw`
  p.own(ctx);var key='',since=0;
  return await p.wait(function(){var q=p.imagePanel();p.own(ctx);var a=q.pannels.upload?.state.value||[];
    if(a.length>ctx.images.length)p.fail('正文图片数量超过本次所选素材，已停止');
    if(a.some(function(x){return x.status==='error'||x.warn}))p.fail('本次正文图片上传失败，请查看原页面，不会自动重传');
    if(a.length!==ctx.images.length||!q.state.allUploaded||a.some(function(x){return x.status!=='done'||!x.response||Number(x.response.error_code)!==0||!p.remoteImage(x.url)})){since=0;return false}
    a.forEach(function(x,i){var name=String(ctx.images[i]).split(/[\\/]/).pop();if(x.name!==name)p.fail('正文图片顺序或文件名与本次所选素材不一致');var max=/\.gif$/i.test(name)?10:20;if(!Number.isFinite(x.size)||x.size<=0||x.size>max*1024*1024)p.fail('第'+(i+1)+'张正文图片超过'+max+'MiB或未能确认大小')});
    var result=a.map(function(x){return {url:x.url,originUrl:x.originUrl,original:x.realOriginUrl,name:x.name,size:x.size}}),next=JSON.stringify(result);if(next!==key){key=next;since=Date.now();return false}return Date.now()-since>=2000?result:false;
  },'未能确认本次全部正文图片上传完成，请保留原页面和素材',180000);
`);
var insertImages2 = script3("article", String.raw`
  p.own(ctx);var panel=p.imagePanel(),a=panel.pannels.upload?.state.value||[],saved=ctx.execute_baijiahaoImages;
  if(!saved||a.length!==saved.length||!panel.state.allUploaded||a.some(function(x,i){return x.status!=='done'||x.url!==saved[i].url}))p.fail('图片上传结果发生变化，已停止插入');
  var button=p.exact('button','确认',p.modal());if(button.disabled)p.fail('图片尚未就绪，请检查原页面');button.click();
  await p.wait(function(){return p.all('.cheetah-ui-pro-image-modal').length===0&&p.articleImages().length===ctx.images.length},'正文图片尚未完整插入');
  var actual=p.articleImages();if(actual.some(function(x,i){var s=saved[i];return ![s.url,s.originUrl,s.original].filter(Boolean).includes(x.url)}))p.fail('正文图片与本次上传结果或顺序不一致');
`);
var fillArticle3 = script3("article", String.raw`
  p.own(ctx);var v=p.fields(),title=p.one('#bjhNewsTitle [data-lexical-editor=true]');
  var input=p.ancestor(title,function(f){var x=f.memoizedProps;return x&&typeof x.value==='string'&&typeof x.onChange==='function'&&x.maxLength});
  if(!input)p.fail('文章标题输入框尚未就绪');var cfg=input.memoizedProps;if(![64,80].includes(Number(cfg.maxLength)))p.fail('文章标题规则已变化');cfg.onChange(ctx.title);
  // 纯文本编码成段落；只保留本次已经验证、插入的图片，不接受调用方 HTML。
  var ed=p.editor(),images=ed.getContent(),escape=function(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')};
  ed.setContent(ctx.content.split('\n').map(function(s){return '<p>'+(s?escape(s):'<br>')+'</p>'}).join('')+(ctx.hasImages?images:''));ed.fireEvent('contentchange');title.blur();
  await p.wait(function(){var v=p.fields();return v.title?.title===ctx.title&&p.one('#bjhNewsTitle [data-lexical-editor=true]').textContent===ctx.title&&p.text()===ctx.content.replace(/\n+$/,'')},'文章标题或正文尚未完整保存，请保留本次素材');
`);
var configureArticle = script3("article", String.raw`
  p.own(ctx);
  // 关闭平台默认的播客/自动成片等附加创作，不能把它们当成本次用户需求。
  for(var name of ['ai_tts','ttv','vtv'])await p.setCheckbox(name,false,false);
  await p.setCheckbox('aigc_bjh_status',ctx.statement==='ai');
  // 原生radio透明度为0，不能按输入框自身可见性定位；限定可见封面区及可见单选项。
  var cover=p.one('#bjhNewsCover'),choices=p.all('label.cheetah-radio-wrapper',cover).filter(function(x){return x.querySelector('input[type=radio][value=one]')});if(choices.length!==1)p.fail('单图封面选项尚未就绪或不唯一');var radio=choices[0].querySelector('input[type=radio]');if(radio.disabled)p.fail('当前单图封面选项不可用');if(!radio.checked)choices[0].click();
  await p.wait(function(){var cover=p.one('#bjhNewsCover'),a=p.all('label.cheetah-radio-wrapper',cover).filter(function(x){return x.querySelector('input[type=radio][value=one]')});return a.length===1&&a[0].querySelector('input[type=radio]').checked&&p.all('label.cheetah-checkbox-wrapper').filter(function(x){return !!x.querySelector('.aigc_bjh_status')})[0]?.querySelector('input')?.checked===(ctx.statement==='ai')},'封面方式或创作声明尚未保存');
`);
var openCover2 = script3("article", String.raw`
  p.own(ctx);var root=p.one('#bjhNewsCover');if(!root.querySelector('input[type=radio][value=one]')?.checked)p.fail('请先选择单图封面');
  var labels=p.all('div',root).filter(function(e){return e.children.length===0&&e.textContent.replace(/\s/g,'')==='选择封面'});if(!labels.length)p.fail('当前单图封面的选择入口尚未就绪');if(labels.length!==1)p.fail('当前单图封面的选择入口不唯一，请检查原页面');
  var target=p.ancestor(labels[0],function(f){return f.stateNode?.nodeType===1&&typeof f.memoizedProps?.onClick==='function'});if(!target||!root.contains(target.stateNode)||!p.visible(target.stateNode))p.fail('当前单图封面的上传入口尚未就绪');target.stateNode.click();
  await p.wait(function(){var d=p.all('[role=dialog][aria-modal=true]');return d.length===1&&d[0].querySelector('input[type=file]')},'本机封面上传窗口尚未就绪');
  var input=p.modal().querySelector('input[type=file]'),cfg=p.ancestor(input,function(f){return f.memoizedProps?.type==='news'&&f.memoizedProps?.minScale&&f.memoizedProps?.maxScale})?.memoizedProps;
  if(!cfg||cfg.accept!=='image/jpg,image/jpeg,image/png'||cfg.maxScale[0]!==5000||cfg.maxScale[1]!==5000)p.fail('文章封面规则已变化，请核对原页面');
  if(input.disabled||input.multiple)p.fail('本机单图封面上传入口不符合本次任务');
  // 本地选图先生成blob并进入Canvas裁剪，“确定”才转存裁剪结果；在原生change捕获本次文件。
  var dialog=p.modal(),selection={file:null,count:0};dialog.__dabiBaijiahaoCoverSelection=selection;
  dialog.addEventListener('change',function(e){var target=e.target;if(target?.matches('input[type=file]')){selection.count++;selection.file=target.files?.length===1?target.files[0]:null}},true);
`);
var confirmCover = script3("article", String.raw`
  p.own(ctx);var saved,key='',since=0;
  // 原生选中一张后的按钮是“确定 (1)”，不接受其他数量或弹窗外同名按钮。
  function confirmButton(){var a=p.all('button',p.modal()).filter(function(e){return /^确定(?:[（(]1[）)])?$/.test(e.textContent.replace(/\s/g,''))});if(a.length!==1)p.fail('未找到唯一可用的单图封面确认，请检查原页面');return a[0]}
  await p.wait(function(){p.own(ctx);var d=p.modal(),selection=d.__dabiBaijiahaoCoverSelection,x=selection?.file;
    if(!x)return false;if(selection.count!==1)p.fail('封面选择发生变化，请保留本次素材');
    if(x.name!==String(ctx.cover[0]).split(/[\\/]/).pop())p.fail('封面文件与本次指定素材不一致');if(!Number.isFinite(x.size)||x.size<=0||x.size>5*1024*1024)p.fail('文章封面须不超过5MiB');
    var lists=p.find(d,function(f){return Array.isArray(f.memoizedProps?.fileList)}).map(function(f){return f.memoizedProps.fileList});
    if(lists.some(function(a){return a.some(function(v){return v.status==='error'||v.warn||(v.response&&(v.response.errno??v.response.error_code)!==undefined&&Number(v.response.errno??v.response.error_code)!==0)})}))p.fail('本次封面处理失败，请查看原页面，不会自动重传');
    // 当前官方组件使用Canvas，原生File.url绑定本次blob；选图不是服务端上传成功。
    var a=p.all('canvas[class*="-imgCanvas"]',d);if(a.length!==1||a[0].width<=0||a[0].height<=0){since=0;return false}
    // 新挂载Canvas自身的Fiber父链可能仍指向过期分支；从已确认弹窗的当前树识别所属组件。
    var crops=p.find(d,function(f){var v=f.memoizedProps;if(v?.type!=='news'||typeof v.imageUrl!=='string'||typeof v.onCrop!=='function'||!(v.minWidth>0&&v.minHeight>0))return false;var q=[f],n=0;while(q.length&&n++<1000){var node=q.pop();if(node.stateNode===a[0])return true;for(var c=node.child;c;c=c.sibling)q.push(c)}return false});if(crops.length!==1){since=0;return false}var crop=crops[0];
    var cfg=crop.memoizedProps;if(!x.url||cfg.imageUrl!==x.url){since=0;return false}
    if(!/^blob:https:\/\/baijiahao\.baidu\.com\//.test(x.url)&&!p.remoteImage(x.url))p.fail('本次封面来源尚未确认，请保留原页面');
    // 按语义读取当前组件的原生图片ref，不依赖固定Hook序号或画布默认尺寸。
    var image=null;for(var h=crop.memoizedState,n=0;h&&n++<100;h=h.next){var v=h.memoizedState?.current;if(v?.tagName==='IMG'&&v.complete&&v.naturalWidth>0&&v.naturalHeight>0){var url=v.src;try{var u=new URL(url);u.searchParams.delete('_ts');url=u.href}catch{}if(url===cfg.imageUrl)image=v}}
    if(!image||image.naturalWidth<cfg.minWidth||image.naturalHeight<cfg.minHeight||image.naturalWidth>5000||image.naturalHeight>5000){since=0;return false}
    var button=confirmButton();if(button.disabled||button.classList.contains('cheetah-btn-loading')){since=0;return false}
    var next=JSON.stringify([x.name,x.size,x.url,a[0].width,a[0].height,image.naturalWidth,image.naturalHeight]);if(next!==key){key=next;since=Date.now();return false}if(Date.now()-since<1000)return false;saved={name:x.name,size:x.size};return true;
  },'未能确认本次封面选图和裁剪已就绪，请保留原页面',60000);
  p.own(ctx);var button=confirmButton();if(button.disabled||button.classList.contains('cheetah-btn-loading'))p.fail('本次封面确认尚未就绪');button.click();
  // 原生“确定”负责把裁剪base64转存；只有本次清空后的封面字段回填远程地址才算上传完成。
  await p.wait(function(){p.own(ctx);var a=p.cover(p.fields().cover);return p.all('[role=dialog][aria-modal=true]').length===0&&a.length===1&&p.remoteImage(a[0].src)},'文章封面尚未上传并完整回填，请保留原页面',60000);
  return {file:saved,cover:p.cover(p.fields().cover)};
`);
var verifyArticle = script3("article", String.raw`
  p.own(ctx);p.notices();var v=p.fields(),s=p.snapshot();
  if(v.title?.title!==ctx.title||p.one('#bjhNewsTitle [data-lexical-editor=true]').textContent!==ctx.title||p.text()!==ctx.content.replace(/\n+$/,''))p.fail('文章标题或正文与本次内容不一致');
  var expected=ctx.execute_baijiahaoImages||[];if(s.images.length!==ctx.images.length||s.images.some(function(x,i){return ![expected[i]?.url,expected[i]?.originUrl,expected[i]?.original].filter(Boolean).includes(x.url)||!x.width||!x.height}))p.fail('正文图片尚未完整就绪或顺序已变化');
  if(v.cover?.cover_layout!=='one'||s.cover.length!==1||!p.remoteImage(s.cover[0].src)||!p.same(s.cover,ctx.execute_baijiahaoCover?.cover))p.fail('文章封面与本次确认结果不一致');
  var label=p.all('label.cheetah-checkbox-wrapper').filter(function(x){return !!x.querySelector('.aigc_bjh_status')});if(label.length!==1||label[0].querySelector('input')?.checked!==(ctx.statement==='ai'))p.fail('本次创作声明与实际选择不一致');p.noExtras(v);
  await p.form().validateFields();p.own(ctx);if(JSON.stringify(s)!==JSON.stringify(p.snapshot()))p.fail('文章保存或检查期间内容发生变化，请保留原页面');
  var b=p.exact('button.cheetah-btn-primary','发布');b.setAttribute('data-dabi-baijiahao-checkpoint',JSON.stringify(s));return {ready:true};
`);

// packages/dabi/dabi-publish/baijiahao/video.ts
var prepareVideoCovers = String.raw`async function(p,read,remaining){
  var x=read(),identity=JSON.stringify([x.id,x.videoId]),previous='',since=0;
  function current(){var next=read();if(!next||JSON.stringify([next.id,next.videoId])!==identity)p.fail('视频已变化，已停止本次封面确认');return next}
  function remote(value){var a=p.cover(value);if(a.length!==1||value.cover_layout!=='one')return false;try{var u=new URL(a[0].src);return ['http:','https:'].includes(u.protocol)&&!!u.hostname&&!u.username&&!u.password}catch{return false}}
  // 原生选帧播放器对站外视频地址附加timestamp；仅忽略这一已核实的数字缓存参数。
  function sameVideoUrl(actual,expected){if(actual===expected)return true;try{var a=new URL(actual),b=new URL(expected);if(!b.searchParams.has('timestamp')&&a.searchParams.getAll('timestamp').length===1&&/^\d+$/.test(a.searchParams.get('timestamp'))){a.searchParams.delete('timestamp');return a.href===b.href}}catch{}return false}
  function controls(x){var horizontal=x.width>=x.height,names=horizontal?['cover','vertical_cover']:['rowCover','cover'];
    var a=p.all('.form-cover [data-testid="select-cover"],.form-cover [data-testid="cover-preview"]').map(function(el){var f=p.ancestor(el,function(f){var v=f.memoizedProps;return names.includes(v?.name)&&['video','shortVideoColumn'].includes(v?.coverType)&&typeof v.isHorizontal==='boolean'});if(!f)p.fail('视频封面入口与当前页面不一致');return {el:el,name:f.memoizedProps.name,type:f.memoizedProps.coverType,horizontal:f.memoizedProps.coverType==='video',orientation:f.memoizedProps.isHorizontal}});
    if(a.length!==2||names.some(function(name){return a.filter(function(v){return v.name===name}).length!==1})||a.some(function(v){return v.orientation!==horizontal||v.type!==(v.name===names[0]?'video':'shortVideoColumn')}))p.fail('视频横竖封面入口尚未就绪或不唯一');return names.map(function(name){return a.find(function(v){return v.name===name})});
  }
  x=current();
  for(var control of controls(x)){
    var value=p.fields()[control.name];if(remote(value))continue;
    if(p.cover(value).length){await p.wait(function(){current();return remote(p.fields()[control.name])},'视频封面尚未完整回填，请保留原页面',remaining());continue}
    current();if(p.all('[role=dialog][aria-modal=true]').length)p.fail('当前存在未处理的素材窗口，请保留原页面');
    var before=p.fields(),untouched=JSON.stringify(['cover','vertical_cover','rowCover'].filter(function(name){return name!==control.name}).map(function(name){return before[name]}));
    control.el.click();
    var cropKey='',cropSince=0;
    function cropReady(){var now=current();if(!now)return false;var d=p.modal(),tab=p.exact('[role=tab]','封面截取',d);if(tab.getAttribute('aria-selected')!=='true')p.fail('当前不是视频封面截取，请保留原页面');
      var draws=p.all('#drawCoverTab-draw',d);if(!draws.length){cropSince=0;return false}if(draws.length!==1)p.fail('视频封面选帧入口不唯一');var draw=draws[0],f=p.ancestor(draw,function(f){return typeof f.memoizedProps?.base64strHandler==='function'&&typeof f.memoizedProps?.videoSrc==='string'}),cfg=f?.memoizedProps;
      var native=p.find(p.one('.pages-videoV2-index'),function(f){return f.memoizedProps?.videoId===now.videoId&&typeof f.stateNode?.uploaderInit==='function'&&typeof f.stateNode?.uploaderEvents==='function'});
      if(native.length!==1)p.fail('当前视频来源无法确认');var file=native[0].memoizedProps.file,videoSrc=file.local?.videoUrl||file.transcode?.videoUrl;
      if(!cfg||!videoSrc){cropSince=0;return false}if(cfg.type!==control.type||cfg.isHorizontalCover!==control.horizontal||cfg.videoSrc!==videoSrc||cfg.otherTypeCover)p.fail('封面截取与本次视频不一致');
      if(p.all('[class*="-errorlists"]',draw).length)p.fail('本次视频封面帧提取失败，请查看原页面，不会重传视频');
      var videos=Array.from(draw.querySelectorAll('video'));if(!videos.length){cropSince=0;return false}if(videos.length!==1||!sameVideoUrl(videos[0].src,videoSrc)||(videos[0].currentSrc&&!sameVideoUrl(videos[0].currentSrc,videoSrc)))p.fail('封面截取视频已变化');
      var previews=p.all('#drawCoverTab-preview img',d),canvas=p.all('canvas[class*="-imgCanvas"]',d);if(!previews.length||!canvas.length){cropSince=0;return false}if(previews.length!==1||canvas.length!==1)p.fail('视频封面裁剪入口不唯一');var preview=previews[0],states=[];for(var h=f.memoizedState,n=0;h&&n++<100;h=h.next)if(typeof h.memoizedState==='string')states.push(h.memoizedState);
      // 原生预览把裁剪base64转成blob展示，沿当前预览组件核对输入和展示值的绑定。
      var previewFiber=p.ancestor(preview,function(f){return typeof f.memoizedProps?.previewImg==='string'&&typeof f.memoizedProps?.isHorizontalCover==='boolean'}),previewProps=previewFiber?.memoizedProps,previewStates=[];for(var h=previewFiber?.memoizedState,n=0;h&&n++<100;h=h.next)if(typeof h.memoizedState==='string')previewStates.push(h.memoizedState);
      if(!states.includes('video_cut')||!previewProps||previewProps.isHorizontalCover!==control.horizontal||!/^data:image\/(?:png|jpg|jpeg);base64,/.test(previewProps.previewImg)||!states.includes(previewProps.previewImg)||!preview.complete||!previewStates.includes(preview.src)||!(canvas[0].width>0&&canvas[0].height>0)){cropSince=0;return false}
      var crops=p.find(d,function(f){var v=f.memoizedProps;if(v?.type!=='video'||v.activeType!=='video_cut'||typeof v.onCrop!=='function'||!states.includes(v.imageUrl)||!(v.minWidth>0&&v.minHeight>0)||!Number.isFinite(v.aspectRatio))return false;var q=[f],n=0;while(q.length&&n++<1000){var a=q.pop();if(a.stateNode===canvas[0])return true;for(var c=a.child;c;c=c.sibling)q.push(c)}return false});if(crops.length!==1){cropSince=0;return false}
      var crop=crops[0],image=null;for(var h=crop.memoizedState,n=0;h&&n++<100;h=h.next){var v=h.memoizedState?.current;if(v?.tagName==='IMG'&&v.complete&&v.src===crop.memoizedProps.imageUrl&&v.naturalWidth>0&&v.naturalHeight>0)image=v}
      // 原生video_cut允许小尺寸视频帧裁剪；配置尺寸不是源帧门槛，仍须实际转存成功。
      var ratio=control.horizontal?16/9:3/4;if(!image||!(preview.naturalWidth>0&&preview.naturalHeight>0)||Math.abs(preview.naturalWidth/preview.naturalHeight-ratio)>0.02||Math.abs(crop.memoizedProps.aspectRatio-ratio)>0.001){cropSince=0;return false}
      var button=p.exact('button','确定',d);if(button.disabled||button.classList.contains('cheetah-btn-loading')){cropSince=0;return false}
      var key=JSON.stringify([identity,control.name,crop.memoizedProps.imageUrl,previewProps.previewImg,preview.src,canvas[0].width,canvas[0].height]);if(key!==cropKey){cropKey=key;cropSince=Date.now();return false}return Date.now()-cropSince>=1000;
    }
    await p.wait(function(){current();return p.all('[role=dialog][aria-modal=true]').length===1},'视频封面截取窗口尚未打开',remaining());
    await p.wait(cropReady,'未能确认本视频封面选帧和裁剪已就绪，请保留原页面',remaining());
    if(!cropReady())p.fail('视频封面截取状态已变化');p.exact('button','确定',p.modal()).click();
    await p.wait(function(){current();return !p.all('[role=dialog][aria-modal=true]').length&&remote(p.fields()[control.name])},'视频封面尚未上传并完整回填，请保留原页面',remaining());
    var after=p.fields();if(JSON.stringify(['cover','vertical_cover','rowCover'].filter(function(name){return name!==control.name}).map(function(name){return after[name]}))!==untouched)p.fail('其他视频封面已变化，请核对原页面');
  }
  return await p.wait(function(){var x=current();if(!x){since=0;return false}var v=p.fields();if(controls(x).some(function(c){return !remote(v[c.name])})){since=0;return false}
    var result={video:x,cover:v.cover,vertical:v.vertical_cover,row:v.rowCover},key=JSON.stringify(result);if(previous!==key){previous=key;since=Date.now();return false}return Date.now()-since>=3000?result:false;
  },'未能确认百家号视频处理及横竖封面就绪，请保留原页面，不要自动重传',remaining());
}`;
var waitVideo3 = script3("video", String.raw`
  p.own(ctx);var deadline=Date.now()+120000,identity;
  function remaining(){var ms=deadline-Date.now();if(ms<=0)p.fail('视频处理或封面确认超时，请保留原页面，不要自动重传');return ms}
  function current(){p.own(ctx);var x=p.video();if(!x)return null;
    if(x.name!==String(ctx.video[0]).split(/[\\/]/).pop())p.fail('当前视频与本次所选文件不一致');
    if(!Number.isFinite(x.size)||x.size<=0||x.size>ctx.execute_baijiahaoPage.maxVideoBytes)p.fail('本次视频超过当前账号大小限制或大小无法确认');
    var key=JSON.stringify([x.id,x.videoId,x.name,x.size]);if(identity&&identity!==key)p.fail('视频已变化，已停止本次封面确认');
    if(!['uploadSuccess','transcodeSuccess'].includes(x.process)||!x.id||!x.width||!x.height||!(x.duration>0)||!p.form())return null;
    identity=key;return x;
  }
  await p.wait(current,'未能确认本次视频处理完成，请保留原页面，不要自动重传',remaining());
  return await (${prepareVideoCovers})(p,current,remaining);
`);
var fillVideo = script3("video", String.raw`
  p.own(ctx);await p.setVideoMountNone(ctx);var el=p.one('.videov2-title-wrap [contenteditable=true]'),f=p.ancestor(el,function(f){var x=f.memoizedProps;return x&&typeof x.onChange==='function'&&'maxCount' in x&&'canEdit' in x});
  if(!f||f.memoizedProps.canEdit===false||![50,80].includes(Number(f.memoizedProps.maxCount)))p.fail('视频描述编辑器或账号字数规则尚未就绪');
  f.memoizedProps.onChange({title:ctx.title,bjhtopic_ids:[],bjhtopic_infos:[],ugc_target:[]});
  await p.wait(function(){return p.fields().title?.title===ctx.title&&p.one('.videov2-title-wrap [contenteditable=true]').textContent===ctx.title},'视频描述尚未完整保存');
  for(var name of ['ai_tts','ttv','vtv'])await p.setCheckbox(name,false,false);
  var inputs=p.all('input[placeholder="请选择创作声明"]');
  if(inputs.length===1){inputs[0].click();await p.wait(function(){return p.all('[role=dialog][aria-modal=true]').length===1},'视频创作声明窗口尚未就绪');
    var labels={none:'无需声明',ai:'含AI生成内容',reprint:'内容为转载',fiction:'含虚构演绎内容',marketing:'内容含营销信息',opinion:'个人观点，仅供参考'},dialog=p.modal();
    var spans=p.all('span',dialog).filter(function(x){return x.textContent===labels[ctx.statement]});if(spans.length!==1)p.fail('当前视频创作声明与已核实选项不一致');spans[0].click();
    // 原生自定义单选项异步保存；同一轮脚本立即确认会仍读到旧的空选择。
    await p.wait(function(){p.own(ctx);var d=p.modal(),options=p.all('span',d).filter(function(x){return x.textContent===labels[ctx.statement]});if(options.length!==1)p.fail('视频创作声明选项已变化');var f=p.ancestor(options[0],function(f){var el=f.stateNode;return el?.nodeType===1&&typeof f.memoizedProps?.onClick==='function'&&el.querySelectorAll('input[type=radio]').length===1});return !!f?.stateNode.querySelector('input[type=radio]')?.checked},'本次视频声明选项尚未保存');
    var b=p.exact('button','确定',dialog);if(b.disabled)p.fail('视频创作声明尚未就绪');b.click();
    await p.wait(function(){return !p.all('[role=dialog][aria-modal=true]').length&&p.fields().creation_statement?.publish_statement===ctx.statementValue},'视频创作声明尚未保存');
  }else if(inputs.length===0){if(!['none','ai'].includes(ctx.statement))p.fail('当前账号没有本次所需的创作声明入口，请在原页面核对');
    await p.setCheckbox('aigc_bjh_status',ctx.statement==='ai');
  }else p.fail('视频创作声明入口不唯一');
`);
var verifyVideo3 = script3("video", String.raw`
  p.own(ctx);p.notices();var v=p.fields(),s=p.snapshot(),expected=ctx.execute_baijiahaoVideo,x=p.video();
  if(!expected?.video||!x||!['uploadSuccess','transcodeSuccess'].includes(expected.video.process)||!['uploadSuccess','transcodeSuccess'].includes(x.process))p.fail('视频上传或处理尚未完成，请保留原页面，不要自动重传');
  // 两种成功态之间的正常迁移不代表换片；其余身份及媒体属性仍逐值严格核对。
  if(!p.same(Object.assign({},x,{process:undefined}),Object.assign({},expected.video,{process:undefined})))p.fail('当前视频与本次确认的文件或媒体信息不一致，请保留原页面');
  if(v.title?.title!==ctx.title||p.one('.videov2-title-wrap [contenteditable=true]').textContent!==ctx.title||v.title?.bjhtopic_ids?.length||v.title?.ugc_target?.length)p.fail('视频描述或话题与本次内容不一致');
  if(!p.same({cover:v.cover,vertical:v.vertical_cover,row:v.rowCover},{cover:expected.cover,vertical:expected.vertical,row:expected.row}))p.fail('视频封面已变化，请核对原页面');
  if(v.creation_statement){if(v.creation_statement.publish_statement!==ctx.statementValue||v.creation_statement.publish_statement_sub)p.fail('本次视频创作声明不一致')}
  else {if(p.checkbox('aigc_bjh_status').checked!==(ctx.statement==='ai'))p.fail('本次视频AI声明不一致')}
  if(p.videoMount().value!=='none')p.fail('本次视频须选择不挂载');p.noExtras(v);await p.form().validateFields();p.own(ctx);if(JSON.stringify(s)!==JSON.stringify(p.snapshot()))p.fail('视频保存或检查期间发生变化');
  p.exact('button.cheetah-btn-primary','发布').setAttribute('data-dabi-baijiahao-checkpoint',JSON.stringify(s));return {ready:true};
`);

// packages/dabi/dabi-publish/baijiahao/dynamic.ts
var dynamic_exports = {};
__export(dynamic_exports, {
  configure: () => configure,
  fillDynamic: () => fillDynamic,
  insertImages: () => insertImages3,
  openImages: () => openImages3,
  verifyDynamic: () => verifyDynamic,
  waitImages: () => waitImages4
});
var openImages3 = script3("dynamic", String.raw`
  p.own(ctx);var a=p.all('div[class*="-empty"]').filter(function(e){var f=p.ancestor(e,function(f){return f.memoizedProps?.data?.id==='upload-empty-slot'&&typeof f.memoizedProps?.onAddClick==='function'});return f&&e.className.includes('-empty')});
  if(a.length!==1)p.fail('动态图片入口尚未就绪或不唯一');a[0].click();
  await p.wait(function(){return p.all('.cheetah-ui-pro-image-modal').length===1&&p.modal().querySelector('input[type=file]')},'动态图片窗口尚未就绪');
  var panel=p.imagePanel(),cfg=panel.props.actions.find(function(x){return x?.key==='upload'});
  if(panel.state.tab!=='upload'||panel.pannels.upload?.state.value?.length||cfg?.max!==9||cfg?.maxSize!==15||cfg?.type!=='events')p.fail('动态图片上传规则与已核实规则不一致');
`);
var waitImages4 = waitImages3.replace('("article")', '("dynamic")').replace("var max=/\\.gif$/i.test(name)?10:20", "var max=/\\.gif$/i.test(name)?10:15");
var insertImages3 = script3("dynamic", String.raw`
  p.own(ctx);var q=p.imagePanel(),a=q.pannels.upload?.state.value||[],saved=ctx.execute_baijiahaoImages;
  if(!saved||a.length!==saved.length||!q.state.allUploaded||a.some(function(x,i){return x.status!=='done'||x.url!==saved[i].url}))p.fail('动态图片上传结果发生变化');
  var b=p.exact('button','确认',p.modal());if(b.disabled)p.fail('动态图片尚未就绪');b.click();
  await p.wait(function(){var images=p.fields().images_list?.images||[];return !p.all('.cheetah-ui-pro-image-modal').length&&images.length===saved.length&&images.every(function(x,i){return x.url===saved[i].url})},'动态图片尚未完整回填或顺序不一致');
  // 原生动态允许缺少尺寸字段；读取同一远程图片的实际尺寸，不伪造或覆盖表单字段。
  return await Promise.all((p.fields().images_list?.images||[]).map(function(x){return new Promise(function(resolve,reject){var image=new Image(),timer=setTimeout(function(){image.src='';reject(new Error('动态图片尺寸尚未就绪，请保留原页面'))},10000);image.onload=function(){clearTimeout(timer);if(!(image.naturalWidth>0&&image.naturalHeight>0))return reject(new Error('动态图片未能完整加载'));resolve({id:String(x.id||x.uid||''),url:x.url,width:image.naturalWidth,height:image.naturalHeight})};image.onerror=function(){clearTimeout(timer);reject(new Error('动态图片未能完整加载，请检查原页面'))};image.src=x.url})}));
`);
var fillDynamic = script3("dynamic", String.raw`
  p.own(ctx);var el=p.one('[contenteditable=true][data-lexical-editor=true]'),f=p.ancestor(el,function(f){var x=f.memoizedProps;return x&&'forceUpdate' in x&&typeof x.onChange==='function'&&'value' in x});
  var expected=p.dynamicExpected(ctx.content),max=Number(p.page().data.ability.can_dynamic_long)===1?2000:200;if((${countScript})(expected)>max)p.fail('当前账号动态正文最多'+max+'字，含实际分段');
  if(!f)p.fail('动态描述编辑器尚未就绪');f.memoizedProps.onChange(ctx.content);
  await p.wait(function(){return p.fields().content===expected&&p.one('[contenteditable=true][data-lexical-editor=true]').innerText.replace(/\n+$/,'')===expected.replace(/\n+$/,'')},'动态正文尚未完整保存');
`);
var configure = (kind) => script3(kind, String.raw`
  p.own(ctx);for(var name of ['ai_tts','ttv','vtv'])await p.setCheckbox(name,false,false);
  await p.setCheckbox('aigc_bjh_status',ctx.statement==='ai');

`);
var verifyDynamic = script3("dynamic", String.raw`
  p.own(ctx);p.notices();var v=p.fields(),s=p.snapshot(),images=v.images_list?.images||[],saved=ctx.execute_baijiahaoImages||[],loaded=ctx.execute_baijiahaoDynamicImages||[];
  var expectedText=p.dynamicExpected(ctx.content);if(v.content!==expectedText||p.one('[contenteditable=true][data-lexical-editor=true]').innerText.replace(/\n+$/,'')!==expectedText.replace(/\n+$/,''))p.fail('动态正文与本次内容不一致');
  if(images.length!==ctx.images.length||loaded.length!==images.length||images.some(function(x,i){return x.url!==saved[i]?.url||x.url!==loaded[i]?.url||String(x.id||x.uid||'')!==loaded[i]?.id||!p.remoteImage(x.url)||!(loaded[i]?.width>0)||!(loaded[i]?.height>0)}))p.fail('动态图片、顺序或尺寸未确认');
  var a=(v.setting||[]).filter(function(x){return x.id==='aigc_bjh_status'});if(a.length>1||p.checkbox('aigc_bjh_status').checked!==(ctx.statement==='ai')||(ctx.statement==='ai'?(a.length!==1||+a[0].is_checked!==1):a.some(function(x){return +x.is_checked===1})))p.fail('动态AI声明与本次内容不一致');
  p.noExtras(v);await p.form().validateFields();p.own(ctx);if(JSON.stringify(s)!==JSON.stringify(p.snapshot()))p.fail('动态保存或检查期间发生变化');
  p.exact('button.cheetah-btn-primary','发布').setAttribute('data-dabi-baijiahao-checkpoint',JSON.stringify(s));return {ready:true};
`);

// packages/dabi/dabi-publish/baijiahao/collection.ts
var collection_exports = {};
__export(collection_exports, {
  confirmCover: () => confirmCover2,
  fillCollection: () => fillCollection,
  openCover: () => openCover3,
  selectVideos: () => selectVideos,
  verifyCollection: () => verifyCollection
});
var selectVideos = script3("collection", String.raw`
  p.own(ctx);p.one('.pages_videoSet_setManage_index .video-set-wrap').click();
  await p.wait(function(){return p.all('.components_videoSetModal_index').length===1},'合集的视频选择窗口尚未就绪');
  function chooser(){var f=p.ancestor(p.one('.components_videoSetModal_index'),function(f){var s=f.stateNode;return s&&typeof s.onLoadMore==='function'&&typeof s.handleChangeVideoTab==='function'&&Array.isArray(s.state?.list)});if(!f)p.fail('合集视频选择组件尚未就绪');return f.stateNode}
  async function ready(){await p.wait(function(){var s=chooser();if(s.state.params.tab!=='canadd'||s.checked!==true)p.fail('合集必须保持只看可添加的视频，不能绕过平台可加入规则');return !s.state.loading},'合集作品列表尚未加载')}
  async function tab(name){var c=chooser();if(c.state.videoTab!==name){c.handleChangeVideoTab(name);await ready()}}
  async function more(){var c=chooser(),next=c.state.params.currentPage+1;c.onLoadMore(next);await p.wait(function(){var q=chooser();return q.state.params.currentPage===next&&!q.state.loading},'合集作品分页尚未就绪')}
  await ready();var seen=new Map();
  // 只使用官方「可添加」列表，按nid精确匹配；不按模糊标题挑选，也不合成作品数据。
  scan: for(var name of ['fromSet','fromSmallVideoSet']){await tab(name);var pages=0;
    while(true){p.own(ctx);var c=chooser();for(var item of c.state.list){var id=String(item.nid||'');if(ctx.videoIds.includes(id)){if(item.is_set_selected||!item.article_id)p.fail('本次作品已加入其他合集或不可用');var prev=seen.get(id);if(prev&&prev.article_id!==item.article_id)p.fail('同一作品ID返回了冲突数据');seen.set(id,{tab:name,article_id:item.article_id})}}
      if(seen.size===ctx.videoIds.length)break scan;if(!c.state.hasMore)break;if(++pages>=300)p.fail('合集候选作品过多，未能在检查范围内确认所选ID，请在原页面核对');await more();
    }
  }
  if(ctx.videoIds.some(function(id){return !seen.has(id)}))p.fail('部分指定作品不在当前账号可加入合集的已发布视频中，请核对ID、质量及是否已加入其他合集');
  for(var id of ctx.videoIds){var wanted=seen.get(id);await tab(wanted.tab);var pages=0;
    while(!chooser().state.list.some(function(x){return String(x.nid)===id})){if(!chooser().state.hasMore||++pages>=300)p.fail('所选合集视频列表发生变化');await more()}
    var c=chooser(),rows=p.all('.components_videoSetModal_videoList_index .wrapper',p.modal()),index=c.state.list.findIndex(function(x){return String(x.nid)===id});
    if(rows.length!==c.state.list.length||index<0||c.state.list[index].article_id!==wanted.article_id||c.state.list[index].is_set_selected)p.fail('合集视频候选或顺序发生变化');
    var item=rows[index];if(item.querySelector('.inavailable,.black-cover'))p.fail('平台不允许本次视频加入合集');p.one('span.uncheck',item).click();
    await p.wait(function(){return chooser().listRef?.getCheckedList().some(function(x){return String(x.nid)===id})},'合集作品选择尚未保存');
  }
  var chosen=chooser().listRef?.getCheckedList();if(!chosen||JSON.stringify(chosen.map(function(x){return String(x.nid)}))!==JSON.stringify(ctx.videoIds))p.fail('合集所选视频数量或顺序与本次需求不一致');
  p.exact('button','添加',p.modal()).click();await p.wait(function(){return !p.all('.components_videoSetModal_index').length&&JSON.stringify((p.fields().feed_content||[]).map(function(x){return String(x.nid)}))===JSON.stringify(ctx.videoIds)},'合集作品尚未完整回填');
  return (p.fields().feed_content||[]).map(function(x){return {nid:String(x.nid),articleId:String(x.article_id),title:x.title}});
`);
var fillCollection = script3("collection", String.raw`
  p.own(ctx);var input=p.one('#title'),title=p.ancestor(input,function(f){var x=f.memoizedProps;return x&&x.id==='title'&&typeof x.onChange==='function'&&x.maxLength===15});
  var area=p.one('#abstract'),body=p.ancestor(area,function(f){var x=f.memoizedProps;return x&&x.id==='abstract'&&typeof x.onChange==='function'&&x.maxLength===100});
  if(!title||!body)p.fail('合集标题或简介输入框尚未就绪');title.memoizedProps.onChange({target:{value:ctx.title}});body.memoizedProps.onChange({target:{value:ctx.content}});
  var completed=p.one('input[type=radio][value="'+(ctx.completed==='completed'?'1':'0')+'"]');if(!completed.checked)completed.click();
  await p.wait(function(){var v=p.fields();return v.title===ctx.title&&v.abstract===ctx.content&&p.one('#title').value===ctx.title&&p.one('#abstract').value===ctx.content&&String(v.set_is_over)===(ctx.completed==='completed'?'1':'0')},'合集文案或完结状态尚未完整保存');
`);
var openCover3 = script3("collection", String.raw`
  p.own(ctx);p.one('.grid-edit-video-set-utils .coverUploaderView > .container').click();
  await p.wait(function(){return p.all('[role=dialog][aria-modal=true]').length===1&&p.modal().querySelector('input[type=file]')},'合集封面窗口尚未就绪');
  var input=p.modal().querySelector('input[type=file]'),cfg=p.ancestor(input,function(f){return f.memoizedProps?.minScale&&f.memoizedProps?.max===1&&f.memoizedProps?.maxSize===5})?.memoizedProps;
  if(!cfg||cfg.accept!=='image/jpg,image/jpeg,image/png'||cfg.minScale[0]!==1242||cfg.minScale[1]!==699||input.multiple||input.disabled)p.fail('合集封面上传规则已变化，请核对原页面');
`);
var confirmCover2 = script3("collection", String.raw`
  p.own(ctx);var saved,previous='',since=0;
  await p.wait(function(){p.own(ctx);var d=p.modal(),input=d.querySelector('input[type=file]'),f=p.ancestor(input,function(f){return f.stateNode&&Array.isArray(f.stateNode.state?.value)&&f.memoizedProps?.max===1&&f.memoizedProps?.maxSize===5}),panel=p.ancestor(d,function(f){return f.stateNode?.pannels&&f.memoizedProps?.type==='video_set'&&f.memoizedProps?.visible===true})?.stateNode;
    if(!f||!panel)p.fail('合集封面上传组件尚未就绪');var a=f.stateNode.state.value;
    if(a.length>1||a.some(function(x){return x.status==='error'||x.warn}))p.fail('合集封面上传失败或数量不符，请检查原页面');if(a.length!==1)return false;var x=a[0];
    if(x.name!==String(ctx.cover[0]).split(/[\\/]/).pop()||!(x.size>0)||x.size>5*1024*1024)p.fail('合集封面文件不一致或超过5MiB');
    if(x.status!=='done'||!x.response||Number(x.response.error_code)!==0||!/^https:\/\//.test(x.url||''))return false;
    var chosen=panel.state.compValues?.choose;if(panel.state.tab!=='choose'||chosen?.length!==1||chosen[0].originSrc!==x.url||chosen[0].width<1242||chosen[0].height<699||!panel.state.allUploaded)return false;
    var b=p.exact('button','确认',d);if(b.disabled||b.classList.contains('cheetah-btn-loading'))return false;saved={name:x.name,size:x.size,url:x.url};return true;
  },'未能确认合集封面完整上传，请保留原页面',60000);
  p.exact('button','确认',p.modal()).click();
  var result=await p.wait(function(){p.own(ctx);if(p.all('[role=dialog][aria-modal=true]').length)return false;var a=p.cover(p.fields().cover);if(a.length!==1||!/^https:\/\//.test(a[0].src||''))return false;var key=JSON.stringify(a);if(key!==previous){previous=key;since=Date.now();return false}return Date.now()-since>=3000?a:false},'合集封面尚未完成平台裁剪和回填',60000);
  return {file:saved,cover:result};
`);
var verifyCollection = script3("collection", String.raw`
  p.own(ctx);p.notices();var v=p.fields(),s=p.snapshot();
  if(v.title!==ctx.title||v.abstract!==ctx.content||p.one('#title').value!==ctx.title||p.one('#abstract').value!==ctx.content||String(v.set_is_over)!==(ctx.completed==='completed'?'1':'0'))p.fail('合集标题、简介或完结状态不一致');
  var actual=(v.feed_content||[]).map(function(x){return {nid:String(x.nid),articleId:String(x.article_id),title:x.title}});if(JSON.stringify(actual)!==JSON.stringify(ctx.execute_baijiahaoCollection)||JSON.stringify(actual.map(function(x){return x.nid}))!==JSON.stringify(ctx.videoIds))p.fail('合集所选作品或顺序已变化');
  if(v.cover?.cover_layout!=='one'||s.cover.length!==1||!/^https:\/\//.test(s.cover[0].src)||JSON.stringify(s.cover)!==JSON.stringify(ctx.execute_baijiahaoCover?.cover))p.fail('合集封面未就绪或已变化');
  var a=v.setting?.activity_list?.filter(function(x){return x.id==='aigc_bjh_status'});if(a?.length!==1||(+a[0].is_checked===1)!==(ctx.statement==='ai'))p.fail('合集创作声明与本次要求不一致');
  p.noExtras(v);await p.form().validateFields();p.own(ctx);if(JSON.stringify(s)!==JSON.stringify(p.snapshot()))p.fail('合集检查期间内容发生变化');p.exact('button.cheetah-btn-primary','发布').setAttribute('data-dabi-baijiahao-checkpoint',JSON.stringify(s));return {ready:true};
`);

// packages/dabi/dabi-publish/baijiahao/upload-verifier.ts
var record11 = (x) => !!x && typeof x === "object" && !Array.isArray(x);
var unknown2 = () => publishError("VIDEO_UPLOAD_UNCONFIRMED", "\u672A\u80FD\u786E\u8BA4\u767E\u5BB6\u53F7\u89C6\u9891\u4E0A\u4F20\u5B8C\u6210\uFF0C\u8BF7\u4FDD\u7559\u539F\u9875\u9762\uFF0C\u4E0D\u8981\u81EA\u52A8\u91CD\u4F20");
var parse = (text5) => {
  if (text5.length > 65536) throw unknown2();
  try {
    const data = JSON.parse(text5);
    if (record11(data)) return data;
  } catch {
  }
  return Object.fromEntries(new URLSearchParams(text5));
};
async function observeVideoUpload(ctx) {
  if (!Number.isFinite(ctx.file.size) || ctx.file.size <= 0 || ctx.file.size > 12 * 1024 ** 3) throw publishError("INVALID_FILE_INPUT", "\u5F53\u524D\u767E\u5BB6\u53F7\u5DE5\u5177\u652F\u6301\u5927\u4E8E0\u4E14\u4E0D\u8D85\u8FC712GiB\u7684\u89C6\u9891\u539F\u6587\u4EF6");
  const prefixBytes = 1024 * 1024;
  const uploadMd5 = ctx.file.size <= prefixBytes ? ctx.file.md5 : ctx.file.md5ForRange?.(0, prefixBytes);
  if (typeof uploadMd5 !== "string" || !uploadMd5) throw publishError("BAIJIAHAO_UPLOAD_CLIENT_REQUIRED", "\u5F53\u524D\u5BA2\u6237\u7AEF\u6682\u4E0D\u652F\u6301\u6B64\u89C6\u9891\u7684\u4E0A\u4F20\u6838\u5BF9\uFF0C\u8BF7\u66F4\u65B0\u5BA2\u6237\u7AEF\u540E\u518D\u53D1\u8D77\u53D1\u5E03\uFF1B\u672C\u6B21\u5C1A\u672A\u4E0A\u4F20");
  const requests = /* @__PURE__ */ new Map(), allocations = /* @__PURE__ */ new Map();
  let active = false, done = false, disposed = false, order = 0, dispatch = Infinity, latest;
  let timeout, stability;
  let yes, no;
  const completed = new Promise((resolve, reject) => {
    yes = resolve;
    no = reject;
  });
  void completed.catch(() => {
  });
  const finish = (e) => {
    if (done || disposed) return;
    done = true;
    clearTimeout(timeout);
    clearTimeout(stability);
    e ? no(e) : yes();
  };
  const check2 = async () => {
    const commit = latest;
    if (!commit?.body || commit.wall < dispatch || done || disposed) return;
    const data = await commit.data, key = String(data.upload_key || ""), pre = allocations.get(key);
    if (!pre?.body || pre.order >= commit.order || pre.wall < dispatch || latest !== commit || done || disposed) return;
    const initial = await pre.data;
    if (latest !== commit || done || disposed) return;
    if (String(initial.size) !== String(ctx.file.size) || String(initial.md5).toLowerCase() !== uploadMd5.toLowerCase() || String(data.size) !== String(ctx.file.size) || !key || String(pre.body.upload_key) !== key || Number(pre.body.error_code) !== 2e4 || !(pre.status >= 200 && pre.status < 300)) return;
    if (!(commit.status >= 200 && commit.status < 300) || commit.body.error_code === void 0) return;
    if (Number(commit.body.error_code) !== 0) {
      finish(publishError("VIDEO_UPLOAD_FAILED", "\u767E\u5BB6\u53F7\u62D2\u7EDD\u4E86\u672C\u6B21\u89C6\u9891\u4E0A\u4F20\u786E\u8BA4\uFF0C\u8BF7\u67E5\u770B\u539F\u9875\u9762"));
      return;
    }
    let media = commit.body.mediaId;
    if (!media && typeof commit.body.bos_url === "string") {
      try {
        media = JSON.parse(commit.body.bos_url).mediaId;
      } catch {
        return;
      }
    }
    if (typeof media === "string" ? !media || media.length > 1024 || /\s|[\x00-\x1f\x7f]/.test(media) : !Number.isSafeInteger(media) || Number(media) <= 0) return;
    stability ??= setTimeout(() => {
      if (latest === commit && allocations.get(key) === pre && !disposed) {
        try {
          ctx.onProgress({ phase: "ready", description: "\u767E\u5BB6\u53F7\u5DF2\u63A5\u6536\u672C\u6B21\u89C6\u9891\uFF0C\u7EE7\u7EED\u6838\u5BF9\u7F16\u8F91\u9875\u5904\u7406\u72B6\u6001" });
        } catch {
        }
        ;
        finish();
      }
    }, ctx.stabilityMs);
  };
  const read = async (id, entry) => {
    try {
      const response = await ctx.network.readResponseBody(id);
      if (response.base64Encoded || response.body.length > 65536 || disposed || done || requests.get(id) !== entry) return;
      const body = JSON.parse(response.body);
      if (!record11(body)) return;
      entry.body = body;
      if (entry.kind === "pre" && entry.wall >= dispatch) {
        const data = await entry.data;
        if (String(data.size) === String(ctx.file.size) && String(data.md5).toLowerCase() === uploadMd5.toLowerCase() && entry.status >= 200 && entry.status < 300 && typeof body.error_code === "number" && body.error_code !== 2e4) {
          finish(publishError("VIDEO_UPLOAD_FAILED", "\u767E\u5BB6\u53F7\u62D2\u7EDD\u4E86\u672C\u6B21\u89C6\u9891\u4E0A\u4F20\uFF0C\u8BF7\u67E5\u770B\u539F\u9875\u9762"));
          return;
        }
      }
      if (entry.kind === "pre" && body.upload_key && Number(body.error_code) === 2e4) allocations.set(String(body.upload_key), entry);
      await check2();
    } catch {
    }
  };
  const listener = (event) => {
    if (!active || done || disposed) return;
    if (event.kind === "request") {
      requests.delete(event.requestId);
      let u;
      try {
        u = new URL(event.url);
      } catch {
        return;
      }
      if (u.origin !== "https://baijiahao.baidu.com" || event.method !== "POST" || !Number.isFinite(event.wallTime)) return;
      const kind = u.pathname === "/materialui/video/preuploadvideo" ? "pre" : u.pathname === "/materialui/video/compuploadvideo" ? "commit" : void 0;
      if (!kind) return;
      if (requests.size >= 32) {
        finish(unknown2());
        return;
      }
      const data = (event.postData ? Promise.resolve(event.postData) : ctx.network.readRequestBody(event.requestId)).then(parse);
      void data.catch(() => {
      });
      const r = { kind, order: ++order, wall: event.wallTime, data };
      requests.set(event.requestId, r);
      if (kind === "commit") {
        latest = r;
        clearTimeout(stability);
        stability = void 0;
      }
    } else {
      const r = requests.get(event.requestId);
      if (!r) return;
      if (event.kind === "response") r.status = event.status;
      if (event.kind === "finished") {
        if ((event.encodedDataLength ?? 0) > 65536) return;
        void read(event.requestId, r);
      }
      if (event.kind === "failed") requests.delete(event.requestId);
    }
  };
  const abort = () => finish(publishError("ACTION_CANCELLED", "\u52A8\u4F5C\u5DF2\u53D6\u6D88"));
  const unsubscribe = ctx.network.subscribe(listener), lost = ctx.network.onLost(() => finish(unknown2()));
  ctx.signal.addEventListener("abort", abort, { once: true });
  if (ctx.signal.aborted) abort();
  return {
    start() {
      if (active || done || disposed) return;
      active = true;
      timeout = setTimeout(() => finish(unknown2()), ctx.timeout);
    },
    confirmDispatch(time) {
      if (!Number.isSafeInteger(time) || time <= 0 || dispatch !== Infinity) {
        finish(unknown2());
        return;
      }
      ;
      dispatch = (time + 1) / 1e3;
      void check2().catch(() => finish(unknown2()));
    },
    completed,
    async dispose() {
      if (disposed) return;
      if (!done) abort();
      disposed = true;
      clearTimeout(timeout);
      clearTimeout(stability);
      unsubscribe();
      lost();
      ctx.signal.removeEventListener("abort", abort);
      requests.clear();
      allocations.clear();
    }
  };
}

// packages/dabi/dabi-publish/baijiahao/index.ts
var execute6 = (fn4, description, saveAs, timeout = 35e3) => ({ action: "execute", timeout, params: { fn: fn4, ...saveAs ? { saveAs } : {} }, description });
var images = (kind) => {
  const impl = kind === "article" ? article_exports2 : dynamic_exports;
  return [
    { ...execute6(impl.openImages, "\u6253\u5F00\u672C\u5730\u56FE\u7247\u7A97\u53E3"), when: "hasImages" },
    { action: "upload", when: "hasImages", inputSelector: selectors3.images, value: "{{images}}", description: "\u4E0A\u4F20\u672C\u6B21\u6240\u9009\u539F\u56FE\u7247\uFF1B\u4E0B\u4E00\u6B65\u9010\u56FE\u6838\u5B9E\u5E73\u53F0\u63A5\u6536\u7ED3\u679C" },
    { ...execute6(impl.waitImages, "\u9010\u56FE\u6838\u5BF9\u672C\u6B21\u4E0A\u4F20\u7ED3\u679C\u3001\u5927\u5C0F\u548C\u987A\u5E8F", "baijiahaoImages", 185e3), when: "hasImages" },
    { ...execute6(impl.insertImages, "\u786E\u8BA4\u63D2\u5165\u672C\u6B21\u5168\u90E8\u56FE\u7247\u5E76\u6838\u5BF9\u56DE\u586B", kind === "dynamic" ? "baijiahaoDynamicImages" : void 0), when: "hasImages" }
  ];
};
var cover = (kind) => {
  const impl = kind === "article" ? article_exports2 : collection_exports;
  return [
    execute6(impl.openCover, "\u6253\u5F00\u672C\u673A\u5355\u56FE\u5C01\u9762\u4E0A\u4F20"),
    { action: "upload", inputSelector: selectors3.cover, value: "{{cover}}", description: kind === "article" ? "\u9009\u62E9\u672C\u6B21\u5C01\u9762\u5E76\u7B49\u5F85\u5E73\u53F0\u88C1\u526A" : "\u4E0A\u4F20\u672C\u6B21\u5C01\u9762\u5E76\u7B49\u5F85\u5E73\u53F0\u88C1\u526A", ...kind === "collection" ? {} : { params: { verify: {
      uploadedSelector: '[role=dialog][aria-modal=true] canvas[class*="-imgCanvas"]',
      pendingSelectors: [".cheetah-upload-list-item-uploading"],
      failureSelectors: [".cheetah-message-error", ".cheetah-upload-list-item-error"],
      failureTexts: ["\u4E0A\u4F20\u5931\u8D25", "\u56FE\u7247\u8FC7\u5927", "\u5C3A\u5BF8\u8FC7\u5C0F"],
      allowedExtensions: coverExtensions,
      maxFiles: 1,
      stabilityMs: 1e3,
      timeout: 6e4,
      pollInterval: 500
    } } } },
    execute6(impl.confirmCover, "\u6838\u5BF9\u672C\u6B21\u5C01\u9762\u3001\u786E\u8BA4\u88C1\u526A\u5E76\u7B49\u5F85\u4E0A\u4F20\u56DE\u586B", "baijiahaoCover", 125e3)
  ];
};
var file = (key, label, extensions) => ({ key, type: "files", label, accept: extensions.join(",") });
var statement2 = { key: "statement", type: "text", default: "none", label: "\u9ED8\u8BA4none\uFF0C\u4E0D\u52FE\u9009\u91C7\u7528AI\u751F\u6210\u5185\u5BB9\uFF1B\u4E0D\u56E0\u56FE\u7247\u3001\u89C6\u9891\u6216\u6587\u6848\u751F\u6210\u65B9\u5F0F\u81EA\u52A8\u6539\u4E3Aai\u3002\u89C6\u9891\u53E6\u652F\u6301reprint\u3001fiction\u3001marketing\u3001opinion" };
var title2 = { key: "title", type: "text", label: "\u5B8C\u6574\u6807\u9898/\u89C6\u9891\u63CF\u8FF0\uFF0C\u4E0D\u622A\u65AD\uFF1B\u56FE\u65872\uFF5E64\u5B57\u3001\u89C6\u98911\uFF5E50\u5B57\u3001\u5408\u96C63\uFF5E15\u5B57\uFF0C\u6309\u5E73\u53F0\u534A\u5B57\u89C4\u5219\u5E76\u6838\u5BF9\u5F53\u524D\u8F93\u5165\u6846\u9650\u5236" };
var content = { key: "content", type: "textarea", label: "\u5B8C\u6574\u7EAF\u6587\u672C\uFF0C\u4FDD\u7559\u6362\u884C\uFF1B\u6587\u7AE0\u5DE5\u5177\u4E0A\u965010000\u975E\u7A7A\u767D\u5B57\u7B26\uFF0C\u52A8\u6001\u6309\u8D26\u53F7\u6743\u9650200\u62162000\u5B57\uFF0C\u5408\u96C6\u7B80\u4ECB\u6700\u591A100\u5B57\u7B26" };
var configs = {
  article: {
    type: "news",
    name: "\u53D1\u5E03\u56FE\u6587\u6587\u7AE0",
    variables: [title2, content, file("images", "\u53EF\u90090\uFF5E60\u5F20JPG/JPEG/PNG/GIF\u672C\u673A\u7EDD\u5BF9\u8DEF\u5F84\uFF1B\u666E\u901A\u56FE20MiB\u3001GIF10MiB\uFF0C\u987A\u5E8F\u4FDD\u7559", imageExtensions3), file("cover", "\u5FC5\u586B\u5355\u5F20JPG/JPEG/PNG\u5C01\u9762\uFF0C\u6700\u59275MiB\uFF1B\u7528\u6237\u63D0\u4F9B\u5C31\u7528\u539F\u6587\u4EF6\uFF0C\u672A\u63D0\u4F9B\u5148\u7528dabi-cli\u751F\u6210\u4E00\u5F204:3\u5C01\u9762\u5E76\u53D6\u5F97\u672C\u673A\u8DEF\u5F84\uFF0C\u4E0D\u9ED8\u8BA4\u4F7F\u7528\u6B63\u6587\u7B2C\u4E00\u5F20\uFF1B\u5F53\u524D\u88C1\u526A\u81F3\u5C11372\xD7279\u3001\u6700\u59275000\xD75000", coverExtensions), statement2],
    steps: [...images("article"), execute6(fillArticle3, "\u586B\u5199\u5E76\u4FDD\u5B58\u5B8C\u6574\u6807\u9898\u548C\u5206\u6BB5\u6B63\u6587"), execute6(configureArticle, "\u8BBE\u7F6E\u672C\u6B21\u58F0\u660E\u548C\u5355\u56FE\u5C01\u9762\uFF0C\u5173\u95ED\u81EA\u52A8\u521B\u4F5C"), ...cover("article"), execute6(verifyArticle, "\u6838\u5BF9\u5B8C\u6574\u6587\u7AE0\u3001\u7D20\u6750\u3001\u5C01\u9762\u3001\u8D26\u53F7\u548C\u8BBE\u7F6E")]
  },
  video: {
    type: "videoV2",
    name: "\u53D1\u5E03\u89C6\u9891",
    variables: [file("video", "\u4E00\u4E2A\u672C\u673A\u89C6\u9891\u6210\u7247\uFF0C\u5DE5\u5177\u6700\u592712GiB\uFF1B\u65B0\u751F\u6210\u89C6\u9891\u4E3B\u52A8\u52A0\u5165\u80CC\u666F\u97F3\u4E50\uFF1B\u590D\u7528\u65E7\u751F\u6210\u6210\u7247\u4E5F\u987B\u5728\u4E0A\u4F20\u524D\u6838\u5BF9MP4\u3001\u539F\u751F\u9AD8\u6E05\u3001\u5408\u89C4\u6BD4\u4F8B\u3001\u97F3\u8F68\u548C\u5B9E\u9645\u53EF\u542C\u7684\u914D\u4E50\uFF0C\u7F3A\u5931\u5148\u8865\u9F50\uFF0C\u4E0D\u80FD\u6539\u7528\u5176\u4ED6\u7C7B\u578B\u7D20\u6750\uFF1B\u7528\u6237\u539F\u6587\u4EF6\u672A\u7ECF\u6388\u6743\u4E0D\u8F6C\u7801\u3001\u88C1\u526A\u6216\u66FF\u6362", videoExtensions4), { ...title2, label: "\u4F5C\u54C1\u63CF\u8FF01\uFF5E50\u5B57\uFF1B\u7528\u6237\u672A\u63D0\u4F9B\u65F6\u5148\u6839\u636E\u89C6\u9891\u5B9E\u9645\u753B\u9762\u751F\u6210\u4E00\u6BB5\u5B8C\u6574\u63CF\u8FF0\uFF0C\u518D\u4F20\u5165title\uFF0C\u4E0D\u76F4\u63A5\u4F7F\u7528\u6587\u4EF6\u540D" }, statement2],
    steps: [{ action: "upload", inputSelector: selectors3.videoUpload, value: "{{video}}", description: "\u4E0A\u4F20\u672C\u6B21\u89C6\u9891\u539F\u6587\u4EF6\u5E76\u6838\u5BF9\u5E73\u53F0\u63A5\u6536\u7ED3\u679C", params: { verify: {
      strategy: "observed",
      verifier: "baijiahao-video-upload",
      mediaType: "video",
      allowedExtensions: videoExtensions4,
      maxFiles: 1,
      stabilityMs: 2e3,
      timeout: 12e5
    } } }, execute6(waitVideo3, "\u786E\u8BA4\u89C6\u9891\u5904\u7406\u7ED3\u679C\u5E76\u8865\u9F50\u672C\u89C6\u9891\u6A2A\u7AD6\u5C01\u9762", "baijiahaoVideo", 125e3), execute6(fillVideo, "\u586B\u5199\u4F5C\u54C1\u63CF\u8FF0\u3001\u9009\u62E9\u4E0D\u6302\u8F7D\u5E76\u8BBE\u7F6E\u672C\u6B21\u58F0\u660E"), execute6(verifyVideo3, "\u6838\u5BF9\u5F53\u524D\u89C6\u9891\u3001\u5C01\u9762\u3001\u8D26\u53F7\u548C\u53D1\u5E03\u8BBE\u7F6E")]
  },
  dynamic: {
    type: "events",
    name: "\u53D1\u5E03\u52A8\u6001",
    variables: [content, file("images", "\u53EF\u90090\uFF5E9\u5F20JPG/JPEG/PNG/GIF\uFF0C\u666E\u901A\u56FE15MiB\uFF0CGIF\u5DE5\u5177\u4E0A\u965010MiB\uFF0C\u4FDD\u7559\u987A\u5E8F", imageExtensions3), statement2],
    steps: [...images("dynamic"), execute6(fillDynamic, "\u586B\u5199\u5B8C\u6574\u52A8\u6001\u6B63\u6587\u5E76\u6838\u5BF9\u8D26\u53F7\u5B57\u6570\u9650\u5236"), execute6(configure("dynamic"), "\u4FDD\u6301AI\u58F0\u660E\u9ED8\u8BA4\u4E0D\u52FE\u9009\u5E76\u5173\u95ED\u81EA\u52A8\u751F\u6210\u64AD\u5BA2"), execute6(verifyDynamic, "\u6838\u5BF9\u6B63\u6587\u3001\u5168\u90E8\u56FE\u7247\u3001\u8D26\u53F7\u548C\u58F0\u660E")]
  },
  collection: {
    type: "set&sub_type=video_set",
    name: "\u53D1\u5E03\u89C6\u9891\u5408\u96C6",
    variables: [title2, content, { key: "videoIds", type: "text", label: "2\uFF5E300\u4E2A\u5F53\u524D\u8D26\u53F7\u53EF\u52A0\u5165\u5408\u96C6\u7684\u5DF2\u53D1\u5E03\u89C6\u9891nid\uFF0C\u51C6\u786E\u5B57\u7B26\u4E32ID\u7684JSON\u6570\u7EC4\uFF1B\u6309\u6570\u7EC4\u987A\u5E8F\u6DFB\u52A0\uFF0C\u4E0D\u6309\u6807\u9898\u731C\u6D4B", placeholder: '["\u51C6\u786E\u4F5C\u54C1nid1","\u51C6\u786E\u4F5C\u54C1nid2"]' }, file("cover", "\u5355\u5F20JPG/JPEG/PNG\u5C01\u9762\uFF0C\u6700\u59275MiB\u3001\u81F3\u5C111242\xD7699\uFF0C\u4F7F\u7528\u5E73\u53F016:9\u88C1\u526A", coverExtensions), { key: "completed", type: "select", label: "\u660E\u786E\u5408\u96C6\u5B8C\u7ED3\u72B6\u6001", options: [{ value: "ongoing", label: "\u66F4\u65B0\u4E2D" }, { value: "completed", label: "\u5DF2\u5B8C\u7ED3" }] }, statement2],
    steps: [execute6(selectVideos, "\u4ECE\u5E73\u53F0\u53EF\u6DFB\u52A0\u7684\u89C6\u9891\u4E2D\u6309\u51C6\u786EID\u53CA\u987A\u5E8F\u9009\u62E9", "baijiahaoCollection", 6e5), execute6(fillCollection, "\u586B\u5199\u5408\u96C6\u6807\u9898\u3001\u7B80\u4ECB\u548C\u5B8C\u7ED3\u72B6\u6001"), execute6(configure("collection"), "\u586B\u5199\u5408\u96C6\u58F0\u660E\uFF0C\u9ED8\u8BA4\u4E0D\u52FE\u9009AI\u751F\u6210"), ...cover("collection"), execute6(verifyCollection, "\u6838\u5BF9\u5408\u96C6\u4F5C\u54C1\u987A\u5E8F\u3001\u6587\u6848\u3001\u5C01\u9762\u53CA\u8BBE\u7F6E")]
  }
};
var baijiahaoAutomations = Object.keys(configs).map((kind) => {
  const cfg = configs[kind];
  return {
    prepareVariables: (input) => prepareVariables7(kind, input),
    validateVariables: (input) => validateFiles5(kind, input),
    responseHandlers: { "baijiahao-publish-receipt": (receipt) => kind === "dynamic" ? parseDynamicReceipt(receipt) : parsePublishReceipt7(receipt) },
    ...kind === "video" ? { uploadVerifiers: { "baijiahao-video-upload": { urlPatterns: ["https://baijiahao.baidu.com/materialui/video/preuploadvideo*", "https://baijiahao.baidu.com/materialui/video/compuploadvideo*"], create: observeVideoUpload } } } : {},
    script: {
      id: `baijiahao-${kind}`,
      platform: "baijiahao",
      name: `\u767E\u5BB6\u53F7 \xB7 ${cfg.name}`,
      taskName: `baijiahao_publish_${kind}`,
      description: (kind !== "collection" ? "\u56FE\u6587\u3001\u89C6\u9891\u3001\u52A8\u6001\u65B0\u5EFA\u9875\u6709\u6B8B\u7559\u65F6\u4E3B\u52A8\u6E05\u7406\u540E\u586B\u5199\uFF0C\u7A7A\u767D\u9875\u76F4\u63A5\u7EE7\u7EED\uFF0C\u65E0\u9700\u8986\u76D6\u53C2\u6570\u3002" : "") + (kind === "article" ? "\u7528\u6237\u63D0\u4F9B\u5C01\u9762\u5C31\u76F4\u63A5\u4F7F\u7528\uFF1B\u672A\u63D0\u4F9B\u65F6\u5148\u7528dabi-cli\u751F\u6210\u4E00\u5F204:3\u72EC\u7ACB\u5C01\u9762\u5E76\u843D\u76D8\uFF0C\u663E\u5F0F\u4F20cover\uFF0C\u4E0D\u9ED8\u8BA4\u4F7F\u7528\u6B63\u6587\u7B2C\u4E00\u5F20\uFF1B\u540C\u6B21\u91CD\u8BD5\u590D\u7528\u539F\u5C01\u9762\u3002\u9009\u56FE\u540E\u786E\u8BA4\u5355\u5F20\u88C1\u526A\uFF0C\u7B49\u5F85\u5C01\u9762\u4E0A\u4F20\u56DE\u586B\u540E\u518D\u63D0\u4EA4\u3002" : "") + (kind === "video" ? "\u4EC5\u4F7F\u7528\u672C\u6B21\u4E3B\u9898\u7684\u89C6\u9891\u7D20\u6750\uFF0C\u4E0D\u6539\u53D1\u5176\u4ED6\u7C7B\u578B\uFF1B\u65B0\u751F\u6210\u89C6\u9891\u987B\u6309\u6280\u80FD\u6838\u5BF9\u5927\u5C0F\u3001\u683C\u5F0F\u3001\u9AD8\u6E05\u753B\u9762\u548C\u6BD4\u4F8B\uFF0C\u5E76\u542B\u5B9E\u9645\u53EF\u542C\u7684\u80CC\u666F\u97F3\u4E50\uFF1B\u751F\u6210\u65F6\u4E3B\u52A8\u8981\u6C42\u5185\u5D4C\u914D\u4E50\uFF0C\u590D\u7528\u4E4B\u524D\u751F\u6210\u7684\u6210\u7247\u4E5F\u987B\u5728\u4E0A\u4F20\u524D\u68C0\u67E5\u97F3\u8F68\u4E0E\u8BD5\u542C\uFF0C\u7F3A\u5931\u914D\u4E50\u5148\u8865\u9F50\u5E76\u91CD\u65B0\u6838\u9A8C\u3002\u5E73\u53F0\u660E\u786E\u63D0\u793A\u89C6\u9891\u65E0\u58F0\u97F3\u65F6\u6309\u5177\u4F53\u63D0\u793A\u5904\u7406\uFF0C\u4E0D\u731C\u65F6\u957F\u3001\u5C3A\u5BF8\u6216\u5BA2\u6237\u7AEF\u6545\u969C\u3002\u7528\u6237\u672A\u63D0\u4F9B\u5B8C\u6574\u4F5C\u54C1\u63CF\u8FF0\u65F6\uFF0C\u5148\u6839\u636E\u89C6\u9891\u5B9E\u9645\u753B\u9762\u751F\u62101\uFF5E50\u5B57\u7684\u4E00\u6BB5\u63CF\u8FF0\u5E76\u4F20\u5165title\uFF0C\u4E0D\u76F4\u63A5\u4F7F\u7528\u6587\u4EF6\u540D\uFF1B\u9ED8\u8BA4\u9009\u62E9\u4E0D\u6302\u8F7D\u3002\u7F3A\u5931\u6A2A\u7248\u6216\u7AD6\u7248\u5C01\u9762\u65F6\u4ECE\u672C\u89C6\u9891\u539F\u751F\u5C01\u9762\u622A\u53D6\u7A97\u53E3\u786E\u8BA4\uFF0C\u5DF2\u6709\u5C01\u9762\u4FDD\u7559\uFF0C\u4E0D\u4F7F\u7528AI\u5C01\u9762\u6216\u53E6\u4F20\u7D20\u6750\u3002" : "") + "\u5148\u8BFB\u53D6\u5F53\u524Ddabi-publish\u6280\u80FD\u53CAreferences/baijiahao.md\u3002\u9075\u5B88\u767E\u5BB6\u53F7\u73B0\u884C\u793E\u533A\u89C4\u8303\u548C\u5F53\u524D\u8D26\u53F7\u9875\u9762\u9650\u5236\uFF0C\u7D20\u6750\u987B\u6709\u4F7F\u7528\u6743\uFF0C\u6807\u9898\u4E0E\u6B63\u6587\u548C\u753B\u9762\u4E00\u81F4\uFF0C\u4E0D\u865A\u6784\u4E8B\u5B9E\u3001\u4E0D\u76D7\u7528\u5185\u5BB9\u3001\u4E0D\u91CD\u590D\u704C\u6C34\u3002\u521B\u4F5C\u58F0\u660E\u9ED8\u8BA4none\uFF0C\u4E0D\u52FE\u9009\u91C7\u7528AI\u751F\u6210\u5185\u5BB9\uFF0C\u4E0D\u56E0\u56FE\u7247\u3001\u89C6\u9891\u6216\u6587\u6848\u751F\u6210\u65B9\u5F0F\u81EA\u884C\u5207\u6362ai\uFF0C\u4E5F\u4E0D\u6CBF\u7528\u65E7\u5BF9\u8BDD\u7684ai\u53C2\u6570\u3002\u7528\u6237\u6307\u5B9A\u7D20\u6750\u4FDD\u6301\u539F\u6587\u4EF6\u548C\u987A\u5E8F\uFF0C\u5E73\u53F0\u62D2\u7EDD\u65F6\u505C\u6B62\uFF0C\u4E0D\u81EA\u52A8\u4FEE\u6539\u6216\u91CD\u4F20\u3002\u5408\u96C6\u4EC5\u9009\u62E9\u5F53\u524D\u8D26\u53F7\u5DF2\u53D1\u5E03\u4E14\u53EF\u6DFB\u52A0\u7684\u89C6\u9891\u3002\u7B49\u5F85\u4E0A\u4F20\u3001\u5904\u7406\u3001\u6587\u6848\u53CA\u8BBE\u7F6E\u6838\u5BF9\u5B8C\u6210\u540E\u5355\u6B21\u63D0\u4EA4\uFF1B\u53EA\u62A5\u544A\u5E73\u53F0\u53D7\u7406\uFF0C\u4E0D\u7B49\u540C\u5BA1\u6838\u901A\u8FC7\u6216\u516C\u5F00\u53EF\u89C1\u3002\u5931\u8D25\u6216\u7ED3\u679C\u672A\u77E5\u4FDD\u7559\u539F\u9875\u9762\uFF0C\u4E0D\u81EA\u52A8\u91CD\u8BD5\u3002\u63D0\u4EA4\u540E\u51FA\u73B0\u5B89\u5168\u9A8C\u8BC1\u65F6\uFF0C\u539F\u4EFB\u52A1\u4FDD\u6301running\u5E76\u8FD4\u56DEuserActionRequired\uFF0C\u8BF7\u7528\u6237\u5728\u539F\u9875\u624B\u52A8\u5B8C\u6210\uFF0C\u6700\u591A\u7B49\u5F855\u5206\u949F\u4E14\u53D7\u4EFB\u52A1\u603B\u9884\u7B97\u7EA6\u675F\uFF1B\u7528\u6237\u56DE\u590D\u540E\u53EA\u67E5\u8BE2\u540C\u4E00runId\u7684automation_status\uFF0C\u4E0D\u91CD\u5EFA\u4EFB\u52A1\u6216\u5FAA\u73AF\u67E5\u8BE2\u3002\u4EC5\u6536\u5230\u5E73\u53F0\u540E\u7EED\u53D7\u7406\u56DE\u6267\u624D\u7B97\u53D7\u7406\uFF1B\u8D85\u65F6\u3001\u53D6\u6D88\u6216\u7EC8\u6001\u4E0D\u6062\u590D\u3001\u4E0D\u81EA\u52A8\u91CD\u65B0\u63D0\u4EA4\u3002",
      merchantTargetPolicy: "none",
      dedupeWindowMs: 3e5,
      startUrl: `https://baijiahao.baidu.com/builder/rc/edit?type=${cfg.type}&is_from_cms=1`,
      humanize: { typingSpeed: "normal", mouseSpeed: "normal", mistakeRate: 0, extraPauseRate: 0 },
      variables: cfg.variables,
      steps: [
        { action: "assertPageState", timeout: 12e4, description: "\u7B49\u5F85\u767E\u5BB6\u53F7\u767B\u5F55\u53CA\u672C\u6B21\u7F16\u8F91\u9875", params: { failWhen: [], passWhen: [{ type: "visible", selector: selectors3[kind] }], errorCode: "BAIJIAHAO_EDITOR_UNAVAILABLE", errorMessage: "\u767E\u5BB6\u53F7\u7F16\u8F91\u9875\u672A\u5C31\u7EEA\uFF0C\u8BF7\u5728\u539F\u9875\u9762\u68C0\u67E5\u767B\u5F55\u3001\u8D26\u53F7\u6743\u9650\u6216\u5B89\u5168\u9A8C\u8BC1" } },
        execute6(begin2(kind), kind !== "collection" ? "\u56FA\u5B9A\u672C\u6B21\u8D26\u53F7\uFF0C\u4E3B\u52A8\u6E05\u7406\u6B8B\u7559\u7F16\u8F91\u540E\u7EE7\u7EED" : "\u56FA\u5B9A\u672C\u6B21\u8D26\u53F7\u5E76\u6838\u5BF9\u7A7A\u767D\u7F16\u8F91\u9875", "baijiahaoPage"),
        ...cfg.steps,
        execute6(verifyBeforeSubmit(kind), "\u63D0\u4EA4\u524D\u518D\u6B21\u6838\u5BF9\u8D26\u53F7\u3001\u5B8C\u6574\u5185\u5BB9\u548C\u53D1\u5E03\u8BBE\u7F6E"),
        { action: "activateAndWaitForResponse", target: { selector: selectors3.submit, text: "\u53D1\u5E03" }, timeout: 12e4, description: "\u63D0\u4EA4\u4E00\u6B21\u5E76\u786E\u8BA4\u767E\u5BB6\u53F7\u662F\u5426\u53D7\u7406", params: {
          verification: { selectors: [], texts: ["\u767E\u5EA6\u5B89\u5168\u9A8C\u8BC1", "\u8BF7\u5B8C\u6210\u4E0B\u65B9\u9A8C\u8BC1\u540E\u7EE7\u7EED\u64CD\u4F5C"], timeout: 3e5, message: "\u767E\u5BB6\u53F7\u8981\u6C42\u5B89\u5168\u9A8C\u8BC1\uFF0C\u8BF7\u5728\u5F53\u524D\u53D1\u5E03\u9875\u9762\u624B\u52A8\u5B8C\u6210\uFF0C\u5E76\u6309\u5E73\u53F0\u63D0\u793A\u7EE7\u7EED\u3002\u539F\u4EFB\u52A1\u4F1A\u7B49\u5F85\u540E\u7EED\u53D1\u5E03\u7ED3\u679C\uFF0C\u8BF7\u52FF\u91CD\u65B0\u8FD0\u884C\u53D1\u5E03\u4EFB\u52A1\u6216\u91CD\u590D\u70B9\u51FB\u53D1\u5E03\u3002" },
          activation: "mouseClickWithFallback",
          urlPattern: kind === "dynamic" ? "https://baijiahao.baidu.com/pcui/pcpublisher/publishdynamic*" : `https://baijiahao.baidu.com/pcui/article/publish?type=${kind === "article" ? "news" : kind === "collection" ? "video_set" : "*video"}*`,
          successPath: "errno",
          successEquals: 0,
          requiredPaths: kind === "dynamic" ? [] : ["ret.nid"],
          saveAs: "publishReceipt",
          responseHandler: "baijiahao-publish-receipt"
        } }
      ]
    }
  };
});

// packages/dabi/dabi-publish/guanghe/video-page.ts
var page = createPage("video");
var selectors4 = {
  upload: '.creator-add-video-v2 input[type="file"]',
  uploaded: ".creator-add-video-v2 .upload-show-v2",
  pending: ".creator-add-video-v2 .upload-progress-v2",
  failed: ".creator-add-video-v2 .upload-error-v2",
  cover: '[class*="publish-content__cover-v2--successStatus--"]',
  coverFailed: '[class*="publish-content__cover-v2--errorStatus--"]',
  coverEdit: '[data-autolog-container="coverOperate_edit"] > div',
  coverDialog: '[role="dialog"][class*="publish-content__cover-v2--panelWrap--"]',
  frameSlider: '[data-autolog-container="cover_customListBox"] [class*="coverSnapshotSlider--"]'
};
var checkUploadReady = `function(ctx){
  var p=(${page.runtime})();p.own(ctx);var a=p.component.config?.$attr,q=p.config.publishParams;
  if(!a||String(q.max_file_size||a.maxFileSize).toLowerCase()!=='1.5gb'||Number(q.min_import_duration||5)!==5||Number(q.max_import_duration||1800)!==1800||a.resolutionRatio!=='720x720'||Number(q.min_video_definition||720)!==720||q.video_ratios||Number(a.minRadio)!==0.45||Number(a.maxRadio)!==2.23)p.fail('\u5149\u5408\u89C6\u9891\u89C4\u683C\u5DF2\u53D8\u5316\uFF0C\u8BF7\u5148\u6838\u5BF9\u9875\u9762');
  var inputs=document.querySelectorAll('${selectors4.upload}');
  if(inputs.length!==1||inputs[0].disabled||inputs[0].multiple||!inputs[0].accept.split(',').includes('.mp4'))p.fail('\u5149\u5408\u89C6\u9891\u4E0A\u4F20\u5165\u53E3\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  return {ready:true};
}`;
var readVideo = `function(ctx){
  var p=(${page.runtime})();p.own(ctx);var s=p.snapshot(),v=s.video,m=v.videoInfo,f=v.file;
  if(s.pictures.length)p.fail('\u672C\u6B21\u53EA\u53D1\u5E03\u4E00\u4E2A\u5546\u54C1\u89C6\u9891\uFF0C\u8BF7\u79FB\u9664\u5176\u4ED6\u56FE\u7247\u7D20\u6750');
  if(s.videoStatus==='error'||p.all('${selectors4.failed}').length)p.fail('\u5546\u54C1\u89C6\u9891\u4E0A\u4F20\u6216\u5904\u7406\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  if(p.all('${selectors4.coverFailed}').length)p.fail('\u5546\u54C1\u89C6\u9891\u5C01\u9762\u751F\u6210\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  if(s.videoStatus!=='success'||!s.fileId||String(v.fileId||'')!==s.fileId||!m||!f||!p.all('${selectors4.uploaded}').length)return null;
  var name=String(ctx.video[0]).split(/[\\\\/]/).pop(),size=Number(f.size),width=Number(v.width),height=Number(v.height),duration=Number(v.duration);
  if(f.name!==name)p.fail('\u4E0A\u4F20\u7684\u89C6\u9891\u4E0E\u672C\u6B21\u6307\u5B9A\u6587\u4EF6\u4E0D\u4E00\u81F4\uFF0C\u5DF2\u505C\u6B62\u53D1\u5E03\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  if(!Number.isFinite(size)||size<=0)p.fail('\u65E0\u6CD5\u786E\u8BA4\u89C6\u9891\u6587\u4EF6\u5927\u5C0F\uFF0C\u5DF2\u505C\u6B62\u53D1\u5E03\uFF0C\u8BF7\u68C0\u67E5\u539F\u6587\u4EF6');
  if(size>1.5*1024*1024*1024)p.fail('\u89C6\u9891\u6587\u4EF6\u8D85\u8FC71.5GB\uFF0C\u5DF2\u505C\u6B62\u53D1\u5E03\uFF0C\u8BF7\u63D0\u4F9B\u7B26\u5408\u8981\u6C42\u7684\u89C6\u9891');
  if(!Number.isFinite(width)||!Number.isFinite(height)||!Number.isFinite(duration))p.fail('\u65E0\u6CD5\u786E\u8BA4\u89C6\u9891\u5C3A\u5BF8\u6216\u65F6\u957F\uFF0C\u5DF2\u505C\u6B62\u53D1\u5E03\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  if(duration<5||duration>1800)p.fail('\u89C6\u9891\u65F6\u957F\u4E3A'+duration+'\u79D2\uFF0C\u987B\u4E3A5\uFF5E1800\u79D2\uFF0C\u5DF2\u505C\u6B62\u53D1\u5E03');
  if(width<720||height<720)p.fail('\u89C6\u9891\u5C3A\u5BF8\u4E3A'+width+'\xD7'+height+'\u50CF\u7D20\uFF0C\u5BBD\u548C\u9AD8\u5747\u987B\u81F3\u5C11720\u50CF\u7D20\uFF0C\u5DF2\u505C\u6B62\u53D1\u5E03');
  if(width/height<0.45||width/height>2.23)p.fail('\u89C6\u9891\u5BBD\u9AD8\u6BD4\u987B\u4E3A0.45\uFF5E2.23\uFF0C\u5F53\u524D\u5C3A\u5BF8\u4E3A'+width+'\xD7'+height+'\u50CF\u7D20\uFF0C\u5DF2\u505C\u6B62\u53D1\u5E03');
  if(Number(m.sourceWidth)!==width||Number(m.sourceHeight)!==height||Number(m.duration)!==duration)p.fail('\u672C\u6B21\u89C6\u9891\u7684\u5C3A\u5BF8\u6216\u65F6\u957F\u4FE1\u606F\u524D\u540E\u4E0D\u4E00\u81F4\uFF0C\u5DF2\u505C\u6B62\u53D1\u5E03\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  var c=s.cover;
  if(!c.url||!p.all('${selectors4.cover}').length)return null;
  var url;try{url=new URL(c.url,location.href)}catch(e){p.fail('\u5546\u54C1\u89C6\u9891\u5C01\u9762\u5C1A\u672A\u6B63\u786E\u56DE\u586B')}
  if(!['http:','https:'].includes(url.protocol)||!Number.isFinite(Number(c.width))||!Number.isFinite(Number(c.height))||Number(c.width)<=0||Number(c.height)<=0)p.fail('\u5546\u54C1\u89C6\u9891\u5C01\u9762\u5C1A\u672A\u6B63\u786E\u56DE\u586B');
  return {fileId:s.fileId,name:name,size:size,width:width,height:height,duration:duration,cover:{url:url.href,width:Number(c.width),height:Number(c.height),origin:String(c.origin||'')}};
}`;
var waitForVideoReady = `async function(ctx){
  var p=(${page.runtime})();p.own(ctx);var last='',since=0;
  return await p.wait(function(){var v=(${readVideo})(ctx);if(!v){last='';since=0;return false}var signature=JSON.stringify(v);if(signature!==last){last=signature;since=Date.now();return false}return Date.now()-since>=3000?v:false},'\u5546\u54C1\u89C6\u9891\u4FE1\u606F\u6216\u5C01\u9762\u5C1A\u672A\u5B8C\u6210\u5904\u7406\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762',120000);
}`;
var sameVideo = `function(a,b){return !!a&&!!b&&['fileId','name','size','width','height','duration'].every(function(k){return a[k]===b[k]})}`;
var sameCover = `function(a,b){return !!a&&!!b&&['url','width','height','origin'].every(function(k){return a[k]===b[k]})}`;
var selectFirstFrame = `async function(ctx){
  var p=(${page.runtime})();p.own(ctx);var original=ctx.execute_guangheVideo,deadline=Date.now()+120000;
  function wait(test,message,timeout){return p.wait(test,message,Math.max(1,Math.min(timeout||20000,deadline-Date.now())))}
  function owned(){var q=(${page.runtime})();q.own(ctx);if(!(${sameVideo})((${readVideo})(ctx),original))q.fail('\u5546\u54C1\u89C6\u9891\u4FE1\u606F\u4E0E\u672C\u6B21\u4E0A\u4F20\u4E0D\u4E00\u81F4\uFF0C\u5DF2\u505C\u6B62\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');return q}
  function failed(){var q=owned();if(q.all('.next-message-error').length)q.fail('\u89C6\u9891\u9996\u5E27\u5C01\u9762\u8BBE\u7F6E\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762')}
  function button(root,text){var list=p.all('button',root).filter(function(e){return e.textContent.replace(/\\s+/g,'')===text});if(list.length>1)p.fail('\u89C6\u9891\u5C01\u9762\u786E\u8BA4\u63A7\u4EF6\u4E0D\u552F\u4E00\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');return list[0]&&!list[0].disabled&&list[0].getAttribute('aria-disabled')!=='true'?list[0]:null}
  owned().one('${selectors4.coverEdit}').click();
  var root=await wait(function(){failed();return p.all('${selectors4.coverDialog}')[0]},'\u89C6\u9891\u5C01\u9762\u7F16\u8F91\u5668\u5C1A\u672A\u6253\u5F00');
  var slider=await wait(function(){failed();var el=p.all('${selectors4.frameSlider}',root)[0];return p.fiber(el,function(v){return v.min===0&&v.max===1&&Number(v.step)===0.001&&typeof v.onChange==='function'&&typeof v.onProcess==='function'})},'\u89C6\u9891\u622A\u5E27\u63A7\u4EF6\u5C1A\u672A\u5C31\u7EEA');
  slider.onProcess(0);slider.onChange(0);
  var since=Date.now();
  await wait(function(){failed();var q=(${page.runtime})(),el=q.all('${selectors4.frameSlider}',root)[0],props=q.fiber(el,function(v){return v.min===0&&v.max===1&&typeof v.onProcess==='function'});return Date.now()-since>=1000&&props&&Number(props.value)===0&&!q.all('.next-loading-tip',root).length&&!!button(root,'\u4E0B\u4E00\u6B65')},'\u89C6\u9891\u7B2C\u4E00\u5E27\u5C1A\u672A\u5B8C\u6210\u622A\u53D6',30000);
  var ratio=p.all('div',root).filter(function(e){return e.textContent.trim()==='\u539F\u59CB'&&e.className.includes('defaultItem--')});
  if(ratio.length!==1)p.fail('\u89C6\u9891\u5C01\u9762\u539F\u59CB\u6BD4\u4F8B\u63A7\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');ratio[0].click();
  owned();button(root,'\u4E0B\u4E00\u6B65').click();
  var confirm=await wait(function(){failed();return !p.all('.next-loading-tip',root).length&&button(root,'\u786E\u5B9A')},'\u89C6\u9891\u9996\u5E27\u5C01\u9762\u5C1A\u672A\u51C6\u5907\u597D\u786E\u8BA4',30000);
  owned();confirm.click();
  var last='',stable=0;
  var ready=await wait(function(){failed();if(p.visible(root))return false;var v=(${readVideo})(ctx);if(!v||v.cover.origin!=='frame'||v.cover.width!==v.width||v.cover.height!==v.height)return false;var key=JSON.stringify(v);if(key!==last){last=key;stable=Date.now();return false}return Date.now()-stable>=3000?v:false},'\u89C6\u9891\u7B2C\u4E00\u5E27\u5C01\u9762\u5C1A\u672A\u6B63\u786E\u56DE\u586B\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762',60000);
  return {fileId:ready.fileId,time:0,cover:ready.cover};
}`;
var waitForFinalVideo = `async function(ctx){
  var actual=await (${waitForVideoReady})(ctx);
  if(!(${sameVideo})(actual,ctx.execute_guangheVideo))throw new Error('\u5546\u54C1\u89C6\u9891\u4FE1\u606F\u4E0E\u672C\u6B21\u4E0A\u4F20\u4E0D\u4E00\u81F4\uFF0C\u5DF2\u505C\u6B62\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  var first=ctx.execute_guangheFirstFrame;
  if(!first||first.fileId!==actual.fileId||first.time!==0||actual.cover.origin!=='frame'||!(${sameCover})(actual.cover,first.cover))throw new Error('\u89C6\u9891\u7B2C\u4E00\u5E27\u5C01\u9762\u4E0E\u672C\u6B21\u9009\u62E9\u4E0D\u4E00\u81F4\uFF0C\u5DF2\u505C\u6B62\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  return actual;
}`;
var verifyVideoForm = `function(ctx){
  (${page.verifyForm})(ctx);
  var p=(${page.runtime})();p.own(ctx);var actual=(${readVideo})(ctx),expected=ctx.execute_guangheFinalVideo;
  var first=ctx.execute_guangheFirstFrame;
  if(!(${sameVideo})(actual,ctx.execute_guangheVideo)||!(${sameVideo})(actual,expected)||!(${sameCover})(actual?.cover,expected?.cover))p.fail('\u5546\u54C1\u89C6\u9891\u6216\u5C01\u9762\u4E0E\u672C\u6B21\u786E\u8BA4\u5185\u5BB9\u4E0D\u4E00\u81F4\uFF0C\u5DF2\u505C\u6B62\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  if(!first||first.fileId!==actual.fileId||first.time!==0||actual.cover.origin!=='frame'||!(${sameCover})(actual.cover,first.cover))p.fail('\u89C6\u9891\u7B2C\u4E00\u5E27\u5C01\u9762\u4E0E\u672C\u6B21\u9009\u62E9\u4E0D\u4E00\u81F4\uFF0C\u5DF2\u505C\u6B62\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  return {verified:true};
}`;

// packages/dabi/dabi-publish/guanghe/video.ts
var execute7 = (fn4, description, saveAs) => ({
  action: "execute",
  params: { fn: fn4, ...saveAs ? { saveAs } : {} },
  description
});
var guangheVideoAutomation = {
  prepareVariables: prepareVideoVariables,
  validateVariables: validateVideo,
  responseHandlers: { "guanghe-publish-receipt": parsePublishReceipt6 },
  script: {
    id: "guanghe-video",
    platform: "guanghe",
    name: "\u6DD8\u5B9D\u5149\u5408 \xB7 \u53D1\u5E03\u5546\u54C1\u89C6\u9891",
    taskName: "guanghe_publish_video",
    description: "\u53D1\u5E03\u6DD8\u5B9D\u5149\u5408\u5355\u4E2A\u5546\u54C1\u89C6\u9891\u3002\u8C03\u7528\u524D\u8BFB\u53D6 dabi-publish \u6280\u80FD\u7684 references/guanghe.md\uFF0C\u6309\u5176\u4E2D\u7684\u7D20\u6750\u51C6\u5907\u3001\u5185\u5BB9\u6838\u5BF9\u548C\u53C2\u6570\u89C4\u5219\u6267\u884C\uFF1B\u4E00\u6B21\u5B8C\u6210\u4E0A\u4F20\u3001\u586B\u5199\u3001\u63D0\u4EA4\u53CA\u53D7\u7406\u786E\u8BA4\u3002",
    merchantTargetPolicy: "none",
    dedupeWindowMs: 3e5,
    startUrl: page.startUrl,
    humanize: { typingSpeed: "normal", mouseSpeed: "normal", mistakeRate: 0, extraPauseRate: 0 },
    variables: [
      { key: "video", type: "files", label: "\u5355\u4E2A\u672C\u673AMP4\u7EDD\u5BF9\u8DEF\u5F84\u7684JSON\u6570\u7EC4", accept: ".mp4", placeholder: '["\u672C\u673A\u771F\u5B9E\u89C6\u9891\u7EDD\u5BF9\u8DEF\u5F84"]' },
      { key: "title", type: "text", label: "\u6807\u9898\uFF081\uFF5E30\u4E2AUTF-16\u5B57\u7B26\uFF0C\u5355\u884C\uFF09" },
      { key: "content", type: "textarea", label: "\u5546\u54C1\u63CF\u8FF0\uFF081\uFF5E1000\u4E2AUTF-16\u5B57\u7B26\uFF0C\u542B\u6807\u7B7E\u9884\u7B97\uFF09" },
      { key: "category", type: "text", label: "\u5546\u54C1\u54C1\u7C7B\uFF08\u7528\u4E8E\u5185\u5BB9\u6807\u7B7E\uFF09" },
      { key: "activityMode", type: "select", label: "\u8BDD\u9898\u6D3B\u52A8", default: "none", options: [{ value: "none", label: "\u4E0D\u53C2\u4E0E\u8BDD\u9898\u6D3B\u52A8" }] },
      { key: "musicMode", type: "select", label: "\u97F3\u4E50\u9009\u62E9\u65B9\u5F0F", default: "recommended", options: [{ value: "recommended", label: "\u7B2C\u4E00\u9996\u63A8\u8350\u97F3\u4E50" }, { value: "specified", label: "\u6307\u5B9A\u4E00\u9996\u6B4C\u66F2" }, { value: "none", label: "\u4E0D\u6DFB\u52A0\u97F3\u4E50" }] },
      { key: "music", type: "text", label: "\u6307\u5B9A\u6B4C\u66F2\u5B8C\u6574\u540D\u79F0\uFF08\u4EC5specified\uFF09" },
      { key: "tagMode", type: "text", label: "\u5185\u5BB9\u6807\u7B7E\u9009\u62E9\u65B9\u5F0F\uFF1Aauto / specified / none" },
      ...["brands", "tags", "mentions"].map((key) => ({ key, type: "text", label: `${key === "brands" ? "\u54C1\u724C\u6807\u7B7E" : key === "tags" ? "\u6307\u5B9A\u5185\u5BB9\u6807\u7B7E\uFF08\u6700\u591A4\u4E2A\uFF0C\u4E0D\u5E26#\uFF09" : "@\u597D\u53CB"}\u5B8C\u6574\u540D\u79F0JSON\u6570\u7EC4` })),
      { key: "statement", type: "text", label: "\u521B\u4F5C\u8005\u58F0\u660E", default: "none" },
      { key: "sourceUrl", type: "text", label: "\u8F6C\u8F7D\u6765\u6E90\u94FE\u63A5\uFF08\u4EC5reprint\uFF09" }
    ],
    steps: [
      { action: "assertPageState", timeout: 3e4, description: "\u7B49\u5F85\u5149\u5408\u521B\u4F5C\u8005\u767B\u5F55\u53CA\u89C6\u9891\u7F16\u8F91\u9875", params: {
        passWhen: [{ type: "exist", selector: ".creator-add-video-v2" }],
        failWhen: [
          { type: "visible", selector: "#login, .login-container", errorCode: "AUTH_REQUIRED", errorMessage: "\u8BF7\u5148\u767B\u5F55\u5F53\u524D\u5149\u5408\u521B\u4F5C\u8005\u8D26\u53F7" },
          { type: "visible", selector: "#nc_1_wrapper, #baxia-dialog-content", errorCode: "RISK_CAPTCHA", errorMessage: "\u8BF7\u5728\u539F\u9875\u9762\u5B8C\u6210\u4EBA\u5DE5\u9A8C\u8BC1" }
        ],
        errorCode: "GUANGHE_EDITOR_UNAVAILABLE",
        errorMessage: "\u5149\u5408\u89C6\u9891\u7F16\u8F91\u9875\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u68C0\u67E5\u767B\u5F55\u548C\u539F\u9875\u9762"
      } },
      execute7(page.beginPublish, "\u56FA\u5B9A\u5F53\u524D\u521B\u4F5C\u8005\u8D26\u53F7\u5E76\u6838\u5BF9\u7A7A\u767D\u89C6\u9891\u7F16\u8F91\u9875", "guanghePage"),
      execute7(page.selectStatement, "\u9884\u5148\u9009\u4E2D\u672C\u6B21\u521B\u4F5C\u8005\u58F0\u660E"),
      execute7(checkUploadReady, "\u6838\u5BF9\u5546\u54C1\u89C6\u9891\u4E0A\u4F20\u5165\u53E3\u548C\u5E73\u53F0\u89C4\u683C"),
      { action: "upload", inputSelector: selectors4.upload, value: "{{video}}", description: "\u4E0A\u4F20\u672C\u6B21\u6307\u5B9A\u89C6\u9891\u539F\u6587\u4EF6\u5E76\u7B49\u5F85\u5E73\u53F0\u5904\u7406\u5B8C\u6210", params: { verify: {
        mediaType: "video",
        uploadedSelector: selectors4.uploaded,
        pendingSelectors: [selectors4.pending],
        failureSelectors: [selectors4.failed, ".next-message-error", '[role="alert"]'],
        failureTexts: ["\u4E0A\u4F20\u5931\u8D25", "\u4E0A\u4F20\u89C6\u9891\u5931\u8D25", "\u89C6\u9891\u5904\u7406\u5931\u8D25", "\u8BF7\u91CD\u65B0\u4E0A\u4F20", "\u89C6\u9891\u6821\u9A8C\u9519\u8BEF", "\u89C6\u9891\u7684\u65F6\u957F\u63A7\u5236\u5728", "\u4E0D\u7B26\u5408\u8981\u6C42", "\u89C6\u9891\u6BD4\u4F8B\u53EA\u652F\u6301", "\u6587\u4EF6\u5927\u5C0F\u8D85\u8FC7"],
        allowedExtensions: [".mp4"],
        maxFiles: 1,
        stabilityMs: 3e3,
        timeout: 6e5,
        pollInterval: 500
      } } },
      { ...execute7(waitForVideoReady, "\u6838\u5BF9\u672C\u6B21\u89C6\u9891\u7684\u670D\u52A1\u5668\u4FE1\u606F\u5E76\u7B49\u5F85\u81EA\u52A8\u5C01\u9762", "guangheVideo"), timeout: 125e3 },
      { ...execute7(page.selectRecommendedMusic, "\u53EA\u9009\u62E9\u7B2C\u4E00\u9996\u63A8\u8350\u97F3\u4E50\u5E76\u6838\u5BF9\u56DE\u586B", "guangheMusic"), when: "guangheRecommendedMusic" },
      { ...execute7(page.selectMusic, "\u9009\u62E9\u5E76\u6838\u5BF9\u6307\u5B9A\u7684\u4E00\u9996\u97F3\u4E50", "guangheMusic"), when: "music" },
      { ...execute7(selectFirstFrame, "\u9009\u62E9\u89C6\u9891\u7B2C\u4E00\u5E27\u4F5C\u4E3A\u5C01\u9762\u5E76\u6838\u5BF9\u56DE\u586B", "guangheFirstFrame"), timeout: 125e3 },
      execute7(page.fillTitle, "\u6574\u6BB5\u586B\u5199\u5546\u54C1\u89C6\u9891\u6807\u9898\u5E76\u786E\u8BA4\u4FDD\u5B58\uFF0C\u4FDD\u7559\u4E2D\u95F4\u7A7A\u683C"),
      execute7(page.fillBody, "\u586B\u5199\u5B8C\u6574\u5206\u6BB5\u5546\u54C1\u63CF\u8FF0"),
      { ...execute7(page.selectInline, "\u6309\u54C1\u7C7B\u9009\u62E9\u5E73\u53F0\u5185\u5BB9\u6807\u7B7E\uFF0C\u5E76\u586B\u5199\u6307\u5B9A\u54C1\u724C\u53CA\u597D\u53CB", "guangheInline"), when: "guangheHasInline" },
      execute7(page.selectStatement, "\u586B\u5199\u521B\u4F5C\u8005\u58F0\u660E\u53CA\u8F6C\u8F7D\u6765\u6E90"),
      execute7(page.commitBody, "\u4FDD\u5B58\u5B8C\u6574\u5546\u54C1\u63CF\u8FF0\u548C\u6807\u7B7E\u5E76\u6838\u5BF9\u5B9E\u9645\u53D1\u5E03\u5185\u5BB9"),
      { ...execute7(waitForFinalVideo, "\u7B49\u5F85\u672C\u6B21\u89C6\u9891\u7684\u9996\u5E27\u5C01\u9762\u7A33\u5B9A", "guangheFinalVideo"), timeout: 125e3 },
      execute7(verifyVideoForm, "\u6838\u5BF9\u8D26\u53F7\u3001\u5546\u54C1\u89C6\u9891\u3001\u9996\u5E27\u5C01\u9762\u3001\u6587\u6848\u53CA\u7ACB\u5373\u53D1\u5E03\u8BBE\u7F6E"),
      {
        action: "activateAndWaitForResponse",
        target: { selector: page.selectors.submit, text: "\u7ACB\u5373\u53D1\u5E03" },
        timeout: 12e4,
        description: "\u63D0\u4EA4\u4E00\u6B21\u5E76\u6838\u5B9E\u5149\u5408\u5E73\u53F0\u53D7\u7406\u7ED3\u679C",
        params: {
          activation: "mouseClickWithFallback",
          urlPattern: "https://h5api.m.taobao.com/h5/mtop.taobao.media.guang.pcpublish.publish/1.0/*",
          successPath: "ret.0",
          successEquals: "SUCCESS::\u8C03\u7528\u6210\u529F",
          requiredPaths: ["data.result"],
          saveAs: "publishReceipt",
          responseHandler: "guanghe-publish-receipt"
        }
      }
    ]
  }
};

// packages/dabi/dabi-publish/hupu/input.ts
var statements4 = { none: "\u5185\u5BB9\u65E0\u9700\u6807\u6CE8", fiction: "\u542B\u865A\u6784\u6F14\u7ECE\u5185\u5BB9", marketing: "\u5185\u5BB9\u542B\u8425\u9500\u4FE1\u606F", opinion: "\u4E2A\u4EBA\u89C2\u70B9\uFF0C\u4EC5\u4F9B\u53C2\u8003", reprint: "\u5185\u5BB9\u4E3A\u8F6C\u8F7D" };
var statementValues2 = { none: 0, fiction: 2, marketing: 3, opinion: 4, reprint: 5 };
var imageExtensions4 = [".jpg", ".jpeg", ".png", ".webp", ".gif"];
var fail3 = (message) => {
  throw publishError("HUPU_INVALID_INPUT", message);
};
function prepareVariables8(kind, input) {
  const allowed = ["title", "content", "zone", "creationType", "statement", ...kind === "video" ? ["video"] : ["images", "postMode"]];
  if (Object.keys(input).some((key) => !allowed.includes(key))) fail3("\u5B58\u5728\u672A\u652F\u6301\u7684\u864E\u6251\u53D1\u5E03\u53C2\u6570\uFF0C\u8BF7\u6309\u5F53\u524D\u80FD\u529B\u6E05\u5355\u586B\u5199");
  const title4 = typeof input.title === "string" ? input.title.trim() : "";
  if (title4.length < 4 || title4.length > 40 || /[\r\n]/.test(title4)) fail3("\u864E\u6251\u6807\u9898\u987B\u4E3A4\uFF5E40\u4E2A\u5B57\u7B26\u7684\u5355\u884C\u6587\u5B57\uFF0C\u5DE5\u5177\u4E0D\u4F1A\u622A\u65AD");
  const videoTitleUnits = title4.split("").reduce((n, c) => n + (/[\x01-\x7e\uff60-\uff9f]/.test(c) ? 1 : 2), 0);
  if (kind === "video" && Math.ceil(videoTitleUnits / 2) > 37) fail3("\u864E\u6251\u89C6\u9891\u6807\u9898\u4FDD\u5B58\u4E0A\u9650\u4E3A37\u4E2A\u5168\u89D2\u8BA1\u6570\u5355\u4F4D\uFF08\u534A\u89D2\u6309\u534A\u4E2A\u8BA1\uFF09\uFF0C\u8BF7\u7F29\u77ED\u540E\u518D\u53D1\u5E03\uFF0C\u5DE5\u5177\u4E0D\u4F1A\u622A\u65AD");
  const content2 = input.content ?? "";
  if (typeof content2 !== "string" || kind === "post" && !content2.trim()) fail3("\u8BF7\u63D0\u4F9B\u864E\u6251\u5E16\u5B50\u6B63\u6587");
  const zone = input.zone == null ? "AI\u5DE5\u574A" : typeof input.zone === "string" ? input.zone.trim() : "";
  if (!zone || /[\r\n]/.test(zone)) fail3("\u8BF7\u63D0\u4F9B\u8981\u53D1\u5E03\u7684\u864E\u6251\u4E13\u533A\u5B8C\u6574\u540D\u79F0");
  const statement3 = input.statement ?? "none";
  if (typeof statement3 !== "string" || !Object.hasOwn(statements4, statement3)) fail3("\u8BF7\u4F7F\u7528\u864E\u6251\u652F\u6301\u7684\u5185\u5BB9\u58F0\u660E\uFF1Anone\u3001fiction\u3001marketing\u3001opinion\u6216reprint");
  const creationType = input.creationType ?? "normal";
  if (!["normal", "original", "reprint"].includes(creationType)) fail3("\u5E16\u5B50\u7C7B\u578B\u987B\u4E3Anormal\u3001original\u6216reprint");
  if (creationType === "reprint" !== (statement3 === "reprint")) fail3("\u8F6C\u8F7D\u5185\u5BB9\u8BF7\u540C\u65F6\u4F7F\u7528creationType=reprint\u548Cstatement=reprint");
  const images2 = kind === "post" ? input.images ?? [] : [];
  if (kind === "post" && !Array.isArray(images2)) fail3("\u5E16\u5B50\u56FE\u7247\u987B\u4E3A\u672C\u673A\u6587\u4EF6\u7EDD\u5BF9\u8DEF\u5F84\u6570\u7EC4");
  const postMode = input.postMode ?? "illustrated";
  if (kind === "post" && !["illustrated", "text"].includes(postMode)) fail3("\u5E16\u5B50\u53D1\u5E03\u65B9\u5F0F\u987B\u4E3Aillustrated\u6216text");
  return {
    ...input,
    title: title4,
    content: content2.replace(/\r\n?/g, "\n"),
    zone,
    hupuKind: kind,
    creationType,
    creationValue: { normal: "NORMAL", original: "ORIGINAL", reprint: "REPRINT" }[creationType],
    statement: statement3,
    statementLabel: statements4[statement3],
    statementValue: statementValues2[statement3],
    ...kind === "post" ? { postMode, images: images2, hupuHasImages: images2.length > 0 } : {}
  };
}
function validateFiles6(kind, variables) {
  if (kind === "post") {
    const files3 = variables.images ?? [];
    if (!Array.isArray(files3)) return fail3("\u5E16\u5B50\u56FE\u7247\u987B\u4E3A\u672C\u673A\u6587\u4EF6\u7EDD\u5BF9\u8DEF\u5F84\u6570\u7EC4");
    if (files3.length > 9 || files3.some((f) => typeof f !== "string" || !f.trim() || !imageExtensions4.some((ext) => f.toLowerCase().endsWith(ext)))) fail3("\u864E\u6251\u5E16\u5B50\u9996\u671F\u652F\u63010\uFF5E9\u5F20JPG\u3001JPEG\u3001PNG\u3001WEBP\u6216GIF\u672C\u673A\u56FE\u7247");
    if (new Set(files3).size !== files3.length) fail3("\u5E16\u5B50\u56FE\u7247\u5305\u542B\u91CD\u590D\u6587\u4EF6\uFF0C\u8BF7\u6838\u5BF9\u7D20\u6750\u987A\u5E8F");
    const mode = variables.postMode ?? "illustrated";
    if (!["illustrated", "text"].includes(mode)) fail3("\u5E16\u5B50\u53D1\u5E03\u65B9\u5F0F\u987B\u4E3Aillustrated\u6216text");
    if (mode === "text" && files3.length) fail3("\u7EAF\u6587\u5B57\u5E16\u5B50\u4E0D\u80FD\u5E26\u56FE\u7247\uFF0C\u8BF7\u6838\u5BF9\u672C\u6B21\u53D1\u5E03\u65B9\u5F0F");
    if (mode === "illustrated" && !files3.length) throw publishError("HUPU_IMAGE_REQUIRED", "\u672C\u6B21\u5E16\u5B50\u7F3A\u5C11\u914D\u56FE\uFF0C\u8BF7\u5148\u8BFB\u53D6\u864E\u6251\u53D1\u5E03\u8D44\u6599\uFF0C\u751F\u6210\u4E00\u5F20\u4E0E\u6587\u6848\u4E00\u81F4\u7684\u56FE\u7247\u5E76\u53D6\u5F97\u672C\u673A\u6587\u4EF6\u540E\u518D\u53D1\u5E03\uFF1B\u4EC5\u7528\u6237\u660E\u786E\u8981\u6C42\u7EAF\u6587\u5B57\u65F6\u9009\u62E9\u7EAF\u6587\u5B57\u53D1\u5E03");
    return;
  }
  const files2 = variables.video;
  if (!Array.isArray(files2) || files2.length !== 1 || typeof files2[0] !== "string" || !files2[0].trim() || !/\.mp4$/i.test(files2[0])) {
    fail3("\u864E\u6251\u89C6\u9891\u9700\u8981\u4E00\u4E2A\u672C\u673AMP4\u6587\u4EF6\uFF0C\u8BF7\u4F7F\u7528\u7EDD\u5BF9\u8DEF\u5F84\u6570\u7EC4");
  }
}

// packages/dabi/dabi-publish/hupu/receipt.ts
var record12 = (v) => !!v && typeof v === "object" && !Array.isArray(v);
function parsePublishReceipt8({ status, body }) {
  const unknown4 = () => publishError("PUBLISH_RESULT_UNKNOWN", "\u864E\u6251\u53D1\u5E03\u7ED3\u679C\u5C1A\u672A\u786E\u8BA4\uFF0C\u8BF7\u505C\u7559\u5F53\u524D\u8BE6\u60C5\u9875\uFF0C\u672C\u6B21\u64CD\u4F5C\u7ED3\u675F\uFF0C\u4E0D\u518D\u68C0\u67E5\u9875\u9762\u6216\u91CD\u590D\u53D1\u5E03");
  if (status === 401 || status === 403) throw publishError("AUTH_REQUIRED", "\u8BF7\u5728\u864E\u6251\u539F\u9875\u9762\u5904\u7406\u767B\u5F55\u6216\u9A8C\u8BC1\uFF0C\u5E76\u6838\u67E5\u672C\u6B21\u53D1\u5E03\u7ED3\u679C");
  if (status < 200 || status >= 500 || !record12(body)) throw unknown4();
  if (status >= 300) throw unknown4();
  if (body.msg !== "success") {
    if (typeof body.code === "number" && body.code <= 0 && typeof body.msg === "string" && body.msg.trim()) {
      if ([-100, -10086].includes(body.code)) throw publishError("AUTH_REQUIRED", "\u864E\u6251\u8981\u6C42\u767B\u5F55\u6216\u8EAB\u4EFD\u9A8C\u8BC1\uFF0C\u8BF7\u5728\u539F\u9875\u9762\u5904\u7406\u5E76\u6838\u67E5\u672C\u6B21\u7ED3\u679C");
      throw publishError("PUBLISH_REJECTED", "\u864E\u6251\u672A\u63A5\u53D7\u672C\u6B21\u53D1\u5E03\uFF0C\u8BF7\u67E5\u770B\u539F\u9875\u9762\u63D0\u793A\uFF1B\u4E0D\u8981\u81EA\u52A8\u91CD\u590D\u63D0\u4EA4");
    }
    throw unknown4();
  }
  const data = body.data;
  if (!record12(data) || data.jumpDTO || body.code !== void 0 && body.code !== 0 && body.code !== 1 && body.code !== 200) throw unknown4();
  const tid = data.tid;
  if (typeof tid !== "string" && typeof tid !== "number" || typeof tid === "number" && !Number.isSafeInteger(tid) || !/^[1-9]\d*$/.test(String(tid))) throw unknown4();
  return {
    accepted: true,
    postId: String(tid),
    url: `https://bbs.hupu.com/${tid}.html`,
    visibility: "unverified",
    message: "\u5DF2\u63D0\u4EA4\uFF0C\u4F5C\u54C1\u53EF\u80FD\u9700\u8981\u7A0D\u5019\u624D\u80FD\u67E5\u770B\uFF0C\u8BF7\u52FF\u91CD\u590D\u53D1\u5E03"
  };
}

// packages/dabi/dabi-publish/hupu/page.ts
var startUrl3 = "https://bbs.hupu.com/newpost";
var selectors5 = {
  active: ".rc-tabs-tabpane-active",
  postTitle: ".rc-tabs-tabpane-active .hupu-editor-plus-title input",
  imageInput: '.rc-tabs-tabpane-active #hupu-editor-plus input[type=file][accept="image/jpg,image/jpeg,image/png,image/webp,image/gif"]',
  images: '.rc-tabs-tabpane-active .ProseMirror img[data-src^="http"]:not([data-src*="default_error.jpg"])',
  videoInput: ".rc-tabs-tabpane-active #post-video-form .dragSendBtnBox input[type=file]",
  videoTitle: ".rc-tabs-tabpane-active #post-video-form .editorTitle input",
  submit: ".rc-tabs-tabpane-active .postFooter .submitVideo"
};
var runtime3 = String.raw`function(){
  function fail(message,code){throw Object.assign(new Error(message),{errorCode:code||'HUPU_FORM_CHANGED'})}
  function visible(el){if(!el||el.nodeType!==1||!el.isConnected)return false;var s=getComputedStyle(el),r=el.getBoundingClientRect();return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'&&s.visibility!=='collapse'&&Number(s.opacity||1)>0}
  function all(selector,root){return Array.from((root||document).querySelectorAll(selector)).filter(visible)}
  function one(selector,root){var a=all(selector,root);if(!a.length)fail('虎扑控件尚未就绪，请检查原页面');if(a.length>1)fail('虎扑控件匹配不唯一，请检查原页面');return a[0]}
  function ancestor(el,test){
    var f=el&&el[Object.keys(el).find(function(k){return /^__react(Fiber|InternalInstance)\$/.test(k)})],root=f;
    for(var i=0;root?.return&&i<150;i++)root=root.return;
    var current=root?.stateNode?.current;
    if(current){var pending=[{node:current,parent:null}],count=0;while(pending.length&&count++<40000){var entry=pending.pop(),n=entry.node;
      if(n.stateNode===el){for(var a=entry;a;a=a.parent){var value=test(a.node);if(value)return value}return null}
      if(n.sibling)pending.push({node:n.sibling,parent:entry.parent});if(n.child)pending.push({node:n.child,parent:entry});
    }return null}
    return null;
  }
  function same(a,b){if(a===b)return true;if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;var keys=Object.keys(a);return keys.length===Object.keys(b).length&&keys.every(function(k){return Object.hasOwn(b,k)&&same(a[k],b[k])})}
  function exact(selector,text,root){var a=all(selector,root).filter(function(e){return e.textContent.replace(/\s+/g,'')===text.replace(/\s+/g,'')});if(a.length!==1)fail('未找到唯一的“'+text+'”控件，请检查虎扑原页面');return a[0]}
  function setInput(el,value){var proto=el.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(proto,'value').set.call(el,value);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))}
  async function wait(test,message,timeout){var until=Date.now()+(timeout||20000);while(Date.now()<until){var v=test();if(v)return v;await new Promise(function(r){setTimeout(r,250)})}fail(message)}
  function account(){var u=window.__hupu_userInfo__;if(!u?.euid)fail('请先在达比浏览器登录虎扑账号','AUTH_REQUIRED');return String(u.euid)}
  var url=new URL(location.href);if(url.origin!=='https://bbs.hupu.com'||url.pathname.replace(/\/$/,'')!=='/newpost'||Array.from(url.searchParams.keys()).some(function(k){return k!=='tabkey'})||(url.searchParams.has('tabkey')&&!['1','2'].includes(url.searchParams.get('tabkey'))))fail('当前不是新的虎扑发布页，请保留原页面');
  var root=one('.rc-tabs-tabpane-active'),tab=one('.rc-tabs-tab-active .rc-tabs-tab-btn').textContent.trim();
  var kind=tab==='发帖子'?'post':tab==='发视频'?'video':null;if(!kind)fail('当前不是虎扑帖子或视频发布页');
  function editorControl(){var input=one('.hupu-editor-plus-title input',root);var value=ancestor(input,function(f){var r=f.ref?.current;return r&&typeof r.getValue==='function'&&typeof r.getEditorRef==='function'?r:null});if(!value)fail('虎扑正文编辑器尚未就绪');return value}
  function editor(){var e=editorControl().getEditorRef();if(!e||e.isDestroyed||e.view?.dom!==root.querySelector('.ProseMirror')||e!==window.__editor__)fail('虎扑正文编辑器已变化');return e}
  function video(){var el=one('#post-video-form',root),v=ancestor(el,function(f){var v=f.stateNode;return v&&typeof v.getTagTopicValues==='function'&&typeof v.submitPost==='function'&&v.formRef?v:null});if(!v||v.props.tid)fail('虎扑视频表单尚未就绪或正在编辑已有作品');return v}
  function form(){var el=all('.topic-select-box',root)[0];if(!el)return null;return ancestor(el,function(f){var v=f.stateNode;return v&&typeof v.getSelectedtagListSync==='function'&&v.formRef?.current?v:null})}
  function fields(){var f=form();if(!f)fail('虎扑专区及内容声明表单尚未就绪');return f.getSelectedtagListSync()}
  function doc(){return editor().getJSON()}
  function images(){return(doc().content||[]).filter(function(n){return n.type==='image'}).map(function(n){return String(n.attrs?.src||'')})}
  function postImageIndex(content){var lines=content.split('\n'),paragraphs=[];lines.forEach(function(text,i){if(text.trim())paragraphs.push(i)});return paragraphs.length>1?paragraphs[Math.ceil(paragraphs.length/2)]:lines.length}
  function body(){return(doc().content||[]).filter(function(n){return n.type==='paragraph'}).map(function(n){return(n.content||[]).map(function(t){if(t.type!=='text')fail('正文包含本次未指定的内容，请检查原页面');return t.text||''}).join('')}).join('\n')}
  function own(ctx){var a=ctx.execute_hupuPage;if(!a||a.account!==account()||a.documentId!==performance.timeOrigin||a.kind!==kind||ctx.hupuKind!==kind)fail('虎扑账号、页面或内容类型已变化，请检查本次任务原页面')}
  function errors(){if(all('.ant-message-error,.ant-message-warning',document).some(function(e){return /上传失败|上传视频过大|只能上传|封面获取失败|请重新上传/.test(e.textContent)}))fail('虎扑素材上传或处理失败，请查看原页面提示')}
  function upload(){var v=document.documentElement.__dabiHupuUpload;if(v?.kind==='video'&&v.files.some(function(f){return f.size>10737418240}))fail('虎扑视频文件超过10GB，请提供符合要求的视频');if(!v||v.kind!==kind||v.documentId!==performance.timeOrigin||v.changes!==1||!v.valid)fail('本次上传文件不完整或已被替换，请检查原页面');return v.files.map(function(f){return {name:f.name,size:f.size,type:f.type,lastModified:f.lastModified}})}
  function snapshot(){
    var f=form(),values=f?f.getSelectedtagListSync():{},topic=values.topic||[],h=values.huati||[];
    var submit=all('.postFooter .submitVideo',root)[0],footer=submit?ancestor(submit,function(n){var v=n.memoizedProps;return v&&typeof v.submit==='function'&&Object.hasOwn(v,'disableFlag')?v:null}):null;
    var common={kind:kind,account:account(),documentId:performance.timeOrigin,topic:topic.map(function(t){return {id:String(t.topic_id||''),name:String(t.name||''),zoneId:String(t.zoneId||0)}}),topics:h.map(function(t){return String(t.tagId||'')}),creationType:values.creationType||'NORMAL',statement:values.containsAi,privacy:all('.postFooter .privacy',root)[0]?.textContent.trim()||'',disabled:footer?!!footer.disableFlag:true};
    if(kind==='post'){var value=editorControl().getValue();return Object.assign(common,{title:one('.hupu-editor-plus-title input',root).value,boundTitle:value.title,body:body(),json:doc(),savedFormat:value.format,savedContent:value.content,images:images()})}
    var s=video().state;return Object.assign(common,{title:s.title,displayTitle:all('.editorTitle input',root)[0]?.value||'',body:s.content,videoStatus:s.videoUploadStatus,videoUrl:s.videoUrl,cover:s.videoCover,baseName:s.baseVideoName,videoSource:s.videoSource,privacyKey:s.privacyKey,isUploadVideo:s.isUploadVideo,file:s.videoFile?{name:s.videoFile.name,size:s.videoFile.size,type:s.videoFile.type,lastModified:s.videoFile.lastModified}:null});
  }
  return {fail,visible,all,one,ancestor,same,exact,setInput,wait,account,root,kind,editorControl,editor,video,form,fields,doc,images,postImageIndex,body,own,errors,upload,snapshot};
}`;
var run3 = (body, async = false) => `${async ? "async " : ""}function(ctx){var p=(${runtime3})();${body}}`;
var begin3 = run3(String.raw`
  var s=p.snapshot();
  if(p.kind!==ctx.hupuKind)p.fail('虎扑当前页签与本次发布类型不一致');
  if(p.all('[role=dialog],[aria-modal=true]').length)p.fail('虎扑原页面有待处理弹窗，请先处理后使用空白发布页');
  if(s.title||s.body?.trim()||s.topic.length||s.topics.length||s.creationType!=='NORMAL'||(s.statement!=null&&s.statement!==0)||s.images?.length||s.videoUrl||s.file)p.fail('虎扑页面已有内容或草稿，工具不会覆盖，请使用空白发布页');
  if(p.kind==='post'&&(p.doc().content||[]).some(function(n){return n.type!=='paragraph'}))p.fail('虎扑页面已有内容，工具不会覆盖');
  return {account:s.account,documentId:s.documentId,kind:p.kind};
`);
var selectTab = String.raw`async function(ctx){
  var until=Date.now()+30000,ready=false;while(Date.now()<until){if(location.hostname==='passport.hupu.com')throw Object.assign(new Error('请先在达比浏览器登录虎扑账号'),{errorCode:'AUTH_REQUIRED'});var tab=document.querySelector('.rc-tabs-tab-active .rc-tabs-tab-btn');if(tab&&['发帖子','发视频'].includes(tab.textContent.trim())&&window.__hupu_userInfo__?.euid&&document.querySelector('.rc-tabs-tabpane-active')){ready=true;break}await new Promise(function(r){setTimeout(r,250)})}
  if(!ready)throw Object.assign(new Error('虎扑发布页尚未就绪，请检查登录及原页面'),{errorCode:'HUPU_EDITOR_UNAVAILABLE'});
  var p=(${runtime3})();
  if(p.kind!==ctx.hupuKind){var s=p.snapshot();if(s.title||s.body?.trim()||s.images?.length||s.file||s.videoUrl)p.fail('当前虎扑页面已有内容，不能切换发布类型');p.exact('.rc-tabs-tab-btn',ctx.hupuKind==='video'?'发视频':'发帖子').click()}
  await p.wait(function(){try{var q=(${runtime3})();return q.kind===ctx.hupuKind&&(q.kind==='video'?!!q.video():!!q.editor())}catch(e){if(/尚未就绪/.test(String(e.message)))return false;throw e}},'虎扑发布编辑器尚未就绪');
}`;
var prepareUpload = run3(String.raw`
  p.own(ctx);var selector=p.kind==='video'?'#post-video-form .dragSendBtnBox input[type=file]':'#hupu-editor-plus input[type=file][accept="image/jpg,image/jpeg,image/png,image/webp,image/gif"]';
  var a=p.root.querySelectorAll(selector),expected=p.kind==='video'?ctx.video:ctx.images;
  if(a.length!==1||a[0].disabled||(!a[0].multiple&&expected.length>1))p.fail('虎扑本机文件上传入口尚未唯一就绪');
  if(document.documentElement.__dabiHupuUpload)p.fail('本页已有上传记录，已停止重复上传');
  var info={kind:p.kind,documentId:performance.timeOrigin,changes:0,valid:false,files:[]};document.documentElement.__dabiHupuUpload=info;
  a[0].addEventListener('change',function(){var files=Array.from(a[0].files||[]);info.changes++;info.files=files;info.valid=files.length===expected.length&&files.every(function(f,i){return f.name===String(expected[i]).split(/[\\/]/).pop()&&f.size>0&&(p.kind!=='video'||f.size<=10737418240)});},{capture:true});
  return {ready:true};
`);
var waitImages5 = run3(String.raw`
  p.own(ctx);var last='',since=0;
  return await p.wait(function(){p=(${runtime3})();p.own(ctx);p.errors();p.upload();var images=p.images();
    if(images.length>ctx.images.length)p.fail('本次帖子图片数量与指定素材不一致');
    if(images.some(function(u){return /default_error\.jpg/.test(u)}))p.fail('帖子图片处理失败，请检查原页面');
    if(images.length!==ctx.images.length||p.all('.image-decoration',p.root).length||images.some(function(u){return !/^https?:\/\//.test(u)})){last='';since=0;return false}
    if(new Set(images).size!==images.length)p.fail('帖子图片上传结果重复，请检查原页面');
    var key=JSON.stringify(images);if(key!==last){last=key;since=Date.now();return false}return Date.now()-since>=3000?{images:images,files:p.upload()}:false;
  },'帖子图片尚未全部上传完成，请保留原页面和本次素材',180000);
`, true);
var readVideo2 = run3(String.raw`
  p.own(ctx);p.errors();var s=p.snapshot(),files=p.upload();
  if(['fail','paused'].includes(s.videoStatus))p.fail('虎扑视频上传失败或已暂停，请检查原页面');
  if(!s.file||!p.same(s.file,files[0])||!s.isUploadVideo)p.fail('上传的视频与本次指定文件不一致');
  if(s.file.size>10737418240)p.fail('虎扑视频不能超过10GB');
  if(s.videoStatus!=='success'||!/^https?:\/\//.test(s.videoUrl||'')||!s.baseName||!/^https?:\/\//.test(s.cover||'')||!p.all('.successText',p.root).length)return null;
  return {file:s.file,url:s.videoUrl,cover:s.cover,baseName:s.baseName,source:s.videoSource};
`);
var waitVideo4 = run3(String.raw`
  p.own(ctx);var last='',since=0;
  return await p.wait(function(){var v=(${readVideo2})(ctx);if(!v){last='';since=0;return false}var key=JSON.stringify(v);if(key!==last){last=key;since=Date.now();return false}return Date.now()-since>=3000?v:false},'虎扑视频或自动封面尚未处理完成，请保留原页面和本次素材',180000);
`, true);
var fill2 = run3(String.raw`
  p.own(ctx);
  if(p.kind==='post'){
    var media=p.images();if(!p.same(media,ctx.execute_hupuImages?.images||[]))p.fail('帖子图片与本次确认内容不一致');
    var nodes=ctx.content.split('\n').map(function(text){return {type:'paragraph',...(text?{content:[{type:'text',text:text}]}:{})}});
    nodes.splice(p.postImageIndex(ctx.content),0,...media.map(function(src){return {type:'image',attrs:{src:src}}}));
    p.setInput(p.one('.hupu-editor-plus-title input',p.root),ctx.title);p.editor().commands.setContent({type:'doc',content:nodes},true);
  }else{p.setInput(p.one('.editorTitle input',p.root),ctx.title);p.setInput(p.one('textarea.descTextarea',p.root),ctx.content)}
  await p.wait(function(){var q=(${runtime3})();q.own(ctx);var s=q.snapshot();return s.title===ctx.title&&(q.kind==='post'?s.boundTitle===ctx.title:s.displayTitle===ctx.title)&&s.body===ctx.content},'虎扑标题或正文尚未完整保存，请保留本次素材和原页面');
  return {saved:true};
`, true);
var selectZone = run3(String.raw`
  p.own(ctx);var triggers=p.all('.formWrap:has(label[for="topic"]) .selectTagStyle .ant-tag',p.root);
  if(triggers.length!==1||!triggers[0].textContent.includes('添加专区'))p.fail('专区选择入口已变化或已有专区，请检查原页面');triggers[0].click();
  var dialog=await p.wait(function(){return p.all('[role=dialog].tagModalWarp').find(function(e){return e.querySelector('.modalTitle')?.textContent==='添加专区'})},'专区选择窗口尚未打开');
  if(ctx.zone==='AI工坊'){
    p.exact('.growfixed .listItem','步行街',dialog).click();
  }else{
    var input=p.one('input[placeholder="添加专区可以让更多JR和你一起讨论"]',dialog);p.setInput(input,ctx.zone);
    await p.wait(function(){return p.ancestor(input,function(f){var v=f.memoizedProps;return v?.value===ctx.zone?v:null})},'专区搜索词尚未保存');p.one('button.btnRed',dialog).click();
  }
  var row=await p.wait(function(){p.own(ctx);var a=p.all('.growauto .listItem',dialog).filter(function(e){return e.querySelector('.itemText')?.textContent===ctx.zone});if(a.length>1)p.fail('专区名称存在多个匹配，请指定其他准确专区');return a.length===1?a[0]:false},'没有找到指定的虎扑专区，请检查完整名称');row.click();
  var confirm=await p.wait(function(){var b=p.exact('.modelFooter button','确定',dialog);return !b.disabled?b:false},'专区尚未选中');confirm.click();
  var result=await p.wait(function(){var q=(${runtime3})();q.own(ctx);var t=q.fields().topic||[];return !q.visible(dialog)&&t.length===1&&t[0].name===ctx.zone&&t[0].topic_id?{id:String(t[0].topic_id),name:t[0].name,zoneId:String(t[0].zoneId||0)}:false},'专区尚未正确回填');return result;
`, true);
var selectStatement2 = run3(String.raw`
  p.own(ctx);var active=p.all('.category-selector .buttons button.active',p.root);
  if(ctx.creationType==='normal'){if(active.length>1)p.fail('帖子类型不唯一');if(active[0])active[0].click()}
  else{var name=ctx.creationType==='original'?'原创/二创':'转载',button=p.exact('.category-selector .buttons button',name,p.root);if(!button.classList.contains('active'))button.click()}
  p.one('.content-declaration .ant-select-selector',p.root).dispatchEvent(new MouseEvent('mousedown',{bubbles:true}));
  var option=await p.wait(function(){var a=p.all('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').filter(function(e){return e.querySelector('.ant-select-item-option-content')?.textContent===ctx.statementLabel});return a.length===1?a[0]:false},'内容声明选项尚未就绪');option.click();
  await p.wait(function(){var q=(${runtime3})();q.own(ctx);var f=q.fields();return (f.creationType||'NORMAL')===ctx.creationValue&&f.containsAi===ctx.statementValue&&q.one('.content-declaration .ant-select-selection-item',q.root).textContent===ctx.statementLabel},'内容声明尚未正确保存');return {saved:true};
`, true);
var verify2 = run3(String.raw`
  p.own(ctx);p.errors();var s=p.snapshot(),zone=ctx.execute_hupuZone;
  if(s.disabled)p.fail('虎扑发布按钮尚未准备好，请检查原页面');
  if(!zone||s.topic.length!==1||!p.same(s.topic[0],zone)||s.topics.length)p.fail('虎扑专区或话题与本次确认内容不一致');
  if(s.creationType!==ctx.creationValue||s.statement!==ctx.statementValue)p.fail('虎扑帖子类型或内容声明与本次确认内容不一致');
  if(s.privacy!=='公开可见'||(p.kind==='video'&&s.privacyKey!=='ALL_SEE'))p.fail('虎扑可见范围已变化，请检查原页面');
  if(s.title!==ctx.title||s.body!==ctx.content||(p.kind==='post'?s.boundTitle!==ctx.title:s.displayTitle!==ctx.title))p.fail('虎扑标题或正文与本次确认内容不一致');
  if(p.all('[role=dialog],[aria-modal=true]').length)p.fail('虎扑原页面有待处理弹窗，请先检查');
  if(p.kind==='post'){
    if(ctx.postMode!=='text'&&!s.images.length)p.fail('帖子缺少配图，请先准备本次图片再发布','HUPU_IMAGE_REQUIRED');
    if(ctx.postMode==='text'&&s.images.length)p.fail('纯文字帖子出现了图片，请核对本次发布方式');
    if(!p.same(s.images,ctx.execute_hupuImages?.images||[])||p.all('.image-decoration',p.root).length)p.fail('帖子图片与本次确认素材不一致');
    if(s.images.length){
      if(!p.same(p.upload(),ctx.execute_hupuImages.files))p.fail('帖子图片文件已变化');
      var positions=(s.json.content||[]).flatMap(function(n,i){return n.type==='image'?[i]:[]}),middle=p.postImageIndex(ctx.content);
      if(!positions.every(function(index,i){return index===middle+i}))p.fail('帖子配图位置已变化，请保留正文中间的段落排版');
    }
    var json;try{json=JSON.parse(s.savedFormat)}catch(e){p.fail('虎扑正文尚未保存完整')}
    if(!p.same(json.jsonV3,s.json))p.fail('虎扑实际发布正文与编辑器内容不一致');
  }else{if(!p.same((${readVideo2})(ctx),ctx.execute_hupuVideo))p.fail('虎扑视频或自动封面与本次确认素材不一致')}
  p.one('.postFooter .submitVideo',p.root);return {verified:true};
`);

// packages/dabi/dabi-publish/hupu/index.ts
var execute8 = (fn4, description, saveAs) => ({ action: "execute", params: { fn: fn4, ...saveAs ? { saveAs } : {} }, description });
function create3(kind) {
  const video2 = kind === "video";
  const variables = [
    { key: "title", type: "text", label: `\u5B8C\u6574\u5355\u884C\u6807\u9898\uFF0C4\uFF5E40\u4E2AUTF-16\u5B57\u7B26${video2 ? "\uFF1B\u7528\u6237\u672A\u63D0\u4F9B\u65F6\u5148\u6839\u636E\u5B9E\u9645\u89C6\u9891\u751F\u6210\uFF0C\u53E6\u53D737\u4E2A\u5168\u89D2\u8BA1\u6570\u5355\u4F4D\u7684\u4FDD\u5B58\u9884\u7B97\u9650\u5236" : ""}\uFF0C\u4FDD\u7559\u4E2D\u95F4\u7A7A\u683C\uFF0C\u4E0D\u622A\u65AD` },
    { key: "content", type: "textarea", label: video2 ? "\u89C6\u9891\u7B80\u4ECB\uFF0C\u7EAF\u6587\u672C\u5E76\u4FDD\u7559\u6362\u884C\uFF1B\u7528\u6237\u672A\u63D0\u4F9B\u65F6\u5148\u6839\u636E\u5B9E\u9645\u89C6\u9891\u753B\u9762\u53CA\u53EF\u8BFB\u53D6\u7684\u5B57\u5E55\u3001\u97F3\u9891\u81EA\u52A8\u751F\u6210\uFF0C\u4EC5\u660E\u786E\u4E0D\u8981\u7B80\u4ECB\u65F6\u7559\u7A7A" : "\u5E16\u5B50\u6B63\u6587\uFF0C\u7EAF\u6587\u672C\u5E76\u4FDD\u7559\u6BB5\u843D\uFF0C\u5FC5\u586B\uFF1B\u56FE\u7247\u6309\u6307\u5B9A\u987A\u5E8F\u63D2\u5165\u6B63\u6587\u4E2D\u95F4\u7684\u6BB5\u843D\u8FB9\u754C" },
    { key: "zone", type: "text", label: "\u4E13\u533A\u5B8C\u6574\u540D\u79F0\uFF0C\u9ED8\u8BA4\u9009\u62E9\u6B65\u884C\u8857\u4E0B\u7684AI\u5DE5\u574A\uFF1B\u6307\u5B9A\u5176\u4ED6\u4E13\u533A\u65F6\u7CBE\u786E\u641C\u7D22\uFF0C\u4E0D\u521B\u5EFA\u4E13\u533A", default: "AI\u5DE5\u574A" },
    { key: "statement", type: "select", label: "\u5185\u5BB9\u58F0\u660E\u9ED8\u8BA4\u9009\u62E9\u5185\u5BB9\u65E0\u9700\u6807\u6CE8\uFF0C\u4E0D\u6839\u636E\u7D20\u6750\u6765\u6E90\u81EA\u52A8\u5207\u6362", default: "none", options: [
      { value: "none", label: "\u5185\u5BB9\u65E0\u9700\u6807\u6CE8" },
      { value: "fiction", label: "\u542B\u865A\u6784\u6F14\u7ECE\u5185\u5BB9" },
      { value: "marketing", label: "\u5185\u5BB9\u542B\u8425\u9500\u4FE1\u606F" },
      { value: "opinion", label: "\u4E2A\u4EBA\u89C2\u70B9\uFF0C\u4EC5\u4F9B\u53C2\u8003" },
      { value: "reprint", label: "\u5185\u5BB9\u4E3A\u8F6C\u8F7D" }
    ] },
    { key: "creationType", type: "select", label: "\u521B\u4F5C\u7C7B\u578B\uFF1B\u9ED8\u8BA4\u666E\u901A\u5185\u5BB9\uFF0C\u4E0D\u64C5\u81EA\u58F0\u79F0\u539F\u521B\u3002\u8F6C\u8F7D\u987B\u914D\u5408\u8F6C\u8F7D\u58F0\u660E", default: "normal", options: [
      { value: "normal", label: "\u666E\u901A\u5185\u5BB9" },
      { value: "original", label: "\u539F\u521B/\u4E8C\u521B" },
      { value: "reprint", label: "\u8F6C\u8F7D" }
    ] },
    ...video2 ? [{ key: "video", type: "files", label: "\u4E00\u4E2A\u771F\u5B9E\u672C\u673AMP4\u7EDD\u5BF9\u8DEF\u5F84\u6570\u7EC4\uFF0C\u6700\u592710GB\uFF1B\u7528\u6237\u672A\u63D0\u4F9B\u89C6\u9891\u65F6\u5148\u6309\u63D0\u793A\u8BCD\u7528dabi-cli\u751F\u6210\u5E76\u4E0B\u8F7D\u6210\u529F\u518D\u8FD0\u884C\uFF0C\u5DF2\u6709\u6210\u54C1\u76F4\u63A5\u4E0A\u4F20\u539F\u6587\u4EF6", accept: ".mp4" }] : [
      { key: "postMode", type: "select", label: "\u9ED8\u8BA4\u56FE\u6587\u53D1\u5E03\uFF0C\u7F3A\u56FE\u65F6\u5148\u751F\u6210\u4E00\u5F20\uFF1B\u4EC5\u7528\u6237\u660E\u786E\u8981\u6C42\u7EAF\u6587\u5B57\u624D\u9009\u7EAF\u6587\u5B57\uFF0C\u4E0D\u80FD\u4E3A\u7ED5\u8FC7\u914D\u56FE\u6821\u9A8C\u5207\u6362", default: "illustrated", options: [
        { value: "illustrated", label: "\u56FE\u6587\u53D1\u5E03" },
        { value: "text", label: "\u7EAF\u6587\u5B57\u53D1\u5E03\uFF08\u4EC5\u7528\u6237\u660E\u786E\u8981\u6C42\uFF09" }
      ] },
      { key: "images", type: "files", label: "\u56FE\u6587\u53D1\u5E03\u5FC5\u586B1\uFF5E9\u5F20\u771F\u5B9E\u672C\u673A\u56FE\u7247\uFF1B\u672A\u63D0\u4F9B\u65F6\u5148\u6309\u6587\u6848\u751F\u6210\u4E00\u5F20\uFF0C\u56FE\u7247\u63D2\u5165\u6B63\u6587\u4E2D\u95F4\uFF1B\u7EAF\u6587\u5B57\u53D1\u5E03\u4E0D\u4F20\u56FE\u7247", accept: imageExtensions4.join(",") }
    ]
  ];
  const imageStep = (step) => ({ ...step, when: "hupuHasImages" });
  const steps = [
    { ...execute8(selectTab, "\u7B49\u5F85\u864E\u6251\u767B\u5F55\u5E76\u8FDB\u5165\u672C\u6B21\u5185\u5BB9\u7C7B\u578B\u7684\u7F16\u8F91\u9875"), timeout: 35e3 },
    execute8(begin3, "\u6838\u5BF9\u5F53\u524D\u864E\u6251\u8D26\u53F7\u4E0E\u7A7A\u767D\u53D1\u5E03\u9875", "hupuPage"),
    ...video2 ? [
      execute8(prepareUpload, "\u6838\u5BF9\u5355\u89C6\u9891\u4E0A\u4F20\u5165\u53E3\u5E76\u56FA\u5B9A\u672C\u6B21\u6587\u4EF6"),
      { action: "upload", inputSelector: selectors5.videoInput, value: "{{video}}", description: "\u4E0A\u4F20\u672C\u6B21\u6307\u5B9A\u89C6\u9891\u5E76\u7B49\u5F85\u5E73\u53F0\u63A5\u6536", params: { verify: {
        mediaType: "video",
        uploadedSelector: ".rc-tabs-tabpane-active #post-video-form .successText",
        // success 分支的“删除视频”也叫 cancelBtn；只有上传/暂停/失败分支含 cancelBtnBox。
        pendingSelectors: [".rc-tabs-tabpane-active #post-video-form .cancelUpload .cancelBtnBox"],
        failureSelectors: [".rc-tabs-tabpane-active #post-video-form .failText", ".ant-message-error", ".ant-message-warning"],
        failureTexts: ["\u4E0A\u4F20\u5931\u8D25", "\u4E0A\u4F20\u89C6\u9891\u8FC7\u5927", "\u53EA\u80FD\u4E0A\u4F20", "\u8BF7\u91CD\u65B0\u4E0A\u4F20"],
        allowedExtensions: [".mp4"],
        maxFiles: 1,
        stabilityMs: 3e3,
        timeout: 6e5,
        pollInterval: 500
      } } },
      { ...execute8(waitVideo4, "\u6838\u5BF9\u672C\u6B21\u89C6\u9891\u7684\u670D\u52A1\u5668\u5730\u5740\u5E76\u7B49\u5F85\u81EA\u52A8\u5C01\u9762", "hupuVideo"), timeout: 185e3 }
    ] : [
      imageStep(execute8(prepareUpload, "\u6838\u5BF9\u5E16\u5B50\u56FE\u7247\u4E0A\u4F20\u5165\u53E3\u5E76\u56FA\u5B9A\u672C\u6B21\u6587\u4EF6")),
      imageStep({ action: "upload", inputSelector: selectors5.imageInput, value: "{{images}}", description: "\u6309\u987A\u5E8F\u4E0A\u4F20\u672C\u6B21\u5E16\u5B50\u56FE\u7247\u5E76\u7B49\u5F85\u5E73\u53F0\u63A5\u6536", params: { verify: {
        uploadedSelector: selectors5.images,
        pendingSelectors: [".rc-tabs-tabpane-active .ProseMirror .image-decoration"],
        failureSelectors: [".ant-message-error", '.rc-tabs-tabpane-active .ProseMirror img[data-src*="default_error.jpg"]'],
        failureTexts: ["\u4E0A\u4F20\u5931\u8D25", "\u53EA\u80FD\u4E0A\u4F20", "\u8BF7\u91CD\u65B0\u4E0A\u4F20"],
        allowedExtensions: imageExtensions4,
        maxFiles: 9,
        stabilityMs: 3e3,
        timeout: 18e4,
        pollInterval: 500
      } } }),
      imageStep({ ...execute8(waitImages5, "\u6838\u5BF9\u5168\u90E8\u5E16\u5B50\u56FE\u7247\u7684\u670D\u52A1\u5668\u5730\u5740\u53CA\u987A\u5E8F", "hupuImages"), timeout: 185e3 })
    ],
    execute8(fill2, "\u5B8C\u6574\u586B\u5199\u6807\u9898\u4E0E\u6B63\u6587\u5E76\u6838\u5BF9\u4FDD\u5B58\u7ED3\u679C"),
    { ...execute8(selectZone, "\u9009\u62E9\u5E76\u6838\u5BF9\u672C\u6B21\u4E13\u533A\uFF0C\u9ED8\u8BA4\u6B65\u884C\u8857\u4E0B\u7684AI\u5DE5\u574A", "hupuZone"), timeout: 65e3 },
    { ...execute8(selectStatement2, "\u9009\u62E9\u5E16\u5B50\u7C7B\u578B\u548C\u5185\u5BB9\u58F0\u660E\uFF0C\u9ED8\u8BA4\u5185\u5BB9\u65E0\u9700\u6807\u6CE8"), timeout: 45e3 },
    execute8(verify2, "\u6838\u5BF9\u8D26\u53F7\u3001\u6587\u6848\u3001\u7D20\u6750\u3001\u4E13\u533A\u3001\u58F0\u660E\u53CA\u516C\u5F00\u53EF\u89C1\u8BBE\u7F6E"),
    {
      action: "activateAndWaitForResponse",
      target: { selector: selectors5.submit, text: "\u786E\u5B9A\u53D1\u5E03" },
      timeout: 12e4,
      description: "\u63D0\u4EA4\u4E00\u6B21\uFF0C\u53D1\u5E03\u540E\u505C\u7559\u5F53\u524D\u8BE6\u60C5\u9875\uFF1B\u7ED3\u679C\u672A\u786E\u8BA4\u65F6\u7ED3\u675F\u672C\u8F6E\uFF0C\u4E0D\u518D\u68C0\u67E5\u6216\u5207\u6362\u9875\u9762",
      params: {
        activation: "mouseClickWithFallback",
        customTarget: { disabledSelector: '.disabled, [disabled], [aria-disabled="true"]' },
        urlPattern: "https://bbs.hupu.com/pcmapi/pc/bbs/v1/createThread*",
        successPath: "msg",
        successEquals: "success",
        requiredPaths: ["data.tid"],
        saveAs: "publishReceipt",
        responseHandler: "hupu-publish"
      }
    }
  ];
  return {
    prepareVariables: (v) => prepareVariables8(kind, v),
    validateVariables: (v) => validateFiles6(kind, v),
    responseHandlers: { "hupu-publish": parsePublishReceipt8 },
    script: {
      id: `hupu-${kind}`,
      platform: "hupu",
      name: `\u864E\u6251 \xB7 ${video2 ? "\u53D1\u89C6\u9891" : "\u53D1\u5E16\u5B50"}`,
      taskName: `hupu_publish_${kind}`,
      description: `\u5148\u8BFB\u53D6dabi-publish\u6280\u80FD\u548Creferences/hupu.md\u3002${video2 ? "\u7528\u6237\u6CA1\u6709\u63D0\u4F9B\u89C6\u9891\u65F6\uFF0C\u6839\u636E\u5176\u63D0\u793A\u8BCD\u901A\u8FC7dabi-cli\u751F\u6210\u4E00\u4E2A\u89C6\u9891\u5E76\u4E0B\u8F7D\u4E3A\u771F\u5B9E\u672C\u673AMP4\uFF0C\u518D\u8FD0\u884C\uFF1B\u7528\u6237\u5DF2\u6709\u89C6\u9891\u76F4\u63A5\u4F7F\u7528\u539F\u6587\u4EF6\uFF0C\u4E0D\u91CD\u65B0\u751F\u6210\u6216\u8F6C\u7801\u3002\u6807\u9898\u548C\u7B80\u4ECB\u672A\u63D0\u4F9B\u65F6\uFF0C\u5148\u8BFB\u53D6\u5B9E\u9645\u89C6\u9891\uFF0C\u6839\u636E\u753B\u9762\u53CA\u53EF\u8BFB\u53D6\u7684\u5B57\u5E55\u3001\u97F3\u9891\u81EA\u52A8\u751F\u6210\u5E76\u4F20\u5165title\u548Ccontent\uFF1B\u7528\u6237\u5DF2\u63D0\u4F9B\u7684\u5B57\u6BB5\u4FDD\u7559\uFF0C\u4E0D\u80FD\u4EC5\u6839\u636E\u6587\u4EF6\u540D\u6216\u63D0\u793A\u8BCD\u7F16\u5199\u3002\u4E13\u533A\u3001\u5185\u5BB9\u58F0\u660E\u548C\u521B\u4F5C\u7C7B\u578B\u6CBF\u7528\u53D1\u5E16\u89C4\u5219\u3002" : "\u5E16\u5B50\u672A\u63D0\u4F9B\u914D\u56FE\u65F6\uFF0C\u9ED8\u8BA4\u6309\u672C\u6B21\u6807\u9898\u6B63\u6587\u7528dabi-cli\u751F\u6210\u4E00\u5F20\u56FE\u7247\uFF0C\u4E0B\u8F7D\u5E76\u68C0\u67E5\u540E\u4EE5\u5355\u5143\u7D20images\u6570\u7EC4\u968F\u5B8C\u6574\u6587\u6848\u53D1\u5E03\uFF0C\u56FE\u7247\u4F4D\u4E8E\u6B63\u6587\u4E2D\u95F4\u7684\u6BB5\u843D\u8FB9\u754C\u3002\u7528\u6237\u6307\u5B9A\u6210\u54C1\u56FE\u7247\u65F6\u76F4\u63A5\u6CBF\u7528\uFF0C\u660E\u786E\u7EAF\u6587\u5B57\u65F6\u4E0D\u751F\u6210\uFF1B\u751F\u6210\u6216\u4E0B\u8F7D\u5931\u8D25\u65F6\u505C\u6B62\uFF0C\u4E0D\u64C5\u81EA\u964D\u4E3A\u7EAF\u6587\u5B57\u3002"}\u9ED8\u8BA4\u4E13\u533A\u4E3A\u6B65\u884C\u8857\u4E0B\u7684AI\u5DE5\u574A\uFF0C\u5185\u5BB9\u58F0\u660E\u9009\u62E9none\uFF08\u5185\u5BB9\u65E0\u9700\u6807\u6CE8\uFF09\uFF0C\u4E0D\u56E0\u7D20\u6750\u6765\u6E90\u5207\u6362\u58F0\u660E\uFF0C\u4E0D\u81EA\u52A8\u6DFB\u52A0\u8BDD\u9898\u3002\u4E00\u6B21\u5B8C\u6210\u4E0A\u4F20\u3001\u586B\u5199\u3001\u5355\u6B21\u53D1\u5E03\u548C\u53D7\u7406\u786E\u8BA4\uFF1B\u6709\u6709\u6548\u53D7\u7406\u56DE\u6267\u5C31\u6309\u53D7\u7406\u7ED3\u679C\u56DE\u590D\u3002\u6CA1\u6709\u56DE\u6267\u65F6\u76F4\u63A5\u505C\u7559\u5F53\u524D\u8BE6\u60C5\u9875\u5E76\u7ED3\u675F\u672C\u8F6E\uFF0C\u4E0D\u518D\u8C03\u7528\u5DE5\u5177\u8BFB\u53D6\u3001\u622A\u56FE\u3001\u7B49\u5F85\u3001\u5237\u65B0\u6216\u5207\u6362\u9875\u9762\uFF0C\u4E0D\u8BBF\u95EE\u4E2A\u4EBA\u4E3B\u9875\u3001\u53D1\u5E16\u5217\u8868\u6216\u521B\u4F5C\u8005\u4E2D\u5FC3\uFF0C\u4E0D\u5F80\u8FD4\u8BE6\u60C5\u548C\u5217\u8868\uFF0C\u4E0D\u91CD\u65B0\u63D0\u4EA4\u3002\u4EC5\u6309\u5DF2\u6709\u8BC1\u636E\u8BF4\u660E\u7ED3\u679C\uFF0C\u4E0D\u4E3A\u786E\u8BA4\u53D1\u5E03\u800C\u8FFD\u52A0\u4EFB\u4F55\u64CD\u4F5C\u3002`,
      startUrl: `${startUrl3}?tabkey=${video2 ? "2" : "1"}`,
      merchantTargetPolicy: "none",
      dedupeWindowMs: 3e5,
      humanize: { typingSpeed: "normal", mouseSpeed: "normal", mistakeRate: 0, extraPauseRate: 0 },
      variables,
      steps
    }
  };
}
var hupuAutomations = ["post", "video"].map(create3);

// packages/dabi/dabi-publish/dayu/input.ts
var imageExtensions5 = [".jpg", ".jpeg", ".png", ".gif", ".bmp"];
var videoExtensions5 = [".3gp", ".avi", ".flv", ".mp4", ".mpg", ".asf", ".wmv", ".mkv", ".mov", ".ts", ".webm", ".mts"];
var sourceLabels = {
  none: "\u65E0\u9700\u6807\u6CE8",
  ai: "AI\u751F\u6210",
  fiction: "\u865A\u6784\u6F14\u7ECE",
  marketing: "\u8425\u9500\u4FE1\u606F",
  reprint: "\u8F6C\u8F7D",
  opinion: "\u4E2A\u4EBA\u89C2\u70B9",
  minor: "\u4E0D\u9002\u5B9C\u672A\u6210\u5E74\u4EBA"
};
var fail4 = (message) => {
  throw publishError("DAYU_INVALID_INPUT", message);
};
function titleLength3(value, kind) {
  const length = Array.from(value).reduce((total, char) => total + (char.codePointAt(0) <= 255 ? 0.5 : 1), 0);
  return kind === "image" ? Math.ceil(length) : length;
}
function splitArticleContent(content2) {
  const chars = Array.from(content2), middle = Math.ceil(chars.length / 2);
  const first = chars.findIndex((char) => char.trim()), last = chars.length - 1 - [...chars].reverse().findIndex((char) => char.trim());
  let position = middle;
  for (const boundary of [/\n/u, /[。！？!?；;]/u, /\s/u]) {
    let distance = Infinity;
    for (let index = first + 1; index <= last; index++) {
      if (boundary.test(chars[index - 1]) && Math.abs(index - middle) < distance) {
        position = index;
        distance = Math.abs(index - middle);
      }
    }
    if (distance !== Infinity) break;
  }
  return { before: chars.slice(0, position).join(""), after: chars.slice(position).join("") };
}
function resolveArticleAuthor(author, accountName) {
  const value = author === void 0 ? accountName : author;
  const name = typeof value === "string" ? value.trim() : "";
  const length = Array.from(name).reduce((total, char) => total + (char.codePointAt(0) <= 255 ? 0.5 : 1), 0);
  if (!name || /[\r\n\u0000]/u.test(name) || Math.ceil(length) > 10) {
    const error = new Error(author === void 0 ? "\u5F53\u524D\u8D26\u6237\u540D\u79F0\u4E0D\u7B26\u5408\u4F5C\u8005\u540D\u79F0\u8981\u6C42\uFF0C\u8BF7\u6307\u5B9A1\uFF5E10\u5B57\u7684\u4F5C\u8005\u540D\u79F0" : "\u4F5C\u8005\u540D\u79F0\u987B\u4E3A\u5355\u884C1\uFF5E10\u5B57\uFF0C\u82F1\u6587\u5B57\u7B26\u6309\u534A\u5B57\u8BA1\u7B97");
    Object.assign(error, { errorCode: "DAYU_INVALID_INPUT" });
    throw error;
  }
  return name;
}
function prepareVariables9(kind, input) {
  const allowed = kind === "image" ? ["title", "content", "images", "imageCount", "author", "statement", "sourceUrl", "mode"] : ["title", "content", "video", "cover", "fallbackCover", "category", "statement", "sourceUrl", "mode"];
  if (Object.keys(input).some((key) => !allowed.includes(key))) return fail4("\u5B58\u5728\u672A\u652F\u6301\u7684\u5927\u9C7C\u53F7\u53C2\u6570\uFF1B\u672C\u6B21\u53EA\u63A5\u5165\u5355\u6761\u7ACB\u5373\u53D1\u5E03");
  const mode = input.mode ?? "publish";
  if (mode !== "publish" && mode !== "preview") return fail4("\u5927\u9C7C\u53F7\u4EC5\u652F\u6301publish\u7ACB\u5373\u53D1\u8868\u6216preview\u53EA\u5230\u9884\u89C8\uFF1B\u4E0D\u81EA\u52A8\u89E3\u91CA\u5176\u4ED6\u6A21\u5F0F");
  const title4 = typeof input.title === "string" ? input.title.trim() : "";
  const length = titleLength3(title4, kind), maximum = kind === "image" ? 50 : 60;
  if (!title4 || /[\r\n\u0000]/u.test(title4) || length < 5 || length > maximum) return fail4(`\u5927\u9C7C\u53F7${kind === "image" ? "\u56FE\u6587" : "\u89C6\u9891"}\u6807\u9898\u987B\u4E3A\u5355\u884C5\uFF5E${maximum}\u5B57\uFF0C\u82F1\u6587\u5B57\u7B26\u6309\u534A\u5B57\u8BA1\u7B97\uFF1B\u4E0D\u4F1A\u622A\u65AD\u6807\u9898`);
  const content2 = input.content;
  if (typeof content2 !== "string" || content2.includes("\0") || content2.length > (kind === "image" ? 2e4 : 200) || kind === "image" && !content2.trim()) return fail4(kind === "image" ? "\u56FE\u6587\u6B63\u6587\u5FC5\u987B\u662F\u975E\u7A7A\u7EAF\u6587\u672C\uFF0C\u6700\u591A20000\u4E2A\u5B57\u7B26" : "\u8BF7\u5148\u6839\u636E\u672C\u6B21\u89C6\u9891\u753B\u9762\u3001\u5B57\u5E55\u548C\u53E3\u64AD\u751F\u621050\uFF5E100\u5B57\u7684\u7EAF\u6587\u672C\u7B80\u4ECB");
  if (kind === "video" && (Array.from(content2.trim()).length < 50 || Array.from(content2.trim()).length > 100)) return fail4("\u8BF7\u5148\u6839\u636E\u672C\u6B21\u89C6\u9891\u753B\u9762\u3001\u5B57\u5E55\u548C\u53E3\u64AD\u751F\u621050\uFF5E100\u5B57\u7684\u7B80\u4ECB\uFF0C\u4E0D\u4F7F\u7528\u6587\u4EF6\u540D\u6216\u5360\u4F4D\u6587\u5B57");
  const statement3 = input.statement ?? "none";
  if (typeof statement3 !== "string" || !Object.hasOwn(sourceLabels, statement3)) return fail4("\u4FE1\u606F\u6765\u6E90\u987B\u4E3Anone\u3001ai\u3001fiction\u3001marketing\u3001reprint\u3001opinion\u6216minor\uFF1B\u672C\u6D41\u7A0B\u9ED8\u8BA4\u4F7F\u7528\u65E0\u9700\u6807\u6CE8");
  const sourceUrl = input.sourceUrl ?? "";
  if (typeof sourceUrl !== "string") return fail4("\u539F\u6587\u94FE\u63A5\u5FC5\u987B\u662F\u5B8C\u6574\u7F51\u5740");
  if (statement3 === "reprint") {
    try {
      const url = new URL(sourceUrl);
      if (sourceUrl !== sourceUrl.trim() || !["https:", "http:"].includes(url.protocol) || url.username || url.password) return fail4("\u8F6C\u8F7D\u5185\u5BB9\u987B\u63D0\u4F9B\u4E0D\u542B\u8D26\u53F7\u5BC6\u7801\u7684http\u6216https\u539F\u6587\u94FE\u63A5");
    } catch {
      return fail4("\u8F6C\u8F7D\u5185\u5BB9\u987B\u63D0\u4F9B\u5B8C\u6574\u7684http\u6216https\u539F\u6587\u94FE\u63A5");
    }
  } else if (sourceUrl) return fail4("\u4EC5\u8F6C\u8F7D\u5185\u5BB9\u53EF\u4EE5\u586B\u5199\u539F\u6587\u94FE\u63A5");
  if (kind === "image") {
    if (input.author !== void 0) resolveArticleAuthor(input.author, void 0);
    if (input.imageCount !== void 0 && (typeof input.imageCount !== "number" || !Number.isInteger(input.imageCount) || input.imageCount < 1 || input.imageCount > 9)) return fail4("\u672C\u6B21\u56FE\u6587\u63A5\u5165\u652F\u63011\uFF5E9\u5F20\u56FE\u7247\uFF0C\u76EE\u6807\u5F20\u6570\u987B\u4E3A\u6574\u6570");
  } else if (input.category !== void 0 && input.category !== null && (typeof input.category !== "string" || !input.category.trim() || /[\r\n\u0000]/u.test(input.category))) return fail4("\u89C6\u9891\u5206\u7C7B\u987B\u4E3A\u9875\u9762\u5DF2\u6709\u5206\u7C7B\u7684\u51C6\u786E\u540D\u79F0\uFF0C\u7701\u7565\u65F6\u9ED8\u8BA4\u9009\u62E9\u5176\u4ED6");
  return {
    ...input,
    dayuKind: kind,
    title: title4,
    content: content2,
    statement: statement3,
    sourceUrl,
    sourceLabel: sourceLabels[statement3],
    mode,
    dayuPublish: mode === "publish",
    dayuPreviewOnly: mode === "preview",
    ...kind === "image" ? { dayuArticleLayout: splitArticleContent(content2), dayuCoverMode: "single", dayuCoverImageIndex: 0 } : {},
    ...kind === "image" && typeof input.author === "string" ? { author: input.author.trim() } : {},
    ...kind === "video" ? { category: typeof input.category === "string" ? input.category.trim() : "\u5176\u4ED6", dayuVideoCoverMode: "material", dayuCoverUpload: input.cover ?? input.fallbackCover } : {}
  };
}
function files(value, label, minimum, maximum, extensions) {
  if (!Array.isArray(value) || value.length < minimum || value.length > maximum || value.some((file2) => typeof file2 !== "string" || !file2.trim())) return fail4(`${label}\u987B\u63D0\u4F9B${minimum === maximum ? minimum : `${minimum}\uFF5E${maximum}`}\u4E2A\u672C\u673A\u6587\u4EF6\u7684\u7EDD\u5BF9\u8DEF\u5F84\u6570\u7EC4`);
  const paths = value, names3 = /* @__PURE__ */ new Set();
  for (const file2 of paths) {
    if (!/^(?:\/(?!\/)|[a-z]:[\\/])/iu.test(file2) || /[\u0000\r\n]/u.test(file2)) return fail4(`${label}\u987B\u4F7F\u7528\u672C\u673A\u771F\u5B9E\u7EDD\u5BF9\u8DEF\u5F84`);
    const name = file2.split(/[\\/]/u).at(-1), extension = name.match(/\.[^.]+$/u)?.[0].toLowerCase();
    if (!extension || !extensions.includes(extension)) return fail4(`${label}\u683C\u5F0F\u4E0D\u5728\u672C\u6B21\u652F\u6301\u8303\u56F4\u5185\uFF0C\u8BF7\u63D0\u4F9B${extensions.join("\u3001")}\u6587\u4EF6`);
    if (names3.has(name.toLowerCase())) return fail4(`${label}\u5B58\u5728\u91CD\u590D\u6587\u4EF6\u540D\uFF0C\u65E0\u6CD5\u53EF\u9760\u6838\u5BF9\u4E0A\u4F20\u987A\u5E8F`);
    names3.add(name.toLowerCase());
  }
  return paths;
}
function validateFiles7(kind, variables) {
  if (kind === "image") {
    if (variables.images === void 0 || variables.images === null || Array.isArray(variables.images) && !variables.images.length) {
      return fail4("\u56FE\u6587\u6B63\u6587\u9700\u8981\u914D\u56FE\uFF1B\u672A\u63D0\u4F9B\u56FE\u7247\u65F6\u8BF7\u5148\u6309\u672C\u6B21\u6807\u9898\u6B63\u6587\u751F\u62101\u5F20\u56FE\u7247\uFF0C\u53D6\u5F97\u771F\u5B9E\u672C\u673A\u8DEF\u5F84\u540E\u7EE7\u7EED");
    }
    const images2 = files(variables.images, "\u56FE\u6587\u56FE\u7247", 1, 9, imageExtensions5);
    if (variables.imageCount !== void 0 && variables.imageCount !== images2.length) return fail4(`\u76EE\u6807\u4E3A${variables.imageCount}\u5F20\u56FE\u7247\uFF0C\u5B9E\u9645\u63D0\u4F9B${images2.length}\u5F20\uFF1B\u8BF7\u6838\u5BF9\u672C\u6B21\u9009\u5B9A\u7D20\u6750\uFF0C\u4E0D\u8981\u4FEE\u6539\u76EE\u6807\u5F20\u6570\u7ED5\u8FC7\u68C0\u67E5`);
  } else {
    if (variables.video == null || Array.isArray(variables.video) && !variables.video.length) {
      return fail4("\u672A\u63D0\u4F9B\u89C6\u9891\u65F6\uFF0C\u8BF7\u5148\u7528\u73B0\u6709dabi-cli\u6309\u672C\u6B21\u4E3B\u9898\u751F\u6210\u4E00\u4E2A15\u79D2\u6A2A\u5C4FMP4\uFF0C\u786E\u8BA4\u5B8C\u6210\u5E76\u53D6\u5F97\u771F\u5B9E\u672C\u673A\u8DEF\u5F84\u540E\u518D\u4E0A\u4F20");
    }
    files(variables.video, "\u89C6\u9891", 1, 1, videoExtensions5);
    if (variables.cover == null && variables.fallbackCover == null) return fail4("\u8BF7\u5148\u6839\u636E\u5B9E\u9645\u89C6\u9891\u751F\u6210\u4E00\u5F20\u76F8\u5173\u5C01\u9762\uFF0C\u53D6\u5F97\u672C\u673A\u8DEF\u5F84\u540E\u4F20\u5165cover\uFF0C\u518D\u5728\u53D1\u5E03\u9875\u7D20\u6750\u5E93\u5F39\u7A97\u4E0A\u4F20\u5E76\u9009\u4E2D\uFF1B\u4E0D\u518D\u4F7F\u7528\u89C6\u9891\u622A\u56FE");
    if (variables.cover != null) files(variables.cover, "\u89C6\u9891\u5C01\u9762", 1, 1, imageExtensions5);
    if (variables.fallbackCover != null) files(variables.fallbackCover, "\u89C6\u9891\u5907\u7528\u5C01\u9762", 1, 1, imageExtensions5);
  }
}

// packages/dabi/dabi-publish/dayu/media.ts
function createMediaStateHelpers() {
  const processing = { phase: "processing" };
  const failed = (message) => ({ phase: "failed", errorCode: "DAYU_UPLOAD_UNCONFIRMED", message });
  function videoUploadState2(input) {
    if (input.failureText?.trim() || /上传失败|处理失败|转码失败|校验失败|请重新上传/u.test(input.statusText)) return failed("\u5927\u9C7C\u53F7\u672A\u80FD\u5B8C\u6210\u89C6\u9891\u4E0A\u4F20\u6216\u5904\u7406\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762\u63D0\u793A");
    if (!input.expectedFileName) return failed("\u672A\u80FD\u786E\u8BA4\u672C\u6B21\u89C6\u9891\u6587\u4EF6\uFF0C\u8BF7\u4FDD\u7559\u539F\u9875\u9762\u68C0\u67E5");
    const text5 = input.statusText.replace(/\s/gu, "");
    if (!text5.includes("\u89C6\u9891\u4E0A\u4F20\u6210\u529F\uFF0C\u5904\u7406\u4E2D") && !text5.includes("\u89C6\u9891\u4E0A\u4F20\u6210\u529F\uFF0C\u5904\u7406\u5B8C\u6210")) return processing;
    if (!input.actualFileName?.trim()) return processing;
    if (input.actualFileName !== input.expectedFileName) return failed("\u9875\u9762\u4E2D\u7684\u89C6\u9891\u4E0E\u672C\u6B21\u9009\u5B9A\u6587\u4EF6\u4E0D\u4E00\u81F4\uFF0C\u5C1A\u672A\u63D0\u4EA4");
    return { phase: "ready", media: { fileName: input.actualFileName } };
  }
  function imageUploadState2(input) {
    if (input.failureText?.trim()) return failed("\u5927\u9C7C\u53F7\u672A\u80FD\u5B8C\u6210\u56FE\u7247\u4E0A\u4F20\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762\u63D0\u793A");
    if (!input.expectedFileName) return failed("\u672A\u80FD\u786E\u8BA4\u672C\u6B21\u56FE\u7247\u6587\u4EF6\uFF0C\u8BF7\u4FDD\u7559\u539F\u9875\u9762\u68C0\u67E5");
    if (input.selected.length > 1) return failed("\u56FE\u7247\u9009\u62E9\u4E2D\u5305\u542B\u989D\u5916\u7D20\u6750\uFF0C\u8BF7\u4FDD\u7559\u539F\u9875\u9762\u6838\u5BF9\u672C\u6B21\u6587\u4EF6");
    if (input.pending || input.selected.length !== 1) return processing;
    const image2 = input.selected[0];
    if (image2.fileName !== input.expectedFileName) return failed("\u5F53\u524D\u9009\u4E2D\u7684\u56FE\u7247\u4E0E\u672C\u6B21\u6587\u4EF6\u4E0D\u4E00\u81F4\uFF0C\u5C1A\u672A\u63D0\u4EA4");
    let url;
    try {
      url = new URL(image2.url);
    } catch {
      return processing;
    }
    const serverUrl = ["https:", "http:"].includes(url.protocol) && url.hostname === "image.uc.cn" || url.origin === "https://mp.dayu.com" && url.pathname === "/dayu/image" && !!url.search;
    if (!serverUrl || url.username || url.password) return processing;
    if (!image2.complete || !Number.isFinite(image2.naturalWidth) || !Number.isFinite(image2.naturalHeight) || image2.naturalWidth <= 0 || image2.naturalHeight <= 0) return processing;
    return { phase: "ready", media: { ...image2 } };
  }
  return { videoUploadState: videoUploadState2, imageUploadState: imageUploadState2 };
}
var { videoUploadState, imageUploadState } = createMediaStateHelpers();

// packages/dabi/dabi-publish/dayu/browser.ts
var helpers3 = String.raw`
const media = (${createMediaStateHelpers.toString()})();
const resolveAuthor = (${resolveArticleAuthor.toString()});
const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
function fail(message, errorCode = 'DAYU_FORM_UNCONFIRMED') { throw Object.assign(new Error(message), { errorCode }); }
function visible(e) {
  if (!e || !e.isConnected) return false;
  const box = e.getBoundingClientRect(), style = e.ownerDocument.defaultView.getComputedStyle(e);
  return box.width > 0 && box.height > 0 && style.display !== 'none' && style.visibility !== 'hidden';
}
function one(selector, root = document, requireVisible = true) {
  const items = all(selector, root).filter(e => !requireVisible || visible(e));
  if (items.length !== 1) fail('大鱼号编辑区域尚未唯一就绪，请保留原页面检查');
  return items[0];
}
function button(text, root = document) {
  const items = all('button', root).filter(e => visible(e) && e.textContent.replace(/\s/g, '') === text);
  if (items.length !== 1 || items[0].disabled) fail('“' + text + '”按钮尚未就绪');
  return items[0];
}
function identity() {
  const name = one('.header-info .name').textContent.trim(), ids = new Set();
  for (const script of all('script:not([src])')) {
    for (const match of script.textContent.matchAll(/["']?wmid["']?\s*:\s*["']([a-f\d]{32})["']/g)) ids.add(match[1]);
  }
  if (!name || ids.size !== 1) fail('请先登录有发布权限的大鱼号账号', 'AUTH_REQUIRED');
  return { accountId: Array.from(ids)[0], accountName: name };
}
function owned() {
  const s = document.documentElement.__dabiDayu;
  if (!s || s.timeOrigin !== performance.timeOrigin || identity().accountId !== s.accountId
    || location.origin !== 'https://mp.dayu.com' || location.pathname !== s.pathname) fail('大鱼号账号或编辑页已变化，请保留本次原稿');
  if (component() !== s.vm) fail('本次发布表单已被替换，请保留原页面');
  return s;
}
// 仅由独立execute同步确认原生AI提示；后续等待只读，不留下任务结束后仍会点击的观察器。
function confirmAiNotice() {
  const s = owned(), vm = component();
  const popups = all('.widgets-pop').filter(visible).filter(e => e.querySelector('.w-confirm')
    || e.querySelector('.widgets-pop_header span')?.textContent.replace(/\s/g, '') === '疑似AI生成确认');
  if (!popups.length) return false;
  if (popups.length !== 1) fail('当前存在多个确认提示，请保留原页面检查');
  const popup = popups[0], title = popup.querySelector('.widgets-pop_header span')?.textContent.replace(/\s/g, '');
  if (title !== '疑似AI生成确认') fail('页面出现其他确认提示，请在原页面检查');
  const confirm = popup.querySelector('.w-confirm');
  if (!confirm) return true; // 原生标题先出现，正文和按钮在下一轮挂载。
  const text = confirm.querySelector('.w-confirm_content')?.textContent.replace(/[\s,，]/g, '');
  const buttons = all('button', confirm).filter(visible);
  if (text !== '内容疑似为AI生成将根据法律法规要求添加提示标识' || buttons.length !== 1
    || buttons[0].textContent.replace(/\s/g, '') !== '确定') fail('AI标识确认内容与已核对提示不一致，请保留原页面');
  if (vm.formData.draft_id || vm.formData.article_id) fail('当前稿件已进入保存或发表，不能补点确认');
  const uploads = Object.values(s.uploads || {}).filter(c => c.changes > 0 && !c.failure && c.files?.length);
  if (!uploads.length) fail('无法确认AI提示属于本次上传素材，请保留原页面');
  s.aiNotices ||= [];
  if (s.aiNotices.includes(popup) || buttons[0].disabled) return true;
  if (s.aiNotices.length >= uploads.reduce((count, c) => count + c.files.length, 0)) fail('AI标识确认重复出现，请保留原页面检查');
  s.aiNotices.push(popup); // 派发前固定本次提示，迟到回填不重复点击。
  buttons[0].click();
  return true;
}
function poll(read, message, timeout = 30000, stability = 0) {
  const deadline = Date.now() + timeout; let previous = '', since = 0;
  return new Promise((resolve, reject) => {
    function check() { try {
      owned(); const value = read(), key = value ? JSON.stringify(value) : '';
      if (key && key !== previous) { previous = key; since = Date.now(); }
      if (!key) { previous = ''; since = 0; }
      if (key && Date.now() - since >= stability) return resolve(value);
      if (Date.now() >= deadline) return reject(Object.assign(new Error(typeof message === 'function' ? message() : message), { errorCode: 'DAYU_FORM_UNCONFIRMED' }));
      setTimeout(check, 250);
    } catch (error) { reject(error); } } check();
  });
}
function setText(e, text) {
  const view = e.ownerDocument.defaultView;
  if (e.getAttribute('contenteditable') === 'true') e.textContent = text;
  else {
    const proto = e.tagName === 'TEXTAREA' ? view.HTMLTextAreaElement.prototype : view.HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(e, text);
  }
  e.dispatchEvent(new view.Event('input', { bubbles: true }));
  e.dispatchEvent(new view.Event('change', { bubbles: true }));
  e.dispatchEvent(new view.Event('blur', { bubbles: true }));
}
function articleBody() {
  const frame = one('.article-write_box-editor .edui-editor-iframeholder iframe', document, false);
  let body; try { body = frame.contentDocument?.body; } catch {}
  if (!body || body.getAttribute('contenteditable') !== 'true') fail('图文正文编辑器尚未就绪');
  return body;
}
function articleEditor() {
  const body = articleBody();
  if (window.art_cont?.body === body && typeof window.art_cont.setContent === 'function') return window.art_cont;
  const items = Object.values(window.UE?.instants || {}).filter(e => e.body === body && typeof e.setContent === 'function' && e.selection);
  if (items.length !== 1) fail('暂时无法确认当前图文编辑器，请保留原页面');
  return items[0];
}
function articleTextMatches(text, layout, body = articleBody()) {
  const lines = (layout ? [layout.before, layout.after] : [text]).flatMap(p => p.replace(/\r\n?/g, '\n').split('\n')).filter(line => line.trim());
  const paragraphs = Array.from(body.children).filter(e => e.textContent.trim());
  return paragraphs.length === lines.length && lines.every((line, i) => paragraphs[i].tagName === 'P' && paragraphs[i].textContent === line && !paragraphs[i].querySelector('img,video,audio'));
}
function articleImagePosition(layout, body = articleBody()) {
  const images = all('img', body);
  if (!layout || !images.length) return false;
  let zone = 'before'; const text = { before: '', between: '', after: '' };
  const walk = node => {
    if (node.nodeType === 1 && node.matches('p.imgbox_desc') && !node.textContent.trim()
      && !node.querySelector('img,video,audio,iframe,object,embed,table')) return;
    if (node === images[0]) zone = 'between';
    if (node.nodeType === 3) text[zone] += node.textContent;
    for (const child of node.childNodes) walk(child);
    if (node === images[images.length - 1]) zone = 'after';
  };
  walk(body);
  const clean = value => value.replace(/[\r\n]/g, '');
  return clean(text.before) === clean(layout.before) && clean(text.after) === clean(layout.after) && !text.between.trim();
}
function articleSaved(ctx) {
  const content = component().formData.content;
  if (typeof content !== 'string' || !content) return false;
  const saved = document.createElement('div'); saved.innerHTML = content;
  return articleTextMatches(ctx.content, ctx.dayuArticleLayout, saved) && articleImagePosition(ctx.dayuArticleLayout, saved)
    && all('img', saved).map(img => img.src).join('\n') === owned().images.join('\n');
}
function component() {
  const entries = all(location.pathname === '/dashboard/video/write' ? '.article-write_video-container' : '#title').filter(visible);
  if (entries.length !== 1) fail('未能确认当前发布表单，请保留原页面检查');
  const start = entries[0];
  const matches = new Set(), visited = new Set();
  // Vue keep-alive 的 DOM 标记可能属于包装组件，实际编辑器在其 $children 中。
  // 只接受仍挂载、包含当前入口的活动组件，不能选中缓存的其他稿件。
  function visit(vm, direct = false) {
    if (!vm || visited.has(vm) || vm._inactive === true || vm._isDestroyed) return;
    visited.add(vm);
    const el = vm.$el;
    if (!direct && (!el || !el.isConnected || !el.contains(start))) return;
    if (vm.formData && typeof vm.saveDraft === 'function' && typeof vm.submitArticle === 'function') matches.add(vm);
    for (const child of vm.$children || []) visit(child);
  }
  for (let e = start; e; e = e.parentElement) {
    visit(e.__vue__, true);
  }
  if (matches.size === 1) return Array.from(matches)[0];
  fail('未能确认当前发布表单，请保留原页面检查');
}
function dialog() { return one('.article-material-image-dialog'); }
function coverDialogVM() {
  const vm = one('.article-material-image-dialog_root').__vue__;
  if (!vm || !('curStep' in vm)) fail('正文封面选择器尚未就绪');
  return vm;
}
function serverImage(url) {
  try { const u = new URL(url, location.href); return !u.username && !u.password
    && (['https:', 'http:'].includes(u.protocol) && u.hostname === 'image.uc.cn' || u.origin === 'https://mp.dayu.com' && u.pathname === '/dayu/image' && !!u.search); } catch { return false; }
}
// 上传器的本次文件ID和可选服务端ID分别核对，不将文件ID冒充素材库记录。
function materialUploadMatches(cover, item, capture) {
  return !!item && !item.error && !item.uploading && String(item.id) === cover.id && item.filename === cover.fileName
    && cover.fileName === capture.files[0].name && cover.size === capture.files[0].size
    && String(item.image?.localid || '') === cover.serverId && serverImage(item.image?.url)
    && new URL(item.image.url, location.href).href === cover.url && (!cover.md5 || item.image.md5 === cover.md5);
}
// File可能经上传器/iframe包装；对象引用不同仍须逐字节确认，不能仅凭同名同大小放行。
async function materialFileMatches(uploadFile, file) {
  const source = uploadFile?.source?.source;
  if (!source || uploadFile.name !== file.name || uploadFile.size !== file.size || source.size !== file.size) return false;
  if (source === file) return true;
  if (typeof source.arrayBuffer !== 'function' || typeof file.arrayBuffer !== 'function') return false;
  const [a, b] = await Promise.all([source.arrayBuffer(), file.arrayBuffer()]);
  if (a.byteLength !== file.size || b.byteLength !== file.size) return false;
  const left = new Uint8Array(a), right = new Uint8Array(b);
  return left.every((value, index) => value === right[index]);
}
function imageReady(img) { return !!img && serverImage(img.src) && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0; }
// 手动替换平台已推荐的封面时，原生回调会保留替换来源，不能只接受manual。
function manualArticleCover(from) { return ['manual', 'auto_replaced', 'fallback_replaced'].includes(from); }
function bindUpload(input, paths, type) {
  const s = owned();
  if (input.disabled || input.files?.length) fail('上传区域已有素材，请保留原页面检查');
  for (const e of all('[data-dabi-dayu-upload]')) e.removeAttribute('data-dabi-dayu-upload');
  input.setAttribute('data-dabi-dayu-upload', type);
  const capture = { changes: 0, files: [], input, listener: null, expectedChanges: 1 };
  capture.listener = event => {
    const incoming = Array.from(input.files || []);
    capture.changes++; capture.files.push(...incoming);
    if (capture.changes !== 1 || incoming.length !== paths.length || incoming.some((f, i) => f.name !== paths[i].split(/[\\/]/).pop() || f.size <= 0)) capture.failure = '本次文件与上传选择不一致';
    if (type !== 'video' && capture.files.some(f => f.size > 5 * 1024 * 1024)) capture.failure = '图片单张不能超过5M';
    if (type === 'video' && capture.files.some(f => f.size > 10 * 1024 ** 3)) capture.failure = '视频文件不能超过10G';
    if (capture.failure) { event.preventDefault(); event.stopImmediatePropagation(); }
  };
  input.addEventListener('change', capture.listener, { capture: true });
  s.uploads[type] = capture;
}
function captured(type) {
  const value = owned().uploads[type];
  if (!value || value.changes !== value.expectedChanges || value.failure || !value.files.length) fail(value?.failure || '未能确认本次上传文件，请保留原页面', 'DAYU_UPLOAD_UNCONFIRMED');
  return value;
}
function releaseCapture(type) {
  const c = captured(type); c.input.removeEventListener('change', c.listener, true);
  c.input.removeAttribute('data-dabi-dayu-upload');
}
function immediate() {
  const options = all('.article-write_radio').filter(e => visible(e) && /^\s*定时发布/.test(e.textContent));
  if (options.length !== 1 || !options[0].querySelector(':scope > .w-radio')
    || options[0].querySelector(':scope > .w-radio').classList.contains('w-radio_checked')
    || all('.widgets-datepicker-m').some(visible)) fail('本次只支持立即发布，请核对原页面的定时设置');
}
function sourceInputs() {
  const groups = all('.ant-radio-group', component().$el).filter(e => visible(e)
    && all('input[type=radio]', e).some(input => input.value === '无需标注'));
  if (groups.length !== 1) fail('信息来源选项尚未唯一就绪，请检查平台提示');
  return all('input[type=radio]', groups[0]);
}
function sourceMatches(ctx) {
  const checked = sourceInputs().filter(e => e.checked);
  return checked.length === 1 && checked[0].value === sourceLabel(ctx);
}
function sourceLabel(ctx) {
  const vm = component();
  // 平台识别后强制锁定AI来源时保留原生结果，不改回无需标注。
  return ctx.sourceLabel === '无需标注' && vm.isAIGC === true && vm.formData.source_remark_detail?.type === 'AI生成'
    ? 'AI生成' : ctx.sourceLabel;
}
function originalLink() {
  const fields = all('.article-write_box-form-filed').filter(e => all('label', e).some(l => l.textContent.trim() === '原文链接'));
  return fields.flatMap(e => all('input[type=text]', e)).filter(visible);
}
function verifySource(ctx) {
  if (!sourceMatches(ctx)) fail('信息来源与本次选择不一致');
  const links = originalLink();
  if (ctx.statement === 'reprint' ? links.length !== 1 || links[0].value !== ctx.sourceUrl : links.length > 0) fail('原文链接与本次信息来源不一致');
  if (component().formData.source_remark_detail?.type !== sourceLabel(ctx)) fail('信息来源尚未保存到本次表单');
}
function verifyArticle(ctx, requireSaved = false) {
  const s = owned(), images = all('img', articleBody());
  if (one('#title').value !== ctx.title || !articleTextMatches(ctx.content, ctx.dayuArticleLayout) || !articleImagePosition(ctx.dayuArticleLayout)) fail('图文标题、正文或中部配图位置与本次内容不一致');
  // 原生saveDraft在发表/预览时才复制编辑器正文，提前要求表单副本一致会永久等待。
  if (requireSaved && !articleSaved(ctx)) fail('即将保存的正文或中部配图与本次内容不一致');
  if (!s.images || images.length !== ctx.images.length || s.images.length !== images.length
    || images.some((img, i) => !imageReady(img) || img.src !== s.images[i] || img.getAttribute('data-infoed') !== '1')) fail('正文图片尚未完整保存，请检查原页面');
  const cover = one('.article-write-article-cover_normal-item img');
  if (!imageReady(cover) || cover.src !== s.cover) fail('横版单封面尚未保存完成');
  const first = images[0], md5 = first?.getAttribute('data-md5'), f = component().formData;
  if (!md5 || md5 !== s.horizontalSource?.md5 || f.origin_cover_img !== md5
    || f.origin_cover_url !== s.horizontalOrigin || !manualArticleCover(f.cover_from) || f.cover_from !== s.horizontalFrom) fail('横版封面来源与本次正文首图不一致');
  const options = all('.article-write-article-cover_normal-option').filter(visible);
  if (options.filter(e => e.querySelector('.w-radio_checked') && e.textContent.trim() === '单封面').length !== 1) fail('图文封面方式与本次任务不一致');
  if (one('#author input').value !== resolveAuthor(ctx.author, s.accountName) || component().formData.author !== resolveAuthor(ctx.author, s.accountName)) fail('作者名称与本次填写不一致');
}
function videoResult() {
  const region = one('.article-write_video-container'), c = captured('video');
  const s = owned(), vm = component(), upload = vm.uploadVideoData, f = vm.formData;
  if (upload?.error || upload?.status === 0) fail('视频上传或处理失败，请保留原页面检查', 'DAYU_UPLOAD_UNCONFIRMED');
  const text = region.innerText || '';
  const failure = all('.w-message-error,.w-error,.upload-error,.article-write_video-container-error', region).filter(visible).map(e => e.textContent).join('');
  const result = media.videoUploadState({ statusText: text, expectedFileName: c.files[0].name,
    actualFileName: region.querySelector('.article-write_video-container-result-desc p span')?.textContent?.trim(), failureText: failure });
  if (result.phase === 'failed') fail(result.message, result.errorCode);
  if (!upload || upload.uploading || !f.videoId || !f.videoFileName) return null;
  // 官方videoConfirm成功后把文件名保存到formData，再由delUpload清空临时name/size。
  if (f.videoFileName !== c.files[0].name || upload.name && upload.name !== c.files[0].name
    || upload.size && upload.size !== c.files[0].size) fail('页面中的视频与本次选定文件不一致，尚未提交', 'DAYU_UPLOAD_UNCONFIRMED');
  if (s.video && (String(f.videoId) !== s.video.id || result.phase === 'ready' && result.media.fileName !== s.video.fileName || c.files[0].size !== s.video.size)) fail('本次视频已被替换，请保留原页面');
  return result.phase === 'ready' ? result.media : null;
}
function videoTitle() { return one('[contenteditable=true][placeholder="视频标题最少5个字"]'); }
function categoryField() {
  const fields = all('.w-form-field', component().$el).filter(e => visible(e) && all('label', e).some(l => {
    const label = l.cloneNode(true);
    for (const required of all('.article-write_box-form-filed-required', label)) required.remove();
    return label.textContent.trim() === '视频分类';
  }));
  if (fields.length !== 1) fail('视频分类尚未就绪'); return fields[0];
}
function categoryMatches(ctx) {
  const vm = component(), categories = Array.isArray(vm.categories)
    ? vm.categories.filter(c => c.text === ctx.category || c.label === ctx.category || c.name === ctx.category) : [];
  return one('.widgets-selects_container', categoryField()).textContent.trim() === ctx.category
    && categories.length === 1 && String(categories[0].value) === String(vm.formData.category);
}
function verifyVideo(ctx) {
  const s = owned();
  if (all('.widgets-pop,.article-material-image-dialog,.article-material-image-dialog_img').some(visible)) fail('视频封面或页面提示尚未完成，请保留原页面');
  if (!videoResult() || videoTitle().textContent !== ctx.title || one('.w-form-field textarea').value !== ctx.content) fail('视频、标题或简介与本次内容不一致');
  if (!categoryMatches(ctx)) fail('视频分类与本次选择不一致或尚未保存');
  const cover = one('#coverImg #form_main_cover_img');
  if (!imageReady(cover) || cover.src !== s.cover) fail('视频封面尚未完整保存');
  captured('cover'); const source = s.materialCoverSource, material = s.materialCover, f = component().formData;
  if (!source || !material || source.videoId !== String(f.videoId) || source.id !== material.id || source.md5 !== material.md5
    || source.url !== material.url || String(f.cover_from) !== '2' || f.keyframe_index || f.origin_cover_url !== source.originUrl) fail('视频封面来源与本次生成的图片不一致');
  if (all('.article-write_video-tags input').some(e => e.value.trim())) fail('视频页存在未指定标签，请保留原页面检查');
}
function verifyAll(ctx, requireSaved = false) {
  owned(); immediate(); verifySource(ctx);
  if (ctx.dayuKind === 'image') verifyArticle(ctx, requireSaved); else verifyVideo(ctx);
  const f = component().formData;
  if (f.title !== ctx.title || f.is_timed_release || f.article_activity_id || f.is_join_labor) fail('发布内容或附加设置尚未保存，请检查原页面');
}
`;
var fn2 = (body) => `function(ctx) { ${helpers3}
${body}
}`;

// packages/dabi/dabi-publish/dayu/preflight.ts
var checks = String.raw`
if (location.origin !== 'https://mp.dayu.com') fail('当前不是大鱼号编辑页', 'DAYU_PAGE_CHANGED');
const kind = ctx.dayuKind;
if (kind !== 'image' && kind !== 'video') fail('未能确认本次内容类型', 'DAYU_INVALID_INPUT');
const expected = kind === 'image' ? '/dashboard/article/write' : '/dashboard/video/write';
const query = new URLSearchParams(location.search);
if (location.pathname !== expected || location.hash || Array.from(query.keys()).some(k => !['spm', 'draft_id'].includes(k))) fail('当前不是新建或草稿编辑页面，请保留原页面', 'DAYU_PAGE_CHANGED');
const titles = all(kind === 'image' ? '#title' : '[contenteditable=true][placeholder="视频标题最少5个字"]').filter(visible);
const text = document.body?.innerText || '';
if (!titles.length && /您的入驻资料正在审核中，写文章功能暂未开通/.test(text)) fail('大鱼号入驻资料仍在审核，图文发布尚未开通，请等待账号审核完成', 'DAYU_PUBLISH_UNAVAILABLE');
if (!titles.length && /(?:入驻|账号|资料).{0,15}审核中|(?:视频|发布|写文章)功能暂未开通/.test(text)) fail('当前大鱼号尚未开通本次内容的发布权限', 'DAYU_PUBLISH_UNAVAILABLE');
if (!document.querySelector('.header-info .name')) fail('请先登录有发布权限的大鱼号账号', 'AUTH_REQUIRED');
const id = identity(), vm = component(), f = vm.formData;
if (f.article_id || f.content_id) fail('当前页面正在编辑已发表作品，不能按草稿清空', 'DAYU_PAGE_CHANGED');
if (f.article_category !== undefined && f.article_category !== (kind === 'image' ? 0 : 1)) fail('当前编辑器与本次内容类型不一致', 'DAYU_PAGE_CHANGED');
if (all('.article-material-image-dialog,.article-write-preview').some(visible)) fail('当前编辑页已有未完成操作，请保留原页面');
function hasDraft() {
  if (query.has('draft_id') || f.draft_id || f.title?.trim() || f.sub_title?.trim() || f.videoId || f.coverImg || f.vertical_cover_url
    || titles.some(e => (e.value || e.textContent || '').trim())
    || f.covers?.some(item => item.url) || f.is_timed_release || f.article_activity_id || f.is_join_labor) return true;
  if (kind === 'image') {
    articleEditor();
    return !!(articleBody().textContent.trim() || articleBody().querySelector('img,video,audio,iframe,object,table'));
  }
  return !!(titles.length || vm.uploadVideoData?.name || vm.uploadVideoData?.uploading
    || document.querySelector('.article-write_video-container-result-desc, #form_main_cover_img'));
}
`;
var waitEditorReady = fn2(String.raw`
const deadline = Date.now() + 25000;
return new Promise((resolve, reject) => {
  function check() {
    try {
      const vm = component();
      if (ctx.dayuKind === 'image') {
        articleEditor();
        if (vm.isReady !== true || vm.simpleModeChanging === true) throw new Error('正文编辑器仍在初始化');
      }
      resolve(true);
    }
    catch (error) { if (Date.now() >= deadline) reject(error); else setTimeout(check, 250); }
  }
  check();
});
`);
var clearExistingDraft = fn2(checks + String.raw`
if (document.documentElement.__dabiDayu) fail('本页已有发布任务，请保留当前素材，不重复清空');
if (document.documentElement.__dabiDayuClear) fail('本页草稿清空已发起，请等待原页面完成，不重复清空');
// 前一步已等待原生恢复及编辑器初始化完成；空白页跳过清空、确认和重载。
if (!hasDraft()) return null;
if (typeof vm.clearDraft !== 'function' || all('.widgets-pop').some(visible)) fail('当前草稿无法安全清空，请检查原页面');
const owner = { ...id, timeOrigin: performance.timeOrigin, kind, pathname: expected };
document.documentElement.__dabiDayuClear = { ...owner, vm };
vm.clearDraft();
return owner;
`);
var draftConfirmation = String.raw`
const owner = ctx.execute_dayuDraftClear, pending = document.documentElement.__dabiDayuClear;
if (!owner || !pending || pending.timeOrigin !== performance.timeOrigin || pending.accountId !== identity().accountId
  || pending.accountId !== owner.accountId || pending.kind !== ctx.dayuKind || pending.vm !== component()
  || location.origin !== 'https://mp.dayu.com' || location.pathname !== pending.pathname) fail('清空前账号或编辑页已变化，请保留原页面');
const popups = all('.widgets-pop').filter(visible);
if (popups.length !== 1) fail('未能唯一确认本页草稿清空提示');
const confirm = one('.w-confirm', popups[0]);
if (confirm.textContent.replace(/\s/g, '') !== '系统将清空本页内容，方便您的重新创作取消确定') fail('当前提示不是本页草稿清空确认，请保留原页面');
const target = button('确定', confirm);
`;
var markDraftConfirmation = fn2(draftConfirmation + String.raw`
target.setAttribute('data-dabi-dayu-clear', 'ready');
document.documentElement.setAttribute('data-dabi-dayu-clear-pending', 'true');
target.addEventListener('click', event => {
  try {
    ${draftConfirmation}
    if (event.currentTarget !== target) fail('本页草稿清空按钮已变化');
  } catch (error) { event.preventDefault(); event.stopImmediatePropagation(); throw error; }
}, { capture: true, once: true });
`);
var draftClearGuard = `function(candidate) { return (${fn2(String.raw`
try {
${draftConfirmation}
if (candidate !== target) fail('本页草稿清空按钮已变化');
return null;
} catch { return { errorCode: 'DAYU_FORM_UNCONFIRMED', message: '本页草稿清空确认已变化，请检查原页面' }; }
`)})({ dayuKind: document.documentElement.__dabiDayuClear?.kind, execute_dayuDraftClear: document.documentElement.__dabiDayuClear }); }`;
var inspectEditor = fn2(checks + String.raw`
if (ctx.execute_dayuDraftClear && (performance.timeOrigin === ctx.execute_dayuDraftClear.timeOrigin
  || id.accountId !== ctx.execute_dayuDraftClear.accountId)) fail('草稿清空后页面尚未重新就绪，请检查原页面');
if (hasDraft()) fail('新建页面仍有旧内容，请保留原页面检查', 'DAYU_EXISTING_DRAFT');
if (kind === 'image') {
  if (titles.length !== 1 || titles[0].value.trim() || articleBody().textContent.trim() || articleBody().querySelector('img,video,audio,iframe,object,table')) fail('当前图文已有正文或素材，请保留原稿', 'DAYU_EXISTING_DRAFT');
  articleEditor();
} else {
  if (titles.length || f.videoId || document.querySelector('.article-write_video-container-result-desc, #form_main_cover_img')) fail('当前视频页已有内容或素材，请保留原稿', 'DAYU_EXISTING_DRAFT');
  one('input[type=file][name=file]', document, false);
}
const owner = { ...id, timeOrigin: performance.timeOrigin, kind, pathname: expected };
document.documentElement.__dabiDayu = { ...owner, vm, mode: ctx.mode, uploads: {}, author: f.author, images: null, cover: null, expected: null };
// 上传首页还没有定时发布控件；完整表单出现后由 verifyAll 再核对。
if (kind === 'image') immediate();
return owner;
`);

// packages/dabi/dabi-publish/dayu/receipt.ts
function record13(value) {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
function identifier(value) {
  if (typeof value === "number") return Number.isSafeInteger(value) && value > 0 ? String(value) : void 0;
  return typeof value === "string" && /^[a-z\d_-]{1,128}$/iu.test(value) && !/^0+$/u.test(value) ? value : void 0;
}
function unknown3() {
  throw publishError("PUBLISH_RESULT_UNKNOWN", "\u672A\u80FD\u786E\u8BA4\u5927\u9C7C\u53F7\u53D1\u5E03\u7ED3\u679C\uFF0C\u8BF7\u5148\u6838\u5B9E\u539F\u9875\u9762\u548C\u4F5C\u54C1\u7BA1\u7406\uFF0C\u4E0D\u8981\u91CD\u590D\u53D1\u5E03");
}
function payload(receipt) {
  if (!receipt || !Number.isInteger(receipt.status) || receipt.status <= 0 || receipt.status >= 500) return unknown3();
  if ([401, 403].includes(receipt.status)) throw publishError("AUTH_REQUIRED", "\u5927\u9C7C\u53F7\u767B\u5F55\u6216\u6743\u9650\u72B6\u6001\u9700\u8981\u5904\u7406\uFF0C\u8BF7\u4FDD\u7559\u539F\u9875\u9762\u5E76\u6838\u5B9E\u672C\u6B21\u7ED3\u679C");
  if (receipt.status < 200 || receipt.status >= 300 || !record13(receipt.body)) return unknown3();
  const body = receipt.body;
  if (body.success === false) {
    if (record13(body.data) && body.data.content_id !== void 0) return unknown3();
    throw publishError("PUBLISH_REJECTED", "\u5927\u9C7C\u53F7\u672A\u53D7\u7406\u672C\u6B21\u64CD\u4F5C\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762\u63D0\u793A");
  }
  if (body.error || body.errors || body.code !== void 0 && body.code !== 0 || body.success !== void 0 && body.success !== true || !record13(body.data)) return unknown3();
  return body.data;
}
function parsePreviewReceipt(receipt) {
  const data = payload(receipt), draftId = identifier(data._id);
  if (!draftId) return unknown3();
  return { stage: "preview", draftId };
}
function parsePublishReceipt9(receipt) {
  const data = payload(receipt), contentId = identifier(data.content_id);
  if (!contentId) return unknown3();
  const draftId = identifier(data._id);
  if (data._id !== void 0 && !draftId) return unknown3();
  return { accepted: true, contentId, ...draftId ? { draftId } : {} };
}

// packages/dabi/dabi-publish/dayu/video.ts
function validateVideoMetadata(input) {
  const { width, height, duration, size } = input;
  const fail6 = (message) => {
    throw Object.assign(new Error(message), { errorCode: "DAYU_INVALID_MEDIA" });
  };
  if (![width, height, duration, size].every((n) => Number.isFinite(n) && n > 0)) fail6("\u65E0\u6CD5\u786E\u8BA4\u89C6\u9891\u5C3A\u5BF8\u3001\u65F6\u957F\u6216\u5927\u5C0F\uFF0C\u8BF7\u68C0\u67E5\u539F\u6587\u4EF6");
  if (duration < 5) fail6("\u5927\u9C7C\u53F7\u89C6\u9891\u81F3\u5C11\u9700\u89815\u79D2\uFF0C\u5F53\u524D\u7EA6" + duration.toFixed(2) + "\u79D2");
  const portrait = height > width, maximum = portrait ? 5 : 10;
  if (size > maximum * 1024 ** 3) fail6("\u5F53\u524D" + (portrait ? "\u7AD6\u5C4F" : "\u6A2A\u5C4F") + "\u89C6\u9891\u4E3A" + (size / 1024 ** 3).toFixed(2) + "G\uFF0C\u4E0D\u80FD\u8D85\u8FC7" + maximum + "G");
  if (portrait && duration > 1800) fail6("\u5F53\u524D\u7AD6\u5C4F\u89C6\u9891\u7EA6" + duration.toFixed(2) + "\u79D2\uFF0C\u4E0D\u80FD\u8D85\u8FC730\u5206\u949F");
}

// packages/dabi/dabi-publish/dayu/direct-publish.ts
function installDirectPublish(target, publisher, validate) {
  const originalSave = publisher.saveDraft, originalServer = publisher.saveDraftToServer, originalSubmit = publisher.onSubmit;
  let timer;
  let activated = false;
  const fail6 = () => {
    throw Object.assign(new Error("\u672C\u6B21\u76F4\u63A5\u53D1\u8868\u72B6\u6001\u5DF2\u53D8\u5316\uFF0C\u8BF7\u4FDD\u7559\u539F\u9875\u9762\u68C0\u67E5"), { errorCode: "DAYU_FORM_UNCONFIRMED" });
  };
  const cleanup = () => {
    target.removeEventListener("mousedown", activate, true);
    target.removeEventListener("click", activate, true);
    if (publisher.saveDraft === save) publisher.saveDraft = originalSave;
    if (publisher.saveDraftToServer === server) publisher.saveDraftToServer = originalServer;
    if (timer !== void 0) clearTimeout(timer);
  };
  const server = function(type) {
    if (this !== publisher || type !== 3) {
      cleanup();
      return fail6();
    }
    try {
      validate("before-save");
    } catch (error) {
      cleanup();
      throw error;
    }
    publisher.saveDraftToServer = originalServer;
    return originalServer.call(publisher, 4);
  };
  const save = function(event, type) {
    if (this !== publisher || type !== 3) {
      cleanup();
      return fail6();
    }
    publisher.saveDraft = originalSave;
    try {
      return Promise.resolve(originalSave.call(publisher, event, type)).finally(cleanup);
    } catch (error) {
      cleanup();
      throw error;
    }
  };
  const activate = (event) => {
    try {
      if (activated) {
        if (event.type === "mousedown") {
          event.preventDefault();
          event.stopImmediatePropagation();
        }
        return;
      }
      if (publisher.saveDraft !== originalSave || publisher.saveDraftToServer !== originalServer || publisher.onSubmit !== originalSubmit) fail6();
      validate("before-activation");
      activated = true;
      publisher.saveDraft = save;
      publisher.saveDraftToServer = server;
      if (timer !== void 0) clearTimeout(timer);
      timer = setTimeout(cleanup, 9e4);
      if (event.type === "click") originalSubmit.call(publisher, event);
    } catch (error) {
      event.preventDefault();
      event.stopImmediatePropagation();
      cleanup();
      throw error;
    }
  };
  timer = setTimeout(cleanup, 9e4);
  target.addEventListener("mousedown", activate, true);
  target.addEventListener("click", activate, true);
  return cleanup;
}

// packages/dabi/dabi-publish/dayu/page.ts
var fillArticle4 = fn2(String.raw`
owned();
const esc = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const editor = articleEditor();
if (!ctx.dayuArticleLayout || ctx.dayuArticleLayout.before + ctx.dayuArticleLayout.after !== ctx.content) fail('正文插图位置与本次完整内容不一致');
editor.setContent(ctx.dayuArticleLayout.before.replace(/\r\n?/g, '\n').split('\n').map(line => '<p>' + (line ? esc(line) : '<br>') + '</p>').join('') + '<p><br></p>');
setText(one('#title'), ctx.title);
setText(one('#author input'), resolveAuthor(ctx.author, owned().accountName));
`);
var openImages4 = fn2(String.raw`
owned();
if (!articleTextMatches(ctx.dayuArticleLayout.before) || all('img', articleBody()).length) fail('正文尚未完整填写或已有其他图片');
const editor = articleEditor(); editor.focus();
editor.selection.getRange().selectNodeContents(editor.body).collapse(false).select();
one('.edui-toolbar [datatitle="插入图片"]').click();
`);
var prepareImages2 = fn2(String.raw`
const d = dialog();
if (all('.article-material-localImage_list_item', d).length) fail('图片面板已有其他素材，请保留原页面');
const picker = coverDialogVM(), input = one('input[type=file]', d, false);
if (picker.coverImage || picker.currentTab !== 'local' || picker.maxSize !== 0 && picker.maxSize < ctx.images.length
  || ctx.images.length > 1 && !input.multiple) fail('当前不是可接收本次正文图片的上传面板');
d.setAttribute('data-dabi-dayu-dialog', 'images');
// 原生maxSize=0表示不限张数，但首图入列后不会再渲染添加入口。
// 必须使用初始multiple输入一次选择全部本次图片，不能循环向已移除的input注入。
bindUpload(input, ctx.images, 'images');
`);
var verifyImages = fn2(String.raw`
return poll(() => {
  captured('images'); const d = dialog();
  const errors = all('.article-material-localImage_list_item', d).filter(e => /上传失败|重新上传|超过5M|不支持|仅支持/.test(e.textContent));
  if (errors.length) fail('大鱼号图片上传失败，请检查本次素材', 'DAYU_UPLOAD_UNCONFIRMED');
  const selected = all('.article-material-localImage_list_item_chosen', d);
  if (selected.length > ctx.images.length) fail('图片面板包含额外素材');
  if (selected.length !== ctx.images.length) return false;
  const result = selected.map((item, i) => {
    const img = item.querySelector('img');
    return media.imageUploadState({ expectedFileName: ctx.images[i].split(/[\\/]/).pop(), pending: false,
      selected: img ? [{ fileName: item.querySelector('p')?.textContent?.trim() || '', url: img.src,
        complete: img.complete, naturalWidth: img.naturalWidth, naturalHeight: img.naturalHeight }] : [] });
  });
  for (const r of result) if (r.phase === 'failed') fail(r.message, r.errorCode);
  return result.every(r => r.phase === 'ready') ? result.map(r => r.media.url) : false;
}, '图片尚未全部上传成功，请保留原页面检查', 60000, 1500);
`);
var insertImages4 = fn2(String.raw`
captured('images'); const d = dialog(), s = owned();
const chosen = all('.article-material-localImage_list_item_chosen', d);
if (!ctx.execute_dayuUploadedImages || chosen.length !== ctx.images.length) fail('本次图片确认记录缺失');
const vm = all('.article-material-localImage', d).map(e => e.__vue__).find(e => Array.isArray(e?.chooseList));
if (!vm || !Array.isArray(vm.uploadingList) || vm.chooseList.length !== ctx.images.length
  || new Set(vm.chooseList.map(item => item.id)).size !== ctx.images.length) fail('图片选择顺序或服务端结果与本次任务不一致');
// chooseList按上传完成先后入列；原生localConfirm按uploadingList的原文件顺序输出。
const ordered = vm.uploadingList.filter(item => vm.chooseList.some(selected => selected.id === item.id));
if (ordered.length !== ctx.images.length || ordered.some((item, i) => item.filename !== ctx.images[i].split(/[\\/]/).pop()
  || item.error || item.uploading || item.image?.url !== ctx.execute_dayuUploadedImages[i])) fail('图片选择顺序或服务端结果与本次任务不一致');
s.uploadedImages = ctx.execute_dayuUploadedImages;
button('确认', d).click();
`);
var waitImages6 = fn2(String.raw`
return poll(() => {
  const s = owned();
  if (all('.article-material-image-dialog').some(visible)) return false;
  const images = all('img', articleBody());
  if (images.length > ctx.images.length) fail('正文包含额外图片');
  if (images.length !== ctx.images.length || images.some(img => !imageReady(img) || img.getAttribute('data-infoed') !== '1') || !articleTextMatches(ctx.dayuArticleLayout.before)) return false;
  const result = images.map(img => img.src); s.images = result; return result;
}, '图片尚未完整插入正文，请保留原页面', 60000, 3000).then(value => { releaseCapture('images'); return value; });
`);
var appendArticle = fn2(String.raw`
owned(); const editor = articleEditor();
if (!articleTextMatches(ctx.dayuArticleLayout.before) || !owned().images) fail('中部配图尚未完成，请保留原页面');
const esc = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
editor.focus(); editor.selection.getRange().selectNodeContents(editor.body).collapse(false).select();
editor.execCommand('inserthtml', ctx.dayuArticleLayout.after.replace(/\r\n?/g, '\n').split('\n').map(line => '<p>' + (line ? esc(line) : '<br>') + '</p>').join(''));
one('#title').focus();
`);
var waitArticle = fn2(String.raw`return poll(() => articleTextMatches(ctx.content, ctx.dayuArticleLayout) && articleImagePosition(ctx.dayuArticleLayout) && all('img', articleBody()).map(img => img.src).join('\n') === owned().images.join('\n'), '编辑器正文或中部配图与本次内容不一致', 30000, 3000);`);
var chooseSingleCover = fn2(String.raw`
owned();
const options = all('.article-write-article-cover_normal-option').filter(e => visible(e) && e.textContent.trim() === '单封面');
if (options.length !== 1) fail('未找到单封面设置');
const radio = options[0].querySelector('.w-radio');
if (!radio) fail('单封面选项尚未就绪');
if (!radio.classList.contains('w-radio_checked')) radio.click();
return poll(() => !component().formData.use_multi_cover && all('.article-write-article-cover_normal-item').filter(visible).length === 1
  && radio.classList.contains('w-radio_checked'), '横版单封面设置尚未保存', 30000, 500);
`);
var markArticleCover = fn2(String.raw`
const slots = all('.article-write-article-cover_normal-item').filter(visible);
if (slots.length !== 1) fail('单封面设置尚未回填');
for (const e of all('[data-dabi-dayu-cover-slot]')) e.removeAttribute('data-dabi-dayu-cover-slot');
slots[0].setAttribute('data-dabi-dayu-cover-slot', 'first');
owned().coverTarget = 'horizontal';
`);
var selectFirstCover = fn2(String.raw`
const s = owned(), vm = coverDialogVM(), picker = vm.$refs.img;
if (!picker || !Array.isArray(picker.dataList) || !Array.isArray(picker.chooseList)) fail('封面图片候选尚未就绪');
const original = all('img', articleBody())[ctx.dayuCoverImageIndex];
const md5 = original?.getAttribute('data-md5');
if (!original || !imageReady(original) || original.src !== s.images[ctx.dayuCoverImageIndex] || !md5) fail('未能确认本次正文首图的封面来源');
const choices = picker.dataList.filter(item => item.image?.md5 === md5 && serverImage(item.image.url));
if (choices.length !== 1 || picker.isDisabled(choices[0])) fail('正文首图不在可用封面候选中，请检查平台图片要求；不会改选其他图片');
for (const item of [...picker.chooseList]) picker.onChoose(item);
picker.onChoose(choices[0]);
if (picker.chooseList.length !== 1 || picker.chooseList[0] !== choices[0]) fail('未能唯一选中本次正文首图');
s.coverSelection = { md5, url: choices[0].image.url, target: s.coverTarget };
`);
var nextCover = fn2(String.raw`const s = owned(), d = dialog(), picker = coverDialogVM().$refs.img; if (!s.coverSelection || picker.chooseList.length !== 1 || picker.chooseList[0].image.md5 !== s.coverSelection.md5) fail('未能确认唯一的封面图片'); button('下一步', d).click();`);
var waitCrop2 = fn2(String.raw`
return poll(() => {
  const d = dialog(), images = all('.w-cropper_image', d).filter(visible);
  const buttons = all('button', d).filter(e => visible(e) && e.textContent.replace(/\s/g, '') === '保存');
  return images.length === 1 && images[0].complete && images[0].naturalWidth > 0 && buttons.length === 1 && !buttons[0].disabled;
}, '封面裁剪和保存按钮尚未就绪，请保留原页面', 60000);
`);
var saveCover = fn2(String.raw`
const s = owned(), d = dialog();
if (ctx.dayuKind === 'image') {
  const vm = coverDialogVM();
  if (vm.curStep !== 2 || vm.currentChooseImg !== s.coverSelection?.md5 || vm.currentChooseItem?.image?.url !== s.coverSelection?.url) fail('原生裁剪来源与本次正文首图不一致');
} else captured('cover');
if (!all('.w-cropper_image', d).some(img => img.complete && img.naturalWidth > 0)) fail('封面裁剪预览尚未就绪');
button('保存', d).click();
`);
var waitCover2 = fn2(String.raw`
let reason = '横版封面保存状态尚未稳定';
return poll(() => {
  if (all('.article-material-image-dialog').some(visible)) { reason = '封面裁剪窗口尚未关闭'; return false; }
  const images = all('.article-write-article-cover_normal-item img').filter(visible);
  if (images.length !== 1) { reason = '横版单封面尚未唯一回填'; return false; }
  if (!imageReady(images[0]) || new URL(images[0].src).hostname !== 'image.uc.cn') { reason = '横版封面图片尚未加载完成或地址未确认'; return false; }
  const s = owned(), f = component().formData;
  if (!s.coverSelection?.md5 || s.coverSelection.target !== 'horizontal' || f.origin_cover_img !== s.coverSelection.md5) { reason = '横版封面来源与本次选中的正文图片不一致'; return false; }
  if (!serverImage(f.origin_cover_url)) { reason = '横版封面原图地址尚未确认'; return false; }
  if (!manualArticleCover(f.cover_from)) { reason = '横版封面尚未确认使用本次手动裁剪结果'; return false; }
  if (f.coverImg !== images[0].src) { reason = '横版封面尚未完整回填到本次稿件'; return false; }
  reason = '横版封面保存状态尚未稳定';
  return { url: images[0].src, md5: f.origin_cover_img, originUrl: f.origin_cover_url, from: f.cover_from };
}, () => reason + '，请保留原页面', 60000, 2000).then(result => {
  const s = owned();
  s.horizontalSource = { ...s.coverSelection }; s.horizontalOrigin = result.originUrl; s.horizontalFrom = result.from;
  s.cover = result.url; return result.url;
});
`);
var prepareVideo = fn2(String.raw`bindUpload(one('input[type=file][name=file]', document, false), ctx.video, 'video');`);
var waitVideo5 = fn2(String.raw`
return poll(() => {
  const result = videoResult(), vm = component(), f = vm.formData, upload = vm.uploadVideoData;
  if (!result || !f.videoId || !upload || upload.uploading || upload.error) return false;
  const s = owned(), current = { id: String(f.videoId), fileName: result.fileName, size: captured('video').files[0].size };
  if (s.video && (s.video.id !== current.id || s.video.fileName !== current.fileName || s.video.size !== current.size)) fail('本次视频已被替换，请保留原页面');
  s.video = current;
  return s.video;
}, '尚未确认本次视频上传成功，请保留原页面检查', 480000, 1000);
`);
var checkVideoMetadata = fn2(String.raw`
const validateMetadata = (${validateVideoMetadata.toString()});
const s = owned(), file = captured('video').files[0];
return new Promise((resolve, reject) => {
  const video = document.createElement('video'), url = URL.createObjectURL(file);
  const done = () => { clearTimeout(timer); video.onloadedmetadata = null; video.onerror = null; video.removeAttribute('src'); video.load(); URL.revokeObjectURL(url); };
  const timer = setTimeout(() => { done(); reject(Object.assign(new Error('暂时无法读取本次视频的尺寸和时长，请保留原页面'), { errorCode: 'DAYU_INVALID_MEDIA' })); }, 15000);
  video.onloadedmetadata = () => { try {
    owned(); const width = video.videoWidth, height = video.videoHeight, duration = video.duration;
    validateMetadata({ width, height, duration, size: file.size });
    if (component().isMiniVideo?.()) fail('本次竖屏素材需要转到小视频编辑页，当前短视频能力尚不支持该跳转；请保留已上传视频，不要重复上传', 'DAYU_VIDEO_LAYOUT_UNSUPPORTED');
    const result = { width, height, duration, size: file.size }; s.metadata = result; done(); resolve(result);
  } catch (e) { done(); reject(e); } };
  video.onerror = () => { done(); reject(Object.assign(new Error('无法解码本次视频，请检查原文件'), { errorCode: 'DAYU_INVALID_MEDIA' })); };
  video.preload = 'metadata'; video.src = url;
});
`);
var fillVideo2 = fn2(String.raw`
const s = owned(); if (!s.metadata || !videoResult()) fail('视频素材尚未核对完成');
setText(videoTitle(), ctx.title); setText(one('.w-form-field textarea'), ctx.content);
`);
var openCategory2 = fn2(String.raw`
owned(); const field = categoryField(), trigger = one('.widgets-selects_container', field);
if (!all('a', field).some(visible)) trigger.click();
return poll(() => all('a', categoryField()).some(visible), '视频分类选项尚未展开，请保留原页面检查', 30000);
`);
var selectCategory = fn2(String.raw`
owned(); const field = categoryField(), links = all('a', field).filter(e => visible(e) && e.textContent.trim() === ctx.category);
if (links.length !== 1) fail('页面没有唯一匹配的“' + ctx.category + '”视频分类'); links[0].click();
return poll(() => categoryMatches(ctx), '视频分类尚未选中并保存，请保留原页面检查', 30000, 500);
`);
var chooseSource = fn2(String.raw`
owned(); const expected = sourceLabel(ctx), inputs = sourceInputs().filter(e => e.value === expected);
if (inputs.length !== 1 || inputs[0].disabled && !(component().isAIGC === true && expected === 'AI生成' && inputs[0].checked)) fail('本次信息来源不可选择，请检查平台提示');
const label = inputs[0].closest('label');
if (!visible(label) || label.textContent.trim() !== expected) fail('本次信息来源标签尚未就绪，请检查平台提示');
if (!inputs[0].checked) label.click();
return poll(() => sourceMatches(ctx) && component().formData.source_remark_detail?.type === sourceLabel(ctx),
  '信息来源尚未选中并保存，请检查平台提示', 30000, 500);
`);
var waitAiNotice = fn2(String.raw`
if (!confirmAiNotice()) return { confirmed: false };
return poll(() => !all('.widgets-pop').some(visible) && component().isAIGC === true
  && component().formData.source_remark_detail?.type === 'AI生成',
  'AI标识确认尚未完成，请保留原页面检查', 30000, 500);
`);
var fillOriginalLink = fn2(String.raw`
owned(); if (!sourceMatches(ctx)) fail('信息来源尚未选中');
if (ctx.statement === 'reprint') { const links = originalLink(); if (links.length !== 1) fail('转载原文链接输入尚未就绪'); setText(links[0], ctx.sourceUrl); }
`);
var verifyForm4 = fn2(String.raw`
const installDirect = (${installDirectPublish.toString()});
return poll(() => {
  const s = owned(); verifyAll(ctx);
  const vm = component(), f = vm.formData;
  if (ctx.dayuKind === 'video') {
    if (!s.video || String(f.videoId) !== s.video.id || f.sub_title !== ctx.content || f.coverImg !== s.cover) fail('视频表单尚未保存完整');
    if (!categoryMatches(ctx)) fail('视频分类尚未保存');
  } else if (f.coverImg !== s.cover || f.use_multi_cover) fail('图文横版单封面尚未保存到本次表单');
  if (f.draft_id || f.article_id) fail('当前表单已产生其他草稿，请保留原页面，不重复生成预览');
  s.expected = { title: ctx.title, content: ctx.content, images: ctx.images, sourceLabel: ctx.sourceLabel, sourceUrl: ctx.sourceUrl,
    statement: ctx.statement, author: ctx.author, dayuKind: ctx.dayuKind, category: ctx.category, dayuVideoCoverMode: ctx.dayuVideoCoverMode, dayuArticleLayout: ctx.dayuArticleLayout };
  const target = button(ctx.mode === 'preview' ? '预览' : '发表');
  for (const old of all('[data-dabi-dayu-submit]')) old.removeAttribute('data-dabi-dayu-submit');
  target.setAttribute('data-dabi-dayu-submit', 'ready');
  return { ready: true, mode: ctx.mode };
}, '大鱼号表单尚未完整保存，请保留原页面', 30000, 1500).then(result => {
  if (ctx.mode === 'publish') {
    const s = owned(), vm = component(), target = button('发表');
    if (typeof vm.saveDraftToServer !== 'function' || typeof vm.onSubmit !== 'function' || s.directPublishCleanup) fail('原生直接发表流程尚未就绪');
    s.directPublishCleanup = installDirect(target, vm, stage => {
      if (owned() !== s || s.mode !== 'publish' || !s.expected || vm.formData.draft_id || vm.formData.article_id) fail('本次直接发表稿件已变化');
      verifyAll(s.expected, stage === 'before-save');
    });
  }
  return result;
});
`);

// packages/dabi/dabi-publish/dayu/material.ts
var prepareMaterialCover = fn2(String.raw`
const s = owned(), vm = coverDialogVM();
if (!s.video || !videoResult() || vm.curStep !== 1 || !vm.coverImage || !vm.radioMode || vm.currentTab !== 'image'
  || vm.imageList !== false || typeof vm.onCurrentTabChange !== 'function') fail('当前不是本次视频的素材库封面弹窗');
if (s.coverPanel || s.materialCover) fail('本次封面已开始处理，不重复上传');
s.coverPanel = vm;
vm.onCurrentTabChange('local');
`);
var prepareMaterialUpload = fn2(String.raw`
const s = owned(), vm = coverDialogVM(), local = vm.$refs.local;
if (vm !== s.coverPanel || vm.curStep !== 1 || vm.currentTab !== 'local' || !local || !Array.isArray(local.uploadingList)
  || !Array.isArray(local.chooseList) || local.uploadingList.length || local.chooseList.length) fail('封面上传视图已有其他素材，请保留原页面');
if (!local.uploader || typeof local.uploader.getFile !== 'function') fail('本次封面上传入口尚未就绪');
// 平台首图入列后会重建local.uploader；旧文件仍归属上传前的实例，必须在派发前固定。
s.coverUpload = { local, uploader: local.uploader };
bindUpload(one('.article-material-localImage input[type=file]', dialog(), false), ctx.dayuCoverUpload, 'cover');
`);
var waitMaterialUpload = fn2(String.raw`
let evidence;
return poll(() => {
  const s = owned(), capture = captured('cover'), vm = coverDialogVM(), local = vm.$refs.local, upload = s.coverUpload;
  if (vm !== s.coverPanel || vm.curStep !== 1 || vm.currentTab !== 'local' || !local || upload?.local !== local) fail('本次封面上传弹窗已变化');
  if (local.uploadingList.some(item => item.error)) fail('本次封面上传失败，请检查平台提示', 'DAYU_UPLOAD_UNCONFIRMED');
  if (local.uploadingList.length > 1 || local.chooseList.length > 1) fail('封面上传视图包含额外图片');
  if (local.uploadingList.length !== 1 || local.chooseList.length !== 1) return false;
  const item = local.uploadingList[0], file = capture.files[0];
  if (item.uploading) return false;
  if (item.filename !== file.name || !item.id) fail('封面上传记录与本次文件不一致，请保留原页面', 'DAYU_UPLOAD_UNCONFIRMED');
  const uploadFile = upload.uploader.getFile(item.id);
  if (!serverImage(item.image?.url)) fail('封面图片来源未能确认，请保留原页面检查', 'DAYU_UPLOAD_UNCONFIRMED');
  const images = all('.article-material-localImage_list_item_chosen img', dialog()).filter(img => img.src === new URL(item.image.url, location.href).href && imageReady(img));
  if (images.length !== 1) return false;
  const cover = { accountId: s.accountId, videoId: s.video.id, id: String(item.id), serverId: String(item.image.localid || ''), url: new URL(item.image.url, location.href).href,
    md5: item.image.md5 || null, fileName: file.name, size: file.size };
  if (!materialUploadMatches(cover, local.chooseList[0], capture)) fail('封面上传记录与本次文件不一致，请保留原页面', 'DAYU_UPLOAD_UNCONFIRMED');
  evidence = { s, vm, local, upload, item, uploadFile, file }; return cover;
}, '本次封面尚未上传完成，请保留原页面，不要重复上传', 60000, 1000).then(async cover => {
  const { s, vm, local, upload, item, uploadFile, file } = evidence;
  if (!await materialFileMatches(uploadFile, file)) fail('封面上传记录与本次文件不一致，请保留原页面', 'DAYU_UPLOAD_UNCONFIRMED');
  // 文件读取可能跨越异步更新，提交核对结果前再检查同一页面、上传器及已选记录。
  const capture = captured('cover');
  if (owned() !== s || coverDialogVM() !== vm || vm !== s.coverPanel || vm.curStep !== 1 || vm.currentTab !== 'local'
    || vm.$refs.local !== local || String(component().formData.videoId) !== cover.videoId || capture.files[0] !== file
    || local.uploadingList.length !== 1 || local.uploadingList[0] !== item || local.chooseList.length !== 1
    || s.coverUpload !== upload || upload.uploader.getFile(item.id) !== uploadFile || !materialUploadMatches(cover, item, capture)
    || !materialUploadMatches(cover, local.chooseList[0], capture)) fail('本次封面上传记录已变化，请保留原页面', 'DAYU_UPLOAD_UNCONFIRMED');
  s.uploadedCoverItem = item; s.materialCover = cover; s.videoCoverMode = 'material'; return cover;
});
`);
var confirmMaterialCover = fn2(String.raw`
const s = owned(), capture = captured('cover'), cover = s.materialCover, item = s.uploadedCoverItem, vm = coverDialogVM();
if (!cover || vm !== s.coverPanel || vm.curStep !== 1 || vm.currentTab !== 'local' || String(component().formData.videoId) !== cover.videoId
  || vm.$refs.local.chooseList.length !== 1 || !materialUploadMatches(cover, vm.$refs.local.chooseList[0], capture) || !materialUploadMatches(cover, item, capture)) fail('本次封面上传记录已变化，不能继续选图');
releaseCapture('cover');
if (item.isAIGCFile === true && component().isAIGC !== true) {
  if (typeof component().showAIConfirm !== 'function') fail('平台封面标识确认尚未就绪，请保留原页面');
  component().showAIConfirm();
}
`);
var selectMaterialCover = fn2(String.raw`
const s = owned(), cover = s.materialCover, vm = coverDialogVM(), local = vm.$refs.local, item = s.uploadedCoverItem;
if (!cover || vm !== s.coverPanel || String(component().formData.videoId) !== cover.videoId || vm.curStep !== 1 || !vm.coverImage
  || !vm.radioMode || vm.currentTab !== 'local' || !local || local.uploadingList.length !== 1 || local.uploadingList[0] !== item
  || local.chooseList.length !== 1 || !materialUploadMatches(cover, local.chooseList[0], captured('cover')) || local.uploading || item.error || item.uploading
  || !materialUploadMatches(cover, item, captured('cover')) || local.isDisabled(item)) fail('未能唯一确认本次已选封面，请保留原页面');
s.materialCoverSelection = { ...cover };
button('下一步', dialog()).click();
return true;
`);
var saveMaterialCover = fn2(String.raw`
const s = owned(), chosen = s.materialCoverSelection, vm = coverDialogVM(), item = s.uploadedCoverItem;
if (!chosen || vm !== s.coverPanel || String(component().formData.videoId) !== chosen.videoId || vm.curStep !== 2 || vm.currentTab !== 'local'
  || !materialUploadMatches(chosen, item, captured('cover')) || vm.$refs.cropper?.imageSrc !== chosen.url) fail('封面裁剪来源与本次生成的图片不一致');
const crop = one('.article-material-image-dialog_img .w-cropper_image');
if (!imageReady(crop)) fail('本次封面裁剪预览尚未就绪');
button('保存', dialog()).click();
`);
var waitMaterialCover = fn2(String.raw`
return poll(() => {
  const s = owned(), chosen = s.materialCoverSelection, f = component().formData;
  if (!chosen || String(f.videoId) !== chosen.videoId) fail('本次视频已变化，不能使用其他视频的封面');
  if (all('.article-material-image-dialog_root,.widgets-pop').some(visible)) return false;
  const images = all('#coverImg #form_main_cover_img').filter(visible);
  if (images.length !== 1 || !imageReady(images[0]) || f.coverImg !== images[0].src || String(f.cover_from) !== '2' || f.keyframe_index
    || typeof f.origin_cover_url !== 'string' || f.origin_cover_url && !serverImage(f.origin_cover_url)) return false;
  captured('cover'); s.cover = images[0].src; s.materialCoverSource = { ...chosen, originUrl: f.origin_cover_url };
  return { id: chosen.id, videoId: chosen.videoId, cover: s.cover };
}, '本次封面尚未保存完成，请保留原页面', 60000, 2000);
`);

// packages/dabi/dabi-publish/dayu/index.ts
var execute9 = (fn4, description, saveAs, timeout = 3e4) => ({
  action: "execute",
  description,
  params: { fn: fn4, ...saveAs ? { saveAs } : {} },
  timeout
});
var wait6 = (selector, description) => ({ action: "waitForElement", target: { selector }, description, timeout: 3e4 });
var sourceSteps = () => [
  execute9(chooseSource, "\u9009\u62E9\u5E76\u6838\u5BF9\u4FE1\u606F\u6765\u6E90\uFF0C\u9ED8\u8BA4\u65E0\u9700\u6807\u6CE8", void 0, 35e3),
  execute9(fillOriginalLink, "\u6309\u8F6C\u8F7D\u6765\u6E90\u6761\u4EF6\u586B\u5199\u539F\u6587\u94FE\u63A5")
];
var coverSteps = () => [
  execute9(waitAiNotice, "\u786E\u8BA4\u5E73\u53F0AI\u6807\u8BC6\u63D0\u793A\u5E76\u4FDD\u7559\u6765\u6E90"),
  execute9(markArticleCover, "\u5B9A\u4F4D\u5355\u5F20\u6A2A\u7248\u5C01\u9762\u5165\u53E3"),
  {
    action: "click",
    hoverTarget: { selector: "[data-dabi-dayu-cover-slot]" },
    target: { selector: "[data-dabi-dayu-cover-slot] button", text: "\u4ECE\u6B63\u6587\u4E2D\u9009\u62E9" },
    description: "\u4ECE\u672C\u6B21\u6B63\u6587\u56FE\u7247\u4E2D\u8BBE\u7F6E\u5C01\u9762"
  },
  wait6(".article-material-image_image-choose img", "\u7B49\u5F85\u6B63\u6587\u56FE\u7247\u8FDB\u5165\u5C01\u9762\u5019\u9009"),
  execute9(selectFirstCover, "\u9009\u62E9\u672C\u6B21\u6B63\u6587\u7684\u7B2C\u4E00\u5F20\u914D\u56FE"),
  execute9(nextCover, "\u786E\u8BA4\u672C\u6B21\u5C01\u9762\u6765\u6E90\u5E76\u8FDB\u5165\u539F\u751F\u88C1\u526A"),
  wait6(".article-material-image-dialog_img .w-cropper_image", "\u7B49\u5F85\u5C01\u9762\u88C1\u526A\u9884\u89C8"),
  execute9(waitCrop2, "\u7B49\u5F85\u5F53\u524D\u5C01\u9762\u5904\u7406\u5B8C\u6210\u53CA\u4FDD\u5B58\u6309\u94AE\u5C31\u7EEA", void 0, 65e3),
  execute9(saveCover, "\u4FDD\u5B58\u5F53\u524D\u539F\u751F\u88C1\u526A\u7ED3\u679C"),
  execute9(waitCover2, "\u6838\u5BF9\u6A2A\u7248\u5355\u5C01\u9762\u4FDD\u5B58\u5B8C\u6210", void 0, 65e3)
];
function create4(kind) {
  const image2 = kind === "image";
  const variables = [
    { key: "title", type: "text", label: image2 ? "\u5B8C\u6574\u4E2D\u6587\u6807\u9898\uFF0C\u6700\u5C115\u5B57\u3001\u6700\u591A50\u5B57\uFF0C\u82F1\u6587\u6309\u534A\u5B57\u8BA1\u6570\uFF1B\u4E0D\u622A\u65AD" : "\u5148\u6839\u636E\u5B9E\u9645\u89C6\u9891\u753B\u9762\u3001\u5B57\u5E55\u548C\u53E3\u64AD\u751F\u6210\u6807\u9898\uFF0C5\uFF5E60\u5B57\uFF1B\u4E0D\u4F7F\u7528\u6587\u4EF6\u540D\uFF0C\u4E0D\u622A\u65AD" },
    { key: "content", type: "textarea", label: image2 ? "\u5B8C\u6574\u7EAF\u6587\u672C\u6B63\u6587\uFF0C\u6700\u591A20000\u5B57\u7B26\uFF1B\u4FDD\u7559\u6BB5\u843D\uFF0C\u4E2D\u90E8\u63D2\u5165\u672C\u6B21\u914D\u56FE" : "\u5148\u6839\u636E\u672C\u6B21\u89C6\u9891\u753B\u9762\u3001\u5B57\u5E55\u548C\u53E3\u64AD\u751F\u621050\uFF5E100\u5B57\u7B80\u4ECB\uFF1B\u4E0D\u6CBF\u7528\u4E0A\u4F20\u5668\u9ED8\u8BA4\u6587\u4EF6\u540D" },
    ...image2 ? [
      { key: "images", type: "files", label: "1\uFF5E9\u5F20\u672C\u673A\u56FE\u7247\uFF0C\u539F\u987A\u5E8F\uFF0C\u6BCF\u5F20\u22645M\uFF1B\u9ED8\u8BA41\u5F20\uFF0C\u65E0\u56FE\u65F6\u5148\u751F\u6210\u672C\u6B21\u4E3B\u9898\u914D\u56FE", accept: imageExtensions5.join(",") },
      { key: "imageCount", type: "number", label: "\u53EF\u9009\u76EE\u6807\u56FE\u7247\u6570\u91CF\uFF0C\u4F20\u5165\u65F6\u987B\u4E0E\u5B9E\u9645\u6587\u4EF6\u6570\u4E00\u81F4" },
      { key: "author", type: "text", label: "\u7701\u7565\u65F6\u7528\u5F53\u524D\u8D26\u53F7\u540D\u79F0\uFF0C1\uFF5E10\u5B57\uFF1B\u53EA\u586B\u5199\u672C\u7A3F\u4F5C\u8005\uFF0C\u4E0D\u8BBE\u7F6E\u5168\u5C40\u9ED8\u8BA4" }
    ] : [
      { key: "video", type: "files", label: "\u4E00\u4E2A\u672C\u673A\u5B8C\u6574\u89C6\u9891\uFF1B\u672A\u63D0\u4F9B\u65F6\u5148\u7528\u73B0\u6709dabi-cli\u751F\u621015\u79D2\u6A2A\u5C4FMP4\u3002\u6A2A\u5C4F\u226410G\u3001\u5EFA\u8BAE\u226515\u79D2\uFF0C\u7AD6\u5C4F\u22645G\u4E14\u226430\u5206\u949F\uFF1B\u9700\u8DF3\u8F6C\u5C0F\u89C6\u9891\u9875\u7684\u7D20\u6750\u6682\u4E0D\u652F\u6301", accept: videoExtensions5.join(",") },
      { key: "cover", type: "files", label: "\u672C\u6B21\u751F\u6210\u6216\u6307\u5B9A\u7684\u4E00\u5F20\u672C\u673A\u5C01\u9762\uFF0C\u5728\u53D1\u5E03\u9875\u7D20\u6750\u5E93\u5F39\u7A97\u4E0A\u4F20\u5E76\u9009\u4E2D\u3001\u88C1\u526A\uFF0C\u6BCF\u5F20\u22645M", accept: imageExtensions5.join(",") },
      { key: "fallbackCover", type: "files", label: "\u517C\u5BB9\u65E7\u5C01\u9762\u53C2\u6570\uFF1B\u6CA1\u6709cover\u65F6\u4F5C\u4E3A\u672C\u6B21\u7D20\u6750\u5E93\u5C01\u9762\uFF0C\u4E0D\u518D\u7B49\u5F85\u89C6\u9891\u622A\u56FE", accept: imageExtensions5.join(",") },
      { key: "category", type: "text", default: "\u5176\u4ED6", label: "\u89C6\u9891\u5206\u7C7B\u9ED8\u8BA4\u5176\u4ED6\uFF1B\u6307\u5B9A\u65F6\u987B\u4E0E\u9875\u9762\u73B0\u6709\u5206\u7C7B\u51C6\u786E\u5339\u914D" }
    ],
    { key: "statement", type: "text", default: "none", label: "\u672C\u6D41\u7A0B\u4F7F\u7528none\uFF08\u65E0\u9700\u6807\u6CE8\uFF09\uFF1B\u5176\u4ED6\u6765\u6E90\u4EC5\u7528\u6237\u660E\u786E\u8981\u6C42\u65F6\u6309\u5E73\u53F0\u9009\u9879\u586B\u5199" },
    { key: "sourceUrl", type: "text", label: "\u4EC5\u8F6C\u8F7D\u6765\u6E90\u65F6\u63D0\u4F9B\u5B8C\u6574\u539F\u6587\u94FE\u63A5\uFF0C\u5176\u4F59\u7559\u7A7A" },
    { key: "mode", type: "select", default: "publish", label: "\u6267\u884C\u5230\u7ACB\u5373\u53D1\u8868\uFF0C\u6216\u6309\u7528\u6237\u8981\u6C42\u53EA\u5230\u9884\u89C8", options: [{ value: "publish", label: "\u76F4\u63A5\u53D1\u8868\uFF0C\u4E0D\u9884\u89C8" }, { value: "preview", label: "\u53EA\u5230\u9884\u89C8\uFF0C\u4E0D\u53D1\u8868" }] }
  ];
  const steps = [
    wait6(image2 ? "#title" : ".article-write_video-container", "\u7B49\u5F85\u5927\u9C7C\u53F7\u7F16\u8F91\u5165\u53E3"),
    execute9(waitEditorReady, "\u7B49\u5F85\u539F\u751F\u7F16\u8F91\u5668\u53CA\u8349\u7A3F\u6062\u590D\u5C31\u7EEA"),
    execute9(clearExistingDraft, "\u68C0\u6D4B\u672C\u9875\u8349\u7A3F\uFF0C\u4EC5\u6709\u8349\u7A3F\u65F6\u6E05\u7A7A", "dayuDraftClear"),
    { ...execute9(markDraftConfirmation, "\u6838\u5BF9\u672C\u9875\u8349\u7A3F\u6E05\u7A7A\u786E\u8BA4"), when: "execute_dayuDraftClear" },
    {
      action: "click",
      when: "execute_dayuDraftClear",
      retry: 0,
      target: { selector: 'button[data-dabi-dayu-clear="ready"]', text: "\u786E\u5B9A" },
      timeout: 3e4,
      description: "\u6838\u5BF9\u672C\u9875\u8349\u7A3F\u63D0\u793A\u540E\u786E\u8BA4\u6E05\u7A7A\u4E00\u6B21"
    },
    { ...wait6(`html:not([data-dabi-dayu-clear-pending]) ${image2 ? "#title" : ".article-write_video-container"}`, "\u7B49\u5F85\u6E05\u7A7A\u540E\u7684\u65B0\u9875\u9762\u7F16\u8F91\u5165\u53E3"), when: "execute_dayuDraftClear" },
    { ...execute9(waitEditorReady, "\u7B49\u5F85\u6E05\u7A7A\u540E\u7684\u539F\u751F\u7F16\u8F91\u5668\u5C31\u7EEA"), when: "execute_dayuDraftClear" },
    execute9(inspectEditor, "\u6838\u5BF9\u8D26\u53F7\u8D44\u683C\u53CA\u7A7A\u767D\u65B0\u5EFA\u9875\u9762", "dayuPage"),
    ...image2 ? [
      ...sourceSteps(),
      execute9(chooseSingleCover, "\u9009\u62E9\u5E76\u6838\u5BF9\u6A2A\u7248\u5355\u5C01\u9762"),
      execute9(fillArticle4, "\u586B\u5199\u524D\u534A\u6B63\u6587\u3001\u5B8C\u6574\u6807\u9898\u548C\u672C\u7A3F\u4F5C\u8005"),
      execute9(openImages4, "\u5728\u6B63\u6587\u4E2D\u90E8\u6253\u5F00\u672C\u5730\u56FE\u7247\u4E0A\u4F20\u9762\u677F"),
      wait6(".article-material-localImage input[type=file]", "\u7B49\u5F85\u672C\u673A\u56FE\u7247\u4E0A\u4F20\u5165\u53E3"),
      execute9(prepareImages2, "\u6838\u5BF9\u7A7A\u767D\u56FE\u7247\u5217\u8868\u5E76\u56FA\u5B9A\u672C\u6B21\u6587\u4EF6\u987A\u5E8F"),
      { action: "upload", inputSelector: '[data-dabi-dayu-upload="images"]', value: "{{images}}", description: "\u4E00\u6B21\u9009\u62E9\u672C\u6B21\u6B63\u6587\u56FE\u7247\uFF0C\u7B49\u5F85\u5168\u90E8\u4E0A\u4F20\u5B8C\u6210", params: { verify: {
        dispatchMode: "batch",
        mediaType: "image",
        allowedExtensions: [...imageExtensions5],
        maxFiles: 9,
        uploadedSelector: '[data-dabi-dayu-dialog="images"] .article-material-localImage_list_item_chosen img',
        pendingSelectors: ['[data-dabi-dayu-dialog="images"] .article-material-localImage_list_item_percent'],
        failureSelectors: ['[data-dabi-dayu-dialog="images"] .article-material-localImage_list_item_error_icon'],
        failureTexts: ["\u4E0A\u4F20\u5931\u8D25", "\u56FE\u7247\u5927\u5C0F\u8D85\u8FC75M", "\u4EC5\u652F\u6301\u4E0A\u4F20\u56FE\u7247\u683C\u5F0F"],
        stabilityMs: 1500,
        timeout: 24e4,
        pollInterval: 500
      } } },
      execute9(verifyImages, "\u6838\u5BF9\u672C\u6B21\u5168\u90E8\u56FE\u7247\u7684\u6587\u4EF6\u540D\u3001\u987A\u5E8F\u53CA\u670D\u52A1\u7AEF\u5B8C\u6210\u72B6\u6001", "dayuUploadedImages", 65e3),
      execute9(insertImages4, "\u7528\u5E73\u53F0\u539F\u751F\u786E\u8BA4\u63D2\u5165\u672C\u6B21\u56FE\u7247"),
      execute9(waitImages6, "\u7B49\u5F85\u56FE\u7247\u5143\u6570\u636E\u3001\u89E3\u7801\u548C\u6B63\u6587\u7A33\u5B9A", void 0, 65e3),
      execute9(waitAiNotice, "\u786E\u8BA4\u672C\u6B21\u914D\u56FEAI\u6807\u8BC6\u63D0\u793A\u5E76\u4FDD\u7559\u6765\u6E90"),
      execute9(appendArticle, "\u5728\u914D\u56FE\u4E4B\u540E\u8FFD\u52A0\u5B8C\u6574\u540E\u534A\u6B63\u6587"),
      execute9(waitArticle, "\u6838\u5BF9\u7F16\u8F91\u5668\u5B8C\u6574\u6B63\u6587\u548C\u4E2D\u90E8\u914D\u56FE"),
      ...coverSteps()
    ] : [
      execute9(prepareVideo, "\u56FA\u5B9A\u672C\u6B21\u89C6\u9891\u6587\u4EF6\u4E0A\u4F20\u5165\u53E3"),
      { action: "upload", inputSelector: '[data-dabi-dayu-upload="video"]', value: "{{video}}", description: "\u4E0A\u4F20\u4E00\u4E2A\u6307\u5B9A\u89C6\u9891\u539F\u6587\u4EF6" },
      execute9(waitVideo5, "\u786E\u8BA4\u672C\u6B21\u89C6\u9891\u4E0A\u4F20\u6210\u529F\uFF0C\u5904\u7406\u671F\u95F4\u7EE7\u7EED\u586B\u5199\u8D44\u6599", "dayuVideo", 485e3),
      execute9(waitAiNotice, "\u786E\u8BA4\u672C\u6B21\u89C6\u9891AI\u6807\u8BC6\u63D0\u793A\u5E76\u4FDD\u7559\u6765\u6E90"),
      execute9(checkVideoMetadata, "\u6838\u5BF9\u672C\u6B21\u89C6\u9891\u7684\u65F6\u957F\u3001\u5C3A\u5BF8\u548C\u5927\u5C0F", "dayuVideoMetadata"),
      execute9(fillVideo2, "\u5206\u522B\u586B\u5199\u5B8C\u6574\u89C6\u9891\u6807\u9898\u548C\u7B80\u4ECB"),
      ...sourceSteps(),
      execute9(openCategory2, "\u70B9\u51FB\u89C6\u9891\u5206\u7C7B\u5E76\u7B49\u5F85\u4E0B\u62C9\u9009\u9879\u5C55\u5F00", void 0, 35e3),
      execute9(selectCategory, "\u9009\u62E9\u89C6\u9891\u5206\u7C7B\u5E76\u6838\u5BF9\u4FDD\u5B58\uFF0C\u9ED8\u8BA4\u5176\u4ED6", void 0, 35e3),
      execute9(waitAiNotice, "\u786E\u8BA4\u5E73\u53F0AI\u6807\u8BC6\u63D0\u793A\u5E76\u4FDD\u7559\u6765\u6E90"),
      { action: "click", hoverTarget: { selector: "#coverImg" }, target: { selector: "#coverImg button", text: "\u4ECE\u7D20\u6750\u5E93\u4E2D\u9009\u62E9" }, retry: 0, description: "\u6253\u5F00\u89C6\u9891\u5C01\u9762\u7684\u7D20\u6750\u5E93\u9009\u62E9\u5668" },
      wait6(".article-material-image-dialog_root", "\u7B49\u5F85\u89C6\u9891\u7D20\u6750\u5E93\u5C01\u9762\u9009\u62E9\u5668"),
      execute9(prepareMaterialCover, "\u5728\u540C\u4E00\u7D20\u6750\u5E93\u5F39\u7A97\u4E2D\u51C6\u5907\u751F\u6210\u5C01\u9762\u4E0A\u4F20"),
      wait6(".article-material-localImage input[type=file]", "\u7B49\u5F85\u5F39\u7A97\u5185\u539F\u751F\u5C01\u9762\u4E0A\u4F20\u5165\u53E3"),
      execute9(prepareMaterialUpload, "\u56FA\u5B9A\u672C\u6B21\u751F\u6210\u5C01\u9762\u7684\u5355\u5F20\u4E0A\u4F20\u5165\u53E3"),
      { action: "upload", inputSelector: '[data-dabi-dayu-upload="cover"]', value: "{{dayuCoverUpload}}", retry: 0, description: "\u5728\u5F53\u524D\u5C01\u9762\u5F39\u7A97\u4E0A\u4F20\u672C\u6B21\u751F\u6210\u56FE\u7247\u4E00\u6B21" },
      execute9(waitMaterialUpload, "\u6838\u5BF9\u751F\u6210\u5C01\u9762\u7684\u771F\u5B9E\u4E0A\u4F20\u7ED3\u679C\u548C\u56FE\u7247\u6765\u6E90", void 0, 65e3),
      execute9(confirmMaterialCover, "\u786E\u8BA4\u540C\u4E00\u5F39\u7A97\u4E2D\u672C\u6B21\u4E0A\u4F20\u7684\u5C01\u9762\u5DF2\u9009\u4E2D"),
      execute9(waitAiNotice, "\u786E\u8BA4\u5E73\u53F0\u5C01\u9762\u6807\u8BC6\u63D0\u793A\u5E76\u4FDD\u7559\u6765\u6E90"),
      execute9(selectMaterialCover, "\u4F7F\u7528\u672C\u6B21\u5DF2\u9009\u5C01\u9762\u8FDB\u5165\u539F\u751F\u88C1\u526A"),
      wait6(".article-material-image-dialog_img .w-cropper_image", "\u7B49\u5F85\u672C\u6B21\u7D20\u6750\u5E93\u5C01\u9762\u88C1\u526A\u9884\u89C8"),
      execute9(waitCrop2, "\u7B49\u5F85\u7D20\u6750\u5E93\u5C01\u9762\u88C1\u526A\u53CA\u4FDD\u5B58\u6309\u94AE\u5C31\u7EEA", void 0, 65e3),
      execute9(saveMaterialCover, "\u6838\u5BF9\u672C\u6B21\u7D20\u6750\u5E93\u56FE\u7247\u6765\u6E90\u5E76\u4FDD\u5B58\u5C01\u9762"),
      execute9(waitMaterialCover, "\u6838\u5BF9\u7D20\u6750\u5E93\u5C01\u9762\u5DF2\u4FDD\u5B58\u5230\u672C\u6B21\u89C6\u9891", void 0, 65e3)
    ],
    execute9(waitAiNotice, "\u786E\u8BA4\u5269\u4F59AI\u6807\u8BC6\u63D0\u793A\u5E76\u4FDD\u7559\u5E73\u53F0\u6765\u6E90"),
    execute9(verifyForm4, "\u56DE\u8BFB\u8D26\u53F7\u3001\u5B8C\u6574\u5185\u5BB9\u3001\u5C01\u9762\u3001\u4FE1\u606F\u6765\u6E90\u548C\u7ACB\u5373\u53D1\u5E03\u8BBE\u7F6E"),
    {
      action: "activateAndWaitForResponse",
      target: { selector: 'button[data-dabi-dayu-submit="ready"]', text: "{{dayuSubmitText}}" },
      timeout: 12e4,
      retry: 0,
      description: "\u6838\u5BF9\u5B8C\u6574\u8D44\u6599\u540E\u76F4\u63A5\u53D1\u8868\u4E00\u6B21\uFF0C\u6216\u6309\u660E\u786E\u8981\u6C42\u4EC5\u9884\u89C8\uFF0C\u5E76\u786E\u8BA4\u5E73\u53F0\u7ED3\u679C",
      params: {
        activation: "mouseClickWithFallback",
        urlPattern: "{{dayuReceiptUrl}}",
        successPath: "code",
        successEquals: 0,
        requiredPaths: ["data"],
        saveAs: "dayuReceipt",
        responseHandler: "dayu-receipt",
        receiptMode: "{{mode}}"
      }
    }
  ];
  return {
    prepareVariables: (input) => {
      const result = prepareVariables9(kind, input);
      return {
        ...result,
        dayuSubmitText: result.mode === "preview" ? "\u9884\u89C8" : "\u53D1\u8868",
        dayuReceiptUrl: `https://mp.dayu.com/dashboard/${result.mode === "preview" ? "save-draft" : "submit-article"}`
      };
    },
    validateVariables: (input) => validateFiles7(kind, input),
    responseHandlers: { "dayu-receipt": (receipt, step) => step?.params?.receiptMode === "preview" ? parsePreviewReceipt(receipt) : parsePublishReceipt9(receipt) },
    script: {
      id: `dayu-${kind}`,
      platform: "dayu",
      name: `\u5927\u9C7C\u53F7 \xB7 ${image2 ? "\u53D1\u5E03\u56FE\u6587" : "\u53D1\u5E03\u77ED\u89C6\u9891"}`,
      taskName: `dayu_publish_${kind}`,
      merchantTargetPolicy: "none",
      dedupeWindowMs: 3e5,
      startUrl: `https://mp.dayu.com/dashboard/${image2 ? "article" : "video"}/write`,
      humanize: { mistakeRate: 0, extraPauseRate: 0 },
      description: `\u5148\u8BFB\u53D6\u5F53\u524Ddabi-publish\u6280\u80FD\u53CAreferences/dayu.md\uFF0C\u5E76\u6309\u672C\u6B21automation_list\u6838\u5BF9\u80FD\u529B\u548C\u53C2\u6570\uFF0C\u518D\u51C6\u5907\u7D20\u6750\u53CA\u53D1\u8D77\u672C\u6B21\u53D1\u5E03\u3002memory_search\u53EA\u8865\u5145\u5386\u53F2\u7ECF\u9A8C\uFF0C\u8BB0\u5FC6\u7A7A\u7ED3\u679C\u6216\u666E\u901A\u63D2\u4EF6\u76EE\u5F55\u672A\u5217\u51FA\u5927\u9C7C\u53F7\u4E0D\u8868\u793A\u6CA1\u6709\u53D1\u5E03\u6D41\u7A0B\uFF1B\u4ECD\u987B\u8BFB\u53D6\u5F53\u524D\u8D44\u6599\u5E76\u6838\u5BF9\u672C\u80FD\u529B\uFF0C\u4E0D\u6539\u7528\u5176\u4ED6\u5E73\u53F0\u6D41\u7A0B\u3002\u6BCF\u6B21\u65B0\u53D1\u5E03\u5728\u4E0A\u4F20\u3001\u586B\u5199\u524D\u5148\u7B49\u5F85\u539F\u751F\u6062\u590D\u5C31\u7EEA\u5E76\u68C0\u6D4B\u672C\u9875\u8349\u7A3F\uFF1B\u7A7A\u767D\u9875\u76F4\u63A5\u7EE7\u7EED\uFF0C\u4EC5\u6709\u8349\u7A3F\u65F6\u539F\u751F\u6E05\u7A7A\u3001\u7B49\u5F85\u91CD\u8F7D\u5E76\u6838\u5BF9\u540C\u8D26\u53F7\u7A7A\u767D\u9875\u3002${image2 ? "\u6B63\u6587\u4E2D\u90E8\u9ED8\u8BA4\u63D2\u5165\u4E00\u5F20\u672C\u6B21\u4E3B\u9898\u56FE\u7247\uFF0C\u65E0\u56FE\u65F6\u5148\u7528\u5DF2\u6709dabi-cli\u751F\u6210\uFF1B\u4F5C\u8005\u7701\u7565\u65F6\u7528\u5F53\u524D\u8D26\u6237\u540D\u79F0\uFF0C\u4E0D\u8BBE\u7F6E\u5168\u5C40\u9ED8\u8BA4\u3002\u4EC5\u8BBE\u7F6E\u6A2A\u7248\u5355\u5C01\u9762\uFF0C\u4ECE\u672C\u6B21\u6B63\u6587\u9996\u56FE\u9009\u62E9\u5E76\u539F\u751F\u88C1\u526A\u4FDD\u5B58\uFF1B\u4E0D\u4E0A\u4F20\u6216\u8BBE\u7F6E\u7AD6\u7248\u5C01\u9762\u3002" : "\u5355\u4E2A\u672C\u673A\u77ED\u89C6\u9891\uFF1B\u7528\u6237\u672A\u63D0\u4F9B\u65F6\u590D\u7528\u5C0F\u7EA2\u4E66\u73B0\u6709dabi-cli seedance\u751F\u6210\u65B9\u5F0F\uFF0C\u9ED8\u8BA416:9\u30011080p\u300115\u79D2MP4\uFF0C\u6210\u529F\u843D\u76D8\u540E\u518D\u4E0A\u4F20\u3002\u6807\u9898\u4E0E50\uFF5E100\u5B57\u7B80\u4ECB\u5148\u6309\u5B9E\u9645\u89C6\u9891\u5185\u5BB9\u751F\u6210\uFF0C\u4E0D\u6CBF\u7528\u6587\u4EF6\u540D\uFF1B\u786E\u8BA4\u4E0A\u4F20\u6210\u529F\u540E\u7ACB\u5373\u586B\u5199\u6807\u9898\u3001\u7B80\u4ECB\u3001\u6765\u6E90\u548C\u5206\u7C7B\uFF0C\u4E0D\u7B49\u8F6C\u7801\u5B8C\u6210\uFF1B\u5206\u7C7B\u9ED8\u8BA4\u5176\u4ED6\uFF1B\u89C6\u9891\u5B8C\u6210\u540E\u5148\u6309\u5B9E\u9645\u5185\u5BB9\u751F\u6210\u4E00\u5F20\u76F8\u5173\u5C01\u9762\u5E76\u4F20cover\uFF1B\u76F4\u63A5\u5728\u53D1\u5E03\u9875\u70B9\u51FB\u4ECE\u7D20\u6750\u5E93\u4E2D\u9009\u62E9\uFF0C\u5728\u540C\u4E00\u5F39\u7A97\u4E0A\u4F20\u751F\u6210\u5C01\u9762\uFF0C\u6838\u5BF9\u539F\u751F\u5DF2\u9009\u56FE\u7247\u540E\u76F4\u63A5\u4E0B\u4E00\u6B65\u88C1\u526A\u4FDD\u5B58\uFF0C\u4E0D\u4E0A\u4F20\u6216\u8BBE\u7F6E\u7AD6\u7248\u5C01\u9762\uFF1B\u4E0D\u8FDB\u5165\u6211\u7684\u7D20\u6750\u7BA1\u7406\u9875\uFF0C\u4E0D\u4F9D\u8D56\u89C6\u9891\u622A\u56FE\uFF1B\u63A8\u8350MP4\u548C\u6E05\u6670\u753B\u9762\uFF0C\u6A2A\u5C4F\u226410G\u4E14\u5EFA\u8BAE15\u79D2\u4EE5\u4E0A\uFF0C\u7AD6\u5C4F\u22645G\u4E14\u226430\u5206\u949F\uFF1B\u9700\u8F6C\u5C0F\u89C6\u9891\u9875\u7684\u7AD6\u5C4F\u7D20\u6750\u6682\u4E0D\u652F\u6301\uFF0C\u4E0D\u81EA\u52A8\u8DF3\u8F6C\u6216\u91CD\u65B0\u4E0A\u4F20\u3002"}\u4FE1\u606F\u6765\u6E90\u9ED8\u8BA4none\uFF08\u65E0\u9700\u6807\u6CE8\uFF09\u3002\u9ED8\u8BA4\u5168\u90E8\u8D44\u6599\u56DE\u8BFB\u901A\u8FC7\u540E\u76F4\u63A5\u53D1\u8868\u5E76\u6838\u5BF9\u53D7\u7406\uFF0C\u4E0D\u70B9\u51FB\u9884\u89C8\u6216\u9884\u89C8\u786E\u8BA4\uFF1B\u7528\u6237\u660E\u786E\u53EA\u8981\u9884\u89C8\u65F6\u5FC5\u987B\u4F20mode=preview\uFF0C\u505C\u5728\u9884\u89C8\uFF0C\u4E0D\u53D1\u8868\u3002\u4E0A\u4F20\u6216\u7ED3\u679C\u672A\u786E\u8BA4\u65F6\u4FDD\u7559\u539F\u9875\uFF0C\u7981\u6B62\u81EA\u52A8\u91CD\u8BD5\u3001\u6362\u610F\u56FE\u6216\u8865\u70B9\u3002`,
      variables,
      steps
    }
  };
}
var dayuAutomations = ["image", "video"].map(create4);

// packages/dabi/dabi-publish/xueqiu/input.ts
var imageExtensions6 = [".jpg", ".jpeg", ".png", ".gif"];
var titleLength4 = (title4) => Math.ceil(title4.replace(/[^\x00-\xff]/g, "**").length / 2);
function prepareVariables10(kind, v) {
  const fail6 = (message) => {
    throw publishError("XUEQIU_INVALID_INPUT", message);
  };
  const allowed = /* @__PURE__ */ new Set(["title", "content", "images"]);
  for (const [key, value] of Object.entries(v)) {
    if (!allowed.has(key) && value != null && value !== "") fail6(`\u96EA\u7403\u5F53\u524D\u652F\u6301\u8BA8\u8BBA\u548C\u957F\u6587\u7ACB\u5373\u53D1\u5E03\uFF0C\u4E0D\u652F\u6301\u53C2\u6570 ${key}\uFF1B\u8BF7\u91CD\u8BFB\u96EA\u7403\u53D1\u5E03\u8BF4\u660E`);
  }
  if (typeof v.content !== "string" || !v.content.trim()) fail6("\u8BF7\u63D0\u4F9B\u5B8C\u6574\u6B63\u6587\uFF0C\u5DE5\u5177\u4E0D\u4F1A\u7528\u6807\u9898\u4EE3\u66FF\u6B63\u6587");
  const content2 = v.content.replace(/\r\n?/g, "\n").replace(/^\n+|\n+$/g, "");
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u200b]/.test(content2)) fail6("\u6B63\u6587\u5305\u542B\u4E0D\u652F\u6301\u7684\u63A7\u5236\u5B57\u7B26\uFF0C\u8BF7\u6E05\u7406\u540E\u91CD\u8BD5");
  const title4 = v.title ?? "";
  if (typeof title4 !== "string") fail6("\u6807\u9898\u987B\u4E3A\u6587\u672C");
  if (kind === "article" && (!String(title4).trim() || /[\r\n]/.test(String(title4)) || titleLength4(String(title4)) > 50)) fail6("\u96EA\u7403\u957F\u6587\u6807\u9898\u987B\u4E3A\u5355\u884C\uFF0C\u6700\u591A50\u4E2A\u9875\u9762\u8BA1\u6570\u5355\u4F4D\uFF1B\u5DE5\u5177\u4E0D\u4F1A\u622A\u65AD");
  if (kind === "discussion" && title4 !== "") fail6("\u96EA\u7403\u8BA8\u8BBA\u6CA1\u6709\u72EC\u7ACB\u6807\u9898\uFF0C\u8BF7\u628A\u5B8C\u6574\u5185\u5BB9\u653E\u5165\u6B63\u6587\uFF1B\u9700\u8981\u6807\u9898\u65F6\u4F7F\u7528\u957F\u6587");
  const images2 = v.images ?? [];
  validateFiles8({ images: images2 });
  const result = { title: title4, content: content2, images: images2, xueqiuKind: kind };
  images2.forEach((file2, i) => {
    result[`xueqiuImage${i}`] = [file2];
  });
  return result;
}
function validateFiles8(v) {
  const images2 = v.images ?? [];
  if (!Array.isArray(images2) || images2.length > 9 || images2.some((f) => typeof f !== "string" || !/^(?:\/|[A-Za-z]:[\\/])/.test(f) || !imageExtensions6.some((ext) => f.toLowerCase().endsWith(ext))) || new Set(images2).size !== images2.length) {
    throw publishError("INVALID_FILE_INPUT", "\u96EA\u7403\u914D\u56FE\u987B\u4E3A0\u20139\u5F20\u4E0D\u91CD\u590D\u7684\u672C\u673A\u56FE\u7247\u7EDD\u5BF9\u8DEF\u5F84\u6570\u7EC4\uFF0C\u652F\u6301JPG\u3001JPEG\u3001PNG\u3001GIF\uFF1B\u6BCF\u5F20\u4E0D\u8D85\u8FC710MiB");
  }
}

// packages/dabi/dabi-publish/xueqiu/receipt.ts
var record14 = (v) => !!v && typeof v === "object" && !Array.isArray(v);
function parsePublishReceipt10({ status, body }) {
  const unknown4 = () => publishError("PUBLISH_RESULT_UNKNOWN", "\u96EA\u7403\u53D1\u5E03\u7ED3\u679C\u5C1A\u672A\u786E\u8BA4\uFF0C\u8BF7\u4FDD\u7559\u539F\u9875\u9762\u5E76\u6838\u67E5\u4E2A\u4EBA\u4E3B\u9875\u6216\u5185\u5BB9\u7BA1\u7406\uFF0C\u4E0D\u8981\u91CD\u590D\u53D1\u5E03");
  if (status === 401 || status === 403) throw publishError("AUTH_REQUIRED", "\u8BF7\u5904\u7406\u96EA\u7403\u539F\u9875\u9762\u7684\u767B\u5F55\u6216\u9A8C\u8BC1\u63D0\u793A\uFF0C\u5E76\u6838\u67E5\u672C\u6B21\u53D1\u5E03\u7ED3\u679C");
  if (!Number.isInteger(status) || status < 200 || status >= 500 || !record14(body)) throw unknown4();
  if (status >= 300 || body.error_code != null && String(body.error_code) !== "0" || body.success === false || body.result_code != null && body.result_code !== 0) {
    throw publishError("PUBLISH_REJECTED", "\u96EA\u7403\u672A\u63A5\u53D7\u672C\u6B21\u53D1\u5E03\uFF0C\u8BF7\u67E5\u770B\u539F\u9875\u9762\u63D0\u793A\uFF0C\u5904\u7406\u540E\u5148\u6838\u67E5\u7ED3\u679C");
  }
  const id = body.id;
  if (typeof id !== "string" && typeof id !== "number" || !/^[1-9]\d*$/.test(String(id)) || typeof id === "number" && !Number.isSafeInteger(id)) throw unknown4();
  const user = record14(body.user) ? body.user.id : body.user_id;
  const userId = typeof user === "number" && Number.isSafeInteger(user) || typeof user === "string" ? String(user) : "";
  return { accepted: true, postId: String(id), .../^[1-9]\d*$/.test(userId) ? { url: `https://xueqiu.com/${userId}/${id}` } : {}, visibility: "unverified" };
}

// packages/dabi/dabi-publish/xueqiu/page.ts
var discussionEditor = ".modal__tiny__editor .medium-editor-element[contenteditable=true]";
var articleEditor = "#editor .ProseMirror[contenteditable=true]";
var runtime4 = String.raw`function(ctx){
  function fail(message,code){throw Object.assign(new Error(message),{errorCode:code||'XUEQIU_FORM_CHANGED'})}
  function visible(el){if(!el||!el.isConnected)return false;var s=getComputedStyle(el),r=el.getBoundingClientRect();return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'&&s.visibility!=='collapse'&&Number(s.opacity||1)>0}
  function all(selector,root){return Array.from((root||document).querySelectorAll(selector)).filter(visible)}
  function one(selector,root){var a=all(selector,root);if(a.length!==1)fail('雪球编辑区域尚未就绪或不唯一，请检查原页面');return a[0]}
  function ancestor(el,test){
    var f=null;for(var dom=el;dom&&!f;dom=dom.parentElement)f=dom[Object.keys(dom).find(function(k){return /^__react(Fiber|InternalInstance)\$/.test(k)})];var r=f;
    for(var i=0;r?.return&&i<150;i++)r=r.return;
    var current=r?.stateNode?.current;if(!current)return null;
    var pending=[{node:current,parent:null}],count=0;
    while(pending.length&&count++<40000){var entry=pending.pop(),n=entry.node;
      if(n===f||n.alternate===f){for(var a=entry;a;a=a.parent){var v=test(a.node);if(v)return v}return null}
      if(n.sibling)pending.push({node:n.sibling,parent:entry.parent});if(n.child)pending.push({node:n.child,parent:entry});
    }return null;
  }
  var article=ctx.xueqiuKind==='article',url=new URL(location.href);
  if(article?(url.origin!=='https://mp.xueqiu.com'||url.pathname.replace(/\/$/,'')!=='/writeV2'||Array.from(url.searchParams.keys()).some(function(k){return k!=='position'}))
    :(!['https://xueqiu.com','https://www.xueqiu.com'].includes(url.origin)||url.pathname!=='/'))fail('当前不是新的雪球发布页，请保留原页面');
  var root=article?document:one('.modal__tiny__editor');
  var editor=one(article?'#editor .ProseMirror[contenteditable=true]':'.medium-editor-element[contenteditable=true]',root);
  function controller(){
    if(article){var c=ancestor(editor,function(n){var v=n.stateNode;return v&&v.store&&typeof v.getHtml==='function'&&typeof v.onPublish==='function'?v:null});if(!c)fail('雪球长文编辑器尚未就绪');return c}
    for(var el=editor;el;el=el.parentElement){for(var v=el.__vue__,i=0;v&&i++<30;v=v.$parent){if(typeof v.submit==='function'&&typeof v.textCheck==='function'&&Object.hasOwn(v,'text'))return v}}
    fail('雪球讨论编辑器尚未就绪');
  }
  function view(){var v=ancestor(editor,function(n){for(var d=n.dependencies?.firstContext;d;d=d.next){
    // 当前页面React 16依赖项不保存memoizedValue，编辑器上下文保存在context当前值。
    for(var value of [d.memoizedValue,d.context?._currentValue,d.context?._currentValue2]){var view=value?.viewProvider?.editorView;
      if(view?.dom===editor&&!view.isDestroyed&&view.state?.schema?.nodes?.paragraph&&typeof view.dispatch==='function')return view}
  }return null});if(!v)fail('雪球长文编辑器已变化');return v}
  function account(){if(article){var id=controller().store.currentUser?.id;if(!id)fail('请先在达比浏览器登录雪球','AUTH_REQUIRED');return String(id)}
    var link=document.querySelector('#side_user_name'),match=link?.getAttribute('href')?.match(/^\/(?:u\/)?(\d+)\/?$/);if(!match)fail('请先在达比浏览器登录雪球','AUTH_REQUIRED');return match[1]}
  function text(el){
    var blocks=Array.from(el.childNodes).filter(function(n){return !(n.nodeType===1&&(n.matches('.img-uploaded,.img-uploading,.img-upload__placeholder')||(!n.textContent&&n.querySelector('img'))))});
    function read(n){if(n.nodeType===3)return n.nodeValue||'';if(n.nodeType!==1)return'';if(n.tagName==='BR')return n.classList.contains('ProseMirror-trailingBreak')?'':'\n';if(n.tagName==='IMG'||n.matches('.img-uploaded,.img-uploading,.img-upload__placeholder'))return'';return Array.from(n.childNodes).map(read).join('')}
    return blocks.map(function(n){var t=read(n);return t==='\n'?'':t}).join('\n').replace(/^\n+|\n+$/g,'');
  }
  function images(){return Array.from(editor.querySelectorAll('img')).filter(function(el){return !el.closest('.img-upload__placeholder,.img-uploading')}).map(function(el){return el.getAttribute('src')||''})}
  function remote(src){try{var u=new URL(src,location.href);return u.protocol==='https:'&&/(^|\.)imedao\.com$/.test(u.hostname)}catch(e){return false}}
  function own(){var s=ctx.execute_xueqiuPage;if(!s||s.account!==account()||s.documentId!==performance.timeOrigin||s.kind!==ctx.xueqiuKind)fail('雪球账号、页面或发布类型已变化，请检查本次任务原页面')}
  function checkSettings(){
    if(all('.geetest_panel,.geetest_holder,.geetest_fullpage_click,iframe[src*="captcha"]').length)fail('请在雪球原页面完成安全验证并核查结果','RISK_CAPTCHA');
    if(all('input[placeholder="请输入手机号"],input[placeholder="请输入验证码"],.modal-login,.modal__login').length)fail('请在雪球原页面处理登录或绑定手机提示','AUTH_REQUIRED');
    if(all('.modal').some(function(el){return el!==root&&!el.contains(editor)&&!editor.contains(el)}))fail('雪球原页面有待处理弹窗，请先处理后核查结果');
    var c=controller();if(article){var s=c.store,i=s.articleInfo;
    if(s.articleEditId||s.articleType==='edit'||s.articleDraft?.status_id)fail('当前正在编辑已有雪球作品，工具不会覆盖');
    if(!['open','public'].includes(i.legal_user_state)||i.is_private||i.legal_user_visible||i.cover_pic||i.original||i.original_event_id||s.hasAIGCDetected||(i.ai_disclose!=null&&i.ai_disclose!==0))fail('雪球分享范围、封面或创作设置与本次发布不一致，请检查原页面');
  }else if(c.isEdit||c.getEditId||c.offerRef||c.payMention?.uid||c.isReward||c.cardParam||(c.aiDisclose!=null&&c.aiDisclose!==0))fail('雪球讨论包含编辑、付费或其他附加设置，请使用新的普通讨论')}
  function snapshot(){var c=controller();return {account:account(),documentId:performance.timeOrigin,kind:ctx.xueqiuKind,title:article?one('textarea[placeholder="请输入标题"]').value:'',boundTitle:article?c.store.articleTitle:'',content:text(editor),saved:article?c.store.articleHtml:c.text,images:images()}}
  async function wait(test,message,timeout){var until=Date.now()+(timeout||20000);while(Date.now()<until){var value=test();if(value)return value;await new Promise(function(r){setTimeout(r,250)})}fail(message)}
  function errors(){if(all('.toast,.toast-container,[class*="toast_"],[class*="modal_dialog_text"]').some(function(el){return /图片上传失败|上传图片超过|图片压缩后仍超过|图片丢失/.test(el.textContent)}))fail('雪球图片上传失败，请保留原页面和素材，不要重复上传','IMAGE_UPLOAD_FAILED')}
  function verifyText(){var s=snapshot(),saved=document.createElement('div');saved.innerHTML=s.saved||'';
    var savedImages=Array.from(saved.querySelectorAll('img')).map(function(el){return el.getAttribute('src')||''});
    if(s.title!==ctx.title||s.boundTitle!==ctx.title||s.content!==ctx.content||text(saved)!==ctx.content||JSON.stringify(savedImages)!==JSON.stringify(s.images))return false;return s}
  function submit(){return article?all('button').find(function(el){return el.textContent.trim()==='发布'}):one('.lite-editor__submit:not(.award)',root)}
  return {fail,visible,all,one,article,root,editor,controller,view,account,text,images,remote,own,checkSettings,snapshot,wait,errors,verifyText,submit};
}`;
var run4 = (body, async = false) => `${async ? "async " : ""}function(ctx){var p=(${runtime4})(ctx);${body}}`;
var openDiscussion = String.raw`function(){
  var visible=function(el){var r=el.getBoundingClientRect(),s=getComputedStyle(el);return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'};
  if(Array.from(document.querySelectorAll('.modal__tiny__editor')).some(visible))throw new Error('雪球已有打开的讨论，请保留原内容');
  var buttons=Array.from(document.querySelectorAll('button')).filter(function(el){return visible(el)&&el.textContent.trim()==='发帖'});
  if(buttons.length!==1)throw Object.assign(new Error('请先在达比浏览器登录雪球并打开首页'),{errorCode:'AUTH_REQUIRED'});
  buttons[0].setAttribute('data-dabi-xueqiu-menu','');
}`;
var markDiscussion = String.raw`function(){
  var items=Array.from(document.querySelectorAll('a')).filter(function(el){var r=el.getBoundingClientRect();return r.width>0&&r.height>0&&el.textContent.trim()==='发讨论'});
  if(items.length!==1)throw new Error('雪球发讨论入口尚未就绪');items[0].setAttribute('data-dabi-xueqiu-discussion','');
}`;
var waitDiscussion = `async function(){
  var until=Date.now()+30000;
  while(Date.now()<until){
    var editors=Array.from(document.querySelectorAll(${JSON.stringify(discussionEditor)})).filter(function(el){
      var r=el.getBoundingClientRect(),s=getComputedStyle(el);return el.isConnected&&r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'&&s.visibility!=='collapse'&&Number(s.opacity||1)>0;
    });
    if(editors.length>1)throw new Error('\u96EA\u7403\u540C\u65F6\u5B58\u5728\u591A\u4E2A\u8BA8\u8BBA\u7F16\u8F91\u533A\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
    if(editors.length===1)return {verified:true};
    await new Promise(function(resolve){setTimeout(resolve,250)});
  }
  throw new Error('\u96EA\u7403\u8BA8\u8BBA\u7F16\u8F91\u5668\u5C1A\u672A\u6253\u5F00\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
}`;
var begin4 = run4(String.raw`
  p.checkSettings();var s=p.snapshot();
  if(s.title||s.boundTitle||s.content||s.images.length||(p.article&&p.controller().store.articleDraft?.id)||p.editor.querySelector('.img-upload__placeholder,.img-uploading'))p.fail('雪球页面已有内容或草稿，工具不会覆盖，请使用新的空白编辑页');
  if(p.article)p.view();
  return {account:s.account,documentId:s.documentId,kind:s.kind};
`);
var fill3 = run4(String.raw`
  p.own();p.checkSettings();var s=p.snapshot();if(s.title||s.content||s.images.length)p.fail('雪球编辑区已变化，工具不会覆盖');
  if(p.article){var v=p.view(),schema=v.state.schema,paragraphs=ctx.content.split('\n').map(function(line){return schema.nodes.paragraph.create(null,line?schema.text(line):null)});
    var transaction=v.state.tr.replaceWith(0,v.state.doc.content.size,paragraphs);
    var el=p.one('textarea[placeholder="请输入标题"]');Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(el,ctx.title);el.dispatchEvent(new Event('input',{bubbles:true}));
    v.dispatch(transaction);
  }else{p.editor.focus();var range=document.createRange();range.selectNodeContents(p.editor);var selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
    if(!document.execCommand('insertText',false,ctx.content))p.fail('雪球正文未能填写，请保留原页面');}
`, true);
var waitText2 = run4(String.raw`p.own();await p.wait(function(){return p.verifyText()},'雪球标题或正文尚未完整保存，请保留原页面');return {verified:true};`, true);
var prepareImage = (i) => run4(String.raw`
  p.own();p.checkSettings();p.errors();if(!p.verifyText()||p.images().length!==${i})p.fail('雪球正文或已有图片与本次输入不一致');
  if(p.article){var v=p.view();v.dispatch(v.state.tr.setSelection(v.state.selection.constructor.atEnd(v.state.doc)));v.focus()}
  else{p.editor.focus();var r=document.createRange();r.selectNodeContents(p.editor);r.collapse(false);var s=window.getSelection();s.removeAllRanges();s.addRange(r)}
  var inputs=Array.from(document.querySelectorAll(p.article?'#snb_toolbar input[type=file][accept="image/gif, image/jpeg, image/png"]':'.modal__tiny__editor form input[type=file]'));
  if(inputs.length!==1||inputs[0].disabled)p.fail('雪球图片上传入口尚未就绪');var input=inputs[0],previous=p.images();
  input.setAttribute('data-dabi-xueqiu-upload','');
  document.documentElement.__dabiXueqiuUpload={index:${i},changes:0,files:[],previous:previous,documentId:performance.timeOrigin};
  input.addEventListener('change',function(event){var state=document.documentElement.__dabiXueqiuUpload;state.changes++;state.files=Array.from(input.files||[]).map(function(f){return{name:f.name,size:f.size,type:f.type,lastModified:f.lastModified}});
    var expected=ctx.images[${i}].split(/[\\/]/).pop(),f=state.files[0];state.valid=state.files.length===1&&f.name===expected&&f.size>=100&&f.size<=10485760&&/^image\/(jpeg|png|gif)$/.test(f.type);
    if(!state.valid){event.preventDefault();event.stopImmediatePropagation()}
  },{capture:true,once:true});
`);
var waitImage = (i) => run4(String.raw`
  p.own();var stable='',since=0;
  var result=await p.wait(function(){p.errors();var state=document.documentElement.__dabiXueqiuUpload;if(!state||state.index!==${i}||state.changes!==1||!state.valid||state.documentId!==performance.timeOrigin)p.fail('本次图片格式、大小或文件身份不符合要求，请检查原素材','IMAGE_UPLOAD_FAILED');
    var images=p.images();if(images.length!==${i + 1}||!images.every(p.remote)||p.editor.querySelector('.img-upload__placeholder,.img-uploading'))return false;
    if(!state.previous.every(function(src,j){return images[j]===src}))p.fail('雪球已上传图片发生变化');
    var c=p.controller(),saved=p.article?c.store.articleHtml:c.text,box=document.createElement('div');box.innerHTML=saved||'';
    var savedImages=Array.from(box.querySelectorAll('img')).map(function(el){return el.getAttribute('src')||''});
    if(JSON.stringify(savedImages)!==JSON.stringify(images)||!p.verifyText())return false;
    var key=JSON.stringify(images);if(key!==stable){stable=key;since=Date.now()}if(Date.now()-since<1000)return false;
    return {images:images,file:state.files[0]};
  },'雪球未确认本次图片上传及正文保存，请保留原页面，不要重复上传',60000);return result;
`, true);
var activationGuard = `function(button){try{
  var expected=document.documentElement.__dabiXueqiuReady;
  if(!expected||expected.button!==button)throw new Error('\u96EA\u7403\u672C\u6B21\u53D1\u5E03\u9875\u9762\u5DF2\u53D8\u5316');
  var p=(${runtime4})(expected.ctx);p.own();p.checkSettings();p.errors();
  if(!p.verifyText()||JSON.stringify(p.images())!==JSON.stringify(expected.images)||p.editor.querySelector('.img-upload__placeholder,.img-uploading'))throw new Error('\u96EA\u7403\u6B63\u6587\u6216\u914D\u56FE\u5728\u63D0\u4EA4\u524D\u53D1\u751F\u53D8\u5316');
  return null;
}catch(e){return {errorCode:e.errorCode||'XUEQIU_FORM_CHANGED',message:e.message||'\u8BF7\u68C0\u67E5\u96EA\u7403\u539F\u9875\u9762'}}}`;
var ready2 = run4(String.raw`
  p.own();p.checkSettings();p.errors();var s=p.verifyText();if(!s)p.fail('雪球标题或正文与确认内容不一致');
  if(s.images.length!==ctx.images.length||!s.images.every(p.remote))p.fail('雪球配图尚未全部完成上传');
  if(ctx.images.length){var evidence=ctx['execute_xueqiuImage'+(ctx.images.length-1)];if(!evidence||JSON.stringify(evidence.images)!==JSON.stringify(s.images))p.fail('雪球配图与本次上传记录不一致')}
  var button=p.submit();if(!button||button.disabled||button.matches('.disabled,[class*="publish_disabled_"]'))p.fail('雪球发布按钮暂不可用');
  button.setAttribute('data-dabi-xueqiu-submit','');
  document.documentElement.__dabiXueqiuReady={ctx:{title:ctx.title,content:ctx.content,images:ctx.images,xueqiuKind:ctx.xueqiuKind,execute_xueqiuPage:ctx.execute_xueqiuPage},images:s.images,button:button};
  // 当前客户端仅为Shadow目标接受activationGuard；普通DOM在原生事件传播前复查。
  if(button.__dabiXueqiuDispatchGuard){for(var type of ['pointerdown','mousedown','click'])button.removeEventListener(type,button.__dabiXueqiuDispatchGuard,true)}
  var guard=function(event){var error=(${activationGuard})(button);if(error){event.preventDefault();event.stopImmediatePropagation();button.setAttribute('aria-disabled','true');document.documentElement.__dabiXueqiuBlocked=error}};
  button.__dabiXueqiuDispatchGuard=guard;for(var type of ['pointerdown','mousedown','click'])button.addEventListener(type,guard,true);
  return {verified:true,imageCount:s.images.length};
`);

// packages/dabi/dabi-publish/xueqiu/index.ts
var execute10 = (fn4, description, saveAs) => ({ action: "execute", params: { fn: fn4, ...saveAs ? { saveAs } : {} }, description });
var click2 = (selector, description) => ({ action: "click", target: { selector }, description });
function create5(kind) {
  const article2 = kind === "article";
  const variables = [
    ...article2 ? [{ key: "title", type: "text", label: "\u72EC\u7ACB\u957F\u6587\u6807\u9898\uFF0C\u6700\u591A50\u4E2A\u9875\u9762\u8BA1\u6570\u5355\u4F4D\uFF0C\u82F1\u6587\u534A\u89D2\u4E24\u4E2A\u7B97\u4E00\u5B57" }] : [],
    { key: "content", type: "textarea", label: "\u5B8C\u6574\u6B63\u6587\uFF0C\u7EAF\u6587\u672C\u5E76\u4FDD\u7559\u6BB5\u843D\uFF1B\u4E0D\u89E3\u6790HTML\u6216Markdown\uFF0C\u4E0D\u9759\u9ED8\u622A\u65AD" },
    { key: "images", type: "files", label: "\u53EF\u90090\u20139\u5F20\u672C\u673A\u914D\u56FE\uFF0C\u6BCF\u5F20100\u5B57\u8282\u81F310MiB\uFF0C\u6309\u987A\u5E8F\u653E\u5728\u6B63\u6587\u672B\u5C3E", accept: imageExtensions6.join(",") }
  ];
  const steps = [
    ...!article2 ? [
      execute10(openDiscussion, "\u6838\u5BF9\u96EA\u7403\u9996\u9875\u4E0E\u53D1\u5E16\u5165\u53E3"),
      click2("[data-dabi-xueqiu-menu]", "\u6253\u5F00\u53D1\u5E16\u83DC\u5355"),
      execute10(markDiscussion, "\u6838\u5BF9\u53D1\u8BA8\u8BBA\u5165\u53E3"),
      click2("[data-dabi-xueqiu-discussion]", "\u6253\u5F00\u65B0\u7684\u8BA8\u8BBA\u7F16\u8F91\u5668")
    ] : [],
    article2 ? { action: "waitForElement", target: { selector: articleEditor }, timeout: 3e4, description: "\u7B49\u5F85\u96EA\u7403\u957F\u6587\u7F16\u8F91\u5668" } : execute10(waitDiscussion, "\u7B49\u5F85\u96EA\u7403\u8BA8\u8BBA\u7F16\u8F91\u5668"),
    execute10(begin4, "\u6838\u5BF9\u8D26\u53F7\u3001\u7A7A\u767D\u7F16\u8F91\u533A\u548C\u9ED8\u8BA4\u53D1\u5E03\u8BBE\u7F6E", "xueqiuPage"),
    execute10(fill3, "\u586B\u5199\u672C\u6B21\u5B8C\u6574\u5185\u5BB9"),
    execute10(waitText2, "\u56DE\u8BFB\u5DF2\u4FDD\u5B58\u7684\u6807\u9898\u548C\u6B63\u6587"),
    ...Array.from({ length: 9 }, (_, i) => [
      execute10(prepareImage(i), "\u6838\u5BF9\u672C\u6B21\u914D\u56FE\u4E0E\u4E0A\u4F20\u5165\u53E3"),
      { action: "upload", inputSelector: "[data-dabi-xueqiu-upload]", value: `{{xueqiuImage${i}}}`, description: "\u4E0A\u4F20\u672C\u6B21\u914D\u56FE" },
      execute10(waitImage(i), "\u7B49\u5F85\u914D\u56FE\u4E0A\u4F20\u5E76\u4FDD\u5B58\u5230\u6B63\u6587", `xueqiuImage${i}`)
    ].map((step) => ({ ...step, when: `xueqiuImage${i}` }))).flat(),
    execute10(ready2, "\u6838\u5BF9\u5B8C\u6574\u5185\u5BB9\u3001\u5168\u90E8\u914D\u56FE\u53CA\u53D1\u5E03\u8BBE\u7F6E", "xueqiuForm"),
    {
      action: "activateAndWaitForResponse",
      target: { selector: "[data-dabi-xueqiu-submit]", text: "\u53D1\u5E03" },
      timeout: 12e4,
      description: "\u53D1\u5E03\u4E00\u6B21\u5E76\u786E\u8BA4\u96EA\u7403\u53D7\u7406\u7ED3\u679C",
      params: {
        activation: "mouseClickWithFallback",
        ...!article2 ? { customTarget: { disabledSelector: '.disabled,[aria-disabled="true"]' } } : {},
        urlPattern: article2 ? "https://mp.xueqiu.com/xq/statuses/update.json*" : "https://*xueqiu.com/statuses/update.json*",
        successPath: "id",
        successEquals: true,
        requiredPaths: ["id"],
        saveAs: "publishReceipt",
        responseHandler: "xueqiu-publish"
      }
    }
  ];
  return {
    prepareVariables: (v) => prepareVariables10(kind, v),
    validateVariables: validateFiles8,
    responseHandlers: { "xueqiu-publish": parsePublishReceipt10 },
    script: {
      id: `xueqiu-${kind}`,
      platform: "xueqiu",
      name: `\u96EA\u7403 \xB7 ${article2 ? "\u957F\u6587" : "\u8BA8\u8BBA"}`,
      taskName: `xueqiu_publish_${kind}`,
      description: "\u4E00\u6B21\u5B8C\u6210\u6B63\u6587\u3001\u53EF\u9009\u914D\u56FE\u3001\u6700\u7EC8\u53D1\u5E03\u548C\u53D7\u7406\u786E\u8BA4\u3002\u9ED8\u8BA4\u516C\u5F00\u3001\u4E0D\u6DFB\u52A0\u521B\u4F5C\u58F0\u660E\uFF1B\u4E0D\u652F\u6301\u8349\u7A3F\u6A21\u5F0F\u3001\u72EC\u7ACB\u5C01\u9762\u3001\u5B9A\u65F6\u3001\u60AC\u8D4F\u6216\u4ED8\u8D39\u5185\u5BB9\u3002\u7ED3\u679C\u672A\u77E5\u65F6\u4FDD\u7559\u539F\u9875\uFF0C\u4E0D\u91CD\u590D\u53D1\u5E03\u3002",
      startUrl: article2 ? "https://mp.xueqiu.com/writeV2/" : "https://www.xueqiu.com/",
      dedupeWindowMs: 3e5,
      humanize: { mistakeRate: 0, extraPauseRate: 0 },
      variables,
      steps
    }
  };
}
var xueqiuAutomations = ["discussion", "article"].map(create5);

// packages/dabi/dabi-publish/tiktok/input.ts
var imageExtensions7 = [".jpg", ".jpeg", ".png", ".webp"];
var videoAccept = "video/*";
var limits = { imageCount: 35, imageBytes: 50 * 1024 * 1024, videoBytes: 30 * 1024 ** 3, videoSeconds: 3600 };
var fail5 = (message) => {
  throw publishError("TIKTOK_INVALID_INPUT", message);
};
function text4(value, name) {
  if (value === void 0 || value === null) return "";
  if (typeof value !== "string") return fail5(`${name}\u5FC5\u987B\u662F\u6587\u5B57`);
  if (value.includes("\0")) return fail5(`${name}\u4E0D\u80FD\u5305\u542B\u7A7A\u5B57\u7B26`);
  return value;
}
function prepareVariables11(kind, input) {
  const allowed = ["title", "desc", "tags", "visibility", "statement", kind === "image" ? "images" : "video"];
  if (Object.keys(input).some((key) => !allowed.includes(key))) return fail5("\u5B58\u5728\u672A\u652F\u6301\u7684 TikTok \u53D1\u5E03\u53C2\u6570\uFF0C\u8BF7\u91CD\u65B0\u8BFB\u53D6\u80FD\u529B\u6E05\u5355");
  const title4 = text4(input.title, "\u6807\u9898"), desc2 = text4(input.desc, "\u63CF\u8FF0");
  if (kind === "image" && (!title4.trim() || !desc2.trim())) return fail5("\u8BF7\u5148\u6839\u636E\u7528\u6237\u63D0\u793A\u8BCD\u4E3B\u9898\u548C\u672C\u6B21\u56FE\u7247\u751F\u6210\u5B8C\u6574\u6807\u9898\u4E0E\u63CF\u8FF0\uFF0C\u518D\u5F00\u59CB TikTok \u56FE\u6587\u53D1\u5E03");
  let tags = input.tags ?? [];
  if (typeof tags === "string") {
    if (tags.trim().startsWith("[")) {
      try {
        tags = JSON.parse(tags);
      } catch {
        return fail5("\u8BDD\u9898 JSON \u6570\u7EC4\u683C\u5F0F\u4E0D\u6B63\u786E");
      }
    } else tags = tags.trim() ? tags.trim().split(/\s+/u) : [];
  }
  if (!Array.isArray(tags) || tags.some((tag) => typeof tag !== "string" || !/^#?[^#\s]+$/u.test(tag))) return fail5("\u8BDD\u9898\u8BF7\u4F7F\u7528\u4E0D\u542B\u7A7A\u767D\u7684\u540D\u79F0\u6570\u7EC4\u6216\u4EE5\u7A7A\u683C\u5206\u9694\u7684 #\u8BDD\u9898");
  const normalizedTags = tags.map((tag) => tag.startsWith("#") ? tag : `#${tag}`);
  if (new Set(normalizedTags).size !== normalizedTags.length) return fail5("\u8BDD\u9898\u5B58\u5728\u91CD\u590D\u9879\uFF0C\u8BF7\u5148\u6838\u5BF9");
  if (normalizedTags.length > 50) return fail5("TikTok \u7F51\u9875\u7F16\u8F91\u5668\u6700\u591A\u652F\u6301 50 \u4E2A\u8BDD\u9898\uFF0C\u8BF7\u91CD\u65B0\u51C6\u5907\u5B8C\u6574\u8BDD\u9898\u96C6\u5408");
  const tiktokBody = [kind === "video" ? title4 : "", desc2].filter(Boolean).join("\n").replace(/\r\n?/g, "\n");
  const tiktokTagInput = (tiktokBody && normalizedTags.length ? "\n" : "") + normalizedTags.join(" ");
  const caption = tiktokBody + tiktokTagInput;
  if (kind === "image" && title4.length > 90) return fail5("TikTok \u7167\u7247\u6807\u9898\u6700\u591A 90 \u4E2A UTF-16 \u5B57\u7B26\uFF0C\u5DE5\u5177\u4E0D\u4F1A\u622A\u65AD");
  if (caption.length > 4e3) return fail5("TikTok \u63CF\u8FF0\u8FDE\u540C\u6807\u9898\u548C\u8BDD\u9898\u6700\u591A 4000 \u4E2A UTF-16 \u5B57\u7B26\uFF0C\u5DE5\u5177\u4E0D\u4F1A\u622A\u65AD");
  const visibility = input.visibility ?? "default";
  if (!["default", "public", "friends", "private"].includes(visibility)) return fail5("\u53EF\u89C1\u8303\u56F4\u652F\u6301 default \u4FDD\u6301\u9875\u9762\u9ED8\u8BA4\u3001public \u516C\u5F00\u3001friends \u597D\u53CB\u6216 private \u4EC5\u81EA\u5DF1");
  const statement3 = input.statement ?? "default";
  if (!["default", "none", "ai"].includes(statement3)) return fail5("\u5185\u5BB9\u6807\u8BB0\u652F\u6301 default \u4FDD\u6301\u9875\u9762\u9ED8\u8BA4\u3001none \u6216 ai");
  return { ...input, title: title4, desc: desc2, tags: normalizedTags, caption, tiktokBody, tiktokTagInput, tiktokHasBody: !!tiktokBody, tiktokHasTags: normalizedTags.length > 0, visibility, statement: statement3, tiktokKind: kind, tiktokAI: statement3 === "ai" };
}
function validateFiles9(kind, variables) {
  const files2 = variables[kind === "image" ? "images" : "video"];
  const max = kind === "image" ? limits.imageCount : 1;
  if (!Array.isArray(files2) || files2.length < 1 || files2.length > max || files2.some((file2) => typeof file2 !== "string" || !file2.trim())) {
    return fail5(kind === "image" ? "TikTok \u7167\u7247\u4F5C\u54C1\u9700\u8981 1\uFF5E35 \u5F20\u672C\u673A\u56FE\u7247" : "TikTok \u89C6\u9891\u53D1\u5E03\u9700\u8981\u4E14\u53EA\u5141\u8BB8\u4E00\u4E2A\u672C\u673A\u89C6\u9891");
  }
  if (new Set(files2).size !== files2.length) return fail5("\u7D20\u6750\u5217\u8868\u5305\u542B\u91CD\u590D\u6587\u4EF6\uFF0C\u8BF7\u6838\u5BF9\u6570\u91CF\u548C\u987A\u5E8F");
  if (kind === "image" && files2.some((file2) => !imageExtensions7.some((ext) => file2.toLowerCase().endsWith(ext)))) return fail5("TikTok \u7167\u7247\u652F\u6301 JPG\u3001JPEG\u3001PNG \u548C WebP");
}

// packages/dabi/dabi-publish/tiktok/page.ts
var helpers4 = String.raw`
const fail = (message, errorCode = 'TIKTOK_FORM_CHANGED') => { throw Object.assign(new Error(message), { errorCode }); };
const all = s => Array.from(document.querySelectorAll(s));
const visible = e => !!e && e.isConnected && !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length) && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden';
const clean = s => String(s || '').replace(/[\u200b\ufeff]/g, '').trim();
const own = () => document.documentElement.__dabiTikTok;
const nodes = () => all('[data-dabi-tiktok-upload], [data-e2e="post_video_button"], [data-e2e="caption_container"], [contenteditable="true"], input[type="file"], input[class*="titleInput"]').slice(0, 30);
function fibersFrom(node) {
  const original = node && node[Object.keys(node).find(k => k.startsWith('__reactFiber'))];
  if (!original) return [];
  // DOM 可复用旧 Fiber，其 return 也可能仍指向旧父节点；沿 current 的 child 关系取已提交祖先。
  const candidates = new Set(), pending = [original];
  let current;
  while (pending.length) {
    const fiber = pending.pop();
    if (!fiber || candidates.has(fiber)) continue;
    candidates.add(fiber);
    if (fiber.stateNode && fiber.stateNode.current) current = fiber.stateNode.current;
    pending.push(fiber.return, fiber.alternate);
  }
  if (current) {
    const paths = [[current]];
    while (paths.length) {
      const path = paths.pop(), fiber = path[path.length - 1];
      if (fiber === original || fiber === original.alternate) return path.reverse();
      for (let child = fiber.child; child; child = child.sibling) if (candidates.has(child)) paths.push([...path, child]);
    }
    return [];
  }
  const fibers = [];
  for (let fiber = original; fiber; fiber = fiber.return) fibers.push(fiber);
  return fibers;
}
function propsFrom(node) {
  return fibersFrom(node).map(f => f.memoizedProps).filter(p => p && typeof p === 'object');
}
function provider(predicate) {
  for (const node of nodes()) for (const f of fibersFrom(node)) {
    const p = f.memoizedProps;
    if (p && typeof p === 'object') {
      if (predicate(p)) return p;
      if (p.value && typeof p.value === 'object' && predicate(p.value)) return p.value;
    }
    // 当前页面的账号和 PostFlow 也绑定在消费组件的 Context 依赖中。
    const seen = new Set();
    for (let d = f.dependencies && f.dependencies.firstContext; d && !seen.has(d); d = d.next) {
      seen.add(d);
      const value = d.memoizedValue;
      if (value && typeof value === 'object' && predicate(value)) return value;
    }
  }
  return null;
}
function store() {
  const p = provider(p => p.store && typeof p.store.getState === 'function' && p.store.getState().uploader);
  if (!p) fail('TikTok 页面状态尚未就绪，请保留原页面');
  return p.store;
}
function flow() { return provider(p => typeof p.getActorRef === 'function' && typeof p.getPluginActions === 'function'); }
function readAccount() {
  if (typeof location !== 'undefined' && /^\/login(?:\/|$)/.test(location.pathname)) fail('请在 TikTok 登录后继续', 'AUTH_REQUIRED');
  const p = provider(p => p.user && typeof p.user.uid === 'string' && p.user.uid);
  const f = flow(), u = f && f.getConfig().userInfo;
  const id = p ? p.user.uid : u && u.uid;
  return typeof id === 'string' && id ? id : null;
}
function account() {
  const id = readAccount();
  if (!id) fail('暂时无法确认 TikTok 当前账号，请保留原页面', 'TIKTOK_ACCOUNT_UNCONFIRMED');
  return id;
}
function owned(ctx) {
  const before = ctx.execute_tiktokPage, work = own();
  if (!before || !work || before.nonce !== work.nonce || before.account !== account() || work.account !== before.account) fail('TikTok 账号或任务页面已变化，请检查原页面');
  if (work.error) fail(work.error, work.kind === 'image' ? 'IMAGE_UPLOAD_FAILED' : 'VIDEO_UPLOAD_FAILED');
  if (work.changes !== 1) fail('本次素材尚未完整注入或被再次替换，请检查原页面');
  return work;
}
function photoState() {
  const f = flow(); if (!f) return null;
  const snap = f.getSnapshot();
  return { instance: f, snap, data: snap.context.pluginStates };
}
function videoState() {
  const state = store().getState(), up = state.uploader;
  if (!up || !Array.isArray(up.fileKeyList) || up.fileKeyList.length !== 1) return null;
  const key = up.fileKeyList[0];
  return { key, info: up.fileInfoMap[key], status: up.uploadStatusMap[key], form: state.form && state.form.videoFormDataMap[key], state };
}
function imageSnapshot(ctx) {
  const work = owned(ctx), current = photoState();
  if (!current) return null;
  if (work.flow && work.flow !== current.instance) fail('TikTok 照片编辑器已被替换');
  work.flow = current.instance;
  if (['idle', 'starting'].includes(current.snap.state)) return null;
  if (current.snap.context.scene !== 'post' || current.snap.state !== 'filling') fail('当前不是本次照片的新建编辑页');
  const photos = current.data.photos && current.data.photos.photos;
  const initial = current.snap.context.startParams && current.snap.context.startParams.extra && current.snap.context.startParams.extra.photos;
  if (!Array.isArray(photos) || photos.length !== work.files.length || !Array.isArray(initial) || initial.length !== photos.length) return null;
  if (photos.some(p => p.status === 'failed')) fail('TikTok 未能接收全部照片，已保留页面，请勿自动重传', 'IMAGE_UPLOAD_FAILED');
  if (photos.some((p, i) => p.id !== initial[i].id)) fail('照片数量或顺序已变化，请检查原页面');
  if (photos.some(p => p.status !== 'success' || !p.uri || !(p.width > 0) || !(p.height > 0))) return null;
  if (!work.imageDimensions) return null;
  if (photos.some((p, i) => p.width !== work.imageDimensions[i].width || p.height !== work.imageDimensions[i].height)) fail('TikTok 照片尺寸或顺序与本次素材不一致');
  if (current.data.photoEditor && current.data.photoEditor.projectsByPhotoId && current.data.photoEditor.projectsByPhotoId.size) fail('本次照片已进入额外编辑，请检查原页面');
  return photos.map(p => ({ id: p.id, uri: p.uri, width: p.width, height: p.height, size: p.size }));
}
function videoSnapshot(ctx) {
  const work = owned(ctx), current = videoState();
  if (!current || !current.info) return null;
  if (['UPLOAD_FAILED', 'PROCESS_FAILED', 'UPLOAD_PAUSED'].includes(current.status)) fail('TikTok 视频上传或处理未完成，已保留页面，请勿自动重传', 'VIDEO_UPLOAD_FAILED');
  const info = current.info, file = work.files[0], raw = info.rawFile;
  if (current.form && (!Array.isArray(current.form.mentionEditorStates) || current.form.mentionEditorStates.length !== 1)) fail('本能力只支持单条视频，不发布拆分片段');
  if (!raw || raw.name !== file.name || raw.size !== file.size) fail('TikTok 当前视频与本次文件不一致');
  if (current.status !== 'UPLOAD_COMPLETE' || !info.vid || ![info.width, info.height, info.duration].every(value => typeof value === 'number' && Number.isFinite(value) && value > 0)) return null;
  const upload = current.state.upload, accountMax = upload && upload.maxVideoDurationInSec;
  if (!upload || upload.hasMaxVideoDurationInSecInitializedByServices !== true || typeof accountMax !== 'number' || !Number.isFinite(accountMax) || accountMax <= 0) return null;
  const max = Math.min(${limits.videoSeconds}, accountMax);
  if (info.duration > max) fail('当前视频时长为 ' + info.duration + ' 秒，超过本账号允许的 ' + max + ' 秒', 'VIDEO_UPLOAD_FAILED');
  return { key: current.key, vid: info.vid, size: raw.size, width: info.width, height: info.height, duration: info.duration };
}
function uploaded(ctx) {
  const value = ctx.tiktokKind === 'image' ? imageSnapshot(ctx) : videoSnapshot(ctx);
  if (!value) return null;
  const signature = JSON.stringify(value), work = own();
  if (work.uploadSignature && work.uploadSignature !== signature) fail('本次素材在上传确认后发生变化，请检查原页面');
  return { value, signature };
}
function stateOfForm(ctx) {
  owned(ctx);
  if (ctx.tiktokKind === 'image') {
    const p = photoState(); if (!p) fail('照片编辑器尚未就绪');
    return { title: p.data.title && p.data.title.title, caption: p.data.caption && p.data.caption.caption,
      visibility: p.data.privacySettings && p.data.privacySettings.visibility, scheduled: !!(p.data.scheduler && p.data.scheduler.isSwitchOn),
      aigc: p.data.aigcInfo && p.data.aigcInfo.aigcLabelType, music: p.data.music && p.data.music.music,
      commercial: !!(p.data.tcmInfo && p.data.tcmInfo.isSwitchOn), data: p.data };
  }
  const v = videoState(); if (!v || !v.form) fail('视频编辑器尚未就绪');
  return { title: '', caption: v.form.mentionEditorStates && v.form.mentionEditorStates[0], visibility: v.form.visibility,
    scheduled: !!v.form.isScheduleSwitchOn || !!v.form.scheduleTime, aigc: v.form.aigcLabelType,
    commercial: !!v.form.isBrandOn || !!(v.form.tcmParams && v.form.tcmParams.commerce_toggle_info && (v.form.tcmParams.commerce_toggle_info.branded_content_type || v.form.tcmParams.commerce_toggle_info.brand_organic_type)), data: v.form };
}
function publishDefaults(form, ctx) {
  const privacy = ctx.tiktokKind === 'image' ? form.data.privacySettings || {} : form.data;
  return JSON.stringify({
    visibility: ctx.visibility === 'default' ? form.visibility : undefined,
    interactions: ['allowComment', 'allowDuet', 'allowStitch', 'allowContentReuse', 'allowAiRemix'].map(key => privacy[key]),
    scheduled: form.scheduled, commercial: form.commercial,
  });
}
function musicSignature(music) {
  return music && JSON.stringify([music.id, music.title, music.authorName, music.playUrl, music.duration, music.coverUrl]);
}
function assertSettings(ctx, final) {
  const form = stateOfForm(ctx);
  if (form.scheduled) fail('当前页面开启了定时发布，本能力只支持立即发布');
  if (form.commercial) fail('当前页面开启了商业内容声明，请先核对商业内容和音乐授权；本能力暂不调整商业推广设置');
  const work = own();
  if (work.defaultSettings && publishDefaults(form, ctx) !== work.defaultSettings) fail('TikTok 默认发布设置发生变化，请检查原页面');
  if (final) {
    const value = ctx.visibility === 'default' ? work.initialVisibility : { public: 0, private: 1, friends: 2 }[ctx.visibility];
    if (form.visibility !== value) fail('TikTok 可见范围尚未正确保存');
    if (ctx.statement === 'default' ? form.aigc !== work.initialAI && form.aigc !== 2 : ctx.statement === 'ai' ? ![1, 2].includes(form.aigc) : ![0, 2].includes(form.aigc)) fail('TikTok AI 内容标记尚未正确保存');
    if (!form.caption || form.caption.getCurrentContent().getPlainText('\n') !== ctx.caption) fail('TikTok 描述或话题尚未完整保存');
    if (ctx.tiktokKind === 'image' && form.title !== ctx.title) fail('TikTok 照片标题尚未完整保存');
    if (ctx.tiktokKind === 'image' && (!work.musicChoice || musicSignature(form.music) !== work.musicChoice)) fail('TikTok 照片配乐尚未保存或已变化，请检查原页面');
  }
  return form;
}
async function poll(check, message, timeout = 30000, code = 'TIKTOK_FORM_CHANGED') {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) { const result = check(); if (result) return result; await new Promise(r => setTimeout(r, 500)); }
  fail(message, code);
}
`;
var fn3 = (body) => `async function(ctx) { ${helpers4}
${body}
}`;
var waitEntry = fn3(String.raw`
await poll(() => {
  const accept = ctx.tiktokKind === 'image' ? 'image/' : 'video/';
  return all('input[type=file]').some(e => !e.disabled && String(e.accept).includes(accept));
}, 'TikTok 上传入口尚未就绪，请检查登录或原页面', 30000, 'TIKTOK_EDITOR_UNAVAILABLE');
`);
var begin5 = fn3(String.raw`
if (location.origin !== 'https://www.tiktok.com' || !/^\/tiktokstudio\/upload\/?$/.test(location.pathname) || /(?:draft_id|item_id)=/.test(location.search)) fail('请使用 TikTok Studio 的新建上传页');
const kind = ctx.tiktokKind, id = await poll(readAccount, '暂时无法确认 TikTok 当前账号，请保留原页面', 30000, 'TIKTOK_ACCOUNT_UNCONFIRMED'), state = store().getState();
if (state.uploader.fileKeyList.length) fail('当前页面已有视频，请保留原页面，不覆盖已有素材');
const p = photoState();
if (p && p.data.photos && p.data.photos.photos.length) fail('当前页面已有照片，请保留原页面');
const inputs = all('input[type=file]').filter(e => !e.disabled && (kind === 'image' ? e.multiple && /image\//.test(e.accept) : /video\//.test(e.accept)));
if (inputs.length !== 1) fail('TikTok 素材上传入口尚未唯一就绪');
const labels = kind === 'image' ? ['选择照片', 'Select photos'] : ['选择视频', 'Select video'];
const buttons = all('button').filter(e => visible(e) && labels.includes(clean(e.textContent)));
if (buttons.length !== 1) fail('未找到唯一可用的素材选择按钮');
buttons[0].setAttribute('data-dabi-tiktok-upload', '1');
const root = document.documentElement, previous = own();
if (previous && previous.listener) document.removeEventListener('change', previous.listener, true);
const work = { nonce: String(Date.now()) + '-' + Math.random().toString(36).slice(2), kind, account: id, changes: 0, files: [], error: null };
const input = inputs[0], paths = kind === 'image' ? ctx.images : ctx.video;
work.listener = event => {
  if (event.target !== input) return;
  const files = Array.from(input.files || []); work.changes++; work.files = files;
  if (work.changes !== 1 || files.length !== paths.length || files.some((f, i) => !Number.isSafeInteger(f.size) || f.size <= 0 || f.name !== paths[i].split(/[\\/]/).pop())) work.error = '实际选择的素材与本次文件列表不一致';
  const max = kind === 'image' ? ${limits.imageBytes} : ${limits.videoBytes};
  if (files.some(f => f.size > max)) work.error = kind === 'image' ? '照片单张不能超过 50 MB' : '视频不能超过 30 GB';
  if (kind === 'video' && files.some(f => !/^video\/[\w.+-]+$/i.test(f.type || ''))) work.error = '无法识别视频格式，请选择 TikTok 支持的视频文件，推荐 MP4';
  if (work.error) { event.stopImmediatePropagation(); event.preventDefault(); return; }
  if (kind === 'image') {
    Promise.all(files.map(file => new Promise((resolve, reject) => {
      const image = new Image(), url = URL.createObjectURL(file);
      const timer = setTimeout(() => { image.src = ''; URL.revokeObjectURL(url); reject(new Error('timeout')); }, 30000);
      image.onload = () => { clearTimeout(timer); const result = { width: image.naturalWidth, height: image.naturalHeight }; URL.revokeObjectURL(url); resolve(result); };
      image.onerror = () => { clearTimeout(timer); URL.revokeObjectURL(url); reject(new Error('decode')); };
      image.src = url;
    }))).then(dimensions => { work.imageDimensions = dimensions; }, () => { work.error = '无法核对本次图片的实际尺寸，请检查原素材'; });
  }
};
root.__dabiTikTok = work; document.addEventListener('change', work.listener, true);
return { nonce: work.nonce, account: id, kind };
`);
var waitUploaded = fn3(String.raw`
let stable = '', since = 0, accountMissingSince = null;
const result = await poll(() => {
  if (!readAccount()) {
    if (accountMissingSince === null) accountMissingSince = Date.now();
    if (Date.now() - accountMissingSince >= 30000) fail('暂时无法确认 TikTok 当前账号，请保留原页面', 'TIKTOK_ACCOUNT_UNCONFIRMED');
    stable = ''; since = 0; return false;
  }
  accountMissingSince = null;
  const next = uploaded(ctx); if (!next) { stable = ''; since = 0; return false; }
  if (stable !== next.signature) { stable = next.signature; since = Date.now(); return false; }
  return Date.now() - since >= 3000 ? next : false;
}, '未能确认 TikTok 已接收全部素材，已保留页面，请勿自动重传', 360000, ctx.tiktokKind === 'image' ? 'IMAGE_UPLOAD_FAILED' : 'VIDEO_UPLOAD_UNCONFIRMED');
own().uploadSignature = result.signature;
const initialForm = assertSettings(ctx, false);
if (![0, 1, 2].includes(initialForm.visibility)) fail('TikTok 默认可见范围尚未就绪');
if (ctx.tiktokKind === 'image' && initialForm.music) fail('当前照片已有配乐，请保留原页面，不覆盖已有音乐');
own().defaultSettings = publishDefaults(initialForm, ctx);
own().initialVisibility = initialForm.visibility;
own().initialAI = initialForm.aigc;
own().initialCaption = initialForm.caption && initialForm.caption.getCurrentContent().getPlainText('\n');
own().initialTitle = initialForm.title;
return { confirmed: true, count: own().files.length };
`);
var captionEditing = String.raw`
function focusNativeCaption(editor) {
  const Editor = editor.native.editorState.constructor;
  if (typeof Editor.moveFocusToEnd !== 'function') fail('TikTok 描述编辑器已变化');
  editor.element.focus();
  editor.native.onChange(Editor.moveFocusToEnd(editor.native.editorState));
}
function appendCaptionParagraph(native) {
  const state = native.editorState, content = state.getCurrentContent();
  const Content = content.constructor, Editor = state.constructor;
  if (typeof Content.createFromText !== 'function' || typeof Editor.push !== 'function' || typeof Editor.forceSelection !== 'function') fail('TikTok 描述编辑器已变化');
  const block = Content.createFromText('').getFirstBlock();
  const selection = state.getSelection().merge({ anchorKey: block.getKey(), focusKey: block.getKey(), anchorOffset: 0, focusOffset: 0, isBackward: false, hasFocus: true });
  // 保留已有内容块、话题实体及样式，只追加空段落并将原生光标固定在段末。
  const nextContent = content.merge({ blockMap: content.getBlockMap().set(block.getKey(), block), selectionBefore: state.getSelection(), selectionAfter: selection });
  native.onChange(Editor.forceSelection(Editor.push(state, nextContent, 'split-block'), selection));
}
`;
var captionHelpers = captionEditing + String.raw`
function captionEditor(ctx) {
  const expected = stateOfForm(ctx).caption;
  if (!expected || typeof expected.getCurrentContent !== 'function') return null;
  const text = expected.getCurrentContent().getPlainText('\n');
  const editors = all('[contenteditable=true]').filter(visible).map(element => {
    const props = propsFrom(element);
    const outer = props.find(p => p.value === expected && typeof p.onChange === 'function');
    const native = props.find(p => p.editorState && typeof p.editorState.getCurrentContent === 'function' && typeof p.onChange === 'function');
    // 两层可持有不同的空 ContentState；就绪条件按内容和归属判断，不要求对象引用相等。
    return outer && native ? { element, native, text } : null;
  }).filter(Boolean);
  if (editors.length > 1) fail('TikTok 描述编辑器不唯一，请检查原页面');
  return editors[0] || null;
}
function captionAtEnd(state) {
  const selection = state.getSelection(), last = state.getCurrentContent().getLastBlock();
  return selection.getHasFocus() && selection.isCollapsed() && selection.getAnchorKey() === last.getKey() && selection.getAnchorOffset() === last.getLength();
}
function stopCaption(work) {
  const guard = work.captionGuard;
  if (!guard) return;
  guard.element.removeEventListener('beforeinput', guard.listener, true);
  clearTimeout(guard.timer);
  delete work.captionGuard;
}
async function focusCaption(ctx, text) {
  const editor = await poll(() => {
    if (!uploaded(ctx)) return false;
    assertSettings(ctx, false);
    const current = captionEditor(ctx);
    return current && current.text === text && current.native.editorState.getCurrentContent().getPlainText('\n') === text ? current : false;
  }, 'TikTok 描述编辑器尚未就绪，请保留原页面', 30000, 'TIKTOK_CAPTION_UNCONFIRMED');
  editor.element.setAttribute('data-dabi-tiktok-caption', '1');
  focusNativeCaption(editor);
  await poll(() => {
    const current = captionEditor(ctx);
    return current && current.element === editor.element && current.text === text && captionAtEnd(current.native.editorState);
  }, 'TikTok 描述光标尚未就绪，请保留原页面', 30000, 'TIKTOK_CAPTION_UNCONFIRMED');
  return editor.element;
}
`;
var captionFn = (body) => fn3(captionHelpers + body);
var prepareCaption = captionFn(String.raw`
const work = owned(ctx);
if (work.captionStarted) fail('本次描述已经开始填写，请检查原页面，不会重复输入');
if (!uploaded(ctx)) fail('素材尚未处理完成');
const form = assertSettings(ctx, false);
const max = store().getState().upload.captionMaxLength;
if (!Number.isInteger(max) || ctx.caption.length > max) fail('本账号的描述长度不足以容纳完整文案和话题');
if (!form.caption || form.caption.getCurrentContent().getPlainText('\n') !== work.initialCaption) fail('TikTok 描述在填写前已变化，请检查原页面');
if (work.initialCaption !== '') {
  // 视频编辑器会以本次文件名预填描述，仅替换这个已核实的默认值，不覆盖已有用户正文。
  const filename = work.files[0] && work.files[0].name;
  if (ctx.tiktokKind !== 'video' || !filename || work.initialCaption !== filename.replace(/\.[^.]+$/, '')) fail('TikTok 描述已有内容，请保留原页面');
  const editor = captionEditor(ctx);
  if (!editor || editor.native.editorState.getCurrentContent().getPlainText('\n') !== work.initialCaption) fail('TikTok 描述编辑器尚未就绪');
  const state = editor.native.editorState, Content = state.getCurrentContent().constructor, Editor = state.constructor;
  if (typeof Content.createFromText !== 'function' || typeof Editor.createWithContent !== 'function') fail('TikTok 描述编辑器已变化');
  editor.native.onChange(Editor.createWithContent(Content.createFromText(''), state.getDecorator()));
}
const element = await focusCaption(ctx, '');
const guard = { element, listener: null, timer: null };
const keepAlive = () => {
  clearTimeout(guard.timer);
  guard.timer = setTimeout(() => { work.captionError = 'TikTok 描述填写已中断，请检查原页面'; stopCaption(work); }, 30000);
};
guard.listener = event => {
  keepAlive();
  // 普通字符仍由原编辑器逐字接收；不能把换行当 insertText 交给 Draft 的默认浏览器处理。
  if (event.inputType !== 'insertText' || event.data !== '\n') return;
  event.preventDefault(); event.stopImmediatePropagation();
  try {
    if (own() !== work || owned(ctx) !== work) fail('TikTok 账号或任务页面已变化，请检查原页面');
    const current = captionEditor(ctx);
    if (!current || current.element !== element) fail('TikTok 描述编辑器已变化');
    const content = current.native.editorState.getCurrentContent();
    if (!ctx.caption.startsWith(content.getPlainText('\n') + '\n')) fail('TikTok 描述在换行前与本次文案不一致，请检查原页面');
    appendCaptionParagraph(current.native);
  } catch (error) {
    work.captionError = error.message || 'TikTok 描述换行未保存，请检查原页面';
    stopCaption(work);
  }
};
work.captionStarted = true; work.captionGuard = guard;
element.addEventListener('beforeinput', guard.listener, true);
// 取消或中途失败后也会释放临时处理；不接管用户的 Enter/insertParagraph 操作。
keepAlive();
return { ready: true };
`);
var prepareTags = captionFn(String.raw`
const work = own();
try {
  owned(ctx);
  if (!work.captionGuard || work.captionError) fail(work.captionError || 'TikTok 描述填写已中断，请检查原页面', 'TIKTOK_CAPTION_UNCONFIRMED');
  await focusCaption(ctx, ctx.tiktokBody);
  return { ready: true };
} catch (error) { if (work) stopCaption(work); throw error; }
`);
var waitCaption = captionFn(String.raw`
const work = own();
try {
  owned(ctx);
  await poll(() => {
    if (work.captionError) fail(work.captionError, 'TIKTOK_CAPTION_UNCONFIRMED');
    if (!uploaded(ctx)) return false;
    const form = assertSettings(ctx, false), editor = captionEditor(ctx);
    return form.caption && form.caption.getCurrentContent().getPlainText('\n') === ctx.caption
      && editor && editor.native.editorState.getCurrentContent().getPlainText('\n') === ctx.caption;
  }, 'TikTok 描述或话题与本次文案不一致，已停止发布并保留原页面', 30000, 'TIKTOK_CAPTION_UNCONFIRMED');
  const element = work.captionGuard && work.captionGuard.element;
  if (element) element.blur();
  return { confirmed: true };
} finally { if (work) stopCaption(work); }
`);
var title3 = fn3(String.raw`
owned(ctx); const p = photoState(); if (!p) fail('照片编辑器尚未就绪');
if (p.data.title.title !== own().initialTitle || clean(own().initialTitle)) fail('照片标题已有内容，请保留原页面');
const input = all('input[class*="titleInput"]').filter(visible);
if (input.length !== 1 || input[0].disabled) fail('照片标题输入框尚未唯一就绪');
input[0].setAttribute('data-dabi-tiktok-title', '1'); input[0].focus(); input[0].select();
`);
var settings = fn3(String.raw`
if (!uploaded(ctx)) fail('素材尚未处理完成');
assertSettings(ctx, false);
if (ctx.visibility === 'default') return;
const scope = document.querySelector('[data-e2e="video_visibility_container"]');
if (!scope || !visible(scope)) fail('TikTok 可见范围选项尚未就绪');
const value = String({ public: 0, private: 1, friends: 2 }[ctx.visibility]);
const choices = all('[data-e2e="video_visibility_container"] button, [data-e2e="video_visibility_container"] [role=combobox]').filter(visible).map(e => propsFrom(e).find(p => Array.isArray(p.options) && typeof p.onChange === 'function' && p.options.some(o => String(o.value) === value))).filter(Boolean);
const unique = [...new Set(choices)];
if (unique.length !== 1) fail('TikTok 可见范围控件已变化');
const option = unique[0].options.find(o => String(o.value) === value);
if (!option || option.disabled) fail('本账号当前不允许所选可见范围');
unique[0].onChange(value);
`);
var prepareMusic = fn3(String.raw`
if (!uploaded(ctx)) fail('素材尚未处理完成');
const form = assertSettings(ctx, false);
if (form.music || own().musicChoice) fail('本次照片已有配乐，请保留原页面');
const buttons = all('button').filter(e => visible(e) && !e.disabled && ['添加音乐', '添加声音', 'Add sound'].includes(clean(e.textContent).replace(/^\+\s*/, '')));
const candidates = buttons.filter(e => propsFrom(e).some(p => p.enableContentBasedRecommend === true && typeof p.fetchContentBasedRecommendMusicList === 'function' && typeof p.onSelect === 'function'));
if (candidates.length !== 1) fail('本次照片的推荐音乐入口尚未唯一就绪', 'TIKTOK_MUSIC_UNAVAILABLE');
candidates[0].setAttribute('data-dabi-tiktok-add-music', '1');
`);
var chooseMusic = fn3(String.raw`
const choices = await poll(() => {
  if (!uploaded(ctx)) fail('素材尚未处理完成');
  if (assertSettings(ctx, false).music || own().musicChoice) fail('照片配乐已变化，请保留原页面');
  const roots = all('.MusicPickerView__root').filter(visible);
  if (roots.length > 1) fail('照片选曲窗口不唯一');
  if (!roots.length) return false;
  const root = roots[0], props = propsFrom(root);
  if (!props.some(p => p.enableContentBasedRecommend === true && typeof p.fetchContentBasedRecommendMusicList === 'function')) fail('未能确认本次照片的内容推荐音乐，请保留原页面', 'TIKTOK_MUSIC_UNAVAILABLE');
  const items = Array.from(root.querySelectorAll('.MusicPanelMusicItem__wrap')).filter(visible);
  const result = [];
  for (const element of items) {
    const p = propsFrom(element).find(p => p.music && typeof p.music.id === 'string');
    if (!p) continue;
    const music = p.music;
    if (!clean(music.id) || !clean(music.title) || !/^https:\/\//.test(music.playUrl || '') || !Number.isFinite(music.duration) || music.duration <= 0 || music.tab !== 'for_you') continue;
    const buttons = Array.from(element.querySelectorAll('button.MusicPickerView__addButton')).filter(e => visible(e) && !e.disabled && e.getAttribute('aria-disabled') !== 'true' && ['使用', 'Use'].includes(clean(e.textContent)));
    if (buttons.length === 1 && !result.some(item => item.music.id === music.id)) result.push({ music, button: buttons[0] });
  }
  return result.length ? result : false;
}, '没有找到适合本次照片且可用的推荐音乐，已保留页面', 30000, 'TIKTOK_MUSIC_UNAVAILABLE');
const selected = choices[Math.floor(Math.random() * choices.length)], signature = musicSignature(selected.music);
own().musicChoice = signature;
const button = selected.button;
button.addEventListener('click', event => {
  try {
    if (!uploaded(ctx)) fail('素材已变化');
    if (assertSettings(ctx, false).music) fail('照片配乐已变化');
    const current = propsFrom(button).find(p => p.music && typeof p.music.id === 'string');
    if (!current || musicSignature(current.music) !== signature) fail('推荐音乐已变化');
  } catch { event.preventDefault(); event.stopImmediatePropagation(); }
}, { capture: true, once: true });
button.setAttribute('data-dabi-tiktok-use-music', '1');
`);
var waitMusic = fn3(String.raw`
await poll(() => {
  if (!uploaded(ctx)) fail('素材尚未处理完成');
  const music = assertSettings(ctx, false).music;
  return own().musicChoice && musicSignature(music) === own().musicChoice && !all('.MusicPickerView__root').some(visible);
}, 'TikTok 照片配乐尚未保存，已保留页面', 30000, 'TIKTOK_MUSIC_UNAVAILABLE');
`);
var requestAI = fn3(String.raw`
if (!uploaded(ctx)) fail('素材尚未处理完成');
if ([1, 2].includes(stateOfForm(ctx).aigc)) return;
if (ctx.tiktokKind === 'image') {
  const p = photoState(); if (!p.data.aigcInfo || !p.data.aigcInfo.show) fail('本账号暂未开放 AI 内容标记，请先在原页面处理');
  p.instance.getPluginActions('aigcInfo').setAigcLabelType(1); return;
}
const options = all('[role=switch], input[type=checkbox]').filter(visible).map(e => propsFrom(e).find(p => typeof p.onToggleChange === 'function' && typeof p.learnMoreLink === 'string' && p.learnMoreLink.startsWith('https://www.tiktok.com/tns-inapp/pages/ai-generated-content'))).filter(Boolean);
const setters = [...new Set(options)]; if (setters.length !== 1 || setters[0].isDisabled) fail('未能确认可用的视频 AI 标记控件，请先在原页面处理');
setters[0].onToggleChange(true);
`);
var aiModalHelpers = String.raw`
function aiModal() {
  const candidates = all('[role=dialog]').filter(visible).map(e => propsFrom(e).find(p => typeof p.onClickOk === 'function' && typeof p.communityGuidelinesLink === 'string' && p.communityGuidelinesLink.startsWith('https://www.tiktok.com/community-guidelines/') && p.communityGuidelinesLink.includes('/integrity-authenticity/'))).filter(Boolean);
  return [...new Set(candidates)];
}
`;
var waitAI = fn3(`${aiModalHelpers}
${String.raw`
return poll(() => {
  owned(ctx);
  if ([1, 2].includes(stateOfForm(ctx).aigc)) return { confirmNeeded: false };
  const modals = aiModal(); if (modals.length > 1) fail('AI 内容说明弹窗不唯一');
  return modals.length === 1 ? { confirmNeeded: true } : false;
}, 'TikTok AI 标记或说明弹窗尚未就绪');
`}`);
var confirmAI = fn3(`${aiModalHelpers}
${String.raw`
owned(ctx); if (!ctx.execute_tiktokAIState || !ctx.execute_tiktokAIState.confirmNeeded) return;
if (!uploaded(ctx)) fail('素材已变化');
const modals = aiModal(); if (modals.length !== 1) fail('AI 内容说明弹窗已变化，请检查原页面');
modals[0].onClickOk();
`}`);
var verifyAndMarkSubmit = fn3(String.raw`
let lastFailure = null;
try {
  await poll(() => {
    if (!uploaded(ctx)) { lastFailure = null; return false; }
    try { assertSettings(ctx, true); return true; }
    catch (error) { if (error.errorCode === 'TIKTOK_FORM_CHANGED') { lastFailure = error; return false; } throw error; }
  }, 'TikTok 文案或发布设置尚未保存', 30000, 'TIKTOK_FORM_UNCONFIRMED');
} catch (error) {
  if (error.errorCode === 'TIKTOK_FORM_UNCONFIRMED' && lastFailure) throw lastFailure;
  throw error;
}
const candidates = ctx.tiktokKind === 'video' ? all('button[data-e2e="post_video_button"]') : all('button').filter(e => ['发布', 'Post'].includes(clean(e.textContent)));
const buttons = candidates.filter(e => visible(e) && !e.disabled && e.getAttribute('aria-disabled') !== 'true');
if (buttons.length !== 1) fail('发布按钮尚未唯一就绪，请检查原页面', 'PUBLISH_BUTTON_UNAVAILABLE');
const submit = buttons[0];
if (submit.__dabiTikTokSubmitGuard) submit.removeEventListener('click', submit.__dabiTikTokSubmitGuard, true);
submit.__dabiTikTokSubmitGuard = event => {
  try { if (!uploaded(ctx)) fail('素材已变化'); assertSettings(ctx, true); }
  catch { event.stopImmediatePropagation(); event.preventDefault(); }
};
submit.addEventListener('click', submit.__dabiTikTokSubmitGuard, true);
submit.setAttribute('data-dabi-tiktok-submit', '1');
return { ready: true, count: own().files.length, visibility: ctx.visibility, statement: ctx.statement };
`);

// packages/dabi/dabi-publish/tiktok/onboarding.ts
var helpers5 = String.raw`
const promptText = e => clean(e && e.textContent).replace(/\s+/g, ' ');
const promptFail = message => fail(message, 'TIKTOK_UPLOAD_PROMPT_BLOCKED');
const promptLabels = {
  auto: ['开启自动内容检查？', '开启自动内容检查?', 'Turn on automatic content checks?'],
  mobile: ['在手机上预览你的视频', 'Preview your video on your phone'],
};
function promptCheckpoint(ctx) {
  if (ctx.tiktokKind !== 'video') promptFail('当前不是本次视频上传流程');
  if (location.origin !== 'https://www.tiktok.com' || !/^\/tiktokstudio\/upload\/?$/.test(location.pathname)) promptFail('视频上传页面已变化，请检查原页面');
  const media = uploaded(ctx);
  if (!media) promptFail('本次视频尚未确认上传完成，请保留原页面');
  const work = owned(ctx);
  return { work, signature: media.signature };
}
function promptAgreement() {
  const state = store().getState().studioSettings, agreement = state && state.settings && state.settings.agreement;
  return agreement ? JSON.stringify([agreement.autoCopyrightCheck, agreement.autoLiteContentCheck]) : null;
}
function promptCandidates() {
  const candidates = [], roots = new Set();
  // 原生弹窗可能使用组件化标题而没有旧版 modal-title；标题、说明和按钮仍须同时匹配。
  const titles = all('.modal-title, [role=dialog] *, [aria-modal=true] *, dialog[open] *').filter(visible)
    .filter(e => promptLabels.auto.includes(promptText(e)) && !Array.from(e.children).some(child => promptLabels.auto.includes(promptText(child))));
  for (const title of titles) {
    let root = title.parentElement;
    while (root && root !== document.body && !Array.from(root.querySelectorAll('button')).some(e => ['开启', 'Turn on'].includes(promptText(e)))) root = root.parentElement;
    if (!root || root === document.body || roots.has(root)) continue;
    const text = promptText(root), lower = text.toLowerCase();
    if (!(text.includes('版权') && text.includes('设置')) && !(lower.includes('copyright') && lower.includes('settings'))) promptFail('自动内容检查提示的说明已变化，请检查原页面');
    const buttons = Array.from(root.querySelectorAll('button')).filter(e => visible(e) && promptText(e));
    const button = buttons[0];
    if (buttons.length !== 2 || !['取消', 'Cancel'].includes(promptText(button)) || !['开启', 'Turn on'].includes(promptText(buttons[1]))) promptFail('自动内容检查提示的按钮已变化，请检查原页面');
    roots.add(root);
    candidates.push({ kind: 'auto', root, button });
  }
  for (const root of all('.tutorial-tooltip').filter(visible)) {
    if (!promptLabels.mobile.includes(promptText(root.querySelector('.tutorial-tooltip__title')))) continue;
    const desc = promptText(root.querySelector('.tutorial-tooltip__desc'));
    const descriptions = ['现在，你可以查看视频在 TikTok 上的展示效果。', '现在，你可以查看视频在TikTok上的展示效果。', 'Now you can view your video as it will appear on TikTok.'];
    const buttons = Array.from(root.querySelectorAll('button')).filter(visible);
    if (!descriptions.some(text => text.replace(/\s+/g, '') === desc.replace(/\s+/g, '')) || !root.querySelector('.tutorial-tooltip__image') || buttons.length !== 1 || !root.querySelector('.tutorial-tooltip__footer')?.contains(buttons[0]) || !['知道了', 'Got it'].includes(promptText(buttons[0]))) promptFail('手机预览引导提示已变化，请检查原页面');
    candidates.push({ kind: 'mobile', root, button: buttons[0] });
  }
  if (new Set(candidates.map(item => item.kind)).size !== candidates.length) promptFail('视频上传提示不唯一，请检查原页面');
  const unknown = all('[role=dialog], [aria-modal=true], dialog[open], .tutorial-tooltip').filter(visible)
    .some(e => !candidates.some(item => e.contains(item.root) || item.root.contains(e)));
  if (unknown) promptFail('视频上传后出现了未识别的提示，请先检查原页面');
  return candidates;
}
function promptClickable(item) {
  const button = item.button;
  if (!button || !visible(button) || button.disabled || button.getAttribute('aria-disabled') === 'true') return false;
  const rect = button.getBoundingClientRect(), x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
  const hit = document.elementFromPoint(x, y);
  return !!hit && (hit === button || button.contains(hit));
}
function promptState(work) {
  return work.videoPrompts || (work.videoPrompts = { handled: {}, pending: null, sequence: 0 });
}
`;
var inspect = fn3(`${helpers5}
${String.raw`
let quietSince = Date.now();
return poll(() => {
  const { work, signature } = promptCheckpoint(ctx), state = promptState(work), candidates = promptCandidates();
  if (candidates.some(item => state.handled[item.kind])) promptFail('已处理的视频提示再次出现，请检查原页面，不会重复点击');
  if (!candidates.length) {
    if (Date.now() - quietSince < 3000) return false;
    state.pending = null; return { kind: 'none' };
  }
  quietSince = Date.now();
  const clickable = candidates.filter(promptClickable);
  if (clickable.length !== 1) return false;
  const item = clickable[0], token = work.nonce + ':' + (++state.sequence);
  state.pending = { ...item, token, signature, agreement: item.kind === 'auto' ? promptAgreement() : null };
  return { kind: item.kind, token };
}, '视频上传提示尚未就绪或被遮挡，请检查原页面', 30000, 'TIKTOK_UPLOAD_PROMPT_BLOCKED');
`}`);
var acknowledge = fn3(`${helpers5}
${String.raw`
const { work, signature } = promptCheckpoint(ctx), state = promptState(work), plan = ctx.execute_tiktokPrompt;
if (!plan || plan.kind === 'none') return { skipped: true };
const pending = state.pending;
if (!pending || pending.token !== plan.token || pending.kind !== plan.kind || pending.signature !== signature || state.handled[plan.kind]) promptFail('视频上传提示或本次素材已变化，请检查原页面');
const current = promptCandidates().find(item => item.kind === plan.kind);
if (!current || current.root !== pending.root || current.button !== pending.button || (pending.agreement !== null && promptAgreement() !== pending.agreement) || !promptClickable(current)) promptFail('视频上传提示或自动检查设置已变化，请检查原页面');
state.handled[plan.kind] = true;
pending.clicked = true;
current.button.click();
return { handled: plan.kind };
`}`);
var waitClosed = fn3(`${helpers5}
${String.raw`
const { work } = promptCheckpoint(ctx), pending = promptState(work).pending;
if (!pending || !pending.clicked) return { skipped: true };
return poll(() => {
  promptCheckpoint(ctx);
  if (visible(pending.root)) return false;
  if (pending.kind === 'auto' && pending.agreement !== null && promptAgreement() !== pending.agreement) promptFail('取消自动检查后设置发生变化，请检查原页面');
  return { closed: pending.kind };
}, '视频上传提示尚未关闭，请检查原页面，不要重复点击', 30000, 'TIKTOK_UPLOAD_PROMPT_BLOCKED');
`}`);
var ready3 = fn3(`${helpers5}
${String.raw`
let quietSince = Date.now();
return poll(() => {
  promptCheckpoint(ctx);
  if (promptCandidates().length) promptFail('视频上传提示仍需处理，请检查原页面，不会重复点击');
  return Date.now() - quietSince >= 3000 ? { ready: true } : false;
}, '视频上传提示尚未处理完成，请检查原页面', 10000, 'TIKTOK_UPLOAD_PROMPT_BLOCKED');
`}`);

// packages/dabi/dabi-publish/tiktok/receipt.ts
var record15 = (value) => value !== null && typeof value === "object" && !Array.isArray(value) ? value : void 0;
function parsePublishReceipt11({ status, body }) {
  const unknown4 = () => {
    throw publishError("PUBLISH_RESULT_UNKNOWN", "\u672A\u80FD\u786E\u8BA4 TikTok \u7684\u53D1\u5E03\u7ED3\u679C\uFF0C\u8BF7\u5148\u68C0\u67E5\u539F\u9875\u9762\u6216\u4F5C\u54C1\u7BA1\u7406\uFF0C\u4E0D\u8981\u91CD\u590D\u53D1\u5E03");
  };
  if (!Number.isInteger(status) || status < 200 || status >= 300) return unknown4();
  const data = record15(body);
  if (!data || typeof data.status_code !== "number") return unknown4();
  if (data.status_code !== 0) throw publishError("PUBLISH_REJECTED", "TikTok \u672A\u53D7\u7406\u672C\u6B21\u53D1\u5E03\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762\u7684\u8D26\u53F7\u6216\u5185\u5BB9\u63D0\u793A");
  const list = data.single_post_resp_list;
  if (!Array.isArray(list) || list.length !== 1) return unknown4();
  const item = record15(list[0]);
  if (!item || typeof item.status_code !== "number") return unknown4();
  if (item.status_code !== 0) throw publishError("PUBLISH_REJECTED", "TikTok \u672A\u53D7\u7406\u672C\u6761\u4F5C\u54C1\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762\u7684\u8D26\u53F7\u6216\u5185\u5BB9\u63D0\u793A");
  const id = typeof item.item_id === "string" ? item.item_id : typeof item.item_id === "number" && Number.isSafeInteger(item.item_id) ? String(item.item_id) : "";
  if (!/^[1-9]\d*$/.test(id)) return unknown4();
  return { accepted: true, itemId: id };
}

// packages/dabi/dabi-publish/tiktok/index.ts
var execute11 = (fn4, description, saveAs) => ({ action: "execute", description, params: { fn: fn4, ...saveAs ? { saveAs } : {} } });
function create6(kind) {
  const image2 = kind === "image";
  const variables = [
    { key: image2 ? "images" : "video", type: "files", label: image2 ? "1\uFF5E35\u5F20\u672C\u673A\u56FE\u7247\uFF0C\u6BCF\u5F20\u6700\u592750 MB\uFF0C\u4FDD\u6301\u539F\u987A\u5E8F" : "\u4E00\u4E2A\u672C\u673A\u89C6\u9891\uFF0C\u6700\u592730 GB\u3001\u6700\u957F60\u5206\u949F\uFF0C\u4ECD\u53D7\u8D26\u53F7\u5B9E\u9645\u6743\u9650\u9650\u5236\uFF1B\u63A8\u8350MP4\uFF0C\u5176\u4ED6\u4E3B\u6D41\u683C\u5F0F\u7531\u9875\u9762\u8BC6\u522B", accept: image2 ? imageExtensions7.join(",") : videoAccept },
    { key: "title", type: "text", label: image2 ? "\u6839\u636E\u63D0\u793A\u8BCD\u4E3B\u9898\u548C\u672C\u6B21\u56FE\u7247\u751F\u6210\u7684\u5B8C\u6574\u6807\u9898\uFF0C\u5FC5\u586B\uFF0C\u6700\u591A90\u4E2AUTF-16\u5B57\u7B26" : "\u53EF\u9009\u6807\u9898\uFF0C\u6309\u539F\u6587\u653E\u5728\u89C6\u9891\u63CF\u8FF0\u7B2C\u4E00\u6BB5" },
    { key: "desc", type: "textarea", label: image2 ? "\u6839\u636E\u63D0\u793A\u8BCD\u4E3B\u9898\u548C\u672C\u6B21\u56FE\u7247\u751F\u6210\u7684\u5B8C\u6574\u63CF\u8FF0\uFF0C\u5FC5\u586B\uFF0C\u8FDE\u540C\u8BDD\u9898\u6700\u591A4000\u4E2AUTF-16\u5B57\u7B26" : "\u63CF\u8FF0\uFF0C\u4FDD\u7559\u6BB5\u843D\uFF1B\u5408\u5E76\u6807\u9898\u548C\u8BDD\u9898\u540E\u6700\u591A4000\u4E2AUTF-16\u5B57\u7B26" },
    { key: "tags", type: "text", label: "\u6700\u591A50\u4E2A\u8BDD\u9898\uFF0C\u540D\u79F0\u6570\u7EC4\u6216\u4EE5\u7A7A\u683C\u5206\u9694\u7684#\u8BDD\u9898\uFF0C\u4E0D\u9759\u9ED8\u622A\u65AD" },
    { key: "visibility", type: "select", label: "\u9ED8\u8BA4\u4FDD\u7559\u9875\u9762\u53EF\u89C1\u8303\u56F4\uFF1B\u4EC5\u7528\u6237\u660E\u786E\u8981\u6C42\u65F6\u8C03\u6574", default: "default", options: [{ value: "default", label: "\u4FDD\u6301\u9875\u9762\u9ED8\u8BA4" }, { value: "public", label: "\u516C\u5F00\uFF08\u79C1\u5BC6\u8D26\u53F7\u4E3A\u7C89\u4E1D\u53EF\u89C1\uFF09" }, { value: "friends", label: "\u597D\u53CB\u53EF\u89C1" }, { value: "private", label: "\u4EC5\u81EA\u5DF1" }] },
    { key: "statement", type: "select", label: "\u9ED8\u8BA4\u4FDD\u7559\u9875\u9762\u5185\u5BB9\u6807\u8BB0\uFF1B\u4EC5\u7528\u6237\u660E\u786E\u8981\u6C42\u65F6\u8C03\u6574\uFF0C\u4FDD\u7559\u81EA\u52A8\u6807\u8BB0", default: "default", options: [{ value: "default", label: "\u4FDD\u6301\u9875\u9762\u9ED8\u8BA4" }, { value: "none", label: "\u666E\u901A\u5185\u5BB9" }, { value: "ai", label: "AI\u751F\u6210\u5185\u5BB9" }] }
  ];
  return {
    prepareVariables: (v) => prepareVariables11(kind, v),
    validateVariables: (v) => validateFiles9(kind, v),
    responseHandlers: { "tiktok-publish": parsePublishReceipt11 },
    script: {
      id: image2 ? "tiktok-image" : "tiktok-video",
      platform: "tiktok",
      name: image2 ? "TikTok \xB7 \u53D1\u5E03\u7167\u7247" : "TikTok \xB7 \u53D1\u5E03\u89C6\u9891",
      taskName: `tiktok_publish_${kind}`,
      startUrl: `https://www.tiktok.com/tiktokstudio/upload?from=webapp&tab=${image2 ? "photo" : "video"}`,
      description: image2 ? "\u6309 TikTok \u5E73\u53F0\u8D44\u6599\u51C6\u5907\u4E3B\u9898\u53CA\u56FE\u7247\u5BF9\u5E94\u7684\u6807\u9898\u548C\u63CF\u8FF0\uFF0C\u4ECE\u672C\u6B21\u7167\u7247\u7684\u63A8\u8350\u97F3\u4E50\u4E2D\u968F\u673A\u9009\u4E00\u9996\uFF0C\u4FDD\u7559\u9ED8\u8BA4\u5C01\u9762\u548C\u53D1\u5E03\u8BBE\u7F6E\u3002\u5355\u6B21\u7ACB\u5373\u53D1\u5E03\uFF0C\u4E0D\u81EA\u52A8\u91CD\u4F20\uFF1B\u5E73\u53F0\u53D7\u7406\u4E0D\u4EE3\u8868\u5BA1\u6838\u901A\u8FC7\u6216\u516C\u5F00\u53EF\u89C1\u3002" : "\u5355\u6761\u7ACB\u5373\u53D1\u5E03\uFF1B\u590D\u7528\u5F53\u524D\u767B\u5F55\u3001\u539F\u6587\u4EF6\u3001\u9ED8\u8BA4\u5C01\u9762\u53CA\u89C6\u9891\u539F\u58F0\uFF0C\u4FDD\u7559\u9875\u9762\u9ED8\u8BA4\u53D1\u5E03\u8BBE\u7F6E\uFF0C\u4E0D\u81EA\u52A8\u914D\u4E50\u6216\u91CD\u4F20\u3002\u5E73\u53F0\u53D7\u7406\u4E0D\u4EE3\u8868\u5BA1\u6838\u901A\u8FC7\u6216\u516C\u5F00\u53EF\u89C1\u3002\u89C6\u9891\u63A8\u83501080p\u30011440p\u62164K\uFF0C16:9\u6A2A\u5C4F\u62169:16\u7AD6\u5C4F\uFF1B\u5206\u8FA8\u7387\u4E0E\u6BD4\u4F8B\u4EC5\u4E3A\u63A8\u8350\u3002",
      dedupeWindowMs: 3e5,
      humanize: { typingSpeed: "normal", mouseSpeed: "normal", mistakeRate: 0, extraPauseRate: 0 },
      variables,
      steps: [
        execute11(waitEntry, "\u7B49\u5F85 TikTok \u4E0A\u4F20\u5165\u53E3"),
        execute11(begin5, "\u6838\u5BF9\u8D26\u53F7\u3001\u7A7A\u767D\u4E0A\u4F20\u9875\u4E0E\u672C\u6B21\u7D20\u6750", "tiktokPage"),
        // 原生文件选择器派发路径，不经过 inputSelector 的整文件 base64 注入，也不受 observed 快照256 MiB预算限制。
        { action: "upload", target: { selector: '[data-dabi-tiktok-upload="1"]' }, value: image2 ? "{{images}}" : "{{video}}", description: "\u9009\u62E9\u5E76\u4E0A\u4F20\u672C\u6B21\u539F\u6587\u4EF6" },
        execute11(waitUploaded, "\u7B49\u5F85\u5168\u90E8\u7D20\u6750\u4E0A\u4F20\u5904\u7406\u5B8C\u6210\u5E76\u6838\u5BF9\u672C\u6B21\u8EAB\u4EFD", "tiktokUpload"),
        ...!image2 ? [
          // 最多处理两种提示各一次；额外一轮观察覆盖先无提示、随后异步出现的情况。
          ...Array.from({ length: 3 }, () => [
            execute11(inspect, "\u68C0\u67E5\u89C6\u9891\u4E0A\u4F20\u540E\u7684\u9996\u6B21\u63D0\u793A", "tiktokPrompt"),
            execute11(acknowledge, "\u5904\u7406\u5DF2\u786E\u8BA4\u7684\u89C6\u9891\u4E0A\u4F20\u63D0\u793A"),
            execute11(waitClosed, "\u786E\u8BA4\u63D0\u793A\u5173\u95ED\u5E76\u4FDD\u7559\u539F\u6709\u68C0\u67E5\u8BBE\u7F6E")
          ]).flat(),
          execute11(ready3, "\u786E\u8BA4\u89C6\u9891\u4E0A\u4F20\u63D0\u793A\u5DF2\u5904\u7406\u5B8C\u6210")
        ] : [],
        ...image2 ? [execute11(title3, "\u9009\u4E2D\u7167\u7247\u6807\u9898\u8F93\u5165\u6846"), { action: "type", target: { selector: '[data-dabi-tiktok-title="1"]' }, noClick: true, value: "{{title}}", description: "\u586B\u5199\u5B8C\u6574\u7167\u7247\u6807\u9898" }] : [],
        execute11(prepareCaption, "\u51C6\u5907\u672C\u6B21\u63CF\u8FF0\u7F16\u8F91\u5668"),
        { action: "type", target: { selector: '[data-dabi-tiktok-caption="1"]' }, noClick: true, value: "{{tiktokBody}}", when: "tiktokHasBody", description: "\u9010\u5B57\u586B\u5199\u63CF\u8FF0\u5E76\u4FDD\u6301\u6BB5\u843D\u987A\u5E8F" },
        { ...execute11(prepareTags, "\u6838\u5BF9\u6B63\u6587\u5E76\u5C06\u5149\u6807\u5B9A\u4F4D\u5230\u672B\u5C3E"), when: "tiktokHasTags" },
        { action: "type", target: { selector: '[data-dabi-tiktok-caption="1"]' }, noClick: true, value: "{{tiktokTagInput}}", when: "tiktokHasTags", description: "\u5728\u6B63\u6587\u672B\u5C3E\u8FFD\u52A0\u5B8C\u6574\u8BDD\u9898" },
        execute11(waitCaption, "\u786E\u8BA4\u63CF\u8FF0\u3001\u6BB5\u843D\u548C\u8BDD\u9898\u5B8C\u6574\u4FDD\u5B58"),
        ...image2 ? [
          execute11(prepareMusic, "\u51C6\u5907\u672C\u6B21\u7167\u7247\u7684\u63A8\u8350\u97F3\u4E50"),
          { action: "click", target: { selector: '[data-dabi-tiktok-add-music="1"]' }, description: "\u6253\u5F00\u7167\u7247\u914D\u4E50\u9009\u62E9" },
          execute11(chooseMusic, "\u4ECE\u9002\u5408\u672C\u6B21\u7167\u7247\u7684\u63A8\u8350\u97F3\u4E50\u4E2D\u968F\u673A\u9009\u62E9"),
          { action: "click", target: { selector: '[data-dabi-tiktok-use-music="1"]' }, description: "\u4F7F\u7528\u672C\u6B21\u968F\u673A\u9009\u4E2D\u7684\u97F3\u4E50" },
          execute11(waitMusic, "\u786E\u8BA4\u7167\u7247\u914D\u4E50\u5DF2\u4FDD\u5B58")
        ] : [],
        execute11(settings, "\u4FDD\u7559\u9ED8\u8BA4\u8BBE\u7F6E\uFF0C\u4EC5\u5E94\u7528\u7528\u6237\u660E\u786E\u8981\u6C42\u7684\u53EF\u89C1\u8303\u56F4"),
        { ...execute11(requestAI, "\u6807\u8BB0\u672C\u6B21 AI \u751F\u6210\u5185\u5BB9"), when: "tiktokAI" },
        { ...execute11(waitAI, "\u7B49\u5F85\u5185\u5BB9\u6807\u8BB0\u6216\u8BF4\u660E\u5F39\u7A97", "tiktokAIState"), when: "tiktokAI" },
        { ...execute11(confirmAI, "\u786E\u8BA4\u672C\u6B21 AI \u5185\u5BB9\u8BF4\u660E"), when: "tiktokAI" },
        execute11(verifyAndMarkSubmit, "\u56DE\u8BFB\u7D20\u6750\u3001\u6587\u6848\u548C\u53D1\u5E03\u8BBE\u7F6E", "tiktokForm"),
        {
          action: "activateAndWaitForResponse",
          target: { selector: 'button[data-dabi-tiktok-submit="1"]', text: "\u53D1\u5E03" },
          timeout: 12e4,
          description: "\u53D1\u5E03\u4E00\u6B21\u5E76\u6838\u5BF9 TikTok \u4F5C\u54C1\u53D7\u7406\u56DE\u6267",
          params: {
            activation: "mouseClickWithFallback",
            urlPattern: "https://www.tiktok.com/tiktok/web/project/post/v1/*",
            successPath: "status_code",
            successEquals: 0,
            requiredPaths: ["single_post_resp_list"],
            saveAs: "publishReceipt",
            responseHandler: "tiktok-publish"
          }
        }
      ]
    }
  };
}
var tiktokAutomations = ["image", "video"].map(create6);

// packages/dabi/dabi-publish/index.ts
var dabiPublish = {
  manifest,
  pages: [],
  automations: [...douyinAutomations, ...xiaohongshuAutomations, ...kuaishouAutomations, wechatChannelsAutomation, ...alipayAutomations, bilibiliAutomation, ...weiboAutomations, ...zhihuAutomations, guangheImageAutomation, guangheVideoAutomation, ...baijiahaoAutomations, ...hupuAutomations, ...dayuAutomations, ...xueqiuAutomations, ...tiktokAutomations],
  canOpenSidePanel: () => ({ openable: false })
};
var dabi_publish_default = dabiPublish;
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  dabiPublish
});
