(function(root){
  'use strict';
  const FILE='mv-clip-project.json',INTERNAL='_mv-clip-studio',FORMAT='mv-clip-project';
  const abort=signal=>{if(signal?.aborted)throw new DOMException('Cancelled','AbortError');};
  const ignoredFolder=name=>['thumbnails','progress','stems'].includes(name?.toLowerCase());
  const mediaPattern=/\.(mp4|wav|mp3|png|jpe?g|webp|bmp)$/i;
  function pathParts(path){
    if(typeof path!=='string'||!path||path.length>4096||path.includes('\\')||path.includes('\0'))throw Error('INVALID_PROJECT');
    const parts=path.split('/');if(parts.some(p=>!p||p==='.'||p==='..'||p.includes(':')))throw Error('INVALID_PROJECT');return parts;
  }
  function needsVersion10(t){
    return Object.keys(t.globalColor??{}).length>0||t.globalEnabled===false||(t.outputZoom??100)!==100||
      (Array.isArray(t.transitions)&&t.transitions.some(r=>['fade_white','fade_black','center_open'].includes(r?.type)))||
      t.placements.some(p=>p.skipGlobal!==undefined||p.color?.hue!==undefined||p.color?.soft_fine!==undefined);
  }
  const oldPresetIds=['kodacolor','agfacolor','showa','cinema','vhs','heisei','crt','show'];
  function needsVersion13(t){
    return t.placements.some(p=>p.presetOverride!==undefined)||
      !!t.colorPreset&&(!oldPresetIds.includes(t.colorPreset.id)||t.globalEnabled===false||t.placements.some(p=>p.skipGlobal));
  }
  function needsDetails(t){
    return t.colorPreset?.details!==undefined||t.placements.some(p=>p.presetOverride?.details!==undefined);
  }
  function parse(text){
    let data;try{data=JSON.parse(text);}catch{throw Error('INVALID_PROJECT');}
    if(data?.format!==FORMAT||![1,2,3,4,5,6,7,8,9,10,11,12,13,14].includes(data.version)||typeof data.id!=='string'||!Number.isSafeInteger(data.revision)||!Array.isArray(data.sources)||data.sources.length>10000||!data.timeline||!Array.isArray(data.timeline.placements)||data.timeline.placements.length>10000)throw Error('INVALID_PROJECT');
    const timeline=data.timeline;
    if(timeline.placements.some(p=>!p||typeof p!=='object'||Array.isArray(p)))throw Error('INVALID_PROJECT');
    if(data.version<13&&(timeline.placements.some(p=>p?.presetOverride!==undefined)||
      (data.version===12?!oldPresetIds.includes(timeline.colorPreset?.id):timeline.colorPreset!==undefined)))throw Error('INVALID_PROJECT');
    if(data.version===13&&!needsVersion13(timeline))throw Error('INVALID_PROJECT');
    if((data.version===14)!==needsDetails(timeline))throw Error('INVALID_PROJECT');
    if(data.version===11||data.version>=12&&data.projectMode==='standalone'){
      if(data.projectMode!=='standalone'||data.prepId!==undefined)throw Error('INVALID_PROJECT');
    }else if(data.projectMode!==undefined||data.version>=12&&!data.prepId)throw Error('INVALID_PROJECT');
    if(data.version<10&&needsVersion10(data.timeline))throw Error('INVALID_PROJECT');
    if(data.version>=8&&!data.timeline.exportRange)throw Error('INVALID_EXPORT_RANGE');
    if(data.prepId!==undefined&&(typeof data.prepId!=='string'||!/^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/.test(data.prepId)))throw Error('INVALID_PROJECT');
    for(const p of data.timeline.placements){
      root.MVModel.validatePlacementColor(p);
      root.MVModel.validateEffects(p.effects);
      if(data.version<6&&p.color!==undefined||data.version<9&&p.effects!==undefined)throw Error('INVALID_PROJECT');
    }
    if(data.version<6&&data.timeline.boundaryRules?.some(r=>r.fill==='black'))throw Error('INVALID_PROJECT');
    if(data.version<7&&(data.timeline.placements.some(p=>['brightness','contrast','flip_horizontal'].some(k=>p.color?.[k]!==undefined))||data.timeline.transitions?.some(r=>!['fade','wipe'].includes(r.type))))throw Error('INVALID_PROJECT');
    if(data.version>=5)root.MVModel.validateSettings(data.timeline);
    root.MVModel.validateBoundaryRules(data.timeline.boundaryRules===undefined?[]:data.timeline.boundaryRules,data.timeline.placements);
    if(data.version===1&&data.timeline.boundaryRules?.length)throw Error('INVALID_PROJECT');
    root.MVModel.validateTransitions(data.timeline.transitions===undefined?[]:data.timeline.transitions,data.timeline.placements);
    if(data.version<3&&data.timeline.transitions?.length)throw Error('INVALID_PROJECT');
    const ids=new Set(),paths=new Set();
    for(const s of data.sources){
      pathParts(s.path);
      if(typeof s.id!=='string'||!/^[\w-]{1,120}$/.test(s.id)||ids.has(s.id)||paths.has(s.path)||!['video','audio','image'].includes(s.kind)||typeof s.name!=='string'||!Number.isFinite(s.size)||s.size<0||!Number.isFinite(s.lastModified))throw Error('INVALID_PROJECT');
      ids.add(s.id);paths.add(s.path);
      if(s.kind!=='audio'&&!s.error){
        if(!['timeScale','inTick','outTick','width','height'].every(k=>Number.isSafeInteger(s[k]))||s.timeScale<1||s.outTick<=s.inTick||s.inTick<0||s.width<1||s.height<1)throw Error('INVALID_PROJECT');
      }
    }
    if(data.musicId!==null&&data.musicId!==undefined&&!data.sources.some(s=>s.id===data.musicId&&s.kind==='audio'))throw Error('INVALID_PROJECT');
    if(data.auditions!==undefined){
      if(!Array.isArray(data.auditions)||data.auditions.length>data.timeline.placements.length)throw Error('INVALID_PROJECT');
      const placements=new Set(data.timeline.placements.map(p=>p?.id)),seen=new Set(),{fps,timeScale}=data.timeline;
      for(const a of data.auditions){
        if(!a||typeof a.placementId!=='string'||!placements.has(a.placementId)||seen.has(a.placementId)||!['full','fixed'].includes(a.mode)||typeof a.loop!=='boolean')throw Error('INVALID_PROJECT');
        seen.add(a.placementId);
        if(a.mode==='fixed'&&(!Number.isFinite(fps)||fps<1||fps>240||!Number.isSafeInteger(timeScale)||timeScale<1||
          ![a.start,a.end].every(v=>Number.isFinite(v)&&v>=0&&Number.isSafeInteger(Math.round(v*timeScale))&&v+1/fps!==v)||a.end<=a.start||a.end-a.start<1/fps-1e-7))throw Error('INVALID_PROJECT');
      }
    }
    // Format 12 used the basic switches as parent switches for the preset.
    // Translate only on disk input. Undo snapshots already use independent switches.
    if(data.version===12){
      if(timeline.globalEnabled===false)timeline.colorPreset.enabled=false;
      for(const p of timeline.placements)if(p.skipGlobal)p.presetOverride=null;
    }
    return data;
  }
  function sourceRecord(source){
    const record={};
    for(const key of ['id','path','name','kind','size','lastModified','timeScale','inTick','outTick','width','height','fps','duration','sampleRate','channels','error'])if(source[key]!==undefined)record[key]=source[key];
    return record;
  }
  class ProjectStore {
    constructor(handle){this.handle=handle;this.id=crypto.randomUUID();this.revision=0;this.lastText=null;this.queue=Promise.resolve();}
    async readText(){
      try{const file=await(await this.handle.getFileHandle(FILE)).getFile();if(file.size>8*1024*1024)throw Error('INVALID_PROJECT');return await file.text();}
      catch(e){if(e.name==='NotFoundError')return null;throw e;}
    }
    async load(){const text=await this.readText();if(text===null)return null;const data=parse(text);this.id=data.id;this.revision=data.revision;this.lastText=text;return data;}
    async scan(signal,manifests){
      const results=[];
      const walk=async(dir,prefix,depth)=>{
        if(depth>24)throw Error('FOLDER_LIMIT');
        for await(const [name,entry] of dir.entries()){
          abort(signal);const path=prefix+name;
          if(name===INTERNAL||path.endsWith('/exports/mv-clip-studio')||path==='exports/mv-clip-studio'||['.git','node_modules'].includes(name))continue;
          if(entry.kind==='directory')await walk(entry,path+'/',depth+1);
          else if(!ignoredFolder(dir.name)){
            if(manifests&&name.toLowerCase()==='project.json')manifests.push({path,file:await entry.getFile()});
            else if(mediaPattern.test(name)){results.push({path,file:await entry.getFile()});if(results.length>10000)throw Error('FOLDER_LIMIT');}
          }
        }
      };
      await walk(this.handle,'',0);return results.sort((a,b)=>a.path.toUpperCase().localeCompare(b.path.toUpperCase(),'en',{numeric:true}));
    }
    async fileAt(path){const parts=pathParts(path);let dir=this.handle;for(const part of parts.slice(0,-1))dir=await dir.getDirectoryHandle(part);return dir.getFileHandle(parts.at(-1));}
    async uniqueFile(dir,original){
      const names=new Set();for await(const name of dir.keys())names.add(name.toLowerCase());
      const dot=original.lastIndexOf('.'),stem=dot>0?original.slice(0,dot):original,ext=dot>0?original.slice(dot):'';
      let name=original,count=2;while(names.has(name.toLowerCase()))name=stem+' ('+(count++)+')'+ext;
      return{name,handle:await dir.getFileHandle(name,{create:true})};
    }
    async importFile(file,signal,folder){
      abort(signal);
      const dir=folder?await this.handle.getDirectoryHandle(folder,{create:true}):this.handle;
      const {name,handle}=await this.uniqueFile(dir,file.name);
      let stream;
      try{stream=await handle.createWritable({mode:'exclusive'});await file.stream().pipeTo(stream,{signal});abort(signal);return{path:folder?folder+'/'+name:name,file:await handle.getFile()};}
      catch(e){try{if(stream&&!stream.locked)await stream.abort();}catch{}await dir.removeEntry(name).catch(()=>{});throw e;}
    }
    save(snapshot){
      // Snapshot at the call site; a queued save must not read a later UI state.
      const state=JSON.parse(JSON.stringify(snapshot));
      const task=this.queue.catch(()=>{}).then(()=>this.write(state));this.queue=task;return task;
    }
    async write(snapshot){
      // Only require a newer editor when it would lose saved adjustments.
      const version=needsDetails(snapshot.timeline)?14:needsVersion13(snapshot.timeline)?13:snapshot.timeline.colorPreset?12:snapshot.projectMode==='standalone'?11:needsVersion10(snapshot.timeline)?10:snapshot.timeline.placements.some(p=>p.effects)?9:8;
      const data={...snapshot,format:FORMAT,version,id:this.id,revision:this.revision+1,savedAt:new Date().toISOString()};
      const text=JSON.stringify(data,null,2)+'\n';parse(text);
      const current=await this.readText();
      if(current!==this.lastText&&!(this.createdManifest&&this.lastText===null&&current===''))throw Error('PROJECT_CONFLICT');
      const handle=await this.handle.getFileHandle(FILE,{create:true});if(current===null)this.createdManifest=true;let stream;
      try{
        stream=await handle.createWritable({mode:'exclusive'});
        const existing=await(await handle.getFile()).text();
        if(existing!==(this.lastText??''))throw Error('PROJECT_CONFLICT');
        if(this.lastText!==null){
          const dir=await this.handle.getDirectoryHandle(INTERNAL,{create:true});
          const backup=await dir.getFileHandle('project.previous.json',{create:true});
          const old=await(await backup.getFile()).text();
          if(old&&parse(old).id!==this.id)throw Error('PROJECT_CONFLICT');
          const out=await backup.createWritable({mode:'exclusive'});
          try{await out.write(this.lastText);await out.close();}catch(e){await out.abort().catch(()=>{});throw e;}
        }
        await stream.write(text);await stream.close();this.lastText=text;this.revision=data.revision;
      }catch(e){if(stream)await stream.abort().catch(()=>{});throw e;}
    }
    async exportTarget(stem='MV'){
      if(typeof stem!=='string'||!stem.trim()||stem.length>120||/[<>:"/\\|?*\x00-\x1f]/.test(stem)||/[. ]$/.test(stem))throw Error('INVALID_OUTPUT');
      const parent=await this.handle.getDirectoryHandle('exports',{create:true}),dir=await parent.getDirectoryHandle('mv-clip-studio',{create:true});
      const name=stem+'_'+new Date().toISOString().replace(/[:.]/g,'-')+'.mp4',file=await this.uniqueFile(dir,name);
      return{path:'exports/mv-clip-studio/'+file.name,stream:await file.handle.createWritable({mode:'exclusive'}),cleanup:()=>dir.removeEntry(file.name)};
    }
  }
  root.MVProject={ProjectStore,sourceRecord,parse,pathParts,ignoredFolder,mediaPattern,FILE,INTERNAL};
})(globalThis);
