(function (root) {
  'use strict';
  class Preview {
    constructor(model, canvas, audio, onTime, onError) {
      Object.assign(this,{model,canvas,audio,onTime,onError,time:0,playing:false,rate:1,range:null,pending:null,pumping:false,epoch:0,reader:null,input:null,frame:null,sourceId:null,lastLocal:-1});
      this.painter=new MVFramePainter(model,canvas);
      this.displayedTime=null;
      audio.addEventListener('error',()=>{ if(audio.getAttribute('src'))this.onError('audioPreviewError'); });
      document.addEventListener('visibilitychange',()=>{if(document.hidden)this.pause();});
    }
    setAudio(music) {
      this.pause();this.music=music;this.model.musicDuration=music?.duration||0;
      if(music)this.audio.src=music.url;else {this.audio.removeAttribute('src');this.audio.load();}
    }
    pause() { this.playing=false;cancelAnimationFrame(this.raf);this.audio.pause();this.onTime(this.time,false); }
    seek(time) {
      const resume=this.playing;this.pause();this.epoch++;this.controller?.abort();
      this.setDisplayedTime(null);
      this.time=Math.max(0,Math.min(time,this.model.duration));this.request(this.time);this.onTime(this.time,false);
      if(resume && this.time<this.model.duration)this.play();
    }
    refresh() {this.pause();this.seek(Math.min(this.time,this.model.duration));}
    stepFrame(direction) {
      if(!this.model.duration||![-1,1].includes(direction))return;
      this.pause();
      const fps=this.model.fps,last=Math.max(0,Math.ceil(this.model.duration*fps-1e-8)-1);
      // Step from the displayed frame, including the held final image at EOF.
      const current=Math.min(last,Math.floor(this.time*fps+1e-7));
      if(direction>0&&this.time>=this.model.duration)return;
      this.seek(Math.max(0,Math.min(last,current+direction))/fps);
    }
    setRate(rate) {
      if(![.5,.6,.7,.8,1].includes(rate))return;
      const resume=this.playing;this.pause();this.rate=rate;this.audio.playbackRate=rate;this.audio.preservesPitch=true;if(resume)this.play();
    }
    play() {
      if(!this.model.duration || this.playing)return;
      const start=this.range?.start||0,end=Math.min(this.range?.end??this.model.duration,this.model.duration);
      if(this.time>=end||this.time<start)this.seek(start);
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
        this.request(this.time);this.onTime(this.time,true);
        if(this.time>=limit){if(this.range?.loop)this.seek(this.range.start);else this.pause();return;}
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
          this.setDisplayedTime(null);
          await this.resetReader();
          if(e.code!=='ABORTED' && e.name!=='AbortError' && epoch===this.epoch){this.pause();this.onError(e.message==='MISSING_MEDIA'?'MISSING_MEDIA':'previewError');}
        }
      }
    }
    setDisplayedTime(value){
      const changed=(value===null)!==(this.displayedTime===null);
      this.displayedTime=value;
      if(changed)this.onFrameReadyChange?.();
    }
    async draw(time,epoch) {
      const duration=this.model.duration;
      const viewTime=duration>0?Math.min(time,duration-1e-6):0;
      if(!this.controller||this.controller.signal.aborted)this.controller=new AbortController();
      const source=this.model.outputSize;
      if(source&&(this.canvas.width!==source.width||this.canvas.height!==source.height)){this.canvas.width=source.width;this.canvas.height=source.height;}
      this.painter.model=this.model;
      await this.painter.draw(Math.max(0,viewTime),this.controller.signal,()=>epoch===this.epoch);
      if(epoch!==this.epoch)return;
      this.frame=this.painter.frame;this.sourceId=this.model.at(Math.max(0,viewTime))?.sourceId||null;
      this.setDisplayedTime(this.frame||(duration>0&&this.model.hasTitle)?Math.max(0,viewTime):null);
      this.onFrameDrawn?.(this.displayedTime);
    }
    async suspend() {this.pause();this.epoch++;this.controller?.abort();this.pending=null;await this.idle;await this.resetReader();}
  }
  root.MVPreview=Preview;
})(globalThis);
