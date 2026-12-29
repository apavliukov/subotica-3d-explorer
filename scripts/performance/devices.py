"""Run walk recordings in Chrome on another device in the home network.

The device only needs Chrome and access: SSH on the Windows laptop
(windows-setup.ps1), wireless debugging on the phone. Everything else is
started from here for one recording and removed afterwards. The walk travels
through the same connection, so the page is on 127.0.0.1 and no port opens.
"""

import base64
import contextlib
import json
import os
import re
import subprocess
import time
from datetime import UTC, datetime

DRIVER = "site/scripts/device-walk.mjs"


def call(*command, timeout=30):
    try:
        result = subprocess.run(
            command, capture_output=True, text=True, timeout=timeout, errors="replace"
        )
    except subprocess.TimeoutExpired:
        raise RuntimeError(f"No answer in {timeout} s: {command[0]}") from None
    if result.returncode:
        detail = result.stderr.strip() or result.stdout.strip()
        raise RuntimeError(f"{command[0]} failed: {detail}")
    return result.stdout.strip()


def walk(devtools, page, path, screen):
    try:
        subprocess.run(
            ["node", DRIVER, f"http://127.0.0.1:{devtools}", page, path, screen],
            check=True,
            timeout=780,
            stderr=subprocess.PIPE,
            text=True,
        )
    except subprocess.CalledProcessError as error:
        raise RuntimeError(error.stderr or str(error)) from error


