# handoff(final) — 第五十六阶段收官：DOCX 正文段落格式行尾标记

> **⚠️ 选题来源标注（必读）**：按 `handoff-ecclaw-phase56-wip-2026-11-08.md` §7 蓝图执行实现轮。
> 选题 = 探针铁证（para.docx 全丢实锤）+ **用户明示「直接推进」，未逐项勾选轴范围**（非 AskUserQuestion 自动选中）。

## 1. 完成摘要

- **主轴已交付**：`extractDocxText` 正文段落行尾追加 ` [段落格式: 居中 · 左缩进1cm · 段前12pt 行距1.5倍]`。
  对齐（jc 非默认）/ 缩进（ind 两代属性名）/ 间距行距（spacing 含 beforeLines 按行与 lineRule 三形态）。
- **副轴暂缓**：PPTX `a:bodyPr` 方向/旋转/锚定（幻灯片级 0 命中，铁证全靠自造）。
- **范围外**（负例已写进断言）：tabs / contextualSpacing / textAlignment / framePr / cnfStyle / tblCaption。

## 2. 改动清单（全部已 commit）

- feat `0a76123`：`electron/main/document-preview.ts`（+66/-1）——新函数 `docxParaFormatMark`
  （放 `docxParaPropSummary` 旁）+ 正文循环 `blocks.push(text + docxParaFormatMark(block.body))` 一处接线。
- docs（本次提交）：README §5.60 + §8 能力清单；task.md 状态段 + 第五十六阶段交付表；本 handoff + prompt。
- MCP 工具数恒 **27**；契约 / host-bridge / App.tsx 零改动。

## 3. 测试证据（C:\Temp\ecclaw-verify\，不提交）

- `phase56-selftest.cjs` **21/21**（para 标记逐条 + 负例 + ctrl56 逐字红线 + fmtrev 单处 + 页眉无标记）
- `p56diff.cjs` 基线对拍：**251 夹具 · 变化仅 fmtrev（预期连带）+ para（新夹具）· 零内容删除**
  （行尾内联 ⇒ 对拍「删除行」是旧行文本变化，核对「删除行+标记=新增行」即判安全）
- `phase56-e2e.cjs` **12/12**（真 Electron + MCP stdio，工具数 27 断言在案）
- `run91-summary.txt`：**四十二套 · 累计 1335 PASS**（run90=1305）；红点均既有环境失败：
  phase3r B3/C3（复跑 29/2 与 run90 基线一致）、phase4s 表格对象 1 条、phase4v 计数正则（实际 17/17）；
  phase3p/3r 各一次 Electron 被挤掉的环境红（复跑 45/45、29/2）。未跑真站 phase3s/3q（红线）。

## 4. 环境基线

- 仓库 `F:\soft\00selfmade\ecclaw`，main @ feat `0a76123`（前 docs `1181cb1`）。
- Electron 现跑 out/ 新产物（Start-Process 脱离会话启动，env `ECCLAW_LOCAL_PACKAGES_DIR=C:/Users/Duanyi/AppData/Roaming/ecclaw/platform-packages`）；8898/8897 双站在线。

## 5. 下一轮（第五十七阶段）必做

1. **探针先行**（候选清单已 18 次过期）：上轮 wip §2 遗留轴可复扫 + **必须扫新轴**；
   可考虑副轴 PPTX bodyPr（需真实来源夹具）或全新轴；styles.xml 命中=模板默认不算铁证的口径沿袭。
2. 选题逐项确认（或用户明示直接推进 ⇒ 标注未勾选）。
3. 八步法 3-9：改码（预估仍只 document-preview.ts）→ 自测（先 dump 再断言）→ 对拍（干净 tsout-head57 +
   **fflate 实体要 cp -rL 进验证目录 node_modules**）→ e2e → **run92-*** → 收口三提交。

## 6. 避坑（本轮新坑已进记忆 ecclaw_phase56_struct_evidence.md）

- start-electron.ps1 的 env 是旧兜底路径，**别照抄启动**；长驻进程用 PowerShell Start-Process，别用 Bash run_in_background（会被挤掉）。
- 行尾内联标记 ⇒ 对拍判定要看「删除行+标记=新增行」，别只看 badRemoved。
- 改主进程必须 pnpm build + 重启 Electron；回归带 ECCLAW_LOCAL_PACKAGES_DIR 对齐 env。

## 7. 必读顺序

`prompt-ecclaw-phase57-next.md` → 本文 §5/§6 → `handoff-ecclaw-phase56-wip-2026-11-08.md` §2 探针表 →
`~/.claude/.../memory/ecclaw_phase_workflow.md`（八步法）→ task.md 第五十六阶段交付表。
