# MV Clip Studio Web v1.0.6

**MV Clip Workflow v0.7.0 対応のレガシー最終版は v1.0.6 です。** [固定版を開く](https://cityedge.github.io/mv-clip-studio-web/docs/v1.0.6/) · [配布ZIPと対応ソース](https://github.com/cityedge/mv-clip-studio-web/releases/tag/v1.0.6)

For MV Clip Workflow v0.7.0, use [the final legacy editor v1.0.6](https://cityedge.github.io/mv-clip-studio-web/docs/v1.0.6/) or [download the offline release](https://github.com/cityedge/mv-clip-studio-web/releases/tag/v1.0.6).

短い動画・静止画と1つの音源からMVを組み立てる、ローカルで動くブラウザ動画編集アプリです。Colabで生成したタイムスタンプ付きクリップの配置、リップシンク調整、境界のトランジション、MP4書き出し、完成動画の2倍アップスケールに対応します。

**[日本語ユーザーマニュアル](docs/manual.ja.html)** · **[English user manual](docs/manual.en.html)** · [リリースノート](RELEASE_NOTES.md) · [MITライセンス](LICENSE.md)

## はじめる

1. 配布ZIPを**すべて展開**し、`index.html`をWindowsのデスクトップ版ChromeまたはEdgeで開きます。
2. 「フォルダを開く」で作品用フォルダを選び、読み書きを許可します。起動時の空プレビューをクリックしても開けます。
3. MP4、PNG／JPEG、WAV／MP3を作品フォルダへ置き、素材タブの「更新」を押します。
4. タイムスタンプ付きの素材は「全自動配置」でまとめて並べられます。複数の音源から自分で選びたいときは、先に音源を設定します。個別の配置やドラッグも使えます。
5. 新規作品はColabの動画に合わせて「カスタム」896×512で始まります。出力タブで解像度、画質、出力範囲とファイル名を確認し、「MP4を書き出す」を押します。動画の解像度に合わせるには「プロジェクトの画面」の先頭にある「素材から取得」を使います。

「全自動配置」は表示中の一覧を下から順に処理し、すでに使用中の素材や配置できない候補は飛ばします。静止画も含める場合は「静止画」をオンにしてください。音源が未設定なら一覧で最初に使える音源も設定します。まとめて取り消すにはUndoを1回押します。

Python、Node.js、FFmpeg、サーバー、インターネット接続は利用時には不要です。アプリは素材を外部へ送信しません。上部の言語ボタンで日本語／英語を切り替えられます。「マニュアル」は現在の言語の同梱HTMLを開きます。

## できること

- 動画1トラックを上下2段で表示し、位置・トリム・重複時の優先表示を編集。音源は1トラック・1ファイル。
- タイムスタンプ付き素材の「自動配置」と「全自動配置」。同名ダウンロードの番号付きファイル、静止画クリップにも対応。
- 波形、低速再生、コマ送り、配置ごとに記憶する試聴区間でリップシンク調整。
- フェード、4方向ワイプ、ボケ経由フェード。隙間の静止フレーム補完。A–B–A／A–B–C–Aの挿入編集。
- 白黒・セピア・ソフト・色温度・周辺減光・明るさ・コントラスト・左右反転。
- 音源と素材の一括移動、音源だけの同期補正、Undo／Redo。
- プロジェクト固定解像度、黒帯／中央切り取り、H.264 CQP／VBR／CBR、AAC音声のMP4出力。
- MVの全長はクリップと位置補正後の音源の長い方。音源が長い場合は最終フレームで補完。出力タブで開始・終了を指定した部分書き出しも可能。
- CPU Video 2×による完成MP4のアップスケール。2倍／1080p／720pとシャープネス、音声の無再圧縮コピー。

## 保存と再開

編集は作品フォルダの`mv-clip-project.json`へ自動保存します。「保存済み」を確認してから閉じてください。再開時は同じ作品フォルダを選びます。アプリの配布フォルダと作品フォルダは分けて管理してください。

| 場所 | 内容 |
| --- | --- |
| `mv-clip-project.json` | 編集の正本。素材ファイル自体は含まない |
| `_mv-clip-studio/project.previous.json` | 直前の正常な保存。世代管理バックアップではない |
| `exports/mv-clip-studio/` | 完成MP4。日時を付けて別名保存 |

作品の移動・バックアップは**フォルダごと**行います。素材を削除・改名すると再指定が必要です。保存形式は8で、ブラウザアプリの形式1〜7も読み込めます。新しく保存した作品はv1.0.4以降で開いてください。MV Still Studioデスクトップ版のDB／`.mvproj`とは別形式です。

## 対応条件と制限

主な検証環境はWindowsのデスクトップ版Chrome／Edgeです。フォルダの読み書きAPI、Canvas、WebCodecsを使用します。Safari／Firefox／モバイルは正式な動作確認対象ではありません。使える出力解像度・コーデック設定はブラウザと端末によります。

編集用MP4はH.264を中心に検証しています。拡張子だけで全コーデックを保証しません。3本の全長ブロックが同時に重なる配置、マルチ音源ミックス、字幕／テキストの作成、トランジションの重複は対象外です。タイトルは外部でPNG／JPEGとして作って配置できます。

**編集のMP4出力**は指定した音源をAAC化し、クリップ内の音声は使いません。音源なしでは音声なしになります。**アップスケール**は完成MP4の音声を既定でコピーします。両者の音声処理は異なります。

アップスケールはCFRのSDR動画・映像1トラック／音声最大1トラックが対象です。音声コピーは非fragment・自己完結MP4・映像開始0を条件とし、AAC／Opusで検証しています。未対応の場合は自動再圧縮せず停止します。詳しい条件、保存復旧、エラー対応は[マニュアル](docs/manual.ja.html)を参照してください。

## 配布・ライセンス・開発

アプリ本体はMIT（Copyright © 2026 cityedge）。第三者ライブラリには別の条件が適用されます。[第三者通知](THIRD_PARTY_NOTICES.md)を参照してください。アプリを再配布するときは、ライセンス・通知と対応ソースの入手経路も保持します。

公開用の同一セットに、アプリZIP、チェックサム、リリースノート、`browser-media-io-sources-0.8.1.zip`を用意しています。対応ソースZIPは通常のアプリ利用には不要です。

開発者向け：[構成と実装](ARCHITECTURE.md) · [公開手順と検証](RELEASING.md)。不具合報告にはアプリ版、OS／ブラウザ版、再現操作、表示されたエラー、入力の形式・解像度・fpsを添えてください。非公開の作品や音源を添付する必要はありません。

## English quick start

Extract the **entire ZIP**, then open `index.html` in desktop Chrome or Edge on Windows. No server, Python, Node.js, FFmpeg installation or internet connection is needed. Media stays local. The interface supports Japanese and English.

1. Open a project folder and allow read/write access.
2. Put MP4, PNG/JPEG and WAV/MP3 files into that folder; click **Refresh** in Assets.
3. Use **Auto-place all** to place unused timestamped assets from the bottom of the list up, skipping conflicts. Enable Image to include stills. The first available listed soundtrack is selected if none is set. One Undo reverses the batch.
4. New projects start at **Custom · 896×512** for Colab clips. In **Output**, you can change the canvas using a video, a preset or custom dimensions. Check encoding, range and filename before exporting. New projects default to AAC at 192 kbps. The filename prefix defaults to the soundtrack name without its extension, or MV if unavailable.
5. Wait for **Saved** before closing. Reopen the same folder to resume.

Use the [detailed English manual](docs/manual.en.html) for timing, trimming, transitions, color, export, upscaling and recovery. Editing export uses the selected soundtrack and ignores clip audio; upscaling copies the finished MP4's audio by default. Back up the entire project folder. The app is MIT licensed; bundled dependencies retain their own licenses. See [third-party notices](THIRD_PARTY_NOTICES.md).
