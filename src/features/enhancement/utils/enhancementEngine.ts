export interface Adjustments { exposure:number; contrast:number; saturation:number; warmth:number; shadows:number; highlights:number; }
export const neutral:Adjustments={exposure:0,contrast:0,saturation:0,warmth:0,shadows:0,highlights:0};
export const presets:Record<string,Adjustments>={
 Original:neutral,
 Natural:{...neutral,contrast:8,saturation:7,shadows:10,highlights:-8},
 Cinematic:{...neutral,contrast:18,saturation:-15,warmth:10,highlights:-15},
 Warm:{...neutral,warmth:25,saturation:8},
 Cool:{...neutral,warmth:-20,contrast:8},
 Vintage:{...neutral,contrast:-14,saturation:-25,warmth:18,shadows:15},
 "B&W":{...neutral,saturation:-100,contrast:18},
 Vivid:{...neutral,saturation:35,contrast:10}
};
const clamp=(v:number)=>Math.max(0,Math.min(255,v));
const lum=(r:number,g:number,b:number)=>.2126*r+.7152*g+.0722*b;
// Simple scene-dependent exposure and tonal correction; not multi-frame HDR.
export function autoSettings(data:Uint8ClampedArray):Adjustments{
 let sum=0,dark=0,bright=0,n=0;
 for(let i=0;i<data.length;i+=16){if(data[i+3]===0)continue;const y=lum(data[i],data[i+1],data[i+2]);sum+=y;dark+=Number(y<55);bright+=Number(y>220);n++}
 if(!n)return {...neutral};
 return {...neutral,exposure:Math.round(Math.max(-25,Math.min(35,(125-sum/n)*.55))),shadows:Math.round(dark/n*35),highlights:-Math.round(bright/n*35),contrast:5,saturation:5};
}
export function processPixels(data:Uint8ClampedArray,s:Adjustments){
 const gain=2**(s.exposure/100),contrast=1+s.contrast/100,sat=1+s.saturation/100;
 for(let i=0;i<data.length;i+=4){
  let r=data[i]*gain,g=data[i+1]*gain,b=data[i+2]*gain;
  const y=Math.max(0,Math.min(1,lum(r,g,b)/255));
  const tone=s.shadows*(1-y)**2*1.5+s.highlights*y**2*1.5;
  r=(r+tone-128)*contrast+128;g=(g+tone-128)*contrast+128;b=(b+tone-128)*contrast+128;
  const l=lum(r,g,b);r=l+(r-l)*sat+s.warmth*.45;g=l+(g-l)*sat;b=l+(b-l)*sat-s.warmth*.45;
  data[i]=clamp(r);data[i+1]=clamp(g);data[i+2]=clamp(b);
 }
}
export async function loadCanvas(blob:Blob,maxSize=Infinity){
 const url=URL.createObjectURL(blob);const img=new Image();
 try{img.src=url;await img.decode();const ratio=Math.min(1,maxSize/Math.max(img.width,img.height));const c=document.createElement("canvas");c.width=Math.max(1,Math.round(img.width*ratio));c.height=Math.max(1,Math.round(img.height*ratio));const ctx=c.getContext("2d",{willReadFrequently:true});if(!ctx)throw new Error("Canvas unavailable.");ctx.drawImage(img,0,0,c.width,c.height);return {canvas:c,ctx};}finally{URL.revokeObjectURL(url)}
}
export async function renderPhoto(blob:Blob,s:Adjustments,maxSize=Infinity){
 const {canvas,ctx}=await loadCanvas(blob,maxSize);const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);processPixels(pixels.data,s);ctx.putImageData(pixels,0,0);
 return await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error("Export failed.")),"image/jpeg",.95));
}
