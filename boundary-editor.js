(function(root){
  'use strict';
  const $=id=>document.getElementById(id),{t,time}=MVI18n;
  class BoundaryEditor {
    constructor(model,callbacks){
      this.model=model;this.callbacks=callbacks;this.dialog=$('boundaryDialog');this.view=new MVModel.TimelineModel();
      // The visible audition can include empty time beyond the exported project.
      // This getter belongs only to the modal draft; snapshots keep the real edit.
      Object.defineProperty(this.view,'duration',{get:()=>Math.max(this.view.durationTicks/this.view.timeScale,this.timeline?.viewEnd||0)});
      this.preview=new MVPreview(this.view,$('boundaryCanvas'),$('boundaryAudio'),(at,playing)=>{ $('boundaryTime').textContent=time(at);$('boundarySeek').value=at;MVUI.play($('boundaryPlay'),playing);this.drawOverview(); },key=>this.error(key));
      this.timeline=new MVBoundaryTimeline(this);
      $('boundaryPlay').onclick=()=>{if(!this.closing)this.preview.playing?this.preview.pause():this.preview.play();};
      $('boundaryRestart').onclick=()=>this.preview.seek(this.preview.range.start);
      MVUI.frameSteps('boundaryPlay',this.preview,()=>!this.closing);
      $('boundarySeek').oninput=e=>this.preview.seek(Number(e.target.value));
      for(const [id,side] of [['spliceBoth','both'],['spliceBefore','before'],['spliceAfter','after']]){
        $(id).onclick=()=>{
          if(this.closing||this.timeline.drag)return;
          this.preview.pause();
          this.mutate(()=>this.view.spliceAt(this.key,this.preview.time,side));
        };
      }
      $('boundaryRate').onchange=e=>this.preview.setRate(Number(e.target.value));
      $('boundaryLoop').onchange=e=>{this.preview.range.loop=e.target.checked;};
      $('boundaryPreferBefore').onchange=()=>this.change(this.boundary.aId);$('boundaryPreferAfter').onchange=()=>this.change(this.boundary.bId);
      for(const radio of this.dialog.querySelectorAll('input[name="boundaryFill"]'))radio.onchange=()=>this.change(radio.value);
      $('boundaryTransition').onchange=()=>this.changeTransition();$('boundaryTransitionFrames').onchange=()=>this.changeTransition();
      $('boundaryCancel').onclick=()=>void this.close(false);$('boundaryApply').onclick=()=>void this.close(true);
      this.dialog.addEventListener('cancel',e=>{e.preventDefault();if(this.timeline.drag)this.timeline.cancel();else void this.close(false);});
      this.dialog.addEventListener('keydown',e=>{e.stopPropagation();if((e.ctrlKey||e.metaKey)&&['s','z','y'].includes(e.key.toLowerCase()))e.preventDefault();if(e.code==='Space'&&!/INPUT|SELECT|BUTTON/.test(e.target.tagName)){e.preventDefault();$('boundaryPlay').click();}});
    }
    get open(){return this.dialog.open;}
    show(key,music){
      this.view.sources=this.model.sources;this.original=this.model.snapshot();this.view.restore(this.original);this.key=key;this.originalKey=key;this.music=music;this.closing=false;
      this.boundary=this.view.boundaries().find(b=>b.key===key);if(!this.boundary)throw Error('INVALID_BOUNDARY');
      this.pair=[this.boundary.aId,this.boundary.bId];this.framePreference=this.boundary.transition?.frames||8;
      for(const id of [this.boundary.aId,this.boundary.bId]){const p=this.view.placements.find(p=>p.id===id),s=this.view.sources.get(p.sourceId);if(!s?.file||s.missing||s.error)throw Error('MISSING_MEDIA');}
      this.error(null);this.preview.setAudio(music?.url?music:null);this.preview.setRate(Number($('boundaryRate').value));$('boundaryLoop').checked=true;
      this.timeline.fit();
      this.render();this.dialog.showModal();this.dialog.scrollTop=0;this.preview.seek(this.preview.range.start);$('boundaryPlay').focus({preventScroll:true});
    }
    syncVisibleRange(){
      const start=this.timeline.viewStart,end=this.timeline.viewEnd;
      this.preview.range={start,end,loop:$('boundaryLoop').checked};
      $('boundarySeek').min=start;$('boundarySeek').max=end;$('boundarySeek').step=1/this.view.fps;
      if(this.preview.time<start||this.preview.time>=end)this.preview.seek(start);this.drawOverview();
    }
    mutate(action){
      if(this.closing)return;const before=this.view.snapshot();
      try{
        const at=action();this.error(null);this.render();
        if(Number.isFinite(at))this.preview.seek(at);else this.preview.refresh();
      }
      catch(e){this.view.restore(before);this.render();this.error(e.message);}
    }
    change(value){this.mutate(()=>this.view.setBoundary(this.key,value));}
    changeTransition(){
      const type=$('boundaryTransition').value,frames=Number($('boundaryTransitionFrames').value);
      this.mutate(()=>{if(!Number.isSafeInteger(frames)||frames<1||frames>100000)throw Error('INVALID_TRANSITION');this.view.setTransition(this.key,type,frames);this.framePreference=frames;});
    }
    trimTicks(id,edge,ticks){this.mutate(()=>{if(!Number.isFinite(ticks))throw Error('INVALID_PROJECT');this.view.edit(id,edge,ticks);});}
    trimSeconds(id,edge,seconds){
      const m=this.view,p=m.placements.find(p=>p.id===id),s=m.sources.get(p.sourceId);
      if(s.kind==='image'){this.trimTicks(id,edge,(seconds-m.fullStart(p)/m.timeScale)*s.timeScale);return;}
      this.trimTicks(id,edge,edge==='in'?s.inTick+Math.round(seconds*m.fps)/m.fps*s.timeScale:s.outTick-Math.round(seconds*m.fps)/m.fps*s.timeScale);
    }
    render(){
      const m=this.view,pairMatches=b=>this.pair.includes(b.aId)&&this.pair.includes(b.bId),all=m.boundaries(),actual=all.find(b=>!b.hidden&&b.aId===this.pair[0]&&b.bId===this.pair[1])||all.find(b=>!b.hidden&&pairMatches(b))||all.find(pairMatches);
      const b=this.boundary=actual||m.boundaries(m.placements.filter(p=>this.pair.includes(p.id))).find(pairMatches);if(!b)return;
      this.key=b.key;this.pair=[b.aId,b.bId];this.detached=!actual;
      const side=m.spliceSide(b);
      $('spliceBefore').hidden=$('spliceAfter').hidden=side!=='both';
      $('spliceNote').textContent=t(side==='both'?'boundaryTrimHelp':side==='after'?'spliceInOnly':'spliceOutOnly');
      for(const id of ['spliceBefore','spliceAfter','spliceBoth'])$(id).disabled=this.detached||!!b.hidden;
      const focused=document.activeElement?.id;
      const seconds=((b.overlapEndTick??b.endTick)-(b.overlapStartTick??b.startTick))/m.timeScale;
      $('boundarySummary').textContent=t(b.kind==='overlap'?'boundaryOverlap':b.kind==='gap'?'boundaryGap':'boundaryCut')+' · '+time((b.overlapStartTick??b.startTick)/m.timeScale)+' – '+time((b.overlapEndTick??b.endTick)/m.timeScale)+' · '+t('boundaryDuration',{seconds:seconds.toFixed(3),frames:Number((seconds*m.fps).toFixed(3))});
      $('boundarySummary').textContent+=' · '+(b.hidden?t('boundaryNoSwitch'):t('boundarySwitchAt',{time:time((b.startTick+b.endTick)/2/m.timeScale)}));
      for(const [host,id,label]of [['boundaryBefore',b.aId,'boundaryBefore'],['boundaryAfter',b.bId,'boundaryAfter']]){
        const p=m.placements.find(p=>p.id===id),s=m.sources.get(p.sourceId),card=$(host);card.replaceChildren();
        const heading=document.createElement('h3');heading.textContent=t(label);card.append(heading);
        if(s.thumbnail){const image=document.createElement('img');image.src=s.thumbnail;image.alt='';card.append(image);}
        const name=document.createElement('strong');name.textContent=s.name;card.append(name);
        for(const text of [t('boundaryFull')+': '+time(m.fullStart(p)/m.timeScale)+' – '+time(m.fullEnd(p)/m.timeScale),t('boundaryActive')+': '+time(p.startTick/m.timeScale)+' – '+time((p.startTick+p.durationTick)/m.timeScale)]){const line=document.createElement('p');line.textContent=text;card.append(line);}
        const inputs=document.createElement('div');inputs.className='boundary-trim-inputs';
        for(const edge of ['in','out']){const label=document.createElement('label'),caption=document.createElement('span'),input=document.createElement('input');caption.textContent=t(s.kind==='image'?(edge==='in'?'imageStart':'imageEnd'):(edge==='in'?'trimHead':'trimTail'));input.id=host+'-'+edge;input.dataset.label=s.kind==='image'?(edge==='in'?'imageStart':'imageEnd'):(edge==='in'?'trimHead':'trimTail');input.type='number';input.min=0;input.step=String(1/m.fps);input.max=String(s.kind==='image'?86400:(s.outTick-s.inTick)/s.timeScale-1/m.fps);input.value=(s.kind==='image'?(p.startTick+(edge==='out'?p.durationTick:0))/m.timeScale:(edge==='in'?p.sourceInTick-s.inTick:s.outTick-p.sourceOutTick)/s.timeScale).toFixed(4);input.onchange=()=>this.trimSeconds(id,edge,Number(input.value));label.append(caption,input);inputs.append(label);}card.append(inputs);
      }
      $('boundaryOverlap').hidden=b.kind!=='overlap';$('boundaryGap').hidden=b.kind!=='gap';$('boundaryCutNote').hidden=b.kind!=='cut';
      $('boundaryPreferBefore').checked=b.preferredId===b.aId;$('boundaryPreferAfter').checked=b.preferredId===b.bId;
      for(const radio of this.dialog.querySelectorAll('[name="boundaryFill"]'))radio.checked=radio.value===b.fill;
      const enabled=!!b.transition;
      $('boundaryOverlap').disabled=enabled||this.detached||!!(b.innerId&&m.transitions.some(r=>this.pair.includes(r.aId)&&this.pair.includes(r.bId)));$('boundaryGap').disabled=enabled||this.detached;
      $('boundaryTransition').disabled=this.detached||!!b.hidden;$('boundaryTransition').value=b.transition?.type==='wipe_right'?'wipe':b.transition?.type||'none';$('boundaryTransitionFrames').value=b.transition?.frames||this.framePreference;$('boundaryTransitionFrames').disabled=this.detached||!!b.hidden;
      const region=m.transitionRegions().find(r=>r.aId===b.aId&&r.bId===b.bId);$('boundaryTransitionRange').textContent=region?time(region.start)+' – '+time(region.end):'';$('boundaryTransitionNote').hidden=!enabled;
      const p=m.placements.find(p=>p.id===b.preferredId),same=m.fullStart(m.placements.find(p=>p.id===b.aId))===m.fullStart(m.placements.find(p=>p.id===b.bId));
      $('boundaryResult').textContent=b.kind==='overlap'?t('boundaryPreferResult',{name:m.sources.get(p.sourceId).name})+' · '+t('boundaryPairOnly')+(same?' '+t('boundarySameStart'):''):b.kind==='gap'?t(b.fill==='black'?'boundaryBlack':'boundaryHoldResult'):'';
      if(enabled)$('boundaryResult').textContent=t('transitionResult');if(this.detached)$('boundaryResult').textContent=t('boundaryDetached');
      $('boundaryAudioName').textContent=this.music?.url?this.music.name:t('detailNoAudio');$('boundaryApply').disabled=JSON.stringify(m.snapshot())===JSON.stringify(this.original);this.drawOverview();
      if(focused?.startsWith('boundaryBefore-')||focused?.startsWith('boundaryAfter-'))$(focused)?.focus({preventScroll:true});
    }
    drawOverview(){
      this.timeline?.render();
    }
    error(key){$('boundaryError').hidden=!key;$('boundaryError').textContent=key?t(key):'';}
    async close(apply){
      if(!this.open||this.closing)return;this.closing=true;$('boundaryApply').disabled=true;
      this.timeline.cancel();
      await this.preview.suspend();this.preview.setAudio(null);this.dialog.close();
      if(apply)this.callbacks.commit(this.view.snapshot());this.callbacks.closed(apply?this.key:this.originalKey);this.closing=false;
    }
  }
  root.MVBoundaryEditor=BoundaryEditor;
})(globalThis);
