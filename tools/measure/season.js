/* The other numbers of a season a fan would check: trades and moves, workhorse pitchers and goalies, soccer's top shooter and hammerings, interceptions, home wins.
     DIST=dist node tools/measure/season.js <lg> [seasons] [seed]      ENGINE_NOW=<n> for an older engine.  One line a season. */
const path=require('path'), {load}=require('../../test/harness.js'), DIST=path.resolve(process.env.DIST||path.join(__dirname,'../../dist'));
const G={nfl:['football-coach-pro.html','Kansas City'],cfb:['football-coach.html','Alabama'],nba:['basketball-coach-pro.html','Boston'],nhl:['hockey-coach-pro.html','Boston'],epl:['soccer-coach.html','Arsenal'],mlb:['baseball-coach-pro.html','Seattle']};
const lg=process.argv[2], N=+(process.argv[3]||1), seed=+(process.argv[4]||5);
const A=load({file:path.join(DIST,G[lg][0]),expose:['S','SEA','U','POS','NAMES','CONF','LEAGUE','STAT_KEYS','glStride','ENGINE_V','newDynasty','simAdvance','commitOffseason'],settable:['S'],keepNodes:true});
A.newDynasty(G[lg][1],seed,'T'); A.S.watchMode='never'; const top=lg==='epl'?A.NAMES.filter(t=>A.CONF[t]===A.CONF[A.S.myTeam]):A.NAMES, tset=new Set(top);
let prev=null;
function read(y){ const W=A.glStride(), R=[]; let n=0,h=0,d=0,big=0,six=0,most=0,pts=0,inj=0; const mg=[];
  A.SEA.weeks.slice(0,A.LEAGUE.weeks).forEach(w=>w.games.forEach(g=>{ if(g.hp==null||!tset.has(g.home)||g.cup)return; n++; pts+=g.hp+g.ap; const m=Math.abs(g.hp-g.ap); mg.push(m); if(g.hp>g.ap)h++; else if(!m)d++; if(m>=5)big++; if(m>=6)six++; if(m>most)most=m }));
  const now={}, reg=new Set(); top.forEach(t=>(A.SEA.roster[t]||[]).concat(A.SEA.pen&&A.SEA.pen[t]||[]).forEach((p,i)=>{ if(!p||!p.n)return; const o={g:0,t,n:p.n,r:p.r}, gl=p.gl||[]; now[p.n]=now[p.n]?'two':t;
    for(let j=0;j+W<=gl.length;j+=W){ if(gl[j]>=A.LEAGUE.weeks||gl[j+2]&2)continue; const Q=A.POS[gl[j+5]]; if(!Q)continue; o.g++; o.pos=Q.p; (A.STAT_KEYS[Q.p]||[]).forEach((k,q)=>o[k]=(o[k]||0)+(gl[j+6+q]||0)) } if(o.g)R.push(o) }));
  const list=(k,f)=>R.filter(f||(()=>1)).map(r=>r[k]||0).sort((a,b)=>b-a), cnt=(k,v,f)=>list(k,f).filter(x=>x>=v).length, w=top.map(t=>A.SEA.rec[t][0]), m=w.reduce((a,b)=>a+b,0)/w.length;
  let s=`${lg} e${A.ENGINE_V} s${seed} y${y} | pts ${(pts/n/2).toFixed(2)} home ${(100*h/n).toFixed(1)}% draw ${(100*d/n).toFixed(1)}% wins sd ${Math.sqrt(w.reduce((a,b)=>a+(b-m)**2,0)/w.length).toFixed(2)} best ${Math.max(...w)} worst ${Math.min(...w)}`;
  if(lg==='epl'){ s+=` | by5 ${big} by6 ${six} most ${most}`; const S=R.slice().sort((a,b)=>(b.sh||b.shots||0)-(a.sh||a.shots||0)); s+=' | keys '+(y===1?JSON.stringify(A.STAT_KEYS[A.POS[A.POS.length-1].p]):'')+' shots '+S.slice(0,10).map(r=>(r.sh||r.shots)+'/'+(r.g||0)+'g'+(r.goals||0)).join(' ')+' | goals '+list('goals').slice(0,5).join(' ')+' ast '+list('ast').slice(0,3).join(' ') }
  if(lg==='nhl'){ const g=list('g',r=>r.pos==='G'); s+=` | goalies 60+ ${g.filter(x=>x>=60).length} 50+ ${g.filter(x=>x>=50).length} 10th ${g[9]} most ${g[0]}` }
  if(lg==='mlb'){ const sp=r=>/^SP/.test(r.pos), g=list('g',sp), K=A.STAT_KEYS[A.POS.find(p=>/^SP/.test(p.p)).p]; if(y===1)s+=' '+K; s+=` | starts 30+ ${g.filter(x=>x>=30).length} ip162 ${list('ip',sp).filter(x=>x>=486).length} most ${g[0]} sb ${list('sb').slice(0,10).filter((x,i)=>i%9===0).join(' ')} losses ${list('l',sp)[0]}` }
  if(lg==='nfl'||lg==='cfb')s+=` | int a team ${(list('int').reduce((a,b)=>a+b,0)/n/2).toFixed(2)} thrown ${list('int').slice(0,5).join(' ')} 20th ${list('int')[19]} caught ${list('ints').slice(0,5).join(' ')}`;
  if(lg==='nba')s+=` | n25 ${R.filter(r=>r.g>=20&&r.pts/r.g>=25).length}`;
  const ct=A.SEA.cpuTr||[]; s+=` | deadline ${ct.length}`; if(A.SEA.fo&&A.SEA.fo.deals)s+=`/${A.SEA.fo.deals.length}`;
  if(prev){ let st=0,mv=0,gone=0; prev.forEach(r=>{ const t=now[r.n]; if(t==='two')return; if(!t)gone++; else { st++; if(t!==r.t)mv++ } }); s+=` | regulars kept ${st} moved ${(100*mv/(st+gone)).toFixed(0)}% gone ${(100*gone/(st+gone)).toFixed(0)}%` }
  const G50=Math.max(...R.map(r=>r.g))*0.6; prev=R.filter(r=>r.g>=G50&&now[r.n]!=='two').map(r=>({n:r.n,t:r.t})); console.log(s) }
for(let y=1;y<=N;y++){ let g=0; while(!A.S.off&&g++<900)A.simAdvance(); read(y); if(y===N)break; if(!A.S.off){ console.log('no summer'); break }
  if(A.S.off.act.userOpen&&A.S.off.move===null)A.S.off.move=(A.S.off.jobs[0]&&A.S.off.jobs[0].team)||A.S.myTeam; A.commitOffseason() }
