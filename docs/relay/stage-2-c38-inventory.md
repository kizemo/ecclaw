# Stage 2 inventory — C38 / relay-02of05

Chain `relay-chain-20261207-100858` (tag `1207-1008`), stage 2 of 5.
Session `e9af4356-f11d-45f5-9aa0-acc5c2931a36`. Started from `docs/relay/next-relay-prompt.txt` as written by stage 1, whose adjudications live in `docs/relay/stage-1-inventory.md` (R1–R5 corrections override `docs/plan-relay-next34.md`).

The previous `stage-2-inventory.md` (C37) was copied to `docs/relay/stage-2-c37-inventory.md` (10187 B) before this file replaced it; the copy is kept.

## 0. Ledger validation (before any work)

- `status=running`, `current_stage=2`, `max_stages=5`, `stages=1` (stage 1 = done), `sessions=1`, `notes=1`, `next_session_id=e9af4356-…`.
- sha256 at start: `258F481BC1E854CF8550846A6478BC2E42C3C4EC508AFAC8EE6464C1433A52D6`.
- Lock renewed before work; holder = this session id.

## 1. Delivered (all on disk, uncommitted by design — chain links do no git writes)

### 1.1 New `electron/main/browser-image-assistant.ts`

Exports:

- `ImageAssistantCard { identity, imageUrl }`
- `ImageAssistantCaptureResult { ok, reason?, message, documentId?, documentTitle?, added, failed, nodeIds }`
- `isTaobaoSearchPageUrl(raw)` — Dabi 3.0.28 wording: `s.taobao.com` + `/search`; `list.tmall.com` + `/search_product.htm` or `/search.htm`. Fixture hook only when `ECCLAW_IMAGE_ASSISTANT_FIXTURE=1`: loopback `http://127.0.0.1|localhost/search`.
- `isAllowedImageUrl(raw)` — `https:` + host in `taobao.com, tmall.com, tmall.hk, alimama.com, 1688.com, alicdn.com` (host === root or `.root`). Fixture also allows `http:` + `127.0.0.1, localhost`.
- `normalizeCards(input)` — re-validates every page-reported card at the main-process boundary; dedupes by URL; caps at `MAX_CARDS = 20`.
- `captureCardsToCanvas(opts)` — temp-download via `net.fetch` (15s abort, `MAX_IMAGE_BYTES = 10MB`, Referer = page URL, desktop UA), imports with the **already exported** `importMediaFile(documentId, srcPath)`, then writes image nodes through the **existing** `applyCanvasOperations` (`upsertNodes`, `operationId image-assistant:<uuid>`, 3-column grid). No `documentId` given → `createCanvasDocument('从商品搜索页取图', '商品图收藏')`. Temp files are deleted only when they live under `os.tmpdir()`. Every failure is fail-closed with a reason: `not-eligible / no-tab / no-cards / all-failed / canvas-error`.

Type import is `../shared/types` (from `electron/main/`).

### 1.2 `electron/preload/browser-tab.ts` (rewritten)

- First line `/// <reference lib="dom" />` (node tsconfig has no DOM lib).
- Kept `__certWarning.proceed/goBack`.
- Added `ipcRenderer.on('image-assistant:collect', …)`: requestId-guarded, collects visible product-card images only — anchors `data-itemid / data-nid / data-goods-id / data-item-id / data-product-id` + `mainCard / listCard`, skips videoIcon/videoSoundIcon and hidden elements, source = `currentSrc || src || srcset[0]`, absolutised against `document.location.href`, skips non-http(s), dedupes, cap 30. Replies with `ipcRenderer.send('image-assistant:visible-cards', { requestId, cards })`.

### 1.3 `electron/main/browser-host.ts` (wired)

- Imports `ipcMain` and the image-assistant module.
- Class field `imageAssistantPending` (requestId → resolver).
- `registerImageAssistantIpc()` called at constructor end:
  - `ipcMain.on('image-assistant:visible-cards')` — accepted only from this host's tab webContents.
  - `ipcMain.handle('image-assistant:capture')` — accepted only from the host window webContents.
- `captureImageAssistant(opts?)` — active tab → URL eligibility → send `collect` → wait ≤5s for reply → `normalizeCards` → `captureCardsToCanvas`. Reasons `no-tab / not-eligible / no-cards / all-failed / canvas-error`.
- **`electron/main/canvas/index.ts` and `electron/main/canvas/media.ts` are byte-unchanged** (verified via git status).

### 1.4 `electron/preload/index.ts` (wired)

- The exposed `api` type gained `host.captureImages?: (opts?) => Promise<unknown>` via a local intersection type; **`electron/shared/types.ts` was not modified**.
- `captureImages: (opts?) => ipcRenderer.invoke('image-assistant:capture', opts ?? {})` inserted before `accounts:`.

### 1.5 `src/views/Workbench.tsx` (UI entry)

- New state `captureStatus`, `capturing` and callback `captureImagesToCanvas` (local cast of `api.host.captureImages`; shows `res.message`, error → `取图失败：…`).
- Toolbar button `data-testid="wb-image-assistant"` (title 商品图送画布, text 图, disabled while capturing or no active tab) and `span[data-testid="wb-image-assistant-status"]`.

