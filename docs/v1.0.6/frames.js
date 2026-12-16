(function(root){
  'use strict';
  // At most two independent readers: transition handles may run outside trims.
  class FrameReader {
    constructor(source){this.source=source;this.lastLocal=-1;}
    async close(){
      this.frame?.close();this.frame=null;
      try{await this.reader?.return();}finally{this.reader=null;this.input?.close();this.input=null;this.lastLocal=-1;}
    }
    async read(local,signal,valid){
      if(this.source.kind==='image'){
        if(!this.frame)this.frame=await createImageBitmap(this.source.file);
        if(signal?.aborted||!valid()){await this.close();if(signal?.aborted)throw new DOMException('Cancelled','AbortError');}return;
      }
      this.requestedLocal=local;
      if(!this.reader||local<this.lastLocal-1e-7||local-this.lastLocal>1||this.signal?.aborted){
        await this.close();if(!valid())return;this.signal=signal;
        this.input=await BrowserMediaIO.openMedia(this.source.file,{signal});
        const painter=this;
        // Let the library resolve display intervals at integer microseconds.
        // Adding separately rounded frame timestamp/duration can select the
        // preceding frame at fractional-fps boundaries.
        this.reader=this.input.videoFramesAt((function*(){while(true)yield painter.requestedLocal;})(),{signal});
      }
      this.frame?.close();this.frame=null;
      const next=await this.reader.next();if(!next.done)this.frame=next.value.frame;
      this.lastLocal=local;
    }
    paint(ctx,width,height,framing='contain',color={}){
      ctx.fillStyle='#000';ctx.fillRect(0,0,width,height);
      if(this.frame){
        const s=this.source,ratio=(framing==='cover'?Math.max:Math.min)(width/s.width,height/s.height),w=s.width*ratio,h=s.height*ratio;
        const graded=Object.values(color).some(Boolean);
        let target=ctx,x=(width-w)/2,y=(height-h)/2;
        if(graded){
          this.picture??=document.createElement('canvas');const pw=Math.max(1,Math.round(Math.min(width,w))),ph=Math.max(1,Math.round(Math.min(height,h)));
          if(this.picture.width!==pw||this.picture.height!==ph){this.picture.width=pw;this.picture.height=ph;}
          target=this.picture.getContext('2d');target.fillStyle='#000';target.fillRect(0,0,pw,ph);x=(pw-w)/2;y=(ph-h)/2;
        }
        if(s.kind==='image')target.drawImage(this.frame,x,y,w,h);else this.frame.draw(target,x,y,w,h);
        if(graded){this.grade??=new MVColorGrade();const picture=this.grade.render(this.picture,color);ctx.drawImage(picture,(width-picture.width)/2,(height-picture.height)/2);}
      }
    }
  }
  class FramePainter {
    constructor(model,canvas){this.model=model;this.canvas=canvas;this.readers=new Map();this.frame=null;}
    async close(){const readers=[...this.readers.values()];this.readers.clear();this.frame=null;await Promise.all(readers.map(r=>r.close()));}
    async draw(time,signal,valid=()=>true){
      const plan=this.model.renderAt(time),ctx=this.canvas.getContext('2d'),width=this.canvas.width,height=this.canvas.height,ids=new Set(plan.layers.map(l=>l.p.id));
      if(plan.layers.some(l=>Object.values(l.p.color||{}).some(Boolean)))await MVColorGrade.ready;
      for(const [id,reader]of this.readers)if(!ids.has(id)){await reader.close();this.readers.delete(id);}
      if(!valid())return;
      for(const layer of plan.layers){
        const source=this.model.sources.get(layer.p.sourceId);
        if(!source?.file||source.missing||source.error){await this.close();if(valid()){ctx.fillStyle='#000';ctx.fillRect(0,0,width,height);}throw Error('MISSING_MEDIA');}
        if(!this.readers.has(layer.p.id))this.readers.set(layer.p.id,new FrameReader(source));
        await this.readers.get(layer.p.id).read(layer.time,signal,valid);if(!valid())return;
      }
      if(!plan.layers.length){ctx.fillStyle='#000';ctx.fillRect(0,0,width,height);this.frame=null;return;}
      const first=this.readers.get(plan.layers[0].p.id);first.paint(ctx,width,height,this.model.framingFor(plan.layers[0].p),plan.layers[0].p.color);this.frame=first.frame;
      if(plan.layers.length===2){
        const second=this.readers.get(plan.layers[1].p.id);ctx.save();
        try{
          if(plan.type==='wipe'||plan.type.startsWith('wipe_')){
            const p=plan.mix;ctx.beginPath();
            if(plan.type==='wipe_left')ctx.rect(width*(1-p),0,width*p,height);
            else if(plan.type==='wipe_up')ctx.rect(0,height*(1-p),width,height*p);
            else if(plan.type==='wipe_down')ctx.rect(0,0,width,height*p);
            else ctx.rect(0,0,width*p,height);
            ctx.clip();second.paint(ctx,width,height,this.model.framingFor(plan.layers[1].p),plan.layers[1].p.color);
          }
          else{
            // Composite an opaque whole frame, including its letterbox, once.
            this.layerCanvas??=document.createElement('canvas');
            if(this.layerCanvas.width!==width||this.layerCanvas.height!==height){this.layerCanvas.width=width;this.layerCanvas.height=height;}
            second.paint(this.layerCanvas.getContext('2d'),width,height,this.model.framingFor(plan.layers[1].p),plan.layers[1].p.color);ctx.globalAlpha=plan.mix;ctx.drawImage(this.layerCanvas,0,0);
          }
        }finally{ctx.restore();}
        if(plan.type==='fade_blur'){this.blur??=new MVSoftBlur();ctx.drawImage(this.blur.render(this.canvas,1-Math.abs(2*plan.mix-1),.018*Math.min(width,height)),0,0);}
      }
    }
  }
  root.MVFramePainter=FramePainter;
})(globalThis);
