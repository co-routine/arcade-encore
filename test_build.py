"""3本ともオフライン用の画像・音声・コードと検証用の表示が揃うことを確認する。"""
import base64
from html import unescape
import json
from pathlib import Path
import re
import tempfile
import unittest
from unittest.mock import patch

import build


class BuildTest(unittest.TestCase):
    def test_games(self):
        with tempfile.TemporaryDirectory() as directory:
            out = Path(directory)
            with patch.object(build, "OUT", out):
                build.main()
            index = (out / "index.html").read_text(encoding="utf-8")
            self.assertIn("検証用の試作集", index)
            for name, (title, tip, action) in build.GAMES.items():
                with self.subTest(name=name):
                    self.assertIn(f'href="{name}.html"', index)
                    page = (out / (name + ".html")).read_text(encoding="utf-8")
                    self.assertIn(title, page)
                    self.assertIn("検証用の試作集", page)
                    self.assertIn('sandbox="allow-scripts"', page)
                    self.assertIn("connect-src 'none'", page)
                    player = unescape(re.search(r'srcdoc="([^"]+)"', page)[1])
                    self.assertIn(tip, player)
                    self.assertIn(action, player)
                    self.assertIn("muted=true", player)
                    self.assertNotIn("{{", player)
                    sheet = re.search(r"unpack\('([^']+)'\)", player)[1]
                    code = re.search(r'unpack\("([^"]+)"\)', player)[1]
                    self.assertEqual(base64.b64decode(sheet), (build.BASE / "assets" / (name + ".png")).read_bytes())
                    self.assertEqual(base64.b64decode(code), (build.BASE / "src" / (name + ".js")).read_bytes())
                    sounds = json.loads(re.search(r"const assets=(\{.*?\}),canvas=", player)[1])
                    self.assertEqual(set(sounds), {"music", "cash", "cool", "fail", "hit", "pop", "ring"})
                    for key, data in sounds.items():
                        raw = base64.b64decode(data, validate=True)
                        sound = name + "-bgm" if key == "music" else key
                        self.assertEqual(raw[:4], b"RIFF")
                        self.assertEqual(raw, (build.BASE / "assets" / (sound + ".wav")).read_bytes())
            self.assertTrue((out / "LICENSE").is_file())
            self.assertTrue((out / "LICENSES/CC-BY-4.0.txt").is_file())
