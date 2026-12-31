import {useEffect,useRef,useState,useCallback} from "react";
import {ImagePlus,X,SlidersHorizontal,Focus,Move,Eye,EyeOff} from "lucide-react";
import {useCamera} from "./hooks/useCamera";
import {usePhotoCapture} from "./hooks/usePhotoCapture";
import {useCountdown} from "./hooks/useCountdown";
import CameraPreview from "./components/CameraPreview";
import CameraControls from "./components/CameraControls";
import ZoomControls from "./components/ZoomControls";
import PoseOverlay from "../overlay/components/PoseOverlay";
import OverlayControls from "../overlay/components/OverlayControls";
import SmartAlign from "../overlay/components/SmartAlign";
import {usePoseOverlay} from "../overlay/hooks/usePoseOverlay";
import type {Pose} from "../pose/data/poses";
import type {Ratio} from "./utils/framing";
export default function Camera({pose,onCaptured,onChangePose}:{pose:Pose|null;onCaptured:(b:Blob)=>void;onChangePose:()=>void}){
 const camera=useCamera(),photo=usePhotoCapture(camera.videoRef),timer=useCountdown(),overlay=usePoseOverlay();
 const [grid,setGrid]=useState(true),[busy,setBusy]=useState(false),[fullPhoto,setFullPhoto]=useState(true),[ratio,setRatio]=useState<Ratio>("Full"),[delay,setDelay]=useState(0),[zoom,setZoom]=useState(1),[mode,setMode]=useState<"camera"|"overlay">("camera"),[aligning,setAligning]=useState(false),[panel,setPanel]=useState(false);
 const aspect=useRef(3/4),mounted=useRef(true);
 const onAspect=useCallback((v:number)=>{aspect.current=v},[]);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false}},[]);
 const active=camera.status==="active",loading=camera.status==="loading",shooting=busy||timer.seconds>0,fullscreen=active||loading;
 const src=pose?(fullPhoto?pose.originalUrl:pose.overlayUrl):null;
 useEffect(()=>{if(!active){setAligning(false);setPanel(false)}},[active]);
 useEffect(()=>{if(!fullscreen)return;document.body.classList.add("camera-open");return()=>document.body.classList.remove("camera-open")},[fullscreen]);
 async function capture(){if(busy||aligning)return;setBusy(true);try{const b=await photo.capture(aspect.current,zoom);if(b&&mounted.current){camera.stop();onCaptured(b)}}finally{if(mounted.current)setBusy(false)}}
 function close(){timer.cancel();setAligning(false);setPanel(false);camera.stop()}
 function align(){if(!active||!src||shooting||overlay.settings.locked)return;setPanel(false);setAligning(true)}
 function toggleMode(){if(!src)return;if(!overlay.settings.visible)overlay.toggleVisibility();if(overlay.settings.locked)overlay.toggleLock();setMode(m=>m==="camera"?"overlay":"camera")}
 const aside=<>{src&&pose?<><div className="panel reference"><img src={pose.originalUrl} alt={pose.name}/><div><h2>{pose.name}</h2><p>Align your subject using the reference.</p></div></div>{pose.originalUrl!==pose.overlayUrl&&<div className="button-row"><button aria-pressed={fullPhoto} onClick={()=>setFullPhoto(true)}>Full photo</button><button aria-pressed={!fullPhoto} onClick={()=>setFullPhoto(false)}>Cutout</button></div>}<OverlayControls overlay={overlay} onSmartAlign={align} cameraActive={active&&!shooting} aligning={aligning}/></>:<div className="panel"><h2>Free capture</h2><button onClick={onChangePose}>Browse references</button></div>}</>;
 return <main className={"page native-camera "+(fullscreen?"active-camera":"")}>
 <div className="shoot-header"><div><h1>Camera<span>.</span></h1><small>{pose?.name||"Free capture"}</small></div><div className="header-tools">{active&&src&&<button disabled={aligning||shooting} onClick={overlay.toggleVisibility} aria-label={overlay.settings.visible?"Hide reference":"Show reference"}>{overlay.settings.visible?<EyeOff size={19}/>:<Eye size={19}/>}</button>}<button disabled={shooting||aligning} onClick={onChangePose}><ImagePlus size={18}/> Pose</button>{fullscreen&&<button onClick={close} aria-label="Close camera"><X size={21}/></button>}</div></div>
 <div className="shoot-workspace"><div className="shoot-main">
 <CameraPreview videoRef={camera.videoRef} active={active} loading={loading} grid={grid&&!aligning} ratio={ratio} seconds={timer.seconds} onCancel={timer.cancel} onStart={()=>void camera.start()} zoom={zoom} onZoom={setZoom} zoomMode={mode==="camera"&&!aligning&&!shooting} onAspect={onAspect}>
 {src&&!aligning&&<PoseOverlay src={src} settings={overlay.settings} onChange={overlay.updateMany} enabled={mode==="overlay"&&!shooting}/>}
 {src&&aligning&&active&&<SmartAlign src={src} onClose={()=>setAligning(false)} onApply={r=>{overlay.applyAlignment(r);setMode("overlay");setAligning(false)}}/>}
 </CameraPreview>
 <div className="shoot-dock">{active&&<><div className="shoot-mode-row"><button aria-pressed={mode==="camera"} disabled={shooting||aligning} onClick={()=>setMode("camera")}><Focus size={17}/> Camera zoom</button>{src&&<><button aria-pressed={mode==="overlay"} disabled={shooting||aligning} onClick={()=>{if(mode!=="overlay")toggleMode()}}><Move size={17}/> Overlay</button><button disabled={aligning||shooting} onClick={()=>setPanel(true)} aria-label="Overlay settings"><SlidersHorizontal size={18}/></button></>}</div><ZoomControls camera={camera} zoom={zoom} onZoom={setZoom} disabled={aligning||shooting}/></>}
 <CameraControls active={active} loading={loading} grid={grid} onGrid={()=>setGrid(v=>!v)} onFlip={()=>{setZoom(1);void camera.flip()}} onCapture={()=>{if(!aligning&&!shooting)timer.start(delay,()=>void capture())}} onStart={()=>void camera.start()} onStop={close} busy={shooting||aligning||camera.zoomBusy} ratio={ratio} onRatio={setRatio} delay={delay} onDelay={setDelay}/>
 {(camera.error||photo.error)&&<p className="error camera-error" role="alert">{camera.error||photo.error}</p>}</div></div>
 <aside className="shoot-aside stack">{aside}</aside></div>
 {panel&&<div className="camera-sheet-backdrop" onClick={()=>setPanel(false)}><section role="dialog" aria-modal="true" aria-label="Overlay controls" className="camera-sheet" onClick={e=>e.stopPropagation()}><div className="section-head"><h2>Overlay settings</h2><button className="icon-btn" onClick={()=>setPanel(false)} aria-label="Close overlay settings"><X size={18}/></button></div>{aside}</section></div>}
 </main>
}
