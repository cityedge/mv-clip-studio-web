(function (root) {
  'use strict';
  const api = () => root.BrowserMediaIO;
  const aborted = signal => { if (signal?.aborted) throw new DOMException('Cancelled','AbortError'); };
  const sortFiles = files => [...files].sort((a,b) => { const x = a.name.toUpperCase(), y = b.name.toUpperCase(); return x < y ? -1 : x > y ? 1 : 0; });
  async function videoSource(file, signal) {
    aborted(signal);
    const copy = await api().openVideoCopy(file, { signal });
    try {
      const info = await copy.inspect({ signal });
      const probe=await api().probe(file,{signal}),video=probe.tracks.find(t=>t.video)?.video;
      return { id:crypto.randomUUID(),kind:'video',file,name:file.name,size:file.size,lastModified:file.lastModified||0,timeScale:info.timeResolution,fps:video?.averageFrameRate||24,
        inTick:Math.round(info.startTime * info.timeResolution),outTick:Math.round(info.endTime * info.timeResolution),
        width:info.displayWidth,height:info.displayHeight,thumbnail:null };
    } finally { await copy.close(); }
  }
  async function thumbnail(source, signal) {
    if(source.kind==='image'){
      const bitmap=await createImageBitmap(source.file);try{aborted(signal);const canvas=document.createElement('canvas');canvas.width=240;canvas.height=Math.max(1,Math.round(240*bitmap.height/bitmap.width));canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));aborted(signal);return blob?URL.createObjectURL(blob):null;}finally{bitmap.close();}
    }
    const input = await api().openMedia(source.file, { signal });
    let frame;
    try {
      const start = source.inTick / source.timeScale, duration = (source.outTick - source.inTick) / source.timeScale;
      frame = await input.getVideoFrame(start + Math.min(.1, duration / 2), { signal });
      if (!frame) return null;
      const canvas = document.createElement('canvas'); canvas.width = 240; canvas.height = Math.max(1,Math.round(240 * source.height/source.width));
      frame.draw(canvas.getContext('2d'), 0, 0, canvas.width, canvas.height);
      const blob = await new Promise(resolve => canvas.toBlob(resolve,'image/jpeg',.72)); aborted(signal);
      return blob ? URL.createObjectURL(blob) : null;
    } finally { frame?.close(); input.close(); }
  }
  async function imageSource(file,signal){
    aborted(signal);const bitmap=await createImageBitmap(file);
    try{aborted(signal);return{id:crypto.randomUUID(),kind:'image',file,name:file.name,size:file.size,lastModified:file.lastModified||0,timeScale:24000,inTick:0,outTick:72000,width:bitmap.width,height:bitmap.height};}finally{bitmap.close();}
  }
  async function audioSource(file, signal) {
    const input = await api().openMedia(file, { signal });
    let reader;
    try {
      const info = await input.probe({ signal });
      const track = info.tracks.find(t => t.audio);
      if (!track) throw Error('noAudioTrack');
      const duration = track.duration.seconds;
      if (!(duration > 0)) throw Error('noAudioTrack');
      // Decode once for both the waveform and a seek-exact PCM preview. Native
      // MP3 seeking can report the requested time while playing different samples.
      const peaks = new Float32Array(Math.min(1000000,Math.max(1600,Math.ceil(duration*200))));
      const sampleRate=track.audio.sampleRate,channels=track.audio.channels,bytesPerSample=channels*2,pcm=[];
      let samples=0;
      reader = input.audioPcmBlocks({ start:0,end:duration,maxBlockSamples:4096,signal,trackId:track.id });
      for await (const block of reader) {
        aborted(signal);
        if(block.sampleRate!==sampleRate||block.numberOfChannels!==channels)throw Error('audioPreviewError');
        const start=Math.round(block.timestamp*sampleRate),skip=Math.max(0,samples-start),length=Math.max(0,block.length-skip);
        if(Math.max(samples,start+block.length)*bytesPerSample>0xffffffff-36)throw Error('RESOURCE_LIMIT');
        // Respect decoded timestamps, including gaps, without allocating a
        // second full-song float buffer. The shared Blob owns PCM16 chunks.
        while(samples<start){const gap=Math.min(65536,start-samples);pcm.push(new Uint8Array(gap*bytesPerSample));samples+=gap;}
        if(length){const bytes=new ArrayBuffer(length*bytesPerSample),view=new DataView(bytes);for(let i=0;i<length;i++)for(let c=0;c<channels;c++){const value=Math.max(-1,Math.min(1,block.channelData[c][i+skip]));view.setInt16((i*channels+c)*2,Math.round(value*(value<0?32768:32767)),true);}pcm.push(bytes);samples+=length;}
        for (let i=0;i<block.length;i+=8) {
          const index = Math.floor((block.timestamp+i/block.sampleRate) / duration * peaks.length);
          if (index < 0 || index >= peaks.length) continue;
          for (const channel of block.channelData) peaks[index] = Math.max(peaks[index],Math.abs(channel[i]));
        }
      }
      const header=new ArrayBuffer(44),wav=new DataView(header),text=(at,value)=>{for(let i=0;i<value.length;i++)wav.setUint8(at+i,value.charCodeAt(i));},dataBytes=samples*bytesPerSample;
      text(0,'RIFF');wav.setUint32(4,36+dataBytes,true);text(8,'WAVE');text(12,'fmt ');wav.setUint32(16,16,true);wav.setUint16(20,1,true);wav.setUint16(22,channels,true);wav.setUint32(24,sampleRate,true);wav.setUint32(28,sampleRate*bytesPerSample,true);wav.setUint16(32,bytesPerSample,true);wav.setUint16(34,16,true);text(36,'data');wav.setUint32(40,dataBytes,true);
      const preview=new Blob([header,...pcm],{type:'audio/wav'});
      return { id:crypto.randomUUID(),kind:'audio',file,name:file.name,size:file.size,lastModified:file.lastModified||0,duration,sampleRate,channels,peaks,url:URL.createObjectURL(preview) };
    } finally { await reader?.return(); input.close(); }
  }
  // One continuous music window. Integer cumulative sample positions come from the export plan.
  async function* soundtrackPcm(input, plan, channels, signal, offset=0) {
    const rate = plan.audioSampleRate;
    const start=Math.max(0,-offset),end=Math.max(0,plan.duration-offset),shift=Math.round(offset*rate);
    const reader=end>start?input.audioPcmBlocks({start,end,maxBlockSamples:4096,signal}):null;
    let current, done = !reader;
    try {
      for (let cursor=0;cursor<plan.audioSamples;) {
        aborted(signal);
        const length=Math.min(4096,plan.audioSamples-cursor), channelData=Array.from({length:channels},()=>new Float32Array(length));
        let written=0;
        while (written<length) {
          const at=cursor+written;
          if (!current && !done) { const next=await reader.next();done=next.done;current=next.value; }
          if (!current && done) break;
          if (current.sampleRate!==rate || current.numberOfChannels!==channels) throw Error('PCM_FORMAT');
          const first=Math.round(current.timestamp*rate)+shift,last=first+current.length;
          if (last<=at) {current=undefined;continue;}
          if (first>at) {written+=Math.min(length-written,first-at);continue;}
          const from=at-first,count=Math.min(length-written,current.length-from);
          for(let c=0;c<channels;c++)channelData[c].set(current.channelData[c].subarray(from,from+count),written);
          written+=count;if(from+count===current.length)current=undefined;
        }
        yield {sampleRate:rate,numberOfChannels:channels,length,channelData};cursor+=length;
      }
    } finally { await reader?.return(); }
  }
  async function prepareExport(model,music,signal){
    model.musicDuration=music?.duration||0;
    model.validate();if(!model.placements.length)throw Error('reasonEmpty');model.checkedExportWindow();
    for(const p of model.placements){const s=model.sources.get(p.sourceId);if(!s?.file||s.missing||s.error)throw Error('MISSING_MEDIA');}
    if(music&&(!music.file||music.missing||music.error))throw Error('MISSING_MEDIA');
    if(music){
      try{await api().enableAacFallback({sampleRate:music.sampleRate,channels:music.channels,audioBitrate:model.encoding.audioBitrate});}
      catch(e){aborted(signal);if(e.code==='UNSUPPORTED')throw Error('AUDIO_OUTPUT_UNSUPPORTED');throw e;}
      aborted(signal);
    }
    let reason=model.copyReason();
    if(!reason){
      let session;
      try{session=await api().openVideoConcat(model.exportClips(),{signal});await session.plan({audioMode:music?'pcm':'none',audioSampleRate:music?.sampleRate,signal});return{mode:'copy',reason:''};}
      catch(e){if(!['VIDEO_DIMENSIONS','AVC_CONFIG','TIME_RESOLUTION'].includes(e.reason))throw e;reason='reasonCodec';}
      finally{await session?.close();}
    }
    const caps=await api().getCapabilities(model.encoderOptions);aborted(signal);
    if(!caps.h264Encode)throw Error('OUTPUT_UNSUPPORTED');
    return{mode:'render',reason};
  }
  async function exportMovie(model, music, options) {
    const prepared=options.prepared||await prepareExport(model,music,options.signal);
    if(prepared.mode!=='copy')return exportEdited(model,music,options);
    const {signal,onProgress,target}=options;
    const session=await api().openVideoConcat(model.exportClips(),{signal});
    let input;
    try {
      const plan=await session.plan({audioMode:music?'pcm':'none',audioSampleRate:music?.sampleRate,signal,onProgress});
      // The editor and export must use the same time-axis, including after future edits.
      if (Math.abs(plan.duration-model.checkedExportWindow().duration)>1e-6 || plan.placements.some((p,i)=>Math.abs(p.outputStart-model.placements[i].startTick/model.timeScale)>1e-6)) throw Error('UNSUPPORTED_TIMELINE');
      let audio;
      if(music){
        await api().enableAacFallback({sampleRate:music.sampleRate,channels:music.channels,audioBitrate:model.encoding.audioBitrate});aborted(signal);
        input=await api().openMedia(music.file,{signal});
        audio={mode:'pcm',sampleRate:music.sampleRate,channels:music.channels,bitrate:model.encoding.audioBitrate,blocks:s=>soundtrackPcm(input,plan,music.channels,s,model.musicStart)};
      }
      return await session.exportMp4({plan,audio,target,signal,onProgress});
    } finally { input?.close();await session.close(); }
  }
  async function audioMetadata(file,signal){
    const info=await api().probe(file,{mode:'metadata',signal}),track=info.tracks.find(t=>t.audio);
    if(!track)throw Error('noAudioTrack');
    return{id:crypto.randomUUID(),kind:'audio',file,name:file.name,size:file.size,lastModified:file.lastModified||0,duration:track.duration.seconds,sampleRate:track.audio.sampleRate,channels:track.audio.channels};
  }
  async function exportEdited(model,music,{signal,onProgress,target}){
    model.validate();
    for(const p of model.placements){const s=model.sources.get(p.sourceId);if(!s?.file||s.missing||s.error)throw Error('MISSING_MEDIA');}
    const range=model.checkedExportWindow(),source=model.outputSize,fps=model.outputFps,count=Math.ceil(range.duration*fps-1e-8),duration=count/fps;
    const canvas=document.createElement('canvas');canvas.width=source.width;canvas.height=source.height;
    const painter=new MVFramePainter(model,canvas);let writer,input,pcm,block,audioAt=0;
    try{
      if(music){
        await api().enableAacFallback({sampleRate:music.sampleRate,channels:music.channels,audioBitrate:model.encoding.audioBitrate});aborted(signal);
        input=await api().openMedia(music.file,{signal});
        pcm=soundtrackPcm(input,{duration,audioSamples:Math.round(duration*music.sampleRate),audioSampleRate:music.sampleRate},music.channels,signal,model.musicStart-range.start);
      }
      writer=await api().createMp4Writer({...model.encoderOptions,expectedFrames:count,
        audio:music?{sampleRate:music.sampleRate,channels:music.channels,codec:'aac',bitrate:model.encoding.audioBitrate}:undefined,target,signal});
      for(let n=0;n<count;n++){
        aborted(signal);await painter.draw(range.start+n/fps,signal);await writer.addVideoFrame(canvas);
        if(pcm){
          const endSample=Math.round((n+1)/fps*music.sampleRate);
          while(audioAt<endSample){
            if(!block){const next=await pcm.next();if(next.done)break;block={value:next.value,offset:0};}
            const take=Math.min(endSample-audioAt,block.value.length-block.offset),value=block.value;
            await writer.addPcm({sampleRate:value.sampleRate,numberOfChannels:value.numberOfChannels,length:take,channelData:value.channelData.map(c=>c.subarray(block.offset,block.offset+take))});
            block.offset+=take;audioAt+=take;if(block.offset===value.length)block=null;
          }
        }
        if(n%8===0||n===count-1)onProgress?.({stage:'rendering',fraction:(n+1)/count*.97});
      }
      onProgress?.({stage:'finalizing',fraction:.98});const result=await writer.finish();onProgress?.({stage:'complete',fraction:1});return result;
    }catch(e){await writer?.cancel().catch(()=>{});throw e;}
    finally{await painter.close();await pcm?.return();input?.close();}
  }
  root.MVMedia={sortFiles,videoSource,imageSource,thumbnail,audioSource,audioMetadata,soundtrackPcm,prepareExport,exportMovie};
})(globalThis);
