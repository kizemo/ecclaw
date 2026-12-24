' ecclaw launcher without a console window.
' Double-click this file. It runs electron.exe directly (GUI subsystem),
' bypassing npx.cmd / npm.cmd / electron-vite, so no console window appears
' and closing any terminal does not stop the app.
Option Explicit
Dim fso, shell, root, exe, entry
Set fso = CreateObject("Scripting.FileSystemObject")
Set shell = CreateObject("WScript.Shell")

root = fso.GetParentFolderName(WScript.ScriptFullName)
exe = root & "\node_modules\electron\dist\electron.exe"
entry = root & "\out\main\index.js"

If Not fso.FileExists(exe) Then
  MsgBox "Electron runtime not found:" & vbCrLf & exe, 16, "ecclaw"
  WScript.Quit 1
End If
If Not fso.FileExists(entry) Then
  MsgBox "Build output not found. Run 'npx electron-vite build' first:" & vbCrLf & entry, 16, "ecclaw"
  WScript.Quit 1
End If

shell.CurrentDirectory = root
' 与回归脚本一致的平台包根，否则应用会用错包目录（phase3u 假红）
shell.Environment("PROCESS")("ECCLAW_LOCAL_PACKAGES_DIR") = "C:\Users\Duanyi\AppData\Roaming\ecclaw\platform-packages"
' 0 = hidden window, False = do not wait (app stays alive after this script exits)
shell.Run """" & exe & """ .", 0, False