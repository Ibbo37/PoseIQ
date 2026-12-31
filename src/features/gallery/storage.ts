import type { Pose } from "../pose/data/poses";
export interface Photo { id: string; createdAt: number; blob: Blob; }
function database(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("poseiq-v2", 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      db.createObjectStore("poses", {keyPath:"id"});
      db.createObjectStore("photos", {keyPath:"id"});
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function run<T>(store: "poses"|"photos", mode: IDBTransactionMode, action: (s: IDBObjectStore)=>IDBRequest<T>):Promise<T> {
  const db = await database();
  try {
    return await new Promise<T>((resolve,reject)=>{
      const tx = db.transaction(store,mode);
      const req = action(tx.objectStore(store));
      tx.oncomplete = ()=>resolve(req.result);
      tx.onerror = ()=>reject(tx.error ?? req.error);
      tx.onabort = ()=>reject(tx.error ?? new Error("Storage aborted."));
    });
  } finally { db.close(); }
}
export const listPoses = () => run<Pose[]>("poses","readonly",s=>s.getAll());
export const savePose = (p:Pose) => run("poses","readwrite",s=>s.put(p));
export const deletePose = (id:string) => run("poses","readwrite",s=>s.delete(id));
export const listPhotos = () => run<Photo[]>("photos","readonly",s=>s.getAll());
export const savePhoto = (p:Photo) => run("photos","readwrite",s=>s.put(p));
export const deletePhoto = (id:string) => run("photos","readwrite",s=>s.delete(id));
export function download(blob:Blob, name:string) {
  const url=URL.createObjectURL(blob);
  const a=document.createElement("a"); a.href=url; a.download=name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url), 30000);
}
