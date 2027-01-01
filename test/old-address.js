/* Old links after the move (docs/MOVE.md): GitHub answers every old address with a redirect to the new one. The danger is a
   phone that keeps the games: a worker may not answer an opening with a redirected page. The old site as it was published
   (OLDREF) is installed for real, then the address moves.   node test/old-address.js   Reads DIST (default dist/site). */
const {chromium}=require('playwright'), https=require('https'), fs=require('fs'), path=require('path'), os=require('os'), {execFileSync}=require('child_process');
const R=path.resolve(__dirname,'..'), DIST=path.resolve(process.env.DIST||path.join(R,'dist/site')), REF=process.env.OLDREF||'24fd028', NEW='https://crunchtimecoach.com/', OLD='https://ianbott1.github.io/coach/', H='hockey-coach-pro.html';
let bad=0,n=0,moved=false; const ok=(c,m)=>{ n++; if(!c)bad++; console.log(`  ${c?'ok ':'BAD'} ${m}`) }, rest=ms=>new Promise(r=>setTimeout(r,ms)), was={};
const T=os.tmpdir()+'/old-'+process.pid; execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-keyout',T+'.key','-out',T+'.crt','-days','2','-subj','/CN=x'],{stdio:'ignore'});
const srv=https.createServer({key:fs.readFileSync(T+'.key'),cert:fs.readFileSync(T+'.crt')},(q,r)=>{ const host=q.headers.host.split(':')[0], A={'access-control-allow-origin':'*','cache-control':'max-age=600'}; let u=q.url.split('?')[0], b=null;
  if(host==='ianbott1.github.io'&&moved){ r.writeHead(301,{location:NEW+q.url.replace(/^\/coach\//,''),...A}); return r.end() }
  u=u.replace(host==='ianbott1.github.io'?/^\/coach\//:/^\//,''); if(!u||u.endsWith('/'))u+='index.html';
  if(host==='ianbott1.github.io')try{ b=was[u]=was[u]||execFileSync('git',['show',REF+':'+u],{cwd:R,maxBuffer:5e7,stdio:['ignore','pipe','ignore']}) }catch(e){} else if(host==='crunchtimecoach.com')for(const d of [DIST,R])if(!b&&fs.existsSync(path.join(d,u)))b=fs.readFileSync(path.join(d,u));
  if(!b){ r.writeHead(404,A); return r.end() } r.writeHead(200,{'content-type':{html:'text/html; charset=utf-8',json:'application/json',js:'text/javascript'}[u.split('.').pop()]||'application/octet-stream',...A}); r.end(b) });
srv.listen(0,'127.0.0.1',async()=>{ const b=await chromium.launch({args:['--proxy-server=direct://','--ignore-certificate-errors',`--host-resolver-rules=MAP * 127.0.0.1:${srv.address().port}`]}); try{
  const c=await b.newContext({viewport:{width:390,height:844}}); let p=await c.newPage(); await p.goto(OLD+H); await p.waitForFunction(()=>typeof S!=='undefined'&&S&&S._slots);
  let kept=false; for(let i=0;i<80&&!kept;i++){ await rest(150); kept=await p.evaluate(async h=>{ const k=await caches.open('coach-app-pages'); return !!await k.match(h)&&!!navigator.serviceWorker.controller||!!await k.match(h)&&!!(await navigator.serviceWorker.getRegistration()) },OLD+H) } await rest(1000); await p.close(); ok(kept,'the old site is kept on the phone');
  moved=true; const go=async u=>{ const p=await c.newPage(); let e=''; await p.goto(OLD+u).catch(x=>e=x.message.split('\n')[0]); const at=p.url(); return {p,at,e} };
  let x=await go(H+'?from=friend#moment-30'); ok(x.at===NEW+H+'?from=friend#moment-30',`its game, by an old link: ${x.at} ${x.e}`); ok(await x.p.waitForFunction(()=>typeof BUILD_ID!=='undefined',null,{timeout:15000}).then(()=>true,()=>false),'and it opens'); await x.p.close(); await rest(500);
  x=await go(''); ok(x.at===NEW&&await x.p.locator('a.game').count()>=7,`the front page: ${x.at} ${x.e}`); await x.p.close(); x=await go('soccer-coach.html'); ok(x.at===NEW+'soccer-coach.html',`a game not opened before: ${x.at} ${x.e}`); await x.p.close();
  x=await go('soccer/'); ok(x.at===NEW+'soccer/',`a search page: ${x.at} ${x.e}`);
  await x.p.goto(NEW+H); let on=false; for(let i=0;i<60&&!on;i++){ await rest(150); on=await x.p.evaluate(async()=>!!(await (await caches.open('coach-app-pages')).keys()).length) } ok(on,'the new address keeps its games on the phone in turn');
 }catch(e){ bad++; console.log('  BAD '+e.stack) } await b.close(); srv.close(); console.log(bad?`MISMATCH ${bad} of ${n}`:`MATCH ${n} checks`); process.exit(bad?1:0) });
