# 料金シミュレーション実装（`simulation.html`）

W20：Figma デザイン＋リーダー決定の仮ロジック（2026-12-22）で実装。LP 本体（`index.html` / `contact.html`）のヘッダー・フッター・ボタン・色・フォントに揃えている。

> 本番公開前に `<meta name="robots" content="noindex">` を外すこと（LP 本体と同じ）。

---

## 1. 担当ファイル

```text
output/lp_v8/
  simulation.html               … A 版（残置。リンク先からは外す）
  simulation_b.html             … 正式シミュレーション（旧 B 版）
  contact.html                  … お問い合わせ（W20c で結果カード化）
  README_simulation.md          … 本ファイル（README.md は未編集）
  assets/css/sim.css
  assets/js/sim.js              … A/B 共通
  assets/img/sim/
    bg_paper_pc.webp            … 和紙背景 PC
    bg_paper_sp.webp            … 和紙背景 SP
    illust_q1.webp              … 乾杯（Q1）
    illust_q2.webp              … クルーズ船（Q2）
    illust_q3.webp              … 歌手（Q3）
    illust_q4.webp              … フォトブックと花（Q4）
```

W20c 以降の担当：`simulation.html` / `simulation_b.html` / `contact.html` / `sim.css` / `sim.js` / 本ファイル。
`index.html` / `common.css` / `common.js` / `lp.css` / `lp.js` / `api/` は未変更。

---

## 2. 画面の流れと挙動

導入（Q1 のみ表示）→ Q1 大切にしたいこと → Q2 やりたいこと（複数）→ Q3 会場 → Q4 人数 → 結果。

- 進み具合は `Q1〜Q4` / `1/4〜4/4`
- Q1 は「もどる」なし。Q4 の進むボタンは「結果をみる」
- 単一選択は選ぶと「次へ」が有効。Q3 は複数選択
- Q3「一緒に決めていきたい」は他と排他
- 「その他も相談したい（自由入力）」で Frame 101 相当の入力欄を表示
- 設問切替はフェード＋わずかな上昇。`prefers-reduced-motion: reduce` では停止
- 回答はメモリのみ（localStorage なし）。「この内容で相談したい」のときだけ `sessionStorage['comet_sim_result']` に保存して `contact.html` へ
- 「条件を変えてもう一度やる」は回答を捨てて Q1 へ

`sessionStorage` のオブジェクトは表示用日本語キーの平たいオブジェクト。contact.html が `<dl>` で展開する。

| キー | 内容 |
|---|---|
| 大切にしたいこと | 想いの選択肢ラベル（内部 q4） |
| やりたいこと | やりたいことラベル（その他の入力を含む。内部 q3） |
| 会場 | 会場の選択肢ラベル（内部 q2） |
| 人数 | 表示人数（注記がある場合は括弧で付記。内部 q1） |
| 会のかたち | 結果の会タイトル |
| 参考価格 | 約○万〜 |
| 基本料金 | 約○万 |
| オプション | 項目と金額 |
| 会費の目安 | 約○万〜 |
| 実質負担 | 約○万〜 または「会費の範囲で収まる目安」 |
| おすすめ会場 | 結果のおすすめ会場文 |

---

## 3. 仮ロジック（実装どおり）

W20 指令書の表を `assets/js/sim.js` の `compute()` に実装。参考価格は基本料金＋オプション下限。万単位は切り捨て。別途見積は合計に含めない。

検算（`window.__cometSim.selfCheck()` でも確認）：

| シナリオ | 入力 | 参考価格 | 会費 | 実質 |
|---|---|---|---|---|
| A | 20名以下／自宅／プロのヘアアレンジ・メイク／懐かしい話 | 約25万〜 | 約20万〜 | 約5万〜 |
| B | 21～50名／会場は一緒に／楽器＋プロ／好きなこと | 約95万〜 | 約50万〜 | 約45万〜（会場：ステージ・音響設備のある貸切会場） |
| C | 51～100名／ホテル／映像＋撮影＋生花／感謝 | 約210万〜 | 約100万〜 | 約110万〜（生花は別途） |
| D | 人数は一緒に／行きつけ／やりたいことは一緒に／相談しながら | 約50万〜 | 約50万〜 | 会費の範囲で収まる目安（人数注記あり） |

---

## 4. 使った写真（LP 既存素材。新規生成なし）

### 結果ヒーロー（Q4）

