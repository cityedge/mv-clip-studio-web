(function(root){
  'use strict';
  const $=id=>document.getElementById(id),{t,time}=MVI18n;
  const tabs=['assets','title','output','upscale'];
  class OutputPanel{
    constructor(model,callbacks){
      this.model=model;this.callbacks=callbacks;this.tab='assets';
      for(const name of tabs){
        $(name+'Tab').onclick=()=>this.selectTab(name);
        $(name+'Tab').onkeydown=e=>{
          if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
          e.preventDefault();
          const next=(tabs.indexOf(name)+(e.key==='ArrowLeft'?-1:1)+tabs.length)%tabs.length;
          this.selectTab(e.key==='Home'?tabs[0]:e.key==='End'?tabs.at(-1):tabs[next]);
          $(this.tab+'Tab').focus();
        };
      }
      $('sizePreset').onchange=()=>{const values=$('sizePreset').value.split('x').map(Number);if(values.length===2)this.resize(...values);};
      $('applySize').onclick=()=>this.resize(Number($('projectWidth').value),Number($('projectHeight').value));
      for(const [id,other]of [['projectWidth','projectHeight'],['projectHeight','projectWidth']])$(id).oninput=()=>{
        if(!$('sizeLock').checked)return;const ratio=model.outputSize.width/model.outputSize.height,value=Number($(id).value);
        if(value>0)$(other).value=Math.max(2,Math.round((id==='projectWidth'?value/ratio:value*ratio)/2)*2);
      };
      $('useSourceSize').onclick=()=>{const s=model.sources.get($('sizeSource').value);if(s?.kind==='video')this.resize(s.width,s.height);};
      $('sizeSource').onchange=()=>{$('useSourceSize').disabled=!$('sizeSource').value||this.disabled;};
      $('projectFraming').onchange=()=>callbacks.edit(()=>model.configure({framing:$('projectFraming').value}));
      const fields={encodeMode:['mode',String],outputFps:['fps',Number],rateControl:['rateControl',String],videoQp:['quantizer',value=>value.trim()===''?NaN:Number(value)],videoMbps:['bitrate',value=>Math.round(Number(value)*1000000)],audioKbps:['audioBitrate',Number]};
      for(const [id,[key,convert]]of Object.entries(fields))$(id).onchange=()=>callbacks.edit(()=>model.configure({encoding:{...model.encoding,[key]:convert($(id).value)}}));
      $('exportName').onchange=()=>callbacks.edit(()=>model.configure({encoding:{...model.encoding,fileName:$('exportName').value,fileNameMode:'custom'}}));
      $('checkOutput').onclick=()=>this.check();
      $('exportRangeMode').onchange=()=>callbacks.edit(()=>{const old=model.exportRange,mode=$('exportRangeMode').value;model.configure({exportRange:mode==='full'?{...old,mode}:{mode,start:old.end>old.start&&old.end<=model.duration?old.start:0,end:old.end>old.start&&old.end<=model.duration?old.end:model.duration}});});
      $('applyExportRange').onclick=()=>callbacks.edit(()=>{const start=Number($('exportRangeStart').value),end=Number($('exportRangeEnd').value);if(!$('exportRangeStart').value||!$('exportRangeEnd').value||end>model.duration+1e-8)throw Error('INVALID_EXPORT_RANGE');model.configure({exportRange:{mode:'custom',start,end}});});
    }
    selectTab(name){
      this.tab=name;
      if(name==='output')this.selectReference();
      for(const key of tabs){const active=key===name;$(key+'Panel').hidden=!active;$(key+'Tab').setAttribute('aria-selected',String(active));$(key+'Tab').tabIndex=active?0:-1;}
      if(name==='title')this.callbacks.showTimeline();
    }
    selectReference(){if(!$('sizeSource').value&&$('sizeSource').options.length>1)$('sizeSource').selectedIndex=1;$('useSourceSize').disabled=this.disabled||!$('sizeSource').value;}
    resize(width,height){this.callbacks.edit(()=>this.model.configure({output:{width,height}}));}
    async check(){
      const revision=this.model.revision,music=this.callbacks.music();this.checking=true;this.failed=false;this.controller?.abort();this.controller=new AbortController();this.status='checkingOutput';this.renderState();
      try{const prepared=await MVMedia.prepareExport(this.model,music,this.controller.signal);if(revision!==this.model.revision||music!==this.callbacks.music())return;this.prepared=prepared;this.status='outputSupported';}
      catch(e){if(revision!==this.model.revision||e.name==='AbortError')return;this.status=MVI18n.has(e.message)?e.message:'operationFailed';this.failed=true;}
      finally{this.checking=false;this.renderState();}
    }
    render(disabled,music){
      const m=this.model,e=m.encoding,size=m.outputSize,key=JSON.stringify([m.revision,music?.id,m.duration,[...m.sources.values()].map(s=>[s.id,s.missing,s.error])]);
      if(key!==this.key){this.key=key;this.controller?.abort();this.prepared=null;this.status='';this.failed=false;}
      this.disabled=disabled;this.music=music;
      for(const el of $('outputPanel').querySelectorAll('input,select,button'))if(el.id!=='export')el.disabled=disabled;
      const values={projectWidth:size.width,projectHeight:size.height,projectFraming:m.framing,encodeMode:e.mode,outputFps:e.fps,rateControl:e.rateControl,videoQp:e.quantizer,videoMbps:e.bitrate/1000000,audioKbps:e.audioBitrate,exportName:m.exportFileName(music)};
      for(const [id,value]of Object.entries(values))$(id).value=value;
      const preset=size.width+'x'+size.height;$('sizePreset').value=[...$('sizePreset').options].some(o=>o.value===preset)?preset:'custom';
      const sources=[...m.sources.values()].filter(s=>s.kind==='video'&&s.width&&s.height&&!s.error&&!s.missing),selected=$('sizeSource').value;
      $('sizeSource').replaceChildren(new Option(t('sizeSource'),''));
      for(const s of sources)$('sizeSource').add(new Option(s.name+' — '+s.width+' × '+s.height,s.id));
      if(sources.some(s=>s.id===selected))$('sizeSource').value=selected;
      if(this.tab==='output')this.selectReference();
      $('useSourceSize').disabled=disabled||!$('sizeSource').value;
      $('qpField').hidden=e.rateControl!=='quantizer';$('bitrateField').hidden=e.rateControl==='quantizer';
      $('projectResolution').textContent=t('projectResolution',{width:size.width,height:size.height});
      const range=m.exportWindow,custom=m.exportRange.mode==='custom';$('exportRangeMode').value=m.exportRange.mode;$('exportRangeMode').disabled=disabled||!m.duration;
      for(const [id,value]of [['exportRangeStart',range.start],['exportRangeEnd',range.end]]){if(document.activeElement!==$(id))$(id).value=String(Number(value.toFixed(6)));$(id).max=String(m.duration);$(id).disabled=disabled||!custom;}
      $('applyExportRange').disabled=disabled||!custom;for(const id of ['exportRangeFields','applyExportRange','exportRangeHelp'])$(id).hidden=!custom;$('exportRangeInfo').textContent=t('exportTotal',{time:time(m.duration)});
      this.renderState();
    }
    renderState(){
      const m=this.model,e=m.encoding,reason=this.prepared?.reason||m.copyReason(),copy=this.prepared?this.prepared.mode==='copy':m.isCopy();
      const quality=e.rateControl==='quantizer'?'CQP '+e.quantizer:e.rateControl.toUpperCase()+' '+(e.bitrate/1000000).toFixed(1)+' Mbps';
      const range=m.exportWindow;let valid=true;try{m.checkedExportWindow();}catch{valid=false;}
      $('exportSummary').textContent=m.outputSize.width+' × '+m.outputSize.height+' · '+Number(m.outputFps.toFixed(3))+' fps · '+time(range.start)+' – '+time(range.end)+' ('+time(range.end-range.start)+') · '+(this.music?'AAC '+e.audioBitrate/1000+' kbps':t('silence'));
      $('exportMode').textContent=t(copy?(this.prepared?'copyMode':'copyCandidate'):'renderMode')+(copy?'':' · '+quality+' · '+t(reason));
      $('qualityHint').textContent=t(copy?'copyQualityHint':e.rateControl==='quantizer'?'cqpHint':'bitrateHint');
      for(const id of ['rateControl','videoQp','videoMbps'])$(id).disabled=this.disabled||copy;
      $('outputCheck').textContent=!valid&&m.placements.length?t('INVALID_EXPORT_RANGE'):this.status?t(this.status):'';$('outputCheck').classList.toggle('error-text',!valid||!!this.failed);if(!valid)$('export').disabled=true;
      $('checkOutput').disabled=this.disabled||this.checking||!m.placements.length;
    }
  }
  root.MVOutputPanel=OutputPanel;
})(globalThis);
