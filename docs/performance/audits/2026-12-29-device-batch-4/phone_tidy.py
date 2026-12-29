"""Closes tabs a phone series left behind (127.0.0.1 only), then leaves Chrome for the home screen."""
import json, urllib.request
def tidy(device):
    port = device.adb("forward", "tcp:0", "localabstract:chrome_devtools_remote").strip()
    ask = lambda path: urllib.request.urlopen(f"http://127.0.0.1:{port}{path}", timeout=5).read()
    ours = lambda: [t["id"] for t in json.loads(ask("/json")) if t["url"].startswith("http://127.0.0.1:")]
    try:
        for tab in ours(): ask(f"/json/close/{tab}")
        left = len(ours())
    finally: device.adb("forward", "--remove", f"tcp:{port}")
    if "com.android.chrome" in device.adb("shell", "dumpsys window | grep mCurrentFocus"): device.adb("shell", "input keyevent KEYCODE_HOME")
    print("Benchmark tabs left on the phone:", left, flush=True)
