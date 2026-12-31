(function(){
  'use strict';
  const $=id=>document.getElementById(id),{t,time}=MVI18n,model=new MVModel.TimelineModel();
  let store=null,music=null,musicId=null,busy=false,controller=null,selected=null,relinkId=null,editVersion=0,savedVersion=0,saveTimer=null,saving=0,saveError=null;
  let noticeKey=null,undo=[],redo=[],audition=null,thumbGeneration=0,thumbRunning=false,thumbQueue=[],assetSignature='',dragSourceId=null,openingDetail=false;
  const thumbObserver=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){const id=entry.target.dataset.sourceId;thumbObserver.unobserve(entry.target);if(!thumbQueue.some(q=>q.id===id))thumbQueue.push({id,generation:thumbGeneration});}void pumpThumbnails();},{root:$('assetList'),rootMargin:'80px'});
  const auditions=new Map(),recentFolder=new MVRecentFolder();
  const autoPlaceCandidates=[];
  let autoPlaceMode='timed';
  let placementMethod=null,stillSeconds=3;
  const filterInputs=[...document.querySelectorAll('.asset-type-filters input')];
  let prep=null;
  const removedSourceIds=new Set(),sourceArchive=new Map();
  const outputPanel=new MVOutputPanel(model,{
    edit,music:()=>music,
    finish:(changes,group)=>editLive(()=>model.setFinishing(changes),group),
    showTimeline:()=>{if(audition)void seekTimeline(timeline.time);outputPanel.updateGlobalStatus(timeline.time);},
    compare:(mode,redraw)=>{
      preview.painter.compare=mode;
      outputPanel.updateGlobalStatus(timeline.time);
      if(redraw&&model.duration)preview.request(preview.time);
    }
  });
  const titlePanel=new MVTitlePanel(model,editTitle);
  let renderedFile=null,choosingUpscaleFolder=false;
  const upscalePanel=new MVUpscale.Panel({latest:()=>renderedFile,run:upscaleMovie});
  const preview=new MVPreview(model,$('previewCanvas'),$('audioPlayer'),onTime,key=>notice(key,'error'));
  const expanded=$('expandedPreview'),expandedSeek=$('expandedSeek');
  let capturing=false;
  preview.onFrameReadyChange=updateCaptureButton;
  const timeline=new MVTimeline(model,{seek:seekTimeline,pause:()=>preview.pause(),selection:id=>{selected=id;controls();},commit:items=>edit(()=>model.commit(items)),detail:openDetail,boundary:openBoundary,error:showError});
  const clipEditor=new MVClipEditor(model,{
    commit:commitClip,getAudition:id=>auditions.get(id),rememberAudition,updateCaptureButton,
    cursor:syncClipCursor,closed:at=>{void seekTimeline(at,{follow:true});controls();}
  });
  const boundaryEditor=new MVBoundaryEditor(model,{commit:state=>edit(()=>model.restore(state)),closed:key=>{void seekTimeline(timeline.time);controls();[...$('boundaryLane').querySelectorAll('button')].find(b=>b.dataset.key===key)?.focus({preventScroll:true});}});
  const audioEditor=new MVAudioEditor(model,{commit:state=>edit(()=>{const delta=state.globalStart-model.globalStart;model.restore(state);for(const a of auditions.values())if(a.mode==='fixed'){a.start=Math.max(0,a.start+delta);a.end=Math.max(a.start+1/model.fps,a.end+delta);}}),closed:()=>{void seekTimeline(timeline.time);controls();}});
  async function openAudio(){if(busy||openingDetail||clipEditor.open||boundaryEditor.open||audioEditor.open||!music?.url)return;openingDetail=true;try{await preview.suspend();audioEditor.show(music,timeline.time);}catch(e){showError(e);}finally{openingDetail=false;}}
  $('editAudio').onclick=$('audioClip').onclick=openAudio;$('audioClip').onkeydown=e=>{if(e.key==='Enter'||e.code==='Space'){e.preventDefault();void openAudio();}};
  const {previewQuality:qualityKey,previewRatio:ratioKey}=MVSettings.storageKeys,quality=$('previewQuality');
  const players=[
    [preview,'playbackStatus'],[clipEditor.preview,'clipPlaybackStatus'],
    [boundaryEditor.preview,'boundaryPlaybackStatus'],[audioEditor.preview,'audioPlaybackStatus']
  ];
  for(const [player,id] of players){
    const status=$(id);
    player.onQualityChange=info=>{
      if(!info){if(!status.hidden)status.hidden=true;return;}
      const fps=Number(info.fps.toFixed(1)),label=info.stride>1?fps+' fps':t('reducedPlayback');
      const detail=t('playbackDetail',{...info,fps});
      if(status.textContent!==label)status.textContent=label;
      if(status.title!==detail)status.title=detail;
      if(status.hidden)status.hidden=false;
    };
  }
  preview.onPresetBackend=backend=>{
    const badge=$('presetBackend');
    if(!backend){if(!badge.hidden)badge.hidden=true;return;}
    if(badge.textContent!==backend){
      badge.textContent=backend;badge.dataset.title='preset'+backend;
      badge.title=t(badge.dataset.title);badge.setAttribute('aria-label',badge.title);
    }
    if(badge.hidden)badge.hidden=false;
  };
  function setPreviewQuality(mode){
    quality.value=['auto','high','light'].includes(mode)?mode:'auto';
    for(const [player] of players)player.setQuality(quality.value);
  }
  try{setPreviewQuality(localStorage.getItem(qualityKey));}catch{setPreviewQuality('auto');}
  quality.onchange=()=>{
    setPreviewQuality(quality.value);
    try{localStorage.setItem(qualityKey,quality.value);}catch{}
  };
  let recentReady=false;recentFolder.ready.finally(()=>{recentReady=true;controls();});
  const abort=signal=>{if(signal?.aborted)throw new DOMException('Cancelled','AbortError');};
  function onTime(value,playing,follow=playing){
    if(expanded.open)syncExpandedSeek(value);
    $('timecode').replaceChildren(document.createTextNode(time(value)+' '));const total=document.createElement('span');total.textContent='/ '+time(preview.model.duration);$('timecode').append(total);
    $('playIcon').setAttribute('d',playing?'M6 4h4v16H6zm8 0h4v16h-4z':'m8 4 12 8-12 8z');$('play').dataset.title=playing?'pause':'play';$('play').title=t(playing?'pause':'play');$('play').setAttribute('aria-label',$('play').title);
    if(!audition){timeline.updateTime(value,follow);updateClipNavigation();outputPanel.updateGlobalStatus(value);}
  }
  function syncClipCursor(value){
    // The modal owns the decoder and audio. Only mirror the project clock here.
    const at=Math.min(value,model.duration);
    if(at===timeline.time&&at===preview.time)return;
    preview.time=at;
    onTime(at,false,true);
  }
  function updateClipNavigation(){
    const {previous,next}=model.navigationAt(timeline.time);
    $('previousClip').disabled=busy||!previous;
    $('nextClip').disabled=busy||!next;
  }
  function selectVisibleClip(follow){
    if(audition)return;
    const {id}=model.navigationAt(timeline.time);
    if(id!==selected){
      // A trim handle left focused on the old clip must not edit the new one.
      if(document.activeElement?.closest('.clip'))$('ruler').focus({preventScroll:true});
      timeline.select(id);
    }
    if(follow)timeline.updateTime(timeline.time,true);
  }
  function controls(force=false){
    upscalePanel.render(busy);
    const p=model.placements.find(p=>p.id===selected),has=!!model.placements.length;
    $('saveProject').disabled=busy||!store;
    $('settingsButton').disabled=busy||capturing;
    $('cutSummary').disabled=busy||!prep;
    $('autoPlaceAll').disabled=busy||!store||!autoPlaceCandidates.length;
    $('placementOptions').disabled=busy||!store||!placementChoice().enabled;
    $('openProject').disabled=busy||capturing||!window.showDirectoryPicker||!recentReady;$('editAudio').disabled=busy||!music?.url;
    $('refreshAssets').disabled=busy||capturing||!store;
    updateCaptureButton();
    $('previewEmpty').disabled=!!store||$('openProject').disabled;$('previewEmpty').classList.toggle('can-open',!store);$('previewEmpty').setAttribute('aria-label',t(store?'emptySubtitle':'openProject'));
    for(const id of ['play','toStart','toEnd','previousFrame','nextFrame','expandPreview'])$(id).disabled=busy||!preview.model.duration;
    $('export').disabled=busy||!has||model.placements.some(q=>{const s=model.sources.get(q.sourceId);return!s?.file||s.error||s.missing;})||!!(musicId&&(!music?.file||music.missing||music.error));
    $('deleteClip').disabled=busy||!p;updateClipNavigation();
    $('clearTimeline').disabled=busy||capturing||!store||!canClearTimeline();
    $('replaceVideos').disabled=busy||capturing||!store||!model.placements.some(q=>model.sources.get(q.sourceId)?.kind==='video');
    $('undo').disabled=busy||!undo.length;$('redo').disabled=busy||!redo.length;$('swapMode').disabled=busy;
    $('removeAudio').disabled=busy;$('previewEmpty').hidden=!!preview.model.duration;$('previewCanvas').hidden=!preview.model.duration;timeline.busy=busy;document.body.classList.toggle('busy',busy);
    for(const button of $('boundaryLane').querySelectorAll('button'))button.disabled=busy||!!timeline.drag;
    $('clipInspector').hidden=!p;
    $('clipFraming').disabled=busy||!p;$('clipFraming').value=p?.framing||'project';
    if(p){const s=model.sources.get(p.sourceId);$('trimHead').closest('label').hidden=$('trimTail').closest('label').hidden=s.kind==='image';$('imageDuration').closest('label').hidden=s.kind!=='image';$('imageDuration').value=(p.durationTick/model.timeScale).toFixed(4);$('imageDuration').step=String(1/model.fps);$('imageDuration').disabled=busy;$('clipPosition').min=String(-(p.sourceInTick-s.inTick)/s.timeScale);const values={clipPosition:model.fullStart(p)/model.timeScale,trimHead:(p.sourceInTick-s.inTick)/s.timeScale,trimTail:(s.outTick-p.sourceOutTick)/s.timeScale};
      for(const [id,value]of Object.entries(values)){if(force||document.activeElement!==$(id))$(id).value=value.toFixed(4);$(id).disabled=busy;$(id).step=String(1/model.fps);}
    }
    for(const id of ['nudgeLeft','nudgeRight','preferClip','editClip'])$(id).disabled=busy||!p;
    const timed=!!MVTimedPlacement.timingFor(model.sources.get(p?.sourceId));
    $('alignTimestamp').hidden=!timed;$('alignTimestamp').disabled=busy||!timed;
    $('returnTimeline').hidden=!audition;$('previewLabel').textContent=audition?t('sourcePreview',{name:audition.name}):t('timelinePreview');$('previewLabel').title=$('previewLabel').textContent;
  }
  function saveStatus(){
    $('projectName').textContent=prep?.title||store?.handle.name||t('noProject');
    $('projectName').title=prep?[prep.title,prep.id,store.handle.name+'/'+prep.path].join(' · '):store?.handle.name||'';
    $('standaloneStatus').hidden=!store||!!prep;
    $('saveStatus').textContent=!store?t('openFirst'):saveError?t('saveFailed'):saving?t('savingProject'):editVersion===savedVersion?t('projectSaved'):t('projectDirty');
    $('saveStatus').classList.toggle('error-text',!!saveError);
  }
  function render(){
    model.musicDuration=music?.duration||0;
    for(const p of model.placements){const s=model.sources.get(p.sourceId);if(s?.file&&!s.missing&&!s.error&&!s.thumbnail&&!s.thumbnailFailed&&!thumbQueue.some(q=>q.id===s.id&&q.generation===thumbGeneration))thumbQueue.push({id:s.id,generation:thumbGeneration});}
    timeline.music=music;timeline.selected=selected;timeline.render();controls();onTime(preview.time,preview.playing);saveStatus();renderAssets();
    $('summary').textContent=t('summary',{count:model.placements.length,duration:time(model.duration)});
    $('audioSummary').textContent=musicId&&!music?.file?t('missingSoundtrack'):!music?t('noAudio'):Math.abs(music.duration+model.musicStart-model.videoDuration)<.001?t('audioEqual',{name:music.name}):t(music.duration+model.musicStart<model.videoDuration?'audioShort':'audioLong',{duration:time(Math.abs(music.duration+model.musicStart-model.videoDuration))});
    outputPanel.render(busy||!store,music);
    titlePanel.render(busy||!store);
  }
  function snapshot(){return{timeline:model.snapshot(),musicId,removedSourceIds:[...removedSourceIds],auditions:[...auditions].map(([placementId,a])=>({placementId,...a}))};}
  function serialize(){
    const {removedSourceIds:ignored,...state}=snapshot();
    const view={zoom:timeline.zoom,fit:timeline.fitMode,time:audition?timeline.time:preview.time,assetFilters:activeFilters()};
    if(!prep)view.autoPlacement={method:placementMethod,seconds:stillSeconds};
    const mode=prep?{prepId:prep.id}:{projectMode:'standalone'};
    return{...mode,sources:[...model.sources.values()].map(MVProject.sourceRecord),...state,auditions:model.placements.filter(p=>auditions.has(p.id)).map(p=>({placementId:p.id,...auditions.get(p.id)})),view};
  }
  function markForSave(){editVersion++;saveError=null;saveStatus();scheduleSave();}
  function rememberAudition(id,settings){
    if(!model.placements.some(p=>p.id===id)||JSON.stringify(auditions.get(id))===JSON.stringify(settings))return;
    // Listening preferences survive Cancel and placement Undo, without entering edit history.
    auditions.set(id,{...settings});markForSave();
  }
  function changed(refreshPreview=true){editVersion++;saveError=null;if(refreshPreview)preview.refresh();render();scheduleSave();}
  function scheduleSave(){clearTimeout(saveTimer);if(!store)return;saveTimer=setTimeout(()=>{if(busy){scheduleSave();return;}void saveNow().catch(showError);},450);}
  async function saveNow(){
    clearTimeout(saveTimer);if(!store)return;
    const active=store,version=editVersion,previousError=saveError;saving++;saveStatus();
    try{await active.save(serialize());if(store===active){savedVersion=Math.max(savedVersion,version);saveError=null;if(previousError&&noticeKey?.kind==='error'){$('notice').hidden=true;noticeKey=null;}}}
    catch(e){saveError=e;throw e;}finally{saving--;saveStatus();}
  }
  let expandedNoticeTimer;
  function notice(key,kind='info',args){
    noticeKey={key,kind,args};$('notice').hidden=false;$('notice').className='notice '+kind;$('notice').textContent=t(key,args);
    if(expanded.open){
      const msg=$('expandedMessage');
      msg.textContent=$('notice').textContent;msg.classList.toggle('error-text',kind==='error');msg.hidden=false;
      clearTimeout(expandedNoticeTimer);
      expandedNoticeTimer=setTimeout(()=>{msg.hidden=true;},kind==='error'?6000:2600);
    }
  }
  function showError(error){
    if(error.name==='AbortError'||error.code==='ABORTED'){notice('cancelled');return;}
    let key=[error.message,error.reason,error.code,error.name].find(k=>MVI18n.has(k))||'operationFailed';
    notice(key,'error',error.names?{time:time(error.at),names:error.names.join(' / ')}:undefined);if(error.fileName)$('notice').textContent=error.fileName+' — '+$('notice').textContent;
  }
  function begin(title){
    if(outputPanel.comparing)outputPanel.compare(null);
    busy=true;controller=new AbortController();preview.pause();controls();$('notice').hidden=true;noticeKey=null;
    $('progressTitle').textContent=t(title);$('progressMessage').textContent='';$('exportInfo').textContent='';$('progressBar').hidden=false;$('progressBar').removeAttribute('value');
    $('cancel').hidden=false;$('cancel').disabled=false;$('cancel').textContent=t('cancel');$('closeDialog').hidden=true;$('download').hidden=true;
    if(!$('progressDialog').open)$('progressDialog').showModal();return controller.signal;
  }
  function end(close=true){if(close)$('progressDialog').close();busy=false;controller=null;render();if(editVersion!==savedVersion&&!saveError)scheduleSave();void pumpThumbnails();}
  async function seekTimeline(value,{selectVisible=false,follow=false}={}){
    if(audition){await preview.suspend();audition=null;preview.model=model;preview.setAudio(music?.url?music:null);controls();}
    preview.seek(value);
    // Clip clicks, edit refreshes and modal returns deliberately keep manual selection.
    if(selectVisible)selectVisibleClip(follow);
    else if(follow)timeline.updateTime(preview.time,true);
  }
  async function auditionAsset(s){
    if(busy||!s.file||s.missing||s.error)return;
    if(s.kind==='audio'){await chooseAudio(s.id);return;}
    await preview.suspend();const sample=new MVModel.TimelineModel();
    sample.outputMode='fixed';sample.output={...model.outputSize};sample.fps=s.fps||24;sample.add([s]);
    audition=s;preview.model=sample;preview.setAudio(null);preview.seek(0);controls();
  }
  async function openDetail(id){
    if(busy||openingDetail||clipEditor.open||boundaryEditor.open||audioEditor.open)return;openingDetail=true;
    try{
      await preview.suspend();
      if(audition){
        const at=timeline.time;
        audition=null;preview.model=model;preview.time=at;preview.setAudio(music?.url?music:null);controls();
      }
      clipEditor.show(id,music,timeline.time);
    }catch(e){showError(e);}finally{openingDetail=false;}
  }
  async function openBoundary(key,toggleTransition=false){
    if(busy||openingDetail||clipEditor.open||boundaryEditor.open||audioEditor.open)return;
    if(toggleTransition){
      const current=model.displayBoundaries().find(b=>b.key===key)?.transition;
      edit(()=>model.setTransition(key,current?'none':'fade'));
      return;
    }
    openingDetail=true;
    try{await preview.suspend();boundaryEditor.show(key,music);}catch(e){showError(e);}finally{openingDetail=false;}
  }
  function recordEdit(before){
    if(JSON.stringify(before)===JSON.stringify(snapshot()))return false;
    undo.push(before);if(undo.length>60)undo.shift();redo=[];
    if(!saveError){$('notice').hidden=true;noticeKey=null;}
    return true;
  }
  function commitClip(items,target){
    const before=snapshot();
    model.commit(items);
    // Keep the main decoder suspended until the dialog actually closes.
    if(target)selected=target.id;
    if(recordEdit(before))changed(false);
    else if(target)render();
  }
  function edit(mutator){
    if(busy)return;const before=snapshot();
    try{mutator();if(!recordEdit(before))return;void seekTimeline(Math.min(timeline.time,model.duration));changed();}
    catch(e){showError(e);render();}
  }
  function editTitle(key,value,group){
    if(busy||!store||model.title[key]===value)return;
    editLive(()=>model.setTitle({[key]:value}),group);
  }
  function editLive(change,group){
    if(busy||!store)return;
    // A slider gesture or consecutive keystrokes share one undo step.
    const merge=group.before&&group.before===undo.at(-1)&&group.revision===model.revision;
    const before=merge?group.before:snapshot();
    try{change();}catch(e){showError(e);render();return;}
    const changed=merge||recordEdit(before);
    group.before=before;group.revision=model.revision;
    if(changed){markForSave();$('undo').disabled=false;$('redo').disabled=true;}
    outputPanel.render(false,music);
    outputPanel.updateGlobalStatus(timeline.time);
    if(audition)void seekTimeline(timeline.time);
    else if(model.duration)preview.request(preview.time);
  }
  async function history(direction){
    if(busy)return;const from=direction==='undo'?undo:redo,to=direction==='undo'?redo:undo;if(!from.length)return;
    const state=from.at(-1),before=snapshot(),signal=begin('restoringProject');
    try{await preview.suspend();const removed=new Set(state.removedSourceIds||[]),sources=new Map(model.sources);for(const [id,s]of sourceArchive){if(removed.has(id))sources.delete(id);else sources.set(id,s);}const next=await loadMusic(sources,state.musicId,signal),draft=new MVModel.TimelineModel();draft.sources=sources;draft.restore(state.timeline);model.sources=sources;model.restore(draft.snapshot());removedSourceIds.clear();for(const id of removed)removedSourceIds.add(id);if(state.auditions&&(state.timeline.globalStart!==before.timeline.globalStart||!state.timeline.placements.length||!before.timeline.placements.length)){auditions.clear();for(const {placementId,...a}of state.auditions)auditions.set(placementId,a);}to.push(before);from.pop();musicId=state.musicId;music=next;audition=null;preview.model=model;preview.setAudio(music?.url?music:null);selected=model.placements.find(p=>p.id===selected)?.id||null;changed();}
    catch(e){showError(e);}finally{end();}
  }
  async function inspectFile(entry,signal){
    const kind=/\.mp4$/i.test(entry.file.name)?'video':/\.(png|jpe?g|webp|bmp)$/i.test(entry.file.name)?'image':'audio';
    try{const s=kind==='video'?await MVMedia.videoSource(entry.file,signal):kind==='image'?await MVMedia.imageSource(entry.file,signal):await MVMedia.audioMetadata(entry.file,signal);return{...s,path:entry.path};}
    catch(e){abort(signal);return{id:crypto.randomUUID(),path:entry.path,name:entry.file.name,kind,size:entry.file.size,lastModified:entry.file.lastModified||0,file:entry.file,error:[e.reason,e.code,e.message].find(k=>MVI18n.has(k))||'unsupported'};}
  }
  async function loadMusic(sources,id,signal){
    if(!id)return null;const s=sources.get(id);if(!s?.file||s.missing||s.error)return s||null;
    if(s.url&&s.peaks)return s;
    const full=await MVMedia.audioSource(s.file,signal);Object.assign(s,full,{id:s.id,path:s.path});return s;
  }
  async function scanProject(active,data,signal){
    const records=new Map((data?.sources||[]).map(s=>[s.path,s])),sources=new Map();
    const manifests=[],entries=await active.scan(signal,data?.projectMode==='standalone'?null:manifests);
    const workflow=await MVWorkflow.resolvePrep(manifests,data,signal);
    const used=new Set(data?.timeline.placements.map(p=>p.sourceId));used.add(data?.musicId);
    for(const s of records.values()){
      if(!used.has(s.id)&&MVProject.ignoredFolder(s.path.split('/').at(-2)))continue;
      sources.set(s.id,{...s,file:null,missing:true});
    }
    for(const [index,entry]of entries.entries()){
      abort(signal);$('progressMessage').textContent=(index+1)+' / '+entries.length+' · '+entry.path;
      const old=records.get(entry.path);let source;
      if(old&&old.size===entry.file.size&&old.lastModified===entry.file.lastModified)source={...old,file:entry.file,missing:false};
      else if(old)source={...old,file:null,missing:true,changedFile:true};
      else source=await inspectFile(entry,signal);
      sources.set(source.id,source);
    }
    for(const source of sources.values())MVWorkflow.bind(source,workflow);
    const base=workflow?.output??data?.timeline.prepOutput??{width:1920,height:1080};
    const next=new MVModel.TimelineModel(base);next.sources=sources;
    // Earlier builds auto-saved pixel defaults even when the title tab was never opened.
    const saved=data?.timeline.title,defaults=next.title,text=(workflow?.title??active.handle.name).replace(/[\x00-\x1f]+/g,' ').slice(0,500);
    const oldDefault={...defaults,text,unit:undefined,size:32,outline:2};
    const oldBlank={...oldDefault,text:'',enabled:true,x:5,y:5,color:'#ffffff'};
    const removedTransitions=data?next.restoreForOpen({...data.timeline,prepOutput:base}):[];
    if(!saved||[oldBlank,oldDefault].some(preset=>Object.keys(preset).every(key=>saved[key]===preset[key]))){
      next.setTitle({...defaults,text});
    }
    const nextMusic=await loadMusic(sources,data?.musicId||null,signal);abort(signal);
    return{workflow,sources,next,music:nextMusic,musicId:data?.musicId||null,removedTransitions};
  }
  function releaseSources(sources){for(const s of sources.values()){if(s.thumbnail)URL.revokeObjectURL(s.thumbnail);if(s.url)URL.revokeObjectURL(s.url);}}
  function installProject(active,result,data){
    const opening=active!==store;
    prep=result.workflow;assetSignature='';
    if(opening){
      restoreAssetFilters(data?.view?.assetFilters,result.sources);
      const saved=data?.view?.autoPlacement;
      placementMethod=['fit','fixed'].includes(saved?.method)?saved.method:null;
      stillSeconds=validSeconds(saved?.seconds)?saved.seconds:3;
      $('onlyUnplaced').checked=false;
    }
    const previousSources=model.sources;
    thumbGeneration++;thumbQueue=[];model.sources=result.sources;model.restore(result.next.snapshot());
    store=active;music=result.music;musicId=result.musicId;audition=null;preview.model=model;preview.setAudio(music?.url?music:null);selected=null;undo=[];redo=[];
    removedSourceIds.clear();sourceArchive.clear();
    auditions.clear();for(const {placementId,...settings}of data?.auditions||[])auditions.set(placementId,settings);
    timeline.fitMode=data?.view?.fit!==false;timeline.zoom=Math.max(.1,Math.min(400,Number(data?.view?.zoom)||32));timeline.scroll.scrollLeft=0;
    editVersion=1;savedVersion=0;saveError=null;preview.seek(Number(data?.view?.time)||0);
    // The following save yields to the browser. Retire old thumbnails only
    // after the asset list and timeline no longer reference their Blob URLs.
    if(previousSources.size){render();releaseSources(previousSources);}
    if(result.removedTransitions.length)notice('boundaryTimingUpdated','warn',{count:result.removedTransitions.length});
    else if(!musicId&&prep?.audioId&&!prepAudio())notice('prepAudioMissing','warn',{path:prep.audioPath||prep.audioId});
  }
  async function openProject(){
    if(busy||!window.showDirectoryPicker)return;
    const signal=begin('openingProject');let staged;
    try{
      const handle=await recentFolder.pick();abort(signal);
      if(store&&editVersion!==savedVersion)await saveNow();else await store?.queue;
      const active=new MVProject.ProjectStore(handle),data=await active.load();
      await preview.suspend();staged=await scanProject(active,data,signal);installProject(active,staged,data);staged=null;await saveNow();void recentFolder.remember(handle);
    }catch(e){if(staged)releaseSources(staged.sources);showError(e);}finally{end();}
  }
  async function refreshAssets(){
    if(busy||!store)return;const signal=begin('refreshingAssets');let staged;
    try{await saveNow();await preview.suspend();const data=serialize();staged=await scanProject(store,data,signal);installProject(store,staged,data);staged=null;await saveNow();}
    catch(e){if(staged)releaseSources(staged.sources);showError(e);}finally{end();}
  }
  async function placeAsset(id,at){
    if(busy||!store)return;const s=model.sources.get(id);if(!s)return;if(s.kind==='audio'){await chooseAudio(id);return;}
    const signal=begin('importing'),before=snapshot();
    try{await preview.suspend();abort(signal);selected=model.place(id,at);timeline.lastMoved=selected;undo.push(before);redo=[];audition=null;preview.model=model;preview.setAudio(music?.url?music:null);changed();}
    catch(e){showError(e);}finally{end();}
  }
  async function chooseAudio(id){
    if(busy||!store||musicId===id)return;const signal=begin('waveform'),before=snapshot();
    try{await preview.suspend();const next=await loadMusic(model.sources,id,signal);if(!next?.file||next.missing||next.error)throw Error('MISSING_MEDIA');abort(signal);musicId=id;music=next;audition=null;preview.model=model;preview.setAudio(music);undo.push(before);redo=[];changed();}
    catch(e){showError(e);}finally{end();}
  }
  async function placeTimed({sourceId}){
    if(busy)return;if(!store){notice('openFirst','warn');return;}
    if(!sourceId)return;
    const signal=begin('placingTimed'),before=snapshot();
    try{
      await preview.suspend();const source=model.sources.get(sourceId);if(!source)throw Error('MISSING_MEDIA');const sources=[source];
      const plan=MVTimedPlacement.plan(model,sources);
      abort(signal);model.restore(plan.draft.snapshot());selected=plan.ids.at(-1);timeline.lastMoved=selected;undo.push(before);if(undo.length>60)undo.shift();redo=[];
      audition=null;preview.model=model;preview.setAudio(music?.url?music:null);preview.seek(plan.entries[0].timing.start+model.musicStart);changed();
      notice(plan.mismatches.length?'timedPlacedMismatch':'timedPlaced',plan.mismatches.length?'warn':'info',{count:plan.ids.length,names:plan.mismatches.join(' / ')});
    }catch(e){showError(e);}finally{end();}
  }
  const menu=$('placementMenu'),options=$('placementOptions'),secondsInput=$('placementSeconds');
  const validSeconds=n=>Number.isFinite(n)&&n>=.001&&Number.isSafeInteger(Math.round(n*1000000));
  function placementChoice(){
    const enabled=autoPlaceMode!=='timed'&&autoPlaceCandidates.some(s=>s.kind==='image');
    const canFit=enabled&&(!!musicId||autoPlaceCandidates.some(s=>s.kind==='audio'));
    const fit=canFit&&(placementMethod?placementMethod==='fit':autoPlaceMode==='stills');
    return {enabled,canFit,fit};
  }
  function updatePlacementMenu(){
    const {enabled,canFit,fit}=placementChoice();
    options.disabled=busy||!store||!enabled;
    $('placementFit').disabled=!canFit;
    $('placementFit').checked=fit;
    $('placementFixed').checked=!fit;
    $('placementFitHelp').textContent=t(canFit?'placementFitHint':'placementNoAudio');
    secondsInput.value=stillSeconds;
    const hint=autoPlaceMode==='timed'?'autoPlaceHint':fit?'stillPlaceHint':'sequencePlaceHint';
    $('autoPlaceAll').dataset.title=hint;
    $('autoPlaceAll').title=t(hint);
  }
  function savePlacement(method,seconds){
    placementMethod=method;stillSeconds=seconds;
    markForSave();updatePlacementMenu();
  }
  for(const radio of [$('placementFixed'),$('placementFit')]){
    radio.onclick=()=>savePlacement(radio.value,stillSeconds);
  }
  secondsInput.onchange=()=>{
    const n=secondsInput.valueAsNumber;
    if(!secondsInput.validity.valid||!validSeconds(n)){secondsInput.value=stillSeconds;return;}
    savePlacement(placementMethod,n);
  };
  secondsInput.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();secondsInput.blur();menu.hidePopover();options.focus();}};
  $('placementReset').onclick=()=>savePlacement(null,3);
  function positionPlacementMenu(){
    if(!menu.matches(':popover-open'))return;
    const r=options.getBoundingClientRect(),h=menu.offsetHeight;
    menu.style.left=Math.max(8,Math.min(innerWidth-8,r.right)-menu.offsetWidth)+'px';
    const y=r.bottom+6+h>innerHeight-8&&r.top>h+14?r.top-h-6:r.bottom+6;
    menu.style.top=Math.max(8,Math.min(y,innerHeight-h-8))+'px';
  }
  menu.ontoggle=positionPlacementMenu;
  window.addEventListener('resize',positionPlacementMenu);
  window.addEventListener('scroll',positionPlacementMenu,{passive:true});
  function confirmFixedPlacement(mode){
    const dialog=$('placementFallback');
    $('placementFallbackText').textContent=t(mode==='stills'?'placementFallbackStills':'placementFallback',{seconds:stillSeconds});
    $('progressDialog').close();
    dialog.returnValue='cancel';
    return new Promise(resolve=>{
      dialog.onclose=()=>resolve(dialog.returnValue==='fixed');
      dialog.showModal();
    });
  }
  async function autoPlaceAll(){
    if(busy||!store||!autoPlaceCandidates.length)return;
    const clips=autoPlaceCandidates.filter(s=>s.kind!=='audio');
    const mode=autoPlaceMode;
    let {fit}=placementChoice();
    const tracks=autoPlaceCandidates.filter(s=>s.kind==='audio');
    const audio=!musicId&&(prep?.audioId?tracks.find(s=>s.path===prep.audioPath):tracks.find(s=>s.name.toLowerCase()!=='vocals.wav')??tracks[0]);
    const before=snapshot(),signal=begin('autoPlaceAll');
    try{
      await preview.suspend();abort(signal);
      let nextMusic=null;
      if(audio){
        $('progressMessage').textContent=audio.name;
        try{nextMusic=await loadMusic(model.sources,audio.id,signal);}
        catch(e){abort(signal);if(e.name==='AbortError'||e.code==='ABORTED')throw e;}
      }
      abort(signal);
      const track=nextMusic||music;
      if(fit&&(!track?.url||!track.duration))throw Error('stillAudioUnavailable');
      let plan;
      if(mode==='timed')plan=MVTimedPlacement.plan(model,clips.reverse(),{fromList:true});
      else{
        const build=musicDuration=>mode==='stills'
          ?MVTimedPlacement.planStills(model,clips,musicDuration,stillSeconds)
          :MVTimedPlacement.planSequence(model,clips,{musicDuration,seconds:stillSeconds});
        try{
          plan=build(fit?track.duration:0);
        }catch(e){
          if(!fit||e.message!=='stillSongTooShort')throw e;
          if(!await confirmFixedPlacement(mode))return;
          fit=false;
          plan=build(0);
        }
      }
      const count=plan.ids.length,skipped=clips.length-count;
      if(count||nextMusic){
        if(count){
          model.restore(plan.draft.snapshot());
          selected=plan.ids.at(-1);timeline.lastMoved=selected;
        }
        if(nextMusic){musicId=audio.id;music=nextMusic;}
        undo.push(before);if(undo.length>60)undo.shift();redo=[];
        audition=null;preview.model=model;preview.setAudio(music?.url?music:null);preview.seek(timeline.time);changed();
      }
      if(fit){
        notice(mode==='stills'?'stillPlacedSong':'sequenceFitDone','info',{count,track:track.name});
        return;
      }
      if(mode==='stills'&&(!audio||nextMusic)){
        notice('stillPlacedDefault','info',{count,seconds:stillSeconds});
        return;
      }
      if(mode!=='timed'){
        const key=audio?(nextMusic?'sequenceWithAudio':'sequenceAudioFailed'):'sequencePlaced';
        notice(key,audio&&!nextMusic?'warn':'info',{count,track:audio?.name});
        return;
      }
      const mismatch=plan.mismatches.length;
      const result=audio?(nextMusic?'autoPlaceWithAudio':'autoPlaceAudioFailed'):'autoPlaceResult';
      notice(result,skipped||mismatch||audio&&!nextMusic?'warn':'info',{count,skipped,mismatch,track:audio?.name});
    }catch(e){showError(e);}finally{end();}
  }
  async function importFiles(files,place=false,at){
    if(busy||!files.length)return;if(!store){notice('openFirst','warn');return;}
    if(files.some(f=>!f.size||!MVProject.mediaPattern.test(f.name))){notice('invalidFile','error');return;}
    const signal=begin('importing'),before=snapshot();let any=false,placed=false;
    try{
      await preview.suspend();audition=null;preview.model=model;preview.setAudio(music?.url?music:null);
      for(const file of MVMedia.sortFiles(files)){
        abort(signal);$('progressMessage').textContent=file.name;
        const meta=await inspectFile({file,path:file.name},signal);if(meta.error){const error=Error(meta.error);error.fileName=file.name;throw error;}
        const entry=await store.importFile(file,signal),s={...meta,file:entry.file,path:entry.path,name:entry.file.name,size:entry.file.size,lastModified:entry.file.lastModified};model.sources.set(s.id,MVWorkflow.bind(s,prep));any=true;
        if(place){
          if(s.kind!=='audio'){selected=model.place(s.id,at);timeline.lastMoved=selected;if(at!==undefined)at=model.fullEnd(model.placements.find(p=>p.id===selected))/model.timeScale;}
          else{music=await loadMusic(model.sources,s.id,signal);musicId=s.id;preview.setAudio(music);}
          placed=true;
        }
      }
      notice('assetsImported');
    }catch(e){showError(e);}finally{if(placed){undo.push(before);redo=[];}if(any)changed();end();}
  }
  async function relink(file){
    const old=model.sources.get(relinkId);if(busy||!old||!file||!store)return;
    const signal=begin('importing');
    try{
      await preview.suspend();const next=await inspectFile({file,path:file.name},signal);if(next.error||next.kind!==old.kind)throw Error('RELINK_MISMATCH');
      if(old.kind==='video'&&model.placements.some(p=>p.sourceId===old.id)&&['timeScale','inTick','outTick','width','height'].some(k=>old[k]!==next[k]))throw Error('RELINK_MISMATCH');
      const entry=await store.importFile(file,signal),source={...next,id:old.id,path:entry.path,file:entry.file,name:entry.file.name,size:entry.file.size,lastModified:entry.file.lastModified};
      model.sources.set(old.id,MVWorkflow.bind(source,prep));releaseSources(new Map([[old.id,old]]));
      if(old.kind==='video'&&model.outputMode==='auto')model.commit(model.placements);
      sourceArchive.delete(old.id);removedSourceIds.delete(old.id);
      if(musicId===old.id){music=await loadMusic(model.sources,old.id,signal);preview.setAudio(music);}
      undo=[];redo=[];changed();
    }catch(e){showError(e);}finally{end();}
  }
  function forgetMissingSource(id){
    const s=model.sources.get(id);if(busy||!s?.missing)return;
    edit(()=>{model.commit(model.placements.filter(p=>p.sourceId!==id));sourceArchive.set(id,s);removedSourceIds.add(id);model.sources.delete(id);if(musicId===id){musicId=null;music=null;preview.setAudio(null);}if(!model.placements.some(p=>p.id===selected))selected=null;});
  }
  const {assetFilterType,compareAssets}=MVWorkflow;
  let replacements=null;
  function planReplacements(){
    const up=$('replaceDirection').value==='up';
    $('replaceQualityRow').hidden=!up;
    replacements=MVWorkflow.replacementPlan(model,up?$('replaceQuality').value:'original');
    const {state,rows,count}=replacements;
    const size=state?.output??model.outputSize;
    $('replaceSummary').textContent=t('replaceSummary',{count,skip:rows.length-count,width:size.width,height:size.height});
    $('replaceApply').disabled=!count;
    const list=$('replaceList');list.replaceChildren();list.scrollTop=0;
    if(!rows.length)list.textContent=t('replaceEmpty');
    for(const row of rows){
      const line=document.createElement('div'),at=document.createElement('time'),files=document.createElement('div');
      at.textContent=time(row.at);
      const before=document.createElement('div'),after=document.createElement('div');
      before.textContent=row.source.path;
      const dest=row.destination;
      if(row.reason){
        after.className='skipped';
        after.textContent=t('replaceSkip')+' · '+t(row.reason);
      }else{
        after.className='matched';
        after.textContent='→ '+dest.path+'  ('+dest.width+' × '+dest.height+')';
      }
      files.append(before,after);line.append(at,files);list.append(line);
    }
  }
  $('replaceVideos').onclick=async()=>{
    if(busy||capturing||!store)return;
    preview.pause();if(audition)await seekTimeline(timeline.time);
    const normal=model.placements.some(p=>assetFilterType(model.sources.get(p.sourceId))==='video');
    $('replaceDirection').value=normal?'up':'original';$('replaceQuality').value='auto';
    planReplacements();$('replaceDialog').showModal();
  };
  $('replaceDirection').onchange=$('replaceQuality').onchange=planReplacements;
  $('replaceCancel').onclick=()=>$('replaceDialog').close();
  $('replaceDialog').onclose=()=>{replacements=null;};
  $('replaceApply').onclick=()=>{
    if(!replacements?.state||busy)return;
    const {state}=replacements;
    $('replaceDialog').close();
    edit(()=>model.restore(state));
  };
  function prepAudio(){
    return [...model.sources.values()].find(s=>s.kind==='audio'&&s.path===prep.audioPath&&!s.missing&&!s.error);
  }
  function updateCaptureButton(){
    const unavailable=busy||capturing||!store;
    $('captureFrame').disabled=unavailable||preview.displayedTime===null;
    $('clipCaptureFrame').disabled=unavailable||!clipEditor.open||clipEditor.closing||clipEditor.preview.displayedTime===null;
  }
  async function captureFrame(player){
    const fromClip=player===clipEditor.preview;
    if($(fromClip?'clipCaptureFrame':'captureFrame').disabled)return;
    const stamp=time(player.displayedTime).replace(':','-'),clipId=fromClip&&clipEditor.id;
    const report=(key,kind,args)=>{
      notice(key,kind,args);
      if(fromClip&&clipEditor.open&&clipEditor.id===clipId){
        const status=$('clipCaptureStatus');
        status.classList.toggle('error-text',kind==='error');
        status.textContent=t(key,args);
      }
    };
    capturing=true;controls();
    try{
      const png=await player.capturePNG();
      if(!png)throw Error('frameSaveFailed');
      const file=new File([png],'Snapshot_'+stamp+'.png',{type:'image/png'});
      const entry=await store.importFile(file,undefined,'snapshots');
      const source=await MVMedia.imageSource(entry.file);
      source.path=entry.path;model.sources.set(source.id,source);
      markForSave();
      revealAsset(source);
      report('frameSaved','info',{path:source.path});
    }catch{report('frameSaveFailed','error');}
    finally{capturing=false;controls();}
  }
  function activeFilters(){return filterInputs.filter(el=>el.checked).map(el=>el.value);}
  function restoreAssetFilters(filters,sources){
    // An empty list is intentional. Only missing or invalid preferences use discovery.
    if(!Array.isArray(filters)||!filters.every(type=>filterInputs.some(el=>el.value===type))){
      const hasUpscaled=[...sources.values()].some(s=>!s.missing&&!s.error&&assetFilterType(s)==='upscaled');
      filters=[hasUpscaled?'upscaled':'video','audio'];
      if(!prep)filters.push('image');
    }
    for(const el of filterInputs)el.checked=filters.includes(el.value);
  }
  function revealAsset(source){
    outputPanel.selectTab('assets');
    const type=assetFilterType(source);
    const filter=filterInputs.find(el=>el.value===type);
    if(filter&&!filter.checked){filter.checked=true;markForSave();}
    renderAssets();
    const item=$('assetList').querySelector('[data-source-id="'+source.id+'"]');
    item?.scrollIntoView({block:'nearest'});item?.querySelector('.asset-preview').focus({preventScroll:true});
  }
  function renderCuts(){
    const {rows}=MVWorkflow.report(prep,model),list=$('cutRows');
    $('prepInfo').textContent=[prep.title,prep.id,t('shape_'+prep.shape),time(prep.duration),prep.path].join(' · ');
    const missing=prep.audioId&&!prepAudio();
    $('prepTrack').textContent=missing?t('prepAudioMissing',{path:prep.audioPath||prep.audioId}):t('prepTrack')+' · '+(prep.audioPath||'—');
    $('prepTrack').classList.toggle('error-text',!!missing);
    list.replaceChildren();
    for(const {cut,placed,available,missing} of rows.values()){
      const insert=cut.kind==='cutin';
      if($('onlyUnplaced').checked&&(insert||placed.length))continue;
      const row=document.createElement('div');row.className='cut-row';row.dataset.cut=cut.id;
      const info=document.createElement('div'),name=document.createElement('strong'),details=document.createElement('small');
      name.textContent=[cut.id,cut.section,cut.label].filter(Boolean).join(' · ');
      details.textContent=insert?t('prepInsert')+' · '+time(cut.seconds):time(cut.start)+' – '+time(cut.end);
      info.append(name,details);
      const status=document.createElement('span');
      status.textContent=placed.length?t('prepPlaced')+' · '+placed.map(s=>s.variant).join(', '):t(missing?'missingMedia':!available.length?'noTake':insert?'prepManual':'notPlaced');
      if(placed.length)status.className='cut-placed';
      else if(!insert)status.className='cut-warning';
      row.append(info,status);
      const links=document.createElement('div');links.className='cut-links';
      for(const s of available.sort(compareAssets).reverse()){
        const button=document.createElement('button');button.textContent=s.variant;button.title=t('showTake')+' · '+s.path;
        button.onclick=()=>{$('cutDialog').close();revealAsset(s);};links.append(button);
      }
      row.append(links);list.append(row);
    }
    if(!list.childElementCount)list.textContent=t('allPlaced');
  }
  function renderAssets(){
    const filters=activeFilters(),list=$('assetList');
    const usage=new Map();for(const p of model.placements)usage.set(p.sourceId,(usage.get(p.sourceId)||0)+1);
    const signature=JSON.stringify([filters,MVI18n.language,busy,musicId,model.revision,model.musicStart,[...model.sources.values()].map(s=>[s.id,s.path,s.missing,s.error,s.changedFile,usage.get(s.id)])]);
    if(signature===assetSignature){void pumpThumbnails();return;}assetSignature=signature;thumbObserver.disconnect();list.replaceChildren();
    const assets=[...model.sources.values()].filter(s=>filters.includes(assetFilterType(s))).sort(compareAssets);
    const report=prep&&MVWorkflow.report(prep,model);
    $('cutSummary').hidden=!report;
    if(report){
      $('cutSummary').textContent=t('cutSummary',{placed:report.main-report.remaining,total:report.main,left:report.remaining});
      $('cutSummary').classList.toggle('complete',report.remaining===0);
    }
    autoPlaceCandidates.length=0;
    $('assetEmpty').hidden=!!assets.length;
    for(const s of assets){
      const item=document.createElement('div');item.className='asset';item.classList.toggle('asset-used',!!usage.get(s.id)||musicId===s.id);item.dataset.sourceId=s.id;const unavailable=s.missing||s.error;
      item.draggable=!unavailable;item.addEventListener('dragstart',e=>{if(busy){e.preventDefault();return;}dragSourceId=s.id;e.dataTransfer.setData('application/x-mv-source',s.id);e.dataTransfer.effectAllowed='copy';const image=document.createElement('canvas');image.width=image.height=1;e.dataTransfer.setDragImage(image,0,0);});
      item.addEventListener('dragend',()=>{dragSourceId=null;timeline.clearAssetDrop();});
      const show=document.createElement('button');show.className='asset-preview';show.disabled=busy||!!unavailable;show.onclick=()=>auditionAsset(s);
      const thumb=document.createElement('span');thumb.className='asset-thumbnail';if(s.thumbnail)thumb.style.backgroundImage=`url("${s.thumbnail}")`;else thumb.textContent=s.kind==='audio'?'♫':'▶';
      const text=document.createElement('span');text.className='asset-text';const name=document.createElement('strong');name.textContent=s.name;
      const detail=document.createElement('small'),used=usage.get(s.id)||0;
      const timing=MVTimedPlacement.timingFor(s);
      detail.textContent=unavailable?t(s.changedFile?'changedMedia':s.missing?'missingMedia':s.error):(s.kind==='image'?t('image'):s.kind==='video'?time((s.outTick-s.inTick)/s.timeScale):time(s.duration))+(timing?' · '+t('dropAt',{time:time(timing.start+model.musicStart)}):'')+(used?' · '+t('usedCount',{count:used}):musicId===s.id?' · '+t('selectedAudio'):'');
      if(s.cut||s.path===prep?.audioPath){
        const badge=document.createElement('span');badge.className='asset-cut';
        badge.textContent=s.cut?[s.cut.id,s.variant,s.cut.kind==='cutin'?t('prepInsert'):timing?.planned?t('prepPlanned'):s.cut.section,s.cut.label].filter(Boolean).join(' · '):t('prepTrack');
        text.append(badge);
      }
      text.append(name,detail);show.append(thumb,text);show.title=s.path;item.append(show);
      const blocked=!unavailable&&timing&&MVTimedPlacement.occupied(model,s);
      const reserved=s.cut&&report.rows.get(s.cut.id);
      if(!unavailable&&s.file&&!used&&(s.kind==='audio'?!musicId&&(!prep?.audioId||s.path===prep.audioPath):timing&&!blocked&&!reserved?.placed.length&&!reserved?.missing))autoPlaceCandidates.push(s);
      const add=document.createElement('button');add.className='asset-add';add.disabled=busy||!!blocked||!unavailable&&s.kind==='audio'&&musicId===s.id;add.textContent=t(unavailable?'relinkMedia':s.kind!=='audio'?(timing?'autoPlaceAsset':'placeAsset'):'chooseAssetAudio');
      if(!unavailable&&s.kind!=='audio')add.title=t(blocked?'TIMED_OCCUPIED':timing?'placeAtTime':'placeAtEnd',{time:time((timing?.start||0)+model.musicStart)});
      add.onclick=()=>{if(unavailable){relinkId=s.id;$('relinkFile').click();}else if(timing)void placeTimed({sourceId:s.id});else void placeAsset(s.id);};item.append(add);list.append(item);
      if(s.missing){const remove=document.createElement('button');remove.className='asset-forget';remove.textContent=t('forgetMissing');remove.title=t('forgetMissingHint');remove.disabled=busy;remove.onclick=()=>forgetMissingSource(s.id);item.append(remove);}
      if(s.kind!=='audio'&&!unavailable&&!s.thumbnail&&!s.thumbnailFailed)thumbObserver.observe(item);
    }
    // Untimed batches use the visible asset order only on an empty standalone track.
    autoPlaceMode='timed';
    if(!prep&&!model.placements.length&&!autoPlaceCandidates.some(s=>s.kind!=='audio')){
      const untimed=assets.filter(s=>['video','image'].includes(s.kind)&&s.file&&!s.missing&&!s.error&&!MVTimedPlacement.timingFor(s));
      if(untimed.length){
        autoPlaceMode=untimed.some(s=>s.kind==='video')?'sequence':'stills';
        autoPlaceCandidates.push(...untimed);
      }
    }
    $('autoPlaceAll').disabled=busy||!store||!autoPlaceCandidates.length;
    updatePlacementMenu();
    void pumpThumbnails();
  }
  async function pumpThumbnails(){
    if(thumbRunning||busy)return;thumbRunning=true;
    try{while(thumbQueue.length&&!busy){const job=thumbQueue.shift(),s=model.sources.get(job.id);if(!s||s.thumbnail||s.thumbnailFailed||job.generation!==thumbGeneration)continue;
      try{const url=await MVMedia.thumbnail(s);if(job.generation!==thumbGeneration){if(url)URL.revokeObjectURL(url);continue;}s.thumbnail=url;if(!url)s.thumbnailFailed=true;
        const item=$('assetList').querySelector(`[data-source-id="${s.id}"] .asset-thumbnail`);if(item&&url){item.textContent='';item.style.backgroundImage=`url("${url}")`;}if(!timeline.drag)timeline.render();if(clipEditor.open&&!clipEditor.timeline.drag)clipEditor.timeline.render();if(boundaryEditor.open&&url)for(const [host,id]of [['boundaryBefore',boundaryEditor.pair[0]],['boundaryAfter',boundaryEditor.pair[1]]]){if(model.placements.find(p=>p.id===id)?.sourceId===s.id&&!$(host).querySelector('img')){const image=document.createElement('img');image.src=url;image.alt='';$(host).querySelector('h3').after(image);}}
      }catch{s.thumbnailFailed=true;}
    }}finally{thumbRunning=false;}
  }
  async function exportMovie(){
    if(busy||!store||!model.placements.length)return;
    const signal=begin('exporting');let target,success=false;
    try{
      await saveNow();await preview.suspend();abort(signal);if(musicId&&!music?.file)throw Error('MISSING_MEDIA');
      const prepared=await MVMedia.prepareExport(model,music,signal);outputPanel.prepared=prepared;outputPanel.renderState();
      $('exportInfo').textContent=$('exportSummary').textContent+' · '+$('exportMode').textContent;
      target=await store.exportTarget(model.exportFileName(music));abort(signal);
      const result=await MVMedia.exportMovie(model,music,{signal,prepared,target:{kind:'stream',stream:target.stream},onProgress:p=>{
        $('progressMessage').textContent=t('stage_'+p.stage);if(p.fraction===null)$('progressBar').removeAttribute('value');else $('progressBar').value=p.fraction;
      }});success=true;
      $('progressTitle').textContent=t('saved');$('progressMessage').textContent=target.path;$('progressBar').value=1;$('cancel').hidden=true;$('closeDialog').hidden=false;
      window.MVApp.lastExport={path:target.path,duration:result.duration,mode:prepared.mode,averageVideoBitrate:result.averageVideoBitrate};
      renderedFile=await(await store.fileAt(target.path)).getFile();
    }catch(e){if(target&&!success){if(!target.stream.locked)await target.stream.abort().catch(()=>{});await target.cleanup().catch(()=>{});}showError(e);}
    finally{end(success?false:true);preview.seek(preview.time);}
  }
  async function upscaleMovie(file,mode,sharpness,settings){
    if(busy||choosingUpscaleFolder||!file)return;let destination=store,target,temporary,success=false,signal;
    try{
      choosingUpscaleFolder=true;
      if(!destination)destination=new MVProject.ProjectStore(await window.showDirectoryPicker({mode:'readwrite'}));
      choosingUpscaleFolder=false;signal=begin('upscaleRunning');await preview.suspend();
      const prepared=await MVUpscale.prepare(file,mode,sharpness,signal,settings);abort(signal);
      const stem=(file.name.replace(/\.[^.]+$/,'').replace(/[<>:"/\\|?*\x00-\x1f]/g,'_').slice(0,80)||'MV')+'_upscaled';
      target=await destination.exportTarget(stem);if(prepared.audioCopy)temporary=await destination.exportTarget('_upscale_work');abort(signal);const c=prepared.config;$('exportInfo').textContent=prepared.output.width+' × '+prepared.output.height+' · '+prepared.info.fps.toFixed(3)+' fps · H.264 '+(c.rateControl==='quantizer'?'CQP '+c.quantizer:(c.rateControl==='constant'?'CBR ':'VBR ')+c.bitrate/1000000+' Mbps')+' · '+(!prepared.info.audio?t('silence'):c.audioMode==='copy'?t('upscaleAudioCopy'):'AAC '+c.audioBitrate/1000+' kbps');
      const result=await MVUpscale.run(file,prepared,{signal,target:{kind:'stream',stream:(temporary||target).stream},onProgress:p=>{$('progressMessage').textContent=t('stage_'+p.stage)+(p.frame?' · '+p.frame+' / '+p.total:'');$('progressBar').value=p.fraction*(temporary ? 0.9 : 1);}});
      if(temporary){const video=await(await destination.fileAt(temporary.path)).getFile();await MVAudioCopy.mux(video,file,prepared.audioCopy,{signal,target:{kind:'stream',stream:target.stream},onProgress:f=>{$('progressMessage').textContent=t('upscaleMuxing');$('progressBar').value=.9+f*.09;}});}success=true;
      $('progressTitle').textContent=t('saved');$('progressMessage').textContent=target.path;$('progressBar').value=1;$('cancel').hidden=true;$('closeDialog').hidden=false;
      window.MVApp.lastUpscale={path:target.path,duration:result.duration,...prepared.output,videoBitrateMode:result.videoBitrateMode,videoQuantizer:result.videoQuantizer,videoBitrate:result.videoBitrate,audioMode:prepared.info.audio?c.audioMode:'none'};
    }catch(e){if(target&&!success){if(!target.stream.locked)await target.stream.abort().catch(()=>{});await target.cleanup().catch(()=>{});}showError(e);}
    finally{if(temporary){if(!temporary.stream.locked)await temporary.stream.abort().catch(()=>{});await temporary.cleanup().catch(()=>{});}choosingUpscaleFolder=false;if(signal){end(!success);preview.seek(preview.time);}}
  }
  function jumpClip(direction){
    if(busy||timeline.drag)return;
    const target=model.navigationAt(timeline.time)[direction];
    if(!target)return;
    preview.pause();
    void seekTimeline(target.start,{selectVisible:true,follow:true});
  }
  function deleteSelected(){if(!selected)return;edit(()=>{model.remove(selected);selected=null;});}
  function canClearTimeline(){
    return model.placements.length||musicId||model.globalStart||model.audioSync||model.exportRange.mode==='custom';
  }
  $('clearTimeline').onclick=()=>{
    if(busy||capturing||openingDetail||timeline.drag||!canClearTimeline())return;
    preview.pause();
    $('clearDialog').showModal();
  };
  $('clearCancel').onclick=()=>$('clearDialog').close();
  $('clearApply').onclick=()=>{
    $('clearDialog').close();
    if(!canClearTimeline())return;
    edit(()=>{
      model.clearTimeline();
      selected=null;musicId=null;music=null;audition=null;auditions.clear();
      preview.model=model;preview.setAudio(null);
      timeline.fitMode=true;timeline.setScrollLeft(0);
      timeline.swapMode=false;$('swapMode').setAttribute('aria-pressed','false');
    });
  };
  function nudge(delta){const p=model.placements.find(p=>p.id===selected);if(p)edit(()=>model.edit(p.id,'move',model.frameTick(model.fullStart(p)/model.timeScale+delta/model.fps)));}
  $('openProject').onclick=openProject;$('refreshAssets').onclick=refreshAssets;$('saveProject').onclick=()=>void saveNow().catch(showError);
  $('autoPlaceAll').onclick=autoPlaceAll;
  $('cutSummary').onclick=()=>{preview.pause();renderCuts();$('cutDialog').showModal();};
  $('onlyUnplaced').onchange=renderCuts;
  $('previewStage').onclick=e=>{if(!e.target.closest('#previewQuality,.quality-label')&&!store&&!$('openProject').disabled)$('openProject').click();};
  // Keep the same canvas, decoder, audio clock and transport through both layout changes.
  function syncExpandedSeek(at){
    if(Number(expandedSeek.max)!==preview.model.duration)expandedSeek.max=preview.model.duration;
    expandedSeek.value=at;
    expandedSeek.setAttribute('aria-valuetext',time(at));
  }
  $('expandPreview').onclick=()=>{
    if(expanded.open||busy||openingDetail||timeline.drag||!preview.model.duration)return;
    expanded.append($('previewStage'));
    syncExpandedSeek(preview.time);
    expanded.showModal();
    $('play').focus({preventScroll:true});
  };
  $('closeExpandedPreview').onclick=()=>expanded.close();
  expanded.onclose=()=>{
    clearTimeout(expandedNoticeTimer);$('expandedMessage').hidden=true;
    $('previewSection').append($('previewStage'));
    $('expandPreview').focus({preventScroll:true});
  };
  $('previewCanvas').ondblclick=()=>expanded.open?expanded.close():$('expandPreview').click();
  expandedSeek.oninput=()=>{
    const at=expandedSeek.valueAsNumber,{fps,duration}=preview.model;
    preview.pause();
    preview.seek(at>=duration?duration:Math.round(at*fps)/fps);
    selectVisibleClip(true);
  };
  function expandedKey(e){
    if(e.ctrlKey||e.metaKey||e.altKey||e.target===quality)return;
    if(e.code==='Space'){e.preventDefault();if(!e.repeat)$('play').click();}
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();$(e.key==='ArrowLeft'?'previousFrame':'nextFrame').click();
    }
  }
  $('relinkFile').onchange=e=>{const file=e.target.files[0];e.target.value='';void relink(file);};
  $('removeAudio').onclick=()=>edit(()=>{musicId=null;music=null;preview.setAudio(null);});
  for(const el of filterInputs)el.onchange=()=>{if(store)markForSave();renderAssets();};
  function changeLanguage(){MVI18n.toggle();render();if(noticeKey)notice(noticeKey.key,noticeKey.kind,noticeKey.args);}
  $('language').onclick=changeLanguage;
  window.addEventListener('userpresetschange',()=>outputPanel.updateGlobalStatus(timeline.time));
  $('play').onclick=()=>preview.playing?preview.pause():preview.play();
  $('toStart').onclick=()=>{preview.seek(0);selectVisibleClip(true);};
  $('toEnd').onclick=()=>{preview.seek(preview.model.duration);selectVisibleClip(true);};
  $('previousFrame').onclick=()=>{preview.stepFrame(-1);selectVisibleClip(true);};
  $('nextFrame').onclick=()=>{preview.stepFrame(1);selectVisibleClip(true);};
  $('captureFrame').onclick=()=>captureFrame(preview);
  $('clipCaptureFrame').onclick=()=>captureFrame(clipEditor.preview);
  $('returnTimeline').onclick=()=>{
    if(expanded.open&&!model.duration)expanded.close();
    void seekTimeline(timeline.time);
  };
  $('previousClip').onclick=()=>jumpClip('previous');$('nextClip').onclick=()=>jumpClip('next');$('deleteClip').onclick=deleteSelected;
  $('nudgeLeft').onclick=()=>nudge(-1);$('nudgeRight').onclick=()=>nudge(1);$('preferClip').onclick=()=>edit(()=>model.promote(selected));$('undo').onclick=()=>history('undo');$('redo').onclick=()=>history('redo');$('export').onclick=exportMovie;
  $('imageDuration').onchange=()=>{const p=model.placements.find(p=>p.id===selected);if(!p)return;const s=model.sources.get(p.sourceId),value=Number($('imageDuration').value);if(Number.isFinite(value)&&value>0)edit(()=>model.edit(p.id,'out',Math.round(value*model.fps)/model.fps*s.timeScale));else render();};
  $('clipFraming').onchange=()=>edit(()=>model.setFraming(selected,$('clipFraming').value));
  $('editClip').onclick=()=>void openDetail(selected);
  $('alignTimestamp').onclick=()=>{if(!busy&&selected)edit(()=>model.restore(MVTimedPlacement.align(model,selected).snapshot()));};
  for(const id of ['clipPosition','trimHead','trimTail'])$(id).onchange=()=>{const p=model.placements.find(p=>p.id===selected);if(!p)return;const s=model.sources.get(p.sourceId),value=Number($(id).value);if(!Number.isFinite(value)||(id!=='clipPosition'&&value<0)){render();return;}
    edit(()=>model.edit(p.id,id==='clipPosition'?'move':id==='trimHead'?'in':'out',id==='clipPosition'?model.frameTick(value):id==='trimHead'?s.inTick+Math.round(Math.round(value*model.fps)/model.fps*s.timeScale):s.outTick-Math.round(Math.round(value*model.fps)/model.fps*s.timeScale)));controls(true);};
  const cancel=()=>{controller?.abort();$('cancel').disabled=true;$('cancel').textContent=t('cancelling');};$('cancel').onclick=cancel;$('progressDialog').addEventListener('cancel',e=>{if(busy){e.preventDefault();cancel();}});$('closeDialog').onclick=()=>$('progressDialog').close();
  for(const id of ['videoLane','audioLane','assetList']){
    const el=$(id);el.addEventListener('dragover',e=>{if(e.dataTransfer.types.some(type=>['Files','application/x-mv-source'].includes(type))){e.preventDefault();const source=model.sources.get(dragSourceId),wrong=source&&(id==='videoLane'&&source.kind==='audio'||id==='audioLane'&&source.kind!=='audio');e.dataTransfer.dropEffect=busy||!store||wrong?'none':'copy';if(!busy&&store&&!wrong){if(id==='videoLane')timeline.showAssetDrop(source,e);else el.classList.add('drag-over');}}});
    el.addEventListener('dragleave',e=>{if(el.contains(e.relatedTarget))return;el.classList.remove('drag-over');if(id==='videoLane')timeline.clearAssetDrop();});
    el.addEventListener('drop',e=>{e.preventDefault();el.classList.remove('drag-over');const sourceId=e.dataTransfer.getData('application/x-mv-source'),s=model.sources.get(sourceId),at=id==='videoLane'?timeline.showAssetDrop(s&&s.kind!=='audio'?s:null,e).at:undefined;timeline.clearAssetDrop();dragSourceId=null;if(busy)return;
      if(s){if(id==='videoLane'&&s.kind!=='audio')void placeAsset(s.id,at);else if(id==='audioLane'&&s.kind==='audio')void chooseAudio(s.id);else if(id!=='assetList')notice('wrongTrack','warn');}
      else{const files=[...e.dataTransfer.files];if(id==='videoLane'&&files.some(f=>!/\.(mp4|png|jpe?g|webp|bmp)$/i.test(f.name))||id==='audioLane'&&files.some(f=>!/\.(wav|mp3)$/i.test(f.name))){notice('wrongTrack','warn');return;}if(id==='audioLane'&&files.length>1){notice('audioOnlyOne','warn');return;}void importFiles(files,id!=='assetList',at);}
    });
  }
  window.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('Files'))e.preventDefault();});window.addEventListener('drop',e=>{if(e.dataTransfer.types.includes('Files'))e.preventDefault();timeline.clearAssetDrop();});window.addEventListener('dragend',()=>{dragSourceId=null;timeline.clearAssetDrop();});
  document.addEventListener('keydown',e=>{
    if(menu.matches(':popover-open'))return;
    if(e.defaultPrevented||busy||openingDetail||clipEditor.open||boundaryEditor.open||audioEditor.open||$('settingsDialog').open||$('userPresetDialog').open||$('progressDialog').open||$('cutDialog').open||$('clearDialog').open||$('replaceDialog').open)return;
    if(timeline.drag){if(e.key==='Escape'){e.preventDefault();timeline.cancelDrag?.();}return;}
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();void saveNow().catch(showError);return;}
    // A disabled camera or a hidden return button can leave keyboard focus on the document.
    if(expanded.open)return expandedKey(e);
    if(/INPUT|TEXTAREA|SELECT|A/.test(e.target.tagName)||e.target.isContentEditable)return;
    if(e.altKey&&!e.ctrlKey&&!e.metaKey&&['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();jumpClip(e.key==='ArrowLeft'?'previous':'next');return;
    }
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();void history(e.shiftKey?'redo':'undo');return;}
    if(e.target.tagName==='BUTTON'&&!e.target.closest('.clip'))return;
    if(e.code==='Space'){e.preventDefault();preview.playing?preview.pause():preview.play();}
    else if(e.key==='Delete'){e.preventDefault();deleteSelected();}
    else if(!e.altKey&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();const delta=e.key==='ArrowLeft'?-1:1;if(e.target.dataset.handle){const p=model.placements.find(p=>p.id===selected),s=model.sources.get(p.sourceId),kind=e.target.dataset.handle;edit(()=>model.edit(p.id,kind,p[kind==='in'?'sourceInTick':'sourceOutTick']+Math.round(delta*s.timeScale/model.fps)));}else nudge(delta);}
  });
  const divider=$('panelDivider'),top=$('workspaceTop');let split=58,preferredSplit=58;
  new ResizeObserver(()=>$('previewSection').classList.toggle('preview-compact',$('previewStage').clientWidth<600)).observe($('previewStage'));
  function layoutSplit(){
    split=Math.min(preferredSplit,Math.floor(100-260/Math.max(500,top.clientWidth)*100));
    top.style.setProperty('--preview-ratio',split+'%');divider.setAttribute('aria-valuenow',String(split));
  }
  function setSplit(value){
    preferredSplit=Math.max(35,Math.min(75,Math.round(value)));layoutSplit();
  }
  function rememberSplit(){try{localStorage.setItem(ratioKey,String(preferredSplit));}catch{}}
  try{const value=Number(localStorage.getItem(ratioKey));if(value>=35&&value<=75)setSplit(value);}catch{}
  new ResizeObserver(layoutSplit).observe(top);
  divider.onkeydown=e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();setSplit(split+(e.key==='ArrowLeft'?-2:2));rememberSplit();}
  };
  divider.onpointerdown=e=>{
    if(e.button!==0)return;divider.setPointerCapture(e.pointerId);
    const move=x=>{const r=top.getBoundingClientRect();setSplit((x.clientX-r.left)/r.width*100);};
    const up=()=>{
      divider.removeEventListener('pointermove',move);divider.removeEventListener('pointerup',up);
      divider.removeEventListener('pointercancel',up);rememberSplit();
    };
    divider.addEventListener('pointermove',move);divider.addEventListener('pointerup',up);divider.addEventListener('pointercancel',up);
  };
  MVSettings.setup({
    pause:()=>preview.pause(),
    read:()=>({language:MVI18n.language,previewQuality:quality.value,previewRatio:preferredSplit}),
    apply:s=>{
      if(s.previewQuality!==quality.value)setPreviewQuality(s.previewQuality);
      setSplit(s.previewRatio);
      if(s.language!==MVI18n.language)changeLanguage();
    }
  });
  window.addEventListener('beforeunload',e=>{if(editVersion!==savedVersion||saving||busy||capturing){e.preventDefault();e.returnValue='';}});
  window.MVApp={model,preview,timeline,clipEditor,boundaryEditor,audioEditor,outputPanel,recentFolder,saveNow,serialize,get store(){return store;},get music(){return music;},get busy(){return busy;},get dirty(){return editVersion!==savedVersion;},lastExport:null};
  MVI18n.apply();render();if(!window.showDirectoryPicker)notice('folderUnsupported','error');
})();
