import {useState} from "react";
import type {AlignmentResult} from "../utils/alignmentEngine";
export const defaultOverlay={opacity:45,scale:100,x:0,y:0,rotation:0,flip:false,visible:true,locked:false};
export type OverlaySettings=typeof defaultOverlay;
export function usePoseOverlay(){
 const [settings,setSettings]=useState<OverlaySettings>({...defaultOverlay});
 function update<K extends keyof OverlaySettings>(key:K,value:OverlaySettings[K]){setSettings(s=>({...s,[key]:value}))}
 function updateMany(values:Partial<OverlaySettings>){setSettings(s=>s.locked?s:{...s,...values})}
 function applyAlignment(result:AlignmentResult){updateMany({...result,visible:true})}
 function autoFit(){updateMany({x:0,y:0,scale:100,rotation:0})}
 return {settings,update,updateMany,applyAlignment,autoFit,reset:()=>setSettings({...defaultOverlay}),toggleVisibility:()=>setSettings(s=>({...s,visible:!s.visible})),toggleLock:()=>setSettings(s=>({...s,locked:!s.locked})),toggleFlip:()=>setSettings(s=>s.locked?s:{...s,flip:!s.flip})};
}
