# COMET「生前式」LP 本体実装（`output/lp_v8/`）

Figma デザイン（`input/figma_export_20261221/`）および実装仕様（`output/14_デザイン実装仕様.md`）に基づき、LP 本体（`index.html`）とお問い合わせページ（`contact.html`）を静的 HTML / CSS / JS で実装した成果物です。ビルド不要・外部 CDN 非依存（Google Fonts を除く）で、そのまま本番サーバーへアップロードして動作します。

> **本番公開前の必須作業**
> 全ページにテストページ用の `<meta name="robots" content="noindex">` を挿入しています。**本番公開時は `index.html` / `contact.html`（および後続で追加される `simulation.html`）からこのタグを削除してください。**

---

## 1. ディレクトリ構成

```text
output/lp_v8/
  index.html                  … 採用版LP本体。PC＋スマホ短縮（2026-12-26 一本化。以後はこのファイルを直接直す）（全10セクション：Header / FV / Problem / Offer / Feature 01-03 / Price / Message / Flow 01-06 / FAQ / CTA / Footer）
  index_full.html / index_short2.html … 参考用の旧版（本番には入れない）
  index_short.html            … index.html への転送のみ（共有済みURL用。本番には入れない）
  contact.html                … お問い合わせ・ご相談ページ（バリデーション・プライバシーポリシーモーダル・送信完了切替・シミュレーション結果枠）
  assets/
    css/
      common.css              … デザイントークン・リセット・ヘッダー・追従ヘッダー・SPドロワー・フッター・ボタン・フォーム・モーダル・出現モーション（simulation.html でも共用）
      lp.css                  … index.html 専用スタイル（PC 1440px / SP 360px 基準、320px まで崩れなし）
    js/
      common.js               … PC/SP 追従ヘッダー制御・SPドロワー開閉・IntersectionObserver 出現モーション（prefers-reduced-motion 対応）
      lp.js                   … FV 3枚クロスフェード＋ズーム・Feature PCサムネ切替／SPカルーセル・FAQアコーディオン
    img/                      … 最適化済み画像アセット（全107ファイル、合計 2.69 MB）
      common/  fv/  problem/  offer/  feature/  price/  message/  flow/  faq/  cta/
  README.md                   … 本ファイル
```

> **担当外（未作成・他ワーカー担当）**：`simulation.html`、`assets/css/sim.css`、`assets/js/sim.js`、`api/send.php`

---

## 2. 使用フォント（Google Fonts）

Figma デザインの明朝体見出し・端正なゴシック体本文に合わせて以下を読み込んでいます。

- **見出し（明朝）**：`Shippori Mincho`（weight: 500, 600, 700, 800）
- **本文・UI（ゴシック）**：`Noto Sans JP`（weight: 400, 500, 600, 700, 900）

---

## 3. 後続ワーカー（シミュレーション／PHP）との連携仕様

### 3.1 お問い合わせフォーム（`contact.html`）
- `<form id="contact-form" data-endpoint="api/send.php" novalidate>` を設定済みです。
- 現在はクライアント側バリデーション（必須：お名前・メールアドレス形式・プライバシーポリシー同意）通過後に、**外部送信を行わず**画面内の送信完了表示（`#contact-complete-view`）へ切り替えます。PHP 送信処理を組み込む際は `data-endpoint` を参照してください。
- プライバシーポリシーモーダルの本文は、COMET 公式サイト（`https://comet-event.co.jp/privacy/`）の文章をそのまま収録しています。

### 3.2 シミュレーション結果の受け渡し（`sessionStorage`）
- **キー名**：`comet_sim_result`
- `contact.html` 読み込み時に `sessionStorage.getItem('comet_sim_result')` に値が存在する場合のみ、「シミュレーション結果を確認する」開閉ブロック（`#sim-summary`）を表示します（空・未設定時は `hidden` のまま非表示）。
- JSON オブジェクト文字列を保存すると `<dl>` 形式で項目ごとに展開表示され、プレーンテキストの場合はそのまま表示されます。

