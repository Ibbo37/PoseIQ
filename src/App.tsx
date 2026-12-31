import { useState } from "react";
import { Compass, Camera as CameraIcon, SlidersHorizontal, Images, Aperture } from "lucide-react";
import PoseLibrary from "./features/pose/components/PoseLibrary";
import type { Pose } from "./features/pose/data/poses";
import Camera from "./features/camera/Camera";
import PhotoEditor from "./features/enhancement/components/PhotoEditor";
import Gallery from "./features/gallery/Gallery";
import InstallButton from "./features/install/InstallButton";
type Page="explore"|"camera"|"editor"|"gallery";
const nav=[{id:"explore",label:"Explore",Icon:Compass},{id:"camera",label:"Camera",Icon:CameraIcon},{id:"editor",label:"Editor",Icon:SlidersHorizontal},{id:"gallery",label:"Gallery",Icon:Images}] as const;
export default function App(){
 const [page,setPage]=useState<Page>("explore"),[pose,setPose]=useState<Pose|null>(null),[photo,setPhoto]=useState<Blob|null>(null);
 function edit(blob:Blob){setPhoto(blob);setPage("editor");window.scrollTo(0,0)}
 function openCamera(p:Pose|null){setPose(p);setPage("camera");window.scrollTo(0,0)}
 function navigate(p:Page){setPage(p);window.scrollTo(0,0)}
 return <><header className="topbar"><button className="wordmark" onClick={()=>navigate("explore")}><span className="brand-icon"><Aperture size={24}/></span>pose<span>iq.</span></button><nav aria-label="Main navigation">{nav.map(({id,label,Icon})=><button className={id===page?"nav-item active":"nav-item"} key={id} aria-current={id===page?"page":undefined} onClick={()=>navigate(id)}><Icon size={21}/><span>{label}</span></button>)}</nav><InstallButton/></header>
 {page==="explore"?<PoseLibrary onTry={openCamera} onCamera={()=>openCamera(null)}/>:page==="camera"?<Camera key={pose?.id||"free"} pose={pose} onCaptured={edit} onChangePose={()=>navigate("explore")}/>:page==="editor"?<PhotoEditor source={photo} onSource={setPhoto}/>:<Gallery onEdit={edit}/>}
 </>;
}
