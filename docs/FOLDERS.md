# フォルダとファイルの決まり

決まりは 3 つ。

- **ページ（HTML）は `html/` の中**。見た目（CSS）は `html/css/`、動き（JS）は `html/js/`。
- **サイトの写真は `images/sites/ページ名/`**（英語の大文字）に、**WebP** で置く。いくつかのページで使う写真は `COMMON`。
- **年ごとに増えるもの**は「種類 → 年（1月〜12月）」の順でフォルダに分ける。

## 全体

```
github.io/
├─ index.html                 以前の公開のしかた用の転送。いまは使っていない
├─ site.webmanifest           スマホのホーム画面に追加したときの設定
│
├─ html/
│   ├─ sites/                 ページ本体（日本語）：index.html（トップ）, about.html, events.html …
│   │   └─ en/                英語版のページ（ファイル名は日本語版と同じ）
│   ├─ posts/                 ★年ごと：記事（スプレッドシートの articles から自動で作る）
│   ├─ archive/               ★年ごと：大会・イベントのページの保存版（作ったときにできる）
│   ├─ css/                   style.css（トップ）, nav.css, sub.css（サブページ）, theme.css（色・書体）
│   └─ js/                    script.js（トップ）, sub.js（サブページと記事）
│
├─ images/
│   ├─ sites/                 サイトの写真（人が入れる）。下を参照
│   └─ posts/                 ★年ごと：記事の写真（自動で作る）
│
├─ scripts/                   自動で動くプログラム（build_site.js が公開用の形に組み立てる）
├─ docs/                      手順書（このファイルもここ）
└─ .github/workflows/         GitHub のボタン・自動処理
```

見る人の URL には、フォルダ名（html/sites など）と「.html」は出ない。公開するときに自動で並べ替えている（`docs/PUBLISH.md`）。

| 見る人の URL（`…/github.io/` のあと） | GitHub の中のファイル |
|---|---|
| （なし）＝トップ | `html/sites/index.html` |
| `about` `kids` `events` など | `html/sites/about.html` `kids.html` `events.html` … |
| `en/` ・ `en/kids` など | `html/sites/en/index.html` ・ `en/kids.html` … |
| `posts/2026/2026-08-07_1_…` | `html/posts/2026/2026-08-07_1_….html` |
| `archive/2027/hukilau` | `html/archive/2027/hukilau.html` |
| `images/…` | `images/…`（そのまま） |

- 直したいページは、URL の最後の名前に `.html` を付けたファイルを `html/sites/` で探せばよい。
- 前の URL（`…/html/sites/kids.html` など）で開いても、新しい URL に自動で移る。

## サイトの写真：`images/sites/`

| フォルダ | 使うページ |
|---|---|
| `COMMON/` | いくつかのページで使う写真（ヘッダーのロゴ、トップと各ページの大きな写真など） |
| `COMMON/icons/` | アイコン（ブラウザのタブ・ホーム画面）。PNG / ICO のまま |
| `COMMON/ogp.png` | SNS で共有したときに出る画像。PNG のまま |
| `TOP/` | トップページ（`html/sites/index.html`）。一番上の動画は `hero.mp4`（PC。1920×1080・60fps の元の画質のまま、音を外しただけ。約29MB）・`hero_sp.mp4`（縦向きのスマホ用。DaVinci Resolve で 4:5（1080×1350）に書き出した版を、音を外して約3,000kb/秒に軽くしたもの。約9MB。スマホでは画面いっぱいに表示し、はみ出した左右は切れる）・`hero_poster.webp`／`hero_poster_sp.webp`（読み込み中や、回線が遅い・データセーバーの人に出す最初の 1 枚。PC 用／スマホ用）。動画を替えるときは同じ名前で置き換える（PC 用は 16:9、スマホ用は 4:5、どちらも音なし。PC 用は 100MB 未満なら置ける。スマホ用は 10MB 前後が目安） |
| `ABOUT/` `FOR_BEGINNERS/` `MEMBERSHIP/` `SAFETY/` `KIDS/` `EVENTS/` `CONTACT/` `FAQ/` `NEWS/` | それぞれのページ（使う写真があるときだけフォルダがある） |
| `OSHIMA/` `HUKILAU/` `HOAIKANE/` | 大会のページ。中の `gallery/` に写真を入れると「ギャラリー」に並ぶ（ファイル名の順。01_ 02_ … で決める） |
| `MEMBERSHIP/gallery/regular/` `comp/` `kids/` | 会員案内・会費の「ギャラリー」で、全画面で縦に流れる写真と動画（クラスごと。ファイル名の順。JPG・PNG は公開時に自動で WebP になる。動画は MP4（H.264）で、音なし・自動再生。音声と位置情報を消し、720p・1本10MB くらいまでにしてから入れる） |
| `OSHIMA/gallery/2024/` `2025/` … | 大島クロッシングの年ごとのギャラリー。年のフォルダを作ると、年ごとに「年・表紙（ファイル名がいちばん先の写真＝01）・ギャラリー」が罫線で区切られて並び、押すと全画面で全部の写真が見られる。新しい年が先。HUKILAU・HOAIKANE でも同じように使える |

- 写真は **WebP** で置く。ギャラリーだけは JPG・PNG を入れても、「サイトに反映する」で自動で WebP（横 1600px まで）に変わる。
- ほかのフォルダに JPG・PNG を足すときは、WebP に変えてから入れる（Google の Squoosh など）。横幅の目安：PC の大きな写真 1920px、スマホ 1080px、そのほか 1600px。
- ファイル名は英数字と `_` だけにする（例：`oshima_crossing.webp`）。
- 使わなくなった写真は消す（HTML の中でファイル名を検索して、出てこなければ使っていない）。

## ★ 年ごとのフォルダ

### 記事：`html/posts/年/`

```
html/posts/2026/2026-08-07_1_8月の練習会レポート.html
                 ^日付      ^記事id ^タイトル
```

- 年は記事の「日付」の年。日付やタイトルを変えると、ファイル名も自動で変わる（記事id で同じ記事と見分ける）。
- 手で作ったり消したりしない。スプレッドシートの「載せる」で出し入れする。

### 記事の写真：`images/posts/年/記事と同じ名前/`

```
images/posts/2026/2026-08-07_1_8月の練習会レポート/01.webp
                                                   02.webp
```

- Google Doc に貼った写真を、自動で縮めてここに置く。番号は Doc の中の順番。
- 記事を消すと、写真のフォルダも一緒に消える。

### 大会・イベントの保存版：`html/archive/年/`

```
html/archive/2027/hukilau.html
html/archive/2027/en/hukilau.html
```

- 作り方は `docs/RACE_ARCHIVE.md`。

## 自動で作られるもの（手で直さない）

| 場所 | 作るもの | 元になるもの |
|---|---|---|
| `html/posts/`、`images/posts/` | 記事と写真 | articles シート＋Google Doc |
| `html/sites/` の記事カード（トップの NEWS、news.html など） | カードの一覧 | articles シート |
| 各ページの `data-cms` の付いた文章 | ページの文章 | 基本情報・FAQ・content シート |
| 大会ページのギャラリー | 写真の一覧 | `images/sites/大会名/gallery/` |
| 会員案内のクラスごとの写真・動画 | 「ギャラリー」で開く | `images/sites/MEMBERSHIP/gallery/regular・comp・kids/` |
| `html/archive/` の保存版の固定と、一覧 | 保存版 | 「大会・イベントのページを保存」ボタン |
