/* one computer-played season a go: injuries a club, man-games lost to them (counted at each game from who is out), and what it does to scoring and to the spread of records.
   node tools/measure/injury-seasons.js <page> [seed] ; ENGINE_NOW=<n> for an older engine, DIST=<folder> */
const path=require('path'), {load}=require('../../test/harness.js');
const f=process.argv[2], seed=+(process.argv[3]||11), D=path.resolve(process.env.DIST||path.join(__dirname,'../../dist'));
const A=load({file:path.join(D,f+'.html'),expose:['SEA','S','NAMES','LEAGUE','POS','newDynasty','ENGINE_V']});
A.newDynasty(A.NAMES[1],seed,'T'); const s=A.SEA, N=A.NAMES, t0=Date.now(); let lost=0, top=0, games=0, max=0, G=[], P=A.POS.length;
while(s.phase==='week'){ const st=s.step, out={}; N.forEach(t=>out[t]=s.talent.active(t)); const pl=new Set(); s.sched.filter(g=>g.week===st&&!(A.LEAGUE.splitCup&&s.cupWeek(st)&&!!g.cup!==!!s.half)).forEach(g=>{ pl.add(g.home); pl.add(g.away) });
  N.forEach(t=>{ if(!pl.has(t))return; games++; const L=out[t].filter(e=>!e.susp); lost+=L.length; top+=L.filter(e=>e.idx<P).length; max=Math.max(max,L.length) }); s.advance() }
s.weeks.forEach(w=>w.games.forEach(g=>{ if(g.hp!=null)G.push(g.hp+g.ap) }));
const L=[].concat(...N.map(t=>s.talent.log[t].filter(x=>x.kind==='injury'&&x.who))), wp=N.map(t=>{ const r=s.rec[t]; return r[0]/Math.max(1,r[0]+r[1]) }), m=wp.reduce((a,b)=>a+b,0)/wp.length, sd=Math.sqrt(wp.reduce((a,b)=>a+(b-m)*(b-m),0)/wp.length);
const how={}; L.forEach(x=>how[x.how||'-']=(how[x.how||'-']||0)+1); const mean=N.map(t=>s.talent.eff(t,s.step)).reduce((a,b)=>a+b,0)/N.length;
const ld={}; 
console.log(`${f} e${A.ENGINE_V} seed ${seed}: injuries/club ${(L.length/N.length).toFixed(1)}, man-games lost/club ${(lost/N.length).toFixed(1)} (first men ${(top/N.length).toFixed(1)}), most out at once ${max}, score/game ${(G.reduce((a,b)=>a+b,0)/G.length).toFixed(3)} (${G.length}), sd of records ${sd.toFixed(3)}, mean strength ${mean.toFixed(1)}, how ${JSON.stringify(how)}, ${((Date.now()-t0)/1000).toFixed(0)}s`);
