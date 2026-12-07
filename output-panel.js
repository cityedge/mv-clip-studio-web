(function(root){
  'use strict';
  const $=id=>document.getElementById(id),{t,time}=MVI18n;
  class OutputPanel{
    constructor(model,callbacks){
      this.model=model;this.callbacks=callbacks;this.tab='assets';
      for(const name of ['assets','output','upscale']){
        $(name+'Tab').onclick=()=>this.selectTab(name);
        $(name+'Tab').onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const tabs=['assets','output','upscale'],i=tabs.indexOf(name);this.selectTab(e.key==='Home'?tabs[0]:e.key==='End'?tabs[2]:tabs[(i+(e.key==='ArrowLeft'?2:1))%3]);$(this.tab+'Tab').focus();}};
      }
      $('sizePreset').onchange=()=>{const values=$('sizePreset').value.split('x').map(Number);if(values.length===2)this.resize(...values);};
      $('applySize').onclick=()=>this.resize(Number($('projectWidth').value),Number($('projectHeight').value));
      for(const [id,other]of [['projectWidth','projectHeight'],['projectHeight','projectWidth']])$(id).oninput=()=>{
        if(!$('sizeLock').checked)return;const ratio=model.outputSize.width/model.outputSize.height,value=Number($(id).value);
        if(value>0)$(other).value=Math.max(2,Math.round((id==='projectWidth'?value/ratio:value*ratio)/2)*2);
      };
      $('useSourceSize').onclick=()=>{const s=model.sources.get($('sizeSource').value);if(s)this.resize(s.width,s.height);};
      $('sizeSource').onchange=()=>{$('useSourceSize').disabled=!$('sizeSource').value||this.disabled;};
      $('projectFraming').onchange=()=>callbacks.edit(()=>model.configure({framing:$('projectFraming').value}));
      const fields={encodeMode:['mode',String],outputFps:['fps',Number],rateControl:['rateControl',String],videoQp:['quantizer',value=>value.trim()===''?NaN:Number(value)],videoMbps:['bitrate',value=>Math.round(Number(value)*1000000)],audioKbps:['audioBitrate',Number],exportName:['fileName',String]};
      for(const [id,[key,convert]]of Object.entries(fields))$(id).onchange=()=>callbacks.edit(()=>model.configure({encoding:{...model.encoding,[key]:convert($(id).value)}}));
      $('checkOutput').onclick=()=>this.check();
    }
    selectTab(name){
      this.tab=name;
      if(name==='output')this.selectReference();
      for(const key of ['assets','output','upscale']){const active=key===name;$(key+'Panel').hidden=!active;$(key+'Tab').setAttribute('aria-selected',String(active));$(key+'Tab').tabIndex=active?0:-1;}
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
      const m=this.model,e=m.encoding,size=m.outputSize,key=JSON.stringify([m.revision,music?.id,[...m.sources.values()].map(s=>[s.id,s.missing,s.error])]);
      if(key!==this.key){this.key=key;this.controller?.abort();this.prepared=null;this.status='';this.failed=false;}
      this.disabled=disabled;this.music=music;
      for(const el of $('outputPanel').querySelectorAll('input,select,button'))if(el.id!=='export')el.disabled=disabled;
      const values={projectWidth:size.width,projectHeight:size.height,projectFraming:m.framing,encodeMode:e.mode,outputFps:e.fps,rateControl:e.rateControl,videoQp:e.quantizer,videoMbps:e.bitrate/1000000,audioKbps:e.audioBitrate,exportName:e.fileName};
      for(const [id,value]of Object.entries(values))$(id).value=value;
      const preset=size.width+'x'+size.height;$('sizePreset').value=[...$('sizePreset').options].some(o=>o.value===preset)?preset:'custom';
      const sources=[...m.sources.values()].filter(s=>s.kind!=='audio'&&s.width&&s.height&&!s.error&&!s.missing),selected=$('sizeSource').value;
      $('sizeSource').replaceChildren(new Option(t('sizeSource'),''));
      for(const s of sources)$('sizeSource').add(new Option(s.name+' — '+s.width+' × '+s.height,s.id));
      if(sources.some(s=>s.id===selected))$('sizeSource').value=selected;
      if(this.tab==='output')this.selectReference();
      $('useSourceSize').disabled=disabled||!$('sizeSource').value;
      $('qpField').hidden=e.rateControl!=='quantizer';$('bitrateField').hidden=e.rateControl==='quantizer';
      $('projectResolution').textContent=t('projectResolution',{width:size.width,height:size.height});
      this.renderState();
    }
    renderState(){
      const m=this.model,e=m.encoding,reason=this.prepared?.reason||m.copyReason(),copy=this.prepared?this.prepared.mode==='copy':m.isCopy();
      const quality=e.rateControl==='quantizer'?'CQP '+e.quantizer:e.rateControl.toUpperCase()+' '+(e.bitrate/1000000).toFixed(1)+' Mbps';
      $('exportSummary').textContent=m.outputSize.width+' × '+m.outputSize.height+' · '+Number(m.outputFps.toFixed(3))+' fps · '+time(m.duration)+' · '+(this.music?'AAC '+e.audioBitrate/1000+' kbps':t('silence'));
      $('exportMode').textContent=t(copy?(this.prepared?'copyMode':'copyCandidate'):'renderMode')+(copy?'':' · '+quality+' · '+t(reason));
      $('qualityHint').textContent=t(copy?'copyQualityHint':e.rateControl==='quantizer'?'cqpHint':'bitrateHint');
      for(const id of ['rateControl','videoQp','videoMbps'])$(id).disabled=this.disabled||copy;
      $('outputCheck').textContent=this.status?t(this.status):'';$('outputCheck').classList.toggle('error-text',!!this.failed);
      $('checkOutput').disabled=this.disabled||this.checking||!m.placements.length;
    }
  }
  root.MVOutputPanel=OutputPanel;
})(globalThis);
