(function(root){
  'use strict';
  const $=id=>document.getElementById(id),{t,time}=MVI18n;
  class Timeline {
    constructor(model,callbacks){
      Object.assign(this,{model,callbacks,selected:null,zoom:32,fitMode:true,busy:false,time:0,swapMode:false});
      this.scroll=$('timelineScroll');this.content=$('timelineContent');
      this.scrollbar=$('timelineScrollbar');
      this.scrollPosition=this.scroll.scrollLeft;
      this.scroll.addEventListener('scroll',()=>this.syncScrollFrom(this.scroll));
      this.scrollbar.addEventListener('scroll',()=>this.syncScrollFrom(this.scrollbar));
      this.scrollbar.addEventListener('keydown',e=>{
        if(e.altKey||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
        e.preventDefault();e.stopPropagation();
        // Native key scrolling animates past the key-up and can fight the next
        // zoom/seek. Keep timeline navigation immediate, like clip nudging.
        this.setScrollLeft(e.key==='Home'?0:e.key==='End'?this.scroll.scrollWidth:this.scroll.scrollLeft+(e.key==='ArrowLeft'?-40:40));
      });
      new ResizeObserver(()=>this.render()).observe(this.scroll);
      new ResizeObserver(()=>this.syncScrollbar()).observe(this.content);
      $('ruler').addEventListener('pointerdown',e=>this.startSeek(e));
      $('ruler').addEventListener('keydown',e=>{
        if(this.busy||this.drag||e.altKey||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
        e.preventDefault();
        callbacks.seek(e.key==='Home'?0:e.key==='End'?model.duration:this.time+(e.key==='ArrowLeft'?-1:1)*(e.shiftKey?1:1/model.fps),{selectVisible:true,follow:true});
      });
      $('clips').addEventListener('pointerdown',e=>this.startDrag(e));
      $('clips').addEventListener('dblclick',e=>{const el=e.target.closest('.clip');if(el&&!this.busy&&!e.target.closest('.trim-handle')){e.preventDefault();this.select(el.dataset.id);callbacks.detail(el.dataset.id);}});
      $('clips').addEventListener('keydown',e=>{const el=e.target.closest('.clip');if(el&&e.key==='Enter'){e.preventDefault();this.select(el.dataset.id);const p=model.placements.find(p=>p.id===el.dataset.id);callbacks.seek(p.startTick/model.timeScale);}});
      $('clips').addEventListener('focusin',e=>{const el=e.target.closest('.clip');if(el)this.select(el.dataset.id);});
      let cleared=null;
      $('boundaryLane').addEventListener('pointerdown',e=>{
        this.rolled=false;
        const button=e.target.closest('.boundary-block.rollable');
        if(button&&!this.busy&&!this.drag&&e.button===0&&e.isPrimary&&!e.ctrlKey&&!e.metaKey)this.startRoll(e,button);
      });
      $('boundaryLane').addEventListener('click',e=>{
        const previous=cleared;cleared=null;
        if(this.busy||this.drag||this.rolled&&e.detail)return;
        const button=e.target.closest('.boundary-block');
        const toggle=e.ctrlKey||e.metaKey;
        // A wide transition collapses to a tick on removal. Keep a second
        // Ctrl-click at the same spot working even if it now hits empty space.
        if(!button){
          if(toggle&&previous?.tick?.isConnected&&e.timeStamp-previous.at<800&&
             Math.abs(e.clientX-previous.x)<5&&Math.abs(e.clientY-previous.y)<5&&
             this.scroll.scrollLeft===previous.scroll)callbacks.boundary(previous.tick.dataset.key,true);
          return;
        }
        const key=button.dataset.key;
        callbacks.boundary(key,toggle);
        if(toggle&&button.classList.contains('transition')){
          const tick=[...e.currentTarget.children].find(b=>b.dataset.key===key&&!b.classList.contains('transition'));
          if(tick)cleared={tick,at:e.timeStamp,x:e.clientX,y:e.clientY,scroll:this.scroll.scrollLeft};
        }
      });
      $('zoom').oninput=e=>this.setZoom(4*Math.pow(100,Number(e.target.value)/100));
      $('zoomIn').onclick=()=>this.setZoom(this.zoom*1.4);$('zoomOut').onclick=()=>this.setZoom(this.zoom/1.4);
      $('fit').onclick=()=>{this.fitMode=true;this.render();this.setScrollLeft(0);};
      $('swapMode').onclick=()=>{this.swapMode=!this.swapMode;$('swapMode').setAttribute('aria-pressed',String(this.swapMode));};
    }
    setZoom(value){
      this.fitMode=false;this.zoom=Math.max(.1,Math.min(400,value));this.render();
      const origin=this.content.getBoundingClientRect().left-this.scroll.getBoundingClientRect().left-this.scroll.clientLeft+this.scroll.scrollLeft;
      this.setScrollLeft(Math.max(0,origin+this.time*this.zoom-this.scroll.clientWidth/2));
    }
    syncScrollFrom(source){
      const at=source.scrollLeft;if(at===this.scrollPosition)return;
      this.scrollPosition=at;(source===this.scroll?this.scrollbar:this.scroll).scrollTo({left:at,behavior:'instant'});
    }
    setScrollLeft(at){
      this.scroll.scrollTo({left:at,behavior:'instant'});this.scrollPosition=this.scroll.scrollLeft;
      this.scrollbar.scrollTo({left:this.scrollPosition,behavior:'instant'});
    }
    syncScrollbar(){
      // Resize/render can run before a user's native scroll event is delivered.
      // Preserve that pending movement instead of resetting the top scrollbar.
      const at=this.scroll.scrollLeft===this.scrollPosition&&this.scrollbar.scrollLeft!==this.scrollPosition?this.scrollbar.scrollLeft:this.scroll.scrollLeft;
      this.scrollbar.firstElementChild.style.width=this.scroll.scrollWidth+'px';this.setScrollLeft(at);
    }
    get extent(){return Math.max(this.model.fullDuration,(this.music?.duration||0)+this.model.musicStart)||20;}
    position(e){return Math.max(0,(e.clientX-this.content.getBoundingClientRect().left)/this.zoom);}
    snapPosition(seconds,duration=0,exclude=null,disabled=false,fps=this.model.fps){
      let value=Math.max(0,Math.round(seconds*fps)/fps);
      if(disabled)return value;
      const model=this.model,bounds=[0,...model.placements.filter(p=>p.id!==exclude).flatMap(p=>[model.fullStart(p),model.fullEnd(p),p.startTick,p.startTick+p.durationTick]).map(t=>t/model.timeScale)];
      let distance=12/this.zoom;
      for(const bound of bounds)for(const edge of [0,duration]){const candidate=bound-edge,d=Math.abs(candidate-value);if(candidate>=0&&d<distance){value=candidate;distance=d;}}
      return value;
    }
    showAssetDrop(source,e){
      const model=this.model,duration=source?(source.outTick-source.inTick)/source.timeScale:0,fps=model.placements.length?model.fps:source?.fps||24;
      // The pointer denotes the full clip's LEFT edge. Match place()'s frame grid.
      const at=Math.max(0,Math.round(this.snapPosition(this.position(e),duration,null,e.altKey,fps)*fps)/fps);
      let error=null,row=0;
      if(source){const draft=new MVModel.TimelineModel();draft.sources=model.sources;draft.restore(model.snapshot());try{const id=draft.place(source.id,at);row=draft.lanes(draft.placements,id).get(id);}catch(e){error=e;row=1;}}
      const marker=$('insertMarker'),ghost=$('dropPreview');marker.hidden=false;marker.style.left=at*this.zoom+'px';marker.classList.toggle('invalid',!!error);
      $('dropTime').textContent=t(error?'dropInvalid':source?'dropAt':'dropAtApprox',{time:time(at)});$('dropTime').title=error?t(error.message):t('dropLeftEdge');$('dropTime').style.transform=at*this.zoom>this.scroll.scrollLeft+this.scroll.clientWidth-190?'translateX(-100%)':'';
      ghost.hidden=!source;ghost.classList.toggle('invalid',!!error);ghost.style.left=at*this.zoom+'px';ghost.style.width=duration*this.zoom+'px';ghost.style.top=(7+row*58)+'px';
      $('dropName').textContent=source?.name||'';ghost.style.backgroundImage=source?.thumbnail?`url("${source.thumbnail}")`:'';
      $('videoLane').classList.add('showing-drop');this.dropCandidate={at,error};return this.dropCandidate;
    }
    clearAssetDrop(){this.dropCandidate=null;$('insertMarker').hidden=true;$('dropPreview').hidden=true;$('videoLane').classList.remove('showing-drop');}
    select(id){this.selected=id;this.renderSelection();this.callbacks.selection(id);}
    renderSelection(){
      $('clips').querySelectorAll('.clip').forEach(el=>{const yes=el.dataset.id===this.selected;el.classList.toggle('selected',yes);});
      const p=this.model.placements.find(p=>p.id===this.selected);
      if(!this.drag)$('selection').textContent=p?t('selected',{name:this.model.sources.get(p.sourceId).name,start:time(p.startTick/this.model.timeScale),end:time((p.startTick+p.durationTick)/this.model.timeScale),duration:time(p.durationTick/this.model.timeScale)}):t('timelineHelp');
    }
    render(){
      if(this.drag)return;
      const width=Math.max(100,this.scroll.clientWidth-48);
      if(this.fitMode)this.zoom=Math.max(.1,width/this.extent);
      this.content.style.width=Math.max(width,this.extent*this.zoom+24)+'px';
      $('zoom').value=Math.max(0,Math.min(100,Math.log(this.zoom/4)/Math.log(100)*100));
      const step=[.1,.2,.5,1,2,5,10,15,30,60,120,300,600,1800,3600].find(s=>s*this.zoom>=85)||3600;
      this.content.style.setProperty('--grid-step',(step*this.zoom)+'px');$('ruler').replaceChildren();
      const end=Math.max(this.extent,width/this.zoom);
      for(let n=0;n<=Math.ceil(end/step)*5;n++){
        const value=n*step/5,x=value*this.zoom;if(x>Math.max(width,this.extent*this.zoom)+24)break;
        const tick=document.createElement('div');tick.className='tick '+(n%5?'minor':'major');tick.style.left=x+'px';
        if(n%5===0){const label=document.createElement('span');label.textContent=step<1?value.toFixed(1):Math.floor(value/60)+':'+String(Math.floor(value%60)).padStart(2,'0');if(x>Math.max(width,this.extent*this.zoom)-40){label.style.left='auto';label.style.right='6px';}tick.append(label);} $('ruler').append(tick);
      }
      this.renderClips(this.model.placements);
      $('videoDrop').hidden=!!this.model.placements.length;$('audioDrop').hidden=!!this.music;$('audioClip').hidden=!this.music;$('removeAudio').hidden=!this.music;
      $('silence').hidden=!(this.music&&this.music.duration+this.model.musicStart<this.model.duration);
      if(this.music){
        $('audioClip').style.left=this.model.musicStart*this.zoom+'px';$('audioClip').style.width=(this.music.duration*this.zoom)+'px';$('audioName').textContent=this.music.name;
        const canvas=$('waveform');canvas.width=Math.min(2400,Math.max(1,Math.round(this.music.duration*this.zoom)));canvas.height=Math.max(1,$('audioClip').clientHeight);
        const ctx=canvas.getContext('2d');ctx.fillStyle='#a8c4ef';const peaks=this.music.peaks||[];
        for(let x=0;x<canvas.width;x+=2){const a=Math.floor(x/canvas.width*peaks.length),b=Math.min(peaks.length,Math.ceil((x+2)/canvas.width*peaks.length));let peak=0;for(let i=a;i<b;i++)peak=Math.max(peak,peaks[i]);const h=Math.max(1,Math.min(1,peak)*Math.max(1,canvas.height-8));ctx.fillRect(x,(canvas.height-h)/2,1,h);}
        $('silence').style.left=((this.music.duration+this.model.musicStart)*this.zoom)+'px';$('silence').style.width=(Math.max(0,this.model.duration-this.music.duration-this.model.musicStart)*this.zoom)+'px';
      }
      const range=this.model.exportWindow;$('outputStart').hidden=!this.model.duration||range.start===0;$('outputStart').style.left=(range.start*this.zoom)+'px';$('outputEnd').hidden=!this.model.duration;$('outputEnd').style.left=(range.end*this.zoom)+'px';this.renderSelection();this.updateTime(this.time);this.syncScrollbar();
    }
    renderClips(items,invalid=false){
      const model=this.model,rows=model.lanes(items,this.drag?.id||this.lastMoved),segments=model.segments(items),active=document.activeElement?.dataset?.id;
      $('clips').replaceChildren();
      for(const p of items){
        const s=model.sources.get(p.sourceId),origin=Math.max(0,model.fullStart(p)),length=model.fullEnd(p)-origin,el=document.createElement('div');
        el.className='clip';el.dataset.id=p.id;el.tabIndex=0;el.setAttribute('role','group');el.setAttribute('aria-label',s.name+', '+time(p.durationTick/model.timeScale));
        el.style.left=origin/model.timeScale*this.zoom+'px';el.style.width=length/model.timeScale*this.zoom+'px';el.style.top=(7+rows.get(p.id)*58)+'px';
        el.classList.toggle('unavailable',!!(s.missing||s.error));el.classList.toggle('invalid',invalid&&p.id===this.drag?.id);el.classList.toggle('swap-target',p.id===this.drag?.targetId);
        const image=document.createElement('span');image.className='clip-image';if(s.thumbnail)image.style.backgroundImage=`url("${s.thumbnail}")`;el.append(image);
        const range=(a,b,cls)=>{if(b<=a)return;const node=document.createElement('span');node.className=cls;node.style.left=(a-origin)/length*100+'%';node.style.width=(b-a)/length*100+'%';el.append(node);};
        const regions=model.clipRanges(p,items,segments);
        for(const [a,b]of regions.cut)range(a,b,'clip-cut');for(const [a,b]of regions.covered)range(a,b,'clip-hidden');
        const name=document.createElement('span');name.className='clip-name';name.textContent=s.name;
        const duration=document.createElement('span');duration.className='clip-duration';duration.textContent=time(length/model.timeScale);el.append(name,duration);
        if(p.effects){
          const badge=document.createElement('span');badge.className='clip-fx';badge.textContent='FX';el.append(badge);
          el.setAttribute('aria-label',el.getAttribute('aria-label')+', '+t('effectsTitle'));
        }
        for(const [kind,tick] of [['in',p.startTick],['out',p.startTick+p.durationTick]]){
          const handle=document.createElement('button');handle.className='trim-handle '+kind;handle.dataset.handle=kind;handle.setAttribute('aria-label',t(kind==='in'?'trimHead':'trimTail'));handle.style.left=(tick-origin)/length*100+'%';el.append(handle);
        }
        el.title=s.name+' · '+t('clipPosition')+' '+time(origin/model.timeScale)+(p.effects?' · FX  '+Object.keys(p.effects).map(k=>t(k==='camera'?'fxCamera':'color_'+k)).join(' / '):'');$('clips').append(el);
      }
      if(this.drag){
        const original=model.placements.find(p=>p.id===this.drag.id),ghost=document.createElement('div');ghost.className='clip-origin';ghost.style.left=model.fullStart(original)/model.timeScale*this.zoom+'px';ghost.style.width=(model.fullEnd(original)-model.fullStart(original))/model.timeScale*this.zoom+'px';ghost.style.top=(7+(this.drag.originalRow||0)*58)+'px';$('clips').prepend(ghost);
      }else if(active)$('clips').querySelector(`[data-id="${active}"]`)?.focus({preventScroll:true});
      this.renderBoundaries(items);$('usedSegments').replaceChildren();
      for(const segment of segments){const node=document.createElement('span');node.style.left=segment.startTick/model.timeScale*this.zoom+'px';node.style.width=(segment.endTick-segment.startTick)/model.timeScale*this.zoom+'px';const held=!segment.id&&(model.at((segment.startTick+segment.endTick)/2/model.timeScale,items)||model.transitionRegions(items).some(r=>r.from<=segment.startTick/model.timeScale&&r.to>=segment.endTick/model.timeScale));node.className=segment.id?'used':held?'held':'gap';node.title=segment.id?model.sources.get(items.find(p=>p.id===segment.id).sourceId).name:t(held?'boundaryHeld':'blackGap');$('usedSegments').append(node);}
      const end=segments.at(-1)?.endTick/model.timeScale;if(end>0&&model.duration>end){const tail=document.createElement('span');tail.className='held';tail.style.left=end*this.zoom+'px';tail.style.width=(model.duration-end)*this.zoom+'px';tail.title=t('tailHold');$('usedSegments').append(tail);}
      this.renderSelection();
    }
    renderBoundaries(items){
      const lane=$('boundaryLane'),focused=document.activeElement?.dataset?.key;lane.replaceChildren();
      for(const b of this.model.displayBoundaries(items)){
        const button=document.createElement('button'),a=items.find(p=>p.id===b.aId),c=items.find(p=>p.id===b.bId),name=id=>this.model.sources.get(items.find(p=>p.id===id).sourceId).name;
        const label=t(b.transition?({fade:'transitionFade',fade_blur:'transitionBlur',fade_white:'transitionWhite',fade_black:'transitionBlack',center_open:'transitionCenter',wipe_left:'transitionWipeLeft',wipe_up:'transitionWipeUp',wipe_down:'transitionWipeDown'}[b.transition.type]||'transitionWipe'):b.kind==='overlap'?'boundaryOverlap':b.kind==='cut'?'boundaryCut':b.fill==='black'?'boundaryGap':'boundaryHeld');
        button.className='boundary-block '+b.kind+(b.fill&&b.fill!=='black'?' filled':'')+(b.transition?' transition':'');button.dataset.key=b.key;button.dataset.kind=b.kind;button.disabled=this.busy||!!this.drag;
        const half=(b.transition?.frames||0)/this.model.fps/2,center=(b.startTick+b.endTick)/2/this.model.timeScale,start=Math.max(0,Math.min(b.startTick/this.model.timeScale,center-half)),end=Math.max(b.endTick/this.model.timeScale,center+half);
        button.style.left=start*this.zoom+'px';button.style.width=Math.max(3,(end-start)*this.zoom)+'px';
        button.textContent=label;button.dataset.caption=label;button.title=label+' · '+t('boundarySwitchAt',{time:time(center)})+'\n'+name(a.id)+' / '+name(c.id)+(b.kind==='overlap'?'\n'+t('boundaryOverlap')+': '+time(b.overlapStartTick/this.model.timeScale)+' – '+time(b.overlapEndTick/this.model.timeScale):b.kind==='gap'?'\n'+time(b.startTick/this.model.timeScale)+' – '+time(b.endTick/this.model.timeScale):'')+(b.transition?'\n'+t('transitionFrames')+': '+b.transition.frames+' · '+time(center-half)+' – '+time(center+half):b.preferredId?'\n'+t('boundaryPreferResult',{name:name(b.preferredId)}):b.fill?'\n'+t(b.fill==='previous'?'boundaryHoldBefore':b.fill==='next'?'boundaryHoldAfter':'boundaryBlack'):'');button.setAttribute('aria-label',button.title);
        const rollable=this.model.canRollStills(b,a,c,items);
        button.classList.toggle('rollable',rollable);
        const shortcut=t(b.transition?'boundaryRemoveShortcut':'boundaryFadeShortcut')+(rollable?'\n'+t('rollHint'):'');
        button.title+='\n'+shortcut;
        button.setAttribute('aria-description',shortcut);
        lane.append(button);if(focused===b.key)button.focus({preventScroll:true});
      }
    }
    updateTime(value,follow=false){
      this.time=value;$('playhead').style.left=value*this.zoom+'px';$('ruler').setAttribute('aria-valuemax',String(this.model.duration));$('ruler').setAttribute('aria-valuenow',String(value));$('ruler').setAttribute('aria-valuetext',time(value));
      if(follow){const x=value*this.zoom;if(x>this.scroll.scrollLeft+this.scroll.clientWidth-40||x<this.scroll.scrollLeft)this.scroll.scrollLeft=Math.max(0,x-60);}
    }
    startSeek(e){
      if(this.busy||this.drag||e.button!==0)return;
      e.preventDefault();const ruler=$('ruler');ruler.focus({preventScroll:true});ruler.setPointerCapture(e.pointerId);this.callbacks.pause();
      const move=x=>this.callbacks.seek(this.position(x),{selectVisible:true});
      move(e);
      const up=()=>{ruler.removeEventListener('pointermove',move);ruler.removeEventListener('pointerup',up);ruler.removeEventListener('pointercancel',up);};
      ruler.addEventListener('pointermove',move);ruler.addEventListener('pointerup',up);ruler.addEventListener('pointercancel',up);
    }
    startRoll(e,button){
      const model=this.model,range=model.stillRollRange(button.dataset.key);
      const {a,c,at}=range,scroll=this.scroll,origin=e.clientX+scroll.scrollLeft;
      const guide=$('rollGuide'),label=guide.firstElementChild,markerLeft=parseFloat(button.style.left);
      const px=ticks=>ticks/model.timeScale*this.zoom;
      const segments=model.segments(),index=segments.findIndex(s=>s.id===a.id&&s.endTick===at);
      const strip=$('usedSegments').children,clips=$('clips');
      const nodes=[a,c].map(p=>clips.querySelector('[data-id="'+p.id+'"]'));
      let moved=false,last=e,previous,items=model.placements,timer,error;
      // Keep the original button and pointer capture alive. Only the two visible
      // blocks and their strips change until the single commit on pointerup.
      const draw=()=>{
        const frames=Math.round((last.clientX+scroll.scrollLeft-origin)*model.fps/this.zoom);
        if(frames===previous)return;
        previous=frames;
        try{items=model.rollStills(range,frames);error=null;}
        catch(failure){error=failure;$('selection').textContent=t(failure.message);return;}
        const left=items.find(p=>p.id===a.id),right=items.find(p=>p.id===c.id),cut=right.startTick;
        const values={at:time(cut/model.timeScale),before:time(left.durationTick/model.timeScale),after:time(right.durationTick/model.timeScale)};
        for(const [i,p] of [left,right].entries()){
          const el=nodes[i];
          el.style.left=px(p.startTick)+'px';el.style.width=px(p.durationTick)+'px';
          el.querySelector('.clip-duration').textContent=i?values.after:values.before;
        }
        strip[index].style.width=px(cut-segments[index].startTick)+'px';
        strip[index+1].style.left=px(cut)+'px';
        strip[index+1].style.width=px(segments[index+1].endTick-cut)+'px';
        button.style.left=markerLeft+px(cut-at)+'px';
        guide.style.left=px(cut)+'px';guide.hidden=false;
        label.textContent=t('rollTimes',values);
        const x=guide.getBoundingClientRect().left-scroll.getBoundingClientRect().left;
        label.style.left=Math.max(4-x,Math.min(-label.offsetWidth/2,scroll.clientWidth-label.offsetWidth-x-4))+'px';
        $('selection').textContent=t('rollPosition',values);
      };
      const move=x=>{
        if(x.pointerId!==e.pointerId)return;
        last=x;
        if(!moved){
          if(Math.abs(x.clientX-e.clientX)<5)return;
          moved=this.rolled=true;this.callbacks.pause();button.classList.add('rolling');
          timer=setInterval(()=>{
            const rect=scroll.getBoundingClientRect();
            if(last.clientX<rect.left+24)scroll.scrollLeft-=12;
            else if(last.clientX>rect.right-24)scroll.scrollLeft+=12;
            else return;
            draw();
          },60);
        }
        draw();
      };
      const finish=x=>{
        if(x.pointerId!==undefined&&x.pointerId!==e.pointerId)return;
        const apply=x.type==='pointerup';
        if(apply&&moved)move(x);
        clearInterval(timer);listeners.abort();this.drag=null;this.cancelDrag=null;
        if(button.hasPointerCapture(e.pointerId))button.releasePointerCapture(e.pointerId);
        if(!moved)return;
        guide.hidden=true;
        if(apply&&!error&&items!==model.placements)this.callbacks.commit(items);
        else{
          if(apply&&error)this.callbacks.error(error);
          this.render();
        }
      };
      this.drag={kind:'roll'};this.cancelDrag=()=>finish({type:'pointercancel'});
      const listeners=new AbortController(),options={signal:listeners.signal};
      button.setPointerCapture(e.pointerId);
      button.addEventListener('pointermove',move,options);
      for(const type of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(type,finish,options);
      window.addEventListener('blur',finish,options);
    }
    startDrag(e){
      const el=e.target.closest('.clip');if(!el||this.busy||e.button!==0)return;
      e.preventDefault();el.focus({preventScroll:true});this.callbacks.pause();this.select(el.dataset.id);
      const host=$('clips'),model=this.model,p=model.placements.find(p=>p.id===el.dataset.id),s=model.sources.get(p.sourceId);
      const kind=e.target.dataset.handle||(this.swapMode?'swap':'move'),initial=this.position(e),origin=model.fullStart(p),rows=model.lanes(model.placements,this.lastMoved);
      let moved=false,last=e;this.drag={id:p.id,kind,originalRow:rows.get(p.id),items:model.placements,error:null};el.setPointerCapture(e.pointerId);
      const update=()=>{
        if(!moved)return;
        const rect=this.scroll.getBoundingClientRect();if(last.clientX<rect.left+24)this.scroll.scrollLeft-=12;if(last.clientX>rect.right-24)this.scroll.scrollLeft+=12;
        const delta=this.position(last)-initial,frameDelta=Math.round(delta*model.fps)/model.fps;let value;
        this.drag.targetId=null;
        if(kind==='swap'){
          const at=this.position(last)*model.timeScale,row=Math.max(0,Math.min(1,Math.floor((last.clientY-$('videoLane').getBoundingClientRect().top-7)/58)));
          const targets=model.placements.filter(q=>q.id!==p.id&&at>=model.fullStart(q)&&at<model.fullEnd(q));
          const target=targets.find(q=>rows.get(q.id)===row)||targets[0];this.drag.targetId=target?.id;value=target?.id;
        }else if(kind==='move'){
          const head=model.sourceTicks(s,p.sourceInTick-s.inTick);
          value=Math.max(-head,origin+Math.round(frameDelta*model.timeScale));
          if(origin<0)value=Math.round(this.snapPosition((value+head)/model.timeScale,p.durationTick/model.timeScale,p.id,last.altKey)*model.timeScale)-head;
          else value=Math.round(this.snapPosition(value/model.timeScale,(model.fullEnd(p)-origin)/model.timeScale,p.id,last.altKey)*model.timeScale);
        }else value=(kind==='in'?p.sourceInTick:p.sourceOutTick)+Math.round(frameDelta*s.timeScale);
        try{if(kind==='swap'&&!value)throw Error('SWAP_TARGET');this.drag.items=model.candidate(p.id,kind,value);model.validate(this.drag.items);this.drag.error=null;}
        catch(error){this.drag.error=error;}
        const extent=Math.max(model.fullDuration,...this.drag.items.map(q=>model.fullEnd(q)/model.timeScale));this.content.style.width=Math.max(this.scroll.clientWidth,extent*this.zoom+60)+'px';
        this.renderClips(this.drag.items,!!this.drag.error);$('selection').textContent=this.drag.error?t(this.drag.error.message):t(kind==='swap'?'swapHint':'moveHint');
      };
      const timer=setInterval(update,60),move=x=>{last=x;if(!moved&&Math.abs(this.position(x)-initial)*this.zoom>4){moved=true;host.setPointerCapture(e.pointerId);}update();};
      const finish=x=>{
        clearInterval(timer);host.removeEventListener('pointermove',move);host.removeEventListener('pointerup',finish);host.removeEventListener('pointercancel',finish);
        if(x.type!=='pointercancel'&&moved){last=x;update();}
        const drag=this.drag;this.drag=null;this.cancelDrag=null;if(host.hasPointerCapture(e.pointerId))host.releasePointerCapture(e.pointerId);if(el.hasPointerCapture(e.pointerId))el.releasePointerCapture(e.pointerId);
        if(x.type!=='pointercancel'){if(moved){if(drag.error)this.callbacks.error(drag.error);else{this.lastMoved=p.id;this.callbacks.commit(drag.items);}}else if(!e.target.dataset.handle)this.callbacks.seek(this.position(x));}
        if(moved)this.render();else this.renderSelection();
      };
      this.cancelDrag=()=>finish({type:'pointercancel'});
      host.addEventListener('pointermove',move);host.addEventListener('pointerup',finish);host.addEventListener('pointercancel',finish);
    }
  }
  root.MVTimeline=Timeline;
})(globalThis);
