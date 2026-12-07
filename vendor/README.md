# browser-media-i-o 0.8.1

## CPU Video 2× 0.3.0

`cpu-video-2x/` は同じライブラリ開発プロジェクトのCPUアップスケーラーです（MIT、cityedge 2026）。RGBA8フレームの2倍処理だけを担当し、MP4の読込・音声処理・書込はbrowser-media-i-o 0.8.1を使います。

- 取得元（2026-12-07）: `F:/Codex/browser-media-i-o/output/video-upscaler/cpu/cpu-video-2x-0.3.0.zip`
- ZIP SHA-256: `06b588ea5d1e5b3e673fb387ea315250f3562ff3522f49c1e6b043e6a49441e9`
- JS SHA-256: `a92d7414309e9fe283d48521776fc1765c79d92233723be1d5f870281c58ca56`
- `cpu-video-2x.js`・型定義・README・LICENSEは配布物を未改変で同梱しています。
- `worker-source.js` は同じJSの内容をJSON文字列に包んだアプリ側のラッパーです。`file://`からの外部Worker読込を避け、Blob Workerをオフラインで起動します。ライブラリ本体は変更していません。

## メディア入出力ライブラリ

ライブラリ開発プロジェクトが生成した通常script配布物から、`browser-media-io.js`を未改変で同梱しています。Mediabunny／AAC拡張は1.64.0です。

- 取得元（2026-12-07）: `F:/Codex/browser-media-i-o/output/releases/browser-media-io-browser-0.8.1.zip`
- ZIP SHA-256: `f230654265e9ebefcd14c3b2faa780a4158d024a64f51776e259294bc405583c`
- JS SHA-256: `bc79126af894986d77a8d1002a2a9065347b82a970e68e50f3ab3f94665f7b4c`
- 対応ソース: アプリ配布元で別添の `browser-media-io-sources-0.8.1.zip` を入手してください。実行時には不要です。
- 対応ソースZIP SHA-256: `35dc34394997d2baedec7848c916cb3f93e10da98c02c1b7afe8a80770c21d16`

取得時に開発側の `SHA256SUMS-0.8.1` との一致を確認しています。GitHub Releasesは取得時点でv0.8.0までだったため、v0.8.1の公開URLを配布元として扱っていません。対応ソースZIPはこのワークスペースの `output/mv-clip-studio/` にも保管しています。アプリを再配布するときは同じ場所から対応ソースも提供してください。

ライセンス、第三者通知、対応ソース案内、各依存ライセンス全文を同じ版に揃えて保持しています。MP3入力の先頭遅延補正を利用しますが、末尾パディングの自動除去は未完了です。アプリによる固定オフセット補正はありません。
