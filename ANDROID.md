# Android版

既存のTauri 2 / Rust / TypeScript実装を使用します。Android 7.0（API 24）以降が対象です。

## ビルド環境

- Node.jsとnpm、rustup管理のRust stable
- Android Studioと付属JDK（この生成プロジェクトではJava 25対応のGradle 9.6.1を使用）
- Android SDK ManagerからSDK Platform 37、SDK Build-Tools、Platform-Tools、Command-line Tools、NDK (Side by side)を導入
- Rust Androidターゲット: `rustup target add aarch64-linux-android`

macOSではnpmのAndroidコマンドがSDK (`~/Library/Android/sdk`)、Android Studio付属Java、導入済みNDKの最新バージョンを検出します。`ANDROID_HOME`、`JAVA_HOME`、`NDK_HOME`を指定した場合はその値が優先されます。Linux/WindowsでもSDKとNDKを検出しますが、Javaは`JAVA_HOME`で指定してください。

## インストール用APK

```sh
sh scripts/build-android.sh
```

または依存関係導入後に:

```sh
npm run tauri:android:build
```

arm64実機とApple Silicon上のarm64エミュレータ向けのデバッグAPKを生成します。Web画面をAPKに同梱するため、Vite開発サーバーへの接続は不要です。

成果物: `src-tauri/gen/android/app/build/outputs/apk/` 以下の `*-debug.apk`。
デバッグ署名は開発用です。正式配布時には独自の署名鍵を設定し、`npm run tauri -- android build --target aarch64 --apk` でリリースAPKを生成してください。署名鍵とパスワードはGitへ保存しないでください。

## エミュレータで起動

Apple Silicon Macでは、Android StudioのSDK Manager → SDK Toolsから **Android SDK Command-line Tools (latest)** を導入した後、Macのターミナルで以下を実行できます。

```sh
cd /Users/yukino/work/kuhaku/midoku-bosatsu
npm run tauri:android:emulator
```

API 36のGoogle APIs arm64イメージを取得し、専用AVD `midoku_bosatsu_arm64`を未作成の場合だけ作成します。ライセンス確認が出た場合は内容を確認して応答してください。続いてADBとTauriを起動し、アプリをビルド・インストールします。既存AVDは削除しません。開発サーバーを使用するため、実行中はターミナルを開いておいてください。

`npm run tauri:android:emulator -- --check` はCommand-line ToolsとAVD一覧の確認だけを行います。

このセッションではネットワークアクセスとローカルポート待受が制限されています。Macのターミナルから起動しても、このセッションの権限自体は変わりません。ChatGPT側で直接ビルド・ADB操作を行うには、ネットワークとローカルポートを利用できる実行環境が必要です。

### 手動でAVDを作成する場合

Android StudioのDevice ManagerでAPI 24以上のAVDを作成して起動します。Apple Siliconではarm64のシステムイメージを選択します。

```sh
npm run tauri:android:dev
```

ビルド済みAPKを試す場合は、`adb install -r <APKのパス>` でインストールし、ランチャーの「未読菩薩」を開きます。`adb`はSDKの`platform-tools`内にあります。実機ではUSBデバッグを有効にしてください。

## 実装と確認範囲

- Android Studioプロジェクトを`src-tauri/gen/android`に格納。通常は再初期化不要です。
- 設定ファイル・既定通知音はRustに埋め込み、Androidのアプリ専用キャッシュへ展開します。ユーザー設定は従来どおり別の設定ディレクトリへ保存します。
- モバイルでは既存のデスクトップ自動更新機能を実行しません。
- バックグラウンドでの常時取得・OSプッシュ通知は追加していません。
- 2026-11-16の作業環境ではAndroid Rustターゲットを取得できず、APK生成と実機・エミュレータ動作確認は未完了です。SDK Platform 37とAVDも追加が必要です。
- Rustターゲットのダウンロード処理が失敗し、`static.rust-lang.org`への接続も名前解決エラーになりました。ADBは`could not install *smartsocket* listener: Operation not permitted`で起動できませんでした。
- 設定のインポート/エクスポート・独自通知音のファイル選択は、Androidのcontent URIへの対応を含め端末上での追加確認が必要です。

公式前提条件: https://v2.tauri.app/start/prerequisites/#android

## 検証結果（2026-11-16）

- `npm test`: 384件成功。
- `npm run build`: 成功（既存のplugin-dialogの動的import警告あり）。
- `cargo fmt --check`: 成功。
- `cargo clippy --offline --all-targets -- -D warnings`: 成功（macOSターゲット）。
- `cargo test --offline`: 93件成功、4件失敗。追加したAndroidリソーステスト2件は成功。
- 失敗した以下の既存テストは、いずれもローカルHTTPサーバーの待受が`Operation not permitted`で拒否されています。
  - `fetcher::tests::falls_back_to_youtube_html_when_oembed_returns_an_http_error`
  - `fetcher::tests::falls_back_to_youtube_html_when_oembed_title_is_empty`
  - `fetcher::tests::keeps_a_bounded_prefix_of_large_html_responses_when_requested`
  - `fetcher::tests::uses_youtube_oembed_title_without_fetching_the_html`
- `sh scripts/build-android.sh`: フロントエンドビルド後、Android Rustターゲット取得で停止。APKは未生成。
- `npm install`とデスクトップの`npm run tauri dev`は未実行。既存の依存関係を使用。

### エミュレータ準備時の再確認

- Android RustターゲットとSDK Platform（android-36 / android-37.0）の追加を確認。
- `sh scripts/build-android.sh`はAndroid arm64のRustライブラリ生成まで成功。その後、Tauri内部のWebSocketサーバー作成が`Operation not permitted`で停止。
- ADBのポート待受も引き続き拒否。Command-line Tools・システムイメージ・AVDは未導入。
- 起動用スクリプトの構文と不足環境の診断を確認。インストールからエミュレータ起動までの通し検証は未完了。
