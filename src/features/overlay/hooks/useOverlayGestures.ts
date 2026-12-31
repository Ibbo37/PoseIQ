import {useRef,useEffect,type PointerEvent} from "react";
import type {OverlaySettings} from "./usePoseOverlay";
type P={x:number;y:number};type Gesture={points:P[];settings:OverlaySettings};
export function useOverlayGestures(settings:OverlaySettings,onChange:(v:Partial<OverlaySettings>)=>void,enabled:boolean){
 const ref=useRef<HTMLDivElement>(null),points=useRef(new Map<number,P>()),base=useRef<Gesture|null>(null),latest=useRef(settings),change=useRef(onChange);
 latest.current=settings;change.current=onChange;
 const apply=(v:Partial<OverlaySettings>)=>{latest.current={...latest.current,...v};change.current(v)};
 const rebase=()=>{base.current=points.current.size?{points:Array.from(points.current.values()),settings:{...latest.current}}:null};
 function down(e:PointerEvent<HTMLDivElement>){if(!enabled||latest.current.locked||e.button!==0||points.current.size>=2)return;e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);points.current.set(e.pointerId,{x:e.clientX,y:e.clientY});rebase()}
 function move(e:PointerEvent<HTMLDivElement>){
  const b=base.current,rect=ref.current?.getBoundingClientRect();if(!enabled||latest.current.locked||!b||!rect||!rect.width||!rect.height||!points.current.has(e.pointerId))return;
  points.current.set(e.pointerId,{x:e.clientX,y:e.clientY});const p=[...points.current.values()],s=b.settings;
  if(p.length===1&&b.points.length===1){apply({x:s.x+(p[0].x-b.points[0].x)/rect.width*100,y:s.y+(p[0].y-b.points[0].y)/rect.height*100});return}
  if(p.length!==2||b.points.length!==2)return;const [a,c]=b.points,[d,f]=p,dist=Math.hypot(c.x-a.x,c.y-a.y);if(dist<5)return;
  const newScale=Math.max(Math.min(10,s.scale),Math.min(Math.max(400,s.scale),s.scale*Math.hypot(f.x-d.x,f.y-d.y)/dist)),z=newScale/s.scale;
  const theta=Math.atan2(f.y-d.y,f.x-d.x)-Math.atan2(c.y-a.y,c.x-a.x);
  const ox=rect.left+rect.width/2+s.x/100*rect.width-(a.x+c.x)/2,oy=rect.top+rect.height/2+s.y/100*rect.height-(a.y+c.y)/2;
  const x=(d.x+f.x)/2+z*(ox*Math.cos(theta)-oy*Math.sin(theta)),y=(d.y+f.y)/2+z*(ox*Math.sin(theta)+oy*Math.cos(theta));
  apply({x:(x-rect.left-rect.width/2)/rect.width*100,y:(y-rect.top-rect.height/2)/rect.height*100,scale:newScale,rotation:s.rotation+theta*180/Math.PI});
 }
 function end(e:PointerEvent<HTMLDivElement>){if(points.current.delete(e.pointerId))rebase()}
 useEffect(()=>{const el=ref.current;if(!enabled||settings.locked||!settings.visible){points.current.clear();base.current=null;return}if(!el)return;const wheel=(e:WheelEvent)=>{e.preventDefault();const s=latest.current;apply({scale:Math.max(Math.min(10,s.scale),Math.min(Math.max(400,s.scale),s.scale*Math.exp(-e.deltaY*.001)))})};el.addEventListener("wheel",wheel,{passive:false});return()=>el.removeEventListener("wheel",wheel)},[enabled,settings.locked,settings.visible]);
 return {ref,down,move,end};
}
