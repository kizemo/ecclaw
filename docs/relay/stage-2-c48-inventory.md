# C48 环 2 · 实施产物（phase3p 迁到专用隔离 profile 实例族）

- 链：`relay-chain-20261216-111533` · 环 2 / 4 · 会话 `f1da6173-f766-4470-8116-a751032a558a` · 模型 `MiniMax-M3.1-Flash`
- 阶段目标：把 `phase3p` 从跑批器 **REAL 族**迁到 **专用隔离 profile 实例族**（`FIXTURE_INSTANCES`），同步注入 `ECCLAW_USERDATA_DIR` 与 MCP 宿主桥两参，**单跑 44 断言全绿**；`tools/suites/phase3p-e2e.cjs` 必须字节不变。
- 依据：环 1 产物 `docs/relay/stage-1-c48-inventory.md`（唯一设计来源，本环不重新论证）。

---

## 一、环 1 结论摘要（本环的施工前提）

| 项 | 结论 |
| --- | --- |
| 可迁套件 | **只有 `phase3p`**（REAL 89 套中唯一自建 profile、只连自己的桥、只用夹具 8898 自造 cookie） |
| 留 REAL 的 88 套 | 依赖真实状态：D1a 真 settings / D1b profile 清单与 Partitions / D1c 宿主事件库 / D1d 文件库（52 套文档预览）/ D1e 画布目录 |
| 落族形态 | `FIXTURE_INSTANCES`（每条声明自带独立端口 + 独立 user-data）。**不得进 ISOLATED 族**（该族共享 9231 单实例，phase3p 自重启会打死共享实例，把整族带红） |
| 端口 | `9247`（避开 9223 / 9231 / 9238 / 9245 / 9246） |
| 隔离目录 | `C:\Temp\ecclaw-verify\l1-fixture-phase3p-userdata`（全局规则 C：只在 `C:\Temp` 下建隔离目录） |
| 预期新 L1 基线 | 112 套 / 3508 PASS / 0 FAIL / 5 SKIP（**预期值非承诺**，环 3 全量跑批实测为准） |

---

## 二、改动清单（**仅 1 个产品文件**：`tools/run-gui-suites.cjs`）

`git diff --stat`：`1 file changed, 47 insertions(+), 6 deletions(-)`；改动前 sha256 `0c872d6fa5e6970e13d1e3197eb1c3300a27ab52d50c82efa8a582223fd99f5e`（60708 B），改动后 sha256 `C15236F71F480CE71F7A49958120F6DA3B098DB79C906DAE427B7ABF57A29EE2`（63445 B）。共 4 个 hunk。

### 改动 1 · `FIXTURE_INSTANCES` 表追加一条（`@@ -111 +111,8 @@`）

```js
{ key: 'phase3p', env: {}, port: 9247, isolatedProfile: true }
```

新增的 `isolatedProfile` 声明 = 「该实例自带**自己的** user-data 与**自己的** MCP 宿主桥」。语义注释就地写明（含 C47 基线里那条唯一红点的根因：双实例争用默认 partition 的 Chromium cookie 库）。

### 改动 2 · 夹具族筛选：`isolatedProfile` 套件**被命令行点名时按本族跑**（`@@ -910,3 +917,11 @@`）

```js
const namedIsolated = (f) => {
  const e = fixtureEntryFor(f)
  return Boolean(e && e.isolatedProfile) && picked.some((p) => f.includes(p))
}
const fixtureSuites = all.filter(
  (f) => !!fixtureEntryFor(f) && match(f) && (only === '' || only === 'fixture' || namedIsolated(f))
)
```

**为什么必须改（偏差登记 D-1，重要）**：`tools/run-gui-suites-selftest.cjs:594` 的 T17 组用 `runRunner(['--only=real','phase3p'])` 验证「preflight 拒跑 ⇒ rc=2 + `!!` 告警 + 写 `gui-run-abort.json`（`fixtures[0].port=8898`、`state=foreign`）+ 不杀第三方进程」。phase3p 迁出 REAL 族后，该命令会走「没有匹配的套件」早退 ⇒ 断言 2/4/5 红、断言总数从 162 掉到 159。

