(function(root){
  'use strict';
  // Anchor the ink (including italic overhangs) at a percentage of the output canvas.
  function paintTitle(ctx,title){
    const {size,outline,shadow}=MVModel.titlePixels(title,ctx.canvas);
    const name=title.font.trim()||'sans-serif';
    const family=/^(sans-serif|serif|monospace|system-ui|cursive|fantasy)$/i.test(name)
      ?name:JSON.stringify(name)+', sans-serif';
    ctx.save();
    try{
      ctx.font=(title.italic?'italic ':'')+(title.bold?'bold ':'')+size+'px '+family;
      ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.lineJoin='round';
      const bounds=ctx.measureText(title.text);
      const x=ctx.canvas.width*title.x/100+bounds.actualBoundingBoxLeft;
      const y=ctx.canvas.height*title.y/100+bounds.actualBoundingBoxAscent;
      ctx.lineWidth=2*outline;
      const draw=(left,top,fill,stroke)=>{
        if(outline){ctx.strokeStyle=stroke;ctx.strokeText(title.text,left,top);}
        ctx.fillStyle=fill;ctx.fillText(title.text,left,top);
      };
      if(shadow)draw(x+shadow,y+shadow,title.shadowColor,title.shadowColor);
      draw(x,y,title.color,title.outlineColor);
    }finally{ctx.restore();}
  }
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
    paint(ctx,width,height,framing='contain',color={},camera,master,outputZoom=100){
      let backend=null;
      ctx.fillStyle='#000';ctx.fillRect(0,0,width,height);
      if(this.frame){
        const s=this.source,ratio=(framing==='cover'?Math.max:Math.min)(width/s.width,height/s.height);
        const baseW=s.width*ratio,baseH=s.height*ratio,zoom=(camera?.zoom??100)/100;
        const scale=outputZoom/100,w=baseW*zoom*scale,h=baseH*zoom*scale;
        const graded=Object.values(color).some(Boolean);
        let target=ctx,x=(width-w)/2,y=(height-h)/2;
        // Enlarge about the canvas centre independently of the animated pan.
        // Sample the source once. Only the actual picture receives color.
        if(graded||master||camera){
          const frameW=Math.max(1,Math.round(Math.min(width,baseW)))*scale,frameH=Math.max(1,Math.round(Math.min(height,baseH)))*scale;
          const pw=Math.min(width,Math.round(frameW)),ph=Math.min(height,Math.round(frameH));
          this.picture??=document.createElement('canvas');
          if(this.picture.width!==pw||this.picture.height!==ph){this.picture.width=pw;this.picture.height=ph;}
          target=this.picture.getContext('2d');target.fillStyle='#000';target.fillRect(0,0,pw,ph);
          x=(pw-frameW)/2+(frameW-w)*(camera?.x??50)/100;
          y=(ph-frameH)/2+(frameH-h)*(camera?.y??50)/100;
        }
        if(s.kind==='image')target.drawImage(this.frame,x,y,w,h);else this.frame.draw(target,x,y,w,h);
        if(graded||master||camera){
          let picture=this.picture;
          if(graded){this.grade??=new MVColorGrade();picture=this.grade.render(picture,color);}
          if(master){
            if(master.globalColor){
              this.masterGrade??=new MVColorGrade();picture=this.masterGrade.render(picture,master.globalColor);
            }
            if(master.activePreset){
              picture=MVColorPresets.render(picture,master.activePreset);
              backend=MVColorPresets.backendOf(picture);
            }
          }
          ctx.drawImage(picture,(width-picture.width)/2,(height-picture.height)/2);
        }
      }
      return backend;
    }
  }
  class FramePainter {
    constructor(model,canvas){this.model=model;this.canvas=canvas;this.readers=new Map();this.frame=null;}
    // The isolated clip preview can sample the decoded frame without changing the grade or reader position.
    paintOriginal(ctx,width,height){
      const p=this.model.placements[0],reader=this.readers.get(p?.id);
      if(!reader?.frame||reader.frame!==this.frame)return false;
      reader.paint(ctx,width,height,this.model.framingFor(p),{},reader.camera,null,this.model.outputZoom);
      return true;
    }
    async close(){const readers=[...this.readers.values()];this.readers.clear();this.frame=null;await Promise.all(readers.map(r=>r.close()));}
    async draw(time,signal,valid=()=>true,{size=this.canvas,plan=this.model.renderAt(time)}={}){
      await this.drawPicture(time,signal,valid,size,plan);
      // Composite once, after transitions and also over empty/black frames.
      if(valid()&&this.model.hasTitle)paintTitle(this.canvas.getContext('2d'),this.model.title);
      return plan;
    }
    paintLayer(ctx,p,time){
      const {width,height}=ctx.canvas,reader=this.readers.get(p.id);
      // A clip audition decodes the untrimmed source but animates only the active range.
      const raw=this.compare==='original';
      const fx=raw?null:MVModel.effectsAt(this.model,this.effectPlacement??p,time);
      const color=raw?{}:fx?.color??p.color,camera=fx?.camera;
      const hideGlobal=this.compare==='global';
      const globalColor=!raw&&!hideGlobal&&!p.skipGlobal&&this.model.basicActive?this.model.globalColor:null;
      const activePreset=raw?null:this.model.presetFor(p,hideGlobal);
      const master=globalColor||activePreset?{globalColor,activePreset}:null;
      if(camera&&color?.flip_horizontal)camera.x=100-camera.x;
      reader.camera=camera;
      const backend=reader.paint(ctx,width,height,this.model.framingFor(p),color,camera,master,this.compare==='zoom'?100:this.model.outputZoom);
      if(backend&&this.presetBackend!=='CPU')this.presetBackend=backend;
      if(fx?.fade){
        ctx.save();ctx.globalAlpha=Math.abs(fx.fade)/100;ctx.fillStyle=fx.fade<0?'#000':'#fff';
        ctx.fillRect(0,0,width,height);ctx.restore();
      }
    }
    async drawPicture(time,signal,valid,{width,height},plan){
      const ctx=this.canvas.getContext('2d'),ids=new Set(plan.layers.map(l=>l.p.id));
      if(plan.layers.some(({p})=>p.color?.vignette||(!p.skipGlobal&&this.model.globalEnabled&&this.model.globalColor?.vignette)))await MVColorGrade.ready;
      for(const [id,reader]of this.readers)if(!ids.has(id)){await reader.close();this.readers.delete(id);}
      if(!valid())return;
      for(const layer of plan.layers){
        const source=this.model.sources.get(layer.p.sourceId);
        if(!source?.file||source.missing||source.error){await this.close();if(valid()){ctx.fillStyle='#000';ctx.fillRect(0,0,width,height);}throw Error('MISSING_MEDIA');}
        // Batch replacement preserves placement IDs. Retire the old decoder
        // even when the playhead stays on the same placement.
        const current=this.readers.get(layer.p.id);
        if(current&&current.source!==source){await current.close();this.readers.delete(layer.p.id);if(!valid())return;}
        if(!this.readers.has(layer.p.id))this.readers.set(layer.p.id,new FrameReader(source));
        await this.readers.get(layer.p.id).read(layer.time,signal,valid);if(!valid())return;
      }
      // Changing canvas dimensions clears it. Keep the previous frame visible until
      // both sources have decoded, then resize and paint in the same task.
      if(this.canvas.width!==width||this.canvas.height!==height){this.canvas.width=width;this.canvas.height=height;}
      this.presetBackend=null;
      if(!plan.layers.length){ctx.fillStyle='#000';ctx.fillRect(0,0,width,height);this.frame=null;return;}
      const base=plan.layers[0].p;
      this.paintLayer(ctx,base,time);this.frame=this.readers.get(base.id).frame;
      if(plan.dip!==undefined||plan.layers.length===2){
        ctx.save();
        try{
          if(plan.dip!==undefined){
            ctx.globalAlpha=plan.dip;ctx.fillStyle=plan.type==='fade_white'?'white':'black';ctx.fillRect(0,0,width,height);
          }else if(plan.type==='center_open'||plan.type==='wipe'||plan.type.startsWith('wipe_')){
            const p=plan.mix;ctx.beginPath();
            if(plan.type==='center_open')ctx.rect(width*(1-p)/2,0,width*p,height);
            else if(plan.type==='wipe_left')ctx.rect(width*(1-p),0,width*p,height);
            else if(plan.type==='wipe_up')ctx.rect(0,height*(1-p),width,height*p);
            else if(plan.type==='wipe_down')ctx.rect(0,0,width,height*p);
            else ctx.rect(0,0,width*p,height);
            ctx.clip();this.paintLayer(ctx,plan.layers[1].p,time);
          }
          else{
            // Composite an opaque whole frame, including its letterbox, once.
            this.layerCanvas??=document.createElement('canvas');
            if(this.layerCanvas.width!==width||this.layerCanvas.height!==height){this.layerCanvas.width=width;this.layerCanvas.height=height;}
            this.paintLayer(this.layerCanvas.getContext('2d'),plan.layers[1].p,time);ctx.globalAlpha=plan.mix;ctx.drawImage(this.layerCanvas,0,0);
          }
        }finally{ctx.restore();}
        if(plan.type==='fade_blur'){this.blur??=new MVSoftBlur();ctx.drawImage(this.blur.render(this.canvas,1-Math.abs(2*plan.mix-1),.018*Math.min(width,height)),0,0);}
      }
    }
  }
  root.MVFramePainter=FramePainter;
})(globalThis);
