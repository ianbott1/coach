/* Coach kept on a phone (src/app, docs/APP.md). A real browser on https://ianbott1.github.io/coach/, with every address
   answered by this file, so nothing leaves the machine and nothing is counted. One player goes through all of it with
   one real career: the first visit, a release, a poor and a lost connection, half a page, a late server, and each way
   of switching it off.   node test/app.js   last line: MATCH or MISMATCH.   Reads DIST (default dist/site). */
const {chromium}=require('playwright'), https=require('https'), zlib=require('zlib'), fs=require('fs'), path=require('path'), os=require('os'), {execFileSync}=require('child_process');
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist','site')), G='hockey-coach-pro.html', G2='soccer-coach.html', HOME='https://ianbott1.github.io/coach/';
let bad=0, n=0; const ok=(c,m)=>{ n++; if(!c)bad++; console.log(`  ${c?'ok ':'BAD'} ${m}`) }, rest=ms=>new Promise(r=>setTimeout(r,ms));
const read=f=>fs.readFileSync(path.join(DIST,f)), V0=JSON.parse(read('version.json')), A=V0[G];
/* the site as it stands: build is the stamp hockey carries, vbuild what version.json says, app the switch */
const W={build:A,vbuild:A,app:'on',sw:read('sw.js').toString(),net:'ok',half:false,plain:false,log:[],counted:[]};
const socks=new Set();
function body(u){
  if(u==='version.json'){ const v=Object.assign({},V0,{[G]:W.vbuild}); if(W.app===null)delete v.app; else v.app=W.app; return JSON.stringify(v) }
  if(u==='sw.js')return W.sw;
  let t=read(u); if(u===G)t=t.toString().replace(`BUILD_ID="${A}"`,`BUILD_ID="${W.build}"`);
  if(W.plain&&/html$/.test(u))t=t.toString().replace(/<script id="appkeep">[\s\S]*?<\/script>/,'');
  return t }