### 3.3 リンク先一覧
| 箇所 | リンク先 |
|---|---|
| 「費用の目安をシミュレーションする」ボタン | `simulation.html` |
| 「まずはプロに相談する」ボタン | `contact.html` |
| PC 右下追従丸バッジ「理想のプランをシミュレーション Start →」 | `simulation.html` |
| Flow 01 本文内「シミュレーション」テキストリンク | `simulation.html` |
| フッター「プライバシーポリシー」 | `https://comet-event.co.jp/privacy/`（新規タブ） |
| フッター「会社概要」 | `https://comet-event.co.jp/about/`（新規タブ） |
| 送信完了画面「TOPへ戻る」 | `index.html` |

---

## 4. 使用素材と最適化の対応表

元素材（`input/design_assets_20261218/`）は一切変更せず、出力先（`output/lp_v8/assets/img/`）に以下のとおり最適化して格納しています。

- **ラスタ画像（PNG/JPG/JPEG/WebP）**：表示サイズの約 2 倍を目安にリサイズし、WebP（quality 80〜90）へ変換。FV 1枚目を除き `loading="lazy"` を付与。
- **巨大 SVG（100KB 超の金箔・青海波・松・梅あしらい 14 点）**：2 倍解像度の透過 WebP へラスタライズ変換（例：`03_price_deco_gold_top.svg` 2.13MB → `price/deco_gold_top_pc.webp` 34.8KB）。
- **軽量 SVG（波形・吹き出し・番号バッジ・アイコン等 35 点）**：そのままベクター SVG としてコピー。
- **合計ファイルサイズ**：**2.69 MB（2,818,352 bytes / 全 107 ファイル）**（目安 5MB 以下をクリア）

| セクション | 出力先（`assets/img/...`） | 元素材（`input/design_assets_20261218/`） |
|---|---|---|
| 共通 | `common/logo.webp`, `common/bird.svg` | `PC/logo_02.png`, `SP/00_cta_bottom.svg` |
| 01 FV | `fv/slider01_pc.webp`〜`03_pc.webp`, `fv/slider01_sp.webp`〜`03_sp.webp`, `fv/wave_top_pc.webp`/`sp.webp`, `fv/deco_gold_pc.webp`/`sp.webp`, `fv/bottom_bg_pc.webp`/`sp.webp`, `fv/bottom_wave_pc.webp`/`sp.webp`, `fv/bottom_deco_gold_sp.webp` | `PC/01_fv/*`, `SP/01_fv/*`（※ `04_fv_overlay_pc.png` は CSS グラデーションで軽量再現、`05_fv_vertical_text_*` と `10_fv_badges_*` は HTML/CSS テキスト＋装飾で実装） |
| 02 Problem | `problem/bg_pc.webp`/`sp.webp`, `problem/bubble01.svg`〜`03.svg`, `problem/arrow.svg`, `problem/photo01.webp`〜`05.webp` | `PC/02_problem/*`, `SP/02_problem/01_problem_bg_sp.png` |
| 03 Offer | `offer/wave_top_pc.svg`/`sp.svg`, `offer/bg_pc.webp`/`sp.webp`, `offer/card_photo.webp`, `offer/photo01.webp`〜`03.webp`, `offer/deco_gold.webp`, `offer/deco01_sp.webp`, `offer/deco_wave_pc.svg`/`sp.svg`, `offer/wavephoto.webp`, `offer/bg_bottom_pc.webp`/`sp.webp`, `offer/bottom_pc.svg`/`sp.svg` | `PC/03_offer/*`, `SP/03_offer/*` |
| 04 Feature | `feature/no01.svg`〜`03.svg`, `feature/deco01.webp`, `feature/deco02.webp`, `feature/photo1_1.webp`〜`1_5.webp`, `feature/photo2_1.webp`〜`2_5.webp`, `feature/icon01.webp`〜`05.webp`, `feature/photo3_1.webp`〜`3_3.webp`, `feature/bottom_pc.svg`/`sp.svg` | `PC/04_feature/*`, `SP/04_feature/00_feature_bottom_sp.svg`（※ `photo1_5`＝水族館を PC 大写真、`photo1_3`＝ホテル宴会場を SP 1枚目に配置し Figma 見た目と一致） |
| 05 Price | `price/photo01.webp`, `price/photo02.webp`, `price/check.svg`, `price/deco_flo.svg`, `price/deco_ogi.svg`, `price/deco_gold_top_pc.webp`/`bottom_pc.webp`, `price/deco_gold01_sp.webp`/`02_sp.webp` | `PC/05_price/*`, `SP/05_price/*` |
| 06 Message | `message/wave_pc.svg`/`sp.svg`, `message/bg_pc.webp`/`sp.webp`, `message/photo.webp`, `message/bottom_pc.svg`/`sp.svg` | `PC/06_message/*`, `SP/06_message/*` |
| 07 Flow | `flow/photo01.webp`〜`06.webp`, `flow/deco_top_pc.svg`, `flow/deco_bottom_pc.svg`, `flow/deco_1_3_sp.svg`, `flow/deco_2_sp.svg`, `flow/bottom_pc.svg`/`sp.svg`, `flow/deco_gold.webp` | `PC/07_flow/*`, `SP/07_flow/*` |
| 08 FAQ | `faq/btn_on.svg`, `faq/btn_off.svg` | `PC/08_faq/*` |
| 09 CTA | `cta/top_pc.svg`/`sp.svg`, `cta/bg_pc.webp`/`sp.webp`, `cta/bottom_pc.svg`/`sp.svg` | `PC/09_cta/*`, `SP/09_cta/*` |

