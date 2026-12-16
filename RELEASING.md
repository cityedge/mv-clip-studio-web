# v1.0.6 公開準備・保守手順

この文書は開発者・配布担当者向けです。利用者は[ユーザーマニュアル](docs/manual.ja.html)を参照してください。公開先へのアップロード・タグ作成・リモートpushは、パッケージ生成では行いません。

## MV Clip Workflow v0.7.0 対応のレガシー最終版

v1.0.6を永久保持する。[Release](https://github.com/cityedge/mv-clip-studio-web/releases/tag/v1.0.6)（ID `480058329`）、タグ、添付4点を移動・削除・差し替えの対象から除外する。修正は新しい版で公開する。

- タグ `v1.0.6` のコミットは `8962b143bbf0127574143650dcfb589e45a22121`。
- [固定版](https://cityedge.github.io/mv-clip-studio-web/docs/v1.0.6/) は公開リポジトリの `main` の `docs/v1.0.6/`。通常版の更新時に `docs/` を丸ごと置換しない。固定版を通常版の配布ZIPに混ぜない。
- 公開前後に、公開リポジトリで `git rev-parse HEAD:docs/v1.0.6` がタグのツリー `5a854fd789c3d1916552c852a244a2ef980369ac` と一致すること、タグの参照先、Releaseと添付のID・SHA-256、固定URLの起動を確認する。

| 添付ファイル | ID | SHA-256 |
| --- | --- | --- |
| MV_Clip_Studio_Web_v1.0.6.zip | 872873900 | `a693760743265465165b406b4403bd390b4afb12e201aa5d36672b47907da346` |
| browser-media-io-sources-0.8.1.zip | 872873941 | `35dc34394997d2baedec7848c916cb3f93e10da98c02c1b7afe8a80770c21d16` |
| SHA256SUMS.txt | 872874237 | `feb90c4c8d0cbe0257766f3c4713dc9abc6dc9eab33b209f96524938709b811c` |
| RELEASE_NOTES.md | 872874277 | `9925b5634d40047a3152abed768b6c39862112229a8d1fc2dc146c0cf9f6b459` |

## ソースとバージョン

アプリのソースはこのディレクトリのHTML／CSS／JavaScriptです。`vendor/`の配布物と通知を保持します。版番号は`index.html`、`README.md`、リリースノート、日英マニュアル、`tools/package.ps1`を揃えて変更します。プロジェクト保存形式はアプリ版と別で、v1.0.6は形式8です。

マニュアルの正本は`docs/USER_MANUAL.ja.md`と`docs/USER_MANUAL.en.md`です。`node tools/build-docs.cjs`でHTMLを再生成します。HTMLはネットワーク・外部フォント・JavaScriptに依存しません。配布から開けるよう生成結果も追跡します。

## ローカル検証

ワークスペース直下から、Node.jsとPowerShell 7を使います。エンドユーザーにはこれらの導入は不要です。

```text
node --test MV_Studio_Next/browser_editor/tests/*.test.cjs
node MV_Studio_Next/browser_editor/tests/ui-hints.cjs
node MV_Studio_Next/browser_editor/tests/auto-place-all.cjs
node MV_Studio_Next/browser_editor/tests/output-settings.cjs
node MV_Studio_Next/browser_editor/tests/export-range.cjs
node MV_Studio_Next/browser_editor/tests/release-docs.cjs
pwsh -File MV_Studio_Next/browser_editor/tools/package.ps1
```

ブラウザテストは既存のPlaywright検証環境を使い、Chrome／Edgeを対象とします。フォルダ読み書きは一時フォルダへ制限したテストブリッジを使います。OSのネイティブ許可ダイアログを自動操作した結果とは区別してください。`release-docs.cjs --app-root <展開先> --edge`で展開済み配布物も検証できます。

メディア処理を変更した場合は、関連する`tests/`の出力・音声コピー・境界・カラー・アップスケール検証も実行してください。v1.0.2の境界は`tests/visible-boundary.cjs`で切替点・優先／トリム・保存再開・移行通知／バックアップ・MP4の画素まで検証します。`tests/insert-transitions.cjs`でA–B–C–Aも確認します。v1.0.1の追加操作は`tests/clip-adjustments.cjs`で検証します。`--edge`、`--app-root <展開先>`も使用できます。検証結果の実績は次期版の引継ぎ文書へ記録します。

v1.0.4の出力範囲と末尾補完は`tests/export-range.test.cjs`と`tests/export-range.cjs`で検証します。後者は実MP4の全画素とAAC音声を独立参照と比較し、音源補正・指定区間・保存再開・Undo／Redo・素材ヘッダーの狭幅表示も確認します。`tests/output-settings.cjs`は長い音源の全体出力と、映像全長だけを指定した無再圧縮出力を検証します。

v1.0.5の全自動配置は auto-place-all.cjs で、素材一覧の順序、同位置や3本重複のスキップ、音源の優先、Undo／Redo、再開を確認します。出力の初期値、動画のみの解像度候補、音源名を使った実出力を output-settings.cjs と export-range.cjs で確認します。各テストの --app-root には展開先の index.html があるディレクトリを指定します。

## 配布セット生成

v1.0.3の素材操作は`node MV_Studio_Next/browser_editor/tests/asset-panel.cjs`で、種類フィルター、自動配置の同位置拒否と手動配置、使用済み表示、欠落登録削除とUndo／Redo・保存再開を検証します。画像素材を操作するブラウザテストでは、初期状態で非表示の「静止画」をオンにしてください。

`tools/package.ps1`は日英HTMLを再生成し、実行に必要なコード、ドキュメント、ライセンス、vendorをステージングしてZIP化します。テスト用素材や個人の作品は含めません。

`output/mv-clip-studio/v1.0.6/` は公開済み配布物の保管専用です。版番号が1.0.6の間、試作は `output/mv-clip-studio/development/MV_Clip_Studio_Web_development.zip` に出力します。次の版番号に更新すると、その版の専用フォルダに出力します。アプリZIPに加え、事前取得済み`output/mv-clip-studio/browser-media-io-sources-0.8.1.zip`をチェックサム照合してコピーします。対応ソースがない場合は生成を停止します。ソースZIPをアプリZIPの中へ重複格納しません。

## 公開前チェック

1. READMEと日英マニュアルが実装に一致し、アプリから両言語で開けることを確認する。
2. 展開したZIPから`file://`で起動し、同梱ドキュメント、リンク、ライセンス、版番号を確認する。
3. 配布セットのZIPと`SHA256SUMS.txt`を照合する。
4. 独自コードのMITと依存物の別ライセンスを混同せず、`vendor/`の通知・ライセンス・対応ソース案内を保持する。
5. アプリZIPと対応ソースZIPを同じ公開場所へ置く。ダウンロードページからマニュアル・リリースノート・チェックサムにも到達できるようにする。
6. 公開URLが決まったら配布ページから両ZIPを取得し、チェックサムと展開後起動を再確認する。

第5〜6項は実際の公開時の作業です。この準備工程では外部公開は行いません。Windows Chrome／Edgeでの検証を、Safari／Firefox／モバイルや全解像度の動作保証として表記しないでください。
