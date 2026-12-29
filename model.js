/* Integer timeline. Full source footprints and active ranges are separate. */
(function (root) {
  'use strict';
  const gcd = (a,b) => b ? gcd(b,a%b) : a;
  const integer = n => Number.isSafeInteger(n);
  const copyPreset = p => p&&({...p,...(p.details?{details:{...p.details}}:{})});
  const clone = items => items.map(p => ({...p,...(p.color?{color:{...p.color}}:{}),...(p.presetOverride?{presetOverride:copyPreset(p.presetOverride)}:{}),...(p.effects?{effects:structuredClone(p.effects)}:{})}));
  const colorLimits=Object.freeze({
    saturation:[-100,100],hue:[-180,180],sepia:[0,100],soft_fine:[0,100],soft:[0,100],temperature:[-150,150],
    vignette:[0,100],brightness:[-100,100],gamma:[-100,100],contrast:[-100,100],flip_horizontal:[0,1]
  });
  function validateColor(color){
    if(color===undefined)return;
    if(!color||typeof color!=='object'||Array.isArray(color)||Object.entries(color).some(([k,v])=>!Object.hasOwn(colorLimits,k)||!integer(v)||v<colorLimits[k][0]||v>colorLimits[k][1]))throw Error('INVALID_COLOR');
  }
  const presetGroups=Object.freeze({
    film:['kodacolor','agfacolor','showa','cinema','archive'],
    mono:['mono_tv','classic'],
    tv:['vhs','heisei','crt','show'],
    cinema:['teal','silver','slate'],
    mood:['pastel','amber','moon','neon','aqua','rose'],
    special:['scarlet','ink']
  });
  const presetIds=Object.freeze(Object.values(presetGroups).flat());
  const effectivePreset=p=>p?.enabled&&p.strength&&(p.details?.tone_strength!==0||p.details.lens_shade)?p:null;
  function validatePreset(preset){
    if(!preset||!presetIds.includes(preset.id)||typeof preset.enabled!=='boolean'||
      !integer(preset.strength)||preset.strength<0||preset.strength>150||
      Object.keys(preset).length!==(preset.details===undefined?3:4))throw Error('INVALID_COLOR');
    if(preset.details!==undefined)root.MVColorPresets.validateDetails(preset.details);
  }
  function validateFinishing({globalColor,globalEnabled,outputZoom,colorPreset}){
    validateColor(globalColor);
    if(colorPreset!==undefined)validatePreset(colorPreset);
    if(globalColor?.flip_horizontal!==undefined||globalEnabled!==undefined&&typeof globalEnabled!=='boolean')throw Error('INVALID_COLOR');
    if(outputZoom!==undefined&&(!Number.isFinite(outputZoom)||outputZoom<100||outputZoom>110||!integer(outputZoom*10)))throw Error('INVALID_OUTPUT_ZOOM');
  }
  function validatePlacementColor(p){
    validateColor(p.color);
    // Absent inherits the project setting. Explicit null blocks it on this placement.
    if(p.presetOverride!==undefined&&p.presetOverride!==null)validatePreset(p.presetOverride);
    if(p.skipGlobal!==undefined&&typeof p.skipGlobal!=='boolean')throw Error('INVALID_COLOR');
  }
  const effectKeys=['brightness','soft','saturation'];
  const cameraLimits={zoom:[100,400],x:[0,100],y:[0,100]};
  const maxEffectFrames=9999;
  function validateEffects(effects){
    if(effects===undefined)return;
    const object=v=>v&&typeof v==='object'&&!Array.isArray(v);
    const within=(n,min,max)=>integer(n)&&min<=n&&n<=max;
    const invalid=()=>{throw Error('INVALID_EFFECTS');};
    if(!object(effects)||!Object.keys(effects).length)invalid();
    for(const [key,e] of Object.entries(effects)){
      if(!object(e))invalid();
      if(key==='camera'){
        if(!['linear','smooth'].includes(e.ease)||Object.keys(e).length!==7)invalid();
        for(const [k,limits] of Object.entries(cameraLimits)){
          if(!within(e[k+'Start'],...limits)||!within(e[k+'End'],...limits))invalid();
        }
      }else{
        if(!effectKeys.includes(key)||!['in','out','both','full'].includes(e.mode)||Object.keys(e).length!==5||
          !within(e.start,...colorLimits[key])||!within(e.end,...colorLimits[key])||
          !within(e.inFrames,1,maxEffectFrames)||!within(e.outFrames,1,maxEffectFrames))invalid();
      }
    }
  }
  // The endpoints are visible frames, not the exclusive end of the placement.
  // Use project frames for durations even when exporting at a different rate.
  function effectWindow(model,p){
    const fps=model.fps,start=p.startTick/model.timeScale,end=(p.startTick+p.durationTick)/model.timeScale;
    const first=rate=>Math.ceil(start*rate-1e-8)/rate,last=rate=>(Math.ceil(end*rate-1e-8)-1)/rate;
    const from=Math.max(first(fps),first(model.outputFps)),to=Math.min(last(fps),last(model.outputFps));
    return {from,to:Math.max(from,to),span:Math.max(0,(to-from)*fps)};
  }
  function effectLengths(e,span){
    const head=e.mode==='out'?0:e.inFrames,tail=e.mode==='in'?0:e.outFrames;
    const scale=Math.min(1,span/(head+tail));
    return {head:head*scale,tail:tail*scale};
  }
  function effectsAt(model,p,time){
    if(!p.effects)return null;
    const {from,span}=effectWindow(model,p),frame=Math.max(0,Math.min(span,(time-from)*model.fps));
    const progress=span?frame/span:0,mix=(a,b,x)=>a+(b-a)*x;
    const color={...p.color},result={color,fade:0};
    for(const key of effectKeys){
      const e=p.effects[key];if(!e)continue;
      // Brightness fades blend the graded picture with solid black or white.
      const normal=key==='brightness'?0:color[key]||0;
      let value=normal;
      if(e.mode==='full')value=mix(e.start,e.end,progress);
      else if(!span)value=e.mode==='out'?e.end:e.start;
      else{
        const {head,tail}=effectLengths(e,span);
        if(head&&frame<head)value=mix(e.start,normal,frame/head);
        else if(tail&&span-frame<tail)value=mix(e.end,normal,(span-frame)/tail);
      }
      if(key==='brightness')result.fade=value;
      else{
        // Sepia is normally applied after saturation. Fade its tint too on the way to monochrome.
        if(key==='saturation'&&color.sepia&&value<normal)color.sepia*=(100+value)/(100+normal);
        color[key]=value;
      }
    }
    const c=p.effects.camera;
    if(c){
      const t=c.ease==='smooth'?progress*progress*(3-2*progress):progress;
      result.camera={zoom:mix(c.zoomStart,c.zoomEnd,t),x:mix(c.xStart,c.xEnd,t),y:mix(c.yStart,c.yEnd,t)};
    }
    return result;
  }
  const defaultOutput=()=>({width:896,height:512});
  const validSize=size=>size&&[size.width,size.height].every(n=>integer(n)&&n>=2&&n<=16384&&n%2===0);
  function automaticSize(placements,sources,base){
    const shape=Math.sign(base.width-base.height);
    let best=null;
    for(const p of placements){
      const s=sources.get(p.sourceId);
      if(s?.kind!=='video'||s.missing||s.error||Math.sign(s.width-s.height)!==shape)continue;
      if(![s.width,s.height].every(n=>integer(n)&&n>0&&n<=16384))continue;
      // Keep both dimensions from one video. Break pixel-count ties independently of track order.
      const pixels=s.width*s.height;
      if(!best||pixels>best.width*best.height||(pixels===best.width*best.height&&s.width>best.width))best=s;
    }
    return best?{width:best.width+best.width%2,height:best.height+best.height%2}:{...base};
  }
  const defaultEncoding=()=>({mode:'auto',rateControl:'quantizer',quantizer:20,bitrate:12000000,audioBitrate:192000,fps:0,fileName:'MV'});
  const defaultRange=()=>({mode:'full',start:0,end:0});
  const defaultTitle=()=>({
    enabled:false,text:'',x:4,y:4,font:'',unit:'percent',size:3,color:'#ffffc0',bold:false,italic:false,
    outline:6.25,outlineColor:'#000000',shadow:0,shadowColor:'#000000'
  });
  function titlePixels(title,{width,height}){
    const size=Math.min(width,height)*title.size/100;
    return {size,outline:size*title.outline/100,shadow:size*title.shadow/100};
  }
  function relativeTitle(title,{width,height}){
    // Convert old projects only once, using their saved dimensions, before any resize.
    if(title.unit==='percent')return title;
    const percent=(value,base)=>Math.min(100,value*100/base);
    return {...title,unit:'percent',size:Math.max(.01,percent(title.size,Math.min(width,height))),
      outline:percent(title.outline,title.size),shadow:percent(title.shadow,title.size)};
  }
  function validateTitle(v){
    const text=(s,max)=>typeof s==='string'&&s.length<=max&&!/[\x00-\x1f]/.test(s);
    if(!v||typeof v!=='object'||Array.isArray(v)||!text(v.text,500)||!text(v.font,120)||
      ![v.enabled,v.bold,v.italic].every(b=>typeof b==='boolean')||
      ![v.x,v.y].every(n=>Number.isFinite(n)&&n>=0&&n<=100)||
      ![v.color,v.outlineColor,v.shadowColor].every(c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)))throw Error('INVALID_TITLE');
    if(v.unit===undefined){
      if(!integer(v.size)||v.size<1||v.size>1024||![v.outline,v.shadow].every(n=>integer(n)&&n>=0&&n<=64))throw Error('INVALID_TITLE');
    }else if(v.unit!=='percent'||!Number.isFinite(v.size)||v.size<.01||v.size>100||
      ![v.outline,v.shadow].every(n=>Number.isFinite(n)&&n>=0&&n<=100))throw Error('INVALID_TITLE');
  }
  function validateSettings(data){
    if(data.title!==undefined)validateTitle(data.title);
    validateFinishing(data);
    const r=data.exportRange;
    if(r!==undefined&&(!r||!['full','custom'].includes(r.mode)||![r.start,r.end].every(n=>Number.isFinite(n)&&n>=0&&n<=172800)||r.mode==='custom'&&r.end<=r.start))throw Error('INVALID_EXPORT_RANGE');
    if(!validSize(data.output)||!['contain','cover'].includes(data.framing))throw Error('INVALID_OUTPUT');
    if(data.outputMode!==undefined&&!['auto','fixed'].includes(data.outputMode))throw Error('INVALID_OUTPUT');
    if(data.prepOutput!==undefined&&!validSize(data.prepOutput))throw Error('INVALID_OUTPUT');
    const e=data.encoding;
    if(e?.fileNameMode!==undefined&&!['auto','custom'].includes(e.fileNameMode))throw Error('INVALID_OUTPUT');
    if(!e||!['auto','render'].includes(e.mode)||!['quantizer','variable','constant'].includes(e.rateControl)||!integer(e.quantizer)||e.quantizer<0||e.quantizer>51||!integer(e.bitrate)||e.bitrate<100000||e.bitrate>200000000||![128000,192000,256000,320000].includes(e.audioBitrate)||![0,24,25,30,50,60,24000/1001,30000/1001,60000/1001].includes(e.fps)||typeof e.fileName!=='string'||!e.fileName.trim()||e.fileName.length>120||/[<>:"/\\|?*\x00-\x1f]/.test(e.fileName)||/[. ]$/.test(e.fileName))throw Error('INVALID_OUTPUT');
  }
  const boundaryKey = (kind,a,b) => kind+':'+(kind==='overlap'?[a,b].sort():[a,b]).join(':');
  function validateBoundaryRules(rules,placements){
    if(!Array.isArray(rules)||rules.length>placements.length*2)throw Error('INVALID_PROJECT');
    const ids=new Set(placements.map(p=>p.id)),seen=new Set();
    for(const r of rules){
      if(!r||!['overlap','gap'].includes(r.kind)||!ids.has(r.aId)||!ids.has(r.bId)||r.aId===r.bId)throw Error('INVALID_PROJECT');
      const key=boundaryKey(r.kind,r.aId,r.bId);if(seen.has(key))throw Error('INVALID_PROJECT');seen.add(key);
      if(r.kind==='overlap'?![r.aId,r.bId].includes(r.preferredId):!['black','previous','next'].includes(r.fill))throw Error('INVALID_PROJECT');
    }
  }
  function validateTransitions(transitions,placements){
    if(!Array.isArray(transitions)||transitions.length>placements.length*2)throw Error('INVALID_PROJECT');
    const ids=new Set(placements.map(p=>p.id)),seen=new Set();
    for(const r of transitions){
      const key=r&&boundaryKey('transition',r.aId,r.bId);
      if(!r||!ids.has(r.aId)||!ids.has(r.bId)||r.aId===r.bId||seen.has(key)||!['fade','wipe','wipe_left','wipe_right','wipe_up','wipe_down','fade_blur','fade_white','fade_black','center_open'].includes(r.type)||!integer(r.frames)||r.frames<1||r.frames>100000)throw Error('INVALID_PROJECT');
      seen.add(key);
    }
  }
  class TimelineModel {
    constructor(prepOutput=defaultOutput()) {
      this.prepOutput={...prepOutput};this.outputMode='auto';this.output={...prepOutput};
      this.globalColor={};this.globalEnabled=true;this.outputZoom=100;
      this.sources=new Map();this.placements=[];this.boundaryRules=[];this.transitions=[];this.timeScale=1;this.fps=24;this.revision=0;this.globalStart=0;this.audioSync=0;this.quality='standard';this.framing='contain';this.encoding=defaultEncoding();this.exportRange=defaultRange();this.title=defaultTitle();this.musicDuration=0;
    }
    get musicStart(){return this.globalStart+this.audioSync;}
    get outputSize(){return this.output||defaultOutput();}
    get hasTitle(){return this.title.enabled&&!!this.title.text.trim();}
    get activePreset(){return effectivePreset(this.colorPreset);}
    get basicActive(){return this.globalEnabled&&Object.values(this.globalColor).some(Boolean);}
    get hasGlobalColor(){return this.basicActive||!!this.activePreset;}
    usesGlobalFor(p){return (!p.skipGlobal&&this.basicActive)||(p.presetOverride===undefined&&!!this.activePreset);}
    get usesGlobalColor(){return this.hasGlobalColor&&this.placements.some(p=>this.usesGlobalFor(p));}
    presetFor(p,hideGlobal=false){
      const look=p.presetOverride;
      if(look===undefined)return hideGlobal?null:this.activePreset;
      return effectivePreset(look);
    }
    get usesClipPreset(){return this.placements.some(p=>p.presetOverride&&this.presetFor(p));}
    setFinishing({globalColor=this.globalColor,globalEnabled=this.globalEnabled,outputZoom=this.outputZoom,colorPreset=this.colorPreset}){
      validateFinishing({globalColor,globalEnabled,outputZoom,colorPreset:colorPreset??undefined});
      this.colorPreset=copyPreset(colorPreset)??undefined;
      this.globalColor={...globalColor};this.globalEnabled=globalEnabled;this.outputZoom=outputZoom;
      // Color and framing do not move cuts. Reuse visibility runs during a slider drag.
      if(this.transitionCache?.revision===this.revision)this.transitionCache.revision++;
      this.revision++;
    }
    setTitle(changes){
      const next={...this.title,...changes};
      if(next.unit!=='percent')throw Error('INVALID_TITLE');
      validateTitle(next);
      this.title=next;this.revision++;
    }
    get outputFps(){return this.encoding.fps||this.fps;}
    exportFileName(music){
      const e=this.encoding;if(e.fileNameMode==='custom'||e.fileNameMode!=='auto'&&e.fileName!=='MV')return e.fileName;
      return (music?.name||'').replace(/\.[^.]+$/,'').replace(/[<>:"/\\|?*\x00-\x1f]/g,'_').trim().slice(0,120).replace(/[. ]+$/,'')||'MV';
    }
    get encoderOptions(){return{...this.outputSize,fps:this.outputFps,videoBitrateMode:this.encoding.rateControl,...(this.encoding.rateControl==='quantizer'?{videoQuantizer:this.encoding.quantizer}:{videoBitrate:this.encoding.bitrate})};}
    framingFor(p){return p.framing||this.framing;}
    configure(settings){
      const state=this.snapshot();
      if(settings.output)state.outputMode='fixed';
      this.restore({...state,...settings});
    }
    setFraming(id,framing){const items=clone(this.placements),p=items.find(p=>p.id===id);if(!p)throw Error('INVALID_PROJECT');if(framing==='project')delete p.framing;else p.framing=framing;this.commit(items);}
    get videoBitrate(){const {width,height}=this.outputSize;return Math.round(Math.min(60000000,Math.max(12000000,12000000*width*height*this.fps/(1280*720*30)))*(this.quality==='high'?1.5:1));}
    get durationTicks() { return this.placements.reduce((n,p)=>Math.max(n,p.startTick+p.durationTick),0); }
    get videoDuration() { return this.durationTicks/this.timeScale; }
    get duration() { return Math.max(this.videoDuration,this.musicDuration>0?this.musicStart+this.musicDuration:0); }
    get exportWindow(){const r=this.exportRange;return r.mode==='full'?{start:0,end:this.duration}:{start:r.start,end:r.end};}
    checkedExportWindow(){const r=this.exportWindow;if(r.start<0||r.end<=r.start||r.end>this.duration+1e-8)throw Error('INVALID_EXPORT_RANGE');return{...r,duration:r.end-r.start};}
    get fullDuration() { return this.placements.reduce((n,p)=>Math.max(n,this.fullEnd(p)),0)/this.timeScale; }
    sourceTicks(s,ticks) { return Math.round(ticks*this.timeScale/s.timeScale); }
    fullStart(p) { const s=this.sources.get(p.sourceId);return s.kind==='image'?p.startTick:p.startTick-this.sourceTicks(s,p.sourceInTick-s.inTick); }
    fullEnd(p) { const s=this.sources.get(p.sourceId);return s.kind==='image'?p.startTick+p.durationTick:this.fullStart(p)+this.sourceTicks(s,s.outTick-s.inTick); }
    register(sources) { for(const s of sources)this.sources.set(s.id,s); }
    ensureScale(s) {
      if(!integer(s.timeScale)||s.timeScale<=0||!integer(s.inTick)||!integer(s.outTick)||s.outTick<=s.inTick)throw Error('INVALID_PROJECT');
      // Images have no encoded media clock. Do not force their editable duration
      // units into the LCM of video clocks (e.g. 12288 and 24000 exceed the cap).
      const sourceScale=s.kind==='image'?(this.timeScale===1?600:this.timeScale):s.timeScale;
      const scale=this.timeScale/gcd(this.timeScale,sourceScale)*sourceScale;
      if(!integer(scale)||scale>1000000)throw Error('TIME_RESOLUTION');
      const factor=scale/this.timeScale;
      for(const p of this.placements){p.startTick*=factor;p.durationTick*=factor;}
      this.timeScale=scale;
      for(const p of this.placements){const source=this.sources.get(p.sourceId);if(source.kind==='image')p.durationTick=this.sourceTicks(source,p.sourceOutTick-p.sourceInTick);}
    }
    frameTick(seconds) { return Math.round(Math.round(seconds*this.fps)/this.fps*this.timeScale); }
    replacement(p,target){
      const source=this.sources.get(p.sourceId);
      if(!Number.isFinite(target.fps)||!Number.isFinite(source.fps)||Math.abs(source.fps-target.fps)>.001)throw Error('replaceFps');
      const convert=t=>{
        const offset=(t-source.inTick)*target.timeScale/source.timeScale;
        if(!integer(offset))throw Error('replaceClock');
        return target.inTick+offset;
      };
      const sourceInTick=convert(p.sourceInTick),sourceOutTick=convert(p.sourceOutTick);
      if(sourceOutTick>target.outTick)throw Error('replaceShort');
      return {sourceId:target.id,sourceInTick,sourceOutTick};
    }
    replacementState(changes){
      const state=this.snapshot(),old=this.timeScale;
      // Keep every timeline instant exact. Remove unused clock factors first
      // so a round trip between e.g. 12288 Hz and 24000 Hz remains possible.
      let divisor=old;
      for(const p of state.placements){
        divisor=gcd(divisor,gcd(p.startTick,p.durationTick));
        if(changes.has(p.id))Object.assign(p,changes.get(p.id));
      }
      let scale=old/divisor;
      for(const p of state.placements){
        const s=this.sources.get(p.sourceId);
        if(s.kind==='image')continue;
        scale=scale/gcd(scale,s.timeScale)*s.timeScale;
        if(scale>1000000)throw Error('TIME_RESOLUTION');
      }
      const factor=scale/(old/divisor);
      for(const p of state.placements){
        p.startTick=p.startTick/divisor*factor;
        p.durationTick=p.durationTick/divisor*factor;
        const s=this.sources.get(p.sourceId);
        if(s.kind==='image'&&p.durationTick!==Math.round((p.sourceOutTick-p.sourceInTick)*scale/s.timeScale))throw Error('replaceClock');
      }
      state.timeScale=scale;
      const draft=new TimelineModel();draft.sources=this.sources;draft.restore(state);
      return draft.snapshot();
    }
    sorted(items=this.placements) { return [...items].sort((a,b)=>this.fullStart(a)-this.fullStart(b)||a.priority-b.priority||a.id.localeCompare(b.id)); }
    validate(items=this.placements) {
      if(!integer(this.timeScale)||this.timeScale<1||this.timeScale>1000000||!Number.isFinite(this.fps)||this.fps<1||this.fps>240)throw Error('INVALID_PROJECT');
      const ids=new Set(),events=[];
      for(const p of items){
        const s=this.sources.get(p.sourceId);
        if(!s||s.kind==='audio'||typeof p.id!=='string'||!/^[\w-]{1,120}$/.test(p.id)||ids.has(p.id)||!integer(p.startTick)||!integer(p.durationTick)||!integer(p.sourceInTick)||!integer(p.sourceOutTick)||!integer(p.priority)||p.framing!==undefined&&!['contain','cover'].includes(p.framing))throw Error('INVALID_PROJECT');
        ids.add(p.id);
        validatePlacementColor(p);
        validateEffects(p.effects);
        if(s.kind!=='image'&&this.timeScale%s.timeScale!==0||p.startTick<0||p.sourceInTick<s.inTick||(s.kind!=='image'&&p.sourceOutTick>s.outTick)||p.sourceOutTick<=p.sourceInTick||p.durationTick<=0||p.durationTick!==this.sourceTicks(s,p.sourceOutTick-p.sourceInTick)||!integer(this.fullEnd(p)))throw Error('INVALID_PROJECT');
        events.push([Math.max(0,this.fullStart(p)),1],[this.fullEnd(p),-1]);
      }
      events.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
      let count=0;for(const [,change] of events){count+=change;if(count>2)throw Error('THREE_OVERLAP');}
      return true;
    }
    commit(items) {
      this.validate(items);
      const next=this.sorted(clone(items)),boundaries=this.boundaries(next),keys=new Set(boundaries.map(b=>b.key));
      const transitions=this.transitions.filter(r=>boundaries.some(b=>!b.hidden&&b.aId===r.aId&&b.bId===r.bId));
      this.checkTransitions(next,transitions);
      this.boundaryRules=this.boundaryRules.filter(r=>r.kind==='overlap'?boundaries.some(b=>b.kind==='overlap'&&[b.aId,b.bId].includes(r.aId)&&[b.aId,b.bId].includes(r.bId)):keys.has(boundaryKey(r.kind,r.aId,r.bId)));
      this.transitions=transitions;
      if(this.outputMode==='auto')this.output=automaticSize(next,this.sources,this.prepOutput);
      this.placements=next;this.revision++;
    }
    place(sourceId,seconds,length) {
      const s=this.sources.get(sourceId);if(!s||s.missing||s.error||!s.file)throw Error('MISSING_MEDIA');
      const oldScale=this.timeScale,oldItems=clone(this.placements),oldFps=this.fps,oldOutput=this.output;
      try{
        this.ensureScale(s);
        const start=seconds===undefined?Math.round(this.fullDuration*this.timeScale):this.frameTick(seconds);
        const out=s.kind==='image'?Math.max(1,Math.round((length??3)*this.fps)/this.fps*s.timeScale):s.outTick;
        const p={id:crypto.randomUUID(),sourceId,sourceInTick:s.inTick,sourceOutTick:Math.round(out),startTick:start,durationTick:this.sourceTicks(s,Math.round(out)-s.inTick),priority:Math.max(0,...this.placements.map(p=>p.priority))+1};
        if(p.startTick+p.durationTick<=0)throw Error('BEFORE_ZERO');
        this.cropZero(p);
        this.commit([...this.placements,p]);return p.id;
      }catch(e){this.timeScale=oldScale;this.placements=oldItems;this.fps=oldFps;this.output=oldOutput;throw e;}
    }
    cropZero(p){
      if(p.startTick>=0)return;
      const s=this.sources.get(p.sourceId),cut=Math.ceil(-p.startTick*s.timeScale/this.timeScale);
      p.sourceInTick+=cut;p.startTick+=this.sourceTicks(s,cut);p.durationTick=this.sourceTicks(s,p.sourceOutTick-p.sourceInTick);
      if(s.kind==='image'){p.sourceOutTick-=p.sourceInTick;p.sourceInTick=0;}
    }
    setAudioTiming(start,sync){
      if(!Number.isFinite(start)||start<0||!Number.isFinite(sync)||Math.abs(sync)>86400||start>86400)throw Error('INVALID_PROJECT');
      const before=this.snapshot();
      try{
        start=Math.round(start*this.fps)/this.fps;sync=Math.round(sync*this.fps)/this.fps;
        const delta=Math.round((start-this.globalStart)*this.timeScale),items=clone(this.placements),kept=[];
        for(const p of items){p.startTick+=delta;if(p.startTick+p.durationTick<=0)continue;this.cropZero(p);kept.push(p);}
        this.globalStart=start;this.audioSync=sync;
        // Cropping at zero can remove a boundary or its transition handle.
        const boundaries=this.boundaries(kept);
        this.transitions=this.transitions.filter(r=>boundaries.some(b=>b.aId===r.aId&&b.bId===r.bId));
        this.transitions=this.transitions.filter(r=>{try{this.checkTransitions(kept,[r]);return true;}catch{return false;}});
        this.commit(kept);
      }catch(e){this.restore(before);throw e;}
    }
    add(sources) { this.register(sources);for(const s of sources)this.place(s.id); }
    candidate(id,kind,value,base=this.placements) {
      const items=clone(base),p=items.find(p=>p.id===id);if(!p)throw Error('INVALID_PROJECT');
      const s=this.sources.get(p.sourceId),origin=this.fullStart(p);
      if(kind==='move')p.startTick=Math.max(-this.sourceTicks(s,p.sourceInTick-s.inTick),Math.round(value))+this.sourceTicks(s,p.sourceInTick-s.inTick);
      else if(kind==='swap'){
        const other=items.find(p=>p.id===value);if(!other||other===p)return items;
        const otherOrigin=this.fullStart(other),delta=otherOrigin-origin;p.startTick+=delta;other.startTick-=delta;
      }else if(s.kind==='image'&&(kind==='in'||kind==='out')){
        const minimum=Math.max(1,Math.round(s.timeScale/this.fps));
        if(kind==='in'){const cut=Math.max(-Math.round(p.startTick*s.timeScale/this.timeScale),Math.min(p.sourceOutTick-minimum,Math.round(value)));p.startTick+=this.sourceTicks(s,cut);p.sourceOutTick-=cut;}
        else p.sourceOutTick=Math.max(minimum,Math.round(value));
        p.durationTick=this.sourceTicks(s,p.sourceOutTick);
      }else if(kind==='in'||kind==='out'){
        const tick=Math.round(value),minimum=Math.max(1,Math.round(s.timeScale/this.fps));
        if(kind==='in')p.sourceInTick=Math.max(s.inTick,s.inTick+Math.ceil(-origin*s.timeScale/this.timeScale),Math.min(p.sourceOutTick-minimum,tick));
        else p.sourceOutTick=Math.min(s.outTick,Math.max(p.sourceInTick+minimum,tick));
        p.startTick=origin+this.sourceTicks(s,p.sourceInTick-s.inTick);p.durationTick=this.sourceTicks(s,p.sourceOutTick-p.sourceInTick);
      }else throw Error('INVALID_PROJECT');
      return items;
    }
    edit(id,kind,value) { this.commit(this.candidate(id,kind,value)); }
    canRollStills(b,a,c,items=this.placements){
      if(b.kind!=='cut'||b.hidden||!a||!c||a.startTick+a.durationTick!==b.startTick||c.startTick!==b.startTick)return false;
      if(![a,c].every(p=>this.sources.get(p.sourceId)?.kind==='image'))return false;
      // An insert over another full clip is not a simple two-still junction.
      return !items.some(p=>p!==a&&p!==c&&this.fullStart(p)<b.startTick&&this.fullEnd(p)>b.startTick);
    }
    stillRollRange(key){
      const b=this.displayBoundaries().find(edge=>edge.key===key);
      const a=this.placements.find(p=>p.id===b?.aId),c=this.placements.find(p=>p.id===b?.bId);
      if(!b||!this.canRollStills(b,a,c))throw Error('INVALID_BOUNDARY');
      const unit=this.timeScale/this.fps,at=b.startTick,half=(b.transition?.frames||0)*unit/2;
      let left=a.startTick,right=c.startTick+c.durationTick;
      // Keep the outer ends, any other clip handles, and neighboring effects fixed.
      for(const p of this.placements){
        if(p===a||p===c)continue;
        if(this.fullEnd(p)<=at)left=Math.max(left,this.fullEnd(p));
        if(this.fullStart(p)>=at)right=Math.min(right,this.fullStart(p));
      }
      let min=left+Math.max(unit,half),max=right-Math.max(unit,half);
      for(const r of this.transitionRegions()){
        if(r.key===key)continue;
        if(r.center*this.timeScale<at)min=Math.max(min,r.to*this.timeScale+half);
        else max=Math.min(max,r.from*this.timeScale-half);
      }
      return {a,c,at,min:Math.min(0,Math.ceil((min-at)/unit-1e-7)),max:Math.max(0,Math.floor((max-at)/unit+1e-7))};
    }
    rollStills(range,frames){
      const {a,c,at,min,max}=range;
      const delta=Math.max(min,Math.min(max,Math.round(frames)));
      if(!delta)return this.placements;
      // Measure from the original cut on every move. A still has no hidden handles.
      const tick=at+Math.round(delta*this.timeScale/this.fps);
      const resize=(p,startTick,endTick)=>{
        const s=this.sources.get(p.sourceId),durationTick=endTick-startTick;
        const length=Math.round(durationTick*s.timeScale/this.timeScale);
        if(length<=0||this.sourceTicks(s,length)!==durationTick)throw Error('spliceConflict');
        return {...p,startTick,durationTick,sourceOutTick:p.sourceInTick+length};
      };
      return this.placements.map(p=>p===a?resize(a,a.startTick,tick):p===c?resize(c,tick,c.startTick+c.durationTick):p);
    }
    spliceSide(b){
      // On A-B-A keep both parts of the background. Only B owns this edge.
      if(!b.innerId)return 'both';
      const inner=this.placements.find(p=>p.id===b.innerId);
      const outer=this.placements.find(p=>p.id===(b.innerId===b.aId?b.bId:b.aId));
      return outer.startTick<inner.startTick&&outer.startTick+outer.durationTick>inner.startTick+inner.durationTick
        ?(b.innerId===b.aId?'before':'after'):'both';
    }
    spliceAt(key,seconds,side='both'){
      const b=this.displayBoundaries().find(edge=>edge.key===key);
      if(!b||!['both','before','after'].includes(side)||!Number.isFinite(seconds))throw Error('INVALID_BOUNDARY');
      const at=this.frameTick(seconds),inside=this.spliceSide(b);
      if(inside!=='both'&&side!=='both'&&side!==inside)throw Error('spliceBackground');
      const mode=side==='both'?inside:side;
      let items=this.placements;
      // Build both trims against one draft. Committing the first edge alone
      // could temporarily hide the boundary and erase its transition.
      for(const [id,edge,which] of [[b.aId,'out','before'],[b.bId,'in','after']]){
        if(mode!=='both'&&mode!==which)continue;
        const p=items.find(p=>p.id===id),s=this.sources.get(p.sourceId);
        const local=(at-this.fullStart(p))*s.timeScale/this.timeScale;
        items=this.candidate(id,edge,s.inTick+local,items);
        const trimmed=items.find(q=>q.id===id);
        const tick=trimmed.startTick+(edge==='out'?trimmed.durationTick:0);
        if(tick!==at)throw Error(edge==='out'?'spliceBeforeRange':'spliceAfterRange');
      }
      const visible=this.displayBoundaries(items);
      const edge=visible.find(r=>r.aId===b.aId&&r.bId===b.bId);
      if(!edge||side==='both'&&(edge.startTick!==at||edge.endTick!==at))throw Error('spliceConflict');
      if(this.transitions.some(t=>!visible.some(r=>r.aId===t.aId&&r.bId===t.bId)))throw Error('spliceConflict');
      this.commit(items);
      return at/this.timeScale;
    }
    move(id,index) { const items=this.sorted(),target=items[Math.max(0,Math.min(items.length-1,index))];if(target)this.edit(id,'swap',target.id); }
    remove(id) { this.commit(this.placements.filter(p=>p.id!==id)); }
    clearTimeline(){
      this.commit([]);
      this.timeScale=1;
      this.globalStart=this.audioSync=this.musicDuration=0;
      this.exportRange=defaultRange();
    }
    promote(id) { const items=clone(this.placements),p=items.find(p=>p.id===id);if(p){const previous=this.boundaryRules;try{p.priority=Math.max(...items.map(x=>x.priority))+1;this.boundaryRules=this.boundaryRules.filter(r=>r.kind!=='overlap'||r.aId!==id&&r.bId!==id);this.commit(items);}catch(e){this.boundaryRules=previous;throw e;}} }
    rawAt(time,items=this.placements) {
      const tick=time*this.timeScale;
      const active=items.filter(p=>tick>=p.startTick-1e-7&&tick<p.startTick+p.durationTick-1e-7).sort((a,b)=>b.priority-a.priority||a.id.localeCompare(b.id));
      if(active.length===2&&this.transitions.some(r=>active.some(p=>p.id===r.aId)&&active.some(p=>p.id===r.bId))){
        const [a,b]=active,contains=(a,b)=>a.startTick<=b.startTick&&a.startTick+a.durationTick>=b.startTick+b.durationTick&&(a.startTick<b.startTick||a.durationTick>b.durationTick);
        if(contains(a,b))return b;if(contains(b,a))return a;
      }
      if(active.length===2){const key=boundaryKey('overlap',active[0].id,active[1].id),rule=this.boundaryRules.find(r=>boundaryKey(r.kind,r.aId,r.bId)===key);if(rule)return active.find(p=>p.id===rule.preferredId);}
      return active[0]||null;
    }
    at(time,items=this.placements) {
      const actual=this.rawAt(time,items);if(actual)return actual;
      const end=items.reduce((n,p)=>Math.max(n,p.startTick+p.durationTick),0)/this.timeScale;
      if(end>0&&this.musicDuration>0&&time>=end&&time<this.musicStart+this.musicDuration)return this.rawAt(end-Math.min(1e-6,.5/this.timeScale),items);
      // Cache derived gaps for repeated preview/export frames. Draft arrays have
      // distinct identity, so modal/drag candidates cannot reuse stale geometry.
      const cache=this.boundaryCache;
      if(!cache||cache.revision!==this.revision||cache.items!==items||cache.rules!==this.boundaryRules)this.boundaryCache={revision:this.revision,items,rules:this.boundaryRules,gaps:this.boundaries(items).filter(b=>b.kind==='gap'&&b.fill!=='black')};
      const tick=time*this.timeScale,gap=this.boundaryCache.gaps.find(b=>tick>=b.startTick&&tick<b.endTick);
      return gap?items.find(p=>p.id===(gap.fill==='previous'?gap.aId:gap.bId)):null;
    }
    sourceTime(p,time) {
      const s=this.sources.get(p.sourceId);if(s.kind==='image')return 0;const value=p.sourceInTick/s.timeScale+time-p.startTick/this.timeScale;
      // Outside the active range, at() only returns a configured gap's endpoint.
      return Math.max(p.sourceInTick/s.timeScale,Math.min(value,p.sourceOutTick/s.timeScale-Math.min(1e-6,.5/s.timeScale)));
    }
    fullSourceTime(p,time,side){
      const s=this.sources.get(p.sourceId);if(s.kind==='image')return 0;const local=s.inTick/s.timeScale+time-this.fullStart(p)/this.timeScale;
      const first=s.inTick/s.timeScale,last=s.outTick/s.timeScale-Math.min(1e-6,.5/s.timeScale);
      // Missing transition handles are role-specific, even for a very long effect:
      // outgoing always holds its last frame, incoming always holds its first.
      if(local<first||local>=s.outTick/s.timeScale)return side==='previous'?last:first;
      return Math.min(local,last);
    }
    transitionRegions(items=this.placements,settings=this.transitions){
      return this.boundaries(items).filter(b=>!b.hidden).flatMap(b=>{
        const effect=settings.find(r=>r.aId===b.aId&&r.bId===b.bId);if(!effect)return [];
        const center=(b.startTick+b.endTick)/2/this.timeScale,half=effect.frames/this.fps/2,start=center-half,end=center+half;
        return[{...effect,key:b.key,center,start,end,from:Math.min(start,b.startTick/this.timeScale),to:Math.max(end,b.endTick/this.timeScale)}];
      });
    }
    checkTransitions(items=this.placements,settings=this.transitions){
      validateTransitions(settings,items);const regions=this.transitionRegions(items,settings),visible=this.segments(items);
      for(const r of regions){
        // Only an actually displayed third clip conflicts. A long background A
        // hidden by adjacent inserts B/C is not a third layer in their transition.
        if(visible.some(s=>s.id&&s.id!==r.aId&&s.id!==r.bId&&s.startTick/this.timeScale<r.to-1e-9&&s.endTick/this.timeScale>r.from+1e-9))throw Error('TRANSITION_CONFLICT');
        const duration=items.reduce((end,p)=>Math.max(end,p.startTick+p.durationTick),0)/this.timeScale;
        if(r.start<-1e-9||r.end>duration+1e-9)throw Error('TRANSITION_OUTSIDE');
      }
      const sorted=[...regions].sort((a,b)=>a.from-b.from);
      for(let i=1;i<sorted.length;i++)if(sorted[i].from<sorted[i-1].to-1e-9)throw Error('TRANSITION_CONFLICT');
      return regions;
    }
    renderCache(){
      const cache=this.transitionCache;
      if(!cache||cache.revision!==this.revision||cache.items!==this.placements||cache.transitions!==this.transitions||cache.rules!==this.boundaryRules)
        this.transitionCache={revision:this.revision,items:this.placements,transitions:this.transitions,rules:this.boundaryRules,regions:this.transitionRegions()};
      return this.transitionCache;
    }
    renderAt(time){
      const effect=this.renderCache().regions.find(r=>time>=r.from&&time<r.to);
      if(effect){
        const a=this.placements.find(p=>p.id===effect.aId),b=this.placements.find(p=>p.id===effect.bId);
        if(time<effect.start)return{layers:[{p:a,time:this.sourceTime(a,time)}]};
        if(time>=effect.end)return{layers:[{p:b,time:this.sourceTime(b,time)}]};
        const mix=Math.max(0,Math.min(1,(time-effect.start)/(effect.end-effect.start)));
        if(effect.type==='fade_white'||effect.type==='fade_black'){
          // A gap midpoint can fall between sampled frames. Give the nearest
          // frame full white/black, including one-frame transitions.
          const delta=(time-effect.center)*this.fps;
          const dip=delta>=-.5-1e-8&&delta<.5-1e-8?1:1-Math.abs(2*mix-1);
          // Only one picture contributes, so decode and grade just that side.
          const p=time<effect.center?a:b;
          return {type:effect.type,dip,layers:[{p,time:this.fullSourceTime(p,time,p===a?'previous':'next')}]};
        }
        return{type:effect.type,mix,layers:[{p:a,time:this.fullSourceTime(a,time,'previous')},{p:b,time:this.fullSourceTime(b,time,'next')}]};
      }
      const p=this.at(time);return{layers:p?[{p,time:this.sourceTime(p,time)}]:[]};
    }
    // Navigation follows the painted image, including held frames. Split only
    // where the dominant layer can change, then join adjacent runs of one ID.
    navigationAt(time){
      const cache=this.renderCache();
      if(!cache.runs){
        const points=new Set([0]);
        for(const p of this.placements){
          points.add(p.startTick/this.timeScale);
          points.add((p.startTick+p.durationTick)/this.timeScale);
        }
        for(const effect of cache.regions){
          points.add(effect.from);points.add(effect.center);points.add(effect.to);
        }
        const edges=[...points].sort((a,b)=>a-b),runs=[];
        for(let i=0;i<edges.length-1;i++){
          const start=edges[i],plan=this.renderAt((start+edges[i+1])/2);
          const id=plan.layers[plan.mix>=.5?1:0]?.p.id??null;
          if(runs.at(-1)?.id!==id)runs.push({id,start});
        }
        cache.runs=runs;
      }
      const runs=cache.runs;
      const index=runs.findLastIndex(r=>r.start<=time+1e-10);
      const id=runs[index]?.id??null;
      const neighbor=step=>{
        for(let i=index+step;runs[i];i+=step)if(runs[i].id&&runs[i].id!==id)return runs[i];
        return null;
      };
      return {id,previous:neighbor(-1),next:neighbor(1)};
    }
    previousFor(id,time){
      // A cut-in can split a single placement into two visible runs. Prefer
      // the run at the cursor, or the nearest run of the selected placement.
      const nav=this.navigationAt(time);
      if(nav.id===id)return nav.previous;
      const runs=this.renderCache().runs;
      let best=null,distance=Infinity;
      for(let i=0;i<runs.length;i++){
        if(runs[i].id!==id)continue;
        const delta=Math.max(0,runs[i].start-time,time-(runs[i+1]?.start??this.duration));
        if(delta<distance){best=runs[i];distance=delta;}
      }
      return best?this.navigationAt(best.start).previous:null;
    }
    segments(items=this.placements) {
      const boundaries=[...new Set([0,...items.flatMap(p=>[p.startTick,p.startTick+p.durationTick])])].sort((a,b)=>a-b),segments=[];
      for(let i=0;i<boundaries.length-1;i++){
        const start=boundaries[i],end=boundaries[i+1],p=this.rawAt((start+end)/2/this.timeScale,items),id=p?.id||null;
        if(segments.length&&segments.at(-1).id===id)segments.at(-1).endTick=end;
        else segments.push({id,startTick:start,endTick:end});
      }
      return segments;
    }
    boundaries(items=this.placements){
      const result=[],ordered=[...items].sort((a,b)=>this.fullStart(a)-this.fullStart(b)||a.id.localeCompare(b.id));
      const order=new Map(ordered.map((p,i)=>[p.id,i])),overlaps=new Set();let active=[];
      for(const p of [...items].sort((a,b)=>a.startTick-b.startTick||order.get(a.id)-order.get(b.id))){
        active=active.filter(q=>q.startTick+q.durationTick>p.startTick);
        for(const q of active){
          const [a,b]=order.get(q.id)<order.get(p.id)?[q,p]:[p,q],startTick=Math.max(a.startTick,b.startTick),endTick=Math.min(a.startTick+a.durationTick,b.startTick+b.durationTick),key=boundaryKey('overlap',a.id,b.id);
          overlaps.add(key);
          const preferredId=this.rawAt((startTick+endTick)/2/this.timeScale,[a,b]).id,ae=a.startTick+a.durationTick,be=b.startTick+b.durationTick;
          const outer=a.startTick<=b.startTick&&ae>=be?a:b.startTick<=a.startTick&&be>=ae?b:null,inner=outer&&(outer===a?b:a);
          if(outer&&(outer.startTick<inner.startTick||outer.startTick+outer.durationTick>inner.startTick+inner.durationTick)){
            const edge=(from,to,at)=>result.push({key:boundaryKey('overlap',a.id,b.id)+':'+from.id+'>'+to.id,kind:'overlap',aId:from.id,bId:to.id,startTick:at,endTick:at,overlapStartTick:startTick,overlapEndTick:endTick,innerId:inner.id,preferredId});
            if(outer.startTick<inner.startTick)edge(outer,inner,inner.startTick);
            if(outer.startTick+outer.durationTick>inner.startTick+inner.durationTick)edge(inner,outer,inner.startTick+inner.durationTick);
          }else result.push({key,kind:'overlap',aId:a.id,bId:b.id,startTick,endTick,preferredId});
        }active.push(p);
      }
      const segments=this.segments(items);
      for(let i=0;i<segments.length;i++){
        const s=segments[i],prev=segments[i-1],next=segments[i+1];
        if(!s.id&&prev?.id&&next?.id){
          const key=boundaryKey('gap',prev.id,next.id),rule=this.boundaryRules.find(r=>boundaryKey(r.kind,r.aId,r.bId)===key);
          result.push({key,kind:'gap',aId:prev.id,bId:next.id,startTick:s.startTick,endTick:s.endTick,fill:rule?.fill||'previous'});
        }else if(s.id&&next?.id&&!overlaps.has(boundaryKey('overlap',s.id,next.id))){
          result.push({key:boundaryKey('cut',s.id,next.id),kind:'cut',aId:s.id,bId:next.id,startTick:s.endTick,endTick:s.endTick});
        }
      }
      // Pair overlap geometry is retained for priority settings, but the timeline
      // and effects follow actual changes in the selected image. A one-frame
      // overhang must not turn an insert's entire length into a transition.
      const switches=segments.slice(0,-1).flatMap((s,i)=>{
        const next=segments[i+1];return s.id&&next.id&&s.id!==next.id?[{aId:s.id,bId:next.id,at:s.endTick}]:[];
      });
      const resolved=result.map(b=>{
        if(b.kind!=='overlap')return b;
        const change=switches.find(s=>b.innerId?s.aId===b.aId&&s.bId===b.bId:[s.aId,s.bId].includes(b.aId)&&[s.aId,s.bId].includes(b.bId));
        const overlapStartTick=b.overlapStartTick??b.startTick,overlapEndTick=b.overlapEndTick??b.endTick;
        return change?{...b,aId:change.aId,bId:change.bId,startTick:change.at,endTick:change.at,overlapStartTick,overlapEndTick,hidden:false}:{...b,overlapStartTick,overlapEndTick,hidden:true};
      });
      return resolved.sort((a,b)=>a.startTick-b.startTick||a.endTick-b.endTick||a.key.localeCompare(b.key)).map(b=>({...b,transition:this.transitions.find(r=>r.aId===b.aId&&r.bId===b.bId)}));
    }
    setTransition(key,type,frames=8){
      const b=this.boundaries().find(b=>b.key===key);if(!b||b.hidden&&type!=='none')throw Error('INVALID_BOUNDARY');
      const previous=this.transitions;
      const previousRules=this.boundaryRules;
      try{this.transitions=this.transitions.filter(r=>r.aId!==b.aId||r.bId!==b.bId);if(type!=='none'){this.transitions.push({aId:b.aId,bId:b.bId,type,frames});if(b.innerId){this.boundaryRules=this.boundaryRules.filter(r=>r.kind!=='overlap'||boundaryKey(r.kind,r.aId,r.bId)!==boundaryKey('overlap',b.aId,b.bId));this.boundaryRules.push({kind:'overlap',aId:b.aId,bId:b.bId,preferredId:b.innerId});}}this.commit(this.placements);}
      catch(e){this.transitions=previous;this.boundaryRules=previousRules;throw e;}
    }
    displayBoundaries(items=this.placements){
      return this.boundaries(items).filter(b=>!b.hidden);
    }
    setBoundary(key,value){
      const b=this.boundaries().find(b=>b.key===key);if(!b||b.kind==='cut')throw Error('INVALID_BOUNDARY');
      if(b.kind==='overlap'?![b.aId,b.bId].includes(value):!['black','previous','next'].includes(value))throw Error('INVALID_BOUNDARY');
      const previous=this.boundaryRules;
      try{
        this.boundaryRules=this.boundaryRules.filter(r=>boundaryKey(r.kind,r.aId,r.bId)!==boundaryKey(b.kind,b.aId,b.bId));
        this.boundaryRules.push({kind:b.kind,aId:b.aId,bId:b.bId,...(b.kind==='overlap'?{preferredId:value}:{fill:value})});
        // Changing overlap priority can change which visible clips border a gap.
        this.commit(this.placements);
      }catch(e){this.boundaryRules=previous;throw e;}
    }
    clipRanges(p,items=this.placements,segments=this.segments(items)) {
      const start=Math.max(0,this.fullStart(p)),end=this.fullEnd(p),activeEnd=p.startTick+p.durationTick;
      return{start,end,cut:[[start,p.startTick],[activeEnd,end]].filter(([a,b])=>b>a),
        covered:segments.filter(s=>s.id!==p.id).map(s=>[Math.max(p.startTick,s.startTick),Math.min(activeEnd,s.endTick)]).filter(([a,b])=>b>a)};
    }
    lanes(items=this.placements,preferId=null) {
      const rows=new Map(),ends=[-Infinity,-Infinity];
      for(const p of this.sorted(items)){
        const start=this.fullStart(p),row=ends[0]<=start?0:1;rows.set(p.id,row);ends[row]=Math.max(ends[row],this.fullEnd(p));
      }
      const selected=items.find(p=>p.id===preferId);
      if(selected&&rows.get(preferId)===0){
        const component=new Set([preferId]);let changed=true;
        while(changed){changed=false;for(const a of items)if(component.has(a.id))for(const b of items)if(!component.has(b.id)&&this.fullStart(a)<this.fullEnd(b)&&this.fullStart(b)<this.fullEnd(a)){component.add(b.id);changed=true;}}
        if(component.size>1)for(const id of component)rows.set(id,1-rows.get(id));
      }
      return rows;
    }
    exportClips() {
      this.validate();if(this.hasTitle||this.usesGlobalColor||this.usesClipPreset||this.outputZoom!==100||this.transitions.length||this.placements.some(p=>p.effects||Object.values(p.color||{}).some(Boolean)))throw Error('UNSUPPORTED_TIMELINE');let expected=0;
      return [...this.placements].sort((a,b)=>a.startTick-b.startTick).map(p=>{
        const s=this.sources.get(p.sourceId);
        if(!s.file||s.missing||s.error)throw Error('MISSING_MEDIA');
        if(s.kind!=='video'||s.width&&(s.width!==this.outputSize.width||s.height!==this.outputSize.height)||Math.abs((s.fps||this.fps)-this.outputFps)>.001||p.startTick!==expected||p.sourceInTick!==s.inTick||p.sourceOutTick!==s.outTick)throw Error('UNSUPPORTED_TIMELINE');
        expected+=p.durationTick;return{sourceId:s.id,placementId:p.id,file:s.file};
      });
    }
    copyReason(){
      if(this.encoding.mode==='render')return 'reasonForced';
      if(this.hasTitle)return 'reasonTitle';
      if(this.usesGlobalColor)return 'reasonGlobalColor';
      if(this.usesClipPreset)return 'reasonClipPreset';
      if(this.outputZoom!==100)return 'reasonZoom';
      const range=this.exportWindow;if(range.start!==0||Math.abs(range.end-this.videoDuration)>1e-8)return this.exportRange.mode==='custom'?'reasonRange':'reasonTail';
      if(this.placements.some(p=>p.effects))return 'reasonEffects';
      if(this.placements.some(p=>Object.values(p.color||{}).some(Boolean)))return 'reasonColor';
      if(this.placements.some(p=>{const s=this.sources.get(p.sourceId);return s.kind==='image';}))return 'reasonImage';
      if(this.placements.some(p=>{const s=this.sources.get(p.sourceId);return s.width&&(s.width!==this.outputSize.width||s.height!==this.outputSize.height);}))return 'reasonSize';
      if(this.placements.some(p=>Math.abs((this.sources.get(p.sourceId).fps||this.fps)-this.outputFps)>.001))return 'reasonFps';
      try{this.exportClips();return this.placements.length?'':'reasonEmpty';}catch{return 'reasonEdit';}
    }
    isCopy() { return !this.copyReason(); }
    snapshot() { return{timeScale:this.timeScale,fps:this.fps,globalStart:this.globalStart,audioSync:this.audioSync,quality:this.quality,outputMode:this.outputMode,prepOutput:{...this.prepOutput},output:{...this.outputSize},framing:this.framing,encoding:{...this.encoding},exportRange:{...this.exportRange},title:{...this.title},
      globalColor:{...this.globalColor},globalEnabled:this.globalEnabled,outputZoom:this.outputZoom,
      ...(this.colorPreset?{colorPreset:copyPreset(this.colorPreset)}:{}),
      placements:clone(this.placements),boundaryRules:clone(this.boundaryRules),transitions:clone(this.transitions)}; }
    restoreForOpen(data){
      // Old saves centered ordinary overlaps on their midpoint. Recenter them
      // on visible switches; report effects that no longer have a valid span.
      const before=this.snapshot();
      try{
        validateTransitions(data.transitions??[],data.placements);
        this.restore({...data,transitions:[]});const base=this.snapshot(),kept=[],dropped=[];
        for(const saved of data.transitions??[]){
          const boundaries=this.boundaries(),boundary=boundaries.find(b=>b.aId===saved.aId&&b.bId===saved.bId)||boundaries.find(b=>b.kind==='overlap'&&!b.innerId&&b.aId===saved.bId&&b.bId===saved.aId);
          if(!boundary)throw Error('INVALID_PROJECT');
          const r={...saved,aId:boundary.aId,bId:boundary.bId};
          if(boundary.hidden){dropped.push({...r,reason:'boundaryNoSwitch'});continue;}
          try{this.restore({...base,transitions:[...kept,r]});kept.push(r);}
          catch(e){if(!['TRANSITION_CONFLICT','TRANSITION_OUTSIDE'].includes(e.message))throw e;dropped.push({...r,reason:e.message});}
        }
        return dropped;
      }catch(e){this.restore(before);throw e;}
    }
    restore(data) {
      const previous=this.snapshot();
      try{
        // Projects saved before automatic resolution keep their exact canvas.
        this.outputMode=data.outputMode===undefined?'fixed':data.outputMode;
        if(data.prepOutput!==undefined)this.prepOutput={...data.prepOutput};
        this.timeScale=data.timeScale;this.fps=data.fps;this.globalStart=data.globalStart??0;this.audioSync=data.audioSync??0;this.output=data.output?{...data.output}:null;this.quality=data.quality??'standard';if(!['standard','high'].includes(this.quality))throw Error('INVALID_PROJECT');
        if(!Number.isFinite(this.globalStart)||this.globalStart<0||this.globalStart>86400||!Number.isFinite(this.audioSync)||Math.abs(this.audioSync)>86400||this.output&&!['width','height'].every(k=>integer(this.output[k])&&this.output[k]>0&&this.output[k]<=16384))throw Error('INVALID_PROJECT');
        if(!this.output){const s=this.sources.get(data.placements.find(p=>this.sources.get(p.sourceId)?.kind==='video')?.sourceId);if(s?.width&&s?.height)this.output={width:s.width,height:s.height};}
        // Preserve the historical fallback for older projects with no canvas or video.
        this.output??={width:1920,height:1080};this.framing=data.framing??'contain';
        // Older browser projects retain their bitrate-based export quality.
        this.encoding=data.encoding?{...data.encoding}:{...defaultEncoding(),rateControl:'variable',bitrate:this.videoBitrate,audioBitrate:192000};this.exportRange=data.exportRange===undefined?defaultRange():{...data.exportRange};
        this.title=data.title===undefined?defaultTitle():{...data.title};
        validateFinishing(data);
        this.globalColor={...data.globalColor};this.globalEnabled=data.globalEnabled??true;this.outputZoom=data.outputZoom??100;
        validateSettings(this);
        this.title=relativeTitle(this.title,this.outputSize);
        this.validate(data.placements);
        const rules=data.boundaryRules===undefined?[]:data.boundaryRules;
        validateBoundaryRules(rules,data.placements);this.boundaryRules=clone(rules);
        const transitions=data.transitions===undefined?[]:data.transitions;validateTransitions(transitions,data.placements);this.transitions=clone(transitions);
        const keys=new Set(this.boundaries(data.placements).map(b=>b.key));
        if(this.boundaryRules.some(r=>r.kind==='overlap'?!this.boundaries(data.placements).some(b=>b.kind==='overlap'&&[b.aId,b.bId].includes(r.aId)&&[b.aId,b.bId].includes(r.bId)):!keys.has(boundaryKey(r.kind,r.aId,r.bId))))throw Error('INVALID_PROJECT');
        if(this.transitionRegions(data.placements).length!==this.transitions.length)throw Error('INVALID_PROJECT');
        this.commit(data.placements);
        this.colorPreset=copyPreset(data.colorPreset);
      }
      catch(e){Object.assign(this,previous);throw e;}
    }
  }
  const timeToPx = (time, pixelsPerSecond) => time * pixelsPerSecond;
  const pxToTime = (px, pixelsPerSecond) => px / pixelsPerSecond;
  root.MVModel = { TimelineModel, timeToPx, pxToTime, validateBoundaryRules, validateTransitions, validateSettings, validateColor, colorLimits, presetGroups, presetIds, titlePixels, temperatureGain:.003,
    effectKeys,cameraLimits,maxEffectFrames,validateEffects,effectWindow,effectLengths,effectsAt,validatePlacementColor };
})(globalThis);
