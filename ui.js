/* Shared transport icons and localized native hover hints. */
(() => {
  const hints = {
    openProject:['素材の入ったフォルダ、またはPrepのMVフォルダかその親を選びます。編集は選んだフォルダに自動保存されます。','Open a folder of media or a Prep project folder or its parent. Edits are saved automatically in the selected folder.'],
    saveProject:['現在の編集をプロジェクトフォルダへ保存します（Ctrl+S）。','Save edits to the project folder (Ctrl+S).'],
    refreshAssets:['フォルダを再走査し、追加・変更された素材を確認します。','Rescan the folder for added or changed media.'],
    language:['表示言語を日本語／英語で切り替えます。','Switch between Japanese and English.'],
    sizePreset:['自動では、独立作品は横長、Prep作品は企画と同じ向きの動画から最大解像度を選びます。ほかの選択肢は解像度を固定します。','Auto uses the largest placed video matching the project orientation. Standalone projects use landscape. Other choices fix the resolution.'],
    projectWidth:['幅を偶数のピクセル数で指定し、「適用」で確定します。','Enter an even pixel width, then Apply.'],
    projectHeight:['高さを偶数のピクセル数で指定し、「適用」で確定します。','Enter an even pixel height, then Apply.'],
    sizeLock:['幅・高さの数値入力時に、現在の縦横比を維持します。','Keep the current aspect ratio while entering dimensions.'],
    projectFraming:['全体を収めると黒帯、画面を埋めると中央基準で切り取ります。','Fit keeps the entire image with black bars; Fill crops around the center.'],
    clipFraming:['この配置だけのサイズ合わせ。プロジェクト既定も選べます。','Override framing for this placement, or follow the project setting.'],
    encodeMode:['自動は結合条件が合えば映像コピー。それ以外は指定画質で再エンコードします。','Auto copies compatible video; otherwise it re-encodes with the selected quality.'],
    outputFps:['書き出す映像のfps。編集の時間やコマ送りの単位は変わりません。','Export frame rate; editing times and frame-step size stay unchanged.'],
    rateControl:['CQPは品質、VBR／CBRは目標ビットレートを指定します。映像コピー時は適用しません。','CQP sets quality; VBR/CBR set a target bitrate. Not applied to video copy.'],
    videoQp:['0〜51。小さいほど高画質・大容量になる傾向があります。映像コピー時は使いません。','0–51. Lower usually means higher quality and larger files. Unused for video copy.'],
    videoMbps:['映像の目標Mbps。実際の容量やビットレートを保証する値ではありません。','Target video Mbps; actual bitrate and file size may vary.'],
    audioKbps:['AAC音声のビットレート。音源がない場合は音声を出力しません。','AAC audio bitrate. No audio is exported without a soundtrack.'],
    exportName:['日時の前に付けるファイル名。初期値は音源名（拡張子なし）、音源がなければMVです。手動変更した名前は保持します。','Filename prefix before the timestamp. Defaults to the soundtrack name without its extension, or MV without a soundtrack. Manually edited names are kept.'],
    checkOutput:['現在の素材・設定で、この端末がMP4を書き出せるか確認します。','Check MP4 export support for these media and settings on this device.'],
    export:['設定を検証し、プロジェクト内の exports/mv-clip-studio/ にMP4を保存します。','Validate settings and save an MP4 in exports/mv-clip-studio/ inside the project.'],
    clipPosition:['トリム前のクリップ全体の開始位置（秒）です。','Start position of the full, untrimmed clip, in seconds.'],
    trimHead:['先頭から使わない長さ（秒）。全長ブロックの原点は変えません。','Seconds trimmed from the start; the full clip origin stays fixed.'],
    trimTail:['末尾から使わない長さ（秒）。他のクリップは前詰めしません。','Seconds trimmed from the end; other clips do not move.'],
    imageDuration:['この静止画クリップの表示時間（秒）です。','Display duration of this image placement, in seconds.'],
    ruler:['クリックやドラッグで再生位置を移動し、その位置に映るクリップを選択します。','Click or drag to seek and select the clip shown at the playhead.'],
    swapMode:['有効にしてクリップを相手へドラッグすると、全長の開始位置を交換します。','Enable and drag a clip onto another to swap their full start positions.'],
    zoom:['現在のタイムラインカーソルを中心に拡大・縮小します。','Zoom around the current timeline playhead.'],
    boundaryTransition:['境界中央でフェード、4方向のワイプ、ボケ経由フェードを行います。','Fade, wipe in four directions, or blur crossfade around the boundary center.'],
    boundaryTransitionFrames:['編集fpsでの遷移フレーム数。境界中央の前後へ半分ずつ広がります。','Transition length in editing frames, centered equally around the boundary.'],
    audioGlobalStart:['音源と全素材を一括移動。0秒以前はカットし、全体が外れる配置は削除します。','Move music and all clips together. Trim portions before zero and remove placements entirely before zero.'],
    audioSync:['音源だけを前後に移動します。負の値も使え、映像配置は変えません。','Move only the soundtrack, including negative offsets. Visual placements stay fixed.'],
    audioDragMode:['波形ドラッグで全素材も動かすか、音源だけを補正するかを選びます。','Choose whether waveform dragging moves all media or adjusts only audio sync.'],
    boundaryOverview:['目盛りでシーク、動画の端をドラッグしてトリムします。','Seek on the ruler; drag clip edges to trim.'],
    audioEditOverview:['目盛り・動画行でシーク。波形は選択した移動モードでドラッグできます。','Seek on the ruler/video rows; drag the waveform using the selected timing mode.'],
    clipTimeBlock:['ドラッグで全長の開始位置を調整。試聴区間は固定したままです。','Drag to adjust the full clip start while keeping a fixed audition range.']
  };
  const keyHints = {
    detailSpeed:['映像と音源を同じ速度で試聴します。書き出し速度は変えません。','Preview video and audio at the same speed without changing export speed.'],
    detailLoop:['試聴区間を繰り返します。境界・音源編集では表示範囲全体を使います。','Repeat the audition range; boundary/audio editors use the entire visible range.'],
    detailApply:['モーダル内の変更をまとめて反映します。Undoで戻せます。','Apply the dialog edits together as one undoable change.'],
    detailCancel:['位置・トリム等の未適用の変更を破棄して閉じます。','Close and discard unapplied position, trim and other edits.'],
    detailRestart:['試聴区間の先頭へ移動します。','Seek to the start of the audition range.'],
    loopStart:['試聴区間の開始時刻（秒）。このクリップの配置ごとに記憶します。','Audition start in seconds, remembered for this placement.'],
    loopEnd:['試聴区間の終了時刻（秒）。このクリップの配置ごとに記憶します。','Audition end in seconds, remembered for this placement.']
  };
  const icons={play:'<path class="filled" d="m8 4 12 8-12 8z"/>',pause:'<path class="filled" d="M6 4h4v16H6zm8 0h4v16h-4z"/>',start:'<path d="M5 5v14"/><path class="filled" d="m19 5-11 7 11 7z"/>'};
  function play(el,playing=false){
    const state=playing?'pause':'play';
    if(el.dataset.transport!==state){el.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[state]+'</svg>';el.dataset.transport=state;}
    el.classList.add('icon-button');el.removeAttribute('data-i18n');el.dataset.title=playing?'detailPause':'detailPlay';el.title=MVI18n.t(el.dataset.title);el.setAttribute('aria-label',el.title);
  }
  function hint(el){
    const label=el.labels?.[0]||el.closest('label'),key=el.dataset.title||el.dataset.label||el.dataset.i18n||label?.dataset.i18n||label?.querySelector('[data-i18n]')?.dataset.i18n;
    const alias=el.id==='clipEditPosition'?'clipPosition':/^boundary(Before|After)-in$/.test(el.id)?'trimHead':/^boundary(Before|After)-out$/.test(el.id)?'trimTail':el.id;
    const pair=(['imageStart','imageEnd'].includes(key)?null:hints[alias])||keyHints[key],localized=pair?.[MVI18n.language==='ja'?0:1];
    const value=localized||(key?MVI18n.t(key):el.getAttribute('aria-label')||el.textContent.trim());
    // Preserve explicit dynamic hints such as filename timestamps and boundary details.
    if(value&&(!el.title||el.dataset.autoHint==='true'||localized||key)){if(el.title!==value)el.title=value;el.dataset.autoHint='true';}
    if(label&&el.title)label.title=el.title;
  }
  const selector='button,input:not([type=file]),select,a.button,[data-label],[data-title],label,output,.legend-cut,.legend-hidden';
  function refresh(){document.querySelectorAll(selector).forEach(hint);}
  function frameSteps(playId,preview,enabled=()=>true){
    const playButton=document.getElementById(playId);
    playButton.before(document.getElementById(playId.replace(/Play$/,'Restart')));
    for(const [source,suffix,direction]of [['previousFrame','PreviousFrame',-1],['nextFrame','NextFrame',1]]){
      const button=document.getElementById(source).cloneNode(true);
      button.id=playId.replace(/Play$/,'')+suffix;button.disabled=false;
      button.onclick=()=>{if(enabled())preview.stepFrame(direction);};
      playButton.insertAdjacentElement(direction<0?'beforebegin':'afterend',button);hint(button);
    }
  }
  for(const [id,original] of [['clipEditEnd','toEnd'],['clipCaptureFrame','captureFrame']]){
    document.getElementById(id).append(document.querySelector('#'+original+' svg').cloneNode(true));
  }
  for(const id of ['clipEditPlay','boundaryPlay','audioEditPlay'])play(document.getElementById(id));
  for(const id of ['clipEditRestart','boundaryRestart','audioEditRestart']){const el=document.getElementById(id);el.removeAttribute('data-i18n');el.dataset.title='detailRestart';el.classList.add('icon-button');el.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+icons.start+'</svg>';el.setAttribute('aria-label',MVI18n.t('detailRestart'));}
  // Refresh only the hovered/focused control for dynamically created assets and clips.
  for(const event of ['pointerover','focusin'])document.addEventListener(event,e=>{const el=e.target.closest?.(selector);if(el)hint(el);},true);
  // Both color panels use identical limits, labels and slider/number pairs.
  function colorControls(container,prefix,change){
    const rows=[];
    for(const [key,[min,max]] of Object.entries(MVModel.colorLimits)){
      const flip=key==='flip_horizontal';
      if(flip&&prefix!=='color')continue;
      const row=document.createElement('div'),label=document.createElement('label');
      const slider=document.createElement('input'),number=document.createElement('input');
      row.className='clip-color-control';
      slider.type=flip?'checkbox':'range';number.type='number';number.hidden=flip;
      slider.id=prefix+'-'+key;number.id=prefix+'Value-'+key;label.htmlFor=slider.id;
      label.dataset.i18n='color_'+key;
      for(const input of [slider,number]){
        input.min=min;input.max=max;input.step=1;
        input.dataset.label=label.dataset.i18n;input.dataset.title='colorHelp_'+key;
      }
      let group={};
      if(flip)slider.onchange=()=>change(key,Number(slider.checked),{});
      else{
        slider.oninput=()=>change(key,slider.valueAsNumber,group);
        slider.onchange=()=>{group={};};
      }
      number.onchange=()=>{
        if(number.value&&number.validity.valid)change(key,number.valueAsNumber,{});
        else number.value=slider.value;
      };
      row.append(label,slider,number);container.append(row);rows.push({slider,number,key,flip});
    }
    return values=>{
      for(const {slider,number,key,flip} of rows){
        if(flip)slider.checked=!!values[key];
        else slider.value=number.value=values[key]||0;
      }
    };
  }
  // Both panels edit the same parameter set. Keep the section and the RGB
  // target in the UI, so browsing controls never creates a timeline edit.
  function fineControls(container,local,change){
    const {fields,defaults,settings,sections,vectors,channels,withDetails}=MVColorPresets;
    const prefix=local?'clipPreset':'preset';
    const option=(key,value=key)=>'<option value="'+value+'" data-i18n="fine_'+key+'"></option>';
    const details=document.createElement('details');
    details.className='fine-controls';details.open=true;details.id=prefix+'Details';
    details.innerHTML='<summary><span data-i18n="fine_title"></span> <span class="fine-modified" data-i18n="fine_modified"></span></summary>'+
      '<div class="fine-tools"><select data-label="fine_section">'+
      ['basic','rgb','levels','curve','color','masks'].map(k=>option(k)).join('')+
      '</select><button type="button" data-i18n="fine_reset" data-title="fine_resetHint"></button></div>'+
      '<div class="fine-sliders"></div>';
    container.append(details);
    const section=details.querySelector('select'),reset=details.querySelector('button');
    const grid=details.querySelector('.fine-sliders'),badge=details.querySelector('.fine-modified');
    section.id=prefix+'Section';reset.id=prefix+'Revert';
    const target=document.createElement('select');
    target.id=prefix+'Target';target.dataset.label='fine_target';
    target.innerHTML=vectors.map(k=>option(k)).join('');
    const selectOptions={profile:['standard','print','video','gradient'],lightSource:['processed','input'],wideShade:['corner','wide']};
    const rows=new Map();
    let current,locked,original,registered;
    function adjust(key,value,group){
      if(!current||locked)return;
      const next=withDetails(current,{...settings(current),[key]:value});
      change({...next,enabled:true},group);
    }
    function add(key,name){
      const row=document.createElement('div'),label=document.createElement('label');
      row.className='fine-control';
      const text='fine_'+name;
      label.dataset.i18n=text;
      const select=selectOptions[key];
      const input=document.createElement(select?'select':'input');
      input.id=prefix+'-'+key;input.dataset.label=text;label.htmlFor=input.id;
      const help=text+'Hint';
      row.append(label,input);
      const [,min,max,scale=1]=fields[key];
      let number;
      if(select){
        input.innerHTML=select.map((id,i)=>option(id,i)).join('');
        input.onchange=()=>adjust(key,Number(input.value),{});
      }else{
        number=document.createElement('input');number.type='number';number.id=prefix+'Value-'+key;
        number.dataset.label=text;row.append(number);
        input.type='range';
        for(const el of [input,number]){el.min=min/scale;el.max=max/scale;el.step=1/scale;}
        let group={};
        input.oninput=()=>adjust(key,Math.round(input.valueAsNumber*scale),group);
        input.onchange=()=>{group={};};
        number.onchange=()=>{
          if(number.value&&number.validity.valid)adjust(key,Math.round(number.valueAsNumber*scale),{});
          else number.value=input.value;
        };
        input.ondblclick=()=>adjust(key,original[key],{});
      }
      if(MVI18n.has(help)){
        input.dataset.title=label.dataset.title=help;
        if(number)number.dataset.title=help;
      }
      rows.set(key,{row,input,number,scale});
    }
    add('profile','profile');
    for(const key of Object.values(sections).flat())add(key,key);
    for(const key of vectors)for(const ch of channels)add(key+ch,ch);
    // Keep translated controls in the document even when their group is hidden.
    grid.append(target,...Array.from(rows.values(),entry=>entry.row));
    function refresh(){
      if(!current)return;
      const values=settings(current),rgb=section.value==='rgb';
      const visible=rgb?channels.map(ch=>target.value+ch):sections[section.value];
      const modified=(registered&&registered.strength!==current.strength)||
        Object.keys(fields).some(key=>values[key]!==original[key]);
      badge.hidden=!modified;reset.disabled=locked||!modified;
      target.hidden=!rgb;
      for(const [key,{row,input,number,scale}] of rows){
        row.hidden=!(visible.includes(key)||key==='profile'&&section.value==='color');
        if(row.hidden)continue;
        row.classList.toggle('modified',values[key]!==original[key]);
        input.disabled=locked;input.value=values[key]/scale;
        if(number){number.disabled=locked;number.value=input.value;}
      }
    }
    section.onchange=target.onchange=refresh;
    reset.onclick=()=>change(withDetails({...current,strength:registered?.strength??current.strength},original),{});
    return (look,disabled,reference)=>{
      current=look;locked=disabled;details.hidden=!look;
      registered=reference;
      reset.dataset.title=registered?'userPresetResetHint':'fine_resetHint';
      reset.title=MVI18n.t(reset.dataset.title);
      original=reference?.details??defaults[look?.id];
      refresh();
    };
  }
  // The two pickers share IDs, ranges and defaults. Only the placement picker
  // can inherit. An unchecked local preset still overrides the project preset.
  function presetControls({picker,enabled,slider,number,local=false},apply){
    const description=document.getElementById(picker.getAttribute('aria-describedby'));
    const {t}=MVI18n;
    for(const [name,ids] of Object.entries(MVModel.presetGroups)){
      const group=document.createElement('optgroup');
      group.dataset.group='presetGroup_'+name;group.label=t(group.dataset.group);
      for(const id of ids){
        const option=new Option(t('preset_'+id),id);
        option.dataset.i18n='preset_'+id;
        option.title=t('presetHint_'+id);
        group.append(option);
      }
      picker.append(group);
    }
    const area=picker.closest('.preset-row');
    const library=MVUserPresets.attach(picker,local,render);
    const change=(value,key)=>library.edit(()=>apply(value,key));
    const syncFine=fineControls(area.parentElement,local,change);
    const copy=document.createElement('button');
    if(local){
      copy.id='clipPresetCopy';copy.dataset.i18n='fine_copy';copy.dataset.title='fine_copyHint';
      area.append(copy);
    }
    let current,group={},disabled=true,inherited=null;
    picker.onchange=()=>{
      const id=picker.value;
      const user=library.choose(id);
      change(user??(id==='inherit'?undefined:id?{id,enabled:true,strength:100}:null),{});
    };
    enabled.onchange=()=>change({...current,enabled:enabled.checked},{});
    const adjust=(strength,key)=>change({...current,strength,enabled:true},key);
    slider.oninput=()=>adjust(slider.valueAsNumber,group);
    slider.onchange=()=>{group={};};
    number.onchange=()=>{
      if(number.value&&number.validity.valid)adjust(number.valueAsNumber,{});
      else number.value=slider.value;
    };
    function render(){
      const look=current;
      const follow=local&&look===undefined,effective=follow?inherited:look;
      picker.value=follow?'inherit':look?.id??'';
      picker.disabled=disabled;
      const reference=library.sync(look,disabled);
      picker.dataset.title=reference?'userPresetHint':follow?'presetInheritHint':look?'presetHint_'+look.id:local?'presetNoneHint':'presetHint';
      picker.title=t(picker.dataset.title);
      description.textContent=reference?t('userPresetBase',{name:t('preset_'+look.id)}):picker.title;
      description.title=description.textContent;
      if(local){
        picker.options[0].textContent=t('presetInherit')+' ('+MVUserPresets.label(inherited)+')';
        copy.hidden=!follow||!inherited;copy.disabled=disabled;
        copy.onclick=()=>apply(structuredClone(inherited),{});
      }
      syncFine(look,disabled,reference);
      enabled.checked=!!effective?.enabled;
      slider.value=number.value=effective?.strength??(local?0:100);
      for(const el of [slider,number,enabled])el.disabled=disabled||!look;
    }
    return (look,locked=false,globalPreset=null)=>{
      current=look;disabled=locked;inherited=globalPreset;
      render();
    };
  }
  function comparison(button,active,key){
    button.textContent=MVI18n.t(active?'showEdited':key);
    button.setAttribute('aria-pressed',String(active));
  }
  window.MVUI={play,refresh,frameSteps,colorControls,presetControls,comparison};refresh();
})();
