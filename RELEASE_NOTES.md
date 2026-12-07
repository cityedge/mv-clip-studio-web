# MV Clip Studio Web v1.0.1

公開準備版 / Prepared for public release · 2026-12-08

## v1.0.1：クリップ操作とトリム

- 「このクリップを優先」と「クリップの調整・設定」をタイムラインの「スワップ」の右へ移動。「詳細・リップシンク」の名称を変更。
- タイムスタンプ付きクリップを、現在の音源位置を基準に戻す「タイムスタンプに合わせる」を追加。既存のトリム・カラー・静止画の長さを保持し、0秒以前の部分をカット。配置できない場合は変更しない。
- クリップ調整モーダルに先頭・末尾のトリム用アンカーを追加。ドラッグと1／5フレームのキー操作に対応。
- トリム・位置・カラーを同じ草案に保持し、適用／キャンセル、Undo／Redo、保存・復元へ反映。遷移との競合も適用前に検証する。

Version 1.0.1 groups clip actions beside Swap, renames the adjustments button, adds timestamp realignment for existing clips, and adds head/tail trim anchors in the clip dialog. Trims survive subsequent moves and color edits. Apply commits the combined draft as one undoable edit. Project format remains 7.

## 初の公開版

Colabなどで生成した短い動画と静止画を、1つの音源に合わせて編集するローカルブラウザアプリです。WindowsのChrome／Edgeで、ZIPを展開して`index.html`を開くだけで利用できます。

- プロジェクトフォルダから素材をまとめて復元。自動保存、前回保存の控え、Undo／Redo。
- 2段で表示する1本の動画トラック。位置調整、トリム、スワップ、タイムスタンプ付きファイルの配置。
- 波形と低速ループ再生によるリップシンク調整。配置ごとの試聴区間の保存。
- A–B–A／A–B–C–Aの境界編集、隙間の静止フレーム補完、フェード、4方向ワイプ、ボケ経由フェード。
- カラー調整と左右反転。音源と素材の一括移動、音源だけの同期補正。
- プロジェクト解像度、黒帯／中央切り取り、条件付き無再圧縮結合、CQP／VBR／CBRのMP4出力。
- CPU Video 2×による完成動画のアップスケール。音声コピーが既定で、AAC変換は明示的に選択。
- 日英UI、ツールチップ、日英の詳細ユーザーマニュアル（オフラインHTMLとMarkdown）。

## v1.0.0：v0.11.1からの変更

アプリの表示をv1.0.0へ更新し、MITライセンス、第三者通知、README、詳細マニュアル、公開手順を整備しました。アプリから現在の言語のマニュアルを開けます。編集・音声・映像処理の仕様変更はありません。

保存形式は引き続き7です。v0.11.1の作品はフォルダを開いて再開できます。更新前には素材を含む作品フォルダをバックアップしてください。アプリの展開先を更新しても、別に保存した作品フォルダはそのまま使えます。Undo履歴は起動をまたいで復元しません。

## 対応範囲と制限

- Windowsデスクトップ版Chrome／Edgeを検証対象とします。Safari／Firefox／モバイルは未検証です。
- 編集用動画はH.264 MP4を中心に検証。画像はPNG／JPEG、音源はWAV／MP3。
- 同時に3本の全長ブロックが重なる配置、複数音源のミックス、テキスト作成、重複するトランジションは対象外です。
- 編集の出力ではクリップ内音声を使いません。アップスケールの音声コピーとは異なる仕様です。
- アップスケールはCFR／SDR、映像1・音声最大1トラック。コピー可能なMP4構造には条件があります。
- 出力設定の対応可否は端末依存です。4GB超出力や高解像度長尺の完走を全環境で確認したものではありません。

## 配布セット

- `MV_Clip_Studio_Web_v1.0.1.zip`：アプリ、マニュアル、通知・ライセンス。
- `browser-media-io-sources-0.8.1.zip`：同梱メディアライブラリの対応ソース。通常利用では不要。
- `SHA256SUMS.txt`：配布ZIPのSHA-256。
- 本リリースノート。

本体の独自コードはMIT、同梱ライブラリはそれぞれのライセンスです。詳細はアプリZIP内の`THIRD_PARTY_NOTICES.md`を参照してください。公開先へのアップロードやリリース作成は、公開準備とは別の工程です。

## English release notes

Version 1.0.0 is the first public-release preparation of MV Clip Studio Web: a local browser editor for music videos made from short clips, stills and a single soundtrack. It includes folder-based projects, timing and trim tools, looped lip-sync adjustment, color, boundary transitions, MP4 export and CPU Video 2× upscaling.

Compared with 0.11.1, this release adds publication documentation, detailed Japanese/English offline manuals, an in-app language-aware manual link and an explicit MIT license for original code. Media processing behavior and project format 7 are unchanged. Back up the complete project folder before upgrading. Desktop Windows Chrome/Edge are the tested targets; other browsers, very large files and all hardware combinations are not guaranteed.

Extract the full application ZIP and open `index.html`. Keep the companion source ZIP available alongside the application when redistributing. Open `docs/manual.en.html` inside the extracted app folder for workflow, recovery and limitations.
