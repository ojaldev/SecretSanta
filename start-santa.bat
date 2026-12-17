@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title Secret Santa
set "SANTA_ROOT=%~dp0"
set "SANTA_PORT=8787"
set "HOST=127.0.0.1"
set "PORT=8787"

where node >nul 2>&1
if errorlevel 1 goto :no_node
where cloudflared >nul 2>&1
if errorlevel 1 goto :no_tunnel

node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 22 ? 0 : 1)"
if errorlevel 1 goto :old_node

set "LAUNCH=%TEMP%\secret-santa-launch.ps1"
if exist "%LAUNCH%" del /f /q "%LAUNCH%"
for /f "usebackq tokens=1* delims= " %%A in ("%~f0") do (
  if /i "%%A"=="::ps" >>"%LAUNCH%" echo(%%B
)

powershell -NoProfile -ExecutionPolicy Bypass -File "%LAUNCH%"
set "CODE=%ERRORLEVEL%"
del /f /q "%LAUNCH%" >nul 2>&1
if not "%CODE%"=="0" (
  echo.
  echo Secret Santa stopped.
  pause
)
exit /b %CODE%

:no_node
echo Node.js 22 or newer is required.
echo Install it from https://nodejs.org and run this file again.
pause
exit /b 1

:old_node
echo This Node.js is too old. Secret Santa needs Node.js 22 or newer.
pause
exit /b 1

:no_tunnel
echo cloudflared is required for the family tunnel.
echo Install it, then open a new window so PATH refreshes, and run this file again:
echo   winget install --id Cloudflare.cloudflared
pause
exit /b 1

::ps $ErrorActionPreference = 'Stop'
::ps $root = $env:SANTA_ROOT
::ps Set-Location -LiteralPath $root
::ps $port = 8787
::ps if ($env:SANTA_PORT) { $port = [int]$env:SANTA_PORT }
::ps $listen = "http://127.0.0.1:$port"
::ps $env:HOST = '127.0.0.1'
::ps $env:PORT = "$port"
::ps Add-Type -TypeDefinition @'
::ps using System;
::ps using System.Runtime.InteropServices;
::ps public class SantaJob : IDisposable {
::ps   [DllImport("kernel32.dll", CharSet = CharSet.Unicode)]
::ps   static extern IntPtr CreateJobObject(IntPtr a, string name);
::ps   [DllImport("kernel32.dll", SetLastError = true)]
::ps   static extern bool SetInformationJobObject(IntPtr hJob, int infoType, IntPtr info, uint length);
::ps   [DllImport("kernel32.dll", SetLastError = true)]
::ps   static extern bool AssignProcessToJobObject(IntPtr job, IntPtr process);
::ps   [DllImport("kernel32.dll")]
::ps   static extern bool CloseHandle(IntPtr handle);
::ps   IntPtr handle;
::ps   public SantaJob() {
::ps     handle = CreateJobObject(IntPtr.Zero, null);
::ps     var info = new BasicLimits();
::ps     info.LimitFlags = 0x2000;
::ps     int length = Marshal.SizeOf(typeof(BasicLimits));
::ps     IntPtr ptr = Marshal.AllocHGlobal(length);
::ps     Marshal.StructureToPtr(info, ptr, false);
::ps     SetInformationJobObject(handle, 2, ptr, (uint)length);
::ps     Marshal.FreeHGlobal(ptr);
::ps   }
::ps   public void AddProcess(IntPtr processHandle) {
::ps     AssignProcessToJobObject(handle, processHandle);
::ps   }
::ps   public void Dispose() {
::ps     if (handle != IntPtr.Zero) { CloseHandle(handle); handle = IntPtr.Zero; }
::ps   }
::ps   [StructLayout(LayoutKind.Sequential)]
::ps   struct BasicLimits {
::ps     public long PerProcessUserTimeLimit;
::ps     public long PerJobUserTimeLimit;
::ps     public uint LimitFlags;
::ps     public UIntPtr MinimumWorkingSetSize;
::ps     public UIntPtr MaximumWorkingSetSize;
::ps     public uint ActiveProcessLimit;
::ps     public UIntPtr Affinity;
::ps     public uint PriorityClass;
::ps     public uint SchedulingClass;
::ps   }
::ps }
::ps '@
::ps $job = New-Object SantaJob
::ps $started = $false
::ps $server = $null
::ps $tunnel = $null
::ps $pool = $null
::ps $readers = @()
::ps function Add-SantaProcess($process) {
::ps   $handle = $process.Handle
::ps   if ($handle -isnot [IntPtr]) { $handle = $handle.DangerousGetHandle() }
::ps   $job.AddProcess($handle)
::ps }
::ps $ProgressPreference = 'SilentlyContinue'
::ps function Test-Santa {
::ps   try {
::ps     $response = Invoke-WebRequest -UseBasicParsing "$listen/health" -TimeoutSec 2
::ps     return ($response.Content.Trim() -eq 'ok')
::ps   } catch {
::ps     return $false
::ps   }
::ps }
::ps function Test-FamilyPage($url) {
::ps   try {
::ps     $response = Invoke-WebRequest -UseBasicParsing $url -TimeoutSec 15
::ps     return ($response.StatusCode -eq 200 -and $response.Content.Contains('Start a gathering'))
::ps   } catch {
::ps     return $false
::ps   }
::ps }
::ps function Find-LiveFamilyAddress($origin) {
::ps   $connections = @(Get-NetTCPConnection -State Listen -LocalAddress 127.0.0.1 -ErrorAction SilentlyContinue)
::ps   foreach ($connection in $connections) {
::ps     if ($connection.LocalPort -lt 1024) { continue }
::ps     try { $owner = Get-Process -Id $connection.OwningProcess -ErrorAction Stop } catch { continue }
::ps     if ($owner.ProcessName -ne 'cloudflared') { continue }
::ps     try { $config = (Invoke-WebRequest -UseBasicParsing "http://127.0.0.1:$($connection.LocalPort)/config" -TimeoutSec 2).Content } catch { continue }
::ps     if (-not $config.Contains($origin)) { continue }
::ps     try { $metrics = (Invoke-WebRequest -UseBasicParsing "http://127.0.0.1:$($connection.LocalPort)/metrics" -TimeoutSec 2).Content } catch { continue }
::ps     $match = [regex]::Match($metrics, 'https://[-a-zA-Z0-9]+\.trycloudflare\.com')
::ps     if (-not $match.Success) { continue }
::ps     if (Test-FamilyPage $match.Value) { return $match.Value }
::ps   }
::ps   return $null
::ps }
::ps try {
::ps   if (Test-Santa) {
::ps     Write-Host "Secret Santa is already running at $listen"
::ps   } else {
::ps     Write-Host "Starting Secret Santa at $listen"
::ps     $server = Start-Process -FilePath (Get-Command node).Source -ArgumentList 'src/server.js' -WorkingDirectory $root -PassThru -NoNewWindow
::ps     $started = $true
::ps     Add-SantaProcess $server
::ps     $ready = $false
::ps     for ($i = 0; $i -lt 40; $i++) {
::ps       if (Test-Santa) { $ready = $true; break }
::ps       if ($server.HasExited) { throw 'The site stopped during startup.' }
::ps       Start-Sleep -Milliseconds 250
::ps     }
::ps     if (-not $ready) { throw 'The site did not answer. Check that port 8787 is free.' }
::ps   }
::ps   $existing = Find-LiveFamilyAddress $listen
::ps   if ($existing) {
::ps     Write-Host ''
::ps     Write-Host "Family address: $existing"
::ps     Write-Host 'A tunnel is already running, so this window did not start another one.'
::ps     Write-Host 'Copy links from the page that just opened.'
::ps     Start-Process $existing
::ps     if ($started) {
::ps       Write-Host 'Leave this window open. Closing it stops the site.'
::ps       while ($true) { Start-Sleep -Seconds 5 }
::ps     }
::ps     Write-Host 'Leave the older Secret Santa window open. Closing this one does not stop that tunnel.'
::ps     return
::ps   }
::ps   Write-Host ''
::ps   Write-Host 'Starting the family tunnel.'
::ps   Write-Host 'This window opens the https address when that address answers.'
::ps   Write-Host 'Copy each link from that page. The address changes every time you start this file.'
::ps   Write-Host 'Leave this window open. Closing it stops the tunnel.'
::ps   if ($started) { Write-Host 'Closing it also stops the site.' }
::ps   Write-Host ''
::ps   $psi = New-Object System.Diagnostics.ProcessStartInfo
::ps   $psi.FileName = (Get-Command cloudflared).Source
::ps   $psi.Arguments = "tunnel --url $listen"
::ps   $psi.WorkingDirectory = $root
::ps   $psi.UseShellExecute = $false
::ps   $psi.RedirectStandardOutput = $true
::ps   $psi.RedirectStandardError = $true
::ps   $psi.CreateNoWindow = $true
::ps   $tunnel = New-Object System.Diagnostics.Process
::ps   $tunnel.StartInfo = $psi
::ps   [void]$tunnel.Start()
::ps   Add-SantaProcess $tunnel
::ps   $queue = New-Object 'System.Collections.Concurrent.ConcurrentQueue[string]'
::ps   $pool = [runspacefactory]::CreateRunspacePool(1, 2)
::ps   $pool.Open()
::ps   foreach ($stream in @($tunnel.StandardOutput, $tunnel.StandardError)) {
::ps     $shell = [powershell]::Create()
::ps     $shell.RunspacePool = $pool
::ps     [void]$shell.AddScript({ param($stream, $queue) try { while ($true) { $line = $stream.ReadLine(); if ($null -eq $line) { break }; $queue.Enqueue([string]$line) } } catch {} })
::ps     [void]$shell.AddArgument($stream)
::ps     [void]$shell.AddArgument($queue)
::ps     [void]$shell.BeginInvoke()
::ps     $readers += $shell
::ps   }
::ps   $opened = $false
::ps   $family = $null
::ps   $waitUntil = [datetime]::MaxValue
::ps   while (-not $tunnel.HasExited) {
::ps     $line = $null
::ps     while ($queue.TryDequeue([ref]$line)) {
::ps       Write-Host $line
::ps       if ((-not $family) -and ($line -match 'https://[-a-zA-Z0-9]+\.trycloudflare\.com')) {
::ps         $family = $Matches[0]
::ps         $waitUntil = (Get-Date).AddSeconds(45)
::ps         Write-Host ''
::ps         Write-Host "Family address: $family"
::ps         Write-Host 'Waiting until that address answers.'
::ps         Write-Host ''
::ps       }
::ps     }
::ps     if ($family -and -not $opened) {
::ps       if (Test-FamilyPage $family) {
::ps         $opened = $true
::ps         Write-Host 'Copy links from the page that just opened.'
::ps         Write-Host ''
::ps         Start-Process $family
::ps       } elseif ((Get-Date) -gt $waitUntil) {
::ps         throw 'The tunnel address was printed, but it never answered. Close every Secret Santa window, then run this file once.'
::ps       }
::ps     }
::ps     Start-Sleep -Milliseconds 500
::ps   }
::ps   $line = $null
::ps   while ($queue.TryDequeue([ref]$line)) { Write-Host $line }
::ps   if (-not $opened) { throw 'The tunnel stopped before it printed an address.' }
::ps } finally {
::ps   foreach ($reader in $readers) { try { $reader.Stop() } catch {} ; try { $reader.Dispose() } catch {} }
::ps   if ($pool) { try { $pool.Close() } catch {} ; try { $pool.Dispose() } catch {} }
::ps   if ($tunnel -and -not $tunnel.HasExited) { try { $tunnel.Kill() } catch {} }
::ps   if ($started -and $server -and -not $server.HasExited) { try { $server.Kill() } catch {} }
::ps   if ($job) { $job.Dispose() }
::ps }
