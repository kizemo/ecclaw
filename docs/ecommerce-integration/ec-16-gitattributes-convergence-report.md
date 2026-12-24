# E16 · `.gitattributes` 收敛执行 + `.npmrc` 入库 + 旧报告勘误

- **批次**：E16（顺延批次 · **执行收敛**）· 2026-12-24
- **依据**：`handoff-ecclaw-ecommerce-e14-2026-12-24.md` §九「仍待用户裁决 4 项」+ §十 下阶段建议 + `docs/ecommerce-integration/ec-15-gitattributes-impact-report.md` §六（事实依据与推荐）· §七（可复算执行方案）
- **性质**：**配置面变更批次** —— 改 `.gitattributes`（新增一条仓级规则）+ 新增 `.npmrc`；**产品代码零改动**（`src/**` / `electron/**` 的**字节**变化只是行尾归一，内容逐字节等价）、零新增 npm 依赖、宿主 MCP 工具数恒 **27**、零新增 MCP server、未跑真站套件（`phase3s` / `phase3q`）、**未 push**（用户上轮点名暂不推送，本轮「自动采用推荐方案」不等于授权对外发布）
- **探针产物**：全部落在 `C:\Temp\ecclaw-verify\`（不入库）

---

## 一、结论摘要

1. **收敛已执行完成，全仓行尾归一为 LF 单一规范。** 主仓工作区 `git ls-files --eol` = `lf/lf 1,421` · `-text/-text 262` · `none/none 52`，**`w/crlf = 0`、`w/mixed = 0`**（收敛前为 `w/lf 1,335` / `w/crlf 77` / `w/mixed 6`）。
2. **干净克隆与主仓工作区逐字节一致** —— 这正是 E13 记的「克隆字节 ≠ 仓内字节」被真正修掉的那一条。实测：`git clone file:///F:/soft/00selfmade/ecclaw` ⇒ 克隆 `status` **0 行**、`ls-files --eol` 同上分布；**全部 1,735 个受跟踪文件逐文件 sha256 比对：missing 0 · mismatched 0 · 字节差 0**（含 13 个 CJK 文件名，需 `git -c core.quotepath=false ls-files` 才能取到真实路径 —— 否则 git 会输出 C 风格八进制转义，路径解析失败会被误判成「缺失」）。
3. **索引零 blob 变化**：收敛前后 `i/crlf = 0`、`i/mixed = 0` 不变；收敛后 `git add` 的 staged diff 为 **0 行** ⇒ 提交历史里的 blob 一字未改，不产生 rebase 噪音、不改历史。
4. **E15 预估与实收的差额已对清**：E15 预估 83 个文件、CR 字节 **27,090 B**；**实收 82 个文件、CR 字节 19,141 B**。差额 **7,949 B** 正是 `README.md` —— 它在 E15 收尾修 §5.228 时已被整体改写为 LF（E15 §十第 1 条），故不再属于「待重新检出」清单。
5. **20 条 CRLF 基指纹全部按「保留登记、不追改」处置**（E15 §4.3 的 B 方案）：**16 条** relay 台账历史指纹 → `docs/relay/e16-eol-normalization-note.md` 单条注记；**4 条** OCR 第三方件指纹 → 保留上游原值 + `PROVENANCE.json` 追加 `eolNormalization` 块（另在 `resources/ecommerce/ATTRIBUTION.md` 加一行指向）。**未改写任何一处指纹原值。**
6. **旧报告勘误已落盘**：E11 / E12 / E13 三份报告各加**一行**勘误（**原正文一字未改**），把「机器级落点 `D:\Program Files\ecclaw`」更正为 E14 实测的 `C:\Program Files\ecclaw`，并逐份列出受影响行号。
7. **门禁全绿**：`electron-vite build` exit 0；`ecommerce-selftest` **PASS=1486 / FAIL=0 / WARN=3**；`run-gui-suites-selftest` **PASS 219 / FAIL 0**；L1 全量 **122 套 / 3969 PASS / 0 FAIL / 5 SKIP**（12-24 19:07 实跑终值；跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-24T10-28-05-584Z-781992`；与上一轮基线 122 套 / 3969 PASS / 0 FAIL / 5 SKIP 逐套差分 ⇒ **新增红点 0 项**（差分：套件 122=122 / PASS 3969=3969 / FAIL 0=0 / 待单跑复核 0 / 红点自愈 0））
8. **未 push**：`origin/main` 仍 **ahead 13 / behind 0**（本回执 commit 提交后 = ahead 14 / behind 0，仍未 push）（本轮新增 7 个提交：`5380c41` E15 文档入库 · `ff1e844` `.npmrc` 入库 · `99a118e` `.gitattributes` 收敛 · `a9560e1` 指纹注记 + 旧报告勘误 · `9f080b2` E16 收敛报告与台账 · `7f6439c` L1 全量终值回填 · 本回执 commit）。push 属「对外发布」类不可逆动作，无授权不做。

---

## 二、四项裁决的落地口径

| # | E15 §六 待裁决项 | 本轮执行 |
|---|---|---|
| 1 | 是否 push 7 个提交 | **维持不推送**。用户上轮已点名暂不推送；本轮「方向选择自动采用推荐方案」= 采用 E15 推荐，而 E15 推荐就是**不推**。 |
| 2 | 是否执行 `.gitattributes` 收敛 + `.npmrc` 入库 | **两项都执行，分两次提交**（`.npmrc` 先、`.gitattributes` 后）⇒ 回滚互不牵连。 |
| 3 | 是否给 E11 / E12 / E13 旧报告加「D 盘落点」勘误行 | **已加**（每份一行，原正文不改），行号逐份登记。 |
| 4 | 是否临时打开 UAC（`EnableLUA=1`） | **不动**。系统级变更 + 需重启生效 + 会污染 E14 取证基线。 |

---

## 三、执行内容（4 个提交）

| # | commit | message | 文件 |
|---|---|---|---|
| 1 | `5380c41` | `docs(ecommerce): E15 入库（.gitattributes 收敛影响面报告 + README §5.228 + task.md 第二百三十六阶段）` | `README.md` · `task.md` · `docs/ecommerce-integration/ec-15-gitattributes-impact-report.md`（新） |
| 2 | `ff1e844` | `chore(npm): .npmrc 入库（registry=https://registry.npmmirror.com）` | `.npmrc`（新） |
| 3 | `99a118e` | `feat(git): .gitattributes 收敛为仓级 LF 单一规范（* text=auto eol=lf + *.ps1 text eol=lf）` | `.gitattributes` |
| 4 | `a9560e1` | `docs(ecommerce): E16 指纹注记与旧报告勘误（20 条 CRLF 基指纹保留登记 + E11/E12/E13 D 盘落点勘误）` | `docs/relay/e16-eol-normalization-note.md`（新）· `resources/ecommerce/vendor/ocr/PROVENANCE.json` · `resources/ecommerce/ATTRIBUTION.md` · `docs/ecommerce-integration/ec-11-report.md` · `ec-12-report.md` · `ec-13-report.md` |

