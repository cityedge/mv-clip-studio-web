/* Offline CPU scaling in a disposable worker; media stays streamed on the UI side. */
(() => {
  const abort=signal=>{if(signal?.aborted)throw new DOMException('Cancelled','AbortError');};
  const size=(w,h,mode)=>mode==='2x'?{width:w*2,height:h*2}:mode==='1080p'?{width:1920,height:1080}:mode==='720p'?{width:1280,height:720}:(()=>{throw Error('UPSCALE_SETTINGS');})();
  async function inspect(file,signal){
    const input=await BrowserMediaIO.openMedia(file,{signal});
    try{const {tracks}=await input.probe({signal}),videos=tracks.filter(t=>t.video),audios=tracks.filter(t=>t.audio),v=videos[0],fps=v?.video.averageFrameRate;
      if(videos.length!==1||audios.length>1||!v.packetCount||!Number.isFinite(fps)||fps<1||fps>240||v.startTime<0||v.video.cadence==='variable')throw Error('UPSCALE_CFR');
      const {width,height}=v.video;if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<=0||height<=0)throw Error('UPSCALE_CFR');
      return{width,height,fps,count:v.packetCount,base:v.startTime,videoId:v.id,audio:audios[0]?.audio,duration:v.packetCount/fps};
    }finally{input.close();}
  }
  class Scaler{
    constructor(info,sharpness,signal){
      abort(signal);
      this.signal=signal;
      const code=MVCpuVideo2xSource+'\nlet scaler;onmessage=e=>{try{const d=e.data;if(d.init){scaler=CpuVideo2x.create(d.width,d.height,{sharpness:d.sharpness});postMessage({ready:true});}else{const output=scaler.scale(new Uint8ClampedArray(d.pixels)).slice();postMessage({pixels:output.buffer},[output.buffer]);}}catch(e){postMessage({error:String(e.message||e)});}};';
      const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));try{this.worker=new Worker(url);}finally{URL.revokeObjectURL(url);}
      this.worker.onmessage=e=>{const pending=this.pending;this.pending=null;if(e.data.error)pending?.reject(Error('UPSCALE_FAILED'));else pending?.resolve(e.data);};
      this.worker.onerror=()=>{this.pending?.reject(Error('UPSCALE_FAILED'));this.pending=null;};
      this.cancel=()=>{this.pending?.reject(new DOMException('Cancelled','AbortError'));this.pending=null;this.worker.terminate();};signal?.addEventListener('abort',this.cancel,{once:true});
      this.ready=this.send({init:true,...info,sharpness});
    }
    send(value,transfer=[]){abort(this.signal);return new Promise((resolve,reject)=>{this.pending={resolve,reject};this.worker.postMessage(value,transfer);});}
    async scale(pixels){await this.ready;return new Uint8ClampedArray((await this.send({pixels:pixels.buffer},[pixels.buffer])).pixels);}
    close(){this.signal?.removeEventListener('abort',this.cancel);this.cancel();}
  }
  function encoding(settings={}){
    const s={rateControl:'quantizer',quantizer:20,bitrate:12000000,audioMode:'copy',audioBitrate:192000,...settings};
    if(!['quantizer','variable','constant'].includes(s.rateControl)||!['copy','aac'].includes(s.audioMode)||(s.rateControl==='quantizer'?(!Number.isInteger(s.quantizer)||s.quantizer<0||s.quantizer>51):(!Number.isSafeInteger(s.bitrate)||s.bitrate<100000||s.bitrate>200000000))||(s.audioMode==='aac'&&![128000,192000,256000,320000].includes(s.audioBitrate)))throw Error('UPSCALE_SETTINGS');
    return s;
  }
  async function prepare(file,mode,sharpness,signal,settings={}){
    if(!Number.isFinite(sharpness)||sharpness<0||sharpness>4)throw Error('UPSCALE_SETTINGS');
    const info=await inspect(file,signal),output=size(info.width,info.height,mode);
    // Bound working buffers before allocating fourfold RGBA planes.
    if(info.width*info.height>8388608||output.width>16384||output.height>16384)throw Error('RESOURCE_LIMIT');
    const config=encoding(settings),options={...output,fps:info.fps,videoBitrateMode:config.rateControl,...(config.rateControl==='quantizer'?{videoQuantizer:config.quantizer}:{videoBitrate:config.bitrate})};
    if(!(await BrowserMediaIO.getCapabilities(options)).h264Encode)throw Error('OUTPUT_UNSUPPORTED');abort(signal);
    let audioCopy;if(info.audio&&config.audioMode==='copy'){if(Math.abs(info.base)>1e-7)throw Error('UPSCALE_AUDIO_COPY');audioCopy=await MVAudioCopy.inspect(file,signal);}
    if(info.audio&&config.audioMode==='aac')await BrowserMediaIO.enableAacFallback({sampleRate:info.audio.sampleRate,channels:info.audio.channels,audioBitrate:config.audioBitrate});abort(signal);
    return{info,output,options,sharpness,config,audioCopy};
  }
  async function run(file,prepared,{signal,target,onProgress}){
    const {info,output,options,sharpness,config}=prepared,audio=info.audio&&config.audioMode==='aac'?info.audio:null,canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
    const src=canvas(info.width,info.height),ctx=src.getContext('2d',{willReadFrequently:true}),scaled=canvas(info.width*2,info.height*2),scaledCtx=scaled.getContext('2d'),result=canvas(output.width,output.height),out=result.getContext('2d');
    let input,sound,pcm,writer,worker,block,audioAt=0,success=false;
    try{
      worker=new Scaler(info,sharpness,signal);await worker.ready;input=await BrowserMediaIO.openMedia(file,{signal});
      if(audio){sound=await BrowserMediaIO.openMedia(file,{signal});pcm=MVMedia.soundtrackPcm(sound,{duration:info.duration,audioSamples:Math.round(info.duration*audio.sampleRate),audioSampleRate:audio.sampleRate},audio.channels,signal,-info.base);}
      writer=await BrowserMediaIO.createMp4Writer({...options,expectedFrames:info.count,audio:audio?{sampleRate:audio.sampleRate,channels:audio.channels,bitrate:config.audioBitrate}:undefined,target,signal});
      let n=0;
      for await(const frame of input.videoFrames({trackId:info.videoId,signal})){
        try{abort(signal);if(Math.abs((frame.timestamp-info.base)*info.fps-n)>.05)throw Error('UPSCALE_CFR');ctx.fillStyle='#000';ctx.fillRect(0,0,src.width,src.height);frame.draw(ctx,0,0,src.width,src.height);
          const pixels=await worker.scale(ctx.getImageData(0,0,src.width,src.height).data);abort(signal);scaledCtx.putImageData(new ImageData(pixels,scaled.width,scaled.height),0,0);
          const r=Math.min(output.width/scaled.width,output.height/scaled.height),w=scaled.width*r,h=scaled.height*r;out.fillStyle='#000';out.fillRect(0,0,result.width,result.height);out.imageSmoothingEnabled=true;out.imageSmoothingQuality='high';out.drawImage(scaled,(output.width-w)/2,(output.height-h)/2,w,h);await writer.addVideoFrame(result);
        }finally{frame.close();}
        n++;if(pcm){const end=Math.round(n/info.fps*info.audio.sampleRate);while(audioAt<end){if(!block){const next=await pcm.next();if(next.done)break;block={value:next.value,offset:0};}const take=Math.min(end-audioAt,block.value.length-block.offset),v=block.value;await writer.addPcm({sampleRate:v.sampleRate,numberOfChannels:v.numberOfChannels,length:take,channelData:v.channelData.map(c=>c.subarray(block.offset,block.offset+take))});block.offset+=take;audioAt+=take;if(block.offset===v.length)block=null;}}
        onProgress?.({stage:'upscaling',fraction:n/info.count*.97,frame:n,total:info.count});
      }
      if(n!==info.count)throw Error('UPSCALE_CFR');onProgress?.({stage:'finalizing',fraction:.98});const written=await writer.finish();success=true;return written;
    }finally{if(!success)await writer?.cancel().catch(()=>{});worker?.close();await pcm?.return();sound?.close();input?.close();}
  }
  class Panel{
    constructor(callbacks){this.callbacks=callbacks;const $=id=>document.getElementById(id);this.$=$;
      $('upscaleChoose').onclick=()=>$('upscaleFile').click();$('upscaleFile').onchange=()=>{const file=$('upscaleFile').files[0];$('upscaleFile').value='';if(file)void this.select(file);};
      $('upscaleLatest').onclick=()=>{const f=callbacks.latest();if(f)void this.select(f);};$('upscaleMode').onchange=()=>this.render(this.busy);
      $('upscaleSharpness').oninput=()=>$('upscaleSharpnessValue').textContent=$('upscaleSharpness').value;
      $('upscaleRateControl').onchange=$('upscaleAudioMode').onchange=()=>this.render(this.busy);
      $('upscaleRun').onclick=()=>callbacks.run(this.file,$('upscaleMode').value,Number($('upscaleSharpness').value),{rateControl:$('upscaleRateControl').value,quantizer:$('upscaleQp').value.trim()===''?NaN:Number($('upscaleQp').value),bitrate:Math.round(Number($('upscaleMbps').value)*1000000),audioMode:$('upscaleAudioMode').value,audioBitrate:Number($('upscaleAudioKbps').value)});
    }
    async select(file){const seq=this.seq=(this.seq||0)+1;this.probeAbort?.abort();this.probeAbort=new AbortController();this.file=null;this.info=null;this.name=file.name;this.error='';this.loading=true;this.render(this.busy);
      try{const info=await inspect(file,this.probeAbort.signal);if(seq===this.seq){this.file=file;this.info=info;}}
      catch(e){if(seq===this.seq)this.error=MVI18n.has(e.message)?e.message:'UPSCALE_CFR';}
      finally{if(seq===this.seq){this.loading=false;this.render(this.busy);}}
    }
    render(busy){this.busy=busy;const $=this.$,t=MVI18n.t;for(const id of ['upscaleChoose','upscaleMode','upscaleSharpness'])$(id).disabled=busy;$('upscaleLatest').disabled=busy||!this.callbacks.latest();$('upscaleRun').disabled=busy||this.loading||!this.file;$('upscaleName').textContent=this.name||t('upscaleNoFile');$('upscaleSharpnessValue').textContent=$('upscaleSharpness').value;
      for(const id of ['upscaleRateControl','upscaleQp','upscaleMbps','upscaleAudioMode','upscaleAudioKbps'])$(id).disabled=busy;
      $('upscaleQpField').hidden=$('upscaleRateControl').value!=='quantizer';$('upscaleBitrateField').hidden=$('upscaleRateControl').value==='quantizer';$('upscaleAudioBitrateField').hidden=$('upscaleAudioMode').value==='copy';$('upscaleAudioMode').disabled=busy||!this.info?.audio;$('upscaleAudioKbps').disabled=busy||!this.info?.audio;
      $('upscaleInfo').textContent=this.error?t(this.error):this.loading?t('loading'):this.info?this.info.width+' × '+this.info.height+' · '+Number(this.info.fps.toFixed(3))+' fps · '+MVI18n.time(this.info.duration)+' → '+Object.values(size(this.info.width,this.info.height,$('upscaleMode').value)).join(' × '):'';
    }
  }
  window.MVUpscale={inspect,size,encoding,prepare,run,Panel};
})();
