/* MV Still Studio 3.3.1, static/retro-gl.js: the pixel-local parts of colour,
 * videotape and displayRGB. No neighbouring pixels, glow or analogue signal passes.
 * Both browser paths consume the same 33³ RGB cube in display space. */
(function(root){
  'use strict';
  const size=33,steps=size-1,cache=new Map();
  const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
  function smooth(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t);}
  // Built-ins and user edits use one set of controls. Percentages are integers,
  // except for levels and RGB offsets stored in thousandths (displayed as 0.1%).
  const sections={
    basic:['tone_strength','saturation','contrast','gamma','lift','lens_shade'],
    levels:['black','white','exposureLow','exposureHigh','highLift','rolloff'],
    curve:['smoothness','toe','shoulder','lightLow','lightHigh','lightSource'],
    color:['warmSat','greenSat','midSat','redSat','filmMix','tape'],
    masks:['skinProtect','warmStrength','coolShadow','coolMid','coolBlue','coolGreen','wideShade']
  };
  const vectors=['dark','mid','light','warm','warmMid','green','blue','red','cool','floor','ceiling','chroma'];
  const channels=['R','G','B'];
  // [default, minimum, maximum, display divisor]. The profile changes where
  // the curve runs and how the same tonal and chromatic masks are sampled.
  const fields={
    profile:[0,0,3],tone_strength:[100,0,100],lens_shade:[0,0,1000,10],wideShade:[0,0,1],
    saturation:[100,0,200],contrast:[0,-100,100],gamma:[100,25,300,100],
    black:[0,-500,1000,10],white:[1000,0,1500,10],lift:[0,-500,500,10],
    exposureLow:[0,-500,499,10],exposureHigh:[1000,501,1500,10],
    smoothness:[0,0,100],toe:[0,0,499,10],shoulder:[1000,501,1000,10],
    highLift:[0,-1000,1000,10],rolloff:[0,0,100],
    warmSat:[0,-100,100],greenSat:[0,-100,100],midSat:[0,-100,100],redSat:[0,0,200],
    filmMix:[0,0,100],tape:[0,0,100],
    lightLow:[220,0,500,10],lightHigh:[930,501,1000,10],lightSource:[0,0,1],
    skinProtect:[0,0,100],warmStrength:[100,0,100],coolShadow:[0,0,100],coolMid:[0,0,100],coolBlue:[0,0,100],coolGreen:[0,0,100]
  };
  for(const key of vectors)for(const channel of channels){
    fields[key+channel]=key==='chroma'?[100,0,200]:[0,-1000,1000,10];
  }
  const keys=Object.keys(fields);
  function recipe(values){
    const result=Object.fromEntries(keys.map(k=>[k,fields[k][0]]));
    for(const [key,value] of Object.entries(values)){
      if(vectors.includes(key))channels.forEach((ch,i)=>{result[key+ch]=value[i];});
      else result[key]=value;
    }
    validateDetails(result);
    return Object.freeze(result);
  }
  function validateDetails(values){
    if(!values||typeof values!=='object'||Array.isArray(values)||Object.keys(values).length!==keys.length||
      keys.some(k=>!Object.hasOwn(values,k)||!Number.isInteger(values[k])||values[k]<fields[k][1]||values[k]>fields[k][2]))
      throw Error('INVALID_COLOR');
  }
  const print={profile:1,lightLow:500,lightHigh:950};
  const tape={profile:2,tape:100};
  const tv={...tape,rolloff:100,lightSource:1};
  const defaults=Object.freeze({
    kodacolor:recipe({...print,saturation:112,warmSat:-12,contrast:24,
      floor:[52,42,41],ceiling:[0,-27,-97],mid:[26,4,-35],green:[55,3,-35],blue:[-18,22,20],warm:[10,-14,-8]}),
    agfacolor:recipe({...print,saturation:84,warmSat:9,contrast:18,
      floor:[55,92,114],ceiling:[-29,-19,-7],mid:[-26,10,26],green:[-65,0,108],blue:[-26,12,58],warm:[54,-9,36]}),
    showa:recipe({...print,saturation:67,contrast:7,floor:[214,128,116],ceiling:[-5,-65,-226],
      mid:[27,-21,-43],green:[31,6,-34],warm:[12,-17,2]}),
    cinema:recipe({...print,saturation:86,warmSat:10,contrast:49,lens_shade:172,wideShade:1,
      floor:[24,58,64],ceiling:[-20,-41,-134],mid:[-12,3,-18],green:[17,0,-34],warm:[36,-5,-3],
      blue:[-21,29,-29],light:[49,22,-23]}),
    archive:recipe({black:105,white:900,smoothness:18,toe:15,lens_shade:140,chroma:[77,72,63],
      lightLow:50,lightHigh:870,floor:[0,12,-6],ceiling:[0,12,-6],light:[52,19,-59]}),
    mono_tv:recipe({black:107,white:889,saturation:0,highLift:48}),
    classic:recipe({black:12,white:994,saturation:0,filmMix:100,smoothness:52,toe:38,shoulder:967,lens_shade:320}),
    vhs:recipe(tape),
    heisei:recipe({...tv,exposureLow:65,exposureHigh:931,black:104,white:940,smoothness:27,toe:20,shoulder:960,
      lightLow:200,lightHigh:890,saturation:150,warmSat:-39,skinProtect:78,warmStrength:78,
      dark:[-29,23,68],light:[-70,31,72],warm:[6,14,23],blue:[-280,160,65]}),
    crt:recipe({...tv,exposureLow:78,exposureHigh:924,black:16,white:984,smoothness:44,toe:55,shoulder:924,
      lightLow:300,lightHigh:840,lightSource:0,chroma:[164,146,153],warmSat:-26,
      red:[130,-170,-120],green:[-100,90,-140],dark:[-8,0,9],light:[8,19,32],warm:[8,12,-18]}),
    show:recipe({...tv,exposureLow:52,exposureHigh:977,black:48,white:970,smoothness:41,toe:55,shoulder:915,
      lightLow:150,lightHigh:780,lightSource:0,chroma:[135,116,121],warmSat:-22,
      dark:[35,-17,12],light:[91,27,-71],warm:[-14,-9,28],blue:[0,250,50]}),
    teal:recipe({contrast:34,saturation:93,warmSat:8,greenSat:-36,skinProtect:94,coolShadow:86,coolMid:57,
      cool:[-101,41,62],green:[-70,0,180],warmMid:[43,3,-43],light:[0,0,-17]}),
    silver:recipe({smoothness:74,toe:90,shoulder:910,saturation:32,midSat:8,mid:[-11,1,9]}),
    slate:recipe({black:48,white:916,contrast:19,saturation:34,warmSat:34,
      mid:[-46,0,36],warm:[32,0,-31],dark:[0,17,23]}),
    pastel:recipe({black:170,white:985,lift:76,saturation:71,mid:[18,0,0],light:[0,4,0],dark:[0,0,18]}),
    amber:recipe({black:35,white:945,contrast:33,saturation:86,greenSat:-20,
      mid:[102,0,-100],light:[62,9,-93],dark:[33,-27,49],warm:[0,0,46]}),
    moon:recipe({black:14,white:876,gamma:137,saturation:49,warmSat:13,
      mid:[-75,14,178],warm:[18,0,0],dark:[0,0,67],light:[0,46,117]}),
    neon:recipe({contrast:49,saturation:117,warmSat:-22,greenSat:-42,skinProtect:100,coolMid:52,coolBlue:48,coolGreen:53,
      dark:[91,0,94],mid:[0,-68,123],green:[0,0,103],warmMid:[65,0,0],cool:[-130,107,0]}),
    aqua:recipe({black:19,contrast:12,lift:58,saturation:102,greenSat:-38,mid:[-86,34,0],
      warmMid:[86,-34,0],coolMid:100,cool:[0,0,83],skinProtect:75,green:[-47,25,218],dark:[0,0,22]}),
    rose:recipe({black:115,white:990,lift:43,saturation:60,greenSat:-18,
      mid:[82,-28,46],light:[24,0,0],green:[0,-38,116],dark:[0,0,61]}),
    scarlet:recipe({contrast:28,saturation:0,redSat:138}),
    ink:recipe({profile:3,saturation:0,smoothness:100,toe:35,shoulder:975,
      floor:[36,78,201],ceiling:[-5,-171,-356]})
  });
  const settings=preset=>preset.details??defaults[preset.id];
  function withDetails(preset,values){
    const next={...preset};
    if(keys.every(k=>values[k]===defaults[preset.id][k]))delete next.details;
    else next.details={...values};
    return next;
  }
  // Build the sampled transform once per edit. Only parameter values enter
  // this function, so neither the renderer nor the shader knows a preset ID.
  function transform(p,extra=0){
    const print=p.profile===1,video=p.profile===2;
    const tint=suffix=>Object.fromEntries(vectors.map(k=>[k,p[k+suffix]/(k==='chroma'?100:1000)]));
    const cr=tint('R'),cg=tint('G'),cb=tint('B');
    const low=p.exposureLow/1000,span=(p.exposureHigh-p.exposureLow)/1000;
    const input=x=>clamp((x-low)/span);
    function curve(x){
      const v=p.gamma===100?x:x**(p.gamma/100);
      const shaped=v+p.contrast/100*(2*v-1)*v*(1-v);
      const t=p.smoothness?mix(shaped,smooth(p.toe/1000,p.shoulder/1000,shaped),p.smoothness/100):shaped;
      return t+extra*(2*t-1)*t*(1-t);
    }
    const black=p.black/1000,white=p.white/1000;
    return (R,G,B)=>{
      const original=.2126*R+.7152*G+.0722*B;
      let r=R,g=G,b=B;
      if(p.tape){
        const a=p.tape/100;
        r=mix(R,clamp(.054+original*.875+(R-original)*1.03),a);
        g=mix(G,clamp(.047+original*.875+(G-original)*.93),a);
        b=mix(B,clamp(.075+original*.875+(B-original)*.98),a);
      }
      const y=mix(.2126*r+.7152*g+.0722*b,.32*r+.60*g+.08*b,p.filmMix/100);
      const mid=4*y*(1-y),x=input(y),t=curve(x),l=mix(black,white,t);
      const light=smooth(p.lightLow/1000,p.lightHigh/1000,p.lightSource?x:video?l:y);
      const dark=video?1-light:1-smooth(.07,.67,y);
      const warm=print?clamp(4*(r-g)):video?smooth(.017,.103,r-b)*smooth(.28,.59,y):
        smooth(.015,.145,r-b)*smooth(.002,.078,r-g)*smooth(.12,.5,y);
      const green=print?clamp(4*(g-.55*r-.45*b)):video?Math.max(0,g-y):smooth(.005,.19,g-(.6*r+.4*b));
      const blue=print?clamp(3*(b-r)):video?Math.max(0,b-r):smooth(.01,.27,b-r);
      const red=Math.max(0,r-y),protect=p.skinProtect/100*warm;
      const cool=(1-protect)*(p.coolShadow*dark+p.coolMid*mid+p.coolBlue*blue+p.coolGreen*green)/100;
      let s=(p.saturation+p.warmSat*warm+p.greenSat*green+p.midSat*mid)/100;
      if(p.redSat){
        const hue=Math.abs(g-b)/Math.max(.01,r-Math.min(g,b));
        s+=p.redSat/100*smooth(.104,.245,r-Math.max(g,b))*(1-smooth(.14,.46,hue));
      }
      const lift=(p.lift*mid+p.highLift*Math.max(0,y-.58))/1000;
      function channel(c,k){
        const separation=k.dark*dark+k.light*light;
        const tone=separation*(video?1-protect:1)+k.warm*warm*(p.warmStrength/100);
        const offset=lift+k.chroma*s*(c-y)+tone+k.mid*mid+k.warmMid*warm*mid+k.green*green+k.blue*blue+k.red*red+k.cool*cool;
        let v=print?mix(black+k.floor,white+k.ceiling,curve(input(y+offset))):l+mix(k.floor,k.ceiling,t)+offset;
        if(p.rolloff&&v>.883)v=mix(v,1-.117*Math.exp(-(v-.883)/.117),p.rolloff/100);
        return clamp(v);
      }
      return [channel(r,cr),channel(g,cg),channel(b,cb)];
    };
  }
  function grade(id,r,g,b){return transform(defaults[id])(r,g,b);}
  // A pure two-color ramp stays on the same line even above 100%. Derive
  // its endpoints from the controls and apply the boost after interpolation.
  // With extra colors, increase contrast within the curve instead.
  const tintKeys=vectors.filter(k=>!['floor','ceiling','chroma'].includes(k)).flatMap(k=>channels.map(ch=>k+ch));
  function gradient(p){
    if(p.tone_strength!==100||p.saturation||p.midSat||p.redSat||p.greenSat||p.warmSat||
      p.lift||p.highLift||p.rolloff||tintKeys.some(k=>p[k]))return null;
    const low=channels.map(c=>(p.black+p['floor'+c])/1000);
    const high=channels.map(c=>(p.white+p['ceiling'+c])/1000);
    if([...low,...high].some(x=>x<0||x>1)||Math.abs(high[0]-low[0])<.25)return null;
    return {low,span:high.map((x,i)=>x-low[i])};
  }
  function lookup(preset){
    const p=settings(preset),boost=p.profile===3&&preset.strength>100;
    const ramp=boost?gradient(p):null,extra=boost&&!ramp?preset.strength/100-1:0;
    // Retain both sides of a transition, without keeping a cube for every
    // intermediate slider position. Strength and falloff normally reuse it.
    const key=JSON.stringify([extra,...lutKeys.map(k=>p[k])]);
    let data=cache.get(key);
    if(!data){
      const sample=transform(p,extra);
      data=new Uint8Array(size**3*4);
      let i=0;
      for(let b=0;b<size;b++)for(let g=0;g<size;g++)for(let r=0;r<size;r++){
        const rgb=sample(r/steps,g/steps,b/steps);
        data[i++]=Math.round(rgb[0]*255);data[i++]=Math.round(rgb[1]*255);
        data[i++]=Math.round(rgb[2]*255);data[i++]=255;
      }
      if(cache.size>=12)cache.delete(cache.keys().next().value);
      cache.set(key,data);
    }
    const amount=extra?1:preset.strength/100;
    const mono=p.saturation===0&&p.tone_strength===100;
    return {data,amount,tone:p.tone_strength/100,shade:p.lens_shade/1000,wide:p.wideShade,ramp,
      mode:ramp?3:amount>1&&mono?(p.filmMix===100?1:2):0};
  }
  const lutKeys=keys.filter(k=>!['tone_strength','lens_shade','wideShade'].includes(k));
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
  let packedCube;
  function pack(data){
    if(packedCube===data)return;
    for(let i=0;i<packed.length;i++){
      const p=i*4;
      packed[i]=data[p]+lane*data[p+1]+high*data[p+2];
    }
    packedCube=data;
  }
  const mix8=(a,b,t)=>8*a+(b-a)*t;
  function applyPixels(pixels,w,h,preset){
    if(preset.enabled===false||!preset.strength)return;
    const {data,amount,tone,shade,wide,mode,ramp}=lookup(preset),plane=size*size;
    pack(data);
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
        if(!shade&&amount===1&&tone===1){
          pixels[i]=R;pixels[i+1]=G;pixels[i+2]=B;
        }else{
          const d=shade?((2*x+1)/w-1)**2+dy:0;
          const mask=shade?1-shade*(wide?smooth(.08,2,d):smooth(.30,1.95,d)):1;
          if(ramp){
            const t=clamp((R/255-ramp.low[0])/ramp.span[0]);
            const ink=t+(amount-1)*(2*t-1)*t*(1-t);
            for(let k=0;k<3;k++)pixels[i+k]=255*(ramp.low[k]+ramp.span[k]*ink)*mask;
            i+=4;continue;
          }
          const l=mode===1?.32*r+.60*g+.08*b:.2126*r+.7152*g+.0722*b;
          pixels[i]=blend(mode?l:r,mix(r,R,tone)*mask,amount);
          pixels[i+1]=blend(mode?l:g,mix(g,G,tone)*mask,amount);
          pixels[i+2]=blend(mode?l:b,mix(b,B,tone)*mask,amount);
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
      uniform float amount,tone;
      uniform vec3 vignette;
      uniform vec3 rampLow,rampSpan;
      uniform int boost;
      out vec4 color;
      void main(){
        vec3 src=texture(picture,uv).rgb;
        float n=float(textureSize(lut,0).x);
        vec3 dst=texture(lut,(src*(n-1.)+.5)/n).rgb;
        vec2 p=uv*2.-1.;
        float mask=1.-vignette.x*smoothstep(vignette.y,vignette.z,dot(p,p));
        if(boost==3){
          float t=clamp((dst.r-rampLow.r)/rampSpan.r,0.,1.);
          float ink=t+(amount-1.)*(2.*t-1.)*t*(1.-t);
          color=vec4((rampLow+rampSpan*ink)*mask,1.);
          return;
        }
        dst=mix(src,dst,tone)*mask;
        vec3 base=boost==0?src:vec3(dot(src,boost==1?vec3(.32,.60,.08):vec3(.2126,.7152,.0722)));
        vec3 delta=(dst-base)*max(0.,amount-1.);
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
    const amount=location('amount'),shade=location('vignette'),boost=location('boost');
    const rampLow=location('rampLow'),rampSpan=location('rampSpan'),toneMix=location('tone');
    let current;
    return {limit:gl.getParameter(gl.MAX_TEXTURE_SIZE),draw(src,preset){
      const {data,amount:strength,tone,shade:falloff,wide,mode,ramp}=lookup(preset);
      const w=src.width,h=src.height;
      if(current!==data){
        gl.activeTexture(gl.TEXTURE1);
        gl.texImage3D(gl.TEXTURE_3D,0,gl.RGBA8,size,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,data);
        gl.activeTexture(gl.TEXTURE0);current=data;
      }
      if(surface.width!==w||surface.height!==h||!this.allocated){
        surface.width=w;surface.height=h;gl.viewport(0,0,w,h);
        if(gl.drawingBufferWidth!==w||gl.drawingBufferHeight!==h)throw Error('size');
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
        this.allocated=true;
      }
      gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,src);
      gl.uniform1f(amount,strength);
      gl.uniform1f(toneMix,tone);
      gl.uniform3f(shade,falloff,wide?.08:.30,wide?2:1.95);
      gl.uniform1i(boost,mode);
      if(ramp){gl.uniform3fv(rampLow,ramp.low);gl.uniform3fv(rampSpan,ramp.span);}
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
  root.MVColorPresets={render,applyPixels,grade,backendOf,defaults,settings,withDetails,validateDetails,sections,vectors,channels,fields};
})(globalThis);
