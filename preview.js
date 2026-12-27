(function (root) {
  'use strict';
  // Keep the transport clock independent of the pictures we have time to draw.
  class PlaybackBudget {
    constructor(){this.reset('auto');}
    reset(mode=this.mode){
      this.mode=mode;this.level=0;this.clearWindow();
    }
    clearWindow(){
      this.cost=0;this.missed=0;this.count=0;this.since=null;this.lastSlot=null;
    }
    get stride(){return Math.max(1,this.level);}
    size({width,height},canvas){
      if(this.mode==='high')return {width,height};
      const light=this.mode==='light',expanded=!!canvas.closest('#expandedPreview');
      const cap=light?540:expanded?1080:720;
      const dpr=root.devicePixelRatio||1;
      const fit=Math.min(1,(canvas.clientWidth||width)*dpr/width,(canvas.clientHeight||height)*dpr/height);
      const maxScale=lines=>Math.sqrt(lines*lines*16/9/(width*height));
      const normal=Math.min(fit,maxScale(cap),light?Math.max(maxScale(240),fit*.75):1);
      // Keep enough pixels for a useful view on small displays.
      const reduced=Math.max(maxScale(light?180:240),Math.min(normal*.75,maxScale(light?360:540)));
      const scale=this.level?Math.min(normal,reduced):normal;
      return {width:Math.max(1,Math.round(width*scale)),height:Math.max(1,Math.round(height*scale))};
    }
    sample(time,ms,now,fps,rate){
      if(this.mode==='high')return;
      const slot=Math.floor((time*fps+1e-7)/this.stride);
      if(this.lastSlot===slot)return;
      if(this.since===null||slot<this.lastSlot){this.clearWindow();this.since=now;}
      if(this.lastSlot!==null&&slot>this.lastSlot+1)this.missed++;
      this.lastSlot=slot;
      this.cost+=Math.min(1.5,ms*fps*rate/(1000*this.stride));
      this.count++;
      const elapsed=now-this.since;
      if(this.count<4||elapsed<550)return;
      const average=this.cost/this.count,missed=this.missed/this.count;
      // A short transition or a cold decoder should not cause quality oscillation.
      if(average>.85||missed>.25)this.level=Math.min(3,this.level+1);
      else if(elapsed<2500)return;
      else if(average<.36&&missed<.06)this.level=Math.max(0,this.level-1);
      this.clearWindow();
    }
  }
  class Preview {
    constructor(model, canvas, audio, onTime, onError) {
      Object.assign(this,{model,canvas,audio,onTime,onError,time:0,playing:false,rate:1,range:null,pending:null,pumping:false,epoch:0,reader:null,input:null,frame:null,sourceId:null,lastLocal:-1});
      this.painter=new MVFramePainter(model,canvas);
      this.budget=new PlaybackBudget();
      this.displayedTime=null;
      audio.addEventListener('error',()=>{ if(audio.getAttribute('src'))this.onError('audioPreviewError'); });
      document.addEventListener('visibilitychange',()=>{if(document.hidden)this.pause();});
    }
    setAudio(music) {
      this.stop();this.music=music;this.model.musicDuration=music?.duration||0;
      if(music)this.audio.src=music.url;else {this.audio.removeAttribute('src');this.audio.load();}
    }
    setQuality(mode){
      if(!['auto','high','light'].includes(mode))return;
      this.budget.reset(mode);
      if(this.playing){this.epoch++;this.lastSlot=null;this.request(this.time);}
    }
    stop() {
      this.playing=false;cancelAnimationFrame(this.raf);this.audio.pause();
      this.onTime(this.time,false);this.onQualityChange?.(null);
    }
    pause() {
      if(!this.playing)return;
      if(this.music&&!this.audio.paused){
        this.time=Math.min(this.model.duration,this.range?.end??Infinity,this.model.musicStart+this.audio.currentTime);
      }
      // No pending playback draw may overwrite the exact, full-resolution stop.
      this.stop();this.epoch++;this.setDisplayedTime(null);this.request(this.time);
    }
    seek(time) {
      const resume=this.playing;this.stop();this.epoch++;this.controller?.abort();
      this.setDisplayedTime(null);
      this.time=Math.max(0,Math.min(time,this.model.duration));this.onTime(this.time,false);
      if(resume && this.time<this.model.duration)this.play(true);
      else this.request(this.time);
    }
    refresh() {this.stop();this.seek(Math.min(this.time,this.model.duration));}
    stepFrame(direction) {
      if(!this.model.duration||![-1,1].includes(direction))return;
      this.stop();
      const fps=this.model.fps,last=Math.max(0,Math.ceil(this.model.duration*fps-1e-8)-1);
      // Step from the displayed frame, including the held final image at EOF.
      const current=Math.min(last,Math.floor(this.time*fps+1e-7));
      if(direction>0&&this.time>=this.model.duration)return;
      this.seek(Math.max(0,Math.min(last,current+direction))/fps);
    }
    setRate(rate) {
      if(![.5,.6,.7,.8,1].includes(rate))return;
      const resume=this.playing;this.stop();this.rate=rate;this.audio.playbackRate=rate;this.audio.preservesPitch=true;if(resume)this.play(true);
    }
    play(resume=false) {
      if(!this.model.duration || this.playing)return;
      const start=this.range?.start||0,end=Math.min(this.range?.end??this.model.duration,this.model.duration);
      if(this.time>=end||this.time<start){this.epoch++;this.controller?.abort();this.time=start;this.setDisplayedTime(null);}
      // Keep the load history across short audition loops. Throw away only
      // the old slot so a seek is never counted as missed video frames.
      if(resume)this.budget.lastSlot=null;else this.budget.reset();
      this.lastSlot=null;
      this.playing=true;this.baseTime=this.time;this.clock=performance.now();
      this.audio.playbackRate=this.rate;this.audio.preservesPitch=true;
      const offset=this.model.musicStart||0,songEnd=offset+(this.music?.duration||0);let audible=false;
      const startAudio=value=>{audible=true;this.audio.currentTime=Math.max(0,value-offset);const epoch=this.epoch;this.audio.play().catch(e=>{if(e.name!=='AbortError'&&epoch===this.epoch&&this.playing){this.pause();this.onError('audioPreviewError');}});};
      if(this.music&&this.time>=offset&&this.time<songEnd)startAudio(this.time);
      const tick=()=>{
        if(!this.playing)return;
        const limit=Math.min(this.range?.end??this.model.duration,this.model.duration);
        // Use the audible media clock, including buffering and slow playback.
        // After the song finishes, continue across the silent tail at the same rate.
        let value=this.baseTime+(performance.now()-this.clock)/1000*this.rate;
        if(this.music&&audible){
          if(this.audio.ended){audible=false;this.baseTime=songEnd;this.clock=performance.now();value=this.baseTime;}
          else value=offset+this.audio.currentTime;
        }
        else if(this.music&&value>=offset&&value<songEnd)startAudio(value);
        this.time=Math.min(limit,value);
        this.onTime(this.time,true);
        if(this.time>=limit){if(this.range?.loop)this.seek(this.range.start);else this.pause();return;}
        const slot=Math.floor((this.time*this.model.fps+1e-7)/this.budget.stride);
        if(slot!==this.lastSlot){this.lastSlot=slot;this.request(this.time);}
        this.raf=requestAnimationFrame(tick);
      };tick();
    }
    async resetReader() {
      await this.painter.close();this.frame=null;this.sourceId=null;
    }
    request(time) {
      this.pending=time;if(this.pumping)return;
      this.pumping=true;
      this.idle=this.pump().finally(()=>{this.pumping=false;if(this.pending!==null)this.request(this.pending);});
    }
    async pump() {
      while(this.pending!==null){
        const time=this.pending,epoch=this.epoch;this.pending=null;
        try{await this.draw(time,epoch);}catch(e){
          if(epoch===this.epoch)this.setDisplayedTime(null);
          await this.resetReader();
          if(e.code!=='ABORTED' && e.name!=='AbortError' && epoch===this.epoch){this.pending=null;this.stop();this.onError(e.message==='MISSING_MEDIA'?'MISSING_MEDIA':'previewError');}
        }
      }
    }
    setDisplayedTime(value){
      const changed=(value===null)!==(this.displayedTime===null);
      this.displayedTime=value;
      if(value===null){this.captureState=null;this.onPresetBackend?.(null);}
      if(changed)this.onFrameReadyChange?.();
    }
    async draw(time,epoch) {
      const duration=this.model.duration;
      const viewTime=duration>0?Math.min(time,duration-1e-6):0;
      if(!this.controller||this.controller.signal.aborted)this.controller=new AbortController();
      const source=this.model.outputSize,playing=this.playing,started=performance.now();
      const size=playing?this.budget.size(source,this.canvas):source;
      this.painter.model=this.model;
      const plan=await this.painter.draw(Math.max(0,viewTime),this.controller.signal,()=>epoch===this.epoch,{size});
      if(epoch!==this.epoch)return;
      const reduced=size.width!==source.width||size.height!==source.height;
      this.captureState=reduced?this.rememberFrame(plan):null;
      this.frame=this.painter.frame;this.sourceId=this.model.at(Math.max(0,viewTime))?.sourceId||null;
      this.setDisplayedTime(this.frame||(duration>0&&this.model.hasTitle)?Math.max(0,viewTime):null);
      this.onPresetBackend?.(this.painter.presetBackend);
      this.onFrameDrawn?.(this.displayedTime);
      if(playing&&this.playing){
        const {stride}=this.budget,now=performance.now();
        this.onQualityChange?.(reduced||stride>1?{...size,stride,fps:this.model.fps*this.rate/stride}:null);
        this.budget.sample(time,now-started,now,this.model.fps,this.rate);
      }
    }
    rememberFrame(plan){
      // Keep the displayed cut, draft grade and transition weights. The live
      // readers may already be decoding another frame when the camera is pressed.
      const {model,painter}=this;
      return {
        model:{fps:model.fps,timeScale:model.timeScale,encoding:model.encoding,output:model.outputSize,
          framing:model.framing,outputZoom:model.outputZoom,globalEnabled:model.globalEnabled,
          globalColor:model.globalColor,colorPreset:model.colorPreset,title:{...model.title},sources:model.sources},
        plan:{...plan,layers:plan.layers.map(layer=>({...layer,p:{...layer.p}}))},
        compare:painter.compare,effectPlacement:painter.effectPlacement&&{...painter.effectPlacement}
      };
    }
    async capturePNG(){
      const state=this.captureState,time=this.displayedTime;
      if(time===null)throw Error('frameSaveFailed');
      const encode=canvas=>new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
      if(!state)return encode(this.canvas);
      const model=Object.assign(new MVModel.TimelineModel(),state.model);
      const canvas=document.createElement('canvas'),painter=new MVFramePainter(model,canvas);
      painter.compare=state.compare;painter.effectPlacement=state.effectPlacement;
      try{
        await painter.draw(time,undefined,undefined,{size:model.outputSize,plan:state.plan});
        return encode(canvas);
      }finally{await painter.close();}
    }
    async suspend() {this.stop();this.epoch++;this.controller?.abort();this.pending=null;this.setDisplayedTime(null);await this.idle;await this.resetReader();}
  }
  Preview.PlaybackBudget=PlaybackBudget;
  root.MVPreview=Preview;
})(globalThis);
