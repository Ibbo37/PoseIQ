// Migration from the former offline service worker. Remove only PoseIQ shell caches.
// The app is network-first; do not cache old hashed CSS/JS across deployments.
self.addEventListener("install",event=>event.waitUntil(self.skipWaiting()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(key=>key.startsWith("poseiq-shell-")).map(key=>caches.delete(key)));
 await self.clients.claim();
})()));
