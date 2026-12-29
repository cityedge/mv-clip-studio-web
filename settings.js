// Portable browser preferences. Never serialize project state or directory handles.
(function(root){
  'use strict';
  const format='mv-clip-studio-settings',app='MV Clip Studio Web',version=1;
  const $=id=>document.getElementById(id),{t}=MVI18n,library=MVUserPresets;
  const storageKeys={language:'mv-clip-studio-language',previewQuality:'mv-clip-studio-preview-quality',previewRatio:'mv-clip-studio-preview-ratio'};
  const qualities={auto:'previewAuto',high:'previewHigh',light:'previewLight'};
  const record=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
  function fields(value,allowed){
    if(!record(value)||Object.keys(value).some(k=>!allowed.includes(k)))throw Error('prefsInvalid');
  }
  function parse(text){
    const file=JSON.parse(text.replace(/^\uFEFF/,''));
    fields(file,['format','version','app','settings','userPresets']);
    if(file.format!==format||file.app!==app||file.version!==version||
      (file.settings===undefined&&file.userPresets===undefined))throw Error('prefsInvalid');
    if(file.settings!==undefined){
      const s=file.settings;
      fields(s,Object.keys(storageKeys));
      if(!['ja','en'].includes(s.language)||typeof s.previewQuality!=='string'||!Object.hasOwn(qualities,s.previewQuality)||
        !Number.isInteger(s.previewRatio)||s.previewRatio<35||s.previewRatio>75)throw Error('prefsInvalid');
    }
    if(file.userPresets!==undefined){
      if(!Array.isArray(file.userPresets))throw Error('prefsInvalid');
      const names=new Set();
      for(const item of file.userPresets){
        fields(item,['name','recipe']);
        fields(item.recipe,['id','strength','details']);
        library.validatePreset(item);
        const key=library.normalized(item.name);
        if(names.has(key))throw Error('prefsInvalid');
        names.add(key);
      }
    }
    return file;
  }
  function propose(incoming,existing){
    const byName=new Map(existing.map(item=>[library.normalized(item.name),item]));
    const used=new Set([...byName.keys(),...incoming.map(item=>library.normalized(item.name))]);
    return incoming.map(({name,recipe})=>{
      const old=byName.get(library.normalized(name));
      if(!old)return {action:'add',name,recipe};
      if(library.same(recipe,old.recipe))return {action:'same',name,recipe};
      let i=2,alias;
      do{
        const suffix=' ('+(i++)+')';
        const short=name.slice(0,80-suffix.length).replace(/[\uD800-\uDBFF]$/,'').trimEnd();
        alias=short+suffix;
      }while(used.has(library.normalized(alias)));
      used.add(library.normalized(alias));
      return {action:'rename',name,recipe,old,alias};
    });
  }
  function changes(rows,existing){
    const used=new Set(existing.map(item=>library.normalized(item.name))),result=[];
    for(const row of rows){
      if(row.action==='same'||row.action==='skip')continue;
      const name=row.action==='rename'?row.alias.trim():row.name;
      if(row.action==='overwrite')result.push({name,recipe:row.recipe,original:row.old});
      else{
        if(!library.validName(name))throw Error('userPresetInvalid');
        const key=library.normalized(name);
        if(used.has(key))throw Error('userPresetDuplicate');
        used.add(key);
        result.push({name,recipe:row.recipe});
      }
    }
    return result;
  }

  // Preferences and presets use different browser stores. Restore only our own
  // writes if a preset transaction fails or a localStorage write is denied.
  function persist(values){
    const previous=[];
    function rollback(){
      for(const [key,old,next] of previous){
        if(localStorage.getItem(key)!==next)continue;
        if(old===null)localStorage.removeItem(key);else localStorage.setItem(key,old);
      }
    }
    try{
      for(const [field,value] of Object.entries(values)){
        const key=storageKeys[field],next=String(value),old=localStorage.getItem(key);
        if(next===old)continue;
        localStorage.setItem(key,next);previous.push([key,old,next]);
      }
    }catch(e){rollback();throw e;}
    return rollback;
  }
  function setup({read,apply,pause}){
    const dialog=$('settingsDialog'),include=$('prefsIncludePresets'),basic=$('prefsIncludeBasic');
    const language=$('prefsLanguage'),quality=$('prefsQuality'),ratio=$('prefsRatio'),status=$('prefsStatus');
    const input=$('prefsFile'),review=$('prefsReview'),confirm=$('prefsConfirm');
    let pending=null,busy=false,available=false,count=0,request=0;
    function message(key,fail=false,args={}){
      status.textContent=key?t(key,args):'';status.hidden=!key;status.classList.toggle('error',fail);
    }
    function controls(){
      const preview=!!pending;
      review.hidden=!preview;
      $('prefsBasic').hidden=preview;
      $('prefsTransferTitle').textContent=t(preview?'prefsCheck':'prefsTransfer');
      $('prefsNote').textContent=t(preview?'prefsCheckHint':'prefsNote');
      $('prefsExport').hidden=$('prefsImport').hidden=preview;
      $('prefsBack').hidden=confirm.hidden=!preview;
      include.disabled=busy||!available||preview&&!pending.file.userPresets;
      basic.disabled=busy||preview&&!pending.file.settings;
      const n=preview?pending.file.userPresets?.length:count;
      $('prefsCount').textContent=n===undefined||!available?'':'('+n+')';
      const empty=!include.checked&&!basic.checked;
      $('prefsExport').disabled=$('prefsImport').disabled=busy||empty;
      $('prefsBack').disabled=$('prefsClose').disabled=busy;
      language.disabled=quality.disabled=ratio.disabled=busy;
      confirm.disabled=busy||empty||(!basic.checked&&!pending?.rows.some(row=>!['same','skip'].includes(row.action)));
      $('prefsRows').hidden=!include.checked;
      $('prefsChanges').hidden=!basic.checked;
    }
    function sync(){
      const s=read();
      language.value=s.language;quality.value=s.previewQuality;ratio.value=s.previewRatio;
      $('prefsRatioValue').value=s.previewRatio+'%';
      controls();
    }
    function edit(){
      const s={language:language.value,previewQuality:quality.value,previewRatio:ratio.valueAsNumber};
      const before=read();
      apply(s);sync();
      try{
        persist(Object.fromEntries(Object.entries(s).filter(([k,v])=>before[k]!==v)));
        message(available?'':'prefsNoLibrary',!available);
      }
      catch{message('prefsTemporary',true);}
    }
    language.onchange=quality.onchange=ratio.oninput=edit;
    function refreshCount(){
      const ticket=++request;
      library.list().then(items=>{
        if(ticket!==request||!dialog.open||pending)return;
        count=items.length;available=true;controls();
      }).catch(()=>{
        if(ticket!==request||!dialog.open||pending)return;
        available=false;include.checked=false;controls();message('prefsNoLibrary',true);
      });
    }
    $('settingsButton').onclick=()=>{
      pause();pending=null;available=true;include.checked=basic.checked=true;
      message('');sync();dialog.showModal();refreshCount();
    };
    function back(){
      if(!pending)return;
      [include.checked,basic.checked]=pending.selection;
      pending=null;
      $('prefsRows').replaceChildren();$('prefsChanges').replaceChildren();
      message('');sync();refreshCount();
    }
    $('prefsBack').onclick=back;
    $('prefsClose').onclick=()=>dialog.close();
    dialog.oncancel=e=>{if(busy||pending){e.preventDefault();if(!busy)back();}};
    dialog.onclose=()=>{++request;pending=null;$('prefsRows').replaceChildren();};
    include.onchange=basic.onchange=()=>{message('');controls();};
    $('prefsExport').onclick=async()=>{
      busy=true;controls();message('');
      try{
        const file={format,version,app};
        if(basic.checked)file.settings=read();
        if(include.checked)file.userPresets=(await library.list()).map(({name,recipe})=>({name,recipe}));
        const link=document.createElement('a');
        const data=new Blob([JSON.stringify(file,null,2)+'\n'],{type:'application/json'});
        link.href=URL.createObjectURL(data);link.download='MV-Clip-Studio-Web-settings.json';
        link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
        message('prefsDownloaded');
      }catch{message('prefsExportFailed',true);}
      finally{busy=false;controls();}
    };
    $('prefsImport').onclick=()=>input.click();
    function showReview(){
      const {file,rows}=pending;
      const summary=$('prefsChanges'),list=$('prefsRows');
      summary.replaceChildren();list.replaceChildren();
      if(file.settings){
        const now=read(),next=file.settings;
        const lang=value=>value==='ja'?'日本語':'English';
        for(const [key,field,label] of [['prefsLanguage','language',lang],
          ['previewQuality','previewQuality',v=>t(qualities[v])],['prefsWidth','previewRatio',v=>v+'%']]){
          const row=document.createElement('div'),value=document.createElement('span');
          row.textContent=t(key);value.textContent=label(now[field])+' → '+label(next[field]);row.append(value);summary.append(row);
        }
      }
      if(file.userPresets&&!rows.length)list.textContent=t('prefsEmpty');
      for(const row of rows){
        const item=document.createElement('div'),name=document.createElement('span');
        name.textContent=row.name;item.append(name);list.append(item);
        if(!row.old){
          const what=document.createElement('span');what.textContent=t('prefs_'+row.action);item.append(what);continue;
        }
        item.className='prefs-conflict';
        const select=document.createElement('select'),alias=document.createElement('input');
        select.setAttribute('aria-label',t('prefsConflict')+' '+row.name);
        for(const k of ['rename','overwrite','skip'])select.add(new Option(t('prefs_'+k),k));
        alias.maxLength=80;alias.value=row.alias;alias.setAttribute('aria-label',t('userPresetName')+' '+row.name);
        select.onchange=()=>{row.action=select.value;alias.hidden=row.action!=='rename';message('');controls();};
        alias.oninput=()=>{row.alias=alias.value;message('');};
        item.append(select,alias);
      }
    }
    input.onchange=async()=>{
      const file=input.files[0];input.value='';if(!file)return;
      ++request;busy=true;controls();message('');
      try{
        const data=parse(await file.text());
        let existing=[];
        if(data.userPresets&&available){
          try{existing=await library.list();}catch{available=false;include.checked=false;}
        }
        if(!data.settings&&!available)throw Error('prefsNoLibrary');
        pending={file:data,existing,rows:available?propose(data.userPresets??[],existing):[],selection:[include.checked,basic.checked]};
        include.checked=include.checked&&!!data.userPresets&&available;
        basic.checked=basic.checked&&!!data.settings;
        $('prefsFileName').textContent=file.name;
        showReview();
        if(data.userPresets&&!available)message('prefsNoLibrary',true);
      }catch(e){pending=null;message(e.message==='prefsNoLibrary'?e.message:'prefsInvalid',true);}
      finally{busy=false;controls();}
    };
    confirm.onclick=async()=>{
      const {file,existing,rows}=pending;
      let rollback;
      try{
        const selected=include.checked?changes(rows,existing):[];
        busy=true;controls();
        if(basic.checked)rollback=persist(file.settings);
        await library.importPresets(selected);
        if(basic.checked)apply(file.settings);
        const skipped=include.checked?rows.length-selected.length:0;
        const done=include.checked?'prefsDone':'prefsBasicDone';
        back();message(done,false,{count:selected.length,skipped});
      }catch(e){
        rollback?.();
        const key=e.message==='userPresetConflict'?'prefsChanged':
          ['userPresetInvalid','userPresetDuplicate'].includes(e.message)?e.message:'prefsImportFailed';
        message(key,true);
      }finally{busy=false;controls();}
    };
  }
  root.MVSettings={setup,storageKeys};
})(globalThis);
