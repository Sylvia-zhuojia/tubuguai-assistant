# 兔不乖自媒体助手 · Windows 本地安装
$ErrorActionPreference = "Stop"
$Hub = Split-Path -Parent $PSScriptRoot
$Base = $Hub
function Say($t) { Write-Host "`n== $t" -ForegroundColor Green }
function Ok($t)  { Write-Host "  OK $t" }
function Tip($t) { Write-Host "  · $t" -ForegroundColor Yellow }
function Refresh-Path { $env:Path = [System.Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [System.Environment]::GetEnvironmentVariable('Path','User') }

Say "兔不乖自媒体助手 · Windows 一键安装（装到 $Base）"
New-Item -ItemType Directory -Force -Path $Base | Out-Null

# ---------- 2. Node.js >= 22.5 ----------
Say '检查 Node.js'
$nodeOk = $false
if (Get-Command node -ErrorAction SilentlyContinue) {
  $v = (node -v) -replace 'v',''
  $p = $v.Split('.') | ForEach-Object { [int]$_ }
  if ($p[0] -gt 22 -or ($p[0] -eq 22 -and $p[1] -ge 5)) { $nodeOk = $true; Ok "Node.js $v" }
  else { Tip "Node.js $v 太旧，需要 22.5 以上" }
}
if (-not $nodeOk) {
  if (-not (Get-Command winget -ErrorAction SilentlyContinue)) { throw '没找到 winget，请先去 https://nodejs.org 下载 Node.js 22.5+ 再重跑本脚本' }
  Tip '用 winget 安装 Node.js LTS…'
  winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements
  Refresh-Path
  if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw 'Node 装完但当前窗口还认不到，关掉 PowerShell 重新打开再跑一次本脚本' }
  Ok "Node.js $(node -v)"
}

# ---------- 4. 双击启动器 ----------
Say '拷贝双击启动器'
foreach ($b in @('1-demo.bat','2-login.bat','3-doctor.bat','4-start.bat')) {
  $src = Join-Path $Hub "scripts\windows\$b"
  if (Test-Path $src) { Copy-Item $src (Join-Path $Base $b) -Force; Ok $b }
}

# ---------- 7. 安装向导 ----------
Say '安装向导'
Set-Location $Hub
node src/init.mjs