class Iris:
    """Windows laptop over SSH, signed in as its ordinary user."""

    name = "iris"
    gpu = "0x000046A6"
    budget = "standard"
    screens = ("window", "full")
    # Nobody touches the laptop during a walk and WebGL does not count as
    # activity, so hold the display on. The holder outlasts one recording and
    # the pause before the next, then exits by itself and the laptop may sleep.
    AWAKE_MINUTES = 15
    AWAKE = r"""
$hold = @'
$t = Add-Type -PassThru -Name Power -Namespace Bench -MemberDefinition '[DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint flags);'
$t::SetThreadExecutionState([uint32]2147483651) | Out-Null
Start-Sleep -Seconds (60 * MINUTES)
'@
$code = [Convert]::ToBase64String([Text.Encoding]::Unicode.GetBytes($hold))
$file = "$env:TEMP\subotica-bench-awake.xml"
Set-Content $file -Encoding Unicode @"
<?xml version="1.0" encoding="UTF-16"?>
<Task version="1.2" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task">
<Principals><Principal id="A"><UserId>$(whoami)</UserId>
<LogonType>InteractiveToken</LogonType><RunLevel>LeastPrivilege</RunLevel></Principal></Principals>
<Settings><DisallowStartIfOnBatteries>false</DisallowStartIfOnBatteries>
<StopIfGoingOnBatteries>false</StopIfGoingOnBatteries></Settings>
<Actions Context="A"><Exec><Command>conhost.exe</Command>
<Arguments>--headless powershell.exe -NoProfile -EncodedCommand $code</Arguments></Exec></Actions>
</Task>
"@
schtasks /create /tn SuboticaBenchAwake /xml $file /f
if ($LASTEXITCODE) { throw 'Cannot create the awake task' }
schtasks /run /tn SuboticaBenchAwake
if ($LASTEXITCODE) { throw 'Cannot run the awake task' }
# The holder keeps running without its task.
Start-Sleep -Seconds 2
schtasks /delete /tn SuboticaBenchAwake /f
Remove-Item $file
"""
    # Ordinary users may register tasks for themselves. A task reaches the
    # desktop, which a process started by the SSH service cannot.
    # Priority 4 is normal; tasks default to below normal.
    START = r"""
$dir = "$env:TEMP\subotica-bench"
New-Item -ItemType Directory $dir | Out-Null
$chrome = "$env:ProgramFiles\Google\Chrome\Application\chrome.exe"
$flags = '--remote-debugging-port=PORT --user-data-dir=&quot;' + $dir + '\profile&quot;' +
    ' --mute-audio --no-first-run --no-default-browser-check --disable-extensions --window-position=0,0' +
    ' --window-size=1400,900 --disable-features=CalculateNativeWinOcclusion about:blank'
Set-Content "$dir\task.xml" -Encoding Unicode @"
<?xml version="1.0" encoding="UTF-16"?>
<Task version="1.2" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task">
<Principals><Principal id="A"><UserId>$(whoami)</UserId>
<LogonType>InteractiveToken</LogonType><RunLevel>LeastPrivilege</RunLevel></Principal></Principals>
<Settings><DisallowStartIfOnBatteries>false</DisallowStartIfOnBatteries>
<StopIfGoingOnBatteries>false</StopIfGoingOnBatteries>
<ExecutionTimeLimit>PT1H</ExecutionTimeLimit><Priority>4</Priority></Settings>
<Actions Context="A"><Exec><Command>$chrome</Command><Arguments>$flags</Arguments></Exec></Actions>
</Task>
"@
schtasks /create /tn SuboticaBench /xml "$dir\task.xml" /f
if ($LASTEXITCODE) { throw 'Cannot create the task' }
schtasks /run /tn SuboticaBench
if ($LASTEXITCODE) { throw 'Cannot run the task' }
"""
    # Runs after Chrome has closed: neither the end of the task nor taskkill
    # over SSH stops it.
    STOP = r"""
$ErrorActionPreference = 'SilentlyContinue'
schtasks /delete /tn SuboticaBench /f
$dir = "$env:TEMP\subotica-bench"
for ($i = 0; $i -lt 20 -and (Test-Path $dir); $i++) {
    Remove-Item -Recurse -Force $dir
    Start-Sleep -Milliseconds 500
}
if (Test-Path $dir) { 'Close the benchmark Chrome window on the laptop'; exit 1 }
exit 0
"""
    STATE = r"""
Add-Type -AssemblyName System.Windows.Forms
$power = [Windows.Forms.SystemInformation]::PowerStatus
$chrome = "$env:ProgramFiles\Google\Chrome\Application\chrome.exe"
$me = [Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()
@{
    administrator = $me.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
    ac = [string]$power.PowerLineStatus
    battery = [math]::Round($power.BatteryLifePercent * 100)
    locked = @(Get-Process LogonUI -ErrorAction SilentlyContinue).Count -gt 0
    desktop = @(Get-Process explorer -ErrorAction SilentlyContinue).Count -gt 0
    chrome = (Get-Item $chrome).VersionInfo.ProductVersion
    os = [string][Environment]::OSVersion.Version
    powerScheme = [regex]::Match((powercfg /getactivescheme), '[0-9a-f-]{36}').Value
} | ConvertTo-Json -Compress
"""

    def __init__(self, env):
        self.host = env.get("IRIS_SSH", "iris")
        self.port = 9333
        self.options = [
            "-o", "BatchMode=yes",
            "-o", "ConnectTimeout=8",
            "-o", "LogLevel=ERROR",
        ]  # fmt: skip

    def powershell(self, script):
        script = script.replace("PORT", str(self.port))
        script = (
            "$ErrorActionPreference = 'Stop'\n$ProgressPreference = 'SilentlyContinue'\n"
            "[Console]::OutputEncoding = [Text.Encoding]::UTF8\n" + script
        )
        encoded = base64.b64encode(script.encode("utf-16-le")).decode()
        return call(
            "ssh", *self.options, self.host,
            "powershell -NoProfile -NonInteractive -OutputFormat Text"
            f" -EncodedCommand {encoded}",
            timeout=60,
        )  # fmt: skip

    def conditions(self):
        state = json.loads(self.powershell(self.STATE))
        return {
            **state,
            "ac": "1" if state["ac"] == "Online" else "0",
            "time": datetime.now(UTC).isoformat(),
        }

    def ready(self):
        state = self.conditions()
        if state["administrator"]:
            raise RuntimeError(
                "Sign in over SSH as the ordinary user whose desktop is open: "
                f"set User for {self.host} in ~/.ssh/config, or IRIS_SSH=user@host"
            )
        if state["ac"] != "1":
            raise RuntimeError("Plug the laptop in")
        if state["locked"] or not state["desktop"]:
            raise RuntimeError("Sign in on the laptop and leave it unlocked")
        self.powershell(self.AWAKE.replace("MINUTES", str(self.AWAKE_MINUTES)))
        return state

    @contextlib.contextmanager
    def tunnel(self, server):
        process = subprocess.Popen(
            [
                "ssh", "-N", *self.options,
                "-o", "ExitOnForwardFailure=yes",
                "-o", "ServerAliveInterval=15",
                "-L", f"127.0.0.1:{self.port}:127.0.0.1:{self.port}",
                "-R", f"127.0.0.1:{server}:127.0.0.1:{server}",
                self.host,
            ],
            stdin=subprocess.DEVNULL,
        )  # fmt: skip
        try:
            yield
        finally:
            process.terminate()
            process.wait()

    def close(self):
        # Fails when no benchmark Chrome is running, which is fine.
        subprocess.run(
            ["node", DRIVER, f"http://127.0.0.1:{self.port}", "close"],
            timeout=30,
            capture_output=True,
        )
        self.powershell(self.STOP)

    def record(self, server, query, path, screen):
        with self.tunnel(server):
            # An interrupted recording may have left its Chrome. The benchmark
            # lock keeps two recordings on one laptop apart.
            self.close()
            try:
                self.powershell(self.START)
                walk(self.port, f"http://127.0.0.1:{server}/{query}", path, screen)
            finally:
                self.close()


