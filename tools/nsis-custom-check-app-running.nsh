; C75/C77 安装提速：覆盖 electron-builder 26 模板里的 CHECK_APP_RUNNING 前置探测。
;
; 背景：app-builder-lib@26.18.0/templates/nsis/include/allowOnlyOneInstallerInstance.nsh
; 的默认实现（IS_POWERSHELL_AVAILABLE + _CHECK_APP_RUNNING）在每次安装前都会 spawn：
;   1) powershell.exe 探测 Get-CimInstance 是否可用      （本机实测 ~1.8 s）
;   2) powershell.exe 探测执行策略是否 Restricted         （本机实测 ~1.8 s）
;   3) powershell.exe 跑 Get-CimInstance Win32_Process    （本机实测 ~8.5 s）
; 合计约 12 s；PowerShell 不可用时的退路 tasklist 本机实测也要 ~8.5 s。
;
; 本文件定义 customCheckAppRunning（模板自带覆盖钩子：定义了就不再展开默认实现）。
; 快速路径：用 nsProcess 插件（进程内 Win32 枚举，毫秒级、不起子进程）按进程名判 ecclaw.exe。
;   - 未找到同名进程 ⇒ 立即通过（绝大多数安装场景，不 spawn 任何子进程）。
;   - 找到同名进程 ⇒ 回退模板原始实现（IS_POWERSHELL_AVAILABLE + _CHECK_APP_RUNNING）：
;     按 $INSTDIR 路径前缀过滤，只有安装目录内的进程才算「应用在跑」，
;     升级宽限退出 / 非升级弹窗 / taskkill / 重试取消全部沿用模板语义。
;     （C77：修复 C75 按进程名无差别结束安装目录外同名 ecclaw.exe 的语义偏差）
;
; 依赖：getProcessInfo.nsh（模板在未定义 customCheckAppRunning 时才自行 include，
; 本文件自定义后需自己引入，供 _CHECK_APP_RUNNING 的 ${GetProcessInfo} 使用）。

!include "getProcessInfo.nsh"
Var pid

!macro customCheckAppRunning
  Push $R0
  Push $R1

  ${nsProcess::FindProcess} "${APP_EXECUTABLE_FILENAME}" $R0
  ${if} $R0 == 0
    Pop $R1
    Pop $R0
    !insertmacro IS_POWERSHELL_AVAILABLE
    !insertmacro _CHECK_APP_RUNNING
  ${else}
    Pop $R1
    Pop $R0
  ${endIf}
!macroend
