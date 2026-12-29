(function(root){
  'use strict';
  const $=id=>document.getElementById(id),{t,time}=MVI18n;
  // Session-local placement draft. Apply is one transaction in the main model.
  class ClipEditor {
    constructor(model,callbacks){
      this.model=model;this.callbacks=callbacks;this.dialog=$('clipDialog');
      this.view=new MVModel.TimelineModel();
      Object.defineProperty(this.view,'duration',{get:()=>Math.max(this.rangeEnd||0,this.origin+this.fullLength+.5||0,this.timeline?.viewEnd||0)});
      this.preview=new MVPreview(this.view,$('clipPreviewCanvas'),$('clipAudioPlayer'),(value,playing)=>this.onTime(value,playing),key=>{this.playbackError=key;this.status();});
      this.timeline=new MVClipTimeline(this);
      this.meter=new MVTemperature.Meter(this.preview);
      this.effects=new MVClipEffects(this);
      this.preview.onFrameReadyChange=()=>{
        if(this.preview.displayedTime===null)this.meter.reset();
        this.callbacks.updateCaptureButton();
      };
      this.preview.onFrameDrawn=()=>this.meter.measure();
      this.syncColor=MVUI.colorControls($('clipColorControls'),'color',(key,value)=>{
        if(this.closing)return;
        if(value)this.colorDraft[key]=value;else delete this.colorDraft[key];
        this.updateColor();
      });
      $('color-flip_horizontal').parentElement.append($('clipGlobalColor').parentElement);
      $('clipGlobalColor').onchange=()=>{this.skipGlobal=!$('clipGlobalColor').checked;this.updateColor();};
      this.syncPreset=MVUI.presetControls({picker:$('clipColorPreset'),enabled:$('clipPresetEnabled'),
        slider:$('clipPresetStrength'),number:$('clipPresetValue'),local:true},look=>{
        if(this.closing)return;
        this.presetOverride=look;this.updateColor();
      });
      $('clipCompare').onclick=()=>this.compare(!this.preview.painter.compare);
      $('clipCopyColor').onclick=()=>{
        const previous=this.items.find(p=>p.id===this.copyFrom);
        if(!previous||this.closing)return;
        this.colorDraft={...previous.color};
        this.presetOverride=structuredClone(previous.presetOverride);this.updateColor();
      };
      $('clipColorReset').onclick=()=>{if(!this.closing){this.colorDraft={};this.updateColor();}};
      $('clipPresetReset').onclick=()=>{if(!this.closing){this.presetOverride=undefined;this.updateColor();}};
      $('clipEditPlay').onclick=()=>this.toggle();
      MVUI.frameSteps('clipEditPlay',this.preview,()=>!this.closing);
      $('clipEditRestart').onclick=()=>this.preview.seek(this.rangeStart);
      $('clipEditEnd').onclick=()=>{
        if(this.closing)return;
        // The default range includes half a second of blank padding after the source.
        const end=this.customRange?this.rangeEnd:this.origin+this.fullLength,fps=this.model.fps;
        const last=(Math.ceil(end*fps-1e-8)-1)/fps;
        this.preview.pause();
        this.preview.seek(Math.max(this.customRange?this.rangeStart:this.origin,last));
        if(this.preview.time<this.timeline.viewStart||this.preview.time>this.timeline.viewEnd)
          this.timeline.fit(this.customRange?'range':'clip');
      };
      $('clipEditRate').onchange=e=>this.preview.setRate(Number(e.target.value));
      $('clipEditLoop').onchange=()=>{this.preview.range.loop=$('clipEditLoop').checked;this.rememberRange();};
      $('clipEditPosition').onchange=e=>this.move(Number(e.target.value));
      $('clipLoopStart').onchange=e=>this.changeRangeEdge('start',Number(e.target.value));
      $('clipLoopEnd').onchange=e=>this.changeRangeEdge('end',Number(e.target.value));
      $('clipLoopSetIn').onclick=()=>this.markRange('start');
      $('clipLoopSetOut').onclick=()=>this.markRange('end');
      $('clipLoopReset').onclick=()=>{this.customRange=false;this.update(this.items);this.timeline.fit('clip');this.rememberRange();};
      for(const [id,frames]of [['clipEarlier5',-5],['clipEarlier',-1],['clipLater',1],['clipLater5',5]])$(id).onclick=()=>this.nudge(frames);
      $('clipEditReset').onclick=()=>{if(!this.closing)this.update(this.candidate('move',this.originalTick));};
      $('clipEditCancel').onclick=()=>void this.close(false);$('clipEditApply').onclick=()=>void this.close(true);
      $('clipApplyPrevious').onclick=()=>void this.close(true,'previous');
      $('clipApplyNext').onclick=()=>void this.close(true,'next');
      this.dialog.addEventListener('cancel',e=>{e.preventDefault();void this.close(false);});
      this.dialog.addEventListener('keydown',e=>{
        e.stopPropagation();
        if(this.timeline.drag){if(e.key==='Escape'){e.preventDefault();this.timeline.cancelDrag();}return;}
        if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();return;}
        if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
        if(!e.ctrlKey&&!e.metaKey&&['i','o'].includes(e.key.toLowerCase())){e.preventDefault();this.markRange(e.key.toLowerCase()==='i'?'start':'end');return;}
        if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();this.toggle();}
        else if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();this.nudge((e.key==='ArrowLeft'?-1:1)*(e.shiftKey?5:1));}
      });
    }
    get open(){return this.dialog.open;}
    show(id,music,at){
      const p=this.model.placements.find(p=>p.id===id),source=this.model.sources.get(p?.sourceId);
      if(!p||!source?.file||source.missing||source.error)throw Error('MISSING_MEDIA');
      this.loading=true;
      $('clipCaptureStatus').textContent='';
      this.id=id;this.source=source;this.music=music;this.originalTick=this.model.fullStart(p);this.originalOrigin=this.originalTick/this.model.timeScale;this.closing=false;
      this.baseState=this.model.snapshot();
      this.colorDraft={...(p.color||{})};
      this.presetOverride=structuredClone(p.presetOverride);
      this.skipGlobal=!!p.skipGlobal;this.preview.painter.compare=null;
      this.effects.open(p);
      this.meter.reset();
      const saved=this.callbacks.getAudition(id);
      this.fullLength=source.kind==='image'?p.durationTick/this.model.timeScale:(source.outTick-source.inTick)/source.timeScale;this.customRange=saved?.mode==='fixed';
      if(this.customRange){this.rangeStart=saved.start;this.rangeEnd=saved.end;}
      $('clipEditLoop').checked=saved?.loop??true;
      this.view.sources=this.model.sources;this.view.restore(this.model.snapshot());
      this.view.title.enabled=false; // Audition and capture just this source with its clip grade.
      this.preview.setAudio(music?.url?music:null);this.preview.setRate(Number($('clipEditRate').value));this.playbackError=null;
      this.minimumOrigin=-(p.sourceInTick-source.inTick)/source.timeScale;
      $('clipEditName').textContent=source.name;$('clipEditPosition').min=String(this.minimumOrigin);$('clipEditPosition').step=String(1/this.model.fps);
      $('clipEditSoundtrack').textContent=music?.url?t('detailSoundtrack',{name:music.name}):t('detailNoAudio');
      this.update(this.model.candidate(id,'move',this.model.fullStart(p)),false);
      if(!this.open){this.dialog.showModal();this.dialog.scrollTop=0;}
      // The saved audition range constrains playback, not the incoming playhead.
      this.timeline.fit(this.customRange?'range':'clip',at);
      this.preview.seek(at);
      this.loading=false;
      this.onTime(this.preview.time,false);
      $('clipEditPlay').focus({preventScroll:true});
    }
    toggle(){if(!this.closing)this.preview.playing?this.preview.pause():this.preview.play();}
    candidate(kind,value,base=this.items){return this.model.candidate(this.id,kind,value,base);}
    validateDraft(items){
      const draft=new MVModel.TimelineModel();draft.sources=this.model.sources;
      draft.restore(this.baseState);draft.commit(items);
      return draft;
    }
    updateActions(){
      this.callbacks.updateCaptureButton();
      this.copyFrom=this.draft?.previousFor(this.id,this.preview.time)?.id;
      $('clipCopyColor').disabled=this.closing||!this.copyFrom;
      $('clipEditApply').disabled=this.closing||!!this.error;
      $('clipEditCancel').disabled=this.closing;
      for(const [direction,id] of [['previous','clipApplyPrevious'],['next','clipApplyNext']]){
        const target=this.navigation?.[direction];
        const p=target&&this.items.find(p=>p.id===target.id),s=this.model.sources.get(p?.sourceId);
        $(id).disabled=this.closing||!!this.error||!s?.file||!!s.missing||!!s.error;
      }
    }
    updateNavigation(at){
      const next=this.draft?.navigationAt(at);
      if(this.navigation?.previous===next?.previous&&this.navigation?.next===next?.next)return;
      this.navigation=next;
      this.updateActions();
    }
    nudge(frames){if(!this.closing){const tick=this.model.fullStart(this.items.find(p=>p.id===this.id));this.update(this.candidate('move',Math.max(this.minimumOrigin*this.model.timeScale,tick+Math.round(frames*this.model.timeScale/this.model.fps))));}}
    move(seconds){
      if(this.closing)return;
      if(!Number.isFinite(seconds)||seconds<this.minimumOrigin||!Number.isSafeInteger(this.model.frameTick(seconds))||seconds+1/this.model.fps===seconds){$('clipEditPosition').value=this.origin.toFixed(4);return;}
      this.update(this.candidate('move',this.model.frameTick(seconds)));
    }
    trimAt(edge,seconds,base=this.items){
      if(this.closing||!Number.isFinite(seconds))return;
      const p=base.find(p=>p.id===this.id),s=this.source,origin=this.model.fullStart(p)/this.model.timeScale;
      this.update(this.candidate(edge,s.inTick+(seconds-origin)*s.timeScale,base));
    }
    trimNudge(edge,frames){
      const p=this.items.find(p=>p.id===this.id),at=(p.startTick+(edge==='out'?p.durationTick:0))/this.model.timeScale;
      this.trimAt(edge,at+frames/this.model.fps);
    }
    applyDraftColor(p){
      if(Object.keys(this.colorDraft).length)p.color={...this.colorDraft};else delete p.color;
      if(this.skipGlobal)p.skipGlobal=true;else delete p.skipGlobal;
      if(this.presetOverride===undefined)delete p.presetOverride;
      else p.presetOverride=structuredClone(this.presetOverride);
    }
    compare(before){
      this.preview.painter.compare=before?'original':null;
      this.renderColor();this.preview.request(this.preview.time);
    }
    updateColor(){
      // Only the clip's appearance changed. Reuse the current reader and geometry.
      this.applyDraftColor(this.items.find(p=>p.id===this.id));
      this.applyDraftColor(this.view.placements[0]);
      this.compare(false);
    }
    update(items,refresh=true){
      if(refresh&&this.meter.picking)this.meter.mode(false);
      const p=items.find(p=>p.id===this.id),s=this.source;
      this.applyDraftColor(p);this.effects.apply(p);
      this.renderColor();
      this.items=items;this.error=null;this.playbackError=null;
      this.draft=null;
      try{this.draft=this.validateDraft(items);}catch(e){this.error=e.message;}
      this.preview.painter.effectPlacement=p;
      this.effects.render();
      this.minimumOrigin=s.kind==='image'?0:-(p.sourceInTick-s.inTick)/s.timeScale;
      $('clipEditPosition').min=String(this.minimumOrigin);
      if(s.kind==='image')this.fullLength=p.durationTick/this.model.timeScale;
      this.origin=this.model.fullStart(p)/this.model.timeScale;
      if(!this.customRange){this.rangeStart=Math.max(0,this.origin-.5);this.rangeEnd=this.origin+this.fullLength+.5;}
      // Audition the selected FULL source, including trims and covered portions.
      this.view.transitions=[];this.view.boundaryRules=[];this.view.placements=[s.kind==='image'?{...p}:{...p,startTick:this.model.fullStart(p),sourceInTick:s.inTick,sourceOutTick:s.outTick,durationTick:this.model.sourceTicks(s,s.outTick-s.inTick)}];this.view.revision++;
      this.syncRange();
      $('clipEditPosition').value=this.origin.toFixed(4);
      const delta=this.origin-this.originalOrigin;
      $('clipEditDelta').textContent=t('detailDelta',{value:(delta>=0?'+':'')+delta.toFixed(4)});
      $('clipEarlier').disabled=this.origin<=this.minimumOrigin;$('clipEarlier5').disabled=this.origin<=this.minimumOrigin;
      this.navigation=this.draft?.navigationAt(this.preview.time);
      this.updateActions();this.status();
      this.timeline.ensureClip();this.timeline.render();
      if(refresh){
        const current=this.preview.time;
        if(!this.customRange&&(current<this.rangeStart||current>this.rangeEnd))this.preview.seek(Math.max(this.rangeStart,Math.min(current,this.rangeEnd)));
        else{this.preview.epoch++;this.preview.controller?.abort();this.preview.request(current);this.onTime(current,this.preview.playing);}
      }
    }
    renderColor(){
      const before=this.preview.painter.compare==='original';
      this.meter.settings(before?{}:this.colorDraft);
      MVUI.comparison($('clipCompare'),before,'showOriginal');
      $('clipGlobalColor').checked=!this.skipGlobal;
      this.syncPreset(this.presetOverride,this.closing,this.model.colorPreset);
      $('clipPresetReset').disabled=this.closing||this.presetOverride===undefined;
      this.syncColor(this.colorDraft);
    }
    syncRange(){
      this.preview.range={start:this.rangeStart,end:this.rangeEnd,loop:$('clipEditLoop').checked};
      $('clipEditRangeStart').textContent=time(this.rangeStart);
      $('clipEditRangeEnd').textContent=time(this.rangeEnd);
      for(const [id,value]of [['clipLoopStart',this.rangeStart],['clipLoopEnd',this.rangeEnd]]){$(id).value=value.toFixed(4);$(id).step=String(1/this.model.fps);}
      $('clipLoopDuration').textContent=t('loopDuration',{time:time(this.rangeEnd-this.rangeStart)});
      $('clipLoopMode').textContent=t(this.customRange?'loopFixed':'loopFollowsClip');
    }
    changeRangeEdge(edge,value){
      if(!Number.isFinite(value)||!Number.isSafeInteger(this.model.frameTick(value))||value+1/this.model.fps===value||this.closing){this.syncRange();return;}
      value=Math.max(0,Math.round(value*this.model.fps)/this.model.fps);
      const min=1/this.model.fps;
      this.setRange(edge==='start'?Math.min(value,this.rangeEnd-min):this.rangeStart,edge==='end'?Math.max(value,this.rangeStart+min):this.rangeEnd);
    }
    markRange(edge){
      const value=Math.max(0,Math.round(this.preview.time*this.model.fps)/this.model.fps),min=1/this.model.fps;
      this.setRange(edge==='start'?value:Math.min(this.rangeStart,Math.max(0,value-min)),edge==='end'?Math.max(min,value):Math.max(this.rangeEnd,value+min));
    }
    setRange(start,end){
      if(this.closing||!Number.isFinite(start)||!Number.isFinite(end))return;
      start=Math.max(0,start);end=Math.max(start+1/this.model.fps,end);
      if(end<=start)return;
      this.customRange=true;this.rangeStart=start;this.rangeEnd=end;$('clipEditLoop').checked=true;this.syncRange();
      if(!this.timeline.drag&&(start<this.timeline.viewStart||end>this.timeline.viewEnd))this.timeline.fit('range');else this.timeline.render();
      if(this.preview.time<start||this.preview.time>=end)this.preview.seek(start);
      if(!this.timeline.drag)this.rememberRange();
    }
    rememberRange(){
      if(this.closing||!this.open)return;
      const settings={mode:this.customRange?'fixed':'full',loop:$('clipEditLoop').checked};
      if(this.customRange){settings.start=this.rangeStart;settings.end=this.rangeEnd;}
      this.callbacks.rememberAudition(this.id,settings);
    }
    status(){
      const key=this.error||this.playbackError;
      $('clipEditStatus').hidden=!key;$('clipEditStatus').textContent=key?t(key):'';
    }
    onTime(value,playing){
      if(!this.source||this.loading)return;
      if(playing&&this.meter.picking)this.meter.mode(false);
      if(!playing&&this.wasPlaying&&!this.closing)this.meter.measure();
      this.wasPlaying=playing;
      MVUI.play($('clipEditPlay'),playing);
      $('clipEditTime').textContent=t('detailTime',{time:time(value)});
      const local=value-this.origin,full=this.fullLength;
      $('clipEditLocalTime').textContent=local>=0&&local<full?t('detailLocalTime',{time:time(local)}):t('blackGap');
      this.timeline?.updateTime(value);
      if(this.open&&!this.closing){
        this.updateNavigation(value);
        this.callbacks.cursor(value);
      }
    }
    async close(apply,direction){
      if(this.closing||!this.open)return;
      this.timeline.cancelDrag?.();
      const at=this.preview.time;
      const target=direction&&this.draft?.navigationAt(at)[direction];
      if(direction&&!target||apply&&this.error)return;
      this.closing=true;this.updateActions();
      try{
        await this.preview.suspend();
        if(apply)this.callbacks.commit(this.items,target);
        if(target){
          this.preview.canvas.getContext('2d').clearRect(0,0,this.preview.canvas.width,this.preview.canvas.height);
          this.show(target.id,this.music,target.start);
        }else{
          this.preview.setAudio(null);this.dialog.close();this.callbacks.closed(at);
        }
      }catch(e){
        this.playbackError=MVI18n.has(e.message)?e.message:'operationFailed';this.status();
      }finally{
        this.closing=false;this.updateActions();
      }
    }
  }
  root.MVClipEditor=ClipEditor;
})(globalThis);
