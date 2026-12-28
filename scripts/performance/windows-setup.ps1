#Requires -RunAsAdministrator
# One-time setup of a Windows laptop as a benchmark device. It only opens SSH
# for the development machine and keeps the laptop awake on AC power.
# The benchmark logic itself stays in this repository. Safe to run again.
$ErrorActionPreference = 'Stop'

$publicKey = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAINEEXVtWVXyXQTf5pEhDcMbwYsOK8QMS451eZ74+9Jkm subotica-bench'

Write-Host '1/4 OpenSSH Server (the download can take several minutes)'
$capability = Get-WindowsCapability -Online -Name 'OpenSSH.Server*'
if ($capability.State -ne 'Installed') {
    $result = Add-WindowsCapability -Online -Name $capability.Name
    if ($result.RestartNeeded) { throw 'Restart Windows, then run this script again.' }
}
if (-not (Get-Service sshd -ErrorAction SilentlyContinue)) {
    $state = (Get-WindowsCapability -Online -Name 'OpenSSH.Server*').State
    throw "OpenSSH Server has no sshd service. Capability state: $state"
}
Set-Service sshd -StartupType Automatic
Start-Service sshd

Write-Host '2/4 Firewall: private networks, local subnet only'
Set-NetFirewallRule -Name 'OpenSSH-Server-In-TCP' -Enabled True -Profile Private -RemoteAddress LocalSubnet

Write-Host '3/4 Public key of the development machine'
# Windows reads this file, not the user profile, for administrator accounts.
$keys = Join-Path $env:ProgramData 'ssh\administrators_authorized_keys'
$known = @(if (Test-Path $keys) { Get-Content $keys })
if ($known -notcontains $publicKey) {
    Set-Content -Path $keys -Value ($known + $publicKey) -Encoding Ascii
}
# Administrators and SYSTEM by SID: the names differ between Windows languages.
icacls $keys /inheritance:r /grant '*S-1-5-32-544:F' /grant '*S-1-5-18:F' | Out-Null
if ($LASTEXITCODE -ne 0) { throw 'icacls failed' }

Write-Host '4/4 Stay awake on AC power (battery settings stay unchanged)'
powercfg /change monitor-timeout-ac 0
powercfg /change standby-timeout-ac 0
powercfg /change hibernate-timeout-ac 0

Write-Host "`nDone. Send these lines back:"
whoami
Get-Service sshd | Format-Table Name, Status, StartType
Get-NetConnectionProfile | Format-Table InterfaceAlias, NetworkCategory
Get-NetIPAddress -AddressFamily IPv4 |
    Where-Object { $_.IPAddress -notmatch '^(127|169\.254)\.' } |
    Format-Table InterfaceAlias, IPAddress
