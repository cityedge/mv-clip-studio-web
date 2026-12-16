(function(root){
  'use strict';
  const display=value=>typeof value==='number'?String(Number(value.toFixed(2))):value;
  class TitlePanel{
    constructor(model,edit){
      this.model=model;
      this.fields=new Map();
      this.fontPreset=document.getElementById('titleFontPreset');
      this.fontPreset.onchange=()=>{
        const name=this.fontPreset.value,input=this.fields.get('font');
        input.hidden=!!name;
        if(!name){
          input.focus();input.select();
          return;
        }
        input.value=name;
        edit('font',name,{});
      };
      for(const key of Object.keys(model.title)){
        if(key==='unit')continue;
        const el=document.getElementById('title'+key[0].toUpperCase()+key.slice(1));
        this.fields.set(key,el);
        let group={};
        el.oninput=()=>{
          if(el.type==='number'&&(!el.value||!el.validity.valid))return;
          const value=el.type==='number'?el.valueAsNumber:el.type==='checkbox'?el.checked:el.value;
          edit(key,value,group);
          if(['size','outline','shadow'].includes(key))this.renderPixels();
        };
        el.onchange=()=>{group={};};
        el.onblur=()=>{
          group={};
          if(el.type==='number')el.value=display(this.model.title[key]);
        };
      }
    }
    renderPixels(){
      const {size,outline,shadow}=MVModel.titlePixels(this.model.title,this.model.outputSize);
      document.getElementById('titlePixels').textContent=MVI18n.t('titlePixels',{
        size:display(size),outline:display(outline),shadow:display(shadow)
      });
    }
    render(disabled){
      this.renderPixels();
      this.fontPreset.disabled=disabled;
      const font=this.model.title.font||'sans-serif';
      this.fontPreset.value=font;
      // Unknown saved names remain editable, even on another computer.
      if(this.fontPreset.selectedIndex<0)this.fontPreset.value='';
      this.fields.get('font').hidden=!!this.fontPreset.value;
      for(const [key,el] of this.fields){
        el.disabled=disabled;
        if(el.type==='checkbox')el.checked=this.model.title[key];
        else if(el.value!==display(this.model.title[key]))el.value=display(this.model.title[key]);
      }
    }
  }
  root.MVTitlePanel=TitlePanel;
})(globalThis);
