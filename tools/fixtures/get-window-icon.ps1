# 从运行中的 ecclaw 窗口抓取图标位图并存 PNG（验证 BrowserWindow icon 真的生效）
# 用法：pwsh -File C:/Temp/ecclaw-verify/get-window-icon.ps1 <outPng>
param([string]$Out = 'C:\Temp\ecclaw-verify\window-icon.png')

Add-Type -AssemblyName System.Drawing
Add-Type @'
using System;
using System.Runtime.InteropServices;
public class W32 {
  [DllImport("user32.dll", CharSet = CharSet.Auto)] public static extern IntPtr SendMessage(IntPtr hWnd, uint Msg, IntPtr wParam, IntPtr lParam);
  [DllImport("user32.dll")] public static extern IntPtr GetClassLongPtr(IntPtr hWnd, int nIndex);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr hWnd, out RECT lpRect);
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int Left, Top, Right, Bottom; }
}
'@

$WM_GETICON = 0x007F
$ICON_BIG    = 1
$ICON_SMALL  = 0
$ICON_SMALL2 = 2
$GCLP_HICON  = -14

$proc = Get-Process -Name electron -ErrorAction SilentlyContinue |
        Where-Object { $_.MainWindowHandle -ne 0 } |
        Select-Object -First 1
if (-not $proc) { Write-Output 'NO_ELECTRON_WINDOW'; exit 1 }

$h = $proc.MainWindowHandle
Write-Output ("PID={0} HWND={1}" -f $proc.Id, $h)

$hBig   = [W32]::SendMessage($h, $WM_GETICON, [IntPtr]$ICON_BIG,   [IntPtr]0)
$hSmall = [W32]::SendMessage($h, $WM_GETICON, [IntPtr]$ICON_SMALL, [IntPtr]0)
$hCls   = [W32]::GetClassLongPtr($h, $GCLP_HICON)
Write-Output ("WM_GETICON(big)={0} WM_GETICON(small)={1} classIcon={2}" -f $hBig, $hSmall, $hCls)

$pick = if ($hBig -ne [IntPtr]::Zero) { $hBig } elseif ($hSmall -ne [IntPtr]::Zero) { $hSmall } else { $hCls }
if ($pick -eq [IntPtr]::Zero) { Write-Output 'NO_ICON_HANDLE'; exit 2 }

$hp = [IntPtr]$pick
$ico = [System.Drawing.Icon]::new($hp)
$bmp = $ico.ToBitmap()
$bmp.Save($Out, [System.Drawing.Imaging.ImageFormat]::Png)
Write-Output ("SAVED={0} size={1}x{2}" -f $Out, $bmp.Width, $bmp.Height)
