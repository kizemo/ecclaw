# C58 · 环 2 产物 · 缺陷 ① 治本：夹具/宿主日归档命名空间隔离

> 链 `relay-chain-20261219-191034`（tag `1219-1910`）· 环 `relay-02of04` · 会话 `baf459a9-5432-4b23-89fb-bc1309c35d4b`
> 写集（实际改动）：`tools/lib/p3m-fixture.cjs` · `electron/main/host-events.ts` · `tools/run-gui-suites-selftest.cjs`（仅新增 1 组断言）· 本产物。
> 控制器不直接改产品码：产品改动由 worker 子会话执行，控制器复核 diff + 独立重跑自测/typecheck。
> 依据：`docs/plan-relay-c58.md` §4 Y2 · `docs/relay/stage-1-c58-inventory.md` §2.3 / §2.4。

---

## 1. 结论摘要（Y2 判据）

| 判据 | 结果 | 证据 |
|---|---|---|
| Y2-1 覆盖不可能 | **成立（已验证）** | 临时目录哨兵 `events-<d0>.jsonl.gz` sha256 前后一致 `8f895dd8…b52a38`；夹具落到 `fixture-events-<d0>.jsonl.gz`；自测 C58① 组内同口径断言 PASS |
| Y2-2 命名空间写边界 | **成立（已验证）** | `LOG_FILE_RE:107` 字节未改；新增 `FIXTURE_FILE_RE`；写/压/扫/淘汰五处全部排除 `fixture` 条目（见 §2） |
| Y2-3 读取口径不退化 | **成立（部分真机，余交环 4）** | 读路径（`scanDiskEvents`/`scanDiskOnce` 索引/`hostEventLogInfo`/回放/汇总/导出）仍消费 `listLogFiles()`，夹具文件照常可见可索引；GUI e2e 族（phase3m / event-replay / event-summary）本轮未跑，交环 4 全量 L1 取样 |
| Y2-4 断言登记 | **成立（已验证）** | 仅并入 `tools/run-gui-suites-selftest.cjs` 新组 `C58① 夹具/宿主日归档命名空间隔离` +16 条；不新增 L1 套件 |
| Y2-5 静态门 | **成立（已验证）** | `pnpm typecheck` RC=0 · `pnpm build` RC=0（worker 实跑）· 宿主 MCP 注册面未改（`electron/main/mcp-bridge.ts` 零改动）· 零新依赖 · 零删除 |

---

## 2. 改动清单

### 2.1 `tools/lib/p3m-fixture.cjs`
- 删除 `SHARD_PART = 99` 常量及其注释；重写命名空间说明（独立前缀，物理不匹配宿主 `LOG_FILE_RE`）。
- `resolveFixture()`：`plain = fixture-events-<d0>.jsonl`、`gz = fixture-events-<d0>.jsonl.gz`（返回字段名 `plain`/`gz` 不变 ⇒ `phase3m-e2e.cjs:14,225-228` 零改动）。
- `seedFixture()` 行为不变（仍直接写 .gz）。

### 2.2 `electron/main/host-events.ts`
- `LOG_FILE_RE:107` **逐字节未改**；新增 `FIXTURE_FILE_RE = /^fixture-events-(\d{4}-\d{2}-\d{2})\.jsonl(\.gz)?$/`（:114）。
- `LogFile` 增 `fixture: boolean`（:124）；`listLogFiles()` 合并双命名空间，排序 `day asc → part asc → host 先于 fixture`；fixture 条目 `part=0`。
- 写/压/扫/淘汰五处只认 `fixture===false`：
  - `compressLogFile` 顶部 `if (f.fixture) return false`（:193）
  - `compressOldLogs`：`if (f.fixture || f.gz || f.day >= today) continue`（:213）
  - `appendToDisk`：`filter(f => f.day === day && !f.fixture && !f.gz)`（:240；同时杜绝向归档追加明文）
  - `trimToSize`：`filter(f => !f.fixture)`（:267；夹具不计字节不删）
  - `sweepDisk`：`if (f.fixture) continue`（:299）
