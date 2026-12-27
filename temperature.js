(function(root){
  'use strict';
  // Solve R*(1+gain*t) = B*(1-gain*t). The meter shows the opposite of t.
  function estimate(r,b){
    if(!(r+b>0))return null;
    return Math.round((r-b)/((r+b)*MVModel.temperatureGain));
  }
  function median(a){
    a.sort((x,y)=>x-y);
    const mid=a.length>>1;
    return a.length%2?a[mid]:(a[mid-1]+a[mid])/2;
  }
  function spotSample(data){
    const red=[],blue=[];
    for(let i=0;i<data.length;i+=4){
      if(data[i+3]<128)continue;
      red.push(data[i]);blue.push(data[i+2]);
    }
    if(!red.length)return null;
    const r=median(red),b=median(blue);
    return r+b<32||Math.max(r,b)>=250?null:estimate(r,b);
  }

  // Adapt WB QuickFix's bright, low-texture regions and robust color center
  // to a small playback sample. Work in the same RGB space as the slider.
  function weightedMedian(blocks,key){
    const sorted=blocks.slice().sort((a,b)=>a[key]-b[key]);
    let remaining=sorted.reduce((sum,p)=>sum+p.weight,0)/2;
    for(const p of sorted)if((remaining-=p.weight)<=0)return p[key];
  }
  function autoSample({data,width,height}){
    const blocks=[],size=6;
    for(let y=0;y<height;y+=size)for(let x=0;x<width;x+=size){
      let r=0,g=0,b=0,count=0,sum=0,squares=0;
      const bottom=Math.min(y+size,height),right=Math.min(x+size,width);
      for(let j=y;j<bottom;j++)for(let i=x;i<right;i++){
        const k=(j*width+i)*4,R=data[k],G=data[k+1],B=data[k+2];
        if(data[k+3]<128||Math.max(R,G,B)>=250||R+B<32)continue;
        const l=.299*R+.587*G+.114*B;
        r+=R;g+=G;b+=B;sum+=l;squares+=l*l;count++;
      }
      if(count<(bottom-y)*(right-x)*.4)continue;
      const light=sum/count,texture=Math.sqrt(Math.max(0,squares/count-light*light));
      const chroma=3*(Math.max(r,g,b)-Math.min(r,g,b))/(r+g+b);
      if(light<18||chroma>1.4)continue;
      // Include both ratios so a colored object with equal red and blue is not mistaken for gray.
      blocks.push({r,b,light,chroma,texture,u:Math.log((r+count)/(g+count)),v:Math.log((b+count)/(g+count))});
    }
    if(!blocks.length)return null;
    const percentile=(items,key,q)=>items.map(p=>p[key]).sort((a,b)=>a-b)[Math.floor((items.length-1)*q)];
    const floor=percentile(blocks,'light',.6);
    const bright=blocks.filter(p=>p.light>=floor);
    const limit=Math.max(.22,percentile(bright,'chroma',.72));
    const candidates=bright.filter(p=>p.chroma<=limit);
    for(const p of candidates)p.weight=p.light**2/((1+p.texture/24)*(1+(p.chroma/.45)**2));
    const u=weightedMedian(candidates,'u'),v=weightedMedian(candidates,'v');
    for(const p of candidates)p.distance=Math.hypot(p.u-u,p.v-v);
    const center=weightedMedian(candidates,'distance');
    for(const p of candidates)p.deviation=Math.abs(p.distance-center);
    const cutoff=Math.max(.055,center+4.15*weightedMedian(candidates,'deviation'));
    let red=0,blue=0;
    for(const p of candidates)if(p.distance<=cutoff){
      red+=p.weight*p.r/(p.r+p.b);
      blue+=p.weight*p.b/(p.r+p.b);
    }
    return estimate(red,blue);
  }

  class Meter{
    constructor(preview){
      const $=id=>document.getElementById(id);
      this.preview=preview;
      this.el=$('estimatedTemperature');
      this.pick=$('temperaturePick');this.auto=$('temperatureAuto');
      this.marker=$('temperaturePoint');this.hint=$('temperaturePrompt');
      this.canvas=document.createElement('canvas');
      this.ctx=this.canvas.getContext('2d',{willReadFrequently:true});
      this.auto.onclick=()=>this.mode(false);
      this.pick.onclick=()=>{this.preview.pause();this.mode(!this.picking);};
      preview.canvas.addEventListener('click',e=>this.select(e));
      new ResizeObserver(()=>this.position()).observe(preview.canvas);
      this.reset();
    }
    reset(){
      this.next=0;this.mode(false,false);
    }
    mode(picking,refresh=true){
      this.picking=picking;this.point=null;
      this.preview.canvas.parentElement.classList.toggle('picking',picking);
      this.pick.setAttribute('aria-pressed',String(picking));
      this.auto.setAttribute('aria-pressed',String(!picking));
      this.position();
      if(!refresh||picking||this.preview.displayedTime===null)this.display(null);
      else this.measure();
    }
    rect(){
      // Keep spots in project coordinates as playback resolution changes.
      const c=this.preview.model.outputSize,box=this.preview.canvas.getBoundingClientRect();
      const scale=Math.min(box.width/c.width,box.height/c.height);
      return {box,scale,x:(box.width-c.width*scale)/2,y:(box.height-c.height*scale)/2};
    }
    select(event){
      if(!this.picking||this.preview.displayedTime===null)return;
      const {box,scale,x,y}=this.rect(),c=this.preview.model.outputSize;
      const px=Math.floor((event.clientX-box.left-x)/scale),py=Math.floor((event.clientY-box.top-y)/scale);
      if(px<0||py<0||px>=c.width||py>=c.height)return;
      this.point={x:this.flip?c.width-1-px:px,y:py};
      this.position();this.measure();
    }
    position(){
      this.hint.hidden=!this.picking||!!this.point;
      this.marker.hidden=!this.point;
      if(!this.point)return;
      const {scale,x,y}=this.rect(),px=this.flip?this.preview.model.outputSize.width-1-this.point.x:this.point.x;
      this.marker.style.left=(x+(px+.5)*scale)+'px';
      this.marker.style.top=(y+(this.point.y+.5)*scale)+'px';
    }
    settings(color){
      this.setting=color.temperature||0;
      this.flip=!!color.flip_horizontal;
      this.position();this.display(this.base);
    }
    display(base){
      this.base=base;
      const value=base+(this.setting||0);
      const label=base===null?'—':(value>0?'+':'')+value;
      if(this.el.textContent!==label)this.el.textContent=label;
    }
    measure(){
      const {playing,painter,displayedTime}=this.preview,canvas=this.preview.model.outputSize;
      if(displayedTime===null||this.picking&&!this.point){this.display(null);return;}
      const now=performance.now();
      if(playing&&now<this.next)return;
      this.next=now+125;
      const scale=Math.min(1,192/Math.max(canvas.width,canvas.height));
      const w=this.point?11:Math.max(1,Math.round(canvas.width*scale));
      const h=this.point?11:Math.max(1,Math.round(canvas.height*scale));
      if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h;}
      const ctx=this.ctx;
      ctx.save();
      try{
        ctx.clearRect(0,0,w,h);
        if(this.point)ctx.translate(5-this.point.x,5-this.point.y);
        const ok=painter.paintOriginal(ctx,this.point?canvas.width:w,this.point?canvas.height:h);
        if(!ok){this.display(null);return;}
        const sample=ctx.getImageData(0,0,w,h);
        this.display(this.point?spotSample(sample.data):autoSample(sample));
      }catch{this.display(null);}
      finally{ctx.restore();}
    }
  }
  root.MVTemperature={estimate,spotSample,autoSample,Meter};
})(globalThis);
