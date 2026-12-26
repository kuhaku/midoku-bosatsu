# 未読菩薩 (Midoku Bosatsu)

複数のあやしいわーるど系掲示板を1画面に表示するアプリです。

## 特徴

- 自動未読リロード機能
- 設定ファイルで取得対象の掲示板を増減可能
- 画像サムネイル表示
- TwitterやYouTube等のプレビュー表示機能
- NGワード機能
- レス通知機能
- 指定キーワード通知 & ハイライト機能
- キーボードだけでもある程度操作できる
- ツリー表示対応
- 省メモリ設計
- クロスプラットフォーム (Windows, macOS, Linux)
- アプリの自動アップデート対応 (WindowsポータブルZIP版は除く)
- 観賞用自動モード (自動で新しい投稿を次々に表示するやつ)

## スクリーンショット

![https://github.com/kuhaku/midoku-bosatsu/blob/main/midoku-bosatsu1.png?raw=true](https://github.com/kuhaku/midoku-bosatsu/blob/main/midoku-bosatsu1.png?raw=true)

![https://github.com/kuhaku/midoku-bosatsu/blob/main/midoku-bosatsu2.png?raw=true](https://github.com/kuhaku/midoku-bosatsu/blob/main/midoku-bosatsu2.png?raw=true)

## ダウンロード・実行に必要な手順

未読菩薩配布ページはこちら: https://github.com/kuhaku/midoku-bosatsu/releases

"Latest" とついてるものを推奨します。

### Windows

- ファイル名に `x64-setup.exe` や `windows-x64.zip` とついてるやつ

> [!IMPORTANT]
> インストーラーを使いたくない用にZIP版を用意してますが、Windowsの仕様でアプリの自動アップデート機能はZIP版では使えません。

### macOS

- Apple silicon: ファイル名に `aarch64.dmg` とついてるやつ
- Intel: ファイル名に `x64.dmg` とついてるやつ

Apple siliconとIntelともにHomebrewにも対応してます。

> [!IMPORTANT]
> Apple税を払ってないのでApple Developer証明書がありません(;´Д`)
> なので、アプリを実行するには実行ファイルへの権限付与が必要となります。

#### ターミナルでインスコする場合

以下のコマンドを実行

```sh
# Homebrewのインスコ
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Homebrewの取得先に未読菩薩を追加
brew tap kuhaku/midoku-bosatsu https://github.com/kuhaku/midoku-bosatsu.git

# Homebrewで未読菩薩をインスコ
brew install --cask kuhaku/midoku-bosatsu/midoku-bosatsu

# 未読菩薩に権限を付与
xattr -cr /Applications/midoku-bosatsu.app
```

#### GUIでインスコする場合

1. [Releasesのページ](https://github.com/kuhaku/midoku-bosatsu/releases)から最新版の `.dmg` をダウンロード (Apple silicon対応版はファイル名に `aarch64.dmg` とついてるやつ、Intel対応版はファイル名に `x64.dmg` とついてるやつ)
2. ダウンロードしたdmgファイルをダブルクリックして `midoku-bosatsu.app` を `アプリケーション` ディレクトリにコピー
3. コピーした `midoku-bosatsu.app` をダブルクリック (警告が出ますがゴミ箱に捨てないでください)
4. macOSの システム設定.app を開きます
5. システム設定.app の左側のナビの「プライバシーとセキュリティ」を選択し、「このまま開く」で許可します

### Linux

- 拡張子が `.deb` や `.rpm` や `.AppImage` のもの (環境に合ったものを選んでください)

#### 初心者向け

初心者におすすめの方法は `.AppImage` 形式のファイルに実行権限をつける方法です。

```sh
chmod 755 midoku-bosatsu*.AppImage
```

#### Debian 系

APT を使う場合

```sh
# 1. 公開鍵のインポート
curl -fsSL https://kuhaku.github.io/midoku-bosatsu/public.key | sudo gpg --dearmor -o /usr/share/keyrings/midoku-bosatsu-keyring.gpg

# 2. APT リポジトリの追加
echo "deb [signed-by=/usr/share/keyrings/midoku-bosatsu-keyring.gpg] https://kuhaku.github.io/midoku-bosatsu/ stable main" | sudo tee /etc/apt/sources.list.d/midoku-bosatsu.list > /dev/null

# 3. インストール
sudo apt-get update
sudo apt-get install midoku-bosatsu
```

Homebrewを使う場合

```sh
brew tap kuhaku/midoku-bosatsu https://github.com/kuhaku/midoku-bosatsu.git
brew install --formula kuhaku/midoku-bosatsu/midoku-bosatsu
```