class Samsung:
    """Android phone over adb, in the owner's Chrome and its normal viewport."""

    name = "samsung"
    gpu = "Adreno (TM) 750"
    budget = "compatibility"
    screens = ("window",)
    # Start every recording from a similar temperature.
    COOL_C = 33
    COOL_SECONDS = 900

    def __init__(self, env):
        self.serial = env.get("ADB_SERIAL") or self.find()

    @staticmethod
    def find():
        lines = call("adb", "devices").splitlines()[1:]
        ready = [line.split()[0] for line in lines if line.endswith("\tdevice")]
        if len(ready) != 1:
            raise RuntimeError(
                f"Expected one phone in adb, found {len(ready)}. Turn on wireless "
                "debugging, run adb connect IP:PORT or set ADB_SERIAL"
            )
        return ready[0]

    def adb(self, *command):
        return call("adb", "-s", self.serial, *command)

    def conditions(self):
        battery = self.adb("shell", "dumpsys battery")
        thermal = self.adb("shell", "dumpsys thermalservice")
        window = self.adb("shell", "dumpsys window")
        power = self.adb("shell", "dumpsys power")
        info = self.adb(
            "shell",
            "getprop ro.product.model; getprop ro.build.version.release; "
            "settings get global stay_on_while_plugged_in; settings get global low_power; "
            "settings get secure refresh_rate_mode",
        ).splitlines()
        package = self.adb("shell", "dumpsys package com.android.chrome")

        def number(name):
            return int(re.search(rf"^  {name}: (\d+)", battery, re.M)[1])

        return {
            "ac": "1" if re.search(r"^  \w+ powered: true", battery, re.M) else "0",
            "battery": number("level"),
            "batteryC": number("temperature") / 10,
            "thermalStatus": int(re.search(r"Thermal Status: (\d+)", thermal)[1]),
            "locked": "isKeyguardShowing=true" in window,
            "awake": "mWakefulness=Awake" in power,
            "model": info[0],
            "os": info[1],
            "stayAwake": info[2] not in ("0", "null"),
            "powerSaving": info[3] == "1",
            "refreshMode": info[4],
            "chrome": re.search(r"versionName=(\S+)", package)[1],
            "time": datetime.now(UTC).isoformat(),
        }

    def ready(self):
        end = time.monotonic() + self.COOL_SECONDS
        while True:
            state = self.conditions()
            if state["ac"] != "1":
                raise RuntimeError("Put the phone on its charger")
            if not state["stayAwake"]:
                raise RuntimeError("Turn on Stay awake in the developer options")
            if state["locked"] or not state["awake"]:
                raise RuntimeError("Unlock the phone")
            if state["powerSaving"]:
                raise RuntimeError("Turn off power saving on the phone")
            if state["thermalStatus"] == 0 and state["batteryC"] <= self.COOL_C:
                return state
            if time.monotonic() > end:
                raise RuntimeError(f"The phone stays warm: {state['batteryC']} °C")
            print(f"Cooling down: {state['batteryC']} °C", flush=True)
            time.sleep(30)

    def record(self, server, query, path, screen):
        port = f"tcp:{server}"
        page = f"http://127.0.0.1:{server}/{query}"
        self.adb("reverse", port, port)
        try:
            devtools = self.adb("forward", "tcp:0", "localabstract:chrome_devtools_remote")
            try:
                # Android freezes Chrome in the background. This wakes it.
                self.adb(
                    "shell",
                    f"am start -a android.intent.action.VIEW -d '{page}' com.android.chrome",
                )
                walk(devtools, page, path, "native")
            finally:
                self.adb("forward", "--remove", f"tcp:{devtools}")
        finally:
            self.adb("reverse", "--remove", port)


def open_device(env=os.environ):
    name = env.get("DEVICE") or "local"
    if name == "local":
        return None
    kinds = {kind.name: kind for kind in (Iris, Samsung)}
    if name not in kinds:
        raise ValueError(f"Expected DEVICE=local, {' or '.join(kinds)}")
    return kinds[name](env)
