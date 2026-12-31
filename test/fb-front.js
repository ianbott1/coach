/* The front and the safeties (31 December 2026, engine 60.998, after the corners at 60.99). One season of the league on 60.998 and on 60.993:
   1 the league's busiest linebackers, safeties and linemen make about the tackles real ones do (15_real.js, 2025: 123, 100, 68 on the edge, 53 inside), and a club's third lineman has a season of his own;
   2 the leaders in sacks are where real ones are; the corners stay as 60.99 left them;  3 no score and no record moves.
     DIST=<folder> node test/fb-front.js [page...]      last line: MATCH or MISMATCH (30 seconds a page). With NEW=60.993 the first group fails, as it should */
const path=require('path'), {execFile}=require('child_process'), DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
if(process.argv[2]==='--child'){ const [,,,f,team]=process.argv, {load}=require('./harness.js'), A=load({file:f,expose:['SEA','NAMES','POS','newDynasty','simAdvance','ENGINE_V']}); A.newDynasty(team,5,'T'); let g=0; while(A.SEA.phase==='week'&&g++<60)A.simAdvance();
  const T={}, K={}, W=[]; A.NAMES.forEach(t=>(A.SEA.roster[t]||[]).forEach((p,i)=>{ if(!p||!p.st2)return; const q=A.POS[i%A.POS.length].p; if(p.st2.tkl)(T[q]=T[q]||[]).push(p.st2.tkl); if(p.st2.sck)(K[q]=K[q]||[]).push(p.st2.sck) })); [T,K].forEach(M=>Object.values(M).forEach(L=>L.sort((a,b)=>b-a)));
  A.SEA.weeks.forEach(w=>(Array.isArray(w)?w:w.games||[]).forEach(q=>W.push([q.home,q.away,q.hp!=null?q.hp:q.hs,q.ap!=null?q.ap:q.as]))); console.log('\n@@'+JSON.stringify({e:A.ENGINE_V,n:A.NAMES.length,T,K,W,rec:A.SEA.rec})); process.exit(0) }
let bad=0; const ok=(c,m)=>{ if(!c)bad++; console.log((c?'ok   ':'FAIL ')+m) }, m=(L,a,b)=>L.slice(a,b).reduce((x,y)=>x+y,0)/(b-a);
const run=(p,t,e)=>new Promise((y,n)=>execFile(process.execPath,[__filename,'--child',path.join(DIST,p),t],{env:Object.assign({},process.env,{ENGINE_NOW:e}),encoding:'utf8',maxBuffer:1<<28},(x,o)=>x?n(x):y(JSON.parse(o.split('@@')[1]))));
const P=process.argv.slice(2), pages=P.length?P:['football-coach-pro.html','football-coach.html'];
(async()=>{ for(const p of pages){ const pro=/pro/.test(p), t=pro?'Kansas City':'Texas', [R,O]=await Promise.all([run(p,t,process.env.NEW||'60.998'),run(p,t,'60.993')]), n=R.n; console.log(`${p} engine ${R.e} against ${O.e}: ${n} clubs, ${R.W.length} games`);
  ok(R.W.length>200&&R.W.every(g=>g[2]!=null&&g[3]!=null),`${R.W.length} games with a score`);
  const B=pro?{LB:[110,140],S:[85,108],EDGE:[45,68],DT:[46,62]}:{LB:[90,112],S:[68,86],EDGE:[36,56],DT:[42,56]};
  Object.keys(B).forEach(q=>{ const v=m(R.T[q],0,n); ok(v>=B[q][0]&&v<=B[q][1],`the ${n} busiest at ${q}: ${v.toFixed(0)} tackles (${m(O.T[q],0,n).toFixed(0)} at ${O.e}); want ${B[q].join(' to ')}`) });
  ['EDGE','DT'].forEach(q=>{ const v=m(R.T[q],2*n,3*n); ok(v>=(pro?12:8),`a club's third man at ${q}: ${v.toFixed(0)} (${m(O.T[q].concat(Array(3*n).fill(0)),2*n,3*n).toFixed(0)})`) });
  const s=m(R.K.EDGE,0,n); ok(pro?s>=9&&s<=13:s>=4&&s<=9,`the ${n} best on the edge: ${s.toFixed(1)} sacks (${m(O.K.EDGE,0,n).toFixed(1)}), the leader ${R.K.EDGE[0]} (${O.K.EDGE[0]})`);
  const c=m(R.T.CB,0,n), c0=m(O.T.CB,0,n); ok(Math.abs(c-c0)<3,`the corners as they were: ${c.toFixed(0)} (${c0.toFixed(0)})`);
  ok(JSON.stringify(R.W)===JSON.stringify(O.W),`every score as at ${O.e}`); ok(JSON.stringify(R.rec)===JSON.stringify(O.rec),'every record too') }
 console.log(bad?'MISMATCH '+bad:'MATCH'); process.exit(bad?1:0) })();
