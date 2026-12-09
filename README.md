# Bond Ringage Official Website (BRG)

日本語・レスポンシブ対応のクラン公式Webサイトです。**サンプルメンバー、ニュース、イベントはすべて架空の確認用データ**です。公開前に差し替えてください。

## 1. 実装済み / 未設定

| 項目 | 状態 |
|---|---|
| トップ、メンバー一覧・詳細、お知らせ一覧・詳細、問い合わせ、ポリシー、404 | 実装済み |
| お知らせのカテゴリー検索、固定表示、日付降順、5件ずつのページング | 実装済み |
| カレンダー、月移動、今日、日付詳細、一覧切替、予定・終了区別 | 実装済み |
| メンバー検索、所属部門・ゲーム絞り込み、複数部門 | 実装済み |
| ライト/ダークモード、モバイルメニュー、キーボード操作 | 実装済み |
| 問い合わせ確認画面・入力チェック、サーバー側検証、Cloudflare Turnstile | コード実装済み、**外部設定が必要** |
| 問い合わせメール配信 | **初期状態では無効**。Resendのキー等設定後に有効化 |
| Google Calendar、Discord、配信状態自動取得、管理画面 | **未実装（将来拡張用）** |

## 2. フォルダ構成

```text
brg-website/
├── index.html, members.html, member-detail.html
├── news.html, news-detail.html, contact.html
├── privacy.html, 404.html
├── css/
│   ├── style.css
│   └── responsive.css
├── js/
│   ├── main.js
│   ├── news.js
│   ├── calendar.js
│   ├── members.js
│   └── contact.js
├── data/
│   ├── config.json
│   ├── news.json
│   ├── schedule.json
│   ├── departments.json
│   └── members.json
├── assets/images/ (ロゴ、仮アバター、背景、OGP、favicon)
├── functions/api/contact.js (Cloudflare Pages Functions)
├── _headers
└── README.md
```

## 3. ローカルで確認する

データは `fetch()` で読み込むため、HTMLをダブルクリックして `file://` で開かず、HTTPサーバーで開いてください。

1. ZIPを展開し、`brg-website` フォルダーを開きます。
2. Pythonがあればターミナルで `python -m http.server 8000` （Windowsでは `py -m http.server 8000` でも可）。
3. ブラウザーで `http://localhost:8000/` を開きます。
4. ローカルの簡易サーバーは静的ページ確認専用です。`functions/api/contact.js` は動作しません。

別の方法: VS CodeのLive Server拡張でサイトのフォルダーを開けます。

## 4. クラン情報や画像の更新

HTMLを触らずに `data/` のJSONを書き換えてください。JSONは **UTF-8** で保存し、各項目を `"` で囲みます。末尾の余分なカンマは入れません。

- `config.json` : クラン名、キャッチコピー、説明、ロゴパス、背景画像パス（`heroImage` を差し替えるとトップページの背景画像も変わります）、公式SNS URL、問い合わせ設定。
- `news.json` : `id`（重複不可）、`date`（`YYYY-MM-DD`）、`category`、`title`、`body`、`thumbnail`、`pinned`（重要固定なら `true`）。`NEW` は投稿から7日以内のとき自動表示。
- `schedule.json` : `id`、`title`、`date`、`start`/`end`（`HH:MM`）、`category`（交流・大会・配信・その他）、`game`、`description`、`organizer`、`url`。
- `departments.json` : 部門の `id`、`name`、`description`、`order`。部門追加時はメンバーの `departments` にIDを設定。
- `members.json` : `id`（詳細URLに使用・変更時に旧リンクが失効）、`name`、`departments`（複数指定可）、`role`、`color`（#RRGGBB）、`image`、`standingImage`、`comment`、`activities`、`games`、`bio`、`hobbies`、`achievements`、`social`。SNSは `{"youtube":"https://...","x":"https://...","twitch":"https://...","website":"https://..."}` 形式。

使わない項目は空文字 `""`、空配列 `[]`、空のSNSオブジェクト `{}` にすると対応する表示は省略されます。画像は `assets/images/` に保存し、パスをJSONに指定してください。新しい画像を追加する際は使用許諾・著作権を確認してください。画像は可能なら圧縮WebPなどを推奨します。

**プライバシーポリシー**は現状雛形なので運営者が実態に合わせて変更してください。公式SNS・DiscordはURLを設定した場合のみ表示されます。サイトのURLが決まったら `config.json` の `siteUrl` を埋め、各HTMLのOGP画像URLはSNSで認識されやすい **絶対URL** に更新してください。配信画像 `ogp.png` は仮素材です。

## 5. 無料ホスティングへの公開（Cloudflare Pages推奨）

Cloudflare PagesのFreeプランを利用できます（現行のサービス条件・使用量制限は公式サイトで確認してください）。

**Git連携で公開する場合**

1. GitHubで新規リポジトリを作成し、このフォルダー内のファイルをリポジトリ直下にアップロードします。
2. Cloudflareの **Workers & Pages → Create → Pages → Connect to Git** からリポジトリを選択します（画面名は変更される場合があります）。
3. Framework preset: `None`、Build command: 空欄、Build output directory: `.` を設定します。
4. デプロイ後、Pagesが表示する `*.pages.dev` URLへアクセスします。
5. `functions/api/contact.js` をデプロイに含めるには **Git連携**またはWrangler CLIを使ってください。単純な静的ファイルアップロードではFunctionsが動かない構成があります。
6. デプロイ時に生成されるページを確認し、必要に応じてカスタムドメインを設定します。

