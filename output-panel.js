(function(root){
  'use strict';
  const $=id=>document.getElementById(id),{t,time}=MVI18n;
  const tabs=['assets','global','title','output','upscale'];
  class OutputPanel{
    constructor(model,callbacks){
      this.model=model;this.callbacks=callbacks;this.tab='assets';
      const finish=(changes,group={})=>{
        if(this.disabled)return;
        this.compare(null,false);
        callbacks.finish(changes,group);
      };
      this.syncGlobal=MVUI.colorControls($('globalControls'),'globalColor',(key,value,group)=>{
        const globalColor={...model.globalColor};
        if(value)globalColor[key]=value;else delete globalColor[key];
        finish({globalColor,globalEnabled:true},group);
      });
      $('globalEnabled').onchange=e=>finish({globalEnabled:e.target.checked});
      $('globalReset').onclick=()=>finish({globalColor:{},colorPreset:null,globalEnabled:true});
      $('globalCompare').onclick=()=>this.compare(this.comparing?'':'global');
      const picker=$('colorPreset');
      for(const id of MVModel.presetIds){
        const option=new Option(t('preset_'+id),id);
        option.dataset.i18n='preset_'+id;picker.add(option);
      }
      picker.onchange=()=>{
        const id=picker.value;
        finish(id?{colorPreset:{id,enabled:true,strength:100},globalEnabled:true}:{colorPreset:null});
      };
      $('presetEnabled').onchange=e=>{
        const enabled=e.target.checked;
        finish({colorPreset:{...model.colorPreset,enabled},globalEnabled:enabled||model.globalEnabled});
      };
      const adjust=(strength,group)=>finish({colorPreset:{...model.colorPreset,strength,enabled:true},globalEnabled:true},group);
      let presetGroup={};
      $('presetStrength').oninput=e=>adjust(e.target.valueAsNumber,presetGroup);
      $('presetStrength').onchange=()=>{presetGroup={};};
      $('presetValue').onchange=e=>{
        if(e.target.value&&e.target.validity.valid)adjust(e.target.valueAsNumber);
        else e.target.value=model.colorPreset?.strength??100;
      };
      let zoomGroup={};
      $('outputZoom').oninput=e=>finish({outputZoom:e.target.valueAsNumber},zoomGroup);
      $('outputZoom').onchange=()=>{zoomGroup={};};
      $('outputZoomValue').onchange=e=>{
        if(e.target.value&&e.target.validity.valid)finish({outputZoom:e.target.valueAsNumber});
        else e.target.value=model.outputZoom;
      };
      $('zoomPreset').onclick=()=>finish({outputZoom:102});
      $('zoomReset').onclick=()=>finish({outputZoom:100});
      $('zoomCompare').onclick=()=>this.compare(this.comparing?'':'zoom');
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
      $('sizePreset').onchange=()=>{
        const preset=$('sizePreset').value;
        if(preset==='auto')callbacks.edit(()=>model.configure({outputMode:'auto'}));
        else if(preset==='custom'){
          if(model.outputMode==='auto')callbacks.edit(()=>model.configure({outputMode:'fixed'}));
          $('sizePreset').value='custom';
          $('projectWidth').focus();
        }else this.resize(...preset.split('x').map(Number));
      };
      $('applySize').onclick=()=>this.resize(Number($('projectWidth').value),Number($('projectHeight').value));
      for(const [id,other]of [['projectWidth','projectHeight'],['projectHeight','projectWidth']])$(id).oninput=()=>{
        if(!$('sizeLock').checked)return;const ratio=model.outputSize.width/model.outputSize.height,value=Number($(id).value);
        if(value>0)$(other).value=Math.max(2,Math.round((id==='projectWidth'?value/ratio:value*ratio)/2)*2);
      };
      $('projectFraming').onchange=()=>callbacks.edit(()=>model.configure({framing:$('projectFraming').value}));
      const fields={encodeMode:['mode',String],outputFps:['fps',Number],rateControl:['rateControl',String],videoQp:['quantizer',value=>value.trim()===''?NaN:Number(value)],videoMbps:['bitrate',value=>Math.round(Number(value)*1000000)],audioKbps:['audioBitrate',Number]};
      for(const [id,[key,convert]]of Object.entries(fields))$(id).onchange=()=>callbacks.edit(()=>model.configure({encoding:{...model.encoding,[key]:convert($(id).value)}}));
      $('exportName').onchange=()=>callbacks.edit(()=>model.configure({encoding:{...model.encoding,fileName:$('exportName').value,fileNameMode:'custom'}}));
      $('checkOutput').onclick=()=>this.check();
      $('exportRangeMode').onchange=()=>callbacks.edit(()=>{const old=model.exportRange,mode=$('exportRangeMode').value;model.configure({exportRange:mode==='full'?{...old,mode}:{mode,start:old.end>old.start&&old.end<=model.duration?old.start:0,end:old.end>old.start&&old.end<=model.duration?old.end:model.duration}});});
      $('applyExportRange').onclick=()=>callbacks.edit(()=>{const start=Number($('exportRangeStart').value),end=Number($('exportRangeEnd').value);if(!$('exportRangeStart').value||!$('exportRangeEnd').value||end>model.duration+1e-8)throw Error('INVALID_EXPORT_RANGE');model.configure({exportRange:{mode:'custom',start,end}});});
    }
    selectTab(name){
      if(this.tab!==name&&this.comparing)this.compare(null);
      this.tab=name;
      for(const key of tabs){const active=key===name;$(key+'Panel').hidden=!active;$(key+'Tab').setAttribute('aria-selected',String(active));$(key+'Tab').tabIndex=active?0:-1;}
      if(['title','global','output'].includes(name))this.callbacks.showTimeline();
    }
    compare(mode,redraw=true){
      this.comparing=mode;
      this.callbacks.compare(mode,redraw);
      this.renderCompare();
    }
    renderCompare(){
      MVUI.comparison($('globalCompare'),this.comparing==='global','compareGlobal');
      MVUI.comparison($('zoomCompare'),this.comparing==='zoom','compareZoom');
    }
    updateGlobalStatus(time){
      if(this.tab!=='global')return;
      const m=this.model,layers=m.renderAt(time).layers;
      const key=!m.hasGlobalColor?'globalInactive':this.comparing==='global'?'globalBefore':
        !layers.length?'globalHelp':layers.every(l=>l.p.skipGlobal)?'globalExcluded':
        layers.some(l=>l.p.skipGlobal)?'globalPartial':'globalActive';
      const status=$('globalStatus'),value=t(key);
      if(status.textContent!==value){status.textContent=value;status.classList.toggle('excluded',key==='globalExcluded'||key==='globalPartial');}
    }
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
      this.syncGlobal(m.globalColor);
      $('globalEnabled').checked=m.globalEnabled;
      for(const el of $('globalPanel').querySelectorAll('input,select,button'))el.disabled=disabled;
      const look=m.colorPreset;
      $('colorPreset').value=look?.id??'';
      $('colorPreset').title=t(look?'presetHint_'+look.id:'presetHint');
      $('presetEnabled').checked=!!look?.enabled;
      $('presetStrength').value=$('presetValue').value=look?.strength??100;
      for(const id of ['presetStrength','presetValue','presetEnabled'])$(id).disabled=disabled||!look;
      $('globalCompare').disabled=disabled||!m.hasGlobalColor||!m.duration;
      this.renderCompare();
      for(const el of $('outputPanel').querySelectorAll('input,select,button'))if(el.id!=='export')el.disabled=disabled;
      $('zoomCompare').disabled=disabled||m.outputZoom===100||!m.duration;
      $('outputZoom').value=m.outputZoom;$('outputZoomValue').value=m.outputZoom.toFixed(1);
      const values={projectWidth:size.width,projectHeight:size.height,projectFraming:m.framing,encodeMode:e.mode,outputFps:e.fps,rateControl:e.rateControl,videoQp:e.quantizer,videoMbps:e.bitrate/1000000,audioKbps:e.audioBitrate,exportName:m.exportFileName(music)};
      for(const [id,value]of Object.entries(values))$(id).value=value;
      const preset=size.width+'x'+size.height;
      $('sizePreset').value=m.outputMode==='auto'?'auto':[...$('sizePreset').options].some(o=>o.value===preset)?preset:'custom';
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
