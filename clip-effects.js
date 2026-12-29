// Isolated per-placement animation controls for the clip dialog.
(()=>{
  'use strict';
  const $=id=>document.getElementById(id),{t}=MVI18n;
  const {effectKeys,cameraLimits,colorLimits,maxEffectFrames}=MVModel;
  const presets={
    zoomIn:{zoomEnd:115},zoomOut:{zoomStart:115},
    left:{xStart:100,xEnd:0},right:{xStart:0,xEnd:100},
    up:{yStart:100,yEnd:0},down:{yStart:0,yEnd:100}
  };
  function camera(name,ease='smooth'){
    const zoom=['left','right','up','down'].includes(name)?110:100;
    return {zoomStart:zoom,zoomEnd:zoom,xStart:50,xEnd:50,yStart:50,yEnd:50,ease,...presets[name]};
  }
  function presetFor(c){
    if(!c)return 'none';
    return Object.keys(presets).find(name=>Object.entries(camera(name,c.ease)).every(([k,v])=>c[k]===v))||'custom';
  }
  function track(key,mode,base){
    const extreme=key==='soft'?100:-100;
    return {mode,start:extreme,end:mode==='full'?base:extreme,inFrames:12,outFrames:12};
  }
  const options=names=>names.map(n=>`<option value="${n}" data-i18n="fx_${n}"></option>`).join('');
  const number=(id,limits,help)=>`<input type="number" id="${id}" min="${limits[0]}" max="${limits[1]}" step="1" data-title="${help}">`;
  const ends=['Start','End'];
  function trackPanel(key){
    const id='fx-'+key;
    return `<div class="fx-track">
      <div class="fx-heading"><label for="${id}" data-i18n="color_${key}"></label>
        <select id="${id}" data-title="fxMode">${options(['none','in','out','both','full'])}</select>
      </div>
      ${ends.map(side=>`<div class="fx-edge" id="${id}-${side}" hidden>
        <button data-seek="${side}" data-title="fx${side}Help" data-i18n="fx${side}"></button>
        <input type="range" id="${id}-${side}Slider" min="${colorLimits[key][0]}" max="${colorLimits[key][1]}" data-title="fx_${key}">
        ${number(id+'-'+side+'Value',colorLimits[key],'fx_'+key)}
        <div class="fx-duration">${number(id+'-'+side+'Frames',[1,maxEffectFrames],'fxFrames')} f</div>
      </div>`).join('')}
    </div>`;
  }
  function cameraPanel(){
    return `<div class="fx-heading"><label for="fx-camera" data-i18n="fxCamera"></label>
      <select id="fx-camera" data-title="fxCameraHelp">${options(['none',...Object.keys(presets),'custom'])}</select></div>
      <div id="fxCameraGrid" hidden>
        <span>%</span>${ends.map(side=>`<button id="fxShow${side}" data-seek="${side}" data-title="fx${side}Help" data-i18n="fx${side}"></button>`).join('')}
        ${Object.entries(cameraLimits).map(([key,limits])=>`<span data-i18n="fx_${key}"></span>
          ${ends.map(side=>number('fx-'+key+side,limits,'fx_'+key+'Help')).join('')}`).join('')}
        <label for="fx-ease" data-i18n="fxEase"></label>
        <select id="fx-ease" data-title="fxEaseHelp">${options(['smooth','linear'])}</select>
      </div>`;
  }
  class ClipEffects {
    constructor(editor){
      this.editor=editor;
      $('clipEffectControls').innerHTML=effectKeys.map(trackPanel).join('')+cameraPanel();
      $('fxTiming').dataset.title='fxTimingHelp';
      this.tabs=Array.from(document.querySelectorAll('.clip-look-tabs [role="tab"]'));
      for(const [index,tab] of this.tabs.entries()){
        tab.onclick=()=>this.select(tab);
        tab.onkeydown=e=>{
          if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
          e.stopPropagation();e.preventDefault();
          const offset=e.key==='ArrowLeft'?-1:1;
          const next=e.key==='Home'?this.tabs[0]:e.key==='End'?this.tabs.at(-1):
            this.tabs[(index+offset+this.tabs.length)%this.tabs.length];
          this.select(next);next.focus();
        };
      }
      $('fxReset').onclick=()=>{this.draft={};this.changed();};
      for(const key of effectKeys){
        const id='fx-'+key;
        $(id).onchange=()=>{
          const mode=$(id).value;
          if(mode==='none')delete this.draft[key];
          else{
            const normal=key==='brightness'?0:editor.colorDraft[key]||0;
            const prev=this.draft[key];
            if(!prev||mode==='full'||prev.mode==='full')this.draft[key]=track(key,mode,normal);
            else prev.mode=mode;
          }
          this.changed();
        };
        for(const side of ends){
          const field=id+'-'+side,prop=side.toLowerCase();
          this.bindNumber(field+'Value',n=>this.draft[key][prop]=n);
          this.bindNumber(field+'Frames',n=>this.draft[key][side==='Start'?'inFrames':'outFrames']=n);
          $(field+'Slider').oninput=e=>{this.draft[key][prop]=Number(e.target.value);this.changed();};
        }
      }
      $('fx-camera').onchange=e=>{
        const name=e.target.value;
        if(name==='none')delete this.draft.camera;
        else this.draft.camera=camera(name,this.draft.camera?.ease);
        this.changed();
      };
      for(const key of Object.keys(cameraLimits))for(const side of ends){
        const prop=key+side;
        this.bindNumber('fx-'+prop,n=>this.draft.camera[prop]=n);
      }
      $('fx-ease').onchange=e=>{this.draft.camera.ease=e.target.value;this.changed();};
      for(const button of $('clipEffectControls').querySelectorAll('[data-seek]'))button.onclick=()=>{
        const {from,to}=MVModel.effectWindow(editor.model,this.placement);
        editor.preview.pause();editor.preview.seek(button.dataset.seek==='End'?to:from);
        if(editor.preview.time<editor.timeline.viewStart||editor.preview.time>editor.timeline.viewEnd)editor.timeline.fit('clip');
      };
    }
    get placement(){return this.editor.items.find(p=>p.id===this.editor.id);}
    bindNumber(id,write){
      const el=$(id);
      el.oninput=()=>{
        if(!el.validity.valid||!Number.isInteger(el.valueAsNumber))return;
        write(el.valueAsNumber);this.changed();
      };
      el.onblur=()=>this.render();
    }
    select(active){
      if(this.editor.preview.painter.compare)this.editor.compare(false);
      if(this.editor.meter.picking)this.editor.meter.mode(false);
      for(const tab of this.tabs){
        const selected=active===tab;
        tab.tabIndex=selected?0:-1;tab.setAttribute('aria-selected',String(selected));
        $(tab.getAttribute('aria-controls')).hidden=!selected;
      }
    }
    open(p){
      this.draft=structuredClone(p.effects||{});
      if(!this.editor.open)this.select($('clipColorTab'));
      $('clipEffectControls').scrollTop=0;
    }
    apply(p){
      if(Object.keys(this.draft).length)p.effects=structuredClone(this.draft);
      else delete p.effects;
    }
    changed(){
      const e=this.editor;if(e.closing)return;
      this.apply(this.placement);this.apply(e.view.placements[0]);
      this.render();e.timeline.drawEffects(this.placement);
      e.preview.request(e.preview.time);
    }
    render(){
      const {span}=MVModel.effectWindow(this.editor.model,this.placement);
      let shortened=false;
      const set=(id,val,label)=>{
        const el=$(id);
        if(el!==document.activeElement||el.type!=='number')el.value=val;
        el.setAttribute('aria-label',label);
      };
      $('clipEffectsTab').classList.toggle('has-effects',Object.keys(this.draft).length>0);
      for(const key of effectKeys){
        const id='fx-'+key,e=this.draft[key],name=t('color_'+key);
        set(id,e?.mode||'none',name);
        if(e&&e.mode!=='full'&&span+1e-6<(e.mode==='out'?0:e.inFrames)+(e.mode==='in'?0:e.outFrames))shortened=true;
        for(const side of ends){
          const field=id+'-'+side,label=name+' · '+t('fx'+side);
          $(field).hidden=!e||e.mode===(side==='Start'?'out':'in');
          if($(field).hidden)continue;
          const value=e[side.toLowerCase()];
          set(field+'Slider',value,label);set(field+'Value',value,label);
          const frames=side==='Start'?e.inFrames:e.outFrames;
          set(field+'Frames',frames,label+' · '+t('fxFrames'));
          $(field+'Frames').parentElement.hidden=e.mode==='full';
          $(field+'Frames').title=t('fxFrames')+' · '+(frames/this.editor.model.fps).toFixed(3)+' s';
        }
      }
      const c=this.draft.camera;
      set('fx-camera',presetFor(c),t('fxCamera'));
      $('fxCameraGrid').hidden=!c;
      if(c){
        for(const key of Object.keys(cameraLimits))for(const side of ends){
          set('fx-'+key+side,c[key+side],t('fx_'+key)+' · '+t('fx'+side)+' (%)');
        }
        set('fx-ease',c.ease,t('fxEase'));
      }
      $('fxReset').disabled=!Object.keys(this.draft).length;
      $('fxTiming').textContent=shortened?t('fxShort'):Number(this.editor.model.fps.toFixed(3))+' fps';
      $('fxTiming').classList.toggle('shortened',shortened);
    }
  }
  window.MVClipEffects=ClipEffects;
})();
