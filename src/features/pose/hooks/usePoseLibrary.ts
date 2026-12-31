import { useEffect, useState } from "react";
import { builtInPoses, type Pose } from "../data/poses";
import { listPoses, savePose, deletePose } from "../../gallery/storage";
export function usePoseLibrary(){
  const [custom,setCustom]=useState<Pose[]>([]);
  const [ready,setReady]=useState(false);
  const [error,setError]=useState("");
  useEffect(()=>{
    let live=true;
    listPoses().then(p=>{if(live)setCustom(p)}).catch(()=>{if(live)setError("Local library unavailable.")}).finally(()=>{if(live)setReady(true)});
    return ()=>{live=false};
  },[]);
  async function add(p:Pose){ await savePose(p); setCustom(old=>[p,...old]); }
  async function remove(id:string){ await deletePose(id); setCustom(old=>old.filter(p=>p.id!==id)); }
  return {poses:[...custom,...builtInPoses],custom,ready,error,add,remove};
}
