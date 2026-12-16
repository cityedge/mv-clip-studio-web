# MV Clip Studio Web v1.0.6

2026-12-13

## v1.0.6　Colab向けの初期解像度

新規作品の「出力」→「プロジェクトの画面」は「カスタム」896×512で始まります。保存済みの作品は以前の解像度で開きます。保存形式は8のままです。

**Version 1.0.6** sets the initial canvas for new projects to **Custom · 896×512** for Colab clips. Existing projects retain their saved resolution. The project format remains 8.

## v1.0.5　全自動配置と出力設定

- 素材タブの「更新」の右に「全自動配置」を追加しました。表示中の一覧を下から順に1回だけ処理し、「自動配置」が有効な未使用の動画・静止画を並べます。同じ開始位置の別テイクや3本重複など、置けない候補は飛ばして次へ進みます。
- 音源が未設定なら、一覧の最初の利用可能な音源を1曲だけ設定します。設定済みの音源は維持します。クリップと音源をまとめて1回のUndoで戻せます。
- 「素材から取得」を「プロジェクトの画面」の最上部へ移動し、解像度の候補を動画だけに絞りました。動画がない場合もプリセットや数値入力を使えます。
- 新規プロジェクトの音声はAAC 192 kbpsが初期値です。保存済みのビットレートは維持します。出力名の先頭には拡張子を除いた音源名を使い、使えない場合は「MV」にします。手入力した名前は音源を変更しても保持します。

保存形式はv1.0.4と同じ8です。旧形式1〜7も読み込めます。v1.0.4で出力名の先頭が「MV」だった場合は、音源名を使う初期設定として扱います。「MV」に固定する場合は、音源の設定後に「MV」と入力してください。

**Version 1.0.5** adds **Auto-place all** beside **Refresh**. It places unused timestamped assets in the filtered list from bottom to top, skips conflicts and selects the first available listed soundtrack only if none is set. One Undo reverses the batch.

**Use asset size** now lists only videos and appears first under **Project canvas**. New projects default to AAC at 192 kbps. Existing bitrate settings are kept. The filename prefix follows the soundtrack name without its extension and falls back to MV. An existing MV prefix from v1.0.4 is treated as automatic. Enter MV again after selecting a soundtrack to keep it fixed. The project format remains 8, with support for reading formats 1–7.

## v1.0.4：MV全長と出力範囲

- 素材タイトル・種類フィルター・更新を1行へ集約。選択中の音源の設定ボタンを無効化。「保存」を「プロジェクトを保存」へ変更。
- MV全長は、クリップ終端と位置補正後の音源終端の長い方。音源が長い場合は最後に表示されるクリップのトリム後の最終フレームを、カラー・構図を保って補完。プレビューとMP4へ反映。
- 出力タブに全体／指定区間を追加。映像・音声を同じ時刻から書き出し、指定区間は保存・Undo／Redoに対応。範囲外の設定は書き出し前に通知。
- 保存形式8。旧形式1〜7は全体出力で復元。新しく保存した作品はv1.0.4以降で開く。

Version 1.0.4 compacts the asset header, disables the selected soundtrack's selection button and renames Save to Save project. Full MV duration follows the later visual/audio endpoint and holds the final trimmed, graded frame when music lasts longer. Output supports persisted custom intervals with matching video/audio offsets and Undo/Redo. Project format is now 8; formats 1–7 load with the Full range. Newly saved projects require v1.0.4 or later.

## v1.0.3：素材タブの整理

- 検索と種類ドロップダウンを廃止。「更新」と同じ行に静止画・動画・音源のチェックを置き、起動時は動画・音源を表示。
- ファイル名時刻を使うボタンを「自動配置」と表示。同じ編集フレームに全長開始位置を持つクリップがある場合は自動配置を拒否。手動ドラッグは可能。
- 使用中の素材を彩度・明るさを下げて表示。再利用でき、配置0件または音源選択解除で通常表示へ戻る。
- 見つからない素材の「登録を削除」を追加。全配置・関連境界・音源選択も解除し、Undo／Redoと保存再開へ反映。実ファイルは削除しない。

Version 1.0.3 adds Image/Video/Audio filters beside Refresh, with videos and audio enabled by default. Timestamp buttons say Auto-place and reject occupied full-start frames; manual dragging remains available. Used assets are desaturated but reusable. Missing assets can be removed together with their placements and soundtrack selection, with Undo/Redo and persistence. Files are not deleted; project format remains 7.

## v1.0.2：表示切替に基づく境界

- 重複区間全体ではなく、実際に映像が切り替わる位置に境界を表示。クリップが1フレームずれている場合も同じ判定を使う。
- トランジションをその切替位置の中心に配置。隙間は従来どおり中間。トリム・優先変更、プレビュー、MP4に共通の判定を適用する。
- モーダルで重複区間と切替・遷移中心を別々に表示。実際の切替がない組み合わせには境界を表示しない。
- 既存の遷移も開き直すと新しい中心へ移る。切替なし・競合・尺外の遷移は解除して通知し、配置・トリム・カラーを保持。更新直前JSONは通常の1世代バックアップに残す。保存形式は7のまま。

Version 1.0.2 places overlap boundary markers and transition centers at actual visible switches, including one-frame overhangs. Gap transitions still use the midpoint. Trim/priority edits, preview and MP4 share this calculation. Existing effects are recentered on open; effects with no switch or an invalid new span are removed with a warning, preserving clip edits and the previous-save backup. Project format remains 7.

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

- `MV_Clip_Studio_Web_v1.0.6.zip`　アプリ、マニュアル、通知・ライセンス。
- `browser-media-io-sources-0.8.1.zip`：同梱メディアライブラリの対応ソース。通常利用では不要。
- `SHA256SUMS.txt`：配布ZIPのSHA-256。
- 本リリースノート。

本体の独自コードはMIT、同梱ライブラリはそれぞれのライセンスです。詳細はアプリZIP内の`THIRD_PARTY_NOTICES.md`を参照してください。公開先へのアップロードやリリース作成は、公開準備とは別の工程です。

## English release notes

Version 1.0.0 is the first public-release preparation of MV Clip Studio Web: a local browser editor for music videos made from short clips, stills and a single soundtrack. It includes folder-based projects, timing and trim tools, looped lip-sync adjustment, color, boundary transitions, MP4 export and CPU Video 2× upscaling.

Compared with 0.11.1, this release adds publication documentation, detailed Japanese/English offline manuals, an in-app language-aware manual link and an explicit MIT license for original code. Media processing behavior and project format 7 are unchanged. Back up the complete project folder before upgrading. Desktop Windows Chrome/Edge are the tested targets; other browsers, very large files and all hardware combinations are not guaranteed.

Extract the full application ZIP and open `index.html`. Keep the companion source ZIP available alongside the application when redistributing. Open `docs/manual.en.html` inside the extracted app folder for workflow, recovery and limitations.
