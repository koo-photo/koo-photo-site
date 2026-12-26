# koo-photo.com

カメラマンこうへい（@_koo_photo_）のHP。GitHub Pages（main ブランチの /docs）で公開しています。

## 仕組み
- `index.html`：HPの本体。料金は `items`、撮影の種類は `cats`、相談の宛先は `MAIL` にあります。
- `photos.json`：写真の一覧。`c` は music か portrait。
- `schedule.json`：空き状況。`full`＝予約済み、`part`＝時間帯によって可。書いていない日はご相談可。
- `config.json`：`url` 公開先、`ga4` アクセス解析の測定ID（空なら計測なし）、`gsc` Search Consoleの確認コード。
- `static.js`：上の内容から `docs/` を書き出します。`docs/` は直接編集しません。

## 更新
編集用の原稿はClaudeのアーティファクト（slug `330dc54d-2a1c-449e-8ae5-e2d84a834a7c`、非公開）です。写真と予定はそこの「写真の編集」「予定の編集」で変えられます。
反映するときは、アーティファクトの `index.html`、`photos.json`、`schedule.json`、`img/` をこのリポジトリに写してから、次を実行します。

```
node static.js && git add -A && git commit -m "更新" && git push
```
