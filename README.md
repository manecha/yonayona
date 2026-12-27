# よなよな遊戯室

通話しながら遊ぶ、友達グループ用のパーティゲーム集です。

遊ぶところ：https://manecha.github.io/yonayona/

## 中身

- `index.html`：公開しているページ。ゲームは全部この1ファイルに入っています（自動で作られるので、直接は直しません）
- `src/`：元のコード
- `tier/index.html`：「このTier、なんの表？」（https://manecha.github.io/yonayona/tier/ ）。このファイルを直接直します

## 直すとき

`src/` のファイルを直して、組み立て直します。

```
cd src
npm install
pip install fonttools brotli
python3 build.py
```

`main` に入れると、数分で公開ページに反映されます。

## 仕組み

部屋を作った人のブラウザがゲームを進めます。参加者とは、公開されている中継サーバー（MQTT）と、つながる場合はブラウザどうしの直接通信（WebRTC）でやりとりします。専用のサーバーはありません。中継を通る内容は暗号化しています。

## 使っているもの

- MQTT.js（MIT）
- TweetNaCl.js（Unlicense）
- Dela Gothic One（SIL Open Font License 1.1）
