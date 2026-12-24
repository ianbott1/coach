/* Who is on the floor (24 December 2026). The engine names every man of every trip; the picture has to have five different men a side, the man named has to be the one who does it, and a change
   has to come at a whistle or after a basket, not with the ball in play (a man used to vanish and another stand in his place some forty times a game).
     node test/bb-five.js [dist] */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),os=require('os'); const DIST=path.resolve(process.argv[2]||process.env.DIST||path.join(__dirname,'..','dist'));
let fail=0,n=0; const ok=(c,t)=>{ n++; if(!c)fail++; console.log((c?'  ok   ':'  FAIL ')+t) };
(async()=>{ const b=await chromium.launch(), dir=fs.mkdtempSync(path.join(os.tmpdir(),'five'));
 for(const [pg,tm] of [['basketball-coach-pro','Boston'],['basketball-coach','Duke']]){ const p=await b.newPage(); let s=fs.readFileSync(path.join(DIST,pg+'.html'),'utf8'); const a='  function pbPlan(d){';
  if(s.split(a).length!==2){ ok(false,pg+': pbPlan not found'); continue } s=s.replace(a,()=>'  window.__pb={plan:d=>pbPlan(d),five:(t,d,s,i)=>pbFive(t,d,s,i)};\n'+a); const f=path.join(dir,pg+'.html'); fs.writeFileSync(f,s); await p.goto('file://'+f);
  const r=await p.evaluate(tm=>{ const O={games:0,trips:0,acts:0,wrong:0,play:0,swap:0,dead:0,dswap:0,dup:0};
   for(const seed of [5,8,11]){ live=null; newDynasty(tm,seed,'T'); S.watchMode='always'; S.guide=false; for(let i=0;i<8&&!live;i++)doAdvance(); if(!live)continue; O.games++; const L=live; let g=0; while(live&&!live.done&&g++<400){ if(live.ask)answerLive(live.ask.dp.opts[0][0]); else skipLive() }
    (L.drives||[]).filter(d=>d&&Array.isArray(d.pl)&&d.pl.length&&Array.isArray(d.nm)).forEach(d=>[0,1].forEach(sd=>{ const t=sd?L.g.away:L.g.home, F0=__pb.five(t,d,sd,0), P=__pb.plan(d).P; let pv=null; P.forEach((q,i)=>{ const F=__pb.five(t,d,sd,i); O.trips++; if(new Set(F).size<5)O.dup++;
      q.acts.forEach(a=>{ const c=(j,k)=>{ if(j==null)return; O.acts++; if(F[a[k]]!==j)O.wrong++ }; if(q.side===sd){ c(a.j,'who'); if(a.reb==='off')c(a.rj,'rb') } else { c(a.bj,'bs'); if(a.reb==='def')c(a.rj,'rb'); c(a.sj,'st') } });
      if(pv){ const v=P[i-1].acts[P[i-1].acts.length-1], c=F.filter((j,k)=>j!==pv[k]).length, dead=v.t==='make'||v.t==='ft'||v.t==='to'&&(v.ns||v.st==null)||v.t==='miss'&&(v.tr||v.rb==null); O[dead?'dead':'play']++; O[dead?'dswap':'swap']+=c } pv=F.slice() }) })) }
   return O },tm); console.log(pg,JSON.stringify(r));
  ok(r.games===3&&r.trips>=300&&r.play>=150,`${pg}: enough seen (${r.trips} trips, ${r.play} with the ball still in play)`); ok(r.dup===0,`${pg}: always five different men (${r.dup} trips without)`); ok(r.acts>=400&&r.wrong===0,`${pg}: the man the engine names is the man who does it (${r.wrong} of ${r.acts} wrong)`);
  ok(r.swap<=0.08*r.play,`${pg}: changes with the ball in play: ${r.swap} in ${r.play} (8 in a hundred at most)`); ok(r.dswap>=10,`${pg}: and there are changes, at whistles and after baskets: ${r.dswap}`); await p.close() }
 await b.close(); fs.rmSync(dir,{recursive:true,force:true}); console.log(`${fail?'MISMATCH '+fail+' of '+n:'MATCH'} the five on the floor`); process.exit(fail?1:0) })();
