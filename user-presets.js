/* The library belongs to this browser origin. Projects receive a copy of a
 * recipe, never a reference to the library or an entry's display name. */
(function(root){
  'use strict';
  const {defaults,settings,withDetails,validateDetails,fields}=MVColorPresets;
  const keys=Object.keys(fields);
  const dbName='mv-clip-studio-user-presets';
  const $=id=>document.getElementById(id),{t}=MVI18n;
  const normalized=name=>name.normalize('NFKC').toLowerCase();
  const validName=name=>typeof name==='string'&&name.length>0&&name.length<=80&&
    name===name.trim()&&!/[\u0000-\u001f\u007f-\u009f]/.test(name);
  function same(a,b){
    if(!a||!b)return a===b;
    if(a.id!==b.id||a.strength!==b.strength)return false;
    const x=settings(a),y=settings(b);
    return x===y||keys.every(k=>x[k]===y[k]);
  }
  function snapshot(look){
    return {id:look.id,strength:look.strength,details:{...settings(look)}};
  }
  function validatePreset({name,recipe:r}){
    if(!validName(name)||!r||typeof r.id!=='string'||!Object.hasOwn(defaults,r.id)||
      !Number.isInteger(r.strength)||r.strength<0||r.strength>150)throw Error('userPresetUnavailable');
    validateDetails(r.details);
  }
  function validate(entry){
    if(typeof entry.id!=='string'||!entry.id||!Number.isSafeInteger(entry.revision)||entry.revision<1)
      throw Error('userPresetUnavailable');
    validatePreset(entry);
  }
  // Recheck every chosen destination against the same IndexedDB snapshot.
  // Unrelated edits from another tab are retained, a stale target aborts the batch.
  function merge(store,entries,changes){
    const byName=new Map(entries.map(item=>[normalized(item.name),item]));
    for(const {name,recipe,original} of changes){
      validatePreset({name,recipe});
      const key=normalized(name),current=byName.get(key);
      if(current?.id!==original?.id||current?.revision!==original?.revision)throw Error('userPresetConflict');
      const entry={id:current?.id??crypto.randomUUID(),revision:(current?.revision??0)+1,
        name:current?.name??name,recipe:snapshot(recipe)};
      store.put(entry);byName.set(key,entry);
    }
    return [...byName.values()];
  }
  function openDB(){
    return new Promise((resolve,reject)=>{
      const request=indexedDB.open(dbName,1);
      let failed=false;
      request.onupgradeneeded=()=>request.result.createObjectStore('presets',{keyPath:'id'});
      request.onblocked=request.onerror=()=>{failed=true;reject(Error('userPresetUnavailable'));};
      request.onsuccess=()=>failed?request.result.close():resolve(request.result);
    });
  }
  // Read, check the original revision and write in a single transaction.
  // A stale manager in a second window cannot silently undo a later edit.
  async function transact(action,original,name,recipe){
    const db=await openDB();
    try{
      return await new Promise((resolve,reject)=>{
        const tx=db.transaction('presets',action?'readwrite':'readonly');
        const store=tx.objectStore('presets'),request=store.getAll();
        let entries,result,error;
        tx.oncomplete=()=>resolve({entries,result});
        tx.onabort=()=>reject(error||tx.error);
        request.onsuccess=()=>{
          try{
            entries=request.result;
            entries.forEach(validate);
            if(!action)return;
            if(action==='import'){entries=merge(store,entries,original);return;}
            const index=entries.findIndex(item=>item.id===original?.id);
            const old=entries[index];
            if(action!=='add'&&(!old||old.revision!==original.revision))throw Error('userPresetConflict');
            if(action==='delete'){
              store.delete(old.id);entries.splice(index,1);return;
            }
            if(action==='overwrite')name=old.name;
            if(!validName(name))throw Error('userPresetInvalid');
            if(entries.some(item=>item!==old&&normalized(item.name)===normalized(name)))throw Error('userPresetDuplicate');
            result={id:old?.id??crypto.randomUUID(),revision:(old?.revision??0)+1,name,
              recipe:action==='rename'?old.recipe:recipe};
            validate(result);
            if(old)entries[index]=result;else entries.push(result);
            store.put(result);
          }catch(e){error=e;tx.abort();}
        };
      });
    }finally{db.close();}
  }

  const dialog=$('userPresetDialog'),target=$('userPresetTarget'),name=$('userPresetName');
  const submit=$('userPresetSubmit'),remove=$('userPresetDelete'),cancel=$('userPresetCancel');
  const error=$('userPresetError');
  let entries=[],loaded=false,unavailable=false,revision=0,channel;
  let operation,writing=false;
  const panels=[];
  const matching=look=>look&&entries.find(item=>same(item.recipe,look));
  function label(look){
    return matching(look)?.name??t(look?'preset_'+look.id:'presetNone');
  }
  function install(items){
    ++revision;loaded=true;unavailable=false;
    entries=items.sort((a,b)=>a.name.localeCompare(b.name,'ja',{numeric:true}));
    for(const panel of panels)panel.refresh();
    window.dispatchEvent(new Event('userpresetschange'));
  }
  async function reload(){
    const ticket=++revision;
    try{
      const data=await transact();
      if(ticket===revision)install(data.entries);
    }catch{
      if(ticket!==revision)return;
      unavailable=true;
      for(const panel of panels)panel.refresh();
    }
  }
  try{
    channel=new BroadcastChannel(dbName);
    channel.onmessage=()=>void reload();
  }catch{window.addEventListener('focus',()=>void reload());}
  void reload();

  function show(saving,look,selected,onSaved){
    if(unavailable){void reload();return;}
    operation={saving,recipe:saving?snapshot(look):null,items:entries,onSaved,deleting:false};
    target.replaceChildren();
    if(saving)target.add(new Option(t('userPresetNew'),''));
    for(const item of entries)target.add(new Option(item.name,item.id));
    if(selected)target.value=selected.id;
    $('userPresetTitle').textContent=t(saving?'userPresetSaveTitle':'userPresetManageTitle');
    $('userPresetTargetLabel').textContent=t(saving?'userPresetTarget':'userPresetGroup');
    configure();
    dialog.showModal();
    if(saving&&selected)target.focus();else{name.focus();name.select();}
  }
  function configure(){
    const {saving,deleting,items}=operation;
    const old=items.find(item=>item.id===target.value);
    operation.original=old;
    operation.action=deleting?'delete':saving?(old?'overwrite':'add'):'rename';
    $('userPresetNameRow').hidden=deleting||saving&&!!old;
    name.value=old?.name??'';
    error.hidden=true;
    remove.hidden=deleting||saving;
    target.disabled=deleting;
    submit.classList.toggle('primary',!deleting);
    submit.classList.toggle('danger',deleting);
    submit.textContent=t('userPreset_'+operation.action);
    $('userPresetHelp').textContent=t('userPresetHelp_'+operation.action,{name:old?.name??''});
    submit.disabled=operation.action==='rename';
  }
  target.onchange=configure;
  name.oninput=()=>{
    error.hidden=true;
    submit.disabled=operation.action==='rename'&&name.value.trim()===operation.original.name;
  };
  remove.onclick=()=>{
    operation.deleting=true;configure();cancel.focus();
  };
  cancel.onclick=()=>{
    if(operation.deleting){operation.deleting=false;configure();remove.focus();}
    else dialog.close();
  };
  dialog.oncancel=e=>{if(writing)e.preventDefault();};
  $('userPresetForm').onsubmit=async e=>{
    e.preventDefault();
    if(writing||submit.disabled)return;
    const {action,original,recipe,onSaved}=operation;
    const controls=[...dialog.querySelectorAll('button,input,select')].filter(el=>!el.disabled);
    writing=true;error.hidden=true;
    for(const el of controls)el.disabled=true;
    try{
      const data=await transact(action,original,name.value.trim(),recipe);
      install(data.entries);
      dialog.close();
      onSaved(action,data.result);
      channel?.postMessage('refresh');
    }catch(e){
      const key=['userPresetInvalid','userPresetDuplicate','userPresetConflict'].includes(e?.message)?e.message:'userPresetWriteError';
      error.textContent=t(key);error.hidden=false;
      if(key==='userPresetConflict')void reload();
    }finally{
      for(const el of controls)el.disabled=false;
      writing=false;
      if(!error.hidden&&!$('userPresetNameRow').hidden)name.focus();
    }
  };

  // Selection is a UI hint only. Keep the chosen starting values during a
  // slider gesture. When reopening a project, match by content if possible.
  function attach(picker,local,redraw){
    const prefix=local?'clipPreset':'preset';
    const group=document.createElement('optgroup');
    group.dataset.group='userPresetGroup';
    const area=picker.closest('.preset-row');
    const bar=document.createElement('div');
    bar.className='user-preset-actions';
    const status=document.createElement('span');
    status.setAttribute('role','status');
    function button(id,label){
      const el=document.createElement('button');
      el.type='button';el.id=prefix+id;
      el.dataset.i18n=label;el.dataset.title=label+'Hint';
      el.setAttribute('aria-haspopup','dialog');el.setAttribute('aria-controls',dialog.id);
      return el;
    }
    const save=button('Save','userPresetSave'),manage=button('Manage','userPresetManage');
    bar.append(area.querySelector('.preset-description'),status,save,manage);area.after(bar);
    let current,selected,editing=false,timer;
    const refresh=(notify=true)=>{
      group.label=t('userPresetGroup');
      group.replaceChildren(...entries.map(item=>new Option(item.name,'user:'+item.id)));
      if(entries.length)picker.insertBefore(group,picker.querySelector('optgroup:not([data-group="userPresetGroup"])'));
      else group.remove();
      const updated=selected&&entries.find(item=>item.id===selected.id);
      selected=updated&&same(updated.recipe,selected.recipe)?updated:matching(current);
      if(notify)redraw();
    };
    function saved(action,item){
      if(action==='add'||action==='overwrite')selected=item;
      redraw();
      clearTimeout(timer);
      status.textContent=t(action==='delete'?'userPresetDeleted':action==='rename'?'userPresetRenamed':'userPresetSaved');
      timer=setTimeout(()=>{if(!unavailable)status.textContent='';},3500);
    }
    save.onclick=()=>show(true,current,selected,saved);
    manage.onclick=()=>show(false,null,selected,saved);
    panels.push({refresh});
    if(loaded)refresh(false);
    return {
      edit(change){
        editing=true;
        try{change();}finally{editing=false;}
      },
      choose(value){
        selected=entries.find(item=>'user:'+item.id===value);
        if(!selected)return;
        const {id,strength,details}=selected.recipe;
        return withDetails({id,strength,enabled:true},details);
      },
      sync(look,disabled){
        const changed=!same(current,look);
        current=look;
        if(changed&&!editing)selected=matching(current);
        save.disabled=disabled||!current||!loaded||unavailable;
        manage.disabled=!unavailable&&!entries.length;
        status.classList.toggle('warning',unavailable);
        if(unavailable)status.textContent=t('userPresetUnavailable');
        else if(changed||status.dataset.failed)status.textContent='';
        status.dataset.failed=unavailable?'1':'';
        if(selected)picker.value='user:'+selected.id;
        return selected?.recipe;
      }
    };
  }
  async function list(){
    const {entries}=await transact();
    return entries.sort((a,b)=>a.name.localeCompare(b.name,'ja',{numeric:true}));
  }
  async function importPresets(changes){
    if(!changes.length)return;
    const data=await transact('import',changes);
    install(data.entries);
    channel?.postMessage('refresh');
  }
  root.MVUserPresets={attach,label,list,importPresets,normalized,validatePreset,validName,same};
})(globalThis);
