# MV Clip Studio Web v1.3.0

**[ブラウザで開く · Open editor](https://cityedge.github.io/mv-clip-studio-web/)** · [v1.3.0 ZIP](https://github.com/cityedge/mv-clip-studio-web/releases/download/v1.3.0/MV_Clip_Studio_Web_v1.3.0.zip) · [GitHub Release](https://github.com/cityedge/mv-clip-studio-web/releases/tag/v1.3.0)

MV Clip Prep で計画したカットに生成動画を並べ、1曲のMVに仕上げるブラウザ編集アプリです。Windows版のChrome／Edgeで動作します。編集・保存・MP4書き出しは手元のPCで完結します。

**[日本語マニュアル](docs/USER_MANUAL.ja.md)** · **[English manual](docs/USER_MANUAL.en.md)** · [リリースノート](RELEASE_NOTES.md) · [MITライセンス](LICENSE.md)

## v1.2.0からv1.3.0への変更点

- **通常動画とUP動画の一括差し替え**　通常動画で編集し、完成前に同じテイクのUP動画に切り替えられます。逆方向も可能です。「更新」で素材を読み込み、タイムラインの「一括差し替え」で変更先と見送り理由を確認します。位置・トリム・優先順位・カラー・エフェクト・試聴区間・境界を維持します。
- **全体カラーと個別補正**　作品全体に共通の色調を重ね、特定の配置だけ除外できます。色合い・前段ソフト、補正前との比較、前のクリップからのカラーコピーを追加しました。
- **境界の編集**　「ここで切り替え」でシーク位置に前後のトリムを揃えます。片側だけの操作も可能です。白経由フェード、黒経由フェード、中央開きの3種類を追加しました。
- **全体の拡大率**　「出力」で100〜110％を0.1％刻みで指定できます。タイトルと出力寸法を保ちながら、映像の端に焼き込まれた細い黒帯を隠せます。
- **素材更新時の修正**　素材一覧とタイムラインを再描画してから古いサムネイルを解放するようにしました。

**旧版でも作業する場合は、開く前に作品フォルダ全体を複製してください。** v1.2.0の作品を開けます。新しいカラー設定、100％以外の全体拡大率、新しいトランジションを保存すると形式10になり、v1.2.0以前では開けません。差し替えとトリムだけでは形式10になりません。

### 作品に合う版を選ぶ

| 手元の作品 | 使用する版 |
| --- | --- |
| MV Clip Prep の `project.json` と生成した動画がある | v1.3.0。企画から本編・カットイン・指定音源を読み取ります |
| MV Clip Workflow v0.7.0 の作品、またはPrepの企画がない従来の編集 | **[固定版 v1.0.6 を開く](https://cityedge.github.io/mv-clip-studio-web/docs/v1.0.6/)** · [固定版の配布ZIP](https://github.com/cityedge/mv-clip-studio-web/releases/tag/v1.0.6) |
| 完成したMP4だけを拡大したい | この版の「アップスケール」をプロジェクトを開かずに使えます |

For a new project, start with the local MV Clip Prep folder containing `project.json`. For Workflow v0.7.0 or an older project without that file, use [v1.0.6](https://cityedge.github.io/mv-clip-studio-web/docs/v1.0.6/). See the English quick start below.

![本編4カットを配置した画面。左にプレビュー、右にテイク一覧、下に動画、境界、音声のタイムライン](docs/screens/workspace.ja.png)

## 最初のMP4を書き出す

1. **アプリを開きます。** [公開版](https://cityedge.github.io/mv-clip-studio-web/)を開きます。オフラインで使う場合は `MV_Clip_Studio_Web_v1.3.0.zip` をすべて展開し、`index.html` をChromeまたはEdgeで開きます。アプリと作品は別のフォルダに置きます。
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
- メインと「クリップの調整・設定」のカメラボタンで、表示中のフレームをPNGの静止画素材として保存。
- 「タイトル」タブで「全編に表示」をオンにすると、作品名や任意の文字を1行で表示できます。文字サイズは画面の短辺の3％が初期値です。解像度を変えると縁取り・影も文字と一緒に拡大・縮小します。
- フェード、白・黒・ボケ経由のフェード、4方向ワイプ、中央開き。隙間の静止フレーム補完。A–B–A／A–B–C–Aの挿入編集。
- 彩度（−100で白黒）・色合い・セピア・前段ソフト・ソフト・色温度・周辺減光・明るさ・ガンマ・コントラスト・左右反転。
- 「クリップの調整・設定」の **エフェクト** タブで、動画と静止画の明るさ・ソフト・彩度を時間に沿って変化させ、パンとズームを組み合わせられます。
- 音源と素材の一括移動、音源だけの同期補正、Undo／Redo。
- 「出力」の解像度は新規作品で「自動」です。Prepの画面の形に合う配置済み動画のうち、最も画素数の多い動画に合わせます。静止画は除きます。プリセットや手入力で解像度を固定できます。
- 黒帯／中央切り取り、H.264 CQP／VBR／CBR、AAC音声のMP4出力。
- MVの全長はクリップと位置補正後の音源の長い方。音源が長い場合は最終フレームで補完。出力タブで開始・終了を指定した部分書き出しも可能。
- CPU Video 2×による完成MP4のアップスケール。2倍／1080p／720pとシャープネス、音声の無再圧縮コピー。

## 保存と再開

**別バージョンを試す前に、素材を含めて作品フォルダを複製してください。** 同じフォルダを複数の版やタブで同時に編集しないでください。

編集は作品フォルダの`mv-clip-project.json`へ自動保存します。「保存済み」を確認してから閉じてください。再開時は同じ作品フォルダを選びます。アプリの配布フォルダと作品フォルダは分けて管理してください。

| 場所 | 内容 |
| --- | --- |
| `project.json` | MV Clip Prep の企画。読み取り専用。MVフォルダ内でも検出 |
| `mv-clip-project.json` | 編集の正本。素材ファイル自体は含まない |
| `_mv-clip-studio/project.previous.json` | 直前の正常な保存。世代管理バックアップではない |
| `snapshots/` | カメラで撮影したPNG素材 |
| `exports/mv-clip-studio/` | 完成MP4。日時を付けて別名保存 |

v1.3.0の新しいカラー設定、全体の拡大率または新しいトランジションを使うと形式10、従来のエフェクトがある場合は形式9、どちらもなければ形式8で保存します。形式9はv1.1.1以前では開けません。再開には対応するPrepの企画が必要です。旧版の白黒設定（`color.mono`）を含む編集は読み込めません。詳しくはマニュアルの第4章と第7章をご覧ください。MV Still Studioデスクトップ版のDB／`.mvproj`とは別形式です。

## 対応条件と制限

主な検証環境はWindowsのデスクトップ版Chrome／Edgeです。フォルダの読み書きAPI、Canvas、WebCodecsを使用します。Safari／Firefox／モバイルは正式な動作確認対象ではありません。使える出力解像度・コーデック設定はブラウザと端末によります。

編集用MP4はH.264を中心に検証しています。拡張子だけで全コーデックを保証しません。3本の全長ブロックが同時に重なる配置、マルチ音源ミックス、時間ごとに変わる字幕、トランジションの重複は対象外です。タイトルを表示すると映像を再エンコードします。指定したフォントが端末にない場合は代替フォントで描画します。

**編集のMP4出力**は指定した音源をAAC化し、クリップ内の音声は使いません。音源なしでは音声なしになります。**アップスケール**は完成MP4の音声を既定でコピーします。両者の音声処理は異なります。

アップスケールはCFRのSDR動画・映像1トラック／音声最大1トラックが対象です。音声コピーは非fragment・自己完結MP4・映像開始0を条件とし、AAC／Opusで検証しています。未対応の場合は自動再圧縮せず停止します。詳しい条件、保存復旧、エラー対応は[マニュアル](docs/manual.ja.html)を参照してください。

## 配布・ライセンス・開発

アプリ本体はMIT（Copyright © 2026 cityedge）。第三者ライブラリには別の条件が適用されます。[第三者通知](THIRD_PARTY_NOTICES.md)を参照してください。アプリを再配布するときは、ライセンス・通知と対応ソースの入手経路も保持します。

公開用の同一セットに、アプリZIP、チェックサム、リリースノート、`browser-media-io-sources-0.8.1.zip`を用意しています。対応ソースZIPは通常のアプリ利用には不要です。

開発者向けの資料は[構成と実装](ARCHITECTURE.md) · [公開手順と検証](RELEASING.md)です。不具合報告にはアプリ版、OS／ブラウザ版、再現操作、表示されたエラー、入力の形式・解像度・fpsを添えてください。非公開の作品や音源を添付する必要はありません。

## English quick start

1. [Open the editor](https://cityedge.github.io/mv-clip-studio-web/) in Chrome or Edge. For offline use, extract the **entire app ZIP** and open `index.html` in desktop Chrome or Edge on Windows. Switch to **English** at the top. Processing stays local and works offline.
2. Keep the original Prep plan and audio together. Copy the extracted `renders` or `upscaled` folder, or just the MP4s, into the project. Keep their filenames. **Open folder** and grant read/write access to the folder containing one plan and all media. In the example above, choose `Afterglow`.
3. The editor remembers all four asset filters per project. With no saved selection, the video filter defaults to **Upscaled** if any upscaled video is usable, otherwise **Video**. Leave **Audio** on and click **Auto-place all**. It tries visible files in reverse filename order, places one take per main cut and uses the designated soundtrack if unset. Check the main cut count, add cut-ins manually and listen before exporting.
4. In **Output**, check the canvas and range. Click **Check settings**, then **Export MP4**. Look in `exports/mv-clip-studio/`. Export uses the selected soundtrack only. Without one the result is silent. **Upscale** can also process an existing MP4 without a project and copies its audio by default.
5. Wait for **Saved**. Always reopen the same folder. The editor saves on open. Back up the whole folder before trying another version. **Refresh** clears Undo history. Older edits with `color.mono` cannot be loaded directly.

**New in v1.3.0**　Use **Replace videos** to switch between originals and upscaled versions of the same take while keeping your edits. Apply **Global color** with per-clip exclusions, adjust hue and fine soft focus, compare grades and copy the previous clip’s colors. In the boundary editor, use **Switch here** to trim at the playhead. Try **Fade through white**, **Fade through black** or **Center open**. **Overall zoom** crops thin borders without resizing the title. Asset refresh now keeps old thumbnails available until the new view is ready.

Back up your project before opening it. The new color settings, overall zoom above 100% and new transitions require format 10, which v1.2.0 and earlier cannot open. Without them, the editor saves format 9 for clip effects or format 8 otherwise.

See the [English manual](docs/USER_MANUAL.en.md) for detailed instructions, recovery and limitations. The app is MIT licensed. See [third-party notices](THIRD_PARTY_NOTICES.md) for dependencies.
