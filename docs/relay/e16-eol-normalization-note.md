# E16 行尾归一注记（relay 台账历史指纹 · 保留不追改）

> 时间：2026-12-24 · 批次：E16（`.gitattributes` 收敛执行，提交 `99a118e`）· 关联报告：`docs/ecommerce-integration/ec-16-gitattributes-convergence-report.md`
> 性质：**历史取证值保留声明** —— 本轮**未改写任何一处指纹原值**，只登记处置口径。

## 一、背景

E16 把仓库 `.gitattributes` 收敛为 `* text=auto eol=lf` + `*.ps1 text eol=lf`。收敛后全仓工作区与新克隆均为 LF（盘上回读 `git ls-files --eol`：`lf/lf 1420` · `-text/-text 262` · `none/none 52`，**crlf = 0、mixed = 0**）。

E15（`docs/ecommerce-integration/ec-15-gitattributes-impact-report.md` §4.3）判定：全仓 721 个硬编码 64-hex 指纹中，**20 条**是按 **CRLF 字节**登记的，收敛后会陈旧。其中 **16 条**是本目录（relay 台账）的历史批次指纹，**4 条**是 OCR 第三方件指纹（登记在 `resources/ecommerce/vendor/ocr/PROVENANCE.json`，另有 `eolNormalization` 注记块）。

## 二、处置裁决

**这 16 条一律保留原值，不追改。**

1. 它们是**历史批次取证值** —— 记录的是当时那个批次归档时台账文件的字节；改写等于伪造历史证据。
2. `tools/` 对 `ledger-moved` **零引用**（grep 确认）⇒ 没有任何门禁读取它们 ⇒ 不会让任何套件变红。
3. 它们指向的 `docs/relay/ledger-moved-*.json` 在收敛后字节变化（CRLF→LF）是**预期的规范化结果**，与「指纹当时是否有效」无关。

## 三、清单（16 条）

| 指纹（前 16） | 被指文件（收敛后为 LF） | 登记位置 |
|---|---|---|
| `368cca247add9c6f` | `docs/relay/ledger-moved-2026-12-06-phase180c36chain.json` | `docs/relay/stage-4-c36-inventory.md` |
| `b40d9fec3a632405` | `docs/relay/ledger-moved-2026-12-06-phase179c35chain.json` | `docs/relay/stage-4-c35-inventory.md` |
| `3fedc175c9fb2c40` | `docs/relay/ledger-moved-2026-12-18-phase195c53chain.json` | `docs/relay/stage-4-c53-inventory.md` |
| `68ce0c4389af4719` | `docs/relay/ledger-moved-2026-12-14-phase188c45chain.json` | `docs/relay/stage-4-c45-inventory.md` |
| `50d08de10c733906` | `docs/relay/ledger-moved-2026-12-05-phase174c29chain.json` | `docs/relay/stage-4-c29-inventory.md` |
| `cc6a10a6b2f00267` | `docs/relay/ledger-moved-2026-12-08-phase185c41chain.json` | `docs/relay/stage-1-c41-inventory.md` |
| `f3a2c9e5cf44caa4` | `docs/relay/ledger-moved-2026-12-04-phase169c24chain.json` | `docs/relay/stage-4-c24-inventory.md` |
| `a713998f60123303` | `docs/relay/ledger-moved-2026-12-14-phase187c44chain.json` | `docs/relay/stage-4-c44-inventory.md` |
| `0a1e0c36b6ceb9c2` | `docs/relay/ledger-moved-2026-12-06-phase178c34chain.json` | `docs/relay/stage-4-c34-inventory.md` |
| `189bcca1d1e0124c` | `docs/relay/ledger-moved-2026-12-05-phase175c30chain.json` | `docs/relay/stage-4-c30-inventory.md` |
| `bce3e2f49e179b9b` | `docs/relay/ledger-moved-2026-12-19-phase198c57chain.json` | `docs/relay/c58-bootstrap.json`、`docs/relay/ledger-moved-2026-12-19-phase199c58chain.json` |
| `4061dfc41172c4d4` | `docs/relay/ledger-moved-2026-12-06-phase181c37chain.json` | `docs/relay/stage-4-c37-inventory.md` |
| `23b4b01edbf9730a` | `docs/relay/ledger-moved-2026-12-06-phase176c32chain.json` | `docs/relay/stage-4-c32-inventory.md` |
| `aad9787e93afd7eb` | `docs/relay/ledger-moved-2026-12-05-phase173c28chain.json` | `docs/relay/stage-4-c28-inventory.md` |
| `829fd0ecf6b198e7` | `docs/relay/ledger-moved-2026-12-19-phase197c56chain.json` | `docs/plan-relay-c57.md`、`docs/relay/c57-bootstrap.json`、`docs/relay/ledger-moved-2026-12-19-phase198c57chain.json` |
| `522c428a8648562b` | `docs/relay/ledger-moved-2026-12-19-phase199c58chain.json` | `docs/relay/c58-unblock-2026-12-19.md` |

## 四、复算口径

要复算「当时字节」：对被指文件做 **CRLF→LF 的逆变换**（把 LF 还原成 CRLF）后取 sha256，应与表中指纹一致。要复算「收敛后字节」：直接对当前工作区文件取 sha256 —— **必然与表中指纹不同**，这是本注记登记在案的事实，不是缺陷。

## 五、边界

- 本注记**只覆盖上表 16 条**；OCR 第三方件那 4 条见 `resources/ecommerce/vendor/ocr/PROVENANCE.json` 的 `eolNormalization` 块。
- 本注记**不改变任何门禁行为**：`tools/` 对 `ledger-moved` 仍为零引用。