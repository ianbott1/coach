/* Construct the reported case rather than wait for it (CLAUDE.md): two passers for ONE side in a single game, which
   four whole games never produced. Hurt the starting quarterback so the backup has to play, then read the finished
   box score's passer rows for that side and check whether one touchdown lands in both.
   It PRINTS the injury container's shape before touching it, because a wrong-field write would silently do nothing
   and the run would look like the case simply never arrived. */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||'dist';
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:390,height:844}}), p=await ctx.newPage();
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+path.resolve(__dirname,'../..',DIST,'football-coach-pro.html')); await p.waitForTimeout(400);
 await p.evaluate(()=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){}
   newDynasty('Kansas City',7,'T'); S.title=false; S.guide=false; S.watchSpeed='rapid'; S.highlights='all'; render() });
 const shape=await p.evaluate(()=>{
   const t=S.myTeam, T=SEA.talent;
   const inj=T&&T.inj?T.inj:null;
   return { team:t, hasInj:!!inj, injKeys:inj?Object.keys(inj).slice(0,4):null,
     injForMe:inj&&inj[t]?JSON.stringify(inj[t]).slice(0,160):'none',
     activeN:(T&&T.active)?T.active(t).length:null,
     qb:(SEA.roster&&SEA.roster[t]&&SEA.roster[t][0])?{n:SEA.roster[t][0].n,r:SEA.roster[t][0].r}:null,
     qb2:(SEA.roster&&SEA.roster[t]&&SEA.roster[t][10])?{n:SEA.roster[t][10].n,r:SEA.roster[t][10].r}:null };
 });
 console.log('    club '+shape.team+'   talent.inj present: '+shape.hasInj+'   its keys: '+JSON.stringify(shape.injKeys));
 console.log('    injuries for my club right now: '+shape.injForMe+'    active men: '+shape.activeN);
 console.log('    slot 0 (QB): '+JSON.stringify(shape.qb)+'    slot 10 (his understudy): '+JSON.stringify(shape.qb2));
 /* hurt slot 0 the way the engine stores it, then confirm the write took */
 const took=await p.evaluate(()=>{
   const t=S.myTeam, T=SEA.talent;
   if(!T||!T.inj)return {err:'no talent.inj to write to'};
   const before=(T.active?T.active(t).map(x=>x.idx):[]).slice();
   try{ T.inj[t]=T.inj[t]||{}; T.inj[t][0]={g:3,sev:2}; }catch(e){ return {err:e.message.slice(0,60)} }
   const after=(T.active?T.active(t).map(x=>x.idx):[]).slice();
   return { before:before.length, after:after.length, zeroStillActive:after.indexOf(0)>=0,
     stored:JSON.stringify(T.inj[t]).slice(0,120) };
 });
 console.log('    after writing an injury on slot 0: '+JSON.stringify(took));
 if(took.err||took.zeroStillActive!==false){
   console.log('    >>> the write did NOT take him out (slot 0 still active), so this cannot construct the case and measures nothing');
   await p.close(); await b.close(); return;
 }
 for(let k=0;k<8;k++){ if(await p.evaluate(()=>!!live&&!live.done))break; const a=await p.$('#adv'); if(!a)break; await a.click(); await p.waitForTimeout(250) }
 let fin=false;
 for(let i=0;i<6000;i++){ await p.waitForTimeout(40);
   const st=await p.evaluate(()=>{ if(live&&live.ask){ answerLive(live.ask.dp.opts[live.ask.dp.opts.length-1][0]); return 1 } return live&&!live.done?1:0 });
   if(!st){ fin=true; break } }
 if(!fin){ console.log('    >>> the game did not finish, so this measures nothing'); await p.close(); await b.close(); return }
 const r=await p.evaluate(()=>{
   const L=live; const D=(L&&L.drives)||[]; let td=0; D.forEach(d=>{ if(d&&d.kind==='TD')td++ });
   const w=(flash&&flash.step!=null)?flash.step:(SEA.step-1);
   gameSel={w:w,home:L.g.home,away:L.g.away,cup:false,series:null,no:null};
   live=null; playerSel=null; tacticsOpen=null; render();
   const h=document.getElementById('app').innerHTML;
   const trs=[...h.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map(m=>
     [...m[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map(c=>c[1].replace(/<[^>]*>/g,'').trim()));
   const passers=trs.filter(c=>c.length>=5 && /passing$/i.test(String(c[0]).trim()) && /^\d+\/\d+$/.test(String(c[1]).trim()));
   return { td, n:passers.length, rows:passers.map(c=>c.slice(0,5)),
            ptd:passers.reduce((x,c)=>x+(+String(c[3]).replace(/\D/g,'')||0),0) };
 });
 await p.close(); await b.close();
 console.log('    the game: '+r.td+' touchdowns, '+r.n+' passer rows summing '+r.ptd+' passing TD');
 r.rows.forEach(c=>console.log('        '+JSON.stringify(c)));
 if(errs.length)console.log('    page errors: '+errs[0].slice(0,90));
 console.log('    >>> '+(r.n>2
   ? (r.ptd>r.td ? 'REPRODUCED: '+r.n+' passer rows credit '+r.ptd+' passing TD against '+r.td+' touchdowns'
                 : 'the case was REACHED ('+r.n+' passer rows) and the totals are sound: '+r.ptd+' passing TD within '+r.td+' touchdowns')
   : 'still only '+r.n+' passer rows, so the backup never threw and the case was not reached'));
})().catch(e=>{ console.log('    threw: '+e.message.slice(0,120)) });