**静的サイトだけ公開する場合**は、GitHub Pages等でも公開できます。ただし問い合わせ用Cloudflare Pages Functionsは動かず、フォームは未設定表示のままになります。`data/*.json` の読込に必要なパスはプロジェクトルート基準の相対パスです。

## 6. お問い合わせを有効化する（Cloudflare Pages + Resend + Turnstile）

初期設定では `config.json` の `contact.enabled` が `false` です。**送信ボタンは成功扱いになりません**。管理者が以下を完了するまで公開環境でもメール送信できません。

1. Cloudflare Turnstileで公開サイト用のウィジェットを作り、サイトキーとシークレットキーを取得します。開発用/本番用のホスト名を正しく登録してください。
2. Resendアカウントを作り、送信に使用するドメインを検証し、APIキーを作成します。送信元アドレスがサービスの利用条件を満たしている必要があります。
3. Cloudflare Pagesプロジェクトの **Settings → Variables and Secrets** で以下4つの **秘密情報** を設定し、再デプロイします。
   - `RESEND_API_KEY` = Resendの秘密APIキー
   - `CONTACT_TO_EMAIL` = 受信先メールアドレス
   - `CONTACT_FROM_EMAIL` = 検証済み送信元アドレス（例: `BRG Contact <contact@example.com>`）
   - `TURNSTILE_SECRET_KEY` = Turnstileシークレットキー
4. `data/config.json` で `contact.enabled` を `true` にし、`turnstileSiteKey` に**公開用**サイトキーを設定します。`endpoint` は同一サイトの `/api/contact` のままにします。
5. サイトを再デプロイし、実際の送信と受信を確認します。初回の本番送信は必ずご自身で確認してください。

**秘密キー、実際の送信先メールアドレス、Turnstileのシークレットは絶対にJSONやブラウザー側JavaScriptへ書かないでください。** 公開サイトに配置するのはTurnstileの **サイトキーのみ** です。サーバー側でメールアドレス・文字数・カテゴリー・同意・Turnstile認証を検証し、HTMLエスケープ後にResendへ渡します。受信メールへの返信は送信元ではなくフォーム記載のアドレスを確認して行ってください。

運用強化: Cloudflare WAF等で `/api/contact` にレート制限を追加し、配信サービス側のログ・保持期間・プライバシーポリシーを確認してください。ネットワーク切断時は送信側にエラーを表示します。通信タイムアウト時は結果が不確定なため、再送前に受信箱で重複を確認してください。メールの到達保証やサーバー側の完全な冪等性は実装していません。

## 7. 動作確認チェックリスト

- [ ] HOME / MEMBERS / CONTACT / NEWS / 詳細 / プライバシー / 404 のリンクを開く
- [ ] PCとスマホ幅でナビゲーションとハンバーガーメニューを操作する
- [ ] ライト / ダークの切替がページ移動後も保持される
- [ ] お知らせの重要固定、カテゴリー選択、ページ送り、詳細と戻るリンクを確認する
- [ ] カレンダーの月移動、今日、日付選択、一覧切替、過去の予定の薄表示を確認する
- [ ] メンバーの名前検索、部門・ゲームフィルター、クリア、詳細への移動を試す
- [ ] 問い合わせで必須項目・メール形式・文字数・同意のエラーを確認する
- [ ] 確認画面 → 戻る → 入力内容保持を確認する
- [ ] 外部送信未設定で「送信完了」が表示されないことを確認する
- [ ] 設定後はTurnstile認証、実際のメール受信、エラー時の表示を確認する
- [ ] リンクをキーボードのTab/Enterで操作し、フォーカスが見えることを確認する
- [ ] Chrome、Edge、Firefox、Safariでレイアウトを確認する
- [ ] `data/*.json` の構文エラーがないことを確認する（例: `python -m json.tool data/members.json`）

## 8. 将来の拡張

`BRG.fetchJSON()` をデータアクセス層としてまとめています。管理画面やDBを追加する際はこの層をAPIに差し替え、JSONのID形式を維持すると画面側の変更を抑えられます。Google Calendar連携、ログイン、投稿編集、Discord連携、ストリームの自動取得は今回実装していません。

## 9. セキュリティと運用上の注意

- JSON文字列は `textContent` で表示し、XSSの原因になるHTML文字列の直接挿入を避けています。外部リンクはHTTP(S)に制限しています。
- 本ファイルは依存ライブラリなしのフロントエンドです。フォームのTurnstileスクリプトのみ外部読み込みです。
- フォームの外部送信先を設定するまでは問い合わせが使えないことをユーザーに明示します。
- `_headers` に基本的なセキュリティヘッダーを設定しています。CSPは動的なTurnstile利用のため未追加です。本番では利用するサービスに合わせて慎重に設定してください。
- CMS、承認、投稿編集、恒久的な重複送信防止、送信履歴管理、アクセスログ管理は今回含みません。
