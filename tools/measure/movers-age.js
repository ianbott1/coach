/* Do the men who change clubs in a pro summer get a year older and develop, like the men who stay? And does the league keep its level?
     ENGINE_NOW=60.95 DIST=dist SUMMERS=4 node tools/measure/movers-age.js nba nfl ...
   One line a summer (movers and stayers: how many were a year older, the mean change in rating), then the league's level as it goes. */
const path=require('path'), {load}=require('../../test/harness.js'), DIST=path.resolve(process.env.DIST||'dist'), N=+(process.env.SUMMERS||4);
const G={nfl:['football-coach-pro.html','Kansas City'],nba:['basketball-coach-pro.html','Boston'],nhl:['hockey-coach-pro.html','Boston'],epl:['soccer-coach.html','Arsenal'],mlb:['baseball-coach-pro.html','Seattle']};
const mean=L=>L.length?(L.reduce((a,b)=>a+b,0)/L.length).toFixed(2):'-';
for(const lg of (process.argv.slice(2).length?process.argv.slice(2):Object.keys(G))){
  const A=load({file:path.join(DIST,G[lg][0]),expose:['S','SEA','U','POS','NAMES','newDynasty','simAdvance','commitOffseason','mtSkip'],settable:['S'],keepNodes:true}); A.newDynasty(G[lg][1],+(process.env.SEED||5),'T'); A.S.watchMode='never';
  const T={m:[],s:[],mo:0,so:0,y:[]};
  for(let y=0;y<N;y++){ let g=0; while(!A.S.off&&g++<900)A.simAdvance(); if(!A.S.off){ console.log(lg+': no summer'); break }
    const was=new Map(); A.NAMES.forEach(t=>A.U.roster[t].forEach(p=>{ if(p){ const k=p.n+'|'+p.p; was.set(k,was.has(k)?null:{t,age:p.age,r:p.r}) } }));
    if(A.S.off.act.userOpen&&A.S.off.move===null)A.S.off.move=(A.S.off.jobs[0]&&A.S.off.jobs[0].team)||A.S.myTeam; A.commitOffseason();
    const st=[], ages=[]; A.NAMES.forEach(t=>A.U.roster[t].forEach((p,i)=>{ if(!p)return; if(i<A.POS.length){ st.push(p.r); ages.push(p.age) } const w=was.get(p.n+'|'+p.p); if(!w||p.age-w.age<0||p.age-w.age>1)return; const k=w.t===t?'s':'m'; T[k].push(p.r-w.r); if(p.age===w.age+1)T[k+'o']++ }));
    T.y.push(`${mean(st)}/${mean(ages)}`) }
  console.log(`${lg} movers a year older ${T.mo} of ${T.m.length}, change ${mean(T.m)}; stayers ${T.so} of ${T.s.length}, change ${mean(T.s)}; starters' rating/age by summer ${T.y.join(' ')}`) }
