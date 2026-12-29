(function (root) {
  'use strict';
  const messages = {
    ja: {
      timelineScroll:'タイムラインを横にスクロール',
      addVideo:'動画を追加',addAudio:'音源を選択',export:'MP4を書き出す',emptyTitle:'クリップを追加して、MVをつくる',emptySubtitle:'動画を下のトラックへドロップ',
      loadingFrame:'フレームを読み込み中',toStart:'先頭へ',toEnd:'末尾へ',play:'再生（Space）',pause:'停止（Space）',timeline:'タイムライン',video:'動画',audio:'音声',
      previousClip:'前に表示されたクリップの表示開始位置へ移動して選択（Alt＋←）',nextClip:'次に表示されるクリップの表示開始位置へ移動して選択（Alt＋→）',deleteClip:'選択クリップを削除（Delete）',removeAudio:'音源を外す',
      zoom:'タイムラインの拡大率',zoomIn:'拡大',zoomOut:'縮小',fit:'全体表示',seek:'再生位置',timelineHelp:'クリップをドラッグして並べ替え。時間目盛りをクリックして再生位置を移動。',
      videoDrop:'MP4をドロップ、または「動画を追加」',audioDrop:'WAV / MP3をドロップ（省略時は無音）',silence:'無音',outputEnd:'書き出し終端',
      summary:'{count}クリップ　｜　動画の長さ {duration}',noAudio:'音源なし · 無音で書き出し',audioEqual:'音源：{name}',
      audioShort:'音源の後に {duration} の無音を補います',audioLong:'音源の最後 {duration} は書き出しに含めません',
      selected:'{name}　｜　開始 {start} → 終了 {end}　｜　長さ {duration}',cancel:'中止',close:'閉じる',download:'MP4を保存',
      importing:'素材を読み込み中',checking:'クリップを確認中',waveform:'音声と波形を読み込み中',exporting:'MP4を書き出し中',
      stage_inspecting:'映像を検査中',stage_copying:'映像と音声を書き込み中',stage_finalizing:'ファイルを確定中',stage_complete:'保存が完了しました',
      saved:'MP4を保存しました',ready:'MP4が完成しました',readyMessage:'「MP4を保存」から完成ファイルをダウンロードしてください。',savedMessage:'指定した保存先へ書き込みが完了しました。',
      exportInfo:'{duration} · 映像は無再圧縮 · {audio}',aac:'音声 AAC 192 kbps',cancelled:'処理を中止しました。',cancelling:'中止処理を待っています…',
      errorTitle:'処理できませんでした',unsupported:'この素材は無再圧縮結合に対応していません。',invalidFile:'MP4動画、またはWAV / MP3音源を指定してください。',
      audioOnlyOne:'音源は1つだけ選んでください。',emptyFile:'空のファイルは使用できません。',missingLibrary:'同梱ライブラリを読み込めません。ZIPをすべて展開してindex.htmlを開いてください。',
      VIDEO_DIMENSIONS:'動画の縦横サイズがほかのクリップと異なります。',AVC_CONFIG:'動画の圧縮設定が異なります。同じ設定で生成したクリップを使用してください。',
      DISPLAY_METADATA:'動画の向き・画面比・色の設定が一致しません。',TIME_RESOLUTION:'動画の時間単位を正確に統一できません。',
      VIDEO_TRACK_COUNT:'映像トラックが1つのMP4を使用してください。',CODEC:'対応するH.264 MP4を使用してください。',
      LIMIT:'処理できる容量・時間の上限を超えています。保存先を指定するか、素材の量を減らしてください。',
      ENCODE_FAILED:'書き出しまたは保存に失敗しました。保存先の空き容量・権限を確認して再試行してください。',DECODE_FAILED:'素材を読み込めません。ファイルの状態と形式を確認してください。',
      unsupportedTimeline:'この版では全長クリップの連続配置だけを書き出せます。',sourceOverwrite:'入力素材と同じ名前には保存できません。別の名前を指定してください。',
      previewError:'プレビューを再生できません。別の位置を選ぶか、Chrome / Edgeで開いてください。',audioPreviewError:'音源を試聴できません。Chrome / Edgeで確認してください。',
      noAudioTrack:'このファイルには読み込める音声がありません。',dropImport:'素材を追加しました。',audioLoaded:'音源を設定しました。',
      failedClip:'クリップ {index}「{name}」：{reason}',failedFile:'「{name}」：{reason}',saveCancelled:'保存を取り消しました。',
      browserHint:'このアプリはデスクトップ版Chrome / Edgeを対象としています。',emptySelection:'クリップを選択してください。'
    },
    en: {
      timelineScroll:'Scroll timeline horizontally',
      addVideo:'Add clips',addAudio:'Choose audio',export:'Export MP4',emptyTitle:'Add clips. Make a music video.',emptySubtitle:'Drop your videos onto the track below',
      loadingFrame:'Loading frame',toStart:'Go to start',toEnd:'Go to end',play:'Play (Space)',pause:'Pause (Space)',timeline:'Timeline',video:'Video',audio:'Audio',
      previousClip:'Select the previous visible clip and jump to where it appeared (Alt + Left)',nextClip:'Select the next visible clip and jump to where it appears (Alt + Right)',deleteClip:'Delete selected clip (Delete)',removeAudio:'Remove audio',
      zoom:'Timeline zoom',zoomIn:'Zoom in',zoomOut:'Zoom out',fit:'Fit all',seek:'Playhead',timelineHelp:'Drag clips to reorder. Click the ruler to seek.',
      videoDrop:'Drop MP4 clips or choose “Add clips”',audioDrop:'Drop WAV / MP3 (optional; silent if empty)',silence:'Silence',outputEnd:'Export end',
      summary:'{count} clips　|　Video duration {duration}',noAudio:'No soundtrack · Silent export',audioEqual:'Audio: {name}',
      audioShort:'Add {duration} of silence after the soundtrack',audioLong:'The last {duration} of the soundtrack will be trimmed',
      selected:'{name}　|　Start {start} → End {end}　|　Length {duration}',cancel:'Cancel',close:'Close',download:'Save MP4',
      importing:'Importing media',checking:'Checking clips',waveform:'Reading audio and waveform',exporting:'Exporting MP4',
      stage_inspecting:'Inspecting video',stage_copying:'Writing video and audio',stage_finalizing:'Finalizing file',stage_complete:'Saved',
      saved:'MP4 saved',ready:'Your MP4 is ready',readyMessage:'Choose “Save MP4” to download the finished file.',savedMessage:'The file was written to your selected destination.',
      exportInfo:'{duration} · Video copied without re-encoding · {audio}',aac:'AAC audio at 192 kbps',cancelled:'Operation cancelled.',cancelling:'Waiting for cancellation…',
      errorTitle:'Could not complete this operation',unsupported:'This media is not supported for lossless concatenation.',invalidFile:'Choose MP4 video or WAV / MP3 audio files.',
      audioOnlyOne:'Choose only one soundtrack.',emptyFile:'Empty files cannot be used.',missingLibrary:'The bundled library could not be loaded. Extract the whole ZIP before opening index.html.',
      VIDEO_DIMENSIONS:'The video dimensions differ from the other clips.',AVC_CONFIG:'The video encoding settings differ. Use clips generated with matching settings.',
      DISPLAY_METADATA:'Video rotation, aspect ratio or color settings differ.',TIME_RESOLUTION:'The video timebases cannot be combined exactly.',
      VIDEO_TRACK_COUNT:'Use MP4 files containing exactly one video track.',CODEC:'Use supported H.264 MP4 video.',
      LIMIT:'The size or duration limit was exceeded. Choose a file destination or reduce the amount of media.',
      ENCODE_FAILED:'Export or saving failed. Check the destination space and permissions, then try again.',DECODE_FAILED:'Could not read the media. Check the file and its format.',
      unsupportedTimeline:'This version only exports complete, contiguous clips.',sourceOverwrite:'Choose a different filename from your input media.',
      previewError:'Preview could not play. Seek to another position or open the app in Chrome / Edge.',audioPreviewError:'The soundtrack could not play. Try Chrome / Edge.',
      noAudioTrack:'No readable audio track was found.',dropImport:'Clips added.',audioLoaded:'Soundtrack selected.',
      failedClip:'Clip {index} “{name}”: {reason}',failedFile:'“{name}”: {reason}',saveCancelled:'Save cancelled.',
      browserHint:'This app targets desktop Chrome / Edge.',emptySelection:'Select a clip.'
    }
  };
  Object.assign(messages.ja,{
    openProject:'フォルダを開く',saveProject:'保存',noProject:'プロジェクト未選択',openFirst:'プロジェクトフォルダを開いて始めます。',
    assets:'プロジェクトの素材',refreshAssets:'更新',searchAssets:'素材を検索',assetFilter:'素材の種類',allAssets:'すべて',assetEmpty:'動画・音源がここに並びます。ほかの作業ファイルはそのまま保管できます。',
    addVideo:'素材を追加',addAudio:'音源を追加',placeAsset:'配置',chooseAssetAudio:'音源に設定',relinkMedia:'再指定',usedCount:'使用 {count} 回',selectedAudio:'使用中',
    missingMedia:'ファイルなし · 配置は保持',changedMedia:'内容が変更されています · 再指定してください',missingSoundtrack:'音源ファイルがありません。再指定するか音源を外してください。',
    timelinePreview:'タイムラインのプレビュー',sourcePreview:'素材プレビュー：{name}',returnTimeline:'タイムラインへ戻る',panelDivider:'プレビューと素材一覧の幅',
    clipPosition:'全長の配置位置（秒）',trimHead:'先頭カット（秒）',trimTail:'末尾カット（秒）',nudgeLeft:'−1フレーム',nudgeRight:'＋1フレーム',preferClip:'このクリップを優先',
    swapMode:'スワップ',undo:'元に戻す（Ctrl＋Z）',redo:'やり直す（Ctrl＋Shift＋Z）',
    videoDrop:'素材一覧から動画をドラッグ',emptyTitle:'フォルダから、MVの続きを',emptySubtitle:'プロジェクトフォルダを開き、素材をトラックへ配置',
    legendCut:'斜線：手動カット',legendHidden:'点模様：重なりで不採用',blackGap:'空白 · 黒画面',copyMode:'書き出し：無再圧縮',renderMode:'書き出し：再エンコード · 未補完の隙間は黒画面',
    moveHint:'仮配置 · 離すと確定（Altでスナップ解除）',swapHint:'入れ替え後の仮配置 · 離すと確定',
    THREE_OVERLAP:'全長ブロックが同時に3本重なるため、この位置には確定できません。',SWAP_TARGET:'スワップする相手の上で離してください。',
    INVALID_PROJECT:'編集ファイルの形式・時間情報が不正、または対応していない版です。元のファイルは上書きしません。',
    PROJECT_CONFLICT:'編集ファイルがほかで更新されたか、保存先が使用中です。フォルダを開き直して確認してください。',
    MISSING_MEDIA:'使用する素材を読み込めません。素材一覧から再指定してください。',RELINK_MISMATCH:'再指定する素材の種類・長さ・寸法が元の素材と一致しません。',
    FOLDER_LIMIT:'素材数またはフォルダの階層が上限を超えています。',folderUnsupported:'フォルダの読み書きに対応したデスクトップ版Chrome / Edgeで開いてください。',
    openingProject:'プロジェクトを開いています',restoringProject:'編集状態を復元中',refreshingAssets:'素材一覧を更新中',savingProject:'保存中…',projectSaved:'保存済み',projectDirty:'未保存の変更あり',saveFailed:'保存に失敗 ·「保存」で再試行',
    operationFailed:'処理に失敗しました。ファイルの状態・保存先の権限と空き容量を確認してください。',NotAllowedError:'フォルダへのアクセスが許可されていません。フォルダを開き直してください。',NoModificationAllowedError:'保存先がほかで使用されています。処理が終わってから再試行してください。',
    assetsImported:'素材をフォルダへ追加しました。',wrongTrack:'動画は動画トラックへ、音源は音声トラックへ配置してください。',stage_rendering:'編集結果の映像・音声を書き込み中'
  });
  Object.assign(messages.en,{
    openProject:'Open folder',saveProject:'Save',noProject:'No project selected',openFirst:'Open a project folder to begin.',
    assets:'Project media',refreshAssets:'Refresh',searchAssets:'Search media',assetFilter:'Media type',allAssets:'All media',assetEmpty:'Videos and music appear here. Keep other working files freely in the same folder.',
    addVideo:'Add media',addAudio:'Add soundtrack',placeAsset:'Place',chooseAssetAudio:'Use audio',relinkMedia:'Relink',usedCount:'Used {count}×',selectedAudio:'In use',
    missingMedia:'Missing · Placement retained',changedMedia:'File changed · Relink to use it',missingSoundtrack:'The soundtrack is missing. Relink it or remove it from the track.',
    timelinePreview:'Timeline preview',sourcePreview:'Source preview: {name}',returnTimeline:'Back to timeline',panelDivider:'Preview and media panel widths',
    clipPosition:'Full clip position (s)',trimHead:'Trim start (s)',trimTail:'Trim end (s)',nudgeLeft:'−1 frame',nudgeRight:'+1 frame',preferClip:'Prefer this clip',
    swapMode:'Swap',undo:'Undo (Ctrl + Z)',redo:'Redo (Ctrl + Shift + Z)',
    videoDrop:'Drag a video from project media',emptyTitle:'Resume your music video',emptySubtitle:'Open a project folder and place media on the timeline',
    legendCut:'Hatching: trimmed',legendHidden:'Dots: covered by another clip',blackGap:'Gap · Black video',copyMode:'Export: no video re-encoding',renderMode:'Export: re-encoded · Unfilled gaps are black',
    moveHint:'Provisional placement · Release to commit (Alt disables snapping)',swapHint:'Provisional swap · Release to commit',
    THREE_OVERLAP:'Three full clip blocks would overlap at the same time. This placement cannot be committed.',SWAP_TARGET:'Release over the clip you want to swap with.',
    INVALID_PROJECT:'Invalid or unsupported project format or timing. The existing file will not be overwritten.',PROJECT_CONFLICT:'The project was changed elsewhere or is being written. Reopen the folder to review it.',
    MISSING_MEDIA:'A required source is unavailable. Relink it from the media list.',RELINK_MISMATCH:'The replacement type, duration or dimensions differ from the original.',
    FOLDER_LIMIT:'Too many media files or folder levels.',folderUnsupported:'Open this app in desktop Chrome / Edge with folder read/write support.',
    openingProject:'Opening project',restoringProject:'Restoring edit',refreshingAssets:'Refreshing media',savingProject:'Saving…',projectSaved:'Saved',projectDirty:'Unsaved changes',saveFailed:'Save failed · Choose Save to retry',
    operationFailed:'Operation failed. Check the files, destination permissions and free space.',NotAllowedError:'Folder access was not granted. Open the folder again.',NoModificationAllowedError:'The destination is in use. Retry when the other write finishes.',
    assetsImported:'Media added to the project folder.',wrongTrack:'Place video on the video track and music on the audio track.',stage_rendering:'Rendering edited video and audio'
  });
  Object.assign(messages.ja,{
    dropAt:'開始 {time}',dropAtApprox:'開始目安 {time}',dropInvalid:'配置不可 · {time}',dropLeftEdge:'この線がクリップ全長の左端です。',
    detailOpen:'クリップの調整・設定',detailTitle:'クリップの調整・設定',
    detailHelp:'カット前のクリップ全体を、プロジェクトの音源に合わせて試聴します。前後のクリップは下の時間軸に薄く表示します。プレビューは選択クリップのみです。',
    detailSoundtrack:'音源：{name} · 速度を変えても音程を保持',detailNoAudio:'音源が未設定または読み込めないため、無音で確認します。',
    detailSeek:'試聴位置（プロジェクト時間）',detailTime:'音源・プロジェクト {time}',detailLocalTime:'クリップ内 {time}',
    detailPlay:'再生',detailPause:'停止',detailRestart:'区間の先頭へ',detailSpeed:'再生速度',detailLoop:'区間をループ',detailCancel:'キャンセル',
    detailDelta:'変更量 {value} 秒',detailReset:'元の位置へ',detailEarlier:'← 1フレーム',detailLater:'1フレーム →',detailEarlier5:'← 5フレーム',detailLater5:'5フレーム →',
    detailKeys:'左へ動かすと映像が早く、右へ動かすと遅くなります。←／→で1フレーム、Shift併用で5フレーム移動。速度は試聴だけに適用されます。',detailApply:'適用',
    applyPrevious:'適用して前へ',applyNext:'適用して次へ',
    applyPreviousHelp:'変更を確定し、現在のカーソル位置から見て直前に表示されたクリップを開きます。',
    applyNextHelp:'変更を確定し、現在のカーソル位置から見て次に表示されるクリップを開きます。',
    timelineHelp:'目盛りで表示クリップを選択。Alt＋←／→で前後へ。ドラッグで移動、Altでスナップ解除。ダブルクリックで調整・設定。'
  });
  Object.assign(messages.en,{
    dropAt:'Start {time}',dropAtApprox:'Approx. start {time}',dropInvalid:'Cannot place · {time}',dropLeftEdge:'This line marks the full clip’s left edge.',
    detailOpen:'Clip adjustments & settings',detailTitle:'Clip adjustments & settings',
    detailHelp:'Audition the full, untrimmed clip against the project soundtrack. Other overlapping clips are hidden in this preview.',
    detailSoundtrack:'Soundtrack: {name} · Pitch preserved at slower speeds',detailNoAudio:'No available soundtrack. This preview is silent.',
    detailSeek:'Audition position (project time)',detailTime:'Soundtrack / project {time}',detailLocalTime:'Within clip {time}',
    detailPlay:'Play',detailPause:'Pause',detailRestart:'Back to range start',detailSpeed:'Speed',detailLoop:'Loop range',detailCancel:'Cancel',
    detailDelta:'Change {value} s',detailReset:'Reset position',detailEarlier:'← 1 frame',detailLater:'1 frame →',detailEarlier5:'← 5 frames',detailLater5:'5 frames →',
    detailKeys:'Move left for earlier video, right for later video. Left / Right moves one frame; hold Shift for five. Speed affects audition only.',detailApply:'Apply',
    applyPrevious:'Apply & previous',applyNext:'Apply & next',
    applyPreviousHelp:'Apply edits and open the previous visible clip relative to the current playhead.',
    applyNextHelp:'Apply edits and open the next visible clip relative to the current playhead.',
    timelineHelp:'Seek on the ruler to select a visible clip. Alt + Left/Right jumps between clips. Drag to move, Alt disables snapping. Double-click to adjust.'
  });
  Object.assign(messages.ja,{
    detailTimeline:'波形とクリップ',detailPanLeft:'時間軸を前へ',detailPanRight:'時間軸を後ろへ',detailFitClip:'クリップ全体',detailFitRange:'区間を拡大',detailRange:'区間',
    detailWaveform:'音源の波形',detailRangeHelp:'ドラッグで試聴区間を選択。クリックでシーク。',
    detailTimelineHelp:'動画ブロックをドラッグして位置調整、［ ］のアンカーで前後をカット。波形で試聴区間を選び、I／Oで区間端を調整します。',
    loopStart:'区間開始（秒）',loopEnd:'区間終了（秒）',loopDuration:'長さ {time}',loopSetIn:'I：ここを開始',loopSetOut:'O：ここを終了',loopReset:'全長に戻す',
    loopFixed:'試聴区間は音源時刻に固定',loopFollowsClip:'クリップ全長＋前後0.5秒を試聴',loopRemembered:'試聴区間はクリップごとに自動保存（キャンセル時も保持）'
  });
  Object.assign(messages.en,{
    detailTimeline:'Waveform and clip',detailPanLeft:'Pan earlier',detailPanRight:'Pan later',detailFitClip:'Fit clip',detailFitRange:'Zoom to range',detailRange:'Range',
    detailWaveform:'Soundtrack waveform',detailRangeHelp:'Drag to select an audition range. Click to seek.',
    detailTimelineHelp:'Drag the clip to move it; use the [ ] anchors to trim its edges. Drag the waveform to select an audition range; refine it with I / O.',
    loopStart:'Range start (s)',loopEnd:'Range end (s)',loopDuration:'Length {time}',loopSetIn:'I: Start here',loopSetOut:'O: End here',loopReset:'Full clip range',
    loopFixed:'Audition range stays fixed to soundtrack time',loopFollowsClip:'Audition the full clip with 0.5 s on each side',loopRemembered:'Ranges are saved per clip, even when you cancel position changes.'
  });
  Object.assign(messages.ja,{
    placingTimed:'ファイル名の時刻に配置',timedPlaced:'{count}本をファイル名の時刻に配置しました。',timedPlacedMismatch:'{count}本を配置しました。指定区間と実尺が違うため、実尺を使用しています。{names}',
    TIMED_NAME:'末尾が「_SSS_mmm-SSS_mmm.mp4」の動画を指定してください。終了は開始より後にしてください。',TIMED_OVERLAP:'{time}で3本が重なるため、今回の配置は追加していません。残すクリップを選んでください：{names}'
  });
  Object.assign(messages.en,{
    placingTimed:'Placing clips at filename times',timedPlaced:'Placed {count} clips at their filename times.',timedPlacedMismatch:'Placed {count} clips using actual media duration. The specified range differs for {names}',
    TIMED_NAME:'Choose videos ending in “_SSS_mmm-SSS_mmm.mp4”, with the end after the start.',TIMED_OVERLAP:'Three clips overlap at {time}. No placements were added. Choose which clips to keep: {names}'
  });
  Object.assign(messages.ja,{
    placeAtTime:'{time}に配置',placeAtEnd:'動画トラックの末尾に配置',boundaries:'境界',boundaryEdit:'境界の編集',boundaryBefore:'前側のクリップ',boundaryAfter:'後側のクリップ',
    boundaryOverlap:'重複',boundaryGap:'隙間',boundaryCut:'カット',boundaryHeld:'静止補完',boundaryDuration:'{seconds}秒 · {frames}フレーム',boundaryFull:'全長の配置',boundaryActive:'カット後の有効区間',boundaryTrim:'先頭カット {head} / 末尾カット {tail}',
    boundaryPriority:'この重複区間で表示するクリップ',boundaryUseBefore:'前側を表示',boundaryUseAfter:'後側を表示',boundaryFill:'隙間の表示',boundaryBlack:'黒画面のまま',boundaryHoldBefore:'前側の最終フレームで埋める',boundaryHoldAfter:'後側の最初のフレームで埋める',
    boundaryCutNote:'有効区間が隙間なく接しています。',boundaryPreferResult:'重複区間の表示：{name}',boundaryHoldResult:'トリム後の端のフレームを静止表示します。クリップと音源の位置は変わりません。',boundaryPairOnly:'この2本の重複だけに適用します。',
    boundaryView:'表示範囲',boundaryPanLeft:'表示を左へ',boundaryPanRight:'表示を右へ',boundaryZoomIn:'表示範囲を狭める',boundaryZoomOut:'表示範囲を広げる',boundaryFit:'境界へ',boundaryFitPair:'2本の全体',boundaryTrimHelp:'動画の［ ］をドラッグ、または←／→で1フレームずつトリム。表示中の範囲を先頭から末尾まで再生します。',boundaryDetached:'この2本の間に別の採用区間があります。トリムは変更できますが、この組み合わせの境界設定は使われません。',
    TRANSITION_OUTSIDE:'遷移範囲が動画全体の先頭または末尾を越えます。フレーム数を短くしてください。',transition:'トランジション',transitionType:'種類',transitionNone:'なし',transitionFade:'フェード',transitionWipe:'ワイプ（左→右）',transitionFrames:'長さ（フレーム）',transitionResult:'境界中央で前側から後側へ遷移します。重複の優先指定・隙間補完よりもトランジションを優先します。',transitionHelp:'紫の区間ではトリム前の映像を使用し、素材の範囲外は先頭・末尾フレームで補います。区間外に残る隙間は前側の末尾／後側の先頭で埋めます。',INVALID_TRANSITION:'フレーム数は1〜100000の整数で指定してください。',TRANSITION_CONFLICT:'遷移範囲が別の採用クリップ、または別のトランジションと重なります。フレーム数やトリムを調整してください。',
    boundaryOverview:'境界周辺の音源波形と前後クリップ',boundarySameStart:'同時開始の2本です。名前で採用側を確認してください。',INVALID_BOUNDARY:'境界が変更されました。開き直してください。'
  });
  Object.assign(messages.en,{
    placeAtTime:'Place at {time}',placeAtEnd:'Append to the video track',boundaries:'Boundary',boundaryEdit:'Edit boundary',boundaryBefore:'Earlier clip',boundaryAfter:'Later clip',
    boundaryOverlap:'Overlap',boundaryGap:'Gap',boundaryCut:'Cut',boundaryHeld:'Freeze fill',boundaryDuration:'{seconds} s · {frames} frames',boundaryFull:'Full placement',boundaryActive:'Active range after trimming',boundaryTrim:'Head trim {head} / Tail trim {tail}',
    boundaryPriority:'Clip shown in this overlap',boundaryUseBefore:'Show earlier clip',boundaryUseAfter:'Show later clip',boundaryFill:'Gap appearance',boundaryBlack:'Keep black',boundaryHoldBefore:'Hold the earlier clip’s last frame',boundaryHoldAfter:'Hold the later clip’s first frame',
    boundaryCutNote:'The active ranges touch.',boundaryPreferResult:'Shown in overlap: {name}',boundaryHoldResult:'Hold the trimmed endpoint frame. Clip and soundtrack positions stay fixed.',boundaryPairOnly:'Applies only to the overlap between these two clips.',
    boundaryView:'View',boundaryPanLeft:'Pan left',boundaryPanRight:'Pan right',boundaryZoomIn:'Zoom in',boundaryZoomOut:'Zoom out',boundaryFit:'Boundary',boundaryFitPair:'Both clips',boundaryTrimHelp:'Drag [ ] to trim, or use ← / → for one frame. Playback follows the entire visible range.',boundaryDetached:'Another visible segment lies between this pair. Trimming remains available, but boundary settings for this pair are inactive.',
    TRANSITION_OUTSIDE:'The transition extends beyond the project start or end. Use fewer frames.',transition:'Transition',transitionType:'Type',transitionNone:'None',transitionFade:'Crossfade',transitionWipe:'Wipe (left → right)',transitionFrames:'Length (frames)',transitionResult:'Transition from the earlier to the later clip at the boundary center. This overrides overlap priority and gap fill.',transitionHelp:'The purple range uses untrimmed video, holding the source endpoint outside its full duration. Remaining gaps hold the earlier end / later start.',INVALID_TRANSITION:'Enter an integer from 1 to 100000 frames.',TRANSITION_CONFLICT:'The transition overlaps another visible clip or transition. Adjust its frame count or the trims.',
    boundaryOverview:'Soundtrack waveform and clips around the boundary',boundarySameStart:'Both clips start together. Check the names when choosing the visible clip.',INVALID_BOUNDARY:'This boundary has changed. Reopen it.'
  });
  Object.assign(messages.ja,{
    exportQuality:'出力画質',qualityStandard:'標準',qualityHigh:'高画質',editAudio:'音源位置',
    image:'静止画',imageDuration:'表示時間（秒）',imageStart:'開始位置（秒）',imageEnd:'終了位置（秒）',addVideo:'動画・静止画を追加',videoDrop:'素材一覧から動画・静止画をドラッグ',invalidFile:'MP4・PNG・JPEG・WebP・BMP・WAV・MP3を選択してください。',wrongTrack:'映像トラックには動画・静止画、音声トラックには音源を配置してください。',
    copyMode:'映像：無再圧縮',renderMode:'映像：再エンコード',audioEditTitle:'音源と全体の位置調整',audioGlobalStart:'全体の開始位置（秒）',audioSync:'音源だけの同期補正（秒）',resetZero:'0秒に戻す',audioGlobalHelp:'音源と配置済みの全素材を移動します。0秒より前の部分はカットし、完全に外れる配置は削除します。元ファイルは残ります。',audioSyncHelp:'映像は動かさず音源だけを調整します。負の開始位置では、音源の途中から再生します。',audioActualStart:'実際の音源開始位置：{seconds} 秒',audioShiftEffect:'今回の変更：カット {cut} 件・配置削除 {removed} 件・範囲外の遷移解除 {transitions} 件',audioDragMode:'波形ドラッグ',audioMoveAll:'素材も一緒に移動',audioMoveOnly:'音源だけを同期補正',audioOverview:'全体の映像配置と音源波形',audioOverviewHelp:'波形をドラッグして位置を調整。目盛り・映像の行をクリックすると、その時刻をプレビューします。再生・ループは表示範囲です。',BEFORE_ZERO:'この素材は音源開始位置を反映すると全体が0秒以前になります。',
    TIMED_NAME:'音源名_SSS_mmm-SSS_mmm 形式のMP4・PNG・JPEGを選んでください。',boundaryBefore:'前側のクリップ',boundaryAfter:'後側のクリップ',boundaryUseBefore:'前側を表示',boundaryUseAfter:'後側を表示'
  });
  Object.assign(messages.en,{
    exportQuality:'Export quality',qualityStandard:'Standard',qualityHigh:'High',editAudio:'Audio timing',
    image:'Image',imageDuration:'Duration (s)',imageStart:'Start (s)',imageEnd:'End (s)',addVideo:'Add video / images',videoDrop:'Drag video or images from Assets',invalidFile:'Choose MP4, PNG, JPEG, WebP, BMP, WAV or MP3 files.',wrongTrack:'Place video / images on the visual track and music on the audio track.',
    copyMode:'Video: stream copy',renderMode:'Video: re-encode',audioEditTitle:'Soundtrack and project timing',audioGlobalStart:'Project start (s)',audioSync:'Audio-only sync offset (s)',resetZero:'Reset to zero',audioGlobalHelp:'Move music and all placed clips together. Portions before zero are trimmed; placements entirely before zero are removed. Source files are kept.',audioSyncHelp:'Move only the music. A negative start plays the song from partway through at project zero.',audioActualStart:'Actual music start: {seconds} s',audioShiftEffect:'This change: {cut} trimmed, {removed} placements removed, {transitions} out-of-range transitions removed',audioDragMode:'Drag waveform',audioMoveAll:'Move all clips with music',audioMoveOnly:'Adjust audio sync only',audioOverview:'Visual placements and soundtrack waveform',audioOverviewHelp:'Drag the waveform to adjust timing. Click the ruler or video rows to preview any time. Playback and looping use the visible range.',BEFORE_ZERO:'This clip falls entirely before zero after applying the music start.',
    TIMED_NAME:'Choose MP4, PNG or JPEG files named song_SSS_mmm-SSS_mmm.',boundaryBefore:'Outgoing clip',boundaryAfter:'Incoming clip',boundaryUseBefore:'Show outgoing clip',boundaryUseAfter:'Show incoming clip'
  });
  Object.assign(messages.ja,{
    workspaceTabs:'素材と出力',assetsTab:'素材',outputTab:'出力',projectCanvas:'プロジェクトの画面',sizePreset:'解像度',autoSize:'自動（タイムラインの最大解像度）',customSize:'カスタム',width:'幅 (px)',height:'高さ (px)',applySize:'適用',aspectLock:'縦横比を維持',projectFraming:'サイズが合わない素材',framingContain:'全体を収める（黒帯あり）',framingCover:'画面を埋める（中央で切り取り）',framingProject:'プロジェクト設定に従う',clipFraming:'このクリップのサイズ合わせ',projectCanvasHelp:'自動は独立作品では横長、Prep作品では企画と同じ向きの配置済み動画のうち、画素数が最大のものに合わせます。静止画は対象外です。幅・高さは偶数で指定してください。',projectResolution:'画面 {width} × {height}',
    videoEncoding:'MP4 · H.264 / AAC',encodeMode:'映像の書き出し方式',encodeAuto:'自動（可能なら映像コピー）',encodeRender:'必ず再エンコード',outputFps:'書き出し fps',fpsProject:'編集と同じ',rateControl:'映像品質の指定',quantizer:'CQP 値（0–51）',videoBitrate:'映像ビットレート (Mbps)',audioBitrate:'音声ビットレート',copyCandidate:'映像：コピー候補（結合条件を検証）',copyQualityHint:'映像コピー時は画質指定を使いません。画質を指定するには「必ず再エンコード」を選びます。',cqpHint:'小さい値ほど高画質・大容量になる傾向です。ビットレートと容量は映像により変わります。',bitrateHint:'ビットレートは目標値です。実測値や容量は映像とエンコーダーにより変わります。',
    reasonForced:'再エンコードを指定',reasonImage:'静止画を使用',reasonSize:'プロジェクト解像度へ変換',reasonFps:'fpsを変換',reasonEdit:'トリム・境界・配置を反映',reasonCodec:'素材の映像設定が異なる',reasonEmpty:'クリップを配置してください',outputFile:'出力ファイル',fileName:'ファイル名の先頭',outputPath:'プロジェクト内の exports/mv-clip-studio/ に、日時を付けて保存します。',checkOutput:'設定を検証',checkingOutput:'この環境での対応を確認中…',outputSupported:'この設定で書き出せます。',INVALID_OUTPUT:'解像度は2〜16384の偶数、CQPは0〜51の整数で指定してください。ビットレート・ファイル名も確認してください。',OUTPUT_UNSUPPORTED:'この環境は指定した解像度・fps・映像品質の組み合わせに対応していません。設定を変更してください。自動で別方式には変更しません。',
    summary:'{count}クリップ ｜ 動画 {duration}',audioLong:'音源末尾 {duration} を除外',audioShort:'末尾 {duration} は無音',noAudio:'音源なし',audioEqual:'音源と同じ尺',legendCut:'斜線：手動カット',legendHidden:'点：重複で不採用',audioDrop:'素材一覧から音源をドラッグ（1つ）',emptySubtitle:'プロジェクトフォルダを開き、素材をトラックへ配置してください'
  });
  Object.assign(messages.en,{
    workspaceTabs:'Assets and output',assetsTab:'Assets',outputTab:'Output',projectCanvas:'Project canvas',sizePreset:'Resolution',autoSize:'Auto (largest timeline video)',customSize:'Custom',width:'Width (px)',height:'Height (px)',applySize:'Apply',aspectLock:'Keep aspect ratio',projectFraming:'Fit mismatched media',framingContain:'Fit entire image (black bars)',framingCover:'Fill canvas (center crop)',framingProject:'Use project setting',clipFraming:'Clip framing',projectCanvasHelp:'Auto uses the placed video with the most pixels matching the Prep shape or landscape for standalone projects. Stills are ignored. Use even dimensions.',projectResolution:'Canvas {width} × {height}',
    videoEncoding:'MP4 · H.264 / AAC',encodeMode:'Video export method',encodeAuto:'Auto (copy video when possible)',encodeRender:'Always re-encode',outputFps:'Export fps',fpsProject:'Match editing fps',rateControl:'Video quality mode',quantizer:'CQP value (0–51)',videoBitrate:'Video bitrate (Mbps)',audioBitrate:'Audio bitrate',copyCandidate:'Video: copy candidate (verify compatibility)',copyQualityHint:'Video copy does not apply quality settings. Choose Always re-encode to specify quality.',cqpHint:'Lower values generally give higher quality and larger files. Bitrate and size vary with content.',bitrateHint:'Bitrate is a target. Actual bitrate and size depend on the content and encoder.',
    reasonForced:'Re-encoding selected',reasonImage:'Includes images',reasonSize:'Convert to project resolution',reasonFps:'Convert fps',reasonEdit:'Apply trims, boundaries and placements',reasonCodec:'Different video configurations',reasonEmpty:'Place a clip first',outputFile:'Output file',fileName:'Filename prefix',outputPath:'Saved with a timestamp in exports/mv-clip-studio/ inside the project.',checkOutput:'Check settings',checkingOutput:'Checking support on this device…',outputSupported:'These settings are supported.',INVALID_OUTPUT:'Use even dimensions from 2 to 16384 and an integer CQP from 0 to 51. Also check bitrates and the filename.',OUTPUT_UNSUPPORTED:'This device does not support the chosen resolution, fps and video quality settings. Change the settings; no automatic quality-mode fallback is applied.',
    summary:'{count} clips | Video {duration}',audioLong:'Omit {duration} of audio tail',audioShort:'Silent tail {duration}',noAudio:'No soundtrack',audioEqual:'Audio matches video length',legendCut:'Hatch: trimmed',legendHidden:'Dots: covered',audioDrop:'Drag one soundtrack from Assets',emptySubtitle:'Open a project folder and place assets on the timeline'
  });
  messages.ja.AUDIO_OUTPUT_UNSUPPORTED='指定した音声ビットレート・サンプルレート・チャンネル数の組み合わせはAAC出力に対応していません。';
  messages.en.AUDIO_OUTPUT_UNSUPPORTED='AAC output does not support this combination of audio bitrate, sample rate and channel count.';
  messages.ja.previousFrame='1フレーム前へ';messages.ja.nextFrame='1フレーム後へ';
  messages.en.previousFrame='Previous frame';messages.en.nextFrame='Next frame';
  let language = 'ja';
  Object.assign(messages.ja,{upscaleTab:'アップスケール',upscaleHelp:'完成したMP4をCPU Video 2×で拡大します。元の動画・音声は変更しません。',upscaleChoose:'動画を選ぶ',upscaleLatest:'直前に出力したMVを使う',upscaleNoFile:'動画が未選択です',upscaleResolution:'仕上がりの解像度',upscale2x:'元動画の縦横2倍',upscaleSharpness:'シャープネス（0〜4）',upscaleSettingsHelp:'0：オフ、1：弱、2：中、4：強。2倍処理後、指定解像度に縦横比を保って収めます（黒帯あり）。H.264 VBR 40 Mbps／音源がある場合AAC 256 kbps。プロジェクト内に別ファイルで保存します。プロジェクト未選択時は保存先フォルダを選びます。',upscaleRun:'アップスケール実行',upscaleRunning:'アップスケール中',stage_upscaling:'フレームを拡大中',UPSCALE_SETTINGS:'解像度とシャープネス（0〜4）を確認してください。',UPSCALE_CFR:'固定フレームレートのSDR動画（映像1トラック・音声は最大1トラック）を指定してください。',UPSCALE_FAILED:'アップスケール処理に失敗しました。',loading:'読み込み中…',color_brightness:'明るさ',color_contrast:'コントラスト',color_flip_horizontal:'左右反転',colorHelp_brightness:'−100〜100。0が元の明るさです。',colorHelp_contrast:'−100〜100。0が元のコントラストです。',colorHelp_flip_horizontal:'この配置の映像を左右に反転します。',transitionWipeLeft:'ワイプ（右→左）',transitionWipeUp:'ワイプ（下→上）',transitionWipeDown:'ワイプ（上→下）',transitionBlur:'ボケ経由フェード'});
  Object.assign(messages.en,{upscaleTab:'Upscale',upscaleHelp:'Enlarge a finished MP4 with CPU Video 2×. Original media stays unchanged.',upscaleChoose:'Choose video',upscaleLatest:'Use last exported MV',upscaleNoFile:'No video selected',upscaleResolution:'Output resolution',upscale2x:'Double source width and height',upscaleSharpness:'Sharpness (0–4)',upscaleSettingsHelp:'0: off, 1: low, 2: medium, 4: high. Upscale 2×, then fit the chosen resolution with black bars. H.264 VBR 40 Mbps; AAC 256 kbps when audio exists. Save a new file inside the project. Without a project, choose a destination folder.',upscaleRun:'Run upscale',upscaleRunning:'Upscaling',stage_upscaling:'Upscaling frames',UPSCALE_SETTINGS:'Check output resolution and sharpness (0–4).',UPSCALE_CFR:'Choose constant-frame-rate SDR video with one video track and at most one audio track.',UPSCALE_FAILED:'Upscaling failed.',loading:'Loading…',color_brightness:'Brightness',color_contrast:'Contrast',color_flip_horizontal:'Flip horizontally',colorHelp_brightness:'−100 to 100; zero keeps the original brightness.',colorHelp_contrast:'−100 to 100; zero keeps the original contrast.',colorHelp_flip_horizontal:'Mirror this placement horizontally.',transitionWipeLeft:'Wipe (right → left)',transitionWipeUp:'Wipe (bottom → top)',transitionWipeDown:'Wipe (top → bottom)',transitionBlur:'Blur crossfade'});
  Object.assign(messages.ja,{colorTitle:'カラー',colorReset:'カラーをリセット',colorResetHelp:'この配置のカラー設定をすべて0に戻します。適用するまで元の編集は変わりません。',color_saturation:'彩度',color_gamma:'ガンマ',color_sepia:'セピア',color_soft:'ソフト',color_temperature:'色温度',color_vignette:'周辺減光',colorHelp_saturation:'−100で白黒、0で元の色、＋100で彩度を2倍にします。',colorHelp_gamma:'中間調を調整します。−100で暗く、0で補正なし、＋100で明るくなります。',colorHelp_sepia:'セピアの強度。0〜100%。',colorHelp_soft:'ソフトフォーカスの強度。0〜100%。',colorHelp_temperature:'−150（寒色）〜0（元の色）〜+150（暖色）。',colorHelp_vignette:'画像の周辺を暗くする強度。0〜100%。',reasonColor:'クリップのカラーを反映',INVALID_COLOR:'カラー設定は指定範囲内の整数にしてください。'});
  Object.assign(messages.en,{colorTitle:'Color',colorReset:'Reset color',colorResetHelp:'Reset all color settings for this placement to zero. Original edits stay unchanged until Apply.',color_saturation:'Saturation',color_gamma:'Gamma',color_sepia:'Sepia',color_soft:'Soft focus',color_temperature:'Temperature',color_vignette:'Vignette',colorHelp_saturation:'−100 for black and white, 0 for original color, +100 for double saturation.',colorHelp_gamma:'Adjust midtones from −100 (darker) through 0 (unchanged) to +100 (lighter).',colorHelp_sepia:'Sepia strength, 0–100%.',colorHelp_soft:'Soft focus strength, 0–100%.',colorHelp_temperature:'−150 (cool), 0 (original), +150 (warm).',colorHelp_vignette:'Darken picture edges, 0–100%.',reasonColor:'Apply clip color',INVALID_COLOR:'Color settings must be integers within the allowed range.'});
  Object.assign(messages.ja,{upscaleAudio:'音声の扱い',upscaleAudioCopy:'元の音声をコピー（無再圧縮）',upscaleAudioAac:'AACへ再エンコード',upscaleMuxing:'元の音声を結合中',upscaleQpHelp:'CQPは0〜51。小さいほど高画質・大容量になる傾向です。既定20。',upscaleBitrateHelp:'VBR／CBRの目標映像ビットレート（0.1〜200 Mbps）。',upscaleAudioHelp:'既定は元音声の圧縮データとタイミングを保持します。AACを選んだ場合のみ音声ビットレートを指定します。',upscaleSettingsHelp:'シャープネス0：オフ、1：弱、2：中、4：強。音声は既定で無再圧縮コピー。完成品は別名で保存し、元動画は変更しません。',UPSCALE_AUDIO_COPY:'このMP4の音声はそのままコピーできません。音声を「AACへ再エンコード」に切り替えるか、通常形式のMP4を指定してください。自動では再圧縮しません。',UPSCALE_SETTINGS:'解像度・シャープネス（0〜4）、CQP（整数0〜51）、映像ビットレート（0.1〜200 Mbps）と音声設定を確認してください。'});
  Object.assign(messages.en,{upscaleAudio:'Audio handling',upscaleAudioCopy:'Copy original audio (lossless)',upscaleAudioAac:'Re-encode to AAC',upscaleMuxing:'Joining original audio',upscaleQpHelp:'CQP 0–51. Lower usually means higher quality and larger files. Default: 20.',upscaleBitrateHelp:'Target video bitrate for VBR/CBR (0.1–200 Mbps).',upscaleAudioHelp:'By default, preserve original encoded audio and timing. Audio bitrate applies only when re-encoding to AAC.',upscaleSettingsHelp:'Sharpness 0: off, 1: low, 2: medium, 4: high. Audio is copied without re-encoding by default. Save a separate file; original media stays unchanged.',UPSCALE_AUDIO_COPY:'This MP4 audio cannot be copied directly. Choose Re-encode to AAC or a regular MP4. Audio is never silently re-encoded.',UPSCALE_SETTINGS:'Check resolution, sharpness (0–4), integer CQP (0–51), video bitrate (0.1–200 Mbps), and audio settings.'});
  try { language = localStorage.getItem('mv-clip-studio-language') === 'en' ? 'en' : 'ja'; } catch {}
  function t(key, data = {}) { return (messages[language][key] || key).replace(/\{(\w+)\}/g, (_, k) => data[k] ?? ''); }
  Object.assign(messages.ja, {manual:'マニュアル',manualHelp:'日本語ユーザーマニュアルを別タブで開く（オフライン対応）'});
  Object.assign(messages.en, {manual:'Manual',manualHelp:'Open the English user manual in a new tab (available offline)'});
  Object.assign(messages.ja,{alignTimestamp:'タイムスタンプに合わせる',alignTimestampHelp:'ファイル名の開始時刻＋現在の音源開始位置へ全長の開始位置を移動します。トリム・カラーを保持し、0秒以前に出る部分はカットします。Undoで戻せます。',clipTrimInHelp:'先頭のアンカーをドラッグしてカット。←／→で1フレーム、Shift付きで5フレーム調整します。プレビューはカット前の全長です。',clipTrimOutHelp:'末尾のアンカーをドラッグしてカット。←／→で1フレーム、Shift付きで5フレーム調整します。静止画では表示の長さを変えます。'});
  Object.assign(messages.en,{alignTimestamp:'Align to timestamp',alignTimestampHelp:'Move the full clip start to the filename time plus the current soundtrack start. Keep trims and color; crop portions before zero. Undo is available.',clipTrimInHelp:'Drag the start anchor to trim. Arrow keys adjust one frame, or five with Shift. Preview auditions the full untrimmed source.',clipTrimOutHelp:'Drag the end anchor to trim. Arrow keys adjust one frame, or five with Shift. For still images, this changes the displayed duration.'});
  Object.assign(messages.ja,{boundarySwitchAt:'切替・遷移中心：{time}',boundaryNoSwitch:'現在の優先設定では映像の切替なし',boundaryTimingUpdated:'実際の映像切替に境界を合わせました。切替がなくなった、または新しい位置で範囲が成立しないトランジション {count} 件を解除しました。境界設定を確認してください。前回保存の控えは _mv-clip-studio/project.previous.json にあります。',transitionResult:'実際に映像が切り替わる時刻（隙間は中央）を中心に、前側から後側へ遷移します。'});
  Object.assign(messages.en,{boundarySwitchAt:'Switch / transition center: {time}',boundaryNoSwitch:'No visible switch with the current priority',boundaryTimingUpdated:'Boundaries now follow visible switches. Removed {count} transitions with no switch or an invalid span at the new position. Review boundary settings. The previous save is in _mv-clip-studio/project.previous.json.',transitionResult:'Transition from the outgoing to the incoming clip centered on the visible switch, or the midpoint of a gap.'});
  Object.assign(messages.ja,{filterImages:'静止画素材を表示／非表示にします。',filterVideos:'UP動画を除く通常の動画を表示します。',filterUpscaled:'ファイル名に UP_FHD、UP_FHD2、UP_720P、UP_WQHD のいずれかを含むアップスケール動画を表示します。',upscaledVideos:'UP動画',filterAudio:'音源素材を表示／非表示にします。',autoPlaceAsset:'自動配置',TIMED_OCCUPIED:'同じ全長開始位置にクリップがあるため、自動配置できません。手動で配置するにはタイムラインへドラッグしてください。',forgetMissing:'登録を削除',forgetMissingHint:'見つからない素材の登録と、この素材を使うすべての配置を削除します。音源として選択中なら選択も解除します。ファイルは削除しません。Undoで戻せます。'});
  Object.assign(messages.en,{filterImages:'Show or hide still image assets.',filterVideos:'Show regular videos, excluding upscaled copies.',filterUpscaled:'Show upscaled videos with UP_FHD, UP_FHD2, UP_720P or UP_WQHD in the filename.',upscaledVideos:'Upscaled',filterAudio:'Show or hide audio assets.',autoPlaceAsset:'Auto-place',TIMED_OCCUPIED:'A clip already has the same full start position. Auto-placement is unavailable; drag onto the timeline to place manually.',forgetMissing:'Remove entry',forgetMissingHint:'Remove this missing asset and all its placements; clear it if selected as the soundtrack. No files are deleted. Undo restores the entry.'});
  Object.assign(messages.ja,{audioAssets:'音源'});Object.assign(messages.en,{audioAssets:'Audio'});
  Object.assign(messages.ja,{saveProject:'プロジェクトを保存',exportRange:'出力範囲',exportRangeMode:'範囲',exportRangeFull:'全体（クリップと音源の長い方）',exportRangeCustom:'指定区間',exportRangeStart:'開始（秒）',exportRangeEnd:'終了（秒）',applyExportRange:'範囲を適用',exportRangeHelp:'タイムライン上の開始・終了時刻を指定します。終了時刻は区間に含めません。端数は出力1フレーム単位で切り上げます。',exportTotal:'MV全体：{time}',INVALID_EXPORT_RANGE:'出力範囲は0秒以上、開始＜終了、終了はMV全体の長さ以内にしてください。',reasonRange:'指定区間を書き出し',reasonTail:'音源末尾まで静止フレームで補完',tailHold:'最終クリップの最終フレームで補完',outputStart:'書き出し開始',summary:'{count}クリップ ｜ MV全体 {duration}',audioLong:'末尾 {duration} は最終フレームで補完'});
  Object.assign(messages.en,{saveProject:'Save project',exportRange:'Export range',exportRangeMode:'Range',exportRangeFull:'Full (longer of clips and soundtrack)',exportRangeCustom:'Custom interval',exportRangeStart:'Start (seconds)',exportRangeEnd:'End (seconds)',applyExportRange:'Apply range',exportRangeHelp:'Use timeline start/end times. The end is exclusive. Fractional durations round up to one output frame.',exportTotal:'Full MV: {time}',INVALID_EXPORT_RANGE:'Use 0 ≤ start < end, with end within the full MV duration.',reasonRange:'Export a selected interval',reasonTail:'Hold the final frame through the soundtrack tail',tailHold:'Hold the final visible clip frame',outputStart:'Export start',summary:'{count} clips | Full MV {duration}',audioLong:'Hold the final frame for {duration} at the end'});
  Object.assign(messages.ja,{
    standalone:'独立プロジェクト',standaloneHint:'この作品はPrepの企画を使わず、選択したフォルダの mv-clip-project.json に保存します。',
    PREP_MISSING:'この編集には元の MV Clip Prep の project.json が必要です。元のファイルを戻してください。旧形式の作品は固定版 v1.0.6 で開けます。',
    PREP_INVALID:'Prep の project.json を読み込めません。形式・カットの時刻・素材パスを確認してください。',
    PREP_MULTIPLE:'複数の Prep プロジェクトがあります。対象の MVフォルダを直接選んでください。',
    PREP_CHANGED:'保存した編集と project.json のプロジェクトIDが異なります。元の project.json を確認してください。',
    cutSummary:'本編 {placed}/{total}　未配置 {left}',cutSummaryHint:'Prep のカット一覧で未配置の本編とテイクを確認します。',
    cutTitle:'カット一覧',onlyUnplaced:'未配置の本編のみ',notPlaced:'未配置',noTake:'動画なし',allPlaced:'すべての本編カットを配置済みです。',
    prepInsert:'カットイン・手動',prepManual:'手動配置',prepPlanned:'予定時刻',showTake:'素材一覧で表示',prepPlaced:'配置済み',
    TIMED_NAME:'本編カットまたは時刻付きの素材を選んでください。カットインは手動で配置します。',
    prepTrack:'Prep 指定音源',prepAudioMissing:'Prep 指定音源を利用できません（{path}）。別の音源は手動で設定できます。',
    shape_landscape:'横長',shape_portrait:'縦長',shape_square:'正方形',
    alignTimestampHelp:'ファイル名の時刻、または本編の予定時刻に音源開始位置を加え、クリップ全長の先頭を合わせます。'
  });
  Object.assign(messages.en,{
    standalone:'Standalone',standaloneHint:'This project uses the selected folder’s mv-clip-project.json and does not require a Prep plan.',
    PREP_MISSING:'This saved edit requires its original MV Clip Prep project.json. Restore that file or use v1.0.6 for legacy projects.',
    PREP_INVALID:'Cannot read the Prep project.json. Check its format, cut times and media paths.',
    PREP_MULTIPLE:'Multiple Prep projects found. Select one MV folder directly.',
    PREP_CHANGED:'The saved edit and project.json have different project IDs. Check the original project.json.',
    cutSummary:'Main {placed}/{total} · {left} unplaced',cutSummaryHint:'Review unplaced main cuts and available takes from Prep.',
    cutTitle:'Cut list',onlyUnplaced:'Unplaced main cuts only',notPlaced:'Unplaced',noTake:'No video',allPlaced:'All main cuts are placed.',
    prepInsert:'Cut-in · manual',prepManual:'Manual',prepPlanned:'Planned time',showTake:'Show in media',prepPlaced:'Placed',
    TIMED_NAME:'Choose a main cut or timestamped asset. Place cut-ins manually.',
    prepTrack:'Prep soundtrack',prepAudioMissing:'Prep soundtrack unavailable ({path}). You can choose another track manually.',
    shape_landscape:'Landscape',shape_portrait:'Portrait',shape_square:'Square',
    alignTimestampHelp:'Align the full clip to the filename time or planned main cut time plus the soundtrack start.'
  });
  const placedJa='配置 {count}本・スキップ {skipped}本（指定区間と実尺の差あり {mismatch}本）';
  const placedEn='Placed {count} · Skipped {skipped} · Duration mismatches {mismatch}';
  Object.assign(messages.ja,{
    autoPlaceHint:'表示中の未使用素材のうち、時刻付き素材やPrepの本編を末尾から配置します。カットインは手動で配置してください。音源が未設定ならPrepの指定または一覧の音源を使います。全体を1回で元に戻せます。',
    stillPlaceHint:'表示中の静止画をファイル名順で音源の長さに均等配置します。音源がない場合は1枚3秒です。1回で元に戻せます。',
    stillPlacedSong:'静止画{count}枚を音源に合わせて均等に配置しました　{track}',
    stillPlacedDefault:'静止画{count}枚を1枚3秒で配置しました。',
    stillSongTooShort:'音源の長さが静止画の枚数に足りません。1枚につき最低1フレーム必要です。',
    stillAudioUnavailable:'音源を読み込めないため静止画を配置しませんでした。音源を確認してください。',
    rollHint:'左右にドラッグすると、前後の静止画の表示時間を同時に調整できます。Escでキャンセル。',
    rollTimes:'切替 {at}　前 {before}　後 {after}',rollPosition:'切り替え {at}　前 {before}　後 {after}　Escでキャンセル'
  });
  Object.assign(messages.en,{
    autoPlaceHint:'Place unused visible timestamped media or Prep main cuts in reverse list order. Place cut-ins manually. If no soundtrack is set, use the Prep selection or an available audio file. One Undo reverses the batch.',
    stillPlaceHint:'Spread visible stills over the song in filename order. Without audio, use three seconds per image. One Undo reverses the batch.',
    stillPlacedSong:'Spread {count} stills evenly over {track}.',
    stillPlacedDefault:'Placed {count} stills at three seconds each.',
    stillSongTooShort:'The song is too short. Each still needs at least one frame.',
    stillAudioUnavailable:'Could not load the soundtrack. Check the audio file and try placing stills again.',
    rollHint:'Drag left or right to adjust both still durations. Press Esc to cancel.',
    rollTimes:'Cut {at} · Before {before} · After {after}',rollPosition:'Cut {at} · Before {before} · After {after} · Esc to cancel'
  });
  Object.assign(messages.ja,{autoPlaceAll:'全自動配置',autoPlaceResult:placedJa,autoPlaceWithAudio:placedJa+'　音源に設定しました　{track}',autoPlaceAudioFailed:placedJa+'　音源を読み込めませんでした　{track}'});
  Object.assign(messages.en,{autoPlaceAll:'Auto-place all',autoPlaceResult:placedEn,autoPlaceWithAudio:placedEn+' · Soundtrack set to {track}',autoPlaceAudioFailed:placedEn+' · Could not load {track}'});
  Object.assign(messages.ja,{
    expandedPreview:'拡大プレビュー',expandPreview:'拡大',expandPreviewHelp:'プレビューを拡大（映像のダブルクリックでも切り替え）',
    previewQuality:'プレビュー品質',previewAuto:'自動',previewHigh:'高画質',previewLight:'軽量',
    previewQualityHelp:'プレビュー品質（全画面共通）｜自動は表示サイズと負荷に合わせて調整、高画質は原寸、軽量は小さな解像度を優先。停止・撮影・MP4は原寸です。',
    reducedPlayback:'軽量表示',playbackDetail:'再生中の描画 {width} × {height} ・ 目標 {fps} fps。停止すると原寸で表示します。',
    presetGPU:'カラープリセットをWebGL 2で処理しています。動画のデコードやMP4エンコードの方式は含みません。',
    presetCPU:'カラープリセットをCPUで処理しています。再生が重い場合はプレビュー品質を「軽量」にしてください。',
    collapsePreview:'戻る',collapsePreviewHelp:'通常のプレビューに戻る（Esc）',
    expandedSeek:'再生位置を変更して一時停止。←／→で1コマずつ移動します。',
    captureFrame:'表示中の映像をPNGで保存し、静止画素材に追加します。',
    clipCaptureFrame:'調整中のカラーを含む表示フレームをPNG素材として保存します。キャンセル後も残ります。',
    detailEnd:'クリップの末尾へ移動します。試聴区間を指定した場合はその区間の最終フレームへ移動します。',
    clipRangeTimes:'試聴区間の開始時刻と終了時刻（プロジェクト時間）',
    frameSaved:'静止画素材に追加しました　{path}',
    frameSaveFailed:'静止画を保存できませんでした。フォルダの書き込み権限と空き容量を確認してください。'
  });
  Object.assign(messages.en,{
    expandedPreview:'Expanded preview',expandPreview:'Expand',expandPreviewHelp:'Expand preview (double-click the picture to toggle)',
    previewQuality:'Preview quality',previewAuto:'Auto',previewHigh:'High',previewLight:'Light',
    previewQualityHelp:'Preview quality for all players. Auto adapts to size and load. High uses full resolution. Light favors lower resolution. Paused frames, snapshots and MP4 use full resolution.',
    reducedPlayback:'Reduced',playbackDetail:'Playback at {width} × {height}, target {fps} fps. Pause for full resolution.',
    presetGPU:'Color preset rendered with WebGL 2. This indicator covers only the preset, independent of video decoding and MP4 encoding.',
    presetCPU:'CPU color preset processing. Try Light preview quality if playback stutters.',
    collapsePreview:'Back',collapsePreviewHelp:'Return to normal preview (Esc)',
    expandedSeek:'Seek and pause. Use Left or Right to step one frame.',
    captureFrame:'Save the displayed frame as a PNG and add it to still images.',
    clipCaptureFrame:'Save the displayed frame with pending color adjustments as a PNG asset. Cancel keeps the PNG.',
    detailEnd:'Go to the last frame of the clip or of the custom audition range, if set.',
    clipRangeTimes:'Audition start and end in project time',
    frameSaved:'Added a still image · {path}',
    frameSaveFailed:'Could not save the still image. Check folder permissions and available disk space.'
  });
  Object.assign(messages.ja,{
    estimatedTemperature:'推定色温度',estimateHelp:'元のコマの赤と青の偏りに、色温度バーの値を足した目安です。負は寒色、正は暖色、0は中立。— は測定できない場合です。',
    temperaturePrompt:'映像の白やグレーの部分をクリックしてください。',temperatureAuto:'自動',temperatureAutoHelp:'白やグレーに近い領域をコマごとに自動で探します。',
    temperaturePick:'スポイト',temperaturePickHelp:'一時停止して、プレビューの白やグレーの部分をクリックします。再生やシークで自動測定に戻ります。'
  });
  Object.assign(messages.en,{
    estimatedTemperature:'Est. temp.',estimateHelp:'Red–blue balance of the source frame plus the Temperature setting. Negative is cool, positive is warm, 0 is neutral. A dash means unavailable.',
    temperaturePrompt:'Click a white or gray area in the image.',temperatureAuto:'Auto',temperatureAutoHelp:'Find likely white and gray areas in each frame automatically.',
    temperaturePick:'Eyedropper',temperaturePickHelp:'Pause and click a white or gray area in the preview. Playback or seeking restores Auto.'
  });
  Object.assign(messages.ja,{
    workspaceTabs:'素材、全体カラー、プリセット、タイトル、出力、アップスケール',titleTab:'タイトル',titleEnabled:'全編に表示',
    titleEnabledHelp:'文字や装飾を残したまま、タイトルの表示を切り替えます。',
    titleTextHelp:'MVの最初から最後まで表示する1行の文字列です。空欄にすると表示されません。',titlePlaceholder:'曲名やアーティスト名を入力',
    titleX:'左から X (%)',titleY:'上から Y (%)',titleSize:'サイズ (短辺の%)',
    titleXHelp:'画面の左端から文字の左端までの距離を画面幅の割合で指定します。',
    titleYHelp:'画面の上端から文字の上端までの距離を画面の高さの割合で指定します。',
    titleSizeHelp:'画面の短辺に対する文字サイズの割合。初期値は3％です。',
    titlePixels:'文字 {size} px　縁取り {outline} px　影 {shadow} px',
    titleFont:'フォント名',titleDefaultFont:'標準ゴシック',titleColor:'文字色',titleBold:'太字',titleItalic:'斜体',
    titleSerif:'標準明朝',titleMonospace:'等幅',titleCustomFont:'フォント名を直接入力',
    titleYuGothic:'游ゴシック',titleYuMincho:'游明朝',titleMeiryo:'メイリオ',titleMsGothic:'ＭＳ ゴシック',titleMsMincho:'ＭＳ 明朝',
    titleFontHelp:'端末にないフォントは代替フォントで表示します。一覧にない名前は直接入力できます。',
    titleOutline:'縁取り (%)',titleShadow:'影 (%)',titleOutlineColor:'縁取りの色',titleShadowColor:'影の色',
    titleOutlineHelp:'文字サイズに対する外側の縁取り幅の割合。0で縁取りなし。',titleShadowHelp:'文字サイズに対する右下へのずらし量の割合。0で影なし。',
    reasonTitle:'タイトルを合成',INVALID_TITLE:'タイトルの文字列・位置・フォント・装飾の設定を確認してください。'
  });
  Object.assign(messages.en,{
    workspaceTabs:'Assets, global color, presets, title, output and upscale',titleTab:'Title',titleEnabled:'Show throughout',
    titleEnabledHelp:'Show or hide the title while keeping its text and style.',
    titleTextHelp:'One line shown throughout the MV. Leave it blank to hide it.',titlePlaceholder:'Song title or artist name',
    titleX:'From left X (%)',titleY:'From top Y (%)',titleSize:'Size (% of short side)',
    titleXHelp:'Left edge of the text as a percentage of the canvas width.',
    titleYHelp:'Top edge of the text as a percentage of the canvas height.',
    titleSizeHelp:'Font size as a percentage of the shorter canvas edge. Default 3%.',
    titlePixels:'Text {size} px · Outline {outline} px · Shadow {shadow} px',
    titleFont:'Font name',titleDefaultFont:'Default sans serif',titleColor:'Color',titleBold:'Bold',titleItalic:'Italic',
    titleSerif:'Default serif',titleMonospace:'Monospace',titleCustomFont:'Enter a font name',
    titleYuGothic:'Yu Gothic',titleYuMincho:'Yu Mincho',titleMeiryo:'Meiryo',titleMsGothic:'MS Gothic',titleMsMincho:'MS Mincho',
    titleFontHelp:'Unavailable fonts use a fallback. Choose “Enter a font name” for other local fonts.',
    titleOutline:'Outline (%)',titleShadow:'Shadow (%)',titleOutlineColor:'Outline color',titleShadowColor:'Shadow color',
    titleOutlineHelp:'Outer stroke width as a percentage of font size. Zero disables it.',titleShadowHelp:'Offset down and right as a percentage of font size. Zero disables it.',
    reasonTitle:'Render title',INVALID_TITLE:'Check the title text, position, font and effects.'
  });
  Object.assign(messages.ja,{
    clearTimeline:'タイムラインをクリア',clearTimelineHelp:'タイムラインをクリアします。確認後に実行し、Undoで戻せます。',
    clearTitle:'タイムラインをクリアしますか？',clearApply:'クリアする',
    clearDescription:'映像と音源の配置、クリップの調整、境界設定をすべて解除します。音源位置は0秒、出力範囲は全体に戻ります。素材ファイル、タイトル、解像度の設定、書き出し済みの動画は残ります。Undoで戻せます。',
    boundaryFadeShortcut:'クリックで境界を編集。Ctrl＋クリックで8フレームのフェードを設定。',
    boundaryRemoveShortcut:'クリックで境界を編集。Ctrl＋クリックでトランジションを解除。もう一度Ctrl＋クリックで8フレームのフェードを設定。'
  });
  Object.assign(messages.en,{
    clearTimeline:'Clear timeline',clearTimelineHelp:'Clear the timeline after confirmation. You can undo this action.',
    clearTitle:'Clear the timeline?',clearApply:'Clear timeline',
    clearDescription:'This removes all clips, clip adjustments, boundaries and the soundtrack from the timeline. Audio timing returns to zero and the export range resets to Full. Source files, titles, resolution settings and exported videos stay intact. You can undo this action.',
    boundaryFadeShortcut:'Click to edit the boundary. Ctrl+click to add an 8-frame fade.',
    boundaryRemoveShortcut:'Click to edit the boundary. Ctrl+click to remove the transition. Ctrl+click again to add an 8-frame fade.'
  });
  Object.assign(messages.ja,{
    clipLook:'クリップの見た目',effectsTitle:'エフェクト',fxReset:'エフェクトをリセット',
    fx_none:'なし',fx_in:'先頭',fx_out:'末尾',fx_both:'先頭 ＋ 末尾',fx_full:'全体',
    fxStart:'開始',fxEnd:'終了',fxStartHelp:'トリム後の先頭を表示します。',fxEndHelp:'トリム後の最終フレームを表示します。',
    fxFrames:'変化に使うフレーム数（初期値12）',fxMode:'先頭・末尾は通常のカラー設定との間で変化します。全体は開始値から終了値まで変化します。',
    fx_brightness:'−100で黒、0でカラー調整後の映像、＋100で白になります。',
    fx_soft:'0でソフトなし、100で最大のぼかしになります。',fx_saturation:'−100で白黒、0で元の彩度、＋100で最大の彩度になります。',
    fxCamera:'カメラ',fxCameraHelp:'映像の切り取り位置を動かします。パンの方向はカメラが向かう方向です。',
    fx_zoomIn:'ズームイン',fx_zoomOut:'ズームアウト',fx_left:'左へパン',fx_right:'右へパン',fx_up:'上へパン',fx_down:'下へパン',fx_custom:'カスタム',
    fx_zoom:'拡大率',fx_x:'X位置',fx_y:'Y位置',fx_zoomHelp:'100～400％。100％は現在のサイズ合わせを維持します。',
    fx_xHelp:'切り取れる幅の左端が0％、中央が50％、右端が100％です。',fx_yHelp:'切り取れる高さの上端が0％、中央が50％、下端が100％です。',
    fxEase:'動き',fx_smooth:'なめらか',fx_linear:'等速',fxEaseHelp:'なめらかを選ぶと最初と最後にゆっくり動きます。',
    fxShort:'尺に合わせて短縮中',fxTimingHelp:'トリム後の範囲が基準です。尺が足りない場合は指定フレーム数を保ったまま変化の時間を短縮します。',
    reasonEffects:'クリップのエフェクトを適用',INVALID_EFFECTS:'クリップのエフェクト設定が正しくありません。'
  });
  Object.assign(messages.en,{
    clipLook:'Clip appearance',effectsTitle:'Effects',fxReset:'Reset effects',
    fx_none:'None',fx_in:'Start',fx_out:'End',fx_both:'Start + end',fx_full:'Full clip',
    fxStart:'Start',fxEnd:'End',fxStartHelp:'Show the first frame after trimming.',fxEndHelp:'Show the last frame after trimming.',
    fxFrames:'Effect duration in frames (default 12)',fxMode:'Start and end blend with your Color settings. Full clip goes from the start value to the end value.',
    fx_brightness:'−100 is black, 0 is the graded image and +100 is white.',
    fx_soft:'0 disables soft focus. 100 gives maximum blur.',fx_saturation:'−100 is monochrome, 0 is original saturation and +100 is maximum saturation.',
    fxCamera:'Camera',fxCameraHelp:'Move the crop across the image. Pan directions describe camera movement.',
    fx_zoomIn:'Zoom in',fx_zoomOut:'Zoom out',fx_left:'Pan left',fx_right:'Pan right',fx_up:'Pan up',fx_down:'Pan down',fx_custom:'Custom',
    fx_zoom:'Zoom',fx_x:'X position',fx_y:'Y position',fx_zoomHelp:'100–400%. At 100% the current framing is preserved.',
    fx_xHelp:'0% is the leftmost crop, 50% the center and 100% the rightmost crop.',fx_yHelp:'0% is the topmost crop, 50% the center and 100% the bottommost crop.',
    fxEase:'Motion',fx_smooth:'Smooth',fx_linear:'Linear',fxEaseHelp:'Smooth slows down at both ends.',
    fxShort:'Shortened to fit',fxTimingHelp:'Timing follows the trimmed clip. Short clips compress the effect without changing the saved frame counts.',
    reasonEffects:'Clip effects',INVALID_EFFECTS:'Invalid clip effect settings.'
  });
  Object.assign(messages.ja,{
    globalTab:'全体カラー',globalHelp:'個別カラーの後に、映像全体の色を調整します。タイトルには適用しません。',
    globalEnabled:'基本カラー',globalEnabledHelp:'全体の基本調整だけをオン・オフします。プリセットは変わりません。',
    presetGroup_film:'フィルム・写真',presetGroup_mono:'モノクロ',presetGroup_tv:'テレビ・ビデオ',presetGroup_cinema:'シネマ',presetGroup_mood:'ムード',presetGroup_special:'特殊表現',
    preset_archive:'昭和の記録映像',preset_mono_tv:'昭和の白黒テレビ',preset_classic:'クラシック映画',
    preset_teal:'ティール＆オレンジ',preset_silver:'銀残し風',preset_slate:'シネマティック低彩度',preset_pastel:'パステル調',
    preset_amber:'琥珀の夕映え',preset_moon:'月明かり',preset_neon:'ネオンナイト',preset_aqua:'夏の透明感',preset_rose:'桜霞',
    preset_scarlet:'赤だけを残す',preset_ink:'二色刷り・紺と杏',
    presetHint_archive:'黒を浮かせた黄緑寄りの退色と軽い周辺減光。',presetHint_mono_tv:'明暗差を抑えた柔らかい白黒の階調。',presetHint_classic:'髪の黒を締め、肌を明るく見せる白黒と周辺減光。',
    presetHint_teal:'青緑の影と暖かい肌色。',presetHint_silver:'彩度を落とし、黒と反射を強調します。',presetHint_slate:'青灰色の中に肌や灯りの暖色を残します。',
    presetHint_pastel:'影を明るくし、元の色を淡く見せます。',presetHint_amber:'蜂蜜色の光と赤紫の影。',presetHint_moon:'中間調を深い青に寄せ、明るい光を残します。',
    presetHint_neon:'紫の影と鮮やかなシアン。',presetHint_aqua:'すっきりした白と水色寄りの緑や空。',presetHint_rose:'薄紫の影と桜色の光。',
    presetHint_scarlet:'赤に近い部分だけに色を残します。赤みの強い肌にも反応します。',presetHint_ink:'明暗を紺と杏色のグラデーションに置き換えます。',
    clipPresetStatus:'個別プリセット',reasonClipPreset:'クリップのプリセットを適用',
    presetInherit:'全体設定に従う',presetInheritHint:'全体のプリセットと効き具合に連動します。個別に指定するには色調を選びます。',
    presetNoneHint:'この配置には全体のプリセットも適用しません。基本カラーは変わりません。',
    clipPresetEnableHint:'個別指定のオン・オフ。オフでも全体のプリセットは重ねません。',
    globalActive:'全体カラーを適用中',globalInactive:'全体カラーは未適用です。値を変更すると有効になります。',
    globalExcluded:'このクリップは全体カラーの対象外です。',globalPartial:'切り替え中の一方のクリップは全体カラーの対象外です。',
    globalBefore:'比較中・全体カラーなし（書き出しには設定を反映）',
    globalResetHelp:'全体の基本カラーだけをリセットします。プリセットと個別カラーは残ります。',
    presetTab:'プリセット',presetTabHelp:'全体に使うカラープリセットと効き具合を選びます。',
    presetReset:'プリセットを解除',presetResetHelp:'全体のカラープリセットを「なし」に戻します。個別指定と基本カラーは残ります。',
    presetLabel:'カラープリセット',presetEnable:'カラープリセットを適用',presetNone:'なし',presetStrength:'効き具合',
    presetEnableHint:'選択したプリセットと効き具合を保持して、色調だけをオン・オフします。',
    presetStrengthHint:'0で効果なし、100で標準、最大150。基本の調整値は変わりません。',
    presetHint:'基本の全体カラーに重ねる色調を選びます。「なし」でプリセットだけを解除します。',
    preset_kodacolor:'コダカラー風',preset_agfacolor:'アグファカラー風',preset_showa:'昭和の退色プリント',preset_cinema:'1970年代・映画風',
    preset_vhs:'VHSテープ',preset_heisei:'平成ビデオ',preset_crt:'家庭のブラウン管',preset_show:'歌番組の録画',
    presetHint_kodacolor:'暖かい肌、クリーム色の白、黄緑寄りの木々。',presetHint_agfacolor:'青緑の影と淡い青。肌にピンクを残します。',
    presetHint_showa:'赤茶に浮く黒と黄ばんだ白。彩度を抑えます。',presetHint_cinema:'緑の影、暖かな光、控えめな周辺減光。',
    presetHint_vhs:'浅い黒と少し青みのある白。テープの色調のみを再現します。',presetHint_heisei:'青白い白と明るい黒。肌の色味は抑えめです。',
    presetHint_crt:'深い黒と明るい白。鮮やかなテレビの色調です。',presetHint_show:'赤紫の影と温かい照明の色調です。',
    color_hue:'色合い',colorHelp_hue:'色相を−180°から＋180°まで回転します。',
    color_soft_fine:'前段ソフト',colorHelp_soft_fine:'ソフトより細かい範囲をぼかし、髪や輪郭の鋭さを抑えます。0〜100%。',
    clipGlobal:'全体の基本カラーを適用',clipGlobalHelp:'全体の基本調整だけをこの配置に適用します。プリセットは別に選べます。',
    clipCopy:'前のクリップからコピー',clipCopyHelp:'直前に映るクリップから個別カラー、左右反転、プリセット指定をコピーします。エフェクトや全体の基本カラーの適用は変わりません。',
    clipResetHint:'個別カラーと左右反転をリセットします。プリセットは残ります。',
    showOriginal:'補正前を表示',showEdited:'調整後に戻る',compareGlobal:'適用前を表示',compareZoom:'拡大前を表示',
    clipCompareHelp:'個別カラー、全体カラー、エフェクトを外した映像と比較します。設定は変わりません。',
    globalCompareHelp:'全体の基本カラーと全体から引き継いだプリセットを外して比較します。個別指定は残ります。',
    outputZoom:'全体の拡大率（%）',outputZoomHelp:'100〜110%を0.1%刻みで指定。映像の中心を拡大して端を切り取ります。タイトルの位置とサイズは変わりません。',
    zoomPresetHelp:'102%に拡大して、素材に焼き込まれた細い黒帯を画面外に出します。顔や文字の見切れも確認してください。',
    zoomReset:'リセット',zoomResetHelp:'全体の拡大率を100%に戻します。',
    zoomCompareHelp:'拡大率100%での表示と比較します。保存・書き出しには影響しません。',
    INVALID_OUTPUT_ZOOM:'全体の拡大率は100〜110%の範囲で0.1%刻みで指定してください。',
    reasonGlobalColor:'全体カラーを適用',reasonZoom:'全体の拡大率を反映'
  });
  Object.assign(messages.en,{
    globalTab:'Global color',globalHelp:'Adjust the picture after individual clip colors. Titles stay unchanged.',
    globalEnabled:'Basic color',globalEnabledHelp:'Toggle basic global adjustments independently of the preset.',
    presetGroup_film:'Film & photography',presetGroup_mono:'Monochrome',presetGroup_tv:'TV & video',presetGroup_cinema:'Cinema',presetGroup_mood:'Mood',presetGroup_special:'Special effects',
    preset_archive:'Showa documentary',preset_mono_tv:'Showa black-and-white TV',preset_classic:'Classic cinema',
    preset_teal:'Teal & Orange',preset_silver:'Bleach Bypass',preset_slate:'Muted Cinema',preset_pastel:'Pastel',
    preset_amber:'Amber Hour',preset_moon:'Moonlight',preset_neon:'Neon Night',preset_aqua:'Summer Air',preset_rose:'Rose Mist',
    preset_scarlet:'Selective Red',preset_ink:'Navy & Apricot',
    presetHint_archive:'Lifted blacks, faded yellow-green tones and gentle edge shading.',presetHint_mono_tv:'Soft monochrome with gentle contrast.',presetHint_classic:'Rich blacks, bright faces and darkened corners in monochrome.',
    presetHint_teal:'Teal shadows and warm skin.',presetHint_silver:'Muted colors with deep blacks and bright reflections.',presetHint_slate:'Quiet blue-grays with warmth in faces and lamps.',
    presetHint_pastel:'Lifted shadows and soft colors.',presetHint_amber:'Honey-colored light and plum shadows.',presetHint_moon:'Deep blue midtones with soft pools of light.',
    presetHint_neon:'Violet shadows and electric cyan accents.',presetHint_aqua:'Clean whites, turquoise greens and bright skies.',presetHint_rose:'Lilac shadows and blush highlights.',
    presetHint_scarlet:'Isolate red shades. Reddish skin may also retain color.',presetHint_ink:'Map dark to light tones onto a navy to apricot gradient.',
    clipPresetStatus:'Clip preset',reasonClipPreset:'Clip color preset',
    presetInherit:'Use global setting',presetInheritHint:'Follow the global preset and strength. Choose a look to override it.',
    presetNoneHint:'Skip the global preset for this placement. Basic color is unchanged.',
    clipPresetEnableHint:'Toggle this override. The global preset stays excluded when off.',
    globalActive:'Global color applied',globalInactive:'No global color applied. Edit a value to enable it.',
    globalExcluded:'This clip is excluded from global color.',globalPartial:'One side of this transition is excluded from global color.',
    globalBefore:'Comparing without global color. Export uses your settings.',
    globalResetHelp:'Reset basic global adjustments. Keep presets and individual clip colors.',
    presetTab:'Presets',presetTabHelp:'Set the project color preset and its strength.',
    presetReset:'Clear preset',presetResetHelp:'Clear the project preset. Keep clip overrides and basic adjustments.',
    presetLabel:'Color preset',presetEnable:'Apply color preset',presetNone:'None',presetStrength:'Strength',
    presetEnableHint:'Toggle the preset while keeping its type and strength. Basic adjustments stay active.',
    presetStrengthHint:'0 removes the effect, 100 is standard and 150 is the maximum. Basic adjustments stay unchanged.',
    presetHint:'Choose a tone to apply after global adjustments. None clears just the preset.',
    preset_kodacolor:'Kodacolor',preset_agfacolor:'Agfacolor',preset_showa:'Faded Showa print',preset_cinema:'1970s cinema',
    preset_vhs:'VHS tape',preset_heisei:'Heisei video',preset_crt:'Home CRT',preset_show:'Music show recording',
    presetHint_kodacolor:'Warm skin, creamy whites and golden greens.',presetHint_agfacolor:'Teal shadows, soft blues and rosy skin.',
    presetHint_showa:'Reddish blacks, yellowed whites and muted colors.',presetHint_cinema:'Green shadows, warm highlights and a gentle vignette.',
    presetHint_vhs:'Lifted blacks and slightly blue whites. Tape color only.',presetHint_heisei:'Cool whites, lifted blacks and restrained skin tones.',
    presetHint_crt:'Deep blacks, bright whites and vibrant TV colors.',presetHint_show:'Magenta shadows and warm stage lighting.',
    color_hue:'Hue',colorHelp_hue:'Rotate the hue between −180° and +180°.',
    color_soft_fine:'Fine soft focus',colorHelp_soft_fine:'Soften small details before applying soft focus. 0–100%.',
    clipGlobal:'Use global basic color',clipGlobalHelp:'Apply basic global adjustments to this placement. Choose its preset separately.',
    clipCopy:'Copy previous colors',clipCopyHelp:'Copy the preceding visible clip’s colors, flip and preset selection. Keep effects and basic global inclusion.',
    clipResetHint:'Reset clip colors and flip. Keep the preset selection.',
    showOriginal:'Show original',showEdited:'Show edited',compareGlobal:'Show before',compareZoom:'Show at 100%',
    clipCompareHelp:'Compare without clip color, global color or effects. Settings stay unchanged.',
    globalCompareHelp:'Preview without global adjustments and inherited presets. Clip overrides stay visible.',
    outputZoom:'Overall zoom (%)',outputZoomHelp:'Enlarge the center of the picture from 100 to 110% in 0.1% steps. Titles keep their position and size.',
    zoomPresetHelp:'Try 102% to crop thin embedded black bars. Check faces and text near the edges.',
    zoomReset:'Reset',zoomResetHelp:'Return overall zoom to 100%.',
    zoomCompareHelp:'Preview at 100% zoom. Saving and exporting still use the settings.',
    INVALID_OUTPUT_ZOOM:'Set overall zoom between 100 and 110% in 0.1% steps.',
    reasonGlobalColor:'Global color',reasonZoom:'Overall zoom'
  });
  Object.assign(messages.ja,{
    replaceVideos:'一括差し替え',replaceTitle:'通常動画とUP動画の一括差し替え',
    replaceHelp:'配置やトリム、色、エフェクト、境界を残して、同一テイクの動画に差し替えます。',
    replaceUp:'通常動画 → UP動画',replaceOriginal:'UP動画 → 通常動画',replaceQuality:'UP形式',
    replaceAuto:'自動（ファイル名の逆順）',replaceQualityHelp:'自動では同一テイクの候補をファイル名の逆順で選びます。形式指定時は該当するUP動画だけを使います。',
    replaceInfo:'素材フィルターに関係なく、同じテイクの動画を探します。配置位置・トリム・カラー・エフェクト・境界は維持します。元ファイルは変更されず、まとめてUndoできます。',
    replaceSummary:'差し替え {count} 件　見送り {skip} 件　変更後の画面 {width} × {height}',
    replaceApply:'まとめて差し替え',replaceEmpty:'この方向で差し替える動画は配置されていません。',replaceSkip:'見送り',
    replaceUnknown:'ファイル名からテイクを特定できません。',replaceMissing:'対応する動画がありません。素材を追加した場合は「更新」を押してください。',
    replaceAmbiguous:'同じ形式の候補が複数あります。',replaceFps:'フレームレートが一致しません。',
    replaceShort:'差し替え先の動画が使用区間より短くなっています。',replaceClock:'トリム位置を正確に保持できません。',
    spliceBoth:'ここで切り替え',spliceBefore:'前の末尾をここに',spliceAfter:'後の先頭をここに',
    spliceBothHelp:'シーク位置で前の末尾と後の先頭を揃えます。カットインは内側のクリップだけを調整します。',
    spliceBeforeHelp:'前のクリップの末尾だけをシーク位置に合わせます。',spliceAfterHelp:'後のクリップの先頭だけをシーク位置に合わせます。',
    spliceInOnly:'本編を残し、カットインの先頭だけを調整します。',spliceOutOnly:'本編を残し、カットインの末尾だけを調整します。',
    spliceBeforeRange:'前の末尾をここに設定できません。元動画の範囲内で1フレーム以上残してください。',
    spliceAfterRange:'後の先頭をここに設定できません。元動画の範囲内で1フレーム以上残してください。',
    spliceConflict:'この位置では前後の切り替えや既存のトランジションを維持できません。',
    spliceBackground:'カットインの境界では背景クリップを維持します。',
    transitionWhite:'白経由フェード',transitionBlack:'黒経由フェード',transitionCenter:'中央開き'
  });
  Object.assign(messages.en,{
    replaceVideos:'Replace videos',replaceTitle:'Replace original and upscaled clips',
    replaceHelp:'Switch to the same take while keeping timing, trims, colors, effects and boundaries.',
    replaceUp:'Original → Upscaled',replaceOriginal:'Upscaled → Original',replaceQuality:'Upscale type',
    replaceAuto:'Auto (reverse filename order)',replaceQualityHelp:'Auto checks matching takes in reverse filename order. Choose a type to restrict the search.',
    replaceInfo:'All assets are searched regardless of filters. Replacements keep timing, trims, colors, effects and boundaries. Source files stay intact. Undo reverts the whole batch.',
    replaceSummary:'Replace {count} · Skip {skip} · Resulting canvas {width} × {height}',
    replaceApply:'Apply replacements',replaceEmpty:'No videos on the timeline match this direction.',replaceSkip:'Skipped',
    replaceUnknown:'Cannot identify the take from the filename.',replaceMissing:'No matching video. Refresh after adding files.',
    replaceAmbiguous:'Several candidates of the same type.',replaceFps:'Frame rates differ.',
    replaceShort:'The replacement does not cover the used interval.',replaceClock:'Cannot preserve the exact trim timing.',
    spliceBoth:'Switch here',spliceBefore:'End previous here',spliceAfter:'Start next here',
    spliceBothHelp:'Align both edges to the playhead. For a cut-in, only its own edge moves.',
    spliceBeforeHelp:'Set just the outgoing end at the playhead.',spliceAfterHelp:'Set just the incoming start at the playhead.',
    spliceInOnly:'Only the start of the cut-in moves. The background stays intact.',spliceOutOnly:'Only the end of the cut-in moves. The background stays intact.',
    spliceBeforeRange:'Choose an end inside the outgoing source and keep at least one frame.',
    spliceAfterRange:'Choose a start inside the incoming source and keep at least one frame.',
    spliceConflict:'This position would break the switch or remove an existing transition.',
    spliceBackground:'The background stays intact at cut-in boundaries.',
    transitionWhite:'Fade through white',transitionBlack:'Fade through black',transitionCenter:'Center open'
  });
  Object.assign(messages.ja,{
    fine_title:'詳細調整',
    fine_modified:'調整済み',
    fine_reset:'初期値に戻す',
    fine_resetHint:'選択中のプリセットの詳細だけを初期値に戻します。効き具合とオン・オフは保持します。',
    fine_copy:'全体設定をコピーして調整',
    fine_copyHint:'現在の全体プリセットをこのクリップにコピーして、個別に編集します。',
    fine_section:'調整項目',
    fine_target:'RGBの調整先',
    fine_basic:'基本調整',
    fine_levels:'レベル補正',
    fine_rgb:'色分け・RGB',
    fine_curve:'トーンカーブ',
    fine_color:'発色・彩度',
    fine_masks:'色域・光の範囲',
    fine_tone_strength:'色調の濃さ',
    fine_tone_strengthHint:'色変換の割合です。0にしても周辺減光は残ります。',
    fine_saturation:'彩度',
    fine_saturationHint:'100で元の彩度。特定色の彩度は「発色・彩度」で調整します。',
    fine_contrast:'コントラスト',
    fine_gamma:'中間調の指数',
    fine_gammaHint:'1が標準です。小さくすると中間調が明るく、大きくすると暗くなります。',
    fine_black:'黒レベル',
    fine_white:'白レベル',
    fine_lift:'中間調の明るさ',
    fine_lens_shade:'周辺減光',
    fine_exposureLow:'入力の黒点',
    fine_exposureHigh:'入力の白点',
    fine_smoothness:'S字の強さ',
    fine_toe:'S字の暗部端',
    fine_shoulder:'S字の明部端',
    fine_highLift:'明部の伸び',
    fine_rolloff:'白飛びの抑制',
    fine_profile:'発色の方式',
    fine_profileHint:'標準は輝度、プリントはRGB別に階調を調整します。ビデオは映像信号向けの色分け、グラデーションは100を超えた効き具合を階調の強調に使います。',
    fine_standard:'標準',
    fine_print:'プリント',
    fine_video:'ビデオ',
    fine_gradient:'グラデーション',
    fine_warmSat:'暖色の彩度',
    fine_greenSat:'緑の彩度',
    fine_midSat:'中間調の彩度',
    fine_redSat:'赤の追加彩度',
    fine_redSatHint:'全体の彩度を0にし、この値を上げると赤だけに色が残ります。',
    fine_filmMix:'白黒フィルム比',
    fine_filmMixHint:'輝度の計算を、赤を明るく写す白黒フィルム寄りにします。',
    fine_tape:'VHS発色',
    fine_tapeHint:'VHSの黒浮きと発色だけを再現します。',
    fine_lightLow:'明部の始点',
    fine_lightHigh:'明部の終点',
    fine_lightSource:'明部の判定',
    fine_processed:'標準',
    fine_input:'入力レベル',
    fine_skinProtect:'暖色の保護',
    fine_skinProtectHint:'寒色の着色から暖色を保護します。ビデオでは暗部と明部の着色にも作用します。',
    fine_warmStrength:'暖色の着色量',
    fine_coolShadow:'寒色・暗部',
    fine_coolMid:'寒色・中間調',
    fine_coolBlue:'寒色・青',
    fine_coolGreen:'寒色・緑',
    fine_wideShade:'周辺減光の幅',
    fine_corner:'四隅',
    fine_wide:'広め',
    fine_dark:'暗部',
    fine_mid:'中間調',
    fine_light:'明部',
    fine_warm:'暖色',
    fine_warmMid:'暖色の中間調',
    fine_green:'緑の部分',
    fine_blue:'青の部分',
    fine_red:'赤の部分',
    fine_cool:'寒色の着色',
    fine_floor:'黒点の色',
    fine_ceiling:'白点の色',
    fine_chroma:'チャンネル別彩度',
    fine_R:'赤',
    fine_G:'緑',
    fine_B:'青'
  });
  Object.assign(messages.en,{
    fine_title:'Fine adjustments',
    fine_modified:'Modified',
    fine_reset:'Reset details',
    fine_resetHint:'Restore this preset’s original parameters. Keep strength and the on/off setting.',
    fine_copy:'Customize a copy of the global preset',
    fine_copyHint:'Copy the global preset and edit it for this placement only.',
    fine_section:'Adjustment group',
    fine_target:'RGB target',
    fine_basic:'Basics',
    fine_levels:'Levels',
    fine_rgb:'RGB grading',
    fine_curve:'Tone curve',
    fine_color:'Color response',
    fine_masks:'Color and light masks',
    fine_tone_strength:'Tone strength',
    fine_tone_strengthHint:'Mix the tone with the input image. Falloff still applies at zero.',
    fine_saturation:'Saturation',
    fine_saturationHint:'100 retains input saturation. Adjust individual hues in Color response.',
    fine_contrast:'Contrast',
    fine_gamma:'Tone exponent',
    fine_gammaHint:'Below 1 brightens midtones. Above 1 darkens them.',
    fine_black:'Black level',
    fine_white:'White level',
    fine_lift:'Midtone lift',
    fine_lens_shade:'Lens falloff',
    fine_exposureLow:'Input black',
    fine_exposureHigh:'Input white',
    fine_smoothness:'S-curve mix',
    fine_toe:'Curve start',
    fine_shoulder:'Curve end',
    fine_highLift:'Highlight gain',
    fine_rolloff:'Highlight rolloff',
    fine_profile:'Response',
    fine_profileHint:'Standard grades luminance. Print grades each channel. Video uses signal-based color masks. Gradient boosts tonal contrast above 100 strength.',
    fine_standard:'Standard',
    fine_print:'Print',
    fine_video:'Video',
    fine_gradient:'Gradient',
    fine_warmSat:'Warm saturation',
    fine_greenSat:'Green saturation',
    fine_midSat:'Mid saturation',
    fine_redSat:'Extra reds',
    fine_redSatHint:'Set saturation to zero and raise this to isolate red hues.',
    fine_filmMix:'Film luma mix',
    fine_filmMixHint:'Give reds more weight when computing brightness, like monochrome film.',
    fine_tape:'VHS color',
    fine_tapeHint:'Reproduce lifted shadows and the color response of VHS.',
    fine_lightLow:'Light start',
    fine_lightHigh:'Light end',
    fine_lightSource:'Light mask',
    fine_processed:'Default',
    fine_input:'Input levels',
    fine_skinProtect:'Protect warmth',
    fine_skinProtectHint:'Protect warm colors from cool tinting, including shadow and highlight tints in Video.',
    fine_warmStrength:'Warm tint mix',
    fine_coolShadow:'Cool shadows',
    fine_coolMid:'Cool midtones',
    fine_coolBlue:'Cool blues',
    fine_coolGreen:'Cool greens',
    fine_wideShade:'Falloff area',
    fine_corner:'Corners',
    fine_wide:'Wide',
    fine_dark:'Shadows',
    fine_mid:'Midtones',
    fine_light:'Highlights',
    fine_warm:'Warm colors',
    fine_warmMid:'Warm midtones',
    fine_green:'Greens',
    fine_blue:'Blues',
    fine_red:'Reds',
    fine_cool:'Cool tint',
    fine_floor:'Black point',
    fine_ceiling:'White point',
    fine_chroma:'Channel saturation',
    fine_R:'Red',
    fine_G:'Green',
    fine_B:'Blue'
  });
  Object.assign(messages.ja,{
    userPresetGroup:'ユーザープリセット',
    userPresetSave:'プリセットを保存…',
    userPresetCancelHint:'登録内容を変更せずに戻ります。',
    userPresetResetHint:'選択中のユーザープリセットに保存した詳細値と効き具合に戻します。',
    userPresetSaveHint:'このプリセットの詳細値と効き具合を新規登録、または上書き保存します。',
    userPresetManage:'管理…',
    userPresetManageHint:'登録名の変更や削除を行います。保存先を読み込めないときは再試行します。',
    userPresetSaveTitle:'ユーザープリセットに保存',
    userPresetManageTitle:'ユーザープリセットの管理',
    userPresetTarget:'保存先',
    userPresetTargetHelp:'保存先または管理するユーザープリセットを選びます。',
    userPresetSubmitHelp:'選択した操作を確定します。作品に適用済みの色調は変わりません。',
    userPresetName:'登録名',
    userPresetPlaceholder:'例　朝の柔らかい光',
    userPresetNew:'新規登録',
    userPresetDelete:'削除…',
    userPreset_add:'登録',
    userPreset_overwrite:'上書き保存',
    userPreset_rename:'名前を変更',
    userPreset_delete:'削除する',
    userPresetHelp_add:'詳細値と効き具合をこのブラウザに保存します。別の作品でも、全体とクリップの両方から選べます。',
    userPresetHelp_overwrite:'「{name}」の登録内容を現在の詳細値と効き具合で置き換えます。すでに作品に適用した色は変わりません。',
    userPresetHelp_rename:'一覧の名前だけを変更します。作品に適用した設定は変わりません。',
    userPresetHelp_delete:'「{name}」をこのブラウザの一覧から削除します。元に戻せません。作品に適用した色は残ります。',
    userPresetInvalid:'登録名を1〜80文字で入力してください。',
    userPresetDuplicate:'同じ登録名があります。別の名前を入力してください。',
    userPresetConflict:'別の画面で登録内容が変わりました。いったん閉じて開き直してください。',
    userPresetUnavailable:'保存先に接続できません。管理から再試行できます。',
    userPresetWriteError:'変更を保存できませんでした。ブラウザの保存許可と空き容量を確認してください。',
    userPresetSaved:'登録しました',
    userPresetDeleted:'削除しました',
    userPresetRenamed:'名前を変更しました',
    userPresetHint:'ユーザープリセットをコピーして適用します。上書き保存するまで登録内容は変わりません。',
    userPresetBase:'ベース　{name}'
  });
  Object.assign(messages.en,{
    userPresetGroup:'User presets',
    userPresetSave:'Save preset…',
    userPresetCancelHint:'Go back without changing the library.',
    userPresetResetHint:'Restore the details and strength saved in this user preset.',
    userPresetSaveHint:'Save the current preset parameters and strength as a new preset or overwrite one.',
    userPresetManage:'Manage…',
    userPresetManageHint:'Rename or delete a user preset. Retry if the browser storage is unavailable.',
    userPresetSaveTitle:'Save user preset',
    userPresetManageTitle:'Manage user presets',
    userPresetTarget:'Save to',
    userPresetTargetHelp:'Choose where to save or which user preset to manage.',
    userPresetSubmitHelp:'Confirm this action. Colors already applied to projects stay the same.',
    userPresetName:'Name',
    userPresetPlaceholder:'e.g. Soft morning light',
    userPresetNew:'New preset',
    userPresetDelete:'Delete…',
    userPreset_add:'Save',
    userPreset_overwrite:'Overwrite',
    userPreset_rename:'Rename',
    userPreset_delete:'Delete preset',
    userPresetHelp_add:'Save the details and strength in this browser. Use the preset in any project, on the full timeline or a single clip.',
    userPresetHelp_overwrite:'Replace “{name}” with the current settings and strength. Existing projects keep their colors.',
    userPresetHelp_rename:'Rename this preset in the list. Settings applied to projects stay unchanged.',
    userPresetHelp_delete:'Remove “{name}” from this browser? This cannot be undone. Projects keep their colors.',
    userPresetInvalid:'Enter a name of 1 to 80 characters.',
    userPresetDuplicate:'This preset name is already in use. Choose another name.',
    userPresetConflict:'The preset changed in another window. Close this dialog and reopen it.',
    userPresetUnavailable:'Presets unavailable. Click Manage to retry.',
    userPresetWriteError:'Could not save changes. Check browser storage permissions and free space.',
    userPresetSaved:'Saved',
    userPresetDeleted:'Deleted',
    userPresetRenamed:'Renamed',
    userPresetHint:'This is a copy of a user preset. Adjustments leave the saved entry unchanged until you overwrite it.',
    userPresetBase:'Based on {name}'
  });
  Object.assign(messages.ja,{
    prefsTitle:'設定',
    prefsHelp:'表示設定の変更と、ユーザープリセット・基本設定の移行',
    prefsLanguage:'表示言語',
    prefsWidth:'プレビューの幅',
    prefsWidthHint:'左右表示のときのプレビュー幅です。画面幅に応じて調整されます。',
    prefsTransfer:'設定のエクスポート・インポート',
    prefsNote:'JSONファイルで移す項目を選んでください。作品や素材は含まれません。',
    prefsBasic:'アプリの基本設定',
    prefsExport:'エクスポート',
    prefsImport:'インポート…',
    prefsCheck:'インポート内容の確認',
    prefsCheckHint:'同名で内容が異なる場合は、取り込み方法を選んでください。',
    prefsConfirm:'インポートを確定',
    prefsCancelHelp:'取り込まずに設定画面へ戻ります。',
    prefsEmpty:'ファイルには登録済みプリセットがありません。',
    prefs_add:'新規追加',
    prefs_same:'同じ内容・スキップ',
    prefs_rename:'別名で追加',
    prefs_overwrite:'上書き',
    prefs_skip:'スキップ',
    prefsConflict:'同名プリセットの扱い',
    prefsNoLibrary:'プリセットを読み込めません。基本設定だけ移行できます。',
    prefsTemporary:'変更はこの画面だけに反映されました。ブラウザの保存許可を確認してください。',
    prefsDownloaded:'設定ファイルのダウンロードを開始しました。',
    prefsExportFailed:'設定を出力できません。ブラウザの保存許可を確認してください。',
    prefsInvalid:'このファイルは読み込めません。Studio Webの設定JSONとバージョン、各設定値を確認してください。',
    prefsImportFailed:'設定を保存できませんでした。保存許可と空き容量を確認してください。',
    prefsDone:'インポート完了。プリセット {count} 件を保存、{skipped} 件をスキップしました。',
    prefsBasicDone:'アプリの基本設定を取り込みました。',
    prefsChanged:'一覧が更新されました。キャンセルしてからファイルを選び直してください。'
  });
  Object.assign(messages.en,{
    prefsTitle:'Settings',
    prefsHelp:'Adjust the workspace or transfer user presets and preferences.',
    prefsLanguage:'Language',
    prefsWidth:'Preview width',
    prefsWidthHint:'Preferred preview width in side-by-side mode. Limited by available space.',
    prefsTransfer:'Export and import settings',
    prefsNote:'Choose what to transfer in a JSON file. Project edits and media stay separate.',
    prefsBasic:'App preferences',
    prefsExport:'Export JSON',
    prefsImport:'Import JSON…',
    prefsCheck:'Review import',
    prefsCheckHint:'Choose how to handle presets with the same name but different settings.',
    prefsConfirm:'Confirm import',
    prefsCancelHelp:'Return to settings without importing.',
    prefsEmpty:'This file contains no user presets.',
    prefs_add:'Add',
    prefs_same:'Identical · Skip',
    prefs_rename:'Add with new name',
    prefs_overwrite:'Overwrite',
    prefs_skip:'Skip',
    prefsConflict:'Resolve conflict',
    prefsNoLibrary:'User presets are unavailable. App preferences can still be transferred.',
    prefsTemporary:'Changes apply to this session only. Check browser storage permissions.',
    prefsDownloaded:'Settings download started.',
    prefsExportFailed:'Export failed. Check browser storage permissions.',
    prefsInvalid:'Cannot read this file. Check the Studio Web settings format, version and values.',
    prefsImportFailed:'Could not save settings. Check storage permissions and available space.',
    prefsDone:'Import complete. Presets saved {count}, skipped {skipped}.',
    prefsBasicDone:'App preferences imported.',
    prefsChanged:'The library changed. Cancel and select the file again.'
  });
  function apply() {
    document.documentElement.lang = language;
    document.querySelectorAll('[data-i18n]').forEach(el => el.textContent = t(el.dataset.i18n));
    document.querySelectorAll('optgroup[data-group]').forEach(el=>el.label=t(el.dataset.group));
    document.querySelectorAll('optgroup[data-group] option[data-i18n]').forEach(el=>el.title=t('presetHint_'+el.value));
    document.querySelectorAll('[data-title]').forEach(el => { el.title = t(el.dataset.title); el.setAttribute('aria-label', el.title); });
    document.querySelectorAll('[data-label]').forEach(el => el.setAttribute('aria-label', t(el.dataset.label)));
    document.querySelectorAll('[data-placeholder]').forEach(el => el.placeholder=t(el.dataset.placeholder));
    document.getElementById('language').textContent = language === 'ja' ? 'English' : '日本語';
    const manual = document.getElementById('manualLink');
    if (manual) manual.href = `docs/manual.${language}.html`;
    root.MVUI?.refresh();
  }
  function toggle() { language = language === 'ja' ? 'en' : 'ja'; try { localStorage.setItem('mv-clip-studio-language', language); } catch {} apply(); }
  function time(value) {
    const ms = Math.max(0, Math.round(value * 1000)), min = Math.floor(ms / 60000), sec = Math.floor(ms / 1000) % 60;
    return `${String(min).padStart(2,'0')}:${String(sec).padStart(2,'0')}.${String(ms % 1000).padStart(3,'0')}`;
  }
  root.MVI18n = { t, apply, toggle, time, get language() { return language; }, has: key => key in messages.ja };
})(globalThis);
