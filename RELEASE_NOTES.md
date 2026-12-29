# MV Clip Studio Web v1.5.0

## v1.4.0からの変更点

- **8種類から6分類22種類へ**　従来のレトロ8種類に、ティール＆オレンジ、銀残し風、パステル調、クラシック映画、赤だけを残すなど14種類を追加しました。
- **全体とクリップに「プリセット」タブ**　基本カラーとプリセットを別々にオン・オフできます。クリップでは「全体設定に従う」「なし」または個別の色調を選びます。例えば全編にティール＆オレンジを使い、回想の場面だけ白黒にできます。
- **詳細調整**　22種類すべてで、彩度、コントラスト、明暗別のRGB、レベル補正、トーンカーブなどを編集できます。変更はプレビューとMP4に反映され、作品に保存されます。
- **ユーザープリセット**　調整した色調を全体・クリップのどちらからでも登録し、別作品でも使えます。上書き、名前の変更、削除に対応しました。作品には適用した値を保存するため、登録のないブラウザでも色調を再現できます。
- **設定とJSONの移行**　歯車の「設定」で、ユーザープリセットと基本設定（表示言語・プレビュー品質・プレビュー幅）を選んで移せます。同名で内容も同じなら自動スキップ、内容が違えば別名追加・上書き・スキップを選べます。初期選択は別名追加です。

### 最初に確認すること

**旧版でも作業する場合は、開く前に作品フォルダを複製してください。** 編集内容は自動保存されます。形式13・14はv1.4.0以前では開けません。v1.4.0の作品は、従来の全体カラーの無効化や適用除外を反映して読み込みます。

- 全体かクリップにプリセットの詳細変更が残ると形式14です。オフや効き具合0でも変更値を保持します。
- 詳細変更がなく、新しい色調、クリップごとの指定（「なし」を含む）、全体プリセットを残した基本カラーの無効化・適用除外を使うと形式13です。
- 従来の全体プリセットのみなら形式12、プリセット指定のない独立作品は形式11、同じくPrep連携作品は形式8〜10です。
- 登録一覧はブラウザのプロファイル・配信元ごとに保存されます。PCやブラウザを変える前、サイトデータを消す前に「設定」でJSONを書き出してください。作品フォルダは別途保管してください。

