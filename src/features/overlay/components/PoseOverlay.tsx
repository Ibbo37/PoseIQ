import type {OverlaySettings} from "../hooks/usePoseOverlay";
import {useOverlayGestures} from "../hooks/useOverlayGestures";
const noop=()=>{};
export default function PoseOverlay({src,settings:s,onChange=noop,enabled=true}:{src:string;settings:OverlaySettings;onChange?:(v:Partial<OverlaySettings>)=>void;enabled?:boolean}){
 const g=useOverlayGestures(s,onChange,enabled);
 if(!s.visible)return null;
 return <div className="overlay-wrap" ref={g.ref} style={{pointerEvents:enabled&&!s.locked?"auto":"none",touchAction:"none",zIndex:3}} onPointerDown={g.down} onPointerMove={g.move} onPointerUp={g.end} onPointerCancel={g.end} onLostPointerCapture={g.end}><img draggable={false} src={src} alt="" className="ghost" style={{pointerEvents:"none",opacity:s.opacity/100,transform:"translate("+s.x+"%,"+s.y+"%) rotate("+s.rotation+"deg) scale("+s.scale/100*(s.flip?-1:1)+","+s.scale/100+")"}}/></div>
}
