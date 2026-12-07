(function(root){
  'use strict';
  const $=id=>document.getElementById(id),{t,time}=MVI18n;
  class AudioEditor{
    constructor(model,callbacks){
      this.model=model;this.callbacks=callbacks;this.dialog=$('audioDialog');this.view=new MVModel.TimelineModel();
      Object.defineProperty(this.view,'duration',{get:()=>Math.max(this.view.durationTicks/this.view.timeScale,this.view.musicStart+(this.music?.duration||0),this.viewEnd||0)});
      this.preview=new MVPreview(this.view,$('audioEditCanvas'),$('audioEditPlayer'),(at,playing)=>{$('audioEditTime').textContent=time(at);$('audioEditSeek').value=at;MVUI.play($('audioEditPlay'),playing);this.draw();},key=>this.error(key));
      $('audioEditPlay').onclick=()=>this.preview.playing?this.preview.pause():this.preview.play();
      $('audioEditRestart').onclick=()=>this.preview.seek(this.viewStart);
      MVUI.frameSteps('audioEditPlay',this.preview,()=>!this.closing);
      $('audioEditSeek').oninput=e=>this.preview.seek(Number(e.target.value));
      $('audioEditRate').onchange=e=>this.preview.setRate(Number(e.target.value));
      $('audioEditLoop').onchange=()=>this.syncRange();
      for(const id of ['audioGlobalStart','audioSync'])$(id).onchange=()=>this.change(Number($('audioGlobalStart').value),Number($('audioSync').value));
      for(const [id,field,delta]of [['audioGlobalEarlier','globalStart',-1],['audioGlobalLater','globalStart',1],['audioSyncEarlier','audioSync',-1],['audioSyncLater','audioSync',1]])$(id).onclick=()=>this.change(field==='globalStart'?Math.max(0,this.view.globalStart+delta/this.view.fps):this.view.globalStart,field==='audioSync'?this.view.audioSync+delta/this.view.fps:this.view.audioSync);
      $('audioGlobalZero').onclick=()=>this.change(0,this.view.audioSync);$('audioSyncZero').onclick=()=>this.change(this.view.globalStart,0);
      $('audioViewFit').onclick=()=>this.fit();$('audioViewIn').onclick=()=>this.zoom(.5);$('audioViewOut').onclick=()=>this.zoom(2);
      $('audioViewLeft').onclick=()=>this.pan(-.5);$('audioViewRight').onclick=()=>this.pan(.5);
      $('audioEditCancel').onclick=()=>void this.close(false);$('audioEditApply').onclick=()=>void this.close(true);
      $('audioEditOverview').onpointerdown=e=>this.pointer(e);
      new ResizeObserver(()=>this.draw()).observe($('audioEditOverview'));
      this.dialog.addEventListener('cancel',e=>{e.preventDefault();if(this.drag)this.cancelDrag();else void this.close(false);});
      this.dialog.addEventListener('keydown',e=>{e.stopPropagation();if((e.ctrlKey||e.metaKey)&&['s','z','y'].includes(e.key.toLowerCase()))e.preventDefault();if(e.code==='Space'&&!/INPUT|BUTTON|SELECT/.test(e.target.tagName)){e.preventDefault();$('audioEditPlay').click();}});
    }
    get open(){return this.dialog.open;}
    show(music,at){
      this.music=music;this.view.sources=this.model.sources;this.original=this.model.snapshot();this.view.restore(this.original);this.closing=false;this.error(null);
      $('audioEditName').textContent=music.name;$('audioDragMode').value='all';$('audioEditLoop').checked=true;
      this.preview.setAudio(music);this.preview.setRate(Number($('audioEditRate').value));this.fit();this.render();this.dialog.showModal();this.dialog.scrollTop=0;this.preview.seek(at);$('audioEditPlay').focus({preventScroll:true});
    }
    change(start,sync){
      if(this.closing)return;const before=this.view.snapshot();this.preview.pause();
      try{this.view.restore(this.original);this.view.setAudioTiming(start,sync);this.error(null);}
      catch(e){this.view.restore(before);this.error(e.message);}
      this.render();this.preview.refresh();
    }
    render(){
      const m=this.view;
      $('audioGlobalStart').value=m.globalStart.toFixed(4);$('audioSync').value=m.audioSync.toFixed(4);$('audioGlobalStart').step=$('audioSync').step=String(1/m.fps);
      const removed=this.original.placements.filter(p=>!m.placements.some(q=>q.id===p.id)).length,cut=m.placements.filter(p=>{const old=this.original.placements.find(q=>q.id===p.id);return old&&p.durationTick<old.durationTick;}).length;
      $('audioEditEffect').textContent=t('audioShiftEffect',{cut,removed,transitions:this.original.transitions.length-m.transitions.length});
      $('audioActualStart').textContent=t('audioActualStart',{seconds:m.musicStart.toFixed(4)});
      $('audioEditApply').disabled=JSON.stringify(m.snapshot())===JSON.stringify(this.original);this.draw();
    }
    error(key){$('audioEditError').hidden=!key;$('audioEditError').textContent=key?t(key):'';}
    syncRange(){this.preview.range={start:this.viewStart,end:this.viewEnd,loop:$('audioEditLoop').checked};$('audioEditSeek').min=this.viewStart;$('audioEditSeek').max=this.viewEnd;$('audioEditSeek').step=1/this.view.fps;this.draw();}
    window(start,span){this.preview.pause();this.viewStart=Math.max(0,start);this.viewEnd=this.viewStart+Math.max(4/this.view.fps,Math.min(86400,span));this.syncRange();if(this.preview.time<this.viewStart||this.preview.time>this.viewEnd)this.preview.seek(this.viewStart);}
    fit(){this.window(0,Math.max(3,this.view.fullDuration,this.view.musicStart+this.music.duration)+.5);}
    zoom(factor){const span=(this.viewEnd-this.viewStart)*factor;this.window((this.viewStart+this.viewEnd-span)/2,span);}
    pan(fraction){const span=this.viewEnd-this.viewStart;this.window(this.viewStart+span*fraction,span);}
    seconds(e){const r=$('audioEditOverview').getBoundingClientRect();return this.viewStart+(e.clientX-r.left)/r.width*(this.viewEnd-this.viewStart);}
    pointer(e){
      if(e.button!==0||this.closing)return;e.preventDefault();const canvas=$('audioEditOverview'),rect=canvas.getBoundingClientRect(),at=this.seconds(e),y=(e.clientY-rect.top)/rect.height*canvas.height;
      if(y<98||at<this.view.musicStart||at>this.view.musicStart+this.music.duration){this.preview.seek(at);return;}
      this.preview.pause();const before=this.view.snapshot(),all=$('audioDragMode').value==='all',initial=at;this.drag={before};canvas.setPointerCapture(e.pointerId);
      const move=event=>{const delta=this.seconds(event)-initial;this.change(all?Math.max(0,before.globalStart+delta):before.globalStart,all?before.audioSync:before.audioSync+delta);};
      const cleanup=()=>{canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',stop);canvas.removeEventListener('pointercancel',stop);};
      const stop=event=>{if(event.type==='pointercancel')this.cancelDrag();else{move(event);this.drag=null;}cleanup();};
      this.cancelDrag=()=>{if(!this.drag)return;this.view.restore(before);this.drag=null;cleanup();this.render();this.preview.refresh();};
      canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',stop);canvas.addEventListener('pointercancel',stop);
    }
    draw(){
      if(!this.music||!Number.isFinite(this.viewEnd))return;
      const canvas=$('audioEditOverview'),width=Math.round(canvas.getBoundingClientRect().width);if(width>0)canvas.width=width;
      const ctx=canvas.getContext('2d'),w=canvas.width,m=this.view,start=this.viewStart,end=this.viewEnd,x=t=>(t-start)/(end-start)*w;
      ctx.fillStyle='#13181e';ctx.fillRect(0,0,w,canvas.height);ctx.font='12px sans-serif';
      const raw=(end-start)/Math.max(2,w/110),step=[.02,.05,.1,.2,.5,1,2,5,10,20,30,60,120,300,600,1800,3600,10800].find(n=>n>=raw)||21600;
      for(let at=Math.ceil(start/step)*step;at<=end;at+=step){ctx.fillStyle='#343d47';ctx.fillRect(x(at),20,1,145);ctx.fillStyle='#bfcbdb';ctx.fillText(time(at),x(at)+3,15);}
      const rows=m.lanes(),segments=m.segments();
      for(const p of m.placements){const r=m.clipRanges(p,m.placements,segments),y=28+rows.get(p.id)*32,draw=(a,b,color)=>{ctx.fillStyle=color;ctx.fillRect(x(a/m.timeScale),y,x(b/m.timeScale)-x(a/m.timeScale),26);};draw(r.start,r.end,'#45866e');for(const [a,b]of r.cut)draw(a,b,'#655b4c');for(const [a,b]of r.covered)draw(a,b,'#293c36');ctx.save();ctx.beginPath();ctx.rect(x(r.start/m.timeScale),y,x(r.end/m.timeScale)-x(r.start/m.timeScale),26);ctx.clip();ctx.fillStyle='#fff';ctx.fillText(m.sources.get(p.sourceId).name,Math.max(2,x(r.start/m.timeScale)+4),y+17);ctx.restore();}
      ctx.fillStyle='#263d5b';ctx.fillRect(x(m.musicStart),99,x(m.musicStart+this.music.duration)-x(m.musicStart),58);
      const peaks=this.music.peaks||[];ctx.fillStyle='#a8c4ef';for(let i=0;i<w;i+=2){const at=start+i/w*(end-start)-m.musicStart;if(at<0||at>=this.music.duration)continue;const from=Math.floor(at/this.music.duration*peaks.length),to=Math.min(peaks.length,Math.ceil((at+2/w*(end-start))/this.music.duration*peaks.length));let value=0;for(let j=from;j<to;j++)value=Math.max(value,peaks[j]);ctx.fillRect(i,127-value*23,1,Math.max(1,value*46));}
      ctx.fillStyle='#cbe0ff';ctx.fillText(t('audio'),Math.max(4,x(m.musicStart)+4),112);
      ctx.fillStyle='#ff9292';ctx.fillRect(x(this.preview.time),20,2,139);
      $('audioViewRange').textContent=time(start)+' – '+time(end);$('audioViewLeft').disabled=start===0;
    }
    async close(apply){if(!this.open||this.closing)return;this.cancelDrag?.();this.closing=true;await this.preview.suspend();this.preview.setAudio(null);this.dialog.close();if(apply)this.callbacks.commit(this.view.snapshot());this.callbacks.closed();this.closing=false;}
  }
  root.MVAudioEditor=AudioEditor;
})(globalThis);
