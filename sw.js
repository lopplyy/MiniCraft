const C="minicraft-2";
const THREE="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
const PEER="https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js";

self.addEventListener("install",e=>e.waitUntil((async()=>{
  const c=await caches.open(C);
  await c.addAll(["./","index.html",PEER]);
  const t=await fetch(THREE);
  if(!t.ok)throw new Error("three");
  await c.put("three.min.js",t.clone());
  await c.put(THREE,t);
  await Promise.allSettled(["manifest.webmanifest","icon-192.png","icon-512.png"].map(f=>c.add(f)));
  await self.skipWaiting();
})()));

self.addEventListener("activate",e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith("minicraft-")&&k!==C)await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=="GET")return;
  const lokal=u.origin===self.location.origin;
  const tiga=lokal&&u.pathname.endsWith("/three.min.js");
  if(!lokal&&r.url!==THREE&&r.url!==PEER)return;
  e.respondWith((async()=>{
    const c=await caches.open(C);
    if(tiga||!lokal)return(await c.match(tiga?"three.min.js":r.url))||fetch(tiga?THREE:r);
    try{
      const s=await fetch(r);
      if(s.ok)await c.put(r,s.clone());
      return s;
    }catch(x){
      return(await c.match(r,{ignoreSearch:true}))||(r.mode==="navigate"&&await c.match("index.html"))||Response.error();
    }
  })());
});