---

## 5. 未解決点・要確認事項（誤字・差異リスト含む）

指示に従い、Figma 文言・公式サイト原文は改変せずそのまま実装し、以下に列挙します。

1. **フッター SNS アイコンのリンク先未設定**
   - Figma デザインには 5 種（Facebook / Instagram / X / LinkedIn / YouTube）のアイコンが配置されていますが、公式サイト（`https://comet-event.co.jp/`）のフッターに存在したのは LINE（`https://line.me/R/ti/p/@741blezt?ts=09021043&oat_content=url`）、TikTok（`https://www.tiktok.com/@comet___official?_t=8pNDRplSXlw&_r=1`）、および note ヘルプ記事へのリンクのみでした。
   - 該当 5 SNS の公式 URL が見つからないため、アイコンのみ配置してリンクは付けていません（`<span>` 要素）。確定 URL または表示する SNS の差し替え方針をご指示ください。
2. **お問い合わせフォーム メールアドレス例示の誤字（Figma 原文どおり保持）**
   - `contact.html` メールアドレス入力欄のプレースホルダー：`例：yamada@exmaple.com`（`example` → `exmaple`）。Figma のまま出力しています。
3. **PC 版と SP 版の Figma 文言差異（PC 版 `_texts_Home_PC.txt` を正として統一）**
   - **FV 説明文**：PC 版は「生前式」、SP 版 Figma には旧名称「晴れの一席」が残存 → PC 版の「生前式」を採用。
   - **Offer カード内**：PC 版「これまでの人生を祝うだけでなく、」／SP 版「これまでの人生を祝いながら、」→ PC 版を採用。
   - **Feature 03 本文**：PC 版「晴れの一席を存分にお楽しみください！」／SP 版「ご自身の生前式を存分にお楽しみください！」→ SP 版が正（2026-12-25 ユーザー確認）。
   - **Flow 05 注記**：SP 版 Figma にのみ「※お打ち合わせの頻度は準備期間によります」が存在するため、`sp-only` として SP 表示にのみ出力しています。
4. **プライバシーポリシー本文内の代表名表記**
   - `https://comet-event.co.jp/privacy/` からそのまま転載した末尾表記は「代表名 : 塩崎　栞」となっており、LP 本文（Message セクション）の「井藤栞」と姓が異なります。公式サイト本文のとおりそのまま掲載しています。
5. **フッターのコピーライト年号**
   - Figma のとおり `© 2025 株式会社COMET. All rights reserved.` としています（公式サイトフッターは 2026 表記）。
6. **送信完了画面の文言**
   - Figma のとおり「メール内のリンクからご都合のいい日時をお選びください。」としています（Jicoo 導入有無の確定後に差し替え予定）。
