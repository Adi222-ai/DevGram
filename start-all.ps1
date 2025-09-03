param(
  [switch]$Quiet
)

$ErrorActionPreference = 'Stop'

# Paths (relative to this script's location)
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$backendDir = Join-Path $root 'DJANGO\socialmedia'
$webDir     = Join-Path $root 'React-vite\react'
$mobileDir  = Join-Path $root 'React-Native\devconnect'

# Prefer project venv python if present, else fallback to system python
$venvPython = Join-Path $root 'venv\Scripts\python.exe'
$python = if (Test-Path $venvPython) { $venvPython } else { 'python' }

function Start-NamedJob {
  param(
    [Parameter(Mandatory)] [string] $Name,
    [Parameter(Mandatory)] [string] $WorkingDir,
    [Parameter(Mandatory)] [string] $Command
  )
  Write-Host "[spawn] $Name => cd $WorkingDir; $Command" -ForegroundColor Cyan
  return Start-Job -Name $Name -InitializationScript { $ProgressPreference = 'SilentlyContinue' } -ScriptBlock {
    param($wd, $cmd)
    Set-Location $wd
    # Use cmd to run typical npm/expo/vite commands reliably on Windows
    & cmd.exe /c $cmd
  } -ArgumentList $WorkingDir, $Command
}

# Define commands
$backendCmd = "$python manage.py runserver 0.0.0.0:8000"
$webCmd     = "npm run dev"
$mobileCmd  = "npm start"

# Sanity checks
foreach ($path in @($backendDir,$webDir,$mobileDir)) {
  if (-not (Test-Path $path)) { throw "Expected path not found: $path" }
}

Write-Host "Starting all services (backend, web, mobile)..." -ForegroundColor Green
if ($Quiet) {
  Write-Host "Quiet mode: printing startup URLs and errors only." -ForegroundColor Yellow
}

$jobs = @()
$jobs += Start-NamedJob -Name 'backend' -WorkingDir $backendDir -Command $backendCmd
$jobs += Start-NamedJob -Name 'web'     -WorkingDir $webDir     -Command $webCmd
$jobs += Start-NamedJob -Name 'mobile'  -WorkingDir $mobileDir  -Command $mobileCmd

Write-Host "Press Ctrl+C to stop all." -ForegroundColor Yellow

# Track whether we have printed a URL per service in quiet mode
$urlSeen = @{
  backend = $false
  web     = $false
  mobile  = $false
}
if ($Quiet) {
  # Backend port is known from command
  Write-Host "[backend] http://localhost:8000" -ForegroundColor Cyan
  $urlSeen.backend = $true
}

$stopped = $false

# Register Ctrl+C handler using .NET Console CancelKeyPress event
$Global:JOB_IDS = $jobs | ForEach-Object { $_.Id }
$sub = Register-ObjectEvent -InputObject ([Console]) -EventName CancelKeyPress -Action {
  if (-not $Global:stopped) {
    $Global:stopped = $true
    Write-Host "`nStopping all jobs..." -ForegroundColor Yellow
    $Global:ErrorActionPreference = 'SilentlyContinue'
    foreach ($id in $Global:JOB_IDS) {
      try { Stop-Job -Id $id -Force } catch {}
    }
  }
  # prevent the default hard termination
  $eventArgs.Cancel = $true
}

try {
  while ($true) {
    $allFinished = $true
    foreach ($j in $jobs) {
      if ($j.State -eq 'Running') { $allFinished = $false }
      # Read only new output to avoid repeating logs
      $out = Receive-Job $j -ErrorAction SilentlyContinue
      if ($out) {
        if (-not $Quiet) {
          $out | ForEach-Object { Write-Host "[$($j.Name)] $_" }
        } else {
          $out | ForEach-Object {
            $line = $_.ToString()
            $isErr = $line -match '(?i)\b(error|exception|traceback|failed|unhandled)\b'
            # Capture first http(s) URL per service (e.g., Vite Local URL, Expo DevTools/Metro)
            $m = [regex]::Match($line, 'https?://[^\s]+' )
            if (-not $urlSeen[$j.Name] -and $m.Success) {
              Write-Host "[$($j.Name)] $($m.Value)" -ForegroundColor Cyan
              $urlSeen[$j.Name] = $true
            }
            elseif ($isErr) {
              Write-Host "[$($j.Name)] $line" -ForegroundColor Red
            }
          }
        }
      }
    }
    if ($Global:stopped -or $allFinished) { break }
    if ($Quiet) {
      Start-Sleep -Milliseconds 500
    } else {
      Start-Sleep -Milliseconds 200
    }
  }
}
finally {
  # Final drain and cleanup
  foreach ($j in $jobs) {
    try {
      $out = Receive-Job $j -ErrorAction SilentlyContinue
      if ($out) { $out | ForEach-Object { Write-Host "[$($j.Name)] $_" } }
      Remove-Job $j -Force -ErrorAction SilentlyContinue
    } catch {}
  }
  if ($sub) {
    try { Unregister-Event -SubscriptionId $sub.Id -ErrorAction SilentlyContinue } catch {}
    try { Remove-Job $sub -Force -ErrorAction SilentlyContinue } catch {}
  }
  Write-Host "All services stopped." -ForegroundColor Green
}
