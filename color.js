/* Same grading order and strengths as MV Still Studio's SceneColorView. */
(() => {
  const mask=new Image();mask.src=MVColorMask;
  const ready=mask.decode();
  function canvas(owner,key,w,h){const c=owner[key]??=document.createElement('canvas');if(c.width!==w||c.height!==h){c.width=w;c.height=h;}return c;}
  class SoftBlur{
    render(src,strength,sigma){
      const w=src.width,h=src.height,pad=Math.ceil(4*sigma),padded=canvas(this,'padded',w+2*pad,h+2*pad),mix=canvas(this,'mixed',w,h),edge=padded.getContext('2d'),ctx=mix.getContext('2d');
      for(const [sx,sw,x,dw]of [[0,1,0,pad],[0,w,pad,w],[w-1,1,pad+w,pad]])for(const [sy,sh,y,dh]of [[0,1,0,pad],[0,h,pad,h],[h-1,1,pad+h,pad]])edge.drawImage(src,sx,sy,sw,sh,x,y,dw,dh);
      ctx.drawImage(src,0,0);ctx.save();ctx.globalAlpha=strength;ctx.filter='blur('+sigma+'px)';ctx.drawImage(padded,-pad,-pad);ctx.restore();return mix;
    }
  }
  class ColorGrade{
    static ready=ready;
    render(src,c){
      const w=src.width,h=src.height;let picture=src;
      if(c.soft){
        const sigma=.012*Math.min(w,h),pad=Math.ceil(4*sigma),padded=canvas(this,'padded',w+2*pad,h+2*pad),mix=canvas(this,'soft',w,h),edge=padded.getContext('2d'),ctx=mix.getContext('2d');
        for(const [sx,sw,x,dw]of [[0,1,0,pad],[0,w,pad,w],[w-1,1,pad+w,pad]])for(const [sy,sh,y,dh]of [[0,1,0,pad],[0,h,pad,h],[h-1,1,pad+h,pad]])edge.drawImage(src,sx,sy,sw,sh,x,y,dw,dh);
        ctx.drawImage(src,0,0);ctx.save();ctx.globalAlpha=c.soft/100;ctx.filter='blur('+sigma+'px)';ctx.drawImage(padded,-pad,-pad);ctx.restore();picture=mix;
      }
      const filters=[];
      if(c.temperature){
        const shift=.003*c.temperature,peak=1+Math.abs(shift),balance=canvas(this,'balance',w,h),ctx=balance.getContext('2d');
        ctx.drawImage(picture,0,0);ctx.save();ctx.globalCompositeOperation='multiply';ctx.fillStyle='rgb('+[1+shift,1,1-shift].map(v=>Math.round(255*v/peak)).join(',')+')';ctx.fillRect(0,0,w,h);ctx.restore();picture=balance;filters.push('brightness('+peak+')');
      }
      if(c.mono)filters.push('grayscale('+c.mono+'%)');if(c.sepia)filters.push('sepia('+c.sepia+'%)');
      if(c.brightness)filters.push('brightness('+(100+c.brightness)+'%)');if(c.contrast)filters.push('contrast('+(100+c.contrast)+'%)');
      const result=canvas(this,'result',w,h),ctx=result.getContext('2d');ctx.save();if(c.flip_horizontal){ctx.translate(w,0);ctx.scale(-1,1);}ctx.globalCompositeOperation='copy';ctx.filter=filters.join(' ')||'none';ctx.drawImage(picture,0,0);ctx.restore();
      if(c.vignette){ctx.save();ctx.globalCompositeOperation='multiply';ctx.globalAlpha=c.vignette/100;ctx.drawImage(mask,0,0,w,h);ctx.restore();}
      return result;
    }
  }
  window.MVColorGrade=ColorGrade;
  window.MVSoftBlur=SoftBlur;
})();
