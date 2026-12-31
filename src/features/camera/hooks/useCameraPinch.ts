import {useEffect,useRef,type PointerEvent} from "react";
type P={x:number;y:number};
export function useCameraPinch(zoom:number,onZoom:(v:number)=>void,enabled:boolean){
 const ref=useRef<HTMLDivElement|null>(null),points=useRef(new Map<number,P>()),start=useRef<{distance:number;zoom:number}|null>(null),latest=useRef(zoom),update=useRef(onZoom);
 latest.current=zoom;update.current=onZoom;
 function apply(v:number){const next=Math.min(40,Math.max(1,v));latest.current=next;update.current(next)}
 function distance(){const [a,b]=Array.from(points.current.values());return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0}
 function down(e:PointerEvent<HTMLDivElement>){if(!enabled||e.button!==0||points.current.size>=2)return;points.current.set(e.pointerId,{x:e.clientX,y:e.clientY});e.currentTarget.setPointerCapture(e.pointerId);if(points.current.size===2)start.current={distance:distance(),zoom:latest.current}}
 function move(e:PointerEvent<HTMLDivElement>){if(!enabled||!points.current.has(e.pointerId))return;points.current.set(e.pointerId,{x:e.clientX,y:e.clientY});if(start.current&&start.current.distance>5&&points.current.size===2)apply(start.current.zoom*distance()/start.current.distance)}
 function end(e:PointerEvent<HTMLDivElement>){points.current.delete(e.pointerId);start.current=null}
 useEffect(()=>{if(!enabled){points.current.clear();start.current=null;return}const el=ref.current;if(!el)return;const wheel=(e:WheelEvent)=>{e.preventDefault();apply(latest.current*Math.exp(-e.deltaY*.002))};el.addEventListener("wheel",wheel,{passive:false});return()=>el.removeEventListener("wheel",wheel)},[enabled]);
 return {ref,down,move,end};
}
