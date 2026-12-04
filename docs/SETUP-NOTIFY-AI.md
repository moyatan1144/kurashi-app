# 通知と AI の準備

どちらも無料の範囲で使えます。Firebase は無料プラン（Spark）のままで大丈夫です。

## A. 通知（決めた曜日・時刻に、買い時のものをお知らせ）

仕組み：GitHub Actions が1時間ごとに動き、通知の時刻になった人にだけ Firebase Cloud Messaging で通知を送ります（公開リポジトリなので GitHub Actions は無料）。

### 1. ウェブプッシュの鍵を作る
1. Firebase コンソール → 歯車（プロジェクトの設定）→「Cloud Messaging」タブ
2. いちばん下の「ウェブプッシュ証明書」で「鍵ペアを生成」
3. 表示された鍵（`B` で始まる長い文字列）を Claude に渡す → `firebase-config.js` の `vapidKey` に入れます
   - この鍵は公開されても問題ありません。

### 2. 送信用の秘密鍵を GitHub に登録する（Claude には渡さない）
1. Firebase コンソール → 歯車（プロジェクトの設定）→「サービス アカウント」タブ →「新しい秘密鍵の生成」→ JSON ファイルがダウンロードされます
2. https://github.com/moyatan1144/kurashi-app/settings/secrets/actions を開いて「New repository secret」
3. Name に `FIREBASE_SERVICE_ACCOUNT`、Secret にダウンロードした JSON ファイルの中身を全部貼って「Add secret」
4. JSON ファイルは、登録が終わったら削除してください。**チャットやリポジトリには貼らないでください**（この鍵があるとデータベースを自由に操作できます）。

### 3. 試す
1. アプリの「⚙ 管理」→「通知（あなたの設定）」→「この端末で通知を受け取る」
   - iPhone・iPad は、Safari で「ホーム画面に追加」したアプリから開いて押します（iOS 16.4 以降）。
2. 曜日・間隔・時刻を選ぶ（人ごとに別々に設定できます）
3. すぐ試すとき：https://github.com/moyatan1144/kurashi-app/actions →「買い物の通知」→「Run workflow」で「今すぐ送る」にチェックして実行

### 注意
- GitHub の定期実行は数十分遅れることがあります。
- 公開リポジトリで60日間コミットがないと、GitHub が定期実行を止めます。止まったら Actions の画面で「Enable workflow」を押してください。

## B. AI の料理提案とカロリー計算

仕組み：Firebase AI Logic 経由で Google の Gemini（無料枠）を使います。他人に悪用されないよう、App Check（reCAPTCHA）で「このアプリからの呼び出し」だけを通します。

### 1. AI Logic をオンにする
1. Firebase コンソール → 左のメニュー「AI Logic」（「構築」や「AI」の中にあります）→「始める」
2. 「Gemini Developer API」を選んで進める（料金プランの変更は不要です）

### 2. reCAPTCHA のキーを作る
1. https://www.google.com/recaptcha/admin/create を開く
2. 種類は「スコアベース（v3）」、ドメインに `moyatan1144.github.io` を追加して送信
3. 「サイトキー」を Claude に渡す → `firebase-config.js` の `recaptchaSiteKey` に入れます（公開されても問題ありません）
4. 「シークレットキー」は次の手順で Firebase に入れます（Claude には渡さない）

### 3. App Check に登録する
1. Firebase コンソール → 左のメニュー「App Check」→「アプリ」タブ → ウェブアプリ（kurashi）を選ぶ
2. 「reCAPTCHA」を選び、手順2のシークレットキーを貼って保存
3. 「API」タブで「Firebase AI Logic」が「適用」になっていることを確認（最近のプロジェクトでは自動で適用されます）

### 注意
- 無料枠には1分あたり・1日あたりの回数の上限があります。上限に達したときは、アプリに「しばらくしてから」と表示されます。
- カロリーと PFC は AI による目安です。厳密な値ではありません。