- 读路径（`scanDiskEvents` / `scanDiskOnce` 索引 / `summarizeHostEvents` / `replayHostEvents` / `exportHostEvents` / `hostEventLogInfo`）零逻辑改动 ⇒ 读取口径不变，夹具事件仍可回放/汇总/导出并可被 `event-log-info` 计入。

### 2.3 `tools/run-gui-suites-selftest.cjs`
- 文件尾追加**唯一新组** `C58① 夹具/宿主日归档命名空间隔离`（:992 起，16 条断言）：临时目录走子进程 `seedFixture()` 哨兵 sha256 不变 + 夹具落 `fixture-events-*` + 无 `events-<d0>.99.jsonl.gz`；两份源码级边界断言（`LOG_FILE_RE` 原样、`FIXTURE_FILE_RE` 在、五处守卫在、夹具源码无 `SHARD_PART`/`.99.jsonl`）。
- 既有断言/组零修改；测试内临时目录自清理（位于 `C:/Temp/c58-r2-<pid>`）。

---

## 3. 验证证据（控制器独立复跑）

| 项 | 命令 | 结果 |
|---|---|---|
| 装置自测 | `node tools/run-gui-suites-selftest.cjs` | **PASS 199 / FAIL 0**（旧 183/0，+16），RC=0 |
| 类型检查 | `pnpm typecheck` | RC=0（控制器复跑） |
| 构建 | `pnpm build` | RC=0（worker 实跑） |
| 覆盖探针 | `C:/Temp/c58-ring2-probe/probe.cjs`（d0=2026-11-19） | 哨兵 sha256 `8f895dd8…b52a38` 前后一致；新文件仅 `fixture-events-2026-11-19.jsonl.gz`（sha `5a0250a6…`） |
| diff 边界 | `git diff -- <写集三件>` | 仅三件改动；`LOG_FILE_RE` 行未在 diff 中 |

### 新基线登记（逐条理由）
- `run-gui-suites-selftest`：**183/0 → 199/0**（+16）。
  增量理由：缺陷 ① 的治本需要机器化防回退——Y2-1 覆盖不可能（临时目录哨兵 sha 不变）、Y2-2 写边界（五处守卫 + `LOG_FILE_RE` 字节不变 + 夹具源码无 `.99`）。全部并入既有自测，不新增 L1 套件。
- `fixture-guard` 52/0、`regress-diff` 185/0：本轮未改，零变化。

---

## 4. 已证实 / 推断 / 未验证

- **已验证**：上述 §3 全部；`git status --porcelain --untracked-files=all` 相对链前仅增加三件写集内改动。
- **推断**：聚合索引快路径（C57 目录指纹）在新增 `fixture-events-*` 文件时能检出重建——机制为目录 mtime 变化 + readdir 名单与索引键集合比对；无新代码路径。
- **未验证（交环 4）**：GUI e2e 真跑（`phase3m-e2e` / `event-replay-e2e` / `event-summary-e2e` 等）未在本环执行（需 electron + 夹具，属全量 L1 取样范围）；`event-log-info` 的 `archivedFiles` 仍把夹具 .gz 计入（与 C54 `.99` 口径一致，读取口径不退化）。

---

## 5. 红线自证

零 git 写 · 零文件删除 · 零新增依赖 · `electron/main/mcp-bridge.ts` 未改（MCP 工具恒 27）· 门禁脚本/阈值/白名单未改 · `docs/AGENT-RELAY.md` / `docs/RELAY-ADAPTATION.md` / `docs/relay/*.ps1` 未改 · 探针只在 `C:/Temp`。

---

## 6. 交环 3

按 `docs/relay/stage-1-c58-inventory.md` §3.2 实施缺陷 ②：`tools/fixture-guard.cjs` 三态属主预检（`unknown` ⇒ fail-closed 不 start 不 kill）+ `FIXTURE_START_TIMEOUT_MS` 60 s → 120 s；`tools/run-gui-suites.cjs` abort 前经纯函数 `buildAbortSummary` 写 `gui-summary.txt`（含属主信息、无 `^(\S+): PASS=` 行，保留 `gui-run-abort.json`，退出码 2）；更新 `run-gui-suites-selftest.cjs` T17 断言并登记新基线（现基线 199）。
