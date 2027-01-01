/* The off switch for people who already have sw.js: copy this over sw.js at the site root and set "keep":"off" in
   version.json (docs/APP.md). It throws away the kept pages, never a career, and removes itself. */
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(/^coach-app-/.test(k))await caches.delete(k);
  await self.registration.unregister() })()));
