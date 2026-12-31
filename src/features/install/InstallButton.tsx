import {useEffect,useState} from "react";
import {Download, X} from "lucide-react";
interface InstallEvent extends Event {prompt:()=>Promise<void>;userChoice:Promise<{outcome:string}>}
export default function InstallButton(){
 const [event,setEvent]=useState<InstallEvent|null>(null),[show,setShow]=useState(false),[installed,setInstalled]=useState(()=>window.matchMedia("(display-mode: standalone)").matches);
 useEffect(()=>{const ready=(e:Event)=>{e.preventDefault();setEvent(e as InstallEvent)};const done=()=>{setInstalled(true);setEvent(null);setShow(false)};window.addEventListener("beforeinstallprompt",ready);window.addEventListener("appinstalled",done);return()=>{window.removeEventListener("beforeinstallprompt",ready);window.removeEventListener("appinstalled",done)}},[]);
 async function install(){if(event){try{await event.prompt();await event.userChoice;setEvent(null)}catch{setShow(true)}}else setShow(true)}
 if(installed)return <span className="local-label"><span className="accent-dot"/> On-device studio</span>;
 return <><button className="install-button" onClick={()=>void install()}><Download size={17}/> Install</button>{show&&<div className="modal-backdrop"><section className="modal" role="dialog" aria-modal="true" aria-label="Install PoseIQ"><div className="section-head"><h2>Install PoseIQ</h2><button className="icon-btn" aria-label="Close" onClick={()=>setShow(false)}><X size={18}/></button></div><p>On iPhone: open in Safari, tap Share, then Add to Home Screen.</p><p>On Android or desktop: open the browser menu and look for Install app or Add to Home screen. Availability depends on your browser.</p><button className="primary" onClick={()=>setShow(false)}>Done</button></section></div>}</>
}
