import unittest
from unittest.mock import patch

import devices

BATTERY = """Current Battery Service state:
  AC powered: {ac}
  USB powered: false
  level: 77
  temperature: {temperature}
12-28 09:40:08.762  Sending ACTION_BATTERY_CHANGED: level:80, temperature:306
"""
OUTPUT = {
    "dumpsys thermalservice": "Thermal Status: 0\n",
    "dumpsys window": "    isKeyguardShowing=false\n",
    "dumpsys power": "  mWakefulness=Awake\n",
    "dumpsys package com.android.chrome": "    versionName=159.0.8154.112\n",
}


class DeviceTests(unittest.TestCase):
    def phone(self, ac="true", temperature=256, **changes):
        outputs = {
            **OUTPUT,
            "dumpsys battery": BATTERY.format(ac=ac, temperature=temperature),
            **{f"dumpsys {name}": text for name, text in changes.items()},
        }

        def call(*command, **_):
            return outputs.get(command[-1], "SM-S928B\n17\n15\n0\n1")

        self.enterContext(patch.object(devices, "call", side_effect=call))
        return devices.Samsung({"ADB_SERIAL": "phone:1"})

    def test_phone_ready(self):
        state = self.phone().ready()
        self.assertEqual((state["ac"], state["battery"], state["batteryC"]), ("1", 77, 25.6))

    def test_phone_refuses(self):
        for changes, message in (
            ({"ac": "false"}, "charger"),
            ({"window": "isKeyguardShowing=true"}, "Unlock"),
            ({"power": "mWakefulness=Dozing"}, "Unlock"),
        ):
            with self.subTest(changes), self.assertRaisesRegex(RuntimeError, message):
                self.phone(**changes).ready()

    def test_phone_cools_down(self):
        phone = self.phone(temperature=400)
        with (
            patch.object(phone, "COOL_SECONDS", -1),
            self.assertRaisesRegex(RuntimeError, "warm"),
        ):
            phone.ready()

    def test_laptop_refuses_administrator(self):
        state = '{"administrator": true, "ac": "Online", "locked": false, "desktop": true}'
        with (
            patch.object(devices, "call", return_value=state),
            self.assertRaisesRegex(RuntimeError, "ordinary user"),
        ):
            devices.Iris({}).ready()

    def test_laptop_stays_awake(self):
        state = '{"administrator": false, "ac": "Online", "locked": false, "desktop": true}'
        laptop = devices.Iris({})
        with patch.object(laptop, "powershell", return_value=state) as powershell:
            laptop.ready()
        self.assertIn("60 * 15", powershell.call_args.args[0])

    def test_names(self):
        self.assertIsNone(devices.open_device({}))
        self.assertIsNone(devices.open_device({"DEVICE": "local"}))
        with self.assertRaisesRegex(ValueError, "samsung"):
            devices.open_device({"DEVICE": "nokia"})


if __name__ == "__main__":
    unittest.main()
