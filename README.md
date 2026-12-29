# Arcade Encore | 検証用の試作集

[3本をブラウザで遊ぶ](https://biwakonbu.github.io/boxel-games/arcade-encore/)

![蜂、窯、金床のゲーム画面](docs/share.png)

矢印とスペースキーだけで「もう一度押すか、ここで止めるか」をどう遊びにできるかを試した3本です。入力と判断を比べるための検証用の試作集です。

| 作品 | 操作と注目点 | 目標 |
| --- | --- | --- |
| [Honey Heist / 蜂](https://biwakonbu.github.io/boxel-games/arcade-encore/queen.html) | 矢印で移動。同色が2個以上つながったら Space を短く押し、長押しで回収。右下の見本と同色なら怒りの増加が9ポイント減る。怒りが100%になると手持ちを失う | 60秒で蜜560個 |
| [Kiln Roulette / 窯](https://biwakonbu.github.io/boxel-games/arcade-encore/kiln.html) | 矢印が輪に重なった瞬間に左・上・右。Space で売る。緑の枠なら1.6倍。売るたびに枠の位置が変わる | 54秒で4,800 |
| [Magma Anvil / 金床](https://biwakonbu.github.io/boxel-games/arcade-encore/anvil.html) | 左右で狙い、上で火力を上げ、Space で叩く。金色の印に指定回数当てたら下で冷却。過不足は半額になる | 54秒で注文5件と2,500 |

**始め方**　Space で開始・再挑戦。ほかのタブに移ると一時停止し、Space で再開します。M で音を切り替えます。最初は無音です。スマートフォンでは画面のボタンを使えます。ゲーム内の表示は英語、画面の下に日本語のヒントがあります。

## 手元でビルドする

Python 3.9 以上の標準ライブラリだけで生成できます。リポジトリのルートで実行します。

```sh
python3 -B build.py
python3 -B -m unittest test_build
python3 -B -m http.server 8000 --bind 127.0.0.1 --directory dist
```

ブラウザで [一覧](http://127.0.0.1:8000/) を開きます。Web Worker と OffscreenCanvas に対応するブラウザで遊べます。各ゲームの HTML にコード、画像、音源をまとめてあり、プレイ中にそれらを追加取得しません。配布するときはライセンス文も添えてください。

## 読みどころ

[プレイヤー](src/player.html) はキー入力・タッチ入力と音の再生を担当します。ゲームは別の Worker で動き、1フレーム分の時間と入力を受け取って絵と効果音の合図を返します。比較するときは、蜂の [短押し・長押し](src/queen.js)、窯の [売り時](src/kiln.js)、金床の [打数と注文](src/anvil.js) に注目してみてください。ゲームの結果は乱数や操作で変わります。

## ライセンス

© 2026 Arcade Encore contributors

| 対象 | ライセンス |
| --- | --- |
| コード、画面の構成、説明文 | [MIT](LICENSE) |
| 画像、スプライト、BGM、効果音 | [CC BY 4.0](LICENSES/CC-BY-4.0.txt) |

コードには著作権表示と許諾文を添えてください。素材のクレジット例を示します。改変時は変更点も記載してください。

> [Arcade Encore](https://github.com/co-routine/arcade-encore) © 2026 Arcade Encore contributors · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
