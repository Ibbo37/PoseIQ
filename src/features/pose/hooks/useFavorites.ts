import {useState} from "react";
const key="poseiq-favorites";
export function useFavorites(){
 const [ids,setIds]=useState<string[]>(()=>{try{const v=JSON.parse(localStorage.getItem(key)||"[]");return Array.isArray(v)?v.filter(x=>typeof x==="string"):[]}catch{return []}});
 function toggle(id:string){const next=ids.includes(id)?ids.filter(x=>x!==id):[...ids,id];setIds(next);try{localStorage.setItem(key,JSON.stringify(next))}catch{/* browser storage may be disabled */}}
 return {ids,toggle};
}
