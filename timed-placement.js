(function(root){
  'use strict';
  function parse(name){
    // Download/collision counters belong to the filename, not its time range.
    // Accept counters with or without a space, including Japanese parentheses.
    const match=/^(.+)_([0-9]{3,})_([0-9]{3})-([0-9]{3,})_([0-9]{3})(?:\s*(?:\([0-9]+\)|（[0-9]+）))*\.(?:mp4|png|jpe?g|webp|bmp)$/i.exec(name);
    if(!match)return null;
    const startMs=Number(match[2])*1000+Number(match[3]),endMs=Number(match[4])*1000+Number(match[5]);
    if(!Number.isSafeInteger(startMs)||!Number.isSafeInteger(endMs)||endMs<=startMs)return null;
    return{label:match[1],start:startMs/1000,end:endMs/1000};
  }
  function timingFor(source){
    if(!source||source.kind==='audio'||source.cut?.kind==='cutin')return null;
    const cut=source.cut;
    return parse(source.name)??(cut?{label:cut.id,start:cut.start,end:cut.end,planned:true}:null);
  }
  function overlapError(model,source,start){
    const spans=model.placements.map(p=>({name:model.sources.get(p.sourceId).name,start:model.fullStart(p)/model.timeScale,end:model.fullEnd(p)/model.timeScale}));
    spans.push({name:source.name,start,end:start+(source.outTick-source.inTick)/source.timeScale});
    const events=spans.flatMap((s,i)=>[[s.start,1,i],[s.end,-1,i]]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]),active=new Set();
    for(const [at,change,i]of events){if(change<0)active.delete(i);else active.add(i);if(active.size>2)return Object.assign(Error('TIMED_OVERLAP'),{at,names:[...active].map(i=>spans[i].name)});}
    return Error('THREE_OVERLAP');
  }
  // Plan every placement before touching the live model or copying external files.
  function occupied(model,source){
    const timing=timingFor(source);if(!timing)return false;
    // Match full clip origins on the editing frame grid, independent of trims,
    // source identity, duration, or media clock. Images cropped at zero start at 0.
    const frame=Math.round((source.kind==='image'?Math.max(0,timing.start+model.musicStart):timing.start+model.musicStart)*model.fps);
    return model.placements.some(p=>Math.round(model.fullStart(p)/model.timeScale*model.fps)===frame);
  }
  function plan(model,sources,{fromList=false}={}){
    const entries=sources.map(source=>{const timing=timingFor(source);if(!timing||!['video','image'].includes(source.kind))throw Object.assign(Error('TIMED_NAME'),{fileName:source.name});return{source,timing};});
    // List order determines which take wins. File imports keep chronological, all-or-nothing placement.
    if(!fromList)entries.sort((a,b)=>a.timing.start-b.timing.start||a.source.name.localeCompare(b.source.name,'en',{numeric:true}));
    const draft=new MVModel.TimelineModel();draft.sources=new Map(model.sources);draft.register(sources);draft.restore(model.snapshot());
    const ids=[],mismatches=[];
    const placedCuts=new Set(model.placements.map(p=>model.sources.get(p.sourceId)?.cut?.id));
    for(const {source,timing}of entries){
      if(fromList&&source.cut&&placedCuts.has(source.cut.id))continue;
      if(occupied(draft,source)){
        if(fromList)continue;
        throw Object.assign(Error('TIMED_OCCUPIED'),{fileName:source.name});
      }
      try{ids.push(draft.place(source.id,timing.start+model.musicStart,timing.end-timing.start));}
      catch(e){
        // place() rolls back this candidate, including any media clock changes.
        if(fromList&&['THREE_OVERLAP','BEFORE_ZERO','TIME_RESOLUTION','MISSING_MEDIA','TRANSITION_CONFLICT','TRANSITION_OUTSIDE','INVALID_PROJECT'].includes(e.message))continue;
        if(e.message==='THREE_OVERLAP')throw overlapError(draft,source,draft.frameTick(timing.start+model.musicStart)/draft.timeScale);
        throw e;
      }
      if(source.cut)placedCuts.add(source.cut.id);
      const duration=(source.outTick-source.inTick)/source.timeScale;
      if(source.kind==='video'&&Math.abs(duration-(timing.end-timing.start))>1/(source.fps||draft.fps)+1e-7)mismatches.push(source.name);
    }
    return{draft,ids,mismatches,entries};
  }
  // Untimed stills are ordered like the asset list. Round cumulative boundaries,
  // not individual durations, so that rounding never opens a gap.
  function planStills(model,sources,musicDuration){
    if(model.placements.length||!sources.length||sources.some(s=>s.kind!=='image'||timingFor(s)))throw Error('INVALID_PROJECT');
    const draft=new MVModel.TimelineModel();
    draft.sources=model.sources;
    // An empty sequence has no video clock to retain after the last clip is removed.
    draft.restore({...model.snapshot(),timeScale:1});
    const fps=draft.fps,n=sources.length;
    const first=musicDuration?Math.max(0,Math.round(draft.musicStart*fps)):0;
    // The existing last-frame hold covers the sub-frame remainder of the song.
    const frames=musicDuration?Math.floor((draft.musicStart+musicDuration)*fps+1e-8)-first:Math.round(3*fps)*n;
    if(frames<n)throw Error('stillSongTooShort');
    const edge=i=>first+Math.round(i*frames/n);
    const items=sources.map((s,i)=>{
      if(!s.file||s.missing||s.error)throw Error('MISSING_MEDIA');
      draft.ensureScale(s);
      const start=edge(i),length=edge(i+1)-start;
      const ticks=Math.round(length*s.timeScale/fps);
      return {id:crypto.randomUUID(),sourceId:s.id,sourceInTick:s.inTick,sourceOutTick:s.inTick+ticks,
        startTick:draft.frameTick(start/fps),durationTick:draft.sourceTicks(s,ticks),priority:i+1};
    });
    draft.commit(items);
    return {draft,ids:items.map(p=>p.id),mismatches:[]};
  }
  // Move an existing placement without adding a take or resetting its edits.
  function align(model,id){
    const p=model.placements.find(p=>p.id===id),s=model.sources.get(p?.sourceId),timing=timingFor(s);
    if(!p||!timing||!['video','image'].includes(s.kind))throw Error('TIMED_NAME');
    const draft=new MVModel.TimelineModel();draft.sources=model.sources;draft.restore(model.snapshot());
    const items=draft.snapshot().placements,q=items.find(p=>p.id===id);
    q.startTick=draft.frameTick(timing.start+model.musicStart)+(s.kind==='image'?0:draft.sourceTicks(s,q.sourceInTick-s.inTick));
    if(q.startTick+q.durationTick<=0)throw Error('BEFORE_ZERO');
    draft.cropZero(q);draft.commit(items);
    return draft;
  }
  root.MVTimedPlacement={parse,timingFor,plan,planStills,align,occupied};
})(globalThis);
