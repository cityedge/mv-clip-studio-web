# MV Clip Studio Web v1.4.0

**[ブラウザで開く · Open editor](https://cityedge.github.io/mv-clip-studio-web/)** · [v1.4.0 ZIP](https://github.com/cityedge/mv-clip-studio-web/releases/download/v1.4.0/MV_Clip_Studio_Web_v1.4.0.zip) · [GitHub Release](https://github.com/cityedge/mv-clip-studio-web/releases/tag/v1.4.0)

静止画や動画を音源に合わせて編集し、1曲のMVに仕上げるブラウザアプリです。Windows版のChrome／Edgeで動作します。編集・保存・MP4書き出しは手元のPCで完結します。

**[日本語マニュアル](docs/USER_MANUAL.ja.md)** · **[English manual](docs/USER_MANUAL.en.md)** · [リリースノート](RELEASE_NOTES.md) · [MITライセンス](LICENSE.md)

## v1.3.0からv1.4.0への変更点

- **独立プロジェクト**　音源と写真、手元の動画だけで編集を始められます。新しい作品フォルダに `project.json` は不要です。MV Clip Prepの企画があれば、これまでどおりカットとテイク、指定音源を読み取ります。
- **写真を曲全体に配置**　独立プロジェクトで映像トラックが空のとき、「全自動配置」で時刻指定のない静止画をファイル名順に並べ、曲の長さに合わせて均等に配分します。
- **写真の切り替え時刻を調整**　隙間なく接する静止画の境界マーカーを左右にドラッグできます。前後2枚の合計時間、音源の位置、トランジションの種類と長さを保ちます。
- **8種類のカラープリセット**　「全体カラー」でMV Still Studioのレトロな色調を重ねられます。効き具合は0〜150。手動補正を残したまま比較でき、クリップごとの適用除外も使えます。GPU／CPUマークはプリセットの処理方式を示します。
- **プレビュー品質**　「自動」「高画質」「軽量」を追加しました。「自動」と「軽量」は負荷に応じて解像度、描画頻度の順で下げます。音源の速度と映像の効果は保ち、停止・コマ送り・PNG撮影はプロジェクト解像度で描画します。素材の単独プレビューから撮影するPNGもプロジェクト解像度になります。

**旧版でも作業する場合は、開く前に作品フォルダ全体を複製してください。** v1.3.0のPrep連携作品は元の企画と一緒に開けます。開くと自動保存されます。

| 作品と設定 | 保存形式 | v1.3.0での再開 |
| --- | --- | --- |
| Prep連携、カラープリセットなし | 8〜10（従来どおり） | 可 |
| 独立プロジェクト、カラープリセットなし | 11 | 不可 |
| カラープリセットを選択中（両方式共通） | 12 | 不可 |

プリセットを一時的にオフにした場合や効き具合を0にした場合も形式12です。「なし」に戻して保存すると、ほかの設定に応じた形式に戻ります。

## 音源と写真から1本のMVを作る

1. [公開版](https://cityedge.github.io/mv-clip-studio-web/)か、配布ZIPを展開したフォルダの [index.html](index.html) を開きます。「フォルダを開く」で、音源と写真を入れた新しい作品フォルダを選びます。
2. 画面上部の「独立プロジェクト」を確認します。使う曲の「音源に設定」を押し、「静止画」をオンにして「全自動配置」を押します。時刻付き動画が混ざる場合は「動画」「UP動画」をオフにします。静止画をダブルクリックすると「エフェクト」でパンやズームを設定できます。
3. 「境界」行でマーカーをドラッグして曲に合わせます。「出力」で画面と範囲を確認し「MP4を書き出す」を押します。静止画のみの場合、初期の画面は1920×1080です。
4. 「保存済み」を確認し、再開時は同じフォルダを選びます。編集は直下の `mv-clip-project.json`（通常は形式11、カラープリセットを選ぶと形式12）に保存します。Prep用の `project.json` は作りません。

初回にPrepの企画があれば、従来の連携機能が使えます。保存後は作品の種類が固定されます。詳しくはマニュアルの第3章をご覧ください。

個別に置く場合は「配置」またはドラッグを使います。時刻指定のない静止画は手動配置で1枚3秒です。

### 作品に合う版を選ぶ

| 手元の作品 | 使用する版 |
| --- | --- |
| 新規に音源と静止画・動画で作る | v1.4.0の独立プロジェクト |
| MV Clip Prep の `project.json` と生成した動画がある | v1.4.0。企画から本編・カットイン・指定音源を読み取ります |
| MV Clip Workflow v0.7.0 の作品、またはPrepの企画がない従来の編集 | **[固定版 v1.0.6 を開く](https://cityedge.github.io/mv-clip-studio-web/docs/v1.0.6/)** · [固定版の配布ZIP](https://github.com/cityedge/mv-clip-studio-web/releases/tag/v1.0.6) |
| 完成したMP4だけを拡大したい | この版の「アップスケール」をプロジェクトを開かずに使えます |

**English** · [Quick start](https://cityedge.github.io/mv-clip-studio-web/docs/manual.en.html#section-3) · [User manual](docs/USER_MANUAL.en.md) · [Legacy v1.0.6 for Workflow v0.7.0](https://cityedge.github.io/mv-clip-studio-web/docs/v1.0.6/)

![本編4カットを配置した画面。左にプレビュー、右にテイク一覧、下に動画、境界、音声のタイムライン](docs/screens/workspace.ja.png)

## MV Clip Prepの企画からMP4を書き出す

1. **アプリを開きます。** [公開版](https://cityedge.github.io/mv-clip-studio-web/)を開きます。オフラインで使う場合は `MV_Clip_Studio_Web_v1.4.0.zip` をすべて展開し、`index.html` をChromeまたはEdgeで開きます。アプリと作品は別のフォルダに置きます。
2. **素材を揃えます。** 手元のPrepフォルダに元の音源と `project.json` を残し、Driveから `renders`、`upscaled`、または使うMP4だけをコピーします。ZIPは展開し、生成時のファイル名を保ちます。
3. **「フォルダを開く」** で企画と素材がすべて入る作品フォルダを選び、読み書きを許可します。例の構成なら `Afterglow` を選びます。開くと編集ファイルが自動保存されます。
4. **「素材」で使う種類を確認し、「全自動配置」** を押します。フィルターはプロジェクトごとに保存されます。設定がない場合の動画表示は、読み込める「UP動画」が1件でもあれば「UP動画」のみ、それ以外は「動画」のみです。「音源」をオンにしておくと、未設定時にPrepの指定音源を使います。
5. **「本編／未配置」** で不足と採用テイクを確認します。カットインは手動でドラッグします。再生して音が出ることを確認し、必要に応じて「タイトル」で「全編に表示」をオンにします。
6. **「出力」** で解像度と範囲を確認し、「設定を検証」→「MP4を書き出す」と進みます。完成品は開いたフォルダの `exports/mv-clip-studio/` に入ります。「保存済み」を確認して閉じます。

```text
Afterglow/
├─ MV/
│  ├─ project.json
│  └─ audio/Afterglow.wav
├─ renders/C001_T01_LTX25_Intro.mp4
└─ upscaled/C001_T02_UP_FHD_LTX25_Intro.mp4
```

この例で「動画」「UP動画」の両方をオンにすると、C001 は T02 を先に試します。**全自動配置は表示中のファイル名順を末尾から**たどり、置けるテイクを本編1カットにつき1本採用します。設定済みの音源や配置済みの本編は維持します。結果をやり直すときは「更新」の前にUndoしてください。「更新」は素材を再走査してUndo履歴を消去します。

上部の「マニュアル」から[日本語版](docs/manual.ja.html)または[英語版](docs/manual.en.html)をオフラインで読めます。実行時にPython、Node.js、FFmpeg、サーバー、インターネット接続は不要です。素材を外部に送信しません。

## できること

- 動画1トラックを上下2段で表示し、位置・トリム・重複時の優先表示を編集。音源は1トラック・1ファイル。
- タイムスタンプ付き素材の「自動配置」と「全自動配置」。同名ダウンロードの番号付きファイル、静止画クリップにも対応。
- 波形、低速再生、コマ送り、配置ごとに記憶する試聴区間でリップシンク調整。
- メインプレビューの「拡大」または映像のダブルクリックで、ブラウザいっぱいに表示。再生・シーク・コマ送り・撮影ができ、Escで戻れます。
- プレビュー品質は「自動」「高画質」「軽量」の3段階。再生中の負荷に応じて解像度や描画頻度を調整し、一時停止・コマ送りでは原寸に戻します。カラープリセットの処理方式はGPU／CPUマークで確認できます。
- メインと「クリップの調整・設定」のカメラボタンで、再生中も表示フレームをプロジェクト解像度のPNG素材として保存。
- 「タイトル」タブで「全編に表示」をオンにすると、作品名や任意の文字を1行で表示できます。文字サイズは画面の短辺の3％が初期値です。解像度を変えると縁取り・影も文字と一緒に拡大・縮小します。
- フェード、白・黒・ボケ経由のフェード、4方向ワイプ、中央開き。隙間の静止フレーム補完。A–B–A／A–B–C–Aの挿入編集。
- 彩度（−100で白黒）・色合い・セピア・前段ソフト・ソフト・色温度・周辺減光・明るさ・ガンマ・コントラスト・左右反転。
- 「クリップの調整・設定」の **エフェクト** タブで、動画と静止画の明るさ・ソフト・彩度を時間に沿って変化させ、パンとズームを組み合わせられます。
- 音源と素材の一括移動、音源だけの同期補正、Undo／Redo。
- 「出力」の解像度は新規作品で「自動」です。作品の画面の形（独立作品は横長、Prep連携は企画の指定）に合う配置済み動画のうち、最も画素数の多い動画に合わせます。静止画は除きます。プリセットや手入力で解像度を固定できます。
- 黒帯／中央切り取り、H.264 CQP／VBR／CBR、AAC音声のMP4出力。
- MVの全長はクリップと位置補正後の音源の長い方。音源が長い場合は最終フレームで補完。出力タブで開始・終了を指定した部分書き出しも可能。
- CPU Video 2×による完成MP4のアップスケール。2倍／1080p／720pとシャープネス、音声の無再圧縮コピー。

## 保存と再開

**別バージョンを試す前に、素材を含めて作品フォルダを複製してください。** 同じフォルダを複数の版やタブで同時に編集しないでください。

編集は作品フォルダの`mv-clip-project.json`へ自動保存します。「保存済み」を確認してから閉じてください。再開時は同じ作品フォルダを選びます。アプリの配布フォルダと作品フォルダは分けて管理してください。

| 場所 | 内容 |
| --- | --- |
| `project.json` | Prep連携でのみ必要な企画。読み取り専用。MVフォルダ内でも検出 |
| `mv-clip-project.json` | 編集の正本。素材ファイル自体は含まない |
| `_mv-clip-studio/project.previous.json` | 直前の正常な保存。世代管理バックアップではない |
| `snapshots/` | カメラで撮影したPNG素材 |
| `exports/mv-clip-studio/` | 完成MP4。日時を付けて別名保存 |

Prep連携でプリセットを選んでいない場合、v1.3.0で導入したカラー設定、全体の拡大率またはトランジションを使うと形式10、従来のエフェクトがある場合は形式9、どちらもなければ形式8で保存します。形式9はv1.1.1以前では開けません。Prep連携作品の再開には対応するPrepの企画が必要です。旧版の白黒設定（`color.mono`）を含む編集は読み込めません。詳しくはマニュアルの第4章と第7章をご覧ください。MV Still Studioデスクトップ版のDB／`.mvproj`とは別形式です。

## 対応条件と制限

主な検証環境はWindowsのデスクトップ版Chrome／Edgeです。フォルダの読み書きAPI、Canvas、WebCodecsを使用します。Safari／Firefox／モバイルは正式な動作確認対象ではありません。使える出力解像度・コーデック設定はブラウザと端末によります。

編集用MP4はH.264を中心に検証しています。拡張子だけで全コーデックを保証しません。3本の全長ブロックが同時に重なる配置、マルチ音源ミックス、時間ごとに変わる字幕、トランジションの重複は対象外です。タイトルを表示すると映像を再エンコードします。指定したフォントが端末にない場合は代替フォントで描画します。

**編集のMP4出力**は指定した音源をAAC化し、クリップ内の音声は使いません。音源なしでは音声なしになります。**アップスケール**は完成MP4の音声を既定でコピーします。両者の音声処理は異なります。

アップスケールはCFRのSDR動画・映像1トラック／音声最大1トラックが対象です。音声コピーは非fragment・自己完結MP4・映像開始0を条件とし、AAC／Opusで検証しています。未対応の場合は自動再圧縮せず停止します。詳しい条件、保存復旧、エラー対応は[マニュアル](docs/manual.ja.html)を参照してください。

## 配布・ライセンス・開発

アプリ本体はMIT（Copyright © 2026 cityedge）。第三者ライブラリには別の条件が適用されます。[第三者通知](THIRD_PARTY_NOTICES.md)を参照してください。アプリを再配布するときは、ライセンス・通知と対応ソースの入手経路も保持します。

[GitHubリリース](https://github.com/cityedge/mv-clip-studio-web/releases/tag/v1.4.0)にはアプリZIP、[チェックサム](https://github.com/cityedge/mv-clip-studio-web/releases/download/v1.4.0/SHA256SUMS.txt)、リリースノート、[対応ソースZIP](https://github.com/cityedge/mv-clip-studio-web/releases/download/v1.4.0/browser-media-io-sources-0.8.1.zip)があります。通常はアプリZIPだけで利用できます。

開発者向けの資料は[構成と実装](ARCHITECTURE.md) · [公開手順と検証](RELEASING.md)です。不具合報告にはアプリ版、OS／ブラウザ版、再現操作、表示されたエラー、入力の形式・解像度・fpsを添えてください。非公開の作品や音源を添付する必要はありません。

## English quick start

1. [Open the editor](https://cityedge.github.io/mv-clip-studio-web/) in Chrome or Edge. For offline use, extract the **entire app ZIP** and open `index.html` in desktop Chrome or Edge on Windows. Switch to **English** at the top. Processing stays local and works offline.
2. Choose **Open folder** and grant read/write access. For standalone editing, put music and photos or videos in a new folder. For Prep, keep the original plan and soundtrack together, then add the extracted `renders` or `upscaled` folder or just the MP4s. Keep their filenames.
3. Select the soundtrack with **Use audio**. For a photo MV, enable **Image**, turn off both video filters and click **Auto-place all** on an empty timeline. For Prep, choose your video filters and click **Auto-place all** to place one take per main cut. Add cut-ins manually.
4. In **Output**, check the canvas and range. Click **Check settings**, then **Export MP4**. Look in `exports/mv-clip-studio/`. Export uses the selected soundtrack only. Without one the result is silent. **Upscale** can also process an existing MP4 without a project and copies its audio by default.
5. Wait for **Saved**. Always reopen the same folder. The editor saves on open. Back up the whole folder before trying another version. **Refresh** clears Undo history. Older edits with `color.mono` cannot be loaded directly.

**New since v1.3.0**

Start a standalone project with a folder of music, photos and videos. MV Clip Prep projects still open with their original plan. In an empty standalone timeline, **Auto-place all** can distribute untimed photos across the song. Drag a cut between adjacent stills to change the timing while keeping the transition.

**Global color** adds eight adjustable retro presets and a GPU/CPU indicator for preset processing. **Auto**, **High** and **Light** control playback quality. Auto and Light reduce rendering work under load while keeping effects and audio timing. Paused frames, frame steps and PNG snapshots use the project resolution, including snapshots of individual source files.

Back up the folder before opening it. The editor saves automatically. Without a color preset, linked Prep projects retain formats 8–10 and standalone projects use format 11. Selecting a preset uses format 12 even if disabled or set to zero. Choose **None** to remove it. Versions through v1.3.0 cannot open formats 11 or 12.

See the [English manual](docs/USER_MANUAL.en.md) for detailed instructions, recovery and limitations. The app is MIT licensed. See [third-party notices](THIRD_PARTY_NOTICES.md) for dependencies.
