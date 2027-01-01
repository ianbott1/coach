/* Coach on a phone: keeps the pages a player has opened, so they open at once next time and open without a signal.
   Built by build.py into the site root as sw.js (the page list is filled in). How to switch it off: docs/APP.md.

   What it answers: opening the front page or one of the seven games, a front page picture when the network fails, and the
   fonts, and a game's own data files. Everything else (version.json, the counter, the leaderboard, voices, music, the trailer) never comes near it.
   It cannot reach localStorage and never opens IndexedDB, which is where careers live.

   The switch in version.json is "keep". "app" was its name at the old address, ianbott1.github.io/coach: it must stay
   "off" for good, because that is what tells the workers still installed there to let go (docs/MOVE.md).

   The rule: version.json is asked first, every time. A kept game is used only when its own build stamp is the one the
   site names, or when the site can't be reached. A page is kept whole or not at all. */
const PAGES=["football-coach.html", "football-coach-pro.html", "basketball-coach.html", "basketball-coach-pro.html", "hockey-coach-pro.html", "soccer-coach.html", "baseball-coach-pro.html"];
const KEEP="coach-app-pages", DATA="coach-app-data", FONTS="coach-app-fonts", MINE=/^coach-app-/, FRONT="index.html";
const BASE=new URL(self.registration.scope), WAIT=2500, WAITNEW=12000, ROOM=150e6;
let stopped=false;
const busy={};   /* file -> the copy being kept now, so one opening never downloads a page twice */

const at=f=>new URL(f,BASE).href;
const fileOf=u=>{ const x=new URL(u,BASE); if(x.origin!==BASE.origin||!x.pathname.startsWith(BASE.pathname))return null;
  const f=x.pathname.slice(BASE.pathname.length)||FRONT; return f===FRONT||PAGES.includes(f)?f:null };
const soon=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(null),ms))]);

/* the site's version.json: null when it can't be reached, {} when the site answers that there is none (that means off) */
function site(){ return fetch(at("version.json?t="+Date.now()),{cache:"no-store"})
  .then(r=>r.ok?r.json():r.status===404?{}:null).then(v=>v&&typeof v==="object"?v:null).catch(()=>null) }
async function kept(f){ try{ return await (await caches.open(KEEP)).match(at(f))||null }catch(e){ return null } }
async function keep(f,r){ try{
  if(!r||r.status!==200||stopped)return; const t=await r.text(), m=/const BUILD_ID="([0-9a-f]+)"/.exec(t);
  if(!/<\/html>\s*$/i.test(t)||(f!==FRONT&&!m))return;                      /* half a page, or somebody else's */
  if(navigator.storage&&navigator.storage.estimate){ const e=await navigator.storage.estimate(); if(e.quota&&e.quota-e.usage<ROOM)return }   /* careers come first */
  await (await caches.open(KEEP)).put(at(f),new Response(t,{headers:{"content-type":"text/html; charset=utf-8","x-coach-build":m?m[1]:""}}));
  if(f!==FRONT)await parts(t);
}catch(e){} }
/* the files a kept game names (data/<name>.js, each named by its own contents, so it never changes): fetched with it, and
   thrown away when no kept game names them any more */
const namesIn=t=>new Set((t.match(/\bdata\/[\w.-]+\.js\b/g)||[]).map(at));
async function parts(t){ const c=await caches.open(DATA), all=new Set(), k=await caches.open(KEEP);
  for(const u of namesIn(t))if(!stopped&&!await c.match(u))await fetch(u).then(r=>{ if(r.status===200)return c.put(u,r) }).catch(()=>{});
  for(const f of PAGES){ const p=await k.match(at(f)); if(p)for(const u of namesIn(await p.text()))all.add(u) }
  for(const q of await c.keys())if(!all.has(q.url))await c.delete(q) }
async function part(q){ if(stopped)return fetch(q); const c=await caches.open(DATA), o=await c.match(q.url); if(o)return o; const r=await fetch(q); if(r.status===200&&!stopped)c.put(q.url,r.clone()).catch(()=>{}); return r }
/* from the site, handed to the player as it arrives and kept once it is all here */
function fresh(f,v,hold){ const go=fetch(at(f)+(v?"?v="+v:""),{cache:"no-cache"}).then(r=>{ const c=r.clone(), k=keep(f,c).finally(()=>{ if(busy[f]===k)delete busy[f] }); busy[f]=k; hold.push(k); return r });
  hold.push(go.catch(()=>{})); return go.catch(()=>null) }