| Q4 | 会のタイトル | 写真 |
|---|---|---|
| 大切な人たちと集まり、懐かしい話に花を咲かせたい | 気心の知れた人たちと思い出溢れる場で過ごす会 | `assets/img/offer/card_photo.webp` |
| 自分の好きなことを盛り込み、みんなで楽しみたい | 好きなことを詰め込んで、みんなで笑い合う会 | `assets/img/fv/slider01_pc.webp` |
| 支えてくれた人たちに感謝を伝えたい | 支えてくれた人たちへ「ありがとう」を伝える会 | `assets/img/offer/photo01.webp` |
| これからの人生が、もっと楽しみになる一日にしたい | これからの人生を祝う、門出の会 | `assets/img/fv/slider02_pc.webp` |
| 家族や仲間と、何年先も語り合える思い出を作りたい | 何年先も語り合える、記念の会 | `assets/img/feature/photo1_1.webp` |
| 相談しながら考えたい | あなたらしい会を、一緒に考えましょう | `assets/img/price/photo01.webp` |

### おすすめ会場

| 会場 | 写真 |
|---|---|
| ご自宅や思い出の場所 | `assets/img/feature/photo1_1.webp` |
| 行きつけの飲食店（貸切） | `assets/img/offer/card_photo.webp` |
| ホテルの宴会場 | `assets/img/feature/photo1_3.webp` |
| 船上・水族館・ライブハウスなどの貸切会場 | `assets/img/feature/photo1_4.webp` |
| ステージ・音響設備のある貸切会場 | `assets/img/feature/photo1_2.webp` |
| 貸会議室や公民館などの貸切会場 | `assets/img/price/photo01.webp` |

### 設問の挿絵・背景（`input/figma_export_20261221/sim_assets/` を WebP 化）

| 出力 | 元素材 |
|---|---|
| `illust_q1.webp` | `illust_04_kanpai.png` |
| `illust_q2.webp` | `illust_03_cruise.png` |
| `illust_q3.webp` | `illust_01_singer.png` |
| `illust_q4.webp` | `illust_02_photobook_flower.png` |
| `bg_paper_pc.webp` | `sim_bg_paper_pc.jpg` |
| `bg_paper_sp.webp` | `sim_bg_paper_sp.jpg` |

挿絵は PC のみ（SP の Figma に挿絵なし）。

---

## 5. 自己検証

証跡：`artifact/W20/`（Edge Headless、幅 320 / 375 / 768 / 1280 / 1440）。

- シナリオ A〜D の金額・会場・人数注記：**全件一致**（`verify-report.json`）
- シナリオ B「この内容で相談したい」→ `contact.html` の「シミュレーション結果を確認する」に日本語キーで表示（`contact-B-1440.png` / `contact-B-375.png`）
- 横はみ出し：**0 件**
- 画像リンク切れ：**0 件**
- コンソールエラー：**0 件**
- 結果スクショ：`scenario-A-1440.png` ほか A〜D × 1440/375
- 設問スクショ：`quiz-q1-1440.png` / `quiz-q1-375.png` / `quiz-q2-1440.png` / `quiz-q3-other-*.png`
- 内訳開：DOM 上 height 318px・文言一致。クリップ撮影 `scenario-B-breakdown-clip.png`

`window.__cometSim.selfCheck()` をコンソールで再実行できる。

---

## 7. W20b 改修（2026-12-22）

ユーザー指示による続き。料金計算・選択肢文言・A〜D の検算は変更していない。内部キー（`q1` 人数 / `q2` 会場 / `q3` やりたいこと / `q4` 想い）も維持。`contact.html` と `api/send.php` は未編集（JSON のキー順がメール本文の順になる）。

### 7.1 質問の順番

| 画面 | 内容 | 答え方 | 挿絵 |
|---|---|---|---|
| Q1 | 大切にしたいこと | 1つ | `illust_q4.webp` |
| Q2 | やりたいこと | いくつでも | `illust_q3.webp` |
| Q3 | 会場 | 1つ | `illust_q2.webp` |
| Q4 | 人数 | 1つ | `illust_q1.webp` |

冒頭文（変えた箇所）:

- meta description: 「想いややってみたいこと、会場や人数を選びながら…」
- 導入本文: 「人数や会場、やってみたいことを選びながら」→「想いややってみたいこと、会場や人数を選びながら」

料金表示は結果画面のみ（Q1・Q2 では出さない）。

`comet_sim_result` と contact の `<dl>`・メール本文（`sim_result` をそのまま貼る）の順:

大切にしたいこと → やりたいこと → 会場 → 人数 → 会のかたち → 参考価格 → 基本料金 → オプション → 会費の目安 → 実質負担 → おすすめ会場

結果カードに「回答内容」リストは無い。並びの正は contact 引き継ぎ。

### 7.2 3秒自動進行

