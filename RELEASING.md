# v1.0.1 公開準備・保守手順

この文書は開発者・配布担当者向けです。利用者は[ユーザーマニュアル](docs/manual.ja.html)を参照してください。公開先へのアップロード・タグ作成・リモートpushは、パッケージ生成では行いません。

## ソースとバージョン

アプリのソースはこのディレクトリのHTML／CSS／JavaScriptです。`vendor/`の配布物と通知を保持します。版番号は`index.html`、`README.md`、リリースノート、日英マニュアル、`tools/package.ps1`を揃えて変更します。プロジェクト保存形式はアプリ版と別で、v1.0.1は形式7です。

マニュアルの正本は`docs/USER_MANUAL.ja.md`と`docs/USER_MANUAL.en.md`です。`node tools/build-docs.cjs`でHTMLを再生成します。HTMLはネットワーク・外部フォント・JavaScriptに依存しません。配布から開けるよう生成結果も追跡します。

## ローカル検証

ワークスペース直下から、Node.jsとPowerShell 7を使います。エンドユーザーにはこれらの導入は不要です。

```text
node --test MV_Studio_Next/browser_editor/tests/*.test.cjs
node MV_Studio_Next/browser_editor/tests/ui-hints.cjs
node MV_Studio_Next/browser_editor/tests/release-docs.cjs
pwsh -File MV_Studio_Next/browser_editor/tools/package.ps1
```

ブラウザテストは既存のPlaywright検証環境を使い、Chrome／Edgeを対象とします。フォルダ読み書きは一時フォルダへ制限したテストブリッジを使います。OSのネイティブ許可ダイアログを自動操作した結果とは区別してください。`release-docs.cjs --app-root <展開先> --edge`で展開済み配布物も検証できます。

メディア処理を変更した場合は、関連する`tests/`の出力・音声コピー・境界・カラー・アップスケール検証も実行してください。v1.0.1の追加操作は`tests/clip-adjustments.cjs`でトリム・配置・保存再開・MP4の画素まで検証します。`--edge`、`--app-root <展開先>`も使用できます。検証結果の実績は次期版の引継ぎ文書へ記録します。

## 配布セット生成

`tools/package.ps1`は日英HTMLを再生成し、実行に必要なコード、ドキュメント、ライセンス、vendorをステージングしてZIP化します。テスト用素材や個人の作品は含めません。

生成先はワークスペースの`output/mv-clip-studio/v1.0.1/`です。アプリZIPに加え、事前取得済み`output/mv-clip-studio/browser-media-io-sources-0.8.1.zip`をチェックサム照合してコピーします。対応ソースがない場合は生成を停止します。ソースZIPをアプリZIPの中へ重複格納しません。

## 公開前チェック

1. READMEと日英マニュアルが実装に一致し、アプリから両言語で開けることを確認する。
2. 展開したZIPから`file://`で起動し、同梱ドキュメント、リンク、ライセンス、版番号を確認する。
3. 配布セットのZIPと`SHA256SUMS.txt`を照合する。
4. 独自コードのMITと依存物の別ライセンスを混同せず、`vendor/`の通知・ライセンス・対応ソース案内を保持する。
5. アプリZIPと対応ソースZIPを同じ公開場所へ置く。ダウンロードページからマニュアル・リリースノート・チェックサムにも到達できるようにする。
6. 公開URLが決まったら配布ページから両ZIPを取得し、チェックサムと展開後起動を再確認する。

第5〜6項は実際の公開時の作業です。この準備工程では外部公開は行いません。Windows Chrome／Edgeでの検証を、Safari／Firefox／モバイルや全解像度の動作保証として表記しないでください。
