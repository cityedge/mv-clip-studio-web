(function(root){
  'use strict';
  const $=id=>document.getElementById(id),{t,time}=MVI18n;
  class BoundaryTimeline {
    constructor(editor){
      this.editor=editor;this.surface=$('boundaryTimeline');this.canvas=$('boundaryOverview');this.handles=[];
      for(const [side,y]of [['a',72],['b',101]])for(const edge of ['in','out']){
        const handle=document.createElement('button');handle.className='boundary-trim-handle';handle.dataset.side=side;handle.dataset.edge=edge;handle.style.top=y+'px';handle.textContent=edge==='in'?'[':']';
        handle.onpointerdown=e=>this.begin(e,side,edge,handle);
        handle.onkeydown=e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();const m=editor.view,p=this.placement(side),s=m.sources.get(p.sourceId);editor.trimTicks(p.id,edge,p[edge==='in'?'sourceInTick':'sourceOutTick']+(e.key==='ArrowLeft'?-1:1)*(e.shiftKey?5:1)*s.timeScale/m.fps);};
        this.handles.push(handle);this.surface.append(handle);
      }
      $('boundaryZoomIn').onclick=()=>this.zoom(.5);$('boundaryZoomOut').onclick=()=>this.zoom(2);
      $('boundaryFitPair').onclick=()=>this.fit(true);$('boundaryFit').onclick=()=>this.fit(false);
      $('boundaryPanLeft').onclick=()=>this.pan(-.5);$('boundaryPanRight').onclick=()=>this.pan(.5);
      this.canvas.onpointerdown=e=>{if(e.button!==0)return;editor.preview.seek(this.seconds(e.clientX));};
      this.resizeObserver=new ResizeObserver(()=>this.render());this.resizeObserver.observe(this.surface);
    }
    placement(side){return this.editor.view.placements.find(p=>p.id===this.editor.pair[side==='a'?0:1]);}
    setWindow(start,end){const minimum=4/this.editor.view.fps,span=Math.max(minimum,end-start);this.viewStart=Math.max(0,start);this.viewEnd=this.viewStart+span;this.editor.syncVisibleRange();}
    fit(pair=false){
      const e=this.editor,m=e.view,b=e.boundary,region=m.transitionRegions().find(r=>r.aId===e.pair[0]&&r.bId===e.pair[1]);
      const start=pair?Math.min(...e.pair.map(id=>m.fullStart(m.placements.find(p=>p.id===id))/m.timeScale)):Math.min(b.startTick/m.timeScale,region?.start??Infinity);
      const end=pair?Math.max(...e.pair.map(id=>m.fullEnd(m.placements.find(p=>p.id===id))/m.timeScale)):Math.max(b.endTick/m.timeScale,region?.end??-Infinity);
      this.setWindow(Math.max(0,start-.75),end+.75);
    }
    zoom(factor){const center=(this.viewStart+this.viewEnd)/2,span=Math.min(86400,Math.max(4/this.editor.view.fps,(this.viewEnd-this.viewStart)*factor));this.setWindow(Math.max(0,center-span/2),Math.max(0,center-span/2)+span);}
    pan(fraction){const span=this.viewEnd-this.viewStart,start=Math.max(0,this.viewStart+fraction*span);this.setWindow(start,start+span);}
    seconds(clientX){const rect=this.canvas.getBoundingClientRect();return this.viewStart+(clientX-rect.left)/rect.width*(this.viewEnd-this.viewStart);}
    begin(event,side,edge,handle){
      if(event.button!==0||this.editor.closing)return;event.preventDefault();
      const m=this.editor.view,p=this.placement(side);this.drag={id:p.id,edge,snapshot:m.snapshot(),handle,pointerId:event.pointerId};this.editor.preview.pause();handle.setPointerCapture(event.pointerId);
      const move=e=>{
        if(!this.drag)return;const state=this.drag,source=m.sources.get(p.sourceId),seconds=Math.round(this.seconds(e.clientX)*m.fps)/m.fps;
        m.restore(state.snapshot);this.editor.trimTicks(p.id,edge,source.inTick+(seconds-m.fullStart(p)/m.timeScale)*source.timeScale);
      };
      const stop=e=>{if(e.type==='pointercancel')this.cancel();else this.drag=null;cleanup();};
      const cleanup=()=>{handle.removeEventListener('pointermove',move);handle.removeEventListener('pointerup',stop);handle.removeEventListener('pointercancel',stop);};this.cleanup=cleanup;
      handle.addEventListener('pointermove',move);handle.addEventListener('pointerup',stop);handle.addEventListener('pointercancel',stop);
    }
    cancel(){if(!this.drag)return;this.editor.view.restore(this.drag.snapshot);this.drag=null;this.cleanup?.();this.editor.render();this.editor.preview.refresh();}
    render(){
      const e=this.editor,b=e.boundary;if(!b||!Number.isFinite(this.viewStart))return;
      const m=e.view,canvas=this.canvas,width=Math.round(canvas.getBoundingClientRect().width);if(width>0&&canvas.width!==width)canvas.width=width;
      const ctx=canvas.getContext('2d'),w=canvas.width,start=this.viewStart,end=this.viewEnd,x=t=>(t-start)/(end-start)*w,range=e.preview.range;
      ctx.clearRect(0,0,w,canvas.height);ctx.fillStyle='#13181e';ctx.fillRect(0,0,w,canvas.height);
      ctx.font='12px sans-serif';ctx.fillStyle='#b6c4d6';
      const raw=(end-start)/Math.max(2,Math.floor(w/110)),step=[.01,.02,.05,.1,.2,.5,1,2,5,10,20,30,60,120,300,600,1800,3600,10800].find(n=>n>=raw)||21600;
      for(let at=Math.ceil(start/step)*step;at<=end;at+=step){ctx.fillText(time(at),x(at)+3,15);ctx.fillStyle='#343d47';ctx.fillRect(x(at),20,1,110);ctx.fillStyle='#b6c4d6';}
      if(range){ctx.fillStyle='#425546';ctx.fillRect(x(range.start),24,x(range.end)-x(range.start),42);}
      const peaks=e.music?.peaks;if(peaks){ctx.fillStyle='#91acd0';for(let i=0;i<w;i+=2){const at=start+i/w*(end-start),n=Math.floor((at-m.musicStart)/e.music.duration*peaks.length),v=peaks[n]||0;ctx.fillRect(i,45-v*18,1,Math.max(1,v*36));}}
      for(const [side,y]of [['a',72],['b',101]]){
        const p=this.placement(side),r=m.clipRanges(p),rect=(a,c,color)=>{ctx.fillStyle=color;ctx.fillRect(x(a/m.timeScale),y,Math.max(1,x(c/m.timeScale)-x(a/m.timeScale)),23);};
        rect(r.start,r.end,'#35413f');rect(p.startTick,p.startTick+p.durationTick,'#45866e');for(const [a,c]of r.cut)rect(a,c,'#655b4c');for(const [a,c]of r.covered)rect(a,c,'#293c36');
        ctx.fillStyle='#fff';ctx.fillText(t(side==='a'?'boundaryBefore':'boundaryAfter'),16,y+16);
      }
      const region=m.transitionRegions().find(r=>r.aId===e.pair[0]&&r.bId===e.pair[1]);
      if(region){ctx.fillStyle='#c297ed66';ctx.fillRect(x(region.start),66,x(region.end)-x(region.start),62);}
      ctx.strokeStyle='#ffc880';for(const tick of [b.startTick,b.endTick]){ctx.beginPath();ctx.moveTo(x(tick/m.timeScale),24);ctx.lineTo(x(tick/m.timeScale),128);ctx.stroke();}
      ctx.strokeStyle='#ff8f8f';ctx.beginPath();ctx.moveTo(x(e.preview.time),24);ctx.lineTo(x(e.preview.time),128);ctx.stroke();
      for(const handle of this.handles){const p=this.placement(handle.dataset.side),at=(p.startTick+(handle.dataset.edge==='out'?p.durationTick:0))/m.timeScale;handle.hidden=(at<start||at>end)&&this.drag?.handle!==handle;handle.style.left=(at-start)/(end-start)*100+'%';handle.title=t(handle.dataset.side==='a'?'boundaryBefore':'boundaryAfter')+' · '+t(handle.dataset.edge==='in'?'trimHead':'trimTail')+' · '+time(at);handle.setAttribute('aria-label',handle.title);}
      $('boundaryViewRange').textContent=time(start)+' – '+time(end);$('boundaryPanLeft').disabled=start===0;
    }
  }
  root.MVBoundaryTimeline=BoundaryTimeline;
})(globalThis);