### 1.6 New `tools/suites/phase182-image-assistant-e2e.cjs`

Offline CDP suite (port `ECCLAW_CDP_PORT || 9245`). Local http fixture:

- `/search` — 5 cards (`data-itemid/data-nid/data-goods-id/data-item-id/data-product-id`) + one `listCard/listMainPicWrapper`; `/img/<n>.png` returns a 1×1 PNG.
- `/search?empty=1` — page with no product images.
- `/other` — non-search path.

Assertions: fixture page loads; capture `ok=true`, `added>=1`, `failed=0`; a new canvas document exists; image nodes carry `mediaCode` (contains `/`) and readable `mediaWidth/mediaHeight > 0`; toolbar button present; clicking it shows a status message; empty page → `ok=false / reason=no-cards`; non-search path → `reason=not-eligible`; cleanup closes tabs and the server.

## 2. Evidence

| Gate | Command / environment | Result |
|---|---|---|
| Typecheck | `pnpm typecheck` (node + web) | RC 0 |
| Build | `pnpm build` (electron-vite) | RC 0, `out/` regenerated |
| phase182 e2e | sandboxed app with `ECCLAW_IMAGE_ASSISTANT_FIXTURE=1`, CDP 9245 | `[phase182] RESULT pass=14 fail=0` |
| Encoding selftest `.cjs` | `node tools/relay-capture-encoding-selftest.cjs` | `自测结果：PASS 210 / FAIL 0` (baseline ≥206) |
| Canvas files unchanged | `git status` | `canvas/index.ts`, `canvas/media.ts` absent from diff |

Sandbox instance on 9245 was stopped afterwards (`stop-sandbox-electron.ps1 9245`).

Not run this stage (and why): full L1 / older suites (not touched, not in the affected family); MCP tool-count gate (no MCP registration surface touched — stage 5 re-checks 27); 9223 listeners (port never used).

## 3. Write set and deviations

Declared write set as executed:

- `electron/main/browser-image-assistant.ts` (new)
- `electron/preload/browser-tab.ts`
- `electron/main/browser-host.ts`
- `electron/preload/index.ts` ← **deviation**: authorized by plan §3 but not listed in stage 1's write-set table
- `src/views/Workbench.tsx` ← **deviation**: same as above
- `tools/suites/phase182-image-assistant-e2e.cjs` (new)
- `tools/relay-capture-encoding-selftest.cjs` (4 assertions appended only, group label `I`)
- `docs/relay/stage-2-inventory.md` (this file)

Explicitly untouched: `electron/main/canvas/index.ts`, `electron/main/canvas/media.ts`, `electron/shared/types.ts`, any `docs/relay/*.ps1`, `AGENTS.md`, `CLAUDE.md`, `docs/relay/relay-runtime.json`, `tools/relay-*.cjs`, `tools/run-gui-suites.cjs`, MCP registration. Zero new dependencies.

`tools/relay-capture-encoding-selftest.ps1` was **not** extended (its 8 capture-point census stays at baseline).

## 4. Honest boundaries

- **No real Taobao/Tmall run.** Real image-host Referer/anti-bot behaviour (403, login walls) is unproven; the code fails closed when downloads fail (`all-failed`). Verification is the offline fixture plus static assertions.
- Acceptance item 4 ("unit-level assertion on the URL predicate") is met via **end-to-end behaviour** (fixture hit / non-search rejection) and **static source assertions** in the encoding selftest; the TS module imports `electron` at top level, so it cannot be imported by plain Node for isolated unit tests.
- The two write-set deviations above are recorded here for the human reviewer; ring 3 should treat the stage 1 table as extended by this list.

## 5. Pointers for stage 3

Read in this order: `docs/relay.json` → `docs/AGENT-RELAY.md` → `docs/RELAY-ADAPTATION.md` → `docs/plan-relay-next34.md` → `docs/relay/stage-1-inventory.md` (R1–R5) → this file.

Stage 3 = **电商账号处罚与访问风险检测**, still under the plan's corrections:

- New `electron/main/browser-commerce-penalty.ts` + `tools/suites/phase183-commerce-penalty-e2e.cjs`.
- Three orthogonal axes (NOT seven states; `INVALID_FILES` is irrelevant here):
  - `risk_type = RISK_CAPTCHA | RISK_VERIFICATION | RISK_ACCOUNT_PENALTY`
  - `punish_reason = ACCESS_ABNORMAL | UNAUTHORIZED_DATA_ACCESS | UNKNOWN`
  - `punish_severity = RESTRICTED | ESCALATABLE`
- Domain family `taobao.com / tmall.com / tmall.hk / alimama.com / 1688.com`; notice text truncated to 1024; site undeterminable ⇒ fail-closed; observe only, never auto-act.
- No new dependencies, MCP stays 27, no git writes in the link.

## 6. QUOTA RULING (verbatim — carry forward unchanged)

- You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
- Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
- If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
- This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.

## 7. Hand-off state

- Stage 2 acceptance: met (evidence in §2).
- Ledger next: append stage 2, then `stage_done=2` + `bump_current_stage` + fresh `next_session_id`.
- Next link: stage 3, artifact `docs/relay/stage-3-inventory.md`, prompt rewritten one step forward.
- Chain still owns the lock; no git writes performed.