选定的解法（**只改跑批器**）：`isolatedProfile` 声明的套件被**命令行点名**时按本族跑 ⇒ `--only=real phase3p` 仍选中 phase3p 并照旧触发 preflight 拒跑。
代价核对：自测文件**字节不变**（sha256 `3BAA587D…A23E3`）、断言数仍 162、**未削弱任何一条断言**、零写集越界；全量跑（`picked` 为空）行为**逐字不变**。

### 改动 3 · 夹具实例族循环加「隔离 profile 声明」分支（`@@ -1170,0 +1186,18 @@`）

实例起好后：

- 桥接文件 = `<userData>\openclaw\.openclaw\host-bridge.json`
- 宿主服务端 = `<userData>\openclaw\.openclaw\mcp\host-server.mjs`；不存在时回退仓内 `resources/mcp/host-server.mjs`（应用启动时会把该脚本复制进状态目录，通常已存在）
- `await waitBridgeFile(bridgeFile, 60000)`：**桥未就绪即 throw** ⇒ 走既有 fail-closed 记红（不静默跳过）
- 控制台打印 `隔离 profile：user-data=… · 桥接文件=…（port=…）`

### 改动 4 · 套件环境与 argv（`@@ -1173,2 +1206,10 @@`）

```js
const suiteArgs = []
if (entry.isolatedProfile) {
  env.ECCLAW_USERDATA_DIR = userData
  env.ECCLAW_HOST_BRIDGE_FILE = bridgeFile
  suiteArgs.push(hostServer, bridgeFile)
}
finishSuite(f, [execSuite(f, env, suiteArgs)], null)
```

- 三个注入变量齐备：`ECCLAW_USERDATA_DIR`（改动 4 新增）、`ECCLAW_HOST_BRIDGE_FILE`（改动 4 新增）、`ECCLAW_CDP_PORT=9247`（由该族**既有**的 `ECCLAW_CDP_PORT: String(entry.port)` 注入，行 1205）
- 桥接两参 = `[hostServer, bridgeFile]`，与套件 `phase3p-e2e.cjs:7`（`const [script, bridgeFile] = process.argv.slice(2)`）的取参口径一致（套件自身再把 `hostServer` 转发给宿主桥，见套件 `:68`）

### 未改动的文件（**逐条声明**）

- `tools/suites/phase3p-e2e.cjs`：**字节不变**，sha256 `1568D781F16AF726A80CE8FB704E979A331A0EE9206584FB95C6368592BB4AD7`（21112 B），与环 1 基线**完全一致** ⇒ 44 条断言一行未动、证明这是**环境改造**而非**测试改造**
- `tools/run-gui-suites-selftest.cjs`：字节不变（`3BAA587D…A23E3`）
- `tools/lib/suite-paths.cjs` / `tools/lib/launch-sandbox-instance.cjs` / `tools/start-sandbox-electron.ps1`：字节不变（`d6f55f17…` / `ead5f335…` / `eb05eb5b…`）
- REAL 族分支：**未改**（`fixtureEntryFor()` 已把迁出的 phase3p 移出 REAL 族）

---

## 三、分流前后对照（`node tools/run-gui-suites.cjs --list`，跑批器自测口径）

| | 环 1 前（基线） | 环 2 后 |
| --- | --- | --- |
| SELF | 15 | 15 |
| ISOLATED | 6 | 6 |
| FIXTURE | 2（phase182-image-assistant, phase183-commerce-penalty） | **3**（+ **phase3p** @9247） |
| REAL | 89 | **88** |

符合环 1 判据：只有 1 套迁族，其余 88 套留在 REAL（无一刀切搬家）。

---

## 四、单跑实测（`node tools/run-gui-suites.cjs phase3p`）

- **RC = 0**
- 汇总行原文：`>>> phase3p-e2e.cjs: PASS=44 FAIL=0 SKIP=0` ⇒ **44 断言全绿**
- 族头：`===== 夹具实例族 phase3p @9247（env:  · 独立 user-data） =====`
- 实例头：`===== phase3p-e2e.cjs（夹具实例 @9247 · 隔离 profile） =====`
- 隔离行：`隔离 profile：user-data=C:\Temp\ecclaw-verify\l1-fixture-phase3p-userdata · 桥接文件=C:\Temp\ecclaw-verify\l1-fixture-phase3p-userdata\openclaw\.openclaw\host-bridge.json（port=54072）`
  ⇒ 桥接文件确实落在**隔离 user-data 内**（不是真 profile 那份），端口 9247 为 CDP 口，54072 为该实例自带的宿主桥端口
- 完整日志（仓外）：`C:\Temp\ecclaw-verify\c48-s2-p3p.log`

**对照 C47**：C47 基线里 phase3p 是唯一红点（44/1），本环隔离 profile 下 **44/0** ⇒ 该红点确认为**环境型**，被本改动消除。

---

## 五、真实 profile 零污染核对（跑前快照 vs 跑后实测，逐项）

