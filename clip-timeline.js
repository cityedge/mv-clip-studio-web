(function(root){
  'use strict';
  const $=id=>document.getElementById(id),{t,time}=MVI18n;
  class ClipTimeline {
    constructor(editor){
      this.editor=editor;this.host=$('clipTimeSurface');this.viewStart=0;this.viewEnd=1;
      new ResizeObserver(()=>{if(editor.open)this.render();}).observe(this.host);
      this.host.addEventListener('pointerdown',e=>this.startDrag(e));
      this.host.addEventListener('wheel',e=>{if(e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();this.pan((e.deltaX||e.deltaY)/this.host.clientWidth);}}, {passive:false});
      $('clipViewIn').onclick=()=>this.zoom(.5);$('clipViewOut').onclick=()=>this.zoom(2);
      $('clipViewLeft').onclick=()=>this.pan(-.5);$('clipViewRight').onclick=()=>this.pan(.5);
      $('clipViewFit').onclick=()=>this.fit('clip');$('clipViewRange').onclick=()=>this.fit('range');
      for(const [id,edge]of [['clipRangeIn','start'],['clipRangeOut','end']])$(id).addEventListener('keydown',e=>{
        if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();e.stopPropagation();
        const delta=(e.key==='ArrowLeft'?-1:1)*(e.shiftKey?5:1)/editor.model.fps;
        editor.changeRangeEdge(edge,(edge==='start'?editor.rangeStart:editor.rangeEnd)+delta);
      });
      $('clipTimeRuler').addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();e.stopPropagation();editor.preview.seek(Math.max(0,editor.preview.time+(e.key==='ArrowLeft'?-1:1)/editor.model.fps));}});
      for(const edge of ['in','out'])$('clipTrim'+(edge==='in'?'In':'Out')).addEventListener('keydown',e=>{
        if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();e.stopPropagation();
        editor.trimNudge(edge,(e.key==='ArrowLeft'?-1:1)*(e.shiftKey?5:1));
      });
    }
    get span(){return this.viewEnd-this.viewStart;}
    at(clientX){return this.viewStart+(clientX-this.host.getBoundingClientRect().left)/this.host.clientWidth*this.span;}
    percent(value){return(value-this.viewStart)/this.span*100;}
    setView(start,span){
      span=Math.max(4/this.editor.model.fps,Math.min(86400,span));this.viewStart=Math.max(0,start);this.viewEnd=this.viewStart+span;this.render();
    }
    fit(kind,cursor){
      const e=this.editor,first=kind==='range'?e.rangeStart:e.origin,last=kind==='range'?e.rangeEnd:e.origin+e.fullLength;
      const pad=kind==='range'?Math.max(1/e.model.fps,(last-first)*.08):.75;
      const start=Math.max(0,Math.min(first,cursor??first)-pad);
      this.setView(start,Math.max(last,cursor??last)+pad-start);
    }
    zoom(factor){const middle=(this.viewStart+this.viewEnd)/2,span=this.span*factor;this.setView(middle-span/2,span);}
    pan(fraction){this.setView(this.viewStart+this.span*fraction,this.span);}
    ensureClip(){const e=this.editor;if(!this.drag&&!e.customRange&&(e.origin>this.viewEnd||e.origin+e.fullLength<this.viewStart))this.fit('clip');}
    interval(el,start,end){el.style.left=this.percent(start)+'%';el.style.width=(end-start)/this.span*100+'%';}
    render(){
      const e=this.editor;if(!e.source)return;
      const width=this.host.clientWidth;if(!width||!(this.span>0))return;
      const key=[width,this.viewStart,this.viewEnd,e.music?.id,e.view.musicStart,MVI18n.language].join(':');
      if(key!==this.drawKey){this.drawKey=key;this.drawBackground(width);}
      this.interval($('clipRangeBand'),e.rangeStart,e.rangeEnd);
      for(const [id,value]of [['clipRangeIn',e.rangeStart],['clipRangeOut',e.rangeEnd]]){
        const el=$(id);el.style.left=this.percent(value)+'%';el.setAttribute('aria-valuemin','0');el.setAttribute('aria-valuemax',String(Math.max(this.viewEnd,e.rangeEnd)));
        el.setAttribute('aria-valuenow',String(value));el.setAttribute('aria-valuetext',time(value));el.hidden=value<this.viewStart||value>this.viewEnd;
      }
      const block=$('clipTimeBlock');this.interval(block,e.origin,e.origin+e.fullLength);block.classList.toggle('invalid',!!e.error);
      const rows=e.model.lanes(e.items,e.id);block.style.top=(5+(rows.get(e.id)||0)*52)+'px';this.drawContext(rows);
      block.setAttribute('aria-valuenow',String(e.origin));block.setAttribute('aria-valuetext',time(e.origin));block.setAttribute('aria-valuemax',String(Math.max(this.viewEnd,e.origin)));
      $('clipTimeName').textContent=e.source.name;$('clipTimePosition').textContent=time(e.origin)+' → '+time(e.origin+e.fullLength);
      const textLeft=Math.max(0,(this.viewStart-e.origin)/this.span*width)+7;
      $('clipTimeName').style.left=textLeft+'px';$('clipTimePosition').style.left=textLeft+'px';
      block.style.backgroundImage=e.source.thumbnail?`url("${e.source.thumbnail}")`:'';
      const p=e.items.find(p=>p.id===e.id),s=e.source;
      this.drawEffects(p);
      for(const edge of ['in','out']){
        const handle=$('clipTrim'+(edge==='in'?'In':'Out')),at=(p.startTick+(edge==='out'?p.durationTick:0))/e.model.timeScale;
        handle.style.left=this.percent(at)+'%';handle.style.top=block.style.top;
        handle.hidden=(at<this.viewStart||at>this.viewEnd)&&this.drag?.kind!=='trim-'+edge;
        handle.title=t(edge==='in'?'clipTrimInHelp':'clipTrimOutHelp')+' · '+time(at);handle.setAttribute('aria-label',handle.title);
      }
      $('clipTimeTrimIn').style.width=(s.kind==='image'?0:(p.sourceInTick-s.inTick)/(s.outTick-s.inTick)*100)+'%';$('clipTimeTrimOut').style.width=(s.kind==='image'?0:(s.outTick-p.sourceOutTick)/(s.outTick-s.inTick)*100)+'%';
      const original=$('clipTimeOriginal');this.interval(original,e.originalOrigin,e.originalOrigin+e.fullLength);original.style.top=block.style.top;original.hidden=Math.abs(e.origin-e.originalOrigin)<1/e.model.timeScale;
      $('clipViewLeft').disabled=this.viewStart===0;this.updateTime(e.preview.time);
    }
    drawEffects(p){
      const host=$('clipTimeEffects');host.replaceChildren();
      if(!p.effects)return;
      const {model,origin,fullLength}=this.editor;
      const {span}=MVModel.effectWindow(model,p);
      const start=p.startTick/model.timeScale-origin,length=p.durationTick/model.timeScale;
      const band=(key,a,b)=>{
        const el=document.createElement('span');el.className='fx-band fx-'+key;
        el.style.left=(start+a*length)/fullLength*100+'%';el.style.width=(b-a)*length/fullLength*100+'%';
        host.append(el);
      };
      for(const [key,e]of Object.entries(p.effects)){
        if(key==='camera'||e.mode==='full'||!span)band(key,0,1);
        else{
          const {head,tail}=MVModel.effectLengths(e,span);
          if(head)band(key,0,head/span);
          if(tail)band(key,1-tail/span,1);
        }
      }
    }
    drawContext(rows){
      const e=this.editor,m=e.model,segments=m.segments(e.items),host=$('clipTimeContext'),covered=$('clipTimeCovered');host.replaceChildren();covered.replaceChildren();
      for(const p of e.items){
        const regions=m.clipRanges(p,e.items,segments),start=regions.start/m.timeScale,end=regions.end/m.timeScale;
        if(end<=this.viewStart||start>=this.viewEnd)continue;
        const active=p.id===e.id,block=active?covered:document.createElement('div');
        const fill=(a,b,cls)=>{const node=document.createElement('span');node.className=cls;node.style.left=(a-regions.start)/(regions.end-regions.start)*100+'%';node.style.width=(b-a)/(regions.end-regions.start)*100+'%';block.append(node);};
        if(!active){
          block.className='clip-context-block';block.dataset.id=p.id;this.interval(block,start,end);block.style.top=(5+(rows.get(p.id)||0)*52)+'px';
          const s=m.sources.get(p.sourceId);if(s.thumbnail)block.style.backgroundImage=`url("${s.thumbnail}")`;
          for(const [a,b]of regions.cut)fill(a,b,'clip-cut');
          const label=document.createElement('span');label.className='clip-context-name';label.textContent=s.name;label.style.left=(Math.max(0,this.viewStart-start)/this.span*this.host.clientWidth+5)+'px';block.append(label);host.append(block);
        }
        for(const [a,b]of regions.covered)fill(a,b,'clip-hidden');
      }
    }
    drawBackground(width){
      const e=this.editor,step=[.01,.02,.05,.1,.2,.5,1,2,5,10,15,30,60,120,300,600,1800,3600].find(s=>s/this.span*width>=65)||3600;
      const ruler=$('clipTimeRuler');ruler.replaceChildren();
      const first=Math.ceil(this.viewStart/step)*step;
      for(let i=0;i<200;i++){const tick=first+i*step;if(tick>this.viewEnd+1e-7)break;const label=document.createElement('span');label.style.left=this.percent(tick)+'%';label.textContent=time(tick);ruler.append(label);}
      this.host.style.setProperty('--detail-grid',step/this.span*width+'px');this.host.style.setProperty('--detail-grid-offset',-(this.viewStart%step)/this.span*width+'px');
      const canvas=$('clipTimeWave'),ratio=Math.min(devicePixelRatio||1,2),height=56;canvas.width=Math.round(width*ratio);canvas.height=height*ratio;
      const ctx=canvas.getContext('2d');ctx.scale(ratio,ratio);ctx.strokeStyle='#667185';ctx.beginPath();ctx.moveTo(0,height/2);ctx.lineTo(width,height/2);ctx.stroke();
      const music=e.music,peaks=music?.url?music.peaks:null;ctx.fillStyle='#a8c4ef';
      if(peaks){
        for(let x=0;x<width;x++){
          const start=this.viewStart+x/width*this.span-e.view.musicStart,end=this.viewStart+(x+1)/width*this.span-e.view.musicStart;if(start>=music.duration||end<=0)continue;
          const a=Math.max(0,Math.floor(start/music.duration*peaks.length)),b=Math.min(peaks.length,Math.max(a+1,Math.ceil(end/music.duration*peaks.length)));
          let peak=0;for(let i=a;i<b;i++)peak=Math.max(peak,peaks[i]);const h=Math.min(height-6,peak*(height-6));if(h>.05)ctx.fillRect(x,(height-h)/2,1,Math.max(1,h));
        }
      }
      const message=$('clipTimeWaveMessage');message.hidden=!!peaks&&this.viewStart<music.duration+e.view.musicStart&&this.viewEnd>e.view.musicStart;message.textContent=t(peaks?'silence':'detailNoAudio');
      const tail=$('clipWaveSilence');tail.hidden=!peaks||this.viewEnd<=music.duration+e.view.musicStart;if(!tail.hidden)this.interval(tail,Math.max(this.viewStart,music.duration+e.view.musicStart),this.viewEnd);
    }
    updateTime(value){const line=$('clipTimePlayhead');line.style.left=this.percent(value)+'%';line.hidden=value<this.viewStart||value>this.viewEnd;}
    startDrag(event){
      const e=this.editor;if(this.drag||e.closing||event.button!==0)return;
      const target=event.target,edge=target.closest('[data-range-edge]')?.dataset.rangeEdge,trim=target.closest('[data-clip-trim]')?.dataset.clipTrim;
      const kind=trim?'trim-'+trim:edge|| (target.closest('#clipTimeBlock')?'clip':target.closest('#clipTimeRuler')?'seek':target.closest('#clipTimeWaveLane, #clipRangeLane')?'range':null);
      if(!kind)return;event.preventDefault();target.closest('button,[tabindex]')?.focus({preventScroll:true});
      const initial=this.at(event.clientX),original={items:e.items.map(p=>({...p})),start:e.rangeStart,end:e.rangeEnd,custom:e.customRange,loop:$('clipEditLoop').checked,time:e.preview.time,playing:e.preview.playing};
      const originTick=e.model.fullStart(e.items.find(p=>p.id===e.id));let moved=false,last=event;
      this.drag={kind,original};this.host.setPointerCapture(event.pointerId);
      if(kind!=='clip')e.preview.pause();
      const update=()=>{
        if(!moved&&kind!=='seek')return;
        const rect=this.host.getBoundingClientRect();
        if(last.clientX<rect.left+14)this.setView(this.viewStart-this.span*.015,this.span);
        else if(last.clientX>rect.right-14)this.setView(this.viewStart+this.span*.015,this.span);
        const at=Math.max(0,this.at(last.clientX)),frame=Math.round(at*e.model.fps)/e.model.fps;
        if(kind==='clip'){
          const delta=Math.round((this.at(last.clientX)-initial)*e.model.fps)/e.model.fps;
          const tick=Math.max(e.minimumOrigin*e.model.timeScale,originTick+Math.round(delta*e.model.timeScale));if(tick!==e.model.fullStart(e.items.find(p=>p.id===e.id)))e.update(e.candidate('move',tick,original.items));
        }else if(kind.startsWith('trim-'))e.trimAt(trim,frame,original.items);
        else if(kind==='seek')e.preview.seek(frame);
        else if(kind==='range'){const first=Math.max(0,Math.round(initial*e.model.fps)/e.model.fps);e.setRange(Math.min(first,frame),Math.max(first,frame));}
        else e.changeRangeEdge(kind,frame);
      };
      const move=ev=>{last=ev;if(Math.abs(ev.clientX-event.clientX)>3)moved=true;update();};
      const timer=setInterval(()=>{if(moved)update();},50);
      const finish=ev=>{
        clearInterval(timer);this.host.removeEventListener('pointermove',move);this.host.removeEventListener('pointerup',finish);this.host.removeEventListener('pointercancel',finish);
        if(ev.type!=='pointercancel'){last=ev;update();}
        this.drag=null;this.cancelDrag=null;if(this.host.hasPointerCapture(event.pointerId))this.host.releasePointerCapture(event.pointerId);
        if(ev.type==='pointercancel'){
          e.customRange=original.custom;e.rangeStart=original.start;e.rangeEnd=original.end;$('clipEditLoop').checked=original.loop;e.update(original.items);
          if(kind!=='clip')e.preview.seek(original.time);
        }else if(!moved&&kind==='range')e.preview.seek(Math.max(0,this.at(ev.clientX)));
        else if(moved&&['range','start','end'].includes(kind))e.rememberRange();
        if(kind!=='clip'&&original.playing)e.preview.play();this.render();
      };
      this.cancelDrag=()=>finish({type:'pointercancel'});
      this.host.addEventListener('pointermove',move);this.host.addEventListener('pointerup',finish);this.host.addEventListener('pointercancel',finish);
      if(kind==='seek')update();
    }
  }
  root.MVClipTimeline=ClipTimeline;
})(globalThis);
