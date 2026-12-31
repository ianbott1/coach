/* The Moment against everybody else (core 98_moment; the service is tools/moment-worker). 30 December 2026.
   The Worker's own code runs here on a database in memory, and the test answers its address with it: nothing leaves the machine.
     service  what is kept for each try, a win that stands, a first-try win after a loss refused, wrong origins, days, games and words refused, the day's ceiling, the totals against the rows
     words    every kind of answer against a count of the coaches one by one
     screen   each game: too few, then a real loss played to its end, then a win, the menu, a replay, the shared words, an answer that hangs, fails or is nonsense, "Don't count me", another address, a test browser
   DIST=<folder> [ONLY=nfl] node test/moment-compare.js      last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), {DatabaseSync}=require('node:sqlite'), fs=require('fs'), path=require('path');
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist')), HOME='https://ianbott1.github.io', SVC='https://coach-moment.limitless-game.workers.dev/r', W=path.join(__dirname,'..','tools','moment-worker');
const G=[['nfl','football-coach-pro.html'],['cfb','football-coach.html'],['nba','basketball-coach-pro.html'],['ncaab','basketball-coach.html'],['nhl','hockey-coach-pro.html'],['epl','soccer-coach.html'],['mlb','baseball-coach-pro.html']].filter(g=>!process.env.ONLY||g[0]===process.env.ONLY);
let bad=0, checks=0; const say=(tag,c,m)=>{ checks++; if(!c)bad++; console.log(`${c?'ok ':'BAD'} ${tag}: ${m}`) };
const hex=()=>require('crypto').randomBytes(16).toString('hex');
function db(){ const d=new DatabaseSync(':memory:'); d.exec(fs.readFileSync(path.join(W,'schema.sql'),'utf8'));
  return {d,prepare:q=>({bind:(...a)=>({first:async()=>d.prepare(q).get(...a)||null,all:async()=>({results:d.prepare(q).all(...a)}),run:async()=>d.prepare(q).run(...a)})})} }
(async()=>{ const svc=(await import('data:text/javascript;base64,'+fs.readFileSync(path.join(W,'worker.js')).toString('base64'))).default;
  const today=Math.floor((Date.now()-Date.UTC(2026,11,1))/864e5), UA='Mozilla/5.0';
  const ask=async(D,body,o)=>{ o=o||{}; const r=await svc.fetch(new Request(SVC+(o.q||''),{method:body==null?'GET':'POST',body:body==null?undefined:body,headers:{origin:o.origin||HOME,'user-agent':o.ua||UA}}),{DB:D}); return {s:r.status,...JSON.parse(await r.text()||'{}')} };
  { const D=db(), ok=(c,m)=>say('service',c,m), a=hex(), b=hex(); let r=await ask(D,`${a} nfl ${today} 0`); ok(r.s===200&&r.me===0&&r.c[0]===1,'a loss is kept');
    r=await ask(D,`${a} nfl ${today} 1`); ok(r.me===0&&r.c[0]===1&&r.c[1]===0,'and cannot become a first-try win'); r=await ask(D,`${a} nfl ${today} 3`); ok(r.me===3&&r.c[0]===0&&r.c[3]===1,'a win on the third try takes its place');
    r=await ask(D,`${a} nfl ${today} 2`); ok(r.me===3&&r.c[3]===1&&r.c[2]===0,'and stands'); r=await ask(D,`${b} nfl ${today} 1`); ok(r.c[1]===1&&r.c[3]===1,'somebody else'); r=await ask(D,null,{q:`?g=nba&n=${today}`}); ok(r.s===200&&r.me===-1&&r.c.every(x=>!x),'another game has its own');
    const no=[[`${a} nfl ${today} 0`,{origin:'https://example.com'}],[`${a} nfl ${today} 0`,{ua:'HeadlessChrome'}],[`${a} nfl ${today+5} 0`],[`${a} nfl ${today-9} 0`],[`${a} xxx ${today} 0`],[`${a} nfl ${today} 11`],[`x nfl ${today} 1`],['x'.repeat(5000)],[null,{q:'?g=nfl&n=x'}]]; for(const [q,o] of no)ok((await ask(D,q,o)).s>=400,'refused: '+String(q).slice(-14)+JSON.stringify(o||''));
    const sure=['cfb','mlb']; for(let i=0;i<600;i++){ const id=hex(), g=sure[i%2]; await ask(D,`${id} ${g} ${today} ${i%3?0:1+i%10}`); if(i%4===1)await ask(D,`${id} ${g} ${today} ${2+i%9}`) }
    const x=q=>JSON.stringify(D.d.prepare(q).all()); ok(x('SELECT n,game,b,count(*) c FROM res GROUP BY n,game,b ORDER BY 1,2,3')===x('SELECT n,game,b,c FROM tot WHERE c>0 ORDER BY 1,2,3'),'the totals are the rows, counted');
    D.d.exec(`UPDATE tot SET c=8000 WHERE n=${today} AND game='nfl' AND b=3`); r=await ask(D,`${hex()} nfl ${today} 1`); ok(r.s===200&&r.me===-1&&r.c[1]===1,'past the ceiling: answered, not kept'); }

  const B=await chromium.launch();
  const run=async([lg,f])=>{ const ok=(c,m)=>say(lg,c,m), D=db(), O={how:'ok',n:0,body:[]}, errs=[];
    const open=async(o)=>{ const c=await B.newContext({viewport:{width:390,height:844},userAgent:UA,timezoneId:'UTC'}); if(!o.robot)await c.addInitScript(()=>Object.defineProperty(Navigator.prototype,'webdriver',{get:()=>false})); if(o.off)await c.addInitScript(()=>localStorage.setItem('coach_count_off','1'));
      await c.route('**/*',async r=>{ const q=r.request(), u=q.url();
        if(u.startsWith(SVC)){ O.n++; O.body.push(q.postData()); if(O.how==='hang')return; if(O.how==='refuse')return r.abort(); if(O.how==='nonsense')return r.fulfill({status:200,headers:{'access-control-allow-origin':HOME},body:'{"c":[1,"<b>"]}'});
          const z=await svc.fetch(new Request(u,{method:q.method(),body:q.postData()||undefined,headers:{origin:q.headers().origin||HOME,'user-agent':UA}}),{DB:D}); return r.fulfill({status:z.status,headers:Object.fromEntries(z.headers),body:await z.text()}) }
        const p=path.join(DIST,path.basename(new URL(u).pathname)); return /\.html$/.test(p)&&fs.existsSync(p)?r.fulfill({body:fs.readFileSync(p,'utf8').replace('const MOMC={on:false,','const MOMC={on:true,') /* switched off on the page since 31 December 2026 */,contentType:'text/html; charset=utf-8'}):r.fulfill({status:404,body:''}) });
      const p=await c.newPage(); p.on('pageerror',e=>errs.push(e.message)); await p.goto((o.at||HOME+'/coach/')+f+'#moment'); await p.waitForFunction(()=>typeof MOM!=='undefined'&&MOM); return p };
    const line=async(p,quiet)=>{ if(quiet)await p.waitForTimeout(400); else await p.waitForFunction(()=>{ const o=document.getElementById('mcmp'); return o&&o.textContent },null,{timeout:8000}).catch(()=>{}); return p.evaluate(()=>{ const o=document.getElementById('mcmp'); return o?o.textContent:null }) }, crowd=async(b,n)=>{ for(let i=0;i<n;i++)await ask(D,`${hex()} ${lg} ${today} ${b}`) };
    const end=(p,won,mine)=>p.evaluate(([won,mine])=>{ const m=momRow({k:'d',n:momToday()}); MOM={scr:'live',m,id:m.id,calls:[],tried:0}; MOMC.got={}; momEnd({mine:mine||(won?m.theirs+30:1),theirs:won?1:30}) },[won,mine]);
    const p=await open({});
    if(p){ const w=await p.evaluate(()=>{ const bad=[], rnd=mulberry32(5); let n=0; for(let q=0;q<4000;q++){ const c=Array.from({length:11},(x,i)=>Math.floor(rnd()*(q%7===0&&i?1:q%5===0?400:30))), b=Math.floor(rnd()*11), me=q%3?b:-1; if(me>=0)c[me]++; const z=momCmpSay(c,me,b,true);
          const men=[]; c.forEach((k,i)=>{ for(let j=0;j<k-(i===me?1:0);j++)men.push(i) }); if(men.length<20){ if(z.pct||!/^Too few/.test(z.t))bad.push('few '+z.t); continue } n++;
          const beat=men.filter(x=>b&&(x===0||x>b)).length, won=men.filter(x=>x).length, k=/(\d+)% of coaches (today|have)/.exec(z.t), want=beat===men.length?null:b&&100*beat/men.length>=1?Math.floor(100*beat/men.length):Math.floor(100*won/men.length);
          if(want===null?!/every other/.test(z.t):k?+k[1]!==want:!/Every other|Fewer than 1%|Nobody/.test(z.t))bad.push(z.t+' want '+want) } return {n,bad:bad.slice(0,3)} }); ok(w.n>2500&&!w.bad.length,`the words against ${w.n} crowds counted one by one ${w.bad.join(' | ')}`); }
    ok(await line(p,1)===null&&O.n===0,'nothing asked or said before it is played');
    /* a real one, left to the assistant, on the live screen */
    await p.evaluate(()=>document.querySelector('[data-momgo]').click()); await p.waitForFunction(()=>MOM.scr==='live'&&live,null,{timeout:120000});
    const mid=await p.evaluate(()=>{ let g=0, t=null; while(live&&!live.done&&g++<4000){ if(live.ask){ live.ask.at=0; answerLive(impactDefault(live.ask.dp)); if(t===null)t=momRead().tries['d'+momToday()]; continue } live.paused=true; liveTick() } return {t,scr:MOM.scr,tries:momRead().tries['d'+momToday()],won:MOM.res&&MOM.res.won} });
    let t=await line(p); ok(mid.scr==='result'&&!mid.won&&mid.tries===1&&(mid.t===1||mid.t===null),`played to a loss: one try, counted ${mid.t===null?'at the end (no call came)':'from its first call'}`); ok(/^Too few/.test(t)&&O.n===1&&/^[0-9a-f]{32} \w+ \d+ 0$/.test(O.body[0]),`alone: "${t}"; sent "${String(O.body[0]).slice(33)}"`);
    await crowd(0,20); await crowd(1,7); await crowd(4,13); await end(p,0); t=await line(p); ok(t==='50% of coaches have won it today.',`a second loss: "${t}"`);
    const y=()=>p.evaluate(()=>{ const o=document.getElementById('mcmp').getBoundingClientRect(), a=document.querySelector('.advance').getBoundingClientRect(); return [Math.round(o.height),Math.round(a.top),document.documentElement.scrollWidth] });
    O.how='hang'; await end(p,1); const y0=await y(); await p.evaluate(()=>{ MOMC.got={} }); O.how='ok'; await end(p,0); /* (a replay lost after a win) */ ok(await line(p,1)===null,'nothing under a replay');
    await p.evaluate(()=>{ const v=momRead(), k='d'+momToday(); v.tries[k]=2; delete v.won[k]; momWrite(v) }); await end(p,1); t=await line(p); const y1=await y(); ok(t==='You did better than 82% of coaches today.',`won on the third: "${t}"`); ok(y0[1]===y1[1]&&y1[2]<=390,`nothing moved when it came (${y0} / ${y1})`);
    const sh=await p.evaluate(()=>momShareText()); ok(/\nBetter than 82% of coaches so far\nhttps:/.test(sh),'shared: '+sh.split('\n').slice(2,4).join(' / ')); if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,lg+'-result.png')});
    await crowd(2,10); const n0=O.n; await p.evaluate(()=>{ MOMC.got={}; momOpen() }); t=await line(p); ok(t==='You did better than 66% of coaches today.'&&O.body[O.n-1]===null&&O.n===n0+1,`later, from the menu, only read: "${t}"`); if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,lg+'-menu.png')});
    const rows=()=>D.d.prepare('SELECT count(*) c FROM res').get().c, r0=rows(); ok(r0===51,`${r0} kept: fifty, and this browser once`);
    for(const how of ['refuse','nonsense','hang']){ O.how=how; const at=O.n, q=await open({}); await end(q,1); t=await line(q,1); ok(t===''&&O.n>at&&await q.evaluate(()=>/You won it/.test(document.body.innerText)&&!/%|undefined/.test(momShareText())),`service ${how}: the result as it always was`); await q.context().close() } O.how='ok';
    { const q=await open({off:true}); await end(q,1); t=await line(q); ok(/better than \d+%/.test(t)&&rows()===r0&&O.body[O.n-1]===null,`"Don't count me": reads "${t}", sends nothing`); await q.context().close() }
    for(const [w,o] of [['another address',{at:'https://example.com/coach/'}],['a test browser',{robot:true}]]){ const at=O.n, q=await open(o); await end(q,1); t=await line(q,1); ok(t===null&&O.n===at,w+': nothing asked'); await q.context().close() }
    ok(!errs.length,'no error on the page '+errs.slice(0,2).join(' | ')); await p.context().close() };
  const todo=G.slice(); await Promise.all([0,1,2,3].map(async()=>{ let g; while(g=todo.shift())try{ await run(g) }catch(e){ say(g[0],false,'stopped: '+e.message.slice(0,300)) } }));
  await B.close(); console.log(bad||!checks?`MISMATCH ${bad} of ${checks}`:`MATCH ${checks} checks`); process.exit(bad||!checks?1:0) })();
