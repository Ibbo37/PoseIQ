import {useLayoutEffect,useRef,useState,type ReactNode,type RefObject} from "react";
import {Camera,X} from "lucide-react";
import {ratioValue,type Ratio} from "../utils/framing";
import {useCameraPinch} from "../hooks/useCameraPinch";
export default function CameraPreview({videoRef,active,grid,children,ratio,seconds,onCancel,onStart,loading,zoom,onZoom,zoomMode,onAspect}:{videoRef:RefObject<HTMLVideoElement|null>;active:boolean;grid:boolean;children:ReactNode;ratio:Ratio;seconds:number;onCancel:()=>void;onStart:()=>void;loading:boolean;zoom:number;onZoom:(v:number)=>void;zoomMode:boolean;onAspect:(a:number)=>void}){
 const stage=useRef<HTMLDivElement>(null),[size,setSize]=useState({w:0,h:0});
 const pinch=useCameraPinch(zoom,onZoom,active&&zoomMode&&!seconds);
 useLayoutEffect(()=>{const el=stage.current;if(!el)return;const measure=()=>{const r=el.getBoundingClientRect();setSize({w:r.width,h:r.height})};measure();const ro=new ResizeObserver(measure);ro.observe(el);return()=>ro.disconnect()},[]);
 const aspect=ratio==="Full"?(size.w&&size.h?size.w/size.h:3/4):ratioValue(ratio);
 const w=size.w&&size.h?Math.min(size.w,size.h*aspect):undefined;
 useLayoutEffect(()=>{onAspect(aspect)},[aspect,onAspect]);
 return <div className="shoot-stage" ref={stage}><div className="shoot-frame" style={{width:w?Math.floor(w):"100%",aspectRatio:aspect}}><video ref={videoRef} autoPlay playsInline muted style={{visibility:active?"visible":"hidden",transform:"scale("+zoom+")"}}/>{active?<>{grid&&<div className="grid-overlay"/>}{children}<div ref={pinch.ref} className="camera-zoom-gesture" style={{pointerEvents:zoomMode&&!seconds?"auto":"none"}} onPointerDown={pinch.down} onPointerMove={pinch.move} onPointerUp={pinch.end} onPointerCancel={pinch.end} onLostPointerCapture={pinch.end}/>{seconds>0&&<div className="countdown"><strong>{seconds}</strong><button onClick={onCancel}><X size={16}/> Cancel</button></div>}</>:<div className="camera-placeholder"><Camera size={40}/><h3>Ready to shoot</h3><p>Allow camera permission to start.</p><button className="primary" onClick={onStart} disabled={loading}>{loading?"Opening…":"Open camera"}</button></div>}</div></div>
}