### 3.1 `.gitattributes` 最终内容（两层策略，顺序即语义）

```
* text=auto eol=lf
*.ps1 text eol=lf
```

- **Tier 1（仓级）** `* text=auto eol=lf`：所有文本文件以 LF 检出、以 LF 入库。理由：根因 `core.autocrlf=true` 来自**系统级** `file:C:/Program Files/Git/etc/gitconfig`（仓库 local / 全局 user 配置均为空 ⇒ **不随仓库走**），仓级规则优先级最高且随仓库旅行。
- **Tier 2（显式）** `*.ps1 text eol=lf`：PS5.1 把无 BOM 的 UTF-8 `.ps1` 当 GBK 读会移位字节并吞掉 LF，造成端口漂移 / 多实例假红（phase92 根因）。`.ps1` 受控 **11 个，收敛前已全部 LF** ⇒ 本次**不碰**。
- **顺序**：gitattributes 对**同一属性最后匹配者胜**，故把具体的 `*.ps1` 放在最后（**这一点与 E15 §七第 2 步「加在现有之后」的表述方向一致，但 E15 原文把 `* text=auto eol=lf` 放在 `*.ps1` 之后会覆盖掉 `*.ps1` 的显式 `text` 属性 —— 本轮按「最后匹配者胜」的实际语义纠正为 Tier1 在前、Tier2 在后）**。
- `text=auto` 仍自动识别二进制 ⇒ 图片 / wasm / tessdata / `.bmp` 夹具不受影响（`-text` 计数前后均为 **262**）。