- 1つ選ぶ／複数選ぶとも、最後のタップから 3 秒で次へ（選び直すと数え直し）
- 複数が 0 個になると止める
- 「その他」入力欄がフォーカス中・入力中は止める。blur から 3 秒
- 「次へ」はすぐ進む。「もどる」で止める。戻った設問は再タップまで自動では進まない
- Q4 も 3 秒後に結果へ
- 「次へ」ボタンが左からオリーブ濃色で 3 秒かけて満ちる。`prefers-reduced-motion` ではアニメなし（待ち時間は同じ）
- `aria-live="polite"`（`#sim-auto-live`）で「3秒後に次の質問へ進みます」／「3秒後に結果を表示します」

### 7.3 B 版 `simulation_b.html`

`sim.js` 共通。`<body data-sim-variant="b">` で見た目だけ切替。

- 1つ選ぶ: 左に丸（選択で中が塗られる）＋「ひとつ選んでください」
- いくつでも: 左に四角（選択でチェック）＋「いくつでも選べます」＋「Nつ選択中」
- A 版の Figma 見た目は変えていない（順番と自動進行のみ）
- B のヘッダー／ドロワーのシミュレーション CTA は `simulation_b.html` 自身へ（仮）
- タイトルに「（選択タイプB）」を付けてタブで区別（仮）

### 7.4 確認証跡

`artifact/W20b_screens/`（PC 1440 / SP 360、A・B とも Q1〜Q4 と結果）。自動進行の操作ログは同フォルダの `verify-report.json`。

---

## 8. W20c 改修（2026-12-22）

### 8.1 文言

- 人数「一緒に決めていきたい」の注記：`※人数が未確定のため、50名前後を想定して計算しています`（結果画面・contact の「人数」欄・メール）
- 会費の一文：`ご本人の負担を抑えられます`（「ご」を削除）
- 選択肢：`プロのヘアアレンジ・メイク`（内訳・引き継ぎ・メールも同じ。金額は約5万のまま）

selfCheck D は注記の有無のみ判定のため、文言変更後も OK。

### 8.2 B 版を正式ページに

- contact.html / simulation_b.html のシミュレーション CTA は `simulation_b.html`
- B の title から「（選択タイプB）」を削除
- `simulation.html`（A 版）はファイルとして残す。A 内のリンクは自身のまま
- `sim.css` / `sim.js` のキャッシュは `?v=20261224`

### 8.3 自動進行

- `AUTO_MS_SINGLE = 500`（1つ選ぶ）
- `AUTO_MS_MULTI = 3000`（複数。確認中のため 3 秒のまま）
- 1つ選ぶ質問では「次へ」の塗りつぶしを出さない（0.5秒では見えない。選択色が付いてから進む）
- 複数だけ従来どおり 3 秒の塗りつぶし

### 8.4 contact の結果表示

`comet_sim_result` を `{ v:2, answers:{q1,q2,q3,q3Other,q4}, contact:{日本語キー} }` で保存。メール本文はこれまでどおり `contact` の平たい日本語キー。

contact.html は `sim.css` + `sim.js` を読み、アコーディオン内に結果カード（タイトル・ひとこと・写真・価格・会費・実質負担・内訳・会場・プログラム）を描く。相談／再シミュレーションボタンは出さない。

回答（q1〜q4）が無い古い保存：日本語ラベルからキーを復元して描画。復元できないときはタイトル・金額・会場だけ埋める。

### 8.5 フォント・ドロワー

3ページの Google Fonts を Kaisei Tokumin / Zen Kaku Gothic Antique / Roboto に差し替え。金額要素（約○万〜）は要素ごと Roboto（「約」「万〜」も含む）。「会費の範囲で収まる目安」は本文書体のまま。

SP ドロワー先頭に「ホーム」→ `index.html`。

contact 用に `sim.css` を読み込んだ（結果カード流用のため。common.css は未編集）。

証跡：`artifact/W20c_screens/`（`B-Q1` / `B-result` / `B-result-note` / `B-drawer-360` / `contact-result` / `contact-result-breakdown`）

---

## 6. 未解決点・メモ

1. **料金は仮ロジック**。田中さん・井藤さんの確定後に `sim.js` の表を差し替える前提。Figma 結果例の「約115万〜」はオプション上限の置き方が違い、指令書の表（約95万〜）を正とした。
2. **金箔の散らし**は CSS の近似。Figma PNG からの切り出しはしていない。
3. **挿絵の位置**は PC で選択肢の右下に重ねる（Figma どおり）。SP は非表示。
4. **「船上・水族館・ライブハウスなど」の会場写真**はクルーズ（`feature/photo1_4.webp`）を採用。水族館写真（`feature/photo1_5.webp`）は未使用。
5. メールプレースホルダー `exmaple.com` は contact.html 側の Figma 原文（W20b では未編集）。
6. 全ページ `noindex`。本番前に削除。
7. 外部ライブラリなし。Google Fonts のみ（本体と同じ）。
