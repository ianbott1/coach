/* The loading screen (src/_boot.html): on screen before the game's script has arrived, gone once the game draws, and a
   reload offered when the script never runs. DIST=<dir> node test/boot-screen.js [file ...]
   Groups per game: early (half the page sent), open, moment (#moment), career (a saved career still listed after a
   reload), broken (a script that throws), cut (the connection drops half way). */
const {chromium,devices}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),zlib=require('zlib');
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
const files=process.argv.slice(2).length?process.argv.slice(2):fs.readdirSync(DIST).filter(f=>/-coach.*\.html$/.test(f));
(async()=>{ let bad=0,n=0; const ok=(c,m)=>{ n++; if(!c){ bad++; console.log('FAIL '+m) } };
 let mode='', gate=null;
 const srv=http.createServer((q,r)=>{ const f=path.join(DIST,path.basename(q.url.split(/[?#]/)[0])); if(/\/data\/[\w.-]+\.js$/.test(q.url)&&fs.existsSync(path.join(DIST,q.url))){ r.writeHead(200,{'content-type':'text/javascript'}); return r.end(fs.readFileSync(path.join(DIST,q.url))) } if(!/\.html$/.test(f)||!fs.existsSync(f)){ r.writeHead(404); return r.end() }
  let b=fs.readFileSync(f); r.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'});
  if(mode==='broken'){ b=Buffer.from(b.toString().replace('<script>','<script>throw new Error("boot test");')) }
  if(mode==='early'||mode==='cut'){ const h=b.indexOf('<script>')+1e6; r.write(b.subarray(0,h)); if(mode==='cut')return setTimeout(()=>r.destroy(),300); gate=()=>r.end(b.subarray(h)); return }
  r.end(b) }).listen(0);
 const br=await chromium.launch({args:['--no-proxy-server']}), url=f=>`http://127.0.0.1:${srv.address().port}/${f}`;
 const st=p=>p.evaluate(()=>{ const b=document.getElementById('boot'),a=document.getElementById('app'),l=b&&b.querySelector('.late'); return {boot:!!b,txt:(b||a||{innerText:''}).innerText.replace(/\s+/g,' ').slice(0,120),late:!!l&&getComputedStyle(l).visibility==='visible',title:!!document.querySelector('.titlewrap')} });
 for(const f of files){
  const c=await br.newContext({...devices['iPhone 13'],defaultBrowserType:undefined}); await c.route(/^https?:\/\/(?!127)/,r=>r.abort());
  let p=await c.newPage(); mode='early'; const go=p.goto(url(f),{waitUntil:'load'}); await p.waitForSelector('#boot',{timeout:15000}).catch(()=>{});
  let s=await st(p).catch(()=>({})); ok(s.boot&&/Coach Loading/i.test(s.txt)&&!s.late,f+' early '+JSON.stringify(s)); if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'/'+f+'.png'});
  gate(); await go; await p.waitForSelector('.titlewrap',{timeout:20000}).catch(()=>{}); s=await st(p); ok(!s.boot&&s.title,f+' open '+JSON.stringify(s)); mode='';
  await p.goto('about:blank'); await p.goto(url(f)+'#moment'); await p.waitForSelector('.momwrap',{timeout:20000}).catch(()=>{}); s=await st(p); ok(!s.boot&&await p.$('.momwrap'),f+' moment '+JSON.stringify(s));
  await p.goto('about:blank'); await p.goto(url(f)); await p.waitForSelector('.titlewrap'); const before=await p.evaluate(async()=>{ slot=1; const t=Object.keys(CONF)[3]; newDynasty(t,5); await save(); return t });
  await p.reload(); await p.waitForSelector('.titlewrap',{timeout:20000}).catch(()=>{}); const cr=await p.evaluate(async()=>{ const d=await loadSlot(1); return {team:d&&d.myTeam,boot:!!document.getElementById('boot')} }); ok(cr.team===before&&!cr.boot,f+' career '+before+' '+JSON.stringify(cr));
  await p.close(); for(const m of ['broken','cut']){ mode=m; p=await c.newPage(); const er=[]; p.on('pageerror',e=>er.push(e.message)); await p.goto(url(f),{waitUntil:'commit'}).catch(()=>{}); await p.waitForSelector('#boot',{timeout:9000}).catch(()=>{});
   const a=await st(p); await p.evaluate(()=>document.getAnimations().forEach(x=>{ if(x.animationName==='bootlate')x.finish() })); const z=await st(p); ok(a.boot&&!a.late&&z.late&&(m==='cut'||er.length),f+' '+m+' '+JSON.stringify([a,z,er]));
   mode=''; await p.click('#boot a'); await p.waitForSelector('.titlewrap',{timeout:20000}).catch(()=>{}); s=await st(p); ok(!s.boot&&s.title,f+' '+m+' then reload '+JSON.stringify(s)); await p.close() }
  await c.close() }
 await br.close(); srv.close(); srv.closeAllConnections&&srv.closeAllConnections(); const want=files.length*8; if(n!==want)bad++;
 console.log((bad?'MISMATCH ':'MATCH ')+n+' of '+want+' checks, '+files.length+' games'); process.exit(bad?1:0) })();
