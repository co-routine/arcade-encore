"""同梱の素材から、ネット接続なしでも動く検証用 HTML を生成する。"""
from base64 import b64encode
from html import escape
import json
from pathlib import Path
from shutil import copyfile

BASE = Path(__file__).resolve().parent
OUT = BASE / "dist"
GAMES = {
    "queen": ("Honey Heist", "同色を2個以上つなげて短押し。長押しで回収。右下の花と同じ色なら怒りがたまりにくい。", "割る / 回収"),
    "kiln": ("Kiln Roulette", "矢印が輪に重なったら左・上・右。緑の枠で売ると1.6倍。割れる前に売り切ろう。", "売る"),
    "anvil": ("Magma Anvil", "左右で金の印を狙い、上で火力を増す。指定回数ちょうどで下を押して冷却しよう。", "叩く"),
}


def encode(file):
    return b64encode(file.read_bytes()).decode("ascii")


def build(name, title, tip, action):
    assets = BASE / "assets"
    sound = {k: encode(assets / (k + ".wav")) for k in ["pop", "hit", "ring", "cool", "cash", "fail"]}
    sound["music"] = encode(assets / (name + "-bgm.wav"))
    template = (BASE / "src/player.html").read_text(encoding="utf-8")
    player = (template.replace("{{tip}}", escape(tip))
              .replace("{{action}}", escape(action))
              .replace("{{directions}}", "hidden" if name == "kiln" else "")
              .replace("ASSETS", json.dumps(sound))
              .replace("SPRITES", encode(assets / (name + ".png")))
              .replace("JSBASE", encode(BASE / "src" / (name + ".js"))))
    page = f"""<!doctype html>
<html lang="ja"><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; frame-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; worker-src blob:; connect-src 'none'; base-uri 'none'; form-action 'none'">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title} | Arcade Encore 検証用の試作集</title>
<meta name="description" content="{tip}">
<meta property="og:image" content="https://biwakonbu.github.io/boxel-games/arcade-encore/docs/{name}.png">
<style>
*{{box-sizing:border-box}}body{{margin:0;background:#101022;color:#ffedcd;font:600 14px system-ui,sans-serif}}
header{{height:48px;display:flex;align-items:center;justify-content:space-between;margin:auto;max-width:1120px;padding:0 16px}}
a{{color:#ffe28b;text-decoration:none}}a:hover{{text-decoration:underline}}small{{color:#cabce4}}
iframe{{display:block;border:0;width:100%;height:calc(100vh - 48px);height:calc(100dvh - 48px)}}
@media(max-width:580px){{header{{font-size:12px;padding:0 10px}}small{{font-size:10px}}}}
@media(max-height:460px){{header{{height:30px}}iframe{{height:calc(100dvh - 30px)}}}}
</style>
<header><a href="index.html">‹ Arcade Encore</a><span>{title}</span><small>検証用の試作集</small></header>
<iframe onload="this.focus()" title="{title}" sandbox="allow-scripts" srcdoc="{escape(player)}"></iframe></html>"""
    (OUT / (name + ".html")).write_text(page, encoding="utf-8")


def main():
    OUT.mkdir(exist_ok=True)
    (OUT / ".nojekyll").touch()
    for name, params in GAMES.items():
        build(name, *params)
        print(name + ".html")
    for file in ["index.html", "LICENSE", "LICENSES/CC-BY-4.0.txt", "docs/share.png",
                 "docs/queen.png", "docs/kiln.png", "docs/anvil.png"]:
        target = OUT / file
        target.parent.mkdir(exist_ok=True, parents=True)
        copyfile(BASE / file, target)


if __name__ == "__main__":
    main()