const T=os.tmpdir()+'/coachapp-'+process.pid; execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-keyout',T+'.key','-out',T+'.crt','-days','2','-subj','/CN=ianbott1.github.io'],{stdio:'ignore'});
const srv=https.createServer({key:fs.readFileSync(T+'.key'),cert:fs.readFileSync(T+'.crt')},(q,r)=>{ const host=q.headers.host.split(':')[0];
  if(W.net==='lost')return q.socket.destroy(); if(W.net==='hang')return;
  if(host==='fonts.googleapis.com'){ W.log.push('font'); r.writeHead(200,{'content-type':'text/css','access-control-allow-origin':'*','cache-control':'no-store'}); return r.end('body{--fontcame:1}') }
  if(host.endsWith('workers.dev')){ let b=''; q.on('data',d=>b+=d); q.on('end',()=>{ W.counted.push(host.split('.')[0]+' '+b); r.writeHead(200,{'access-control-allow-origin':'*'}); r.end('{}') }); return }
  const u=q.url.split('?')[0].replace(/^\/coach\//,'')||'index.html'; W.log.push(u); const f=path.join(DIST,u);
  if(host!=='ianbott1.github.io'||(u==='sw.js'?!W.sw:!fs.existsSync(f))){ r.writeHead(404); return r.end() }
  if(W.net==='slowversion'&&u==='version.json')return setTimeout(send,4000); send();
  function send(){ const t=Buffer.from(body(u)), tag='"'+require('crypto').createHash('md5').update(t).digest('hex')+'"', type={html:'text/html; charset=utf-8',json:'application/json',js:'text/javascript',webp:'image/webp',png:'image/png',webmanifest:'application/manifest+json'}[u.split('.').pop()]||'application/octet-stream';
    if(q.headers['if-none-match']===tag){ r.writeHead(304,{etag:tag,'cache-control':'max-age=600'}); return r.end() }
    const z=zlib.gzipSync(t,{level:1}); r.writeHead(200,{'content-type':type,etag:tag,'cache-control':'max-age=600','content-encoding':'gzip','content-length':z.length});
    if(W.half&&u===G){ r.write(z.subarray(0,z.length>>1)); return setTimeout(()=>q.socket.destroy(),300) } r.end(z) } });
/* the two halves run side by side, each with its own site, browser and career */
if(!process.env.PART){ const out=['','']; let left=2, bad=0; [1,2].forEach(i=>{ const k=require('child_process').spawn(process.execPath,[__filename],{env:Object.assign({},process.env,{PART:String(i)})}); k.stdout.on('data',d=>out[i-1]+=d); k.stderr.on('data',d=>out[i-1]+=d); k.on('close',x=>{ if(x)bad++; if(!--left){ console.log(out.join('')+(bad?'MISMATCH':'MATCH both halves')); process.exit(bad?1:0) } }) }) }
srv.on('connection',s=>{ socks.add(s); s.on('close',()=>socks.delete(s)) });
const net=m=>{ W.net=m; if(m!=='ok')for(const s of socks)s.destroy() };
if(process.env.PART)srv.listen(0,'127.0.0.1',async()=>{ const b=await chromium.launch({args:['--proxy-server=direct://','--ignore-certificate-errors',`--host-resolver-rules=MAP * 127.0.0.1:${srv.address().port}`]});
 try{
  const c=await b.newContext({viewport:{width:390,height:844}}); await c.addInitScript(()=>Object.defineProperty(Navigator.prototype,'webdriver',{get:()=>false}));
  async function open(u,o){ o=o||{}; W.log=[]; W.counted=[]; const p=await c.newPage(); p.errs=[]; p.on('pageerror',e=>p.errs.push(e.message)); const t0=Date.now();
    await p.goto(HOME+u,{waitUntil:'commit',timeout:20000}).catch(e=>p.failed=e.message);
    if(o.raw){ await p.waitForLoadState('domcontentloaded').catch(()=>{}); p.ms=Date.now()-t0; return p }
    await p.waitForFunction(()=>typeof S!=='undefined'&&S&&S._slots,null,{timeout:20000}).catch(()=>p.failed=p.failed||'never came up'); p.ms=Date.now()-t0; return p }
  const build=p=>p.evaluate(()=>typeof BUILD_ID==='undefined'?null:BUILD_ID), banner=p=>p.evaluate(()=>/A newer version of this game is out/.test(document.body.innerText));
  const state=p=>p.evaluate(async()=>{ const r=await navigator.serviceWorker.getRegistrations(), k=await caches.keys(), out=[]; for(const x of k)for(const q of await (await caches.open(x)).keys())out.push(q.url.split('/').pop()||q.url); return {reg:r.length,caches:k,kept:out,on:!!navigator.serviceWorker.controller} });
  /* everything the browser has saved: localStorage but for the counter's own line, and every IndexedDB record */
  const saved=p=>p.evaluate(async()=>{ const o={}; for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(!/^coach_count/.test(k))o[k]=localStorage.getItem(k) }
    for(const d of await indexedDB.databases()){ const db=await new Promise(r=>{ const q=indexedDB.open(d.name); q.onsuccess=()=>r(q.result) }); for(const s of db.objectStoreNames){ const g=db.transaction(s).objectStore(s), all=f=>new Promise(r=>{ const q=g[f](); q.onsuccess=()=>r(q.result) }); const [ks,vs]=await Promise.all([all('getAllKeys'),all('getAll')]); o[d.name+'/'+s]=JSON.stringify([ks,vs]) } db.close() }
    const t=JSON.stringify(o), h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)); return {size:t.length,h:Array.from(new Uint8Array(h)).map(x=>x.toString(16)).join('')} });
  const untilKept=async(p,want)=>{ for(let i=0;i<80;i++){ const got=await p.evaluate(async g=>{ const r=await (await caches.open('coach-app-pages')).match(g); return r&&r.headers.get('x-coach-build') },HOME+G); if(got===want)return true; await rest(150) } return false };
  let p, s;

  console.log('first visit'); p=await open(G+'?from=twitter');
  ok(await build(p)===A&&!p.errs.length,`hockey opens, ${p.ms} ms`);
  ok(W.counted.some(x=>/^coach-counts [0-9a-f]{32} nhl open twitter$/.test(x)),`counted as before: ${W.counted[0]}`);
  await p.evaluate(async()=>{ newDynasty('Winnipeg',5,'Kept Career'); S.title=false; S.watchMode='never'; simOnce=true; for(let i=0;i<12;i++){ doAdvance(); simOnce=true } await new Promise(r=>setTimeout(r,1500)) });
  ok(await untilKept(p,A),'hockey is kept a few seconds later'); 
  await rest(500); s=await state(p); ok(s.kept.includes('index.html'),'and the front page with it'); const S0=await saved(p); ok(S0.size>20000,`a real career is saved (${S0.size} characters)`); await p.close();
  const same=async(p,w)=>{ const x=await saved(p); ok(x.h===S0.h,`${w}: the career is untouched`) };

  console.log('the same build again'); p=await open(G); ok(await build(p)===A&&(await state(p)).on,`opens from the phone, ${p.ms} ms`); ok(!W.log.includes(G)&&W.log.includes('version.json'),`asked the site only for ${[...new Set(W.log)].join(', ')}`);
  ok(!await banner(p),'no "newer version" message'); ok(await p.evaluate(()=>S._slots.some(x=>!x.empty)),'the career is on the first screen'); await same(p,'second visit');
  W.counted=[]; await p.evaluate(()=>{ const r=JSON.parse(localStorage.getItem('coach_count')); r.day='2026-01-01'; localStorage.setItem('coach_count',JSON.stringify(r)) }); await p.reload(); await p.waitForFunction(()=>typeof S!=='undefined'&&S&&S._slots); await rest(400);
  ok(W.counted.filter(x=>/ nhl open/.test(x)).length===1,'the counter hears a kept page open the next day, once');
  W.counted=[]; await p.evaluate(()=>fetch(MOMC.url,{method:'POST',body:'{"t":1}',credentials:'omit'}).then(r=>r.text())); ok(W.counted.includes('coach-moment {"t":1}'),'the leaderboard is reached from a kept page'); await rest(3000); await p.close();

  if(process.env.PART==='1'){
  console.log('a release'); W.build=W.vbuild='bbbbbbb'; p=await open(G); ok(await build(p)==='bbbbbbb',`the very next opening is the new build, ${p.ms} ms`); ok(!await banner(p),'no "newer version" message'); ok(await untilKept(p,'bbbbbbb'),'and the new one is kept'); await same(p,'after the release'); await p.close();

  console.log('the page reaches the site later than version.json'); W.vbuild='ccccccc'; p=await open(G); await rest(600); ok(await build(p)==='bbbbbbb'&&await banner(p),'the old page says there is a newer one'); W.build='ccccccc'; await p.click('text=Load the new one'); await rest(1500); ok(await build(p)==='ccccccc'&&!await banner(p),'its button brings the new one'); ok(await untilKept(p,'ccccccc'),'which is kept'); await p.close();

  console.log('no connection'); net('lost'); p=await open(G); ok(await build(p)==='ccccccc'&&!p.errs.length,`hockey opens, ${p.ms} ms`); ok(await p.evaluate(()=>S._slots.some(x=>!x.empty)),'with the career'); await same(p,'offline');
  ok(await p.evaluate(()=>getComputedStyle(document.body).getPropertyValue('--fontcame').trim())==='1','with its fonts');
  const files=[...new Set(body(G).toString().match(/\bdata\/[\w.-]+\.js\b/g)||[])]; if(files.length){ s=await state(p); ok(files.every(f=>s.kept.includes(f.slice(5)))&&s.kept.filter(x=>/^(men|sport)-/.test(x)).length===files.length,`its ${files.length} data files are on the phone, and no others`); ok(await p.waitForFunction(()=>HV.in,null,{timeout:8000}).then(()=>true,()=>false),'and the match gets them offline') }
  await p.close();
  p=await open('',{raw:1}); ok(await p.locator('a.game').count()>=7,'the front page opens'); await p.close();
  p=await open(G2,{raw:1}); ok(/hasn't been opened on this device/.test(await p.evaluate(()=>document.body.innerText)),'a game never opened says so'); await p.close();

  console.log('a poor connection'); net('hang'); p=await open(G); ok(await build(p)==='ccccccc'&&p.ms<6000,`nothing answers: hockey opens in ${p.ms} ms`); await p.close();
  p=await open('',{raw:1}); ok(await p.locator('a.game').count()>=7&&p.ms<6000,`and the front page in ${p.ms} ms`); await p.close();
  net('slowversion'); W.build=W.vbuild='ddddddd'; p=await open(G); ok(await build(p)==='ccccccc',`the site answers after 4 s: the kept one opens first, ${p.ms} ms`); await rest(4500); ok(await banner(p),'then says there is a newer one'); ok(await untilKept(p,'ddddddd'),'which is already on the phone'); await p.close();
  net('ok'); p=await open(G); ok(await build(p)==='ddddddd'&&!W.log.includes(G),'and opens next time without a download'); await p.close();

  console.log('cut off halfway through a release'); W.build=W.vbuild='eeeeeee'; W.half=true; p=await open(G,{raw:1}); await rest(1500); ok(await untilKept(p,'ddddddd'),'half a page is never kept'); await p.close(); net('lost'); W.half=false; p=await open(G); ok(await build(p)==='ddddddd','the last whole one still opens'); await same(p,'after half a page'); await p.close();
  net('ok'); p=await open(G); ok(await build(p)==='eeeeeee','and the new one once the connection is back'); ok(await untilKept(p,'eeeeeee'),'kept'); await p.close();

  }else{
  const gone=async(what,u)=>{ p=await open(u||G); ok(await build(p)===W.build&&W.log.includes(G)&&!p.errs.length,`${what}: hockey opens from the site`); await rest(3500); s=await state(p); ok(!s.reg&&!s.caches.length,`${what}: nothing is left on the phone (${s.reg} worker, ${s.caches.length} stores)`); await same(p,what); await p.close();
    p=await open(G); await rest(3200); s=await state(p); ok(await build(p)===W.build&&!s.on&&!s.reg&&!s.caches.length,`${what}: and it stays gone`); await p.close() };
  const back=async()=>{ W.app='on'; W.sw=read('sw.js').toString(); W.plain=false; p=await open(G); ok(await untilKept(p,W.build),'(switched on again)'); await p.close(); p=await open(G); ok((await state(p)).on,'(and in charge)'); await p.close() };
  console.log('off, with one word in version.json'); W.app='off'; await gone('off');
  console.log('off, with sw-off.js'); await back(); W.sw=fs.readFileSync(path.join(__dirname,'../src/app/sw-off.js'),'utf8'); W.app='off'; await gone('sw-off');
  console.log('back to a release from before all this: no switch, no sw.js, plain pages'); await back(); W.app=null; W.sw=''; W.plain=true; W.build=W.vbuild='fffffff'; await gone('rolled back');
  console.log('a fault in sw.js itself'); await back(); W.sw=read('sw.js').toString().replace('async function page(f,q,hold){','async function page(f,q,hold){ throw new Error("test");'); p=await open(G); await rest(4000); await p.close(); p=await open(G); ok(await build(p)===W.build&&W.log.includes(G),'the game opens from the site anyway'); await p.close();
  W.sw=fs.readFileSync(path.join(__dirname,'../src/app/sw-off.js'),'utf8'); W.app='off'; await gone('and off');
  }
 }catch(e){ bad++; console.log('  BAD '+e.stack) }
 await b.close(); for(const s of socks)s.destroy(); srv.close(); console.log(bad?`MISMATCH ${bad} of ${n}`:`MATCH ${n} checks`); process.exit(bad?1:0) });
