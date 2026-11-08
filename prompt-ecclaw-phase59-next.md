# prompt — ecclaw 第五十九阶段（承接）

承接：`handoff-ecclaw-phase58-final-2026-11-08.md`（**细节一律以那份 handoff 为准，勿在此重复**）。

基线：main @ 第五十八阶段收官（feat/docs/hash 三条见该 handoff §1）。

本轮选题：**必须先探针**（合成夹具已枯竭 → 继续用 `F:\soft` 下用户自己的真实 Word/WPS 档，只读扫描；
候选清单已 20 次过期）→ 与用户逐项确认并**标注来源**（显式勾选 / AskUserQuestion 超时自动选中 / 直接推进，
三者性质不同，必须写清）→ 八步法 3-9 → `run94-*` → 三提交（feat → docs → hash 回填，不 amend）。

已知可做但需先补强证据：DOCX `w:tabs` 制表位、`w:pBdr` 段落边框。
PPTX 全机无真实 .pptx（只能造夹具）；PDF 已近饱和，不要重复做已实现的加密/旋转/页面尺寸/域/标签。

红线：不跑真站 phase3s/phase3q；`git add -A` 禁用；不提交 `C:\Temp\*`；不改/不提交 `F:\soft` 真实档；
改主进程后必须 `pnpm build` + `Start-Process` 重启 Electron（env 用 `Roaming/ecclaw/platform-packages`）。
