/* MV Still Studio 3.3.1, static/retro-gl.js: the pixel-local parts of colour,
 * videotape and displayRGB. No neighbouring pixels, glow or analogue signal passes.
 * Both browser paths consume the same 33³ RGB cube in display space. */
(function(root){
  'use strict';
  const size=33,steps=size-1,cache=new Map();
  const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
  function smooth(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t);}
  function tone(c,lo,hi,shape){
    const x=clamp(c);
    return mix(lo,hi,x+shape*(2*x-1)*x*(1-x));
  }
  function film(id,R,G,B,y){
    const g=clamp(4*(G-.55*R-.45*B)),b=clamp(3*(B-R)),r=clamp(4*(R-G)),m=4*y*(1-y);
    switch(id){
      case 'kodacolor':{
        const s=1.12-.12*r;
        return [
          tone(mix(y,R,s)+.026*m+.055*g-.018*b+.010*r,.052,1,.24),
          tone(mix(y,G,s)+.004*m+.003*g+.022*b-.014*r,.042,.973,.24),
          tone(mix(y,B,s)-.035*m-.035*g+.020*b-.008*r,.041,.903,.24)
        ];
      }
      case 'agfacolor':{
        const s=.84+.09*r;
        return [
          tone(mix(y,R,s)-.065*g-.026*b+.054*r-.026*m,.055,.971,.18),
          tone(mix(y,G,s)+.012*b-.009*r+.010*m,.092,.981,.18),
          tone(mix(y,B,s)+.108*g+.058*b+.036*r+.026*m,.114,.993,.18)
        ];
      }
      case 'showa':return [
        tone(mix(y,R,.67)+.027*m+.031*g+.012*r,.214,.995,.07),
        tone(mix(y,G,.67)-.021*m+.006*g-.017*r,.128,.935,.07),
        tone(mix(y,B,.67)-.043*m-.034*g+.002*r,.116,.774,.07)
      ];
      case 'cinema':{
        const s=.86+.10*r,h=smooth(.50,.95,y);
        return [
          tone(mix(y,R,s)-.012*m+.017*g+.036*r-.021*b+.049*h,.024,.98,.49),
          tone(mix(y,G,s)+.003*m-.005*r+.029*b+.022*h,.058,.959,.49),
          tone(mix(y,B,s)-.018*m-.034*g-.003*r-.029*b-.023*h,.064,.866,.49)
        ];
      }
    }
  }
  function shoulder(x){return x<=.883?clamp(x):1-.117*Math.exp(-((x-.883)/.117));}
  function grade(id,R,G,B){
    const y=.2126*R+.7152*G+.0722*B;
    const print=film(id,R,G,B,y);
    if(print)return print;
    // All four video looks begin with the tape's level and chroma response.
    const vr=clamp(.054+y*.875+(R-y)*1.03),vg=clamp(.047+y*.875+(G-y)*.93),vb=clamp(.075+y*.875+(B-y)*.98);
    if(id==='vhs')return [vr,vg,vb];
    const v=.2126*vr+.7152*vg+.0722*vb,r=vr-v,g=vg-v,b=vb-v;
    const skin=smooth(.017,.103,r-b)*smooth(.28,.59,v);
    if(id==='heisei'){
      const x=clamp((v-.065)/.866),l=.104+.836*(.73*x+.27*smooth(.02,.96,x));
      const t=smooth(.2,.89,x),s=1.5-.39*skin,blue=Math.max(0,b-r);
      return [
        shoulder(l+mix(mix(-.029,-.070,t),.006,.78*skin)+s*r-.28*blue),
        shoulder(l+mix(mix(.023,.031,t),.014,.78*skin)+s*g+.16*blue),
        shoulder(l+mix(mix(.068,.072,t),.023,.78*skin)+s*b+.065*blue)
      ];
    }
    if(id==='crt'){
      const x=clamp((v-.078)/.846),l=.016+.968*(.56*x+.44*smooth(.055,.924,x));
      const t=smooth(.30,.84,l),s=1-.26*skin,red=Math.max(0,r),green=Math.max(0,g);
      return [
        shoulder(l+1.64*r*s+.13*red-.10*green+mix(-.008,.008,t)+.008*skin),
        shoulder(l+1.46*g*s-.17*red+.09*green+.019*t+.012*skin),
        shoulder(l+1.53*b*s-.12*red-.14*green+mix(.009,.032,t)-.018*skin)
      ];
    }
    if(id!=='show')throw Error('INVALID_COLOR');
    const x=clamp((v-.052)/.925),l=.048+.922*(.59*x+.41*smooth(.055,.915,x));
    const t=smooth(.15,.78,l),s=1-.22*skin,blue=Math.max(0,b-r);
    return [
      shoulder(l+1.35*r*s+mix(.035,.091,t)-.014*skin),
      shoulder(l+1.16*g*s+mix(-.017,.027,t)-.009*skin+.25*blue),
      shoulder(l+1.21*b*s+mix(.012,-.071,t)+.028*skin+.05*blue)
    ];
  }
  function cube(id){
    if(cache.has(id))return cache.get(id);
    const data=new Uint8Array(size**3*4);
    let i=0;
    for(let b=0;b<size;b++)for(let g=0;g<size;g++)for(let r=0;r<size;r++){
      const rgb=grade(id,r/steps,g/steps,b/steps);
      data[i++]=Math.round(rgb[0]*255);data[i++]=Math.round(rgb[1]*255);
      data[i++]=Math.round(rgb[2]*255);data[i++]=255;
    }
    cache.set(id,data);return data;
  }
  // Beyond 100%, roll off the extra shift towards the available headroom.
  function blend(src,dst,amount){
    if(amount<=1)return mix(src,dst,amount);
    const delta=(dst-src)*(amount-1),room=delta>0?255-dst:dst;
    return dst+delta*room/Math.max(.000001,room+Math.abs(delta));
  }
  const base=new Uint8Array(256),fraction=new Uint8Array(256);
  for(let i=0;i<256;i++){
    const n=i*steps/255;
    base[i]=Math.min(steps-1,Math.floor(n));fraction[i]=Math.round((n-base[i])*8);
  }
  // Software path: interpolate three channels together as exact integers.
  // Each axis has eight weight units, so every channel fits in 17 bits
  // (255 * 8³ + 256 for rounding). Three lanes fit in the 53-bit mantissa.
  const lane=2**17,high=lane*lane,rounding=256*(1+lane+high);
  const packed=new Float64Array(size**3);
  let packedId;
  function pack(id){
    if(packedId===id)return;
    const data=cube(id);
    for(let i=0;i<packed.length;i++){
      const p=i*4;
      packed[i]=data[p]+lane*data[p+1]+high*data[p+2];
    }
    packedId=id;
  }
  const mix8=(a,b,t)=>8*a+(b-a)*t;
  function applyPixels(pixels,w,h,{id,strength,enabled=true}){
    if(!enabled||!strength)return;
    pack(id);
    const amount=strength/100,cinema=id==='cinema',plane=size*size;
    let i=0;
    for(let y=0;y<h;y++){
      const dy=((2*y+1)/h-1)**2;
      for(let x=0;x<w;x++){
        const r=pixels[i],g=pixels[i+1],b=pixels[i+2],u=fraction[r],v=fraction[g],z=fraction[b];
        const a=base[r]+base[g]*size+base[b]*plane,c=a+size,d=a+plane,e=d+size;
        const lo=mix8(mix8(packed[a],packed[a+1],u),mix8(packed[c],packed[c+1],u),v);
        const hi=mix8(mix8(packed[d],packed[d+1],u),mix8(packed[e],packed[e+1],u),v);
        const rgb=mix8(lo,hi,z)+rounding;
        const R=(rgb/512)&255,G=(rgb/(512*lane))&255,B=(rgb/(512*high))&255;
        if(!cinema&&amount===1){
          pixels[i]=R;pixels[i+1]=G;pixels[i+2]=B;
        }else{
          const mask=cinema?1-.172*smooth(.08,2,((2*x+1)/w-1)**2+dy):1;
          pixels[i]=blend(r,R*mask,amount);
          pixels[i+1]=blend(g,G*mask,amount);
          pixels[i+2]=blend(b,B*mask,amount);
        }
        i+=4;
      }
    }
  }
  // Optional single-pass hardware lookup. Canvas2D remains usable without WebGL.
  function createRenderer(){
    const surface=document.createElement('canvas');
    const gl=surface.getContext('webgl2',{antialias:false,alpha:false,depth:false,failIfMajorPerformanceCaveat:true});
    if(!gl)return null;
    const program=gl.createProgram();
    function attach(type,source){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);gl.compileShader(shader);
      gl.attachShader(program,shader);gl.deleteShader(shader);
    }
    attach(gl.VERTEX_SHADER,`#version 300 es
      out vec2 uv;
      void main(){
        vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
        uv=vec2(p.x,1.-p.y);gl_Position=vec4(2.*p-1.,0.,1.);
      }`);
    attach(gl.FRAGMENT_SHADER,`#version 300 es
      precision highp float;
      in vec2 uv;
      uniform sampler2D picture;
      uniform highp sampler3D lut;
      uniform float amount,vignette;
      out vec4 color;
      void main(){
        vec3 src=texture(picture,uv).rgb;
        float n=float(textureSize(lut,0).x);
        vec3 dst=texture(lut,(src*(n-1.)+.5)/n).rgb;
        vec2 p=uv*2.-1.;
        dst*=1.-vignette*smoothstep(.08,2.,dot(p,p));
        vec3 delta=(dst-src)*max(0.,amount-1.);
        vec3 room=mix(dst,1.-dst,step(vec3(0.),delta));
        color=vec4(mix(src,dst,min(amount,1.))+delta*room/max(room+abs(delta),vec3(.000001)),1.);
      }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);gl.disable(gl.DITHER);
    const location=key=>gl.getUniformLocation(program,key);
    function bind(unit,target,key,filter){
      gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(target,gl.createTexture());
      gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,filter);gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,filter);
      gl.uniform1i(location(key),unit);
    }
    bind(1,gl.TEXTURE_3D,'lut',gl.LINEAR);
    bind(0,gl.TEXTURE_2D,'picture',gl.NEAREST);
    const amount=location('amount'),vignette=location('vignette');
    let current;
    return {limit:gl.getParameter(gl.MAX_TEXTURE_SIZE),draw(src,{id,strength}){
      const w=src.width,h=src.height;
      if(current!==id){
        gl.activeTexture(gl.TEXTURE1);
        gl.texImage3D(gl.TEXTURE_3D,0,gl.RGBA8,size,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,cube(id));
        gl.activeTexture(gl.TEXTURE0);current=id;
      }
      if(surface.width!==w||surface.height!==h||!this.allocated){
        surface.width=w;surface.height=h;gl.viewport(0,0,w,h);
        if(gl.drawingBufferWidth!==w||gl.drawingBufferHeight!==h)throw Error('size');
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
        this.allocated=true;
      }
      gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,src);
      gl.uniform1f(amount,strength/100);gl.uniform1f(vignette,id==='cinema'?.172:0);
      gl.drawArrays(gl.TRIANGLES,0,3);
      if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error('WebGL');
      return surface;
    }};
  }
  // One reusable surface. The caller composites the result synchronously,
  // including for the two independently graded sides of a transition.
  let gpu,canvas,ctx;
  function render(src,preset){
    if(!preset?.enabled||!preset.strength)return src;
    const w=src.width,h=src.height;
    if(gpu!==null){
      try{
        if(!gpu)gpu=createRenderer();
        if(gpu&&w<=gpu.limit&&h<=gpu.limit)return gpu.draw(src,preset);
      }catch{gpu=null;}
    }
    if(!canvas){
      canvas=document.createElement('canvas');ctx=canvas.getContext('2d',{willReadFrequently:true});
    }
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    ctx.drawImage(src,0,0);
    const image=ctx.getImageData(0,0,w,h);
    applyPixels(image.data,w,h,preset);
    ctx.putImageData(image,0,0);
    return canvas;
  }
  // Identify the actual result, including a per-frame CPU fallback for oversized input.
  const backendOf=surface=>surface===canvas?'CPU':'GPU';
  root.MVColorPresets={render,applyPixels,grade,backendOf};
})(globalThis);