オフラインではアプリZIPをすべて展開し、Windows版ChromeまたはEdgeで `index.html` を開きます。日英マニュアルの第7章に色調の作例と設定の移行手順があります。MV Clip Workflow v0.7.0の作品には[固定版 v1.0.6](https://cityedge.github.io/mv-clip-studio-web/docs/v1.0.6/)をお使いください。

## What's new since v1.4.0

- Choose from **22 looks in six groups**, including all eight original looks and 14 additions such as Teal & Orange, Bleach Bypass and Pastel.
- Open **Presets** in the upper-right pane or in **Clip adjustments & settings**. A clip can follow the global preset, use no preset or replace it with a different look. Basic color and presets have independent switches.
- Fine-tune saturation, contrast, RGB by tonal range, levels and curves. Save a look from either tab and reuse it across projects. Rename, overwrite or delete saved presets without changing the colors already applied to a project.
- Open **Settings** to transfer user presets, app preferences or both as JSON. Preferences include language, preview quality and preview width. Identical names and settings are skipped. For conflicting names, keep both under different names by default, overwrite or skip.

**Back up your folder before opening it if you still use v1.4.0.** The editor saves automatically. New looks, clip overrides and basic color exclusions with a global preset use format 13. Custom preset details use format 14. Versions through v1.4.0 cannot open these two formats. Compatible global presets use format 12. Without presets or overrides, linked Prep projects retain formats 8–10 and standalone projects use format 11.

User presets belong to the browser profile and site origin. Export them before switching browsers or clearing site data. Applied settings are stored in each project. Keep a separate copy of the project folder and media. For offline use, extract the whole app ZIP and open `index.html` in Chrome or Edge on Windows.

## 対応範囲と制限

- Windowsデスクトップ版Chrome／Edgeを検証対象とします。Safari／Firefox／モバイルは未検証です。
- 編集用動画はH.264 MP4を中心に検証。画像はPNG／JPEG／WebP／BMP、音源はWAV／MP3。
- 同時に3本の全長ブロックが重なる配置、複数音源のミックス、時間ごとに切り替わる字幕、重複するトランジションは対象外です。
- 編集の出力ではクリップ内音声を使いません。アップスケールの音声コピーとは異なる仕様です。
- アップスケールはCFR／SDR、映像1・音声最大1トラック。コピー可能なMP4構造には条件があります。
- 出力設定の対応可否は端末依存です。4GB超出力や高解像度長尺の完走を全環境で確認したものではありません。

## 配布セット

- `MV_Clip_Studio_Web_v1.5.0.zip`　正式版アプリ、マニュアル、通知・ライセンス。
- `browser-media-io-sources-0.8.1.zip`　同梱メディアライブラリの対応ソース。通常利用では不要。
- `SHA256SUMS.txt`　配布ZIPのSHA-256。
- `RELEASE_NOTES.md`　このリリースノート。

本体の独自コードはMIT、同梱ライブラリはそれぞれのライセンスです。詳細はアプリZIP内の`THIRD_PARTY_NOTICES.md`を参照してください。

## 過去のリリース

以下は各版の公開当時の仕様です。現行版での再開条件は冒頭の「最初に確認すること」を参照してください。

### v1.4.0の主な変更点

- Prepの企画がないフォルダで編集・保存・再開できる独立プロジェクトに対応しました。
- 静止画の均等配置と境界ドラッグ、全体カラーのレトロ8種類、GPU／CPUの処理表示、プレビュー品質の切り替えを追加しました。
- [v1.4.0の配布物とリリースノート](https://github.com/cityedge/mv-clip-studio-web/releases/tag/v1.4.0)

### v1.3.0の主な変更点

- 編集内容を保った通常動画とUP動画の一括差し替え。素材更新時のサムネイル表示を修正。
- 全体カラーと適用除外、色合いと前段ソフト、補正前との比較、前クリップからのカラーコピー。
- 境界の「ここで切り替え」、白経由フェード、黒経由フェード、中央開き、全体の拡大率。

[当時のリリースノートと配布物](https://github.com/cityedge/mv-clip-studio-web/releases/tag/v1.3.0)

### v1.2.0の主な変更点

- クリップごとに明るさ・ソフト・彩度を時間に沿って変化させ、パンとズームを設定できる「エフェクト」を追加しました。エフェクトを使う作品の保存形式は9です。
- 境界のCtrl＋クリックによるフェード設定・遷移解除、青色の遷移表示、タイムラインのクリアに対応しました。
- 素材フィルターの選択を作品に保存し、UP動画の判定に `UP_FHD2` と `UP_720P` を追加しました。

### v1.1.1の主な変更点

- **UP動画を優先表示**　フォルダを開くと、読み込めるUP動画が1件でもあれば「UP動画」をオン、「動画」をオフにします。UP動画がない場合は通常の動画を表示します。「更新」では選択したフィルターを維持します。
- **不足分だけ通常動画で補う**　まず「UP動画」で「全自動配置」を押し、次に「動画」もオンにしてもう一度実行します。配置済みの本編は維持されます。
- **新規作品の解像度は「自動」**　Prepの横長・縦長・正方形に合う配置済み動画から、画素数が最も多い動画の寸法を採用します。静止画や未配置の動画は除きます。該当する動画がないときはPrepの基本解像度を使います。v1.1.0で保存した作品は保存時のサイズで固定され、出力タブから「自動」に変更できます。
- **出力タブを整理**　「素材から取得」と素材選択欄を削除しました。横長896×512、縦長512×896、正方形640×640と1440×1440、1920×1920、横・縦のWQHD（2560×1440、1440×2560）を追加しました。4K（3840×2160）は「カスタム」で設定できます。

#### 最初に確認すること

**編集にはMV Clip Prepの `project.json` が必要です。** 保存形式は8のままです。作品を開くと自動保存されるため、切り替え前にフォルダ全体をバックアップしてください。MV Clip Workflow v0.7.0の作品には[固定版 v1.0.6](https://cityedge.github.io/mv-clip-studio-web/docs/v1.0.6/)をお使いください。

オフラインで使う場合は `MV_Clip_Studio_Web_v1.1.1.zip` をすべて展開し、Windows版ChromeまたはEdgeで `index.html` を開きます。日英のマニュアルを同梱しています。

### English release notes for v1.1.1

- Opening a project selects **Upscaled** when at least one usable upscaled video is available. Otherwise it selects **Video**. Refresh keeps your selection. Run **Auto-place all** with upscaled videos first, then enable regular videos and run it again to fill missing main cuts.
- New projects use **Auto** resolution. The canvas follows the placed video with the most pixels matching the Prep shape (landscape, portrait or square). Still images and unplaced assets are excluded. With no matching video, the Prep base size applies. Existing projects keep their saved size until you choose Auto.
- The Output tab replaces the asset size picker with more presets. Choose 896×512, 512×896, 640×640, 1440×1440, 1920×1920, 2560×1440 or 1440×2560. For 4K, enter 3840×2160 under **Custom**.

Editing requires the original MV Clip Prep `project.json`. The editor still uses save format 8 and saves on open. Back up your project before upgrading. For Workflow v0.7.0, use [v1.0.6](https://cityedge.github.io/mv-clip-studio-web/docs/v1.0.6/). Extract the entire app ZIP and open `index.html` in desktop Chrome or Edge on Windows.

### v1.1.0の主な変更点

MV Clip Prep で用意した企画を開き、生成したテイクを選び、1曲のMVを書き出せるようになりました。**編集にはPrepの `project.json` が必要です。** MV Clip Workflow v0.7.0 の作品と、企画のない従来の編集には [固定版 v1.0.6](https://cityedge.github.io/mv-clip-studio-web/docs/v1.0.6/) または [固定版ZIP](https://github.com/cityedge/mv-clip-studio-web/releases/tag/v1.0.6) をお使いください。

#### 最初に確認すること

- アプリZIPをすべて展開し、WindowsのChrome／Edgeで `index.html` を開きます。詳細はアプリの「マニュアル」からオフラインで読めます。
- 手元のPrepフォルダに `renders`、`upscaled` または必要なMP4を追加します。Drive全体のダウンロードは不要です。企画、元の音源、生成動画がすべて入る作品フォルダを開きます。
- **別の版で開く前に、作品フォルダを丸ごと複製してください。** 開いた時点で編集を自動保存します。企画は読み取り専用です。再開時は同じ階層を選びます。
- 編集の保存形式は8です。PrepのプロジェクトIDを記録し、別作品の企画と組み合わせた場合は読み込みを止めます。旧版の白黒設定（`color.mono`）が残る作品は開けません。マニュアル第7章をご覧ください。

#### 生成したテイクの選択

- 「本編／未配置」からカット一覧を開き、未配置の本編、動画の不足、採用中のテイクを確認できます。「全自動配置」は表示中の素材をファイル名の逆順で試し、本編1カットにつき1テイクを配置します。カットインは手動で配置します。
- 「UP動画」はファイル名に `UP_FHD` または `UP_WQHD` を含むMP4です。新しいテイクを追加して「更新」しても、配置済みの映像は維持します。「更新」でUndo履歴はリセットされます。
- 音源が未設定で「音源」がオンならPrepの指定音源を使います。指定ファイルが見つからない場合は手動で選択できます。
- `thumbnails`、`progress`、`stems` の直下を素材から除外します。参照画像や差し替え画像、WebP・BMPも利用できます。

#### 仕上げとプレビュー

- ダブルクリックまたは「拡大」で映像を大きく表示し、再生、シーク、コマ送り、PNG撮影ができます。Escで同じ位置から編集に戻れます。
- タイムラインでシークすると、その位置で見えるクリップを選択します。Alt＋←／→や「適用して前へ」「適用して次へ」で、実際に映る順に移動できます。位置の交換には「スワップ」とドラッグを使います。
- ガンマと彩度（−100で白黒）を追加しました。色温度は±150まで調整でき、自動測定とスポイトを使って別のカットと比較できます。
- 「タイトル」で全編に1行の文字を表示できます。初期状態はオフ、文字は作品名、左と上から各4％、サイズは短辺の3％、文字色は #FFFFC0、縁取りは文字サイズの6.25％、影はなしです。ピクセル指定のタイトルは保存時の解像度から換算します。表示を有効にすると映像を再エンコードします。

### English release notes for v1.1.0

**Editing requires the original MV Clip Prep `project.json`.** Keep using [v1.0.6](https://cityedge.github.io/mv-clip-studio-web/docs/v1.0.6/) for Workflow v0.7.0 and legacy projects without a plan. Back up the entire project before switching versions. The editor saves on open. Format 8 now stores the Prep ID and rejects a mismatched plan. Edits containing the old Monochrome setting (`color.mono`) cannot open directly. See chapter 7 of the manual.

1. Extract the whole app ZIP and open `index.html` in Windows desktop Chrome or Edge. Copy `renders`, `upscaled` or individual MP4s into your local Prep project. Open the folder containing one plan, the audio and the videos. Reopen the same folder to resume.
2. Choose **Video** or **Upscaled**. With **Audio** enabled, **Auto-place all** uses the designated soundtrack if unset. It tries visible files in reverse filename order and takes one video per main cut. Check the cut list and add cut-ins manually. **Refresh** keeps existing placements and clears Undo history.
3. Use the expanded preview and PNG snapshots, move between visible clips, and compare color temperature using Auto or the eyedropper. Gamma and Saturation are available. Set Saturation to −100 for monochrome.
4. **Title** can show one line throughout the video. It starts off and uses 3% of the short edge by default. Visible titles require re-encoding. Check the soundtrack before exporting. The editor ignores clip audio. Standalone upscaling copies the input audio by default.

Open **Manual** for the illustrated offline guide. See the distribution list below for the app ZIP, companion sources and checksums.

### v1.0.6　Colab向けの初期解像度

2026-12-13

新規作品の「出力」→「プロジェクトの画面」は「カスタム」896×512で始まります。保存済みの作品は以前の解像度で開きます。保存形式は8のままです。

**Version 1.0.6** sets the initial canvas for new projects to **Custom · 896×512** for Colab clips. Existing projects retain their saved resolution. The project format remains 8.

### v1.0.5　全自動配置と出力設定

- 素材タブの「更新」の右に「全自動配置」を追加しました。表示中の一覧を下から順に1回だけ処理し、「自動配置」が有効な未使用の動画・静止画を並べます。同じ開始位置の別テイクや3本重複など、置けない候補は飛ばして次へ進みます。
- 音源が未設定なら、一覧の最初の利用可能な音源を1曲だけ設定します。設定済みの音源は維持します。クリップと音源をまとめて1回のUndoで戻せます。
- 「素材から取得」を「プロジェクトの画面」の最上部へ移動し、解像度の候補を動画だけに絞りました。動画がない場合もプリセットや数値入力を使えます。
- 新規プロジェクトの音声はAAC 192 kbpsが初期値です。保存済みのビットレートは維持します。出力名の先頭には拡張子を除いた音源名を使い、使えない場合は「MV」にします。手入力した名前は音源を変更しても保持します。

保存形式はv1.0.4と同じ8です。旧形式1〜7も読み込めます。v1.0.4で出力名の先頭が「MV」だった場合は、音源名を使う初期設定として扱います。「MV」に固定する場合は、音源の設定後に「MV」と入力してください。

**Version 1.0.5** adds **Auto-place all** beside **Refresh**. It places unused timestamped assets in the filtered list from bottom to top, skips conflicts and selects the first available listed soundtrack only if none is set. One Undo reverses the batch.

**Use asset size** now lists only videos and appears first under **Project canvas**. New projects default to AAC at 192 kbps. Existing bitrate settings are kept. The filename prefix follows the soundtrack name without its extension and falls back to MV. An existing MV prefix from v1.0.4 is treated as automatic. Enter MV again after selecting a soundtrack to keep it fixed. The project format remains 8, with support for reading formats 1–7.

### v1.0.4：MV全長と出力範囲

- 素材タイトル・種類フィルター・更新を1行へ集約。選択中の音源の設定ボタンを無効化。「保存」を「プロジェクトを保存」へ変更。
- MV全長は、クリップ終端と位置補正後の音源終端の長い方。音源が長い場合は最後に表示されるクリップのトリム後の最終フレームを、カラー・構図を保って補完。プレビューとMP4へ反映。
- 出力タブに全体／指定区間を追加。映像・音声を同じ時刻から書き出し、指定区間は保存・Undo／Redoに対応。範囲外の設定は書き出し前に通知。
- 保存形式8。旧形式1〜7は全体出力で復元。新しく保存した作品はv1.0.4以降で開く。

Version 1.0.4 compacts the asset header, disables the selected soundtrack's selection button and renames Save to Save project. Full MV duration follows the later visual/audio endpoint and holds the final trimmed, graded frame when music lasts longer. Output supports persisted custom intervals with matching video/audio offsets and Undo/Redo. Project format is now 8; formats 1–7 load with the Full range. Newly saved projects require v1.0.4 or later.

### v1.0.3：素材タブの整理

- 検索と種類ドロップダウンを廃止。「更新」と同じ行に静止画・動画・音源のチェックを置き、起動時は動画・音源を表示。
- ファイル名時刻を使うボタンを「自動配置」と表示。同じ編集フレームに全長開始位置を持つクリップがある場合は自動配置を拒否。手動ドラッグは可能。
- 使用中の素材を彩度・明るさを下げて表示。再利用でき、配置0件または音源選択解除で通常表示へ戻る。
- 見つからない素材の「登録を削除」を追加。全配置・関連境界・音源選択も解除し、Undo／Redoと保存再開へ反映。実ファイルは削除しない。

Version 1.0.3 adds Image/Video/Audio filters beside Refresh, with videos and audio enabled by default. Timestamp buttons say Auto-place and reject occupied full-start frames; manual dragging remains available. Used assets are desaturated but reusable. Missing assets can be removed together with their placements and soundtrack selection, with Undo/Redo and persistence. Files are not deleted; project format remains 7.

### v1.0.2：表示切替に基づく境界

- 重複区間全体ではなく、実際に映像が切り替わる位置に境界を表示。クリップが1フレームずれている場合も同じ判定を使う。
- トランジションをその切替位置の中心に配置。隙間は従来どおり中間。トリム・優先変更、プレビュー、MP4に共通の判定を適用する。
- モーダルで重複区間と切替・遷移中心を別々に表示。実際の切替がない組み合わせには境界を表示しない。
- 既存の遷移も開き直すと新しい中心へ移る。切替なし・競合・尺外の遷移は解除して通知し、配置・トリム・カラーを保持。更新直前JSONは通常の1世代バックアップに残す。保存形式は7のまま。

Version 1.0.2 places overlap boundary markers and transition centers at actual visible switches, including one-frame overhangs. Gap transitions still use the midpoint. Trim/priority edits, preview and MP4 share this calculation. Existing effects are recentered on open; effects with no switch or an invalid new span are removed with a warning, preserving clip edits and the previous-save backup. Project format remains 7.

### v1.0.1：クリップ操作とトリム

- 「このクリップを優先」と「クリップの調整・設定」をタイムラインの「スワップ」の右へ移動。「詳細・リップシンク」の名称を変更。
- タイムスタンプ付きクリップを、現在の音源位置を基準に戻す「タイムスタンプに合わせる」を追加。既存のトリム・カラー・静止画の長さを保持し、0秒以前の部分をカット。配置できない場合は変更しない。
- クリップ調整モーダルに先頭・末尾のトリム用アンカーを追加。ドラッグと1／5フレームのキー操作に対応。
- トリム・位置・カラーを同じ草案に保持し、適用／キャンセル、Undo／Redo、保存・復元へ反映。遷移との競合も適用前に検証する。

Version 1.0.1 groups clip actions beside Swap, renames the adjustments button, adds timestamp realignment for existing clips, and adds head/tail trim anchors in the clip dialog. Trims survive subsequent moves and color edits. Apply commits the combined draft as one undoable edit. Project format remains 7.

### 初の公開版

Colabなどで生成した短い動画と静止画を、1つの音源に合わせて編集するローカルブラウザアプリです。WindowsのChrome／Edgeで、ZIPを展開して`index.html`を開くだけで利用できます。

- プロジェクトフォルダから素材をまとめて復元。自動保存、前回保存の控え、Undo／Redo。
- 2段で表示する1本の動画トラック。位置調整、トリム、スワップ、タイムスタンプ付きファイルの配置。
- 波形と低速ループ再生によるリップシンク調整。配置ごとの試聴区間の保存。
- A–B–A／A–B–C–Aの境界編集、隙間の静止フレーム補完、フェード、4方向ワイプ、ボケ経由フェード。
- カラー調整と左右反転。音源と素材の一括移動、音源だけの同期補正。
- プロジェクト解像度、黒帯／中央切り取り、条件付き無再圧縮結合、CQP／VBR／CBRのMP4出力。
- CPU Video 2×による完成動画のアップスケール。音声コピーが既定で、AAC変換は明示的に選択。
- 日英UI、ツールチップ、日英の詳細ユーザーマニュアル（オフラインHTMLとMarkdown）。

### v1.0.0：v0.11.1からの変更

アプリの表示をv1.0.0へ更新し、MITライセンス、第三者通知、README、詳細マニュアル、公開手順を整備しました。アプリから現在の言語のマニュアルを開けます。編集・音声・映像処理の仕様変更はありません。

保存形式は引き続き7です。v0.11.1の作品はフォルダを開いて再開できます。更新前には素材を含む作品フォルダをバックアップしてください。アプリの展開先を更新しても、別に保存した作品フォルダはそのまま使えます。Undo履歴は起動をまたいで復元しません。