### 3.2 `.npmrc`

内容仅一行 `registry=https://registry.npmmirror.com`（LF 收尾）。作用：干净克隆装依赖不再依赖用户机器的 `.npmrc`（E13 实测干净克隆装依赖 **reused 0 / downloaded 439**，需 registry 可达）。`package.json` / `pnpm-lock.yaml` **零改动**。

---

## 四、收敛执行过程与一个必须记录的技术事实

### 4.1 「重新检出」这一步**不能**用 `git checkout-index -f`

实测：`.gitattributes` 提交后执行 `git checkout-index -f -- <83 个文件>`，**一个字节都没变**（4 个 OCR 第三方件改前改后 sha 完全相同）。原因：生效后的属性把 CRLF 工作区视为与 LF 索引**等价**（clean filter 归一后字节相同）⇒ git 判定「无需更新」而**跳过重写**；`git status` 此时还会因 stat 缓存陈旧误报 82 个 ` M`，但 `git diff` 为**空**。

因此本轮采用的可复算做法是：

1. 对 83 个路径**就地做 CRLF→LF 归一**（只替换 CRLF 二元组，单个孤立 CR 不动、BOM 不动）⇒ 实收 **82 个文件**（`README.md` 已是 LF）、**19,141 个 CR 字节**归零；
2. `git add -- <83 条精确路径>` 刷新索引 stat 缓存 —— 随后 `git diff --cached --numstat` = **0 行**，证明**入库 blob 未变**（纯 stat 刷新，非内容变更）；
3. `git status --porcelain -uall` = **0 行**。

### 4.2 归一后的验收数字（盘上回读）

| 项 | 值 |
|---|---|
| 主仓 `git ls-files --eol` | `lf/lf 1,421` · `-text/-text 262` · `none/none 52` · **`w/crlf 0`** · **`w/mixed 0`** |
| 受跟踪文件数 | **1,735** |
| 受跟踪文件总字节（主仓 = 克隆） | **68,055,923 B**，**字节差 0** |
| 克隆 `git status --porcelain -uall` | **0 行** |
| 逐文件 sha256 比对（1,735 个） | **missing 0 · mismatched 0** |
| 收敛后新增/改动仓库文件 | `.gitattributes` · `.npmrc`（新）· `PROVENANCE.json` · `ATTRIBUTION.md` · `docs/relay/e16-eol-normalization-note.md`（新）· `ec-11/12/13-report.md`（各加一行）· `README.md` · `task.md` · `ec-16-gitattributes-convergence-report.md`（新） |

---

## 五、20 条 CRLF 基指纹的处置（E15 §4.3 的 B 方案：保留登记、不追改）

### 5.1 16 条 relay 台账历史指纹 —— **保留原值**

落点：`docs/relay/e16-eol-normalization-note.md`（新，含 16 条逐条清单：指纹前 16 / 被指文件 / 登记位置）。

理由：① 它们是**历史批次取证值**，改写等于伪造历史证据；② `tools/` 对 `ledger-moved` **零引用**（grep 确认）⇒ 没有任何门禁读取它们，不会让套件变红；③ 被指文件在收敛后字节变化是**预期的规范化结果**，与「指纹当时是否有效」无关。注记同时写明复算口径：把 LF 还原成 CRLF 取 sha256 应与表内指纹一致；直接对当前文件取 sha256 **必然不同**（这是登记在案的事实，不是缺陷）。

