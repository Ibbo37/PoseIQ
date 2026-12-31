import {useCallback,useEffect,useRef,useState} from "react";
type Facing="user"|"environment";
type ZoomRange={min:number;max:number;step?:number};
type ZoomCapabilities=MediaTrackCapabilities & {zoom?:ZoomRange};
type ZoomSettings=MediaTrackSettings & {zoom?:number};
type ZoomConstraints=MediaTrackConstraintSet & {zoom?:number};
export function useCamera(){
 const videoRef=useRef<HTMLVideoElement>(null),streamRef=useRef<MediaStream|null>(null),generation=useRef(0),pending=useRef(false);
 const [status,setStatus]=useState<"idle"|"loading"|"active"|"error">("idle");
 const [error,setError]=useState(""),[facing,setFacing]=useState<Facing>("environment"),[devices,setDevices]=useState<MediaDeviceInfo[]>([]),[deviceId,setDeviceId]=useState("");
 const [hardware,setHardware]=useState<ZoomRange|null>(null),[hardwareZoom,setHardwareZoom]=useState(1),[zoomBusy,setZoomBusy]=useState(false);
 const release=useCallback(()=>{streamRef.current?.getTracks().forEach(t=>t.stop());streamRef.current=null;const v=videoRef.current;if(v){v.pause();v.srcObject=null}},[]);
 const stop=useCallback(()=>{generation.current++;release();setStatus("idle");setError("");setHardware(null);setHardwareZoom(1);setZoomBusy(false)},[release]);
 const start=async(mode:Facing=facing,device?:string)=>{
  if(pending.current)return;
  pending.current=true;const id=++generation.current;release();setStatus("loading");setError("");setHardware(null);setHardwareZoom(1);setZoomBusy(false);
  try{
   if(!navigator.mediaDevices?.getUserMedia)throw new Error("Camera needs HTTPS or localhost.");
   const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{...(device?{deviceId:{exact:device}}:{facingMode:{ideal:mode}}),width:{ideal:1920},height:{ideal:1080}}});
   if(id!==generation.current){stream.getTracks().forEach(t=>t.stop());return}
   streamRef.current=stream;const v=videoRef.current;if(!v)throw new Error("Camera preview missing.");
   v.srcObject=stream;await v.play();if(id!==generation.current)return;
   const track=stream.getVideoTracks()[0],settings=track.getSettings() as ZoomSettings;
   setFacing((settings.facingMode as Facing|undefined)||mode);setDeviceId(settings.deviceId||device||"");
   try{const cap=(track.getCapabilities?.() as ZoomCapabilities|undefined)?.zoom;if(cap&&Number.isFinite(cap.min)&&Number.isFinite(cap.max)&&cap.max>cap.min){setHardware(cap);setHardwareZoom(settings.zoom??Math.max(cap.min,Math.min(1,cap.max)))}}catch{/* no hardware zoom API */}
   setStatus("active");
   try{const list=await navigator.mediaDevices.enumerateDevices();if(id===generation.current)setDevices(list.filter(d=>d.kind==="videoinput"))}catch{/* device list optional */}
  }catch(e){if(id!==generation.current)return;release();setStatus("error");const name=e instanceof DOMException?e.name:"";setError(name==="NotReadableError"?"Camera is busy. Close other camera apps or tabs.":name==="NotAllowedError"?"Camera permission denied. Allow access in browser settings.":name==="NotFoundError"?"No camera found.":e instanceof Error?e.message:"Cannot open camera.")}
  finally{pending.current=false}
 };
 async function setNativeZoom(value:number){
  const track=streamRef.current?.getVideoTracks()[0];
  if(!track||!hardware||zoomBusy)return;
  setZoomBusy(true);setError("");
  try{
   const clamped=Math.max(hardware.min,Math.min(hardware.max,value));
   await track.applyConstraints({...track.getConstraints(),advanced:[{zoom:clamped} as ZoomConstraints]});
   if(track===streamRef.current?.getVideoTracks()[0])setHardwareZoom((track.getSettings() as ZoomSettings).zoom??hardwareZoom);
  }catch{setError("This browser cannot change hardware zoom. Use digital zoom instead.")}
  finally{if(track===streamRef.current?.getVideoTracks()[0])setZoomBusy(false)}
 }
 useEffect(()=>()=>{generation.current++;release()},[release]);
 return {videoRef,status,error,facing,start,stop,flip:()=>start(facing==="user"?"environment":"user"),devices,deviceId,selectDevice:(id:string)=>start(facing,id),hardware,hardwareZoom,zoomBusy,setNativeZoom};
}