7. **本番公開前の `noindex` 解除**
   - 全 HTML に `<meta name="robots" content="noindex">` が入っているため、本番公開前に削除が必要です。

---

## 6. 自己検証の結果

検証証跡は `artifact/W19/` に保存しています。

- **文言照合（`artifact/W19/text-check.txt`）**：`input/figma_export_20261221/_texts_Home_PC.txt` の全 160 項目中 **160 / 160 一致（欠落 0 件）**。
- **レスポンシブ横スクロール・画像読み込み・コンソールエラー検証（Edge Headless / `artifact/W19/verify-report.json`）**：
  - 対象ページ：`index.html`、`contact.html`
  - 対象幅：**320px / 375px / 768px / 1280px / 1440px**
  - 横はみ出し（`scrollWidth > clientWidth`）：**全幅・全ページ 0 件**
  - 画像リンク切れ：**0 件**
  - コンソールエラー：**0 件**
- **インタラクション検証**：
  - `index.html`：FAQ 1問目のみ初期展開・2問目クリック開閉 OK、SP ドロワーメニュー開閉 OK。
  - `contact.html`：プライバシーポリシーモーダル開閉 OK、未入力バリデーションエラー表示 OK、入力後送信で完了画面へ切替 OK、`data-endpoint="api/send.php"` 設定確認 OK。
- **目視比較スクリーンショット（`artifact/W19/`）**：
  - `index_1440.png`、`index_375.png`、`contact_1440.png`、`contact_375.png`、`contact_complete_1440.png`
  - Figma PNG との並列比較画像：`artifact/W19/compare/pc_band_01.png`〜`06.png`、`sp_band_01.png`〜`08.png`
  - 目視比較により検出した FV 縦書き帯の改行・青海波位置・Offer グラデーション境界・Feature 01 写真対応・代表写真トリミング・favicon 404 をすべて修正し、再撮影して一致を確認済み。
- **W19b 追記（2026-12-23）**：`assets/css/lp.css` の PC 右下追従ボタン内千鳥（`.pc-floating-sim.is-visible .pc-floating-sim__bird`）に、デザイナー指定の浮遊モーション（`cta-chidori-breeze`：2.4秒往復＋8秒静止の10.4秒周期、`prefers-reduced-motion: reduce` で停止）を追加し、1440px で動作・静止・ホバー・クリック・reduced-motion・コンソールエラー0を確認済み（証跡：`artifact/W19b_screens/`）。
- **W19c 追記（2026-12-24）**：デザイナー修正指示および要望を反映（証跡：`artifact/W19c_screens/`）。
  - SP 追従バーの千鳥（`.sp-sticky-cta__bird`）に `cta-chidori-breeze` モーションを追加（バー本体固定・`prefers-reduced-motion: reduce` で停止）
  - SP ドロワー先頭に「ホーム（`#top`）」を追加、`index.html` のシミュレーション遷移先 9 箇所をすべて `simulation_b.html` へ変更、CSS/JS のクエリを `?v=20261224` へ更新
  - Google Fonts を Figma 指定（見出し：`Kaisei Tokumin`、本文：`Zen Kaku Gothic Antique`、料金数字：`Roboto`）へ変更（`common.css` に `--font-num` 追加）
  - デザイナー PDF 4 点を修正：SP FV の写真高拡大＋深い金波と透明部処理、Offer 下部帯の高さ・角丸（`offer/bottom_pc.svg`/`sp.svg`）、Price 見出し色（`#FCF7E3`）・数字書体、Price→Message 境界の波（`message/wave_pc.svg`/`sp.svg` を `.message` 先頭へ移動）
  - PC FV 登場モーションを追加（白画面→0.35s縦帯→1.05s見出し→1.45s写真→2.10s和柄/金箔→2.50s説明文→2.65s3連バッジ→3.05s下部帯/CTA→4.20sスライドショー開始、`prefers-reduced-motion: reduce` で即時全表示）
  - SP 版（767px 以下）の Feature（01〜03）および Flow（01〜06）に `position: sticky` の重なり演出を追加（320/360/768/1280/1440px で横スクロール・リンク切れ・コンソールエラーすべて 0 件を確認）
