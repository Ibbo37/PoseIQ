import {useState,type RefObject} from "react";
import {zoomCrop} from "../utils/framing";
export function usePhotoCapture(video:RefObject<HTMLVideoElement|null>){
 const [error,setError]=useState("");
 async function capture(aspect:number,zoom:number):Promise<Blob|null>{
  setError("");
  try{
   const v=video.current;if(!v||v.readyState<2||!v.videoWidth||!v.videoHeight)throw new Error("Camera is not ready.");
   const {x,y,w,h}=zoomCrop(v.videoWidth,v.videoHeight,aspect,zoom);
   const c=document.createElement("canvas");c.width=w;c.height=h;
   const ctx=c.getContext("2d");if(!ctx)throw new Error("Canvas unavailable.");
   ctx.drawImage(v,x,y,w,h,0,0,w,h);
   return await new Promise<Blob>((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(new Error("Photo encoding failed.")),"image/jpeg",.96));
  }catch(e){setError(e instanceof Error?e.message:"Capture failed.");return null;}
 }
 return {capture,error};
}