### 5.2 4 条 OCR 第三方件指纹 —— **保留上游真值 + 追加注记**

落点：`resources/ecommerce/vendor/ocr/PROVENANCE.json` 新增顶层 `eolNormalization` 块（另在 `resources/ecommerce/ATTRIBUTION.md` §4.1 加一行指向）。

**上游真值已用 `npm pack` tarball 逐字节核验**（`wasm-feature-detect@1.2.11`）：

| 文件 | 上游字节 / sha256 | 仓内 LF 副本字节 / sha256 | 差 |
|---|---|---|---|
| `LICENSE` | 11,542 / `45286bffeeb04f57…` | **11,341** / `bcf29b4fd3ec2cb5…` | −201 |
| `README.md` | 4,245 / `549168ed7c197068…` | **4,158** / `31bc92185d8e1edc…` | −87 |
| `README.md.ejs` | 2,613 / `fd08489d45608bf4…` | **2,534** / `6936ba2e19f30a1e…` | −79 |
| `package.json` | 1,319 / `b7926d15c639d31d…` | **1,284** / `f23c28a9c042c9e3…` | −35 |

⇒ **上游本身就是 CRLF**（不是仓内引入的脏行尾），`PROVENANCE.json` 的 `files[]` 记的**就是上游真值**。追改它们会把「未篡改上游」的凭证改成伪造值 ⇒ 保留 `files[]` 原值，另在 `eolNormalization` 块登记仓内 LF 副本的字节与 sha256；`fileCount = 206`、`totalBytes = 46,341,166` **保持上游口径不变**。

**活断言不受影响**：`tools/ecommerce-selftest.cjs` 的 `e5.vendor.sha256` 只钉 5 个文件（`tesseract.min.js` / `worker.min.js` / 两份 `core/*.wasm.js` / `chi_sim.traineddata.gz`），**不含**这 4 个 ⇒ 不会变红；`tools/` 对 `PROVENANCE` 零引用。

---

## 六、旧报告勘误（每份加一行，原正文一字未改）

| 报告 | 勘误覆盖的行 | 性质 |
|---|---|---|
| `ec-11-report.md` | L66 / L72 / L158 / L166 / L181 / L197（6 处断言落点） | **记载不成立**（L82 / L102 是原始日志摘录，按取证原文保留、不改） |
| `ec-12-report.md` | L80 / L165 / L282 / L301（4 处） | **记载不成立**（L155 记「`D:\Program Files\ecclaw` 不存在」，与勘误**一致**，不改） |
| `ec-13-report.md` | L481（1 处预期落点） | **记载不成立**（L247 记「不存在」，与勘误**一致**，不改） |

勘误依据：E14 实测 —— `ProgramFiles` / `ProgramFilesDir` / `ProgramW6432` **全部指向 `C:\Program Files`**；`C:\Program Files` 与 `D:\Program Files` **都是真实目录、非 junction** ⇒ **本机程序文件目录从未被重定向到 D 盘**，真实机器级落点是 `C:\Program Files\ecclaw`。勘误行同时指明 `docs/ecommerce-integration/ec-14-report.md` §五 与本报告。

---

## 七、门禁结果

| 门禁 | 命令 | 基线 | 本轮实跑 |
|---|---|---|---|
| 构建 | `npx electron-vite build` | exit 0 | **exit 0**（`out/` main 1,032,269 B · preload 26,153 B · renderer index.html 718 B，全部 18:27:23 重建） |
| 类型 | `npm run typecheck` | exit 0 | **exit 0** |
| 电商自测 | `node tools/ecommerce-selftest.cjs` | PASS=1486 / FAIL=0 / WARN=3 | **PASS=1486 / FAIL=0 / WARN=3**（WARN 3 = E1 既有 `prompts:*reconstructed_diff`） |
| 跑批器自测 | `node tools/run-gui-suites-selftest.cjs` | PASS 219 / FAIL 0 | **PASS 219 / FAIL 0** |
| L1 全量 | `node tools/run-gui-suites.cjs` | 122 套 / 3969 PASS / 0 FAIL / 5 SKIP | **122 套 / 3969 PASS / 0 FAIL / 5 SKIP**（12-24 19:07 实跑终值；**新增红点 0 项**（差分：套件 122=122 / PASS 3969=3969 / FAIL 0=0 / 待单跑复核 0 / 红点自愈 0）） |