| 文件 / 目录 | 跑前 sha256 / 计数 | 跑后 sha256 / 计数 | 结论 |
| --- | --- | --- | --- |
| `%APPDATA%\ecclaw\openclaw\.openclaw\host-profiles.json` | `FC64BC9ABF77779C77313EEDF09680CC34DD50A695ADE0A4D9C90A907B0690EA`，`"id"` 计数 = 1 | 同 sha256，`"id"` 计数 = 1 | **未变** |
| `%APPDATA%\ecclaw\openclaw\.openclaw\host-bridge.json` | `92BCBE21623102EC805C615E8E93B5C459909DCE4E7884B4D39E14E5CEB8E37C`（port 54583 / pid 153748 / startedAt 2026-12-16T01:10:40.589Z） | 同 sha256，内容逐字相同 | **未变**（真 profile 的宿主桥没被改写） |
| `%APPDATA%\ecclaw\ecclaw-settings.json` | `0D2BD475D09653E94CB810F0613B9EBD08B8D37E6480AAC403C614345F974B84` | 同 sha256 | **未变**（无新 settings 键） |
| `%APPDATA%\ecclaw\Partitions\` | 645 个目录 | 645 个目录，**近 40 分钟内新增 = 0** | **零新增** |

> 跑前快照取自本环开工时；跑后为单跑结束即刻取。注意 `host-profiles.json` 实际路径在 `%APPDATA%\ecclaw\openclaw\.openclaw\` 下（不是 `%APPDATA%\ecclaw\` 根），本环两次取样用的是同一路径，结论有效。

---

## 六、门禁快检（本环只跑与本改动直接相关的两项）

| 门禁 | 期望 | 实测 | 结论 |
| --- | --- | --- | --- |
| GUI 跑批器自测 `node tools/run-gui-suites-selftest.cjs` | PASS 162 / FAIL 0 | **PASS 162 / FAIL 0**（RC=0） | **绿**（与改动 2 的解法直接相关，见 D-1） |
| 跑批器分流自检 `--list` | FIXTURE 3 / REAL 88 | FIXTURE 3（+phase3p）/ REAL 88 | **绿** |

其余门禁（capture .ps1 215/0 · .cjs 231/0 · PS 解码 35/0 · fixture-guard 52/0 · regress-diff 185/0 · chain-guard 46/46 · wiring-check 12 · typecheck RC0 · build RC0 · MCP 恒 27 · doctor findings=0）**属环 3 全表复跑范围**，本环**未跑**、不冒充绿。

---

## 七、偏差登记

- **D-1（设计外改动，必须登记）**：为保住自测 T17（`--only=real phase3p` 断 preflight 拒跑）与自测计数 162/0，跑了批器**族筛选条件**（改动 2）。不改自测文件、不删断言、不改断言数。备选方案「改自测去接受新分流」被否（会削弱断言 + 越写集）。
- **D-2（备份件性质更正）**：`C:\Temp\ecclaw-verify\c48-backup\run-gui-suites.cjs.pre-c48.bak` 实为**改动后**快照（sha `C15236F7…`），**不是**改动前还原点。真正的改动前还原点是 git HEAD 版本（sha `0c872d6f…`，60708 B，因该文件在链启动时为已跟踪且干净）。本环已补出一份真正的 pre-c48 还原点到仓外目录。
- **D-3（产物名沿用环 1 裁决）**：本产物 `docs/relay/stage-2-c48-inventory.md`；**历史归档件 `docs/relay/stage-1-inventory.md` 一个字未碰**。

---

## 八、写集与备份清单

**本环实际写入（全部落在环 2 声明写集内）**

| 文件 | 动作 |
| --- | --- |
| `tools/run-gui-suites.cjs` | 修改（4 hunk / +47 −6） |
| `docs/relay/stage-2-c48-inventory.md` | 新增（本产物） |
| `docs/relay/c48-stage2-done.json` | 新增（台账 patch） |
| `docs/relay/next-relay-prompt.txt` | 覆盖为环 3 版 |

**仓外临时产物（全局规则 C）**：`C:\Temp\ecclaw-verify\`（`c48-s2-p3p.log` · `c48-s2-selftest.log` · `c48-s2-diff.patch` · `c48-backup\` · `l1-fixture-phase3p-userdata\` 隔离 profile）

**备份 / 基线 sha256**

- `tools/run-gui-suites.cjs` 改前 `0c872d6fa5e6970e13d1e3197eb1c3300a27ab52d50c82efa8a582223fd99f5e`（60708 B）→ 改后 `C15236F71F480CE71F7A49958120F6DA3B098DB79C906DAE427B7ABF57A29EE2`（63445 B）
- `tools/suites/phase3p-e2e.cjs` `1568D781F16AF726A80CE8FB704E979A331A0EE9206584FB95C6368592BB4AD7`（21112 B）**未动**
- `tools/run-gui-suites-selftest.cjs` `3BAA587D2D0EAF0621D2270F3825B49CB8A017E42E2C133E55A1FE6BACAA23E3`（45412 B）**未动**
- 台账 `docs/relay.json` 回写前 sha256 `38ECBEBE8C9F91611AF46DE0D55B50AFC9033633A04607FCA05B1ABACF596782`
- 仓内**无** `.bak` 文件

---

## 九、诚实声明与留给环 3 的事项

1. 本环**跑了** 1 个套件（phase3p，单跑）+ 1 次跑批器自测（162/0）；**没跑**全量 L1、**没跑**门禁全表、**没跑** typecheck / build。
2. 本环**起过** Electron 实例（隔离 profile @9247 + 其宿主桥），**未访问真站**，**未跑** phase3s / phase3q（铁律 3）。
3. 链内**零 git 写**：只做了 `git diff` / `git status` 读取，未 add / commit / push / stash / checkout。
4. 环 3 必须**实测**新基线（112 套 / 3508 PASS / 0 FAIL / 5 SKIP 只是**预期值**）：任何与预期的差，都要**逐项登记来源**（预期差异源：phase3p 由环境型红转绿 ⇒ FAIL −1、SKIP/PASS 结构相应变化；`ECCLAW_FIXTURE_INSTANCES=0` 场景下套件数变 **111**）。
5. 环 3 跑全量前**必须**记录真实 profile 的 `host-bridge.json` pid/端口，跑后**必须**核对真 profile 未被改写、无新增 partition —— 本环已给出可比基线（见 §五）。
6. **未起第五环**：本环只推进到环 3，环 4 由环 3 收尾。
