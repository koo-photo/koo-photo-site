# koo-photo.com

カメラマンこうへい（@_koo_photo_）のHP。GitHub Pages（main ブランチの /docs）で公開しています。

## 仕組み
- `index.html`：HPの本体。料金は `items`、撮影の種類は `cats`、相談の宛先は `MAIL` にあります。
- `photos.json`：写真の一覧。`c` は live / artist / portrait。`s:1` はホームのスライドに出す写真。`videos` は動画撮影・編集のページに出すYouTube動画（`id`、`cap`、縦動画は `v:1`）。
- `schedule.json`：空き状況。`full`＝予約済み、`part`＝時間帯によって可。書いていない日はご相談可。
- `config.json`：`url` 公開先、`ga4` アクセス解析の測定ID（空なら計測なし）、`gsc` Search Consoleの確認コード。
- `en.js`：英語の案内ページ（/en/）。料金は `index.html` の `items` から入る。メニューや案内の文章を変えたら、ここの英語も直す。
- よくある質問は `index.html` の `id="s-faq"` にあり、ご案内のページに出る。
- `static.js`：上の内容から `docs/` を書き出します。`docs/` は直接編集しません。

## 更新
編集用の原稿はClaudeのアーティファクト（slug `330dc54d-2a1c-449e-8ae5-e2d84a834a7c`、非公開）です。写真と予定はそこの「写真の編集」「予定の編集」で変えられます。
反映するときは、アーティファクトの `index.html`、`photos.json`、`schedule.json`、`img/` をこのリポジトリに写してから、次を実行します。

```
node static.js && git add -A && git commit -m "更新" && git push
```

## 空き状況の自動更新

`sync.js` が Google カレンダー（koo.photo.0116@gmail.com）の予定から `schedule.json` を作ります。

- 予定がある日 → △（part）。長さや内容では分けない
- ×（full）は、予定の編集画面で手で付ける
- 予定の編集画面で手で変えた日は `manual.json` に残り、カレンダーより優先
- `extra.json` は、カレンダーにないが△にする日の一覧（日付だけ）
- `calendar.json` は前回カレンダーから作った印。このリポジトリは公開なので、予定名や予定のJSONは絶対にコミットしない

    node sync.js <予定のJSON（リポジトリの外に置く）> <アーティファクトの schedule.json> && node static.js

## 交通費

`fare.json` は駅ごとの往復交通費の目安（東京・神奈川・埼玉・千葉の約1,460駅）。書式は「駅名,よみ,500円の何倍か」を / でつないだもの。運賃改定のときは作り直す。

駅名データ: [station_database](https://github.com/Seo-4d696b75/station_database) (Seo-4d696b75) [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) を加工。`fare.json` も同じライセンス。
