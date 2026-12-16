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
      for(const key of ['mono','sepia','soft','temperature','vignette','brightness','contrast','flip_horizontal']){
        const row=document.createElement('div');row.className='clip-color-control';const label=document.createElement('label');label.htmlFor='color-'+key;label.dataset.i18n='color_'+key;
        const slider=document.createElement('input');slider.type='range';slider.id='color-'+key;slider.min=['temperature','brightness','contrast'].includes(key)?-100:0;slider.max=key==='flip_horizontal'?1:100;slider.step=1;slider.dataset.label='color_'+key;slider.dataset.title='colorHelp_'+key;
        const number=document.createElement('input');number.type='number';number.id='colorValue-'+key;number.min=slider.min;number.max=slider.max;number.step=1;number.dataset.label=slider.dataset.label;number.dataset.title=slider.dataset.title;
        const change=value=>{if(this.closing)return;const n=Number(value);if(!Number.isInteger(n)||n<Number(slider.min)||n>Number(slider.max)){this.renderColor();return;}if(n)this.colorDraft[key]=n;else delete this.colorDraft[key];this.update(this.items.map(p=>({...p})));};
        if(key==='flip_horizontal'){slider.type='checkbox';number.hidden=true;slider.onchange=()=>change(slider.checked?1:0);}else slider.oninput=()=>change(slider.value);
        number.onchange=()=>change(number.value);row.append(label,slider,number);$('clipColorControls').append(row);
      }
      $('clipColorReset').onclick=()=>{if(!this.closing){this.colorDraft={};this.update(this.items.map(p=>({...p})));}};
      $('clipEditPlay').onclick=()=>this.toggle();
      MVUI.frameSteps('clipEditPlay',this.preview,()=>!this.closing);
      $('clipEditRestart').onclick=()=>this.preview.seek(this.rangeStart);
      $('clipEditSeek').oninput=e=>this.preview.seek(Number(e.target.value));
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
      this.id=id;this.source=source;this.music=music;this.originalTick=this.model.fullStart(p);this.originalOrigin=this.originalTick/this.model.timeScale;this.closing=false;
      this.baseState=this.model.snapshot();
      this.colorDraft={...(p.color||{})};
      const saved=this.callbacks.getAudition(id);
      this.fullLength=source.kind==='image'?p.durationTick/this.model.timeScale:(source.outTick-source.inTick)/source.timeScale;this.customRange=saved?.mode==='fixed';
      if(this.customRange){this.rangeStart=saved.start;this.rangeEnd=saved.end;}
      $('clipEditLoop').checked=saved?.loop??true;
      this.view.sources=this.model.sources;this.view.restore(this.model.snapshot());
      this.preview.setAudio(music?.url?music:null);this.preview.setRate(Number($('clipEditRate').value));this.playbackError=null;
      this.minimumOrigin=-(p.sourceInTick-source.inTick)/source.timeScale;
      $('clipEditName').textContent=source.name;$('clipEditPosition').min=String(this.minimumOrigin);$('clipEditPosition').step=String(1/this.model.fps);
      $('clipEditSoundtrack').textContent=music?.url?t('detailSoundtrack',{name:music.name}):t('detailNoAudio');
      this.update(this.model.candidate(id,'move',this.model.fullStart(p)),false);
      this.dialog.showModal();
      this.dialog.scrollTop=0;
      this.timeline.fit(this.customRange?'range':'clip');
      this.preview.seek(this.customRange?this.rangeStart:at>=this.originalOrigin&&at<this.rangeEnd-.5?at:this.originalOrigin);
      $('clipEditPlay').focus({preventScroll:true});
    }
    toggle(){if(!this.closing)this.preview.playing?this.preview.pause():this.preview.play();}
    candidate(kind,value,base=this.items){return this.model.candidate(this.id,kind,value,base);}
    validateDraft(items){const draft=new MVModel.TimelineModel();draft.sources=this.model.sources;draft.restore(this.baseState);draft.commit(items);}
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
    update(items,refresh=true){
      const colored=items.find(p=>p.id===this.id);if(Object.keys(this.colorDraft).length)colored.color={...this.colorDraft};else delete colored.color;
      this.renderColor();
      this.items=items;this.error=null;this.playbackError=null;
      try{this.validateDraft(items);}catch(e){this.error=e.message;}
      const p=items.find(p=>p.id===this.id),s=this.source;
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
      $('clipEditApply').disabled=!!this.error;this.status();
      this.timeline.ensureClip();this.timeline.render();
      if(refresh){
        const current=this.preview.time;
        if(!this.customRange&&(current<this.rangeStart||current>this.rangeEnd))this.preview.seek(Math.max(this.rangeStart,Math.min(current,this.rangeEnd)));
        else{this.preview.epoch++;this.preview.controller?.abort();this.preview.request(current);this.onTime(current,this.preview.playing);}
      }
    }
    renderColor(){for(const key of ['mono','sepia','soft','temperature','vignette','brightness','contrast','flip_horizontal']){$('color-'+key).value=this.colorDraft[key]||0;$('colorValue-'+key).value=this.colorDraft[key]||0;if(key==='flip_horizontal')$('color-'+key).checked=!!this.colorDraft[key];}}
    syncRange(){
      this.preview.range={start:this.rangeStart,end:this.rangeEnd,loop:$('clipEditLoop').checked};
      $('clipEditSeek').min=this.rangeStart;$('clipEditSeek').max=this.rangeEnd;$('clipEditSeek').step=1/this.model.fps;
      $('clipEditRangeStart').textContent=time(this.rangeStart);$('clipEditRangeEnd').textContent=time(this.rangeEnd);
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
      if(!this.source)return;
      MVUI.play($('clipEditPlay'),playing);$('clipEditSeek').value=value;
      $('clipEditTime').textContent=t('detailTime',{time:time(value)});
      const local=value-this.origin,full=this.fullLength;
      $('clipEditLocalTime').textContent=local>=0&&local<full?t('detailLocalTime',{time:time(local)}):t('blackGap');
      this.timeline?.updateTime(value);
    }
    async close(apply){
      if(this.closing||!this.open)return;
      this.timeline.cancelDrag?.();
      if(apply){try{this.validateDraft(this.items);}catch(e){this.error=e.message;this.status();return;}}
      this.closing=true;$('clipEditApply').disabled=true;
      await this.preview.suspend();this.preview.setAudio(null);this.dialog.close();
      if(apply)this.callbacks.commit(this.items);
      this.callbacks.closed();this.closing=false;
    }
  }
  root.MVClipEditor=ClipEditor;
})(globalThis);