L1 跑批目录：`C:\Temp\ecclaw-verify\runs\<时间戳>`；跑批器自带 `ECCLAW_SANDBOX=1`，GUI 全程在私有虚拟桌面，未抢前台。

---

## 八、诚实清单（未验证项 / 边界）

1. **未 push** —— `origin/main` 仍 **ahead 13 / behind 0**（本回执 commit 提交后 = ahead 14 / behind 0，仍未 push）。push 属对外发布类不可逆动作，无授权不做。
2. **未重新出包、未做真机安装验收** —— 收敛后产物字节会变这一条**仍未实测**（NSIS 出包含时间戳、本就不可复现）。但 E15 §4.4 已证明行尾策略与打包裁剪路径无交叉，且 `tools/after-pack-trim.cjs` 会裁掉那 4 个第三方件里的 3 个 ⇒ 其变化**不影响安装包**。
3. **未开 UAC**（`EnableLUA=0` 保持）—— 「开 UAC 机器上的机器级安装体验」仍未验证；本轮也未改动 E14 的取证基线。
4. **`eolNormalization` 是 `PROVENANCE.json` 上新增的顶层字段**（schema 名仍是 `ECCLAW_VENDOR_OCR_PROVENANCE_V1`）—— **没有任何门禁读取该文件**，故不会破坏任何断言；但若将来引入严格 schema 校验器，需把它纳入 schema 变更流程。
5. **20 条指纹在收敛后与被指文件的当前字节必然不同** —— 这是「保留历史取证值」这一裁决的**直接后果**，已在两处注记里写明复算口径，不是缺陷。
6. **「收敛后新克隆里 `ecommerce-selftest` 会绿」现已由实跑证实**（E15 §八第 4 条列为当时未验证项，本轮实跑 PASS=1486 / FAIL=0 / WARN=3，exit 0）—— 该条从「推断」升为「已验证」。
7. **未跑真站套件**（`phase3s` / `phase3q`），未触碰 `F:\soft` 下任何真实 Office/PDF 档。
8. **`docs/relay/c46-gate-baseline.md` 本轮未加节** —— 零新增断言、零新增套件 ⇒ 按铁律 23 无登记义务。
9. **未读任何别的项目的交接卡** —— 全部结论只写进本仓库 `docs/`。
10. **`git checkout-index -f` 不会重写已归一文件**（见 §4.1）—— 这是本轮实测到的 git 行为，任何后续批次若要「强制重新检出」都需知道。

---

## 九、证据路径（探针产物，全部在 `C:\Temp\ecclaw-verify\`，不入库）

| 文件 | 内容 |
|---|---|
| `ec15-final.json` | E15 采集结果：行尾分布 / 主仓 83 文件清单 / 双克隆字节 / 721 指纹逐条判定（20 条风险明细） |
| `ec15-verdict.json` | 721 个硬编码指纹的逐条判定结果 |
| `e16-clone\` | E16 干净克隆（收敛后），用于逐字节核对 |
| `upstream\wasm-feature-detect-1.2.11.tgz` + `upstream\xe16b\package\` | 上游 tarball 与解包内容（OCR 第三方件上游真值核验） |
| `e16-build.out` / `.err` | `electron-vite build` 日志 |
| `e16-typecheck.out` / `.err` | `npm run typecheck` 日志 |
| `e16-selftest.out` / `.err` | `ecommerce-selftest` 日志 |
| `e16-guiselftest.out` / `.err` | `run-gui-suites-selftest` 日志 |
| `runs\<时间戳>\` | L1 全量跑批目录（`gui-summary.txt` 等） |

---

*本报告为 E16 批次交付物；本轮**未 push**（待用户授权）。*