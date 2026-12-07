/* MP4 container adapter: retain the source audio track and its encoded chunks.
   Browser Media IO encodes video; no audio decoding or encoding happens here. */
(function(root){
  'use strict';
  const fail=()=>{throw Error('UPSCALE_AUDIO_COPY');},abort=s=>{if(s?.aborted)throw new DOMException('Cancelled','AbortError');};
  const view=b=>new DataView(b.buffer,b.byteOffset,b.byteLength),type=b=>String.fromCharCode(...b.subarray(4,8));
  const number=n=>{const v=Number(n);if(!Number.isSafeInteger(v)||v<0)fail();return v;};
  function parts(b){const result=[];for(let at=8;at<b.length;){if(at+8>b.length)fail();const size=view(b).getUint32(at);if(size<8||at+size>b.length)fail();result.push(b.slice(at,at+size));at+=size;}return result;}
  const find=(b,t)=>{const a=parts(b).filter(x=>type(x)===t);if(a.length!==1)fail();return a[0];};
  function box(t,items){const size=8+items.reduce((n,b)=>n+b.length,0);if(size>0xffffffff)fail();const b=new Uint8Array(size);view(b).setUint32(0,size);b.set([...t].map(c=>c.charCodeAt(0)),4);let at=8;for(const item of items){b.set(item,at);at+=item.length;}return b;}
  const replace=(b,t,value)=>box(type(b),parts(b).map(p=>type(p)===t?value:p));
  const duration=(b,kind)=>{const v=view(b),at=kind==='tkhd'?(b[8]===1?36:28):(b[8]===1?32:24);return b[8]===1?number(v.getBigUint64(at)):v.getUint32(at);};
  function setDuration(b,kind,n){const v=view(b),at=kind==='tkhd'?(b[8]===1?36:28):(b[8]===1?32:24);if(b[8]===1)v.setBigUint64(at,BigInt(n));else{if(n>0xffffffff)fail();v.setUint32(at,n);}}
  async function structure(file,signal){
    const top=[];for(let at=0;at<file.size;){abort(signal);const b=new Uint8Array(await file.slice(at,at+16).arrayBuffer());if(b.length<8)fail();let size=view(b).getUint32(0),header=8;if(size===1){if(b.length<16)fail();size=number(view(b).getBigUint64(8));header=16;}else if(!size)size=file.size-at;if(size<header||at+size>file.size)fail();top.push({type:type(b),at,size,header});at+=size;}
    const movies=top.filter(b=>b.type==='moov');if(movies.length!==1||movies[0].size>64*1024*1024||top.some(b=>b.type==='moof'))fail();const moov=new Uint8Array(await file.slice(movies[0].at,movies[0].at+movies[0].size).arrayBuffer());if(parts(moov).some(b=>type(b)==='mvex'))fail();
    const mvhd=find(moov,'mvhd'),scale=view(mvhd).getUint32(mvhd[8]===1?28:20);if(!scale)fail();return{top,moov,mvhd,scale,movie:movies[0]};
  }
  async function inspect(file,signal){
    try{
      const data=await structure(file,signal),tracks=parts(data.moov).filter(b=>type(b)==='trak'&&String.fromCharCode(...find(find(b,'mdia'),'hdlr').subarray(16,20))==='soun');if(tracks.length!==1)fail();const track=tracks[0];if(parts(track).some(b=>type(b)==='tref'))fail();
      const mdia=find(track,'mdia'),minf=find(mdia,'minf'),stbl=find(minf,'stbl'),stsd=find(stbl,'stsd');if(view(stsd).getUint32(12)!==1||!['mp4a','Opus','.mp3'].includes(String.fromCharCode(...stsd.subarray(20,24))))fail();
      const dref=find(find(minf,'dinf'),'dref');if(view(dref).getUint32(12)!==1||String.fromCharCode(...dref.subarray(20,24))!=='url '||(view(dref).getUint32(24)&1)!==1)fail();
      const offsets=parts(stbl).filter(b=>['stco','co64'].includes(type(b)));if(offsets.length!==1)fail();const offset=offsets[0],wide=type(offset)==='co64',count=view(offset).getUint32(12),stsc=find(stbl,'stsc'),stsz=find(stbl,'stsz'),runs=view(stsc).getUint32(12),fixed=view(stsz).getUint32(12),samples=view(stsz).getUint32(16);
      if(!count||count>1000000||!runs||stsc.length!==16+runs*12||offset.length!==16+count*(wide?8:4)||stsz.length!==(fixed?20:20+samples*4))fail();
      const layout=[];for(let i=0;i<runs;i++){const first=view(stsc).getUint32(16+i*12),n=view(stsc).getUint32(20+i*12),desc=view(stsc).getUint32(24+i*12);if(!n||desc!==1||first>count||(i?first<=layout[i-1].first:first!==1))fail();layout.push({first,n});}
      let sample=0,run=0,total=0;const chunks=[];for(let i=0;i<count;i++){if(layout[run+1]?.first===i+1)run++;const n=layout[run].n;if(sample+n>samples)fail();let length=0;for(let j=0;j<n;j++)length+=fixed||view(stsz).getUint32(20+(sample+j)*4);sample+=n;const start=wide?number(view(offset).getBigUint64(16+i*8)):view(offset).getUint32(16+i*4);if(!data.top.some(b=>b.type==='mdat'&&start>=b.at+b.header&&start+length<=b.at+b.size))fail();chunks.push({start,length});total=number(total+length);}
      if(sample!==samples)fail();return{track,scale:data.scale,chunks,total};
    }catch(e){abort(signal);if(e.message==='UPSCALE_AUDIO_COPY')throw e;fail();}
  }
  function rescaleTrack(track,from,scale){
    const header=find(track,'tkhd');setDuration(header,'tkhd',number(BigInt(duration(header,'tkhd'))*BigInt(scale)/BigInt(from)));track=replace(track,'tkhd',header);
    const edits=parts(track).find(b=>type(b)==='edts');if(edits){const list=find(edits,'elst'),wide=list[8]===1,count=view(list).getUint32(12);if(list.length!==16+count*(wide?20:12))fail();for(let i=0;i<count;i++){const at=16+i*(wide?20:12),n=wide?number(view(list).getBigUint64(at)):view(list).getUint32(at),next=number(BigInt(n)*BigInt(scale)/BigInt(from));if(wide)view(list).setBigUint64(at,BigInt(next));else{if(next>0xffffffff)fail();view(list).setUint32(at,next);}}track=replace(track,'edts',replace(edits,'elst',list));}return track;
  }
  function audioTrack(plan,at,scale,id){
    const chunks=new Uint8Array(8+plan.chunks.length*8);view(chunks).setUint32(4,plan.chunks.length);for(let i=0;i<plan.chunks.length;i++){view(chunks).setBigUint64(8+i*8,BigInt(at));at+=plan.chunks[i].length;}
    let track=plan.track.slice(),mdia=find(track,'mdia'),minf=find(mdia,'minf'),stbl=find(minf,'stbl');stbl=box('stbl',parts(stbl).map(p=>['stco','co64'].includes(type(p))?box('co64',[chunks]):p));track=replace(track,'mdia',replace(mdia,'minf',replace(minf,'stbl',stbl)));
    const header=find(track,'tkhd');view(header).setUint32(header[8]===1?28:20,id);return rescaleTrack(replace(track,'tkhd',header),plan.scale,scale);
  }
  async function mux(video,source,plan,{target,signal,onProgress}){
    const data=await structure(video,signal),tracks=parts(data.moov).filter(b=>type(b)==='trak');if(tracks.length!==1)fail();let a=data.scale,b=plan.scale;while(b){const next=a%b;a=b;b=next;}const scale=number(data.scale/a*plan.scale);if(scale>0xffffffff)fail();
    const vHeader=find(tracks[0],'tkhd'),id=view(vHeader).getUint32(vHeader[8]===1?28:20)+1,track=audioTrack(plan,video.size+16,scale,id),videoTrack=rescaleTrack(tracks[0],data.scale,scale);
    view(data.mvhd).setUint32(data.mvhd.length-4,id+1);setDuration(data.mvhd,'mvhd',Math.max(number(BigInt(duration(data.mvhd,'mvhd'))*BigInt(scale)/BigInt(data.scale)),duration(find(track,'tkhd'),'tkhd')));view(data.mvhd).setUint32(data.mvhd[8]===1?28:20,scale);
    const moov=box('moov',[...parts(data.moov).map(b=>type(b)==='mvhd'?data.mvhd:type(b)==='trak'?videoTrack:b),track]),mdat=new Uint8Array(16);view(mdat).setUint32(0,1);mdat.set([109,100,97,116],4);view(mdat).setBigUint64(8,BigInt(plan.total+16));
    const writer=target.stream.getWriter();let position=0,done=0,success=false;const write=async b=>{abort(signal);await writer.write({type:'write',data:b,position});position+=b.length;},copy=async(file,start,length)=>{for(let i=0;i<length;i+=1048576){abort(signal);const b=new Uint8Array(await file.slice(start+i,start+Math.min(length,i+1048576)).arrayBuffer());await write(b);done+=b.length;onProgress?.(done/(video.size+plan.total));}};
    try{await copy(video,0,video.size);await writer.write({type:'write',data:new Uint8Array([102,114,101,101]),position:data.movie.at+4});await write(mdat);for(const chunk of plan.chunks)await copy(source,chunk.start,chunk.length);await write(moov);abort(signal);await writer.close();success=true;return{bytes:position};}
    finally{if(!success)await writer.abort().catch(()=>{});writer.releaseLock();}
  }
  root.MVAudioCopy={inspect,mux};
})(globalThis);
