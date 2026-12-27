(function(root){
  'use strict';
  const sizes={landscape:[896,512],portrait:[512,896],square:[640,640]};
  const validId=id=>typeof id==='string'&&/^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/.test(id);
  function check(ok){if(!ok)throw Error('PREP_INVALID');}
  async function prefixes(id){
    if(id.length<=24)return [id];
    // Generator shortened long IDs differently in earlier builds.
    const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(id));
    const hash=Array.from(new Uint8Array(digest,0,4),v=>v.toString(16).padStart(2,'0')).join('');
    return [id.slice(0,15)+'_'+hash,id.slice(0,24)];
  }
  async function parse(data,path){
    check(['mv-colab-project/1','mv-colab-project/2'].includes(data?.format));
    check(validId(data.project_id)&&typeof data.title==='string'&&data.title.trim()&&data.title.length<=180);
    check(Object.hasOwn(sizes,data.shape)&&Number.isFinite(data.song_duration)&&data.song_duration>0);
    check([data.assets,data.cuts].every(list=>Array.isArray(list)&&list.length>0&&list.length<=1000));
    const assets=new Map(),cuts=new Map(),byPrefix=new Map();
    for(const a of data.assets){
      check(validId(a?.id)&&!assets.has(a.id));
      if(a.path!=null){
        try{MVProject.pathParts(a.path);}catch{check(false);}
      }
      assets.set(a.id,a);
    }
    const audio=assets.get(data.audio_id);
    check(data.audio_id===null||audio?.kind==='audio');
    for(const c of data.cuts){
      check(validId(c?.id)&&!cuts.has(c.id)&&['main','cutin'].includes(c.kind));
      check(typeof c.label==='string'&&typeof c.section==='string'&&Number.isFinite(c.seconds)&&c.seconds>0);
      if(c.kind==='main')check(Number.isFinite(c.start)&&c.start>=0&&Number.isFinite(c.end)&&c.end>c.start);
      const {id,kind,label,section,start,end,seconds}=c;
      cuts.set(id,{id,kind,label,section,start,end,seconds});
    }
    for(const cut of cuts.values()){
      for(const prefix of await prefixes(cut.id)){
        const key=prefix.toUpperCase();
        byPrefix.set(key,byPrefix.has(key)?null:cut);
      }
    }
    const [width,height]=sizes[data.shape],base=path.slice(0,path.lastIndexOf('/')+1);
    return {id:data.project_id,title:data.title,path,shape:data.shape,output:{width,height},duration:data.song_duration,
      audioId:data.audio_id,audioPath:audio?.path?base+audio.path:null,cuts,byPrefix};
  }
  async function read(entries,previousId,signal){
    if(!entries.length)throw Error('PREP_MISSING');
    const matches=[];
    for(const {file,path} of entries){
      signal?.throwIfAborted();
      if(file.size>2*1024*1024)continue;
      const text=await file.text();
      let data;try{data=JSON.parse(text);}catch{continue;}
      if(typeof data?.format!=='string'||!data.format.startsWith('mv-colab-project/'))continue;
      matches.push({data,path});
    }
    check(matches.length);
    if(matches.length>1)throw Error('PREP_MULTIPLE');
    const prep=await parse(matches[0].data,matches[0].path);
    if(previousId&&previousId!==prep.id)throw Error('PREP_CHANGED');
    return prep;
  }
  // Only an entirely new project may infer its mode from the folder contents.
  // In particular, a missing or invalid plan must not detach an existing edit.
  async function resolvePrep(entries,project,signal){
    if(project?.projectMode==='standalone'||(!project&&!entries.length))return null;
    return read(entries,project?.prepId,signal);
  }
  // The filter accepts flags anywhere in a filename. Workflow labels use the slot after the take.
  const upscaleFlag=/UP_(FHD2|FHD|720P|WQHD)/i;
  const upscalePrefix=new RegExp('^'+upscaleFlag.source+'_','i');
  function assetFilterType(source){
    return source.kind==='video'&&upscaleFlag.test(source.name)?'upscaled':source.kind;
  }
  function bind(source,prep){
    if(source.kind!=='video')return source;
    // IDs may themselves contain "_T01_". Only accept an unambiguous match.
    const stem=source.name.slice(0,-4),matches=[],prefixes=[];
    for(const m of stem.matchAll(/(?=_T(\d+)_)/gi)){
      if(m.index>24)break;
      const key=stem.slice(0,m.index).toUpperCase();
      const part={cut:prep?.byPrefix.get(key),key,take:'T'+m[1],suffix:stem.slice(m.index+m[1].length+3)};
      if(prep?.byPrefix.has(key))matches.push(part);
      if(validId(key))prefixes.push(part);
    }
    // A free cut-in may not be in Prep. In that case accept only a single
    // unambiguous ID_Tnn_ prefix. Never invent a match for colliding Prep IDs.
    const match=matches.length===1&&matches[0].cut?matches[0]:!matches.length&&prefixes.length===1?prefixes[0]:null;
    if(match){
      const {cut,take,suffix,key}=match;
      const up=upscalePrefix.exec(suffix),generated=up?suffix.slice(up[0].length):suffix;
      // Keep the generator, FIX marker, title and full timestamp. Download
      // counters are transport metadata. Duplicate candidates are handled below.
      const body=generated.replace(/(?:\s*(?:\(\d+\)|（\d+）))+$/u,'');
      if(body&&!upscalePrefix.test(body)){
        source.pairKey=JSON.stringify([cut?.id??key,take,body]);
        source.stage=up?up[1].toUpperCase():'original';
      }
      if(!cut)return source;
      source.cut=cut;source.take=take;
      source.variant=[take,up?.[1].toUpperCase(),/^[^_]+_FIX_/i.test(generated)?'FIX':''].filter(Boolean).join(' ');
    }
    return source;
  }
  function report(prep,model){
    const rows=new Map([...prep.cuts.values()].map(cut=>[cut.id,{cut,available:[],placed:[],missing:false}]));
    for(const source of model.sources.values()){
      if(source.cut&&!source.error&&!source.missing)rows.get(source.cut.id).available.push(source);
    }
    for(const p of model.placements){
      const s=model.sources.get(p.sourceId);
      if(!s?.cut)continue;
      const row=rows.get(s.cut.id);
      if(s.error||s.missing)row.missing=true;else row.placed.push(s);
    }
    const main=[...rows.values()].filter(row=>row.cut.kind==='main');
    return {rows,main:main.length,remaining:main.filter(row=>!row.placed.length).length};
  }
  const collator=new Intl.Collator('en',{numeric:true});
  function compareAssets(a,b){
    const key=a.name===b.name?'path':'name',left=a[key],right=b[key];
    return collator.compare(left,right)||(left<right?-1:left>right?1:0);
  }
  function replacementPlan(model,target){
    const normal=target==='original',options=new Map(),rows=[],changes=new Map();
    for(const s of model.sources.values()){
      if(!s.pairKey||s.kind!=='video'||!s.file||s.error||s.missing)continue;
      if(target==='auto'?s.stage==='original':s.stage!==target)continue;
      if(!options.has(s.pairKey))options.set(s.pairKey,[]);
      options.get(s.pairKey).push(s);
    }
    for(const p of model.placements){
      const s=model.sources.get(p.sourceId);
      if(s.kind!=='video')continue;
      const isUp=s.stage?s.stage!=='original':assetFilterType(s)==='upscaled';
      if(isUp!==normal)continue;
      const row={id:p.id,source:s,at:p.startTick/model.timeScale};
      rows.push(row);
      const candidates=options.get(s.pairKey)||[];
      if(!s.pairKey){row.reason='replaceUnknown';continue;}
      if(!s.file||s.missing||s.error){row.reason='MISSING_MEDIA';continue;}
      if(!candidates.length){row.reason='replaceMissing';continue;}
      const dest=[...candidates].sort(compareAssets).at(-1);
      if(candidates.filter(c=>c.stage===dest.stage).length!==1){row.reason='replaceAmbiguous';continue;}
      row.destination=dest;
      try{changes.set(p.id,model.replacement(p,dest));}
      catch(e){row.reason=e.message;}
    }
    // Validate the whole batch first. Replacing every video can remove the old
    // stream clock completely, even when both clocks cannot coexist.
    let state=null;
    if(changes.size){
      try{state=model.replacementState(changes);}
      catch{
        const accepted=new Map();
        for(const row of rows){
          if(!changes.has(row.id))continue;
          accepted.set(row.id,changes.get(row.id));
          try{state=model.replacementState(accepted);}
          catch(e){accepted.delete(row.id);row.reason=e.message;}
        }
      }
    }
    return {state,rows,count:rows.filter(row=>!row.reason).length};
  }
  root.MVWorkflow={read,resolvePrep,parse,bind,report,assetFilterType,compareAssets,replacementPlan};
})(globalThis);
