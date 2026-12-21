# 料金シミュレーション実装（`simulation.html`）

W20：Figma デザイン＋リーダー決定の仮ロジック（2026-12-22）で実装。LP 本体（`index.html` / `contact.html`）のヘッダー・フッター・ボタン・色・フォントに揃えている。

> 本番公開前に `<meta name="robots" content="noindex">` を外すこと（LP 本体と同じ）。

---

## 1. 担当ファイル

```text
output/lp_v8/
  simulation.html
  README_simulation.md          … 本ファイル（README.md は未編集）
  assets/css/sim.css
  assets/js/sim.js
  assets/img/sim/
    bg_paper_pc.webp            … 和紙背景 PC
    bg_paper_sp.webp            … 和紙背景 SP
    illust_q1.webp              … 乾杯（Q1）
    illust_q2.webp              … クルーズ船（Q2）
    illust_q3.webp              … 歌手（Q3）
    illust_q4.webp              … フォトブックと花（Q4）
```

`index.html` / `contact.html` / `common.css` / `common.js` / `lp.css` / `lp.js` / `api/` は未変更。

---

## 2. 画面の流れと挙動

導入（Q1 のみ表示）→ Q1 人数 → Q2 会場 → Q3 やりたいこと（複数）→ Q4 大切にしたいこと → 結果。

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
| 人数 | 表示人数（注記がある場合は括弧で付記） |
| 会場 | Q2 の選択肢ラベル |
| やりたいこと | Q3 ラベル（その他の入力を含む） |
| 大切にしたいこと | Q4 の選択肢ラベル |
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
| A | 20名以下／自宅／ヘアメイク／懐かしい話 | 約25万〜 | 約20万〜 | 約5万〜 |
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

## 6. 未解決点・メモ

1. **料金は仮ロジック**。田中さん・井藤さんの確定後に `sim.js` の表を差し替える前提。Figma 結果例の「約115万〜」はオプション上限の置き方が違い、指令書の表（約95万〜）を正とした。
2. **金箔の散らし**は CSS の近似。Figma PNG からの切り出しはしていない。
3. **挿絵の位置**は PC で選択肢の右下に重ねる（Figma どおり）。SP は非表示。
4. **「船上・水族館・ライブハウスなど」の会場写真**はクルーズ（`feature/photo1_4.webp`）を採用。水族館写真（`feature/photo1_5.webp`）は未使用。
5. 共通の未設定（LP 本体と同じ）：フッター SNS の URL なし、メールプレースホルダー `exmaple.com` は contact.html 側の Figma 原文。
6. 全ページ `noindex`。本番前に削除。
7. 外部ライブラリなし。Google Fonts のみ（本体と同じ）。