async function off(){ stopped=true; try{ for(const k of await caches.keys())if(MINE.test(k))await caches.delete(k) }catch(e){} try{ await self.registration.unregister() }catch(e){} }

async function page(f,q,hold){
  const old=await kept(f), V=site();
  hold.push(V.then(v=>v&&v.keep!=="on"?off():null));
  let v="";
  if(old){
    const s=await soon(V,WAIT);
    if(s&&s.keep!=="on")return fetch(q);
    if(f!==FRONT){ const mine=old.headers.get("x-coach-build");
      if(s&&s[f]===mine)return old;
      if(!s){ hold.push(V.then(w=>{ if(w&&w.keep==="on"&&w[f]&&w[f]!==mine){ const h=[]; return fresh(f,w[f],h).then(()=>Promise.all(h)) } })); return old }   /* the answer came late: the new one is kept for next time, and the page itself says it's old */
      v=s[f]||"" }
    else if(!s)return old;
  }
  const r=await (old?soon(fresh(f,v,hold),f===FRONT?WAIT:WAITNEW):fresh(f,v,hold));
  if(r&&(r.ok||r.status===404))return r;
  return old||r||none(f);
}
function none(f){ return new Response(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Crunch Time Coach</title><style>body{margin:0;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;box-sizing:border-box;text-align:center;background:#10131C;color:#E9E5DA;font:17px/1.5 system-ui,sans-serif}p{margin:0;max-width:340px;color:#98A2B8}a{color:#F4A63A;padding:10px}</style></head><body><h1>No connection</h1><p>${f===FRONT?"Crunch Time Coach":"This game"} hasn't been opened on this device before, so it needs a connection the first time.</p><a href="" onclick="location.reload();return false">Try again</a>${f===FRONT?"":'<a href="./">All the games</a>'}</body></html>`,{status:503,headers:{"content-type":"text/html; charset=utf-8"}}) }

async function font(q,hold){ if(stopped)return fetch(q); const c=await caches.open(FONTS), old=await c.match(q.url), css=q.url.startsWith("https://fonts.googleapis.com/");
  const get=()=>fetch(q.url,{mode:"cors",credentials:"omit"}).then(async r=>{ if(r.ok&&!stopped)await c.put(q.url,r.clone()).catch(()=>{}); return r });
  if(old){ if(css)hold.push(get().catch(()=>{})); return old }
  return get().catch(()=>fetch(q)) }
/* the front page's pictures: from the network whenever it answers */
async function picture(q){ if(stopped)return fetch(q); const c=await caches.open(KEEP); try{ const r=await fetch(q); if(r.ok)c.put(q.url,r.clone()).catch(()=>{}); return r }catch(e){ const o=await c.match(q.url); if(o)return o; throw e } }

self.addEventListener("install",e=>self.skipWaiting());
self.addEventListener("fetch",e=>{ const q=e.request; if(q.method!=="GET")return; let job=null; const hold=[];
  if(q.mode==="navigate"){ const f=fileOf(q.url); if(f)job=page(f,q,hold) }
  else if(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(q.url))job=font(q,hold);
  else if(q.url.startsWith(at("media/front/")))job=picture(q);
  else if(/^data\/[\w.-]+\.js$/.test(q.url.startsWith(BASE.href)?q.url.slice(BASE.href.length):""))job=part(q);
  if(!job)return;
  const safe=job.catch(()=>fetch(q));   /* a fault here is never the player's: ask the network as if this file weren't there */
  e.respondWith(safe);
  e.waitUntil(safe.catch(()=>{}).then(async()=>{ for(let i=0;i<hold.length;i++)await hold[i] }).catch(()=>{}));
});
/* a page opened before this was in charge asks for itself to be kept, and the front page with it */
self.addEventListener("message",e=>{ const u=e.data&&e.data.keep; if(typeof u!=="string")return;
  e.waitUntil((async()=>{ const V=await site(); if(!V)return; if(V.keep!=="on")return off();
    for(const f of new Set([fileOf(u),FRONT])){ if(!f)continue; if(busy[f]){ await busy[f]; continue }
      const old=await kept(f); if(old&&(f===FRONT||old.headers.get("x-coach-build")===V[f]))continue;
      await keep(f,await fetch(f===fileOf(u)?u:at(f)).catch(()=>null));      /* the browser's own copy from a moment ago, when it still has it */
      const now=f!==FRONT&&await kept(f); if(now&&now.headers.get("x-coach-build")!==V[f]){ const h=[]; await fresh(f,V[f],h); await Promise.all(h) } }
  })().catch(()=>{})) });
