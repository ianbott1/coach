/* A cornerback's tackles (31 December 2026, engine 60.99; Ian: "We should fix the issue with cornerbacks getting too many tackles"). One season of the league on the page's engine and on 60.98:
   1 the league's 32 busiest corners average what real ones do (the seasons in 15_real.js: 74 a man in 2025, the best of any year 85 to 104), and corners make about a fifth of a club's tackles, not nearly a quarter;
   2 the third corner has a season of his own, and nobody else is pushed off his: the league's leader in tackles, the busiest safety;
   3 no score and no record moves.   DIST=<folder> node test/fb-corners.js [page...]      last line: MATCH or MISMATCH. With ENGINE_NOW=60.98 the first group fails, as it should */
const path=require('path'), {execFileSync}=require('child_process'), DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
if(process.argv[2]==='--child'){ const [,,,f,team]=process.argv, {load}=require('./harness.js'), A=load({file:f,expose:['SEA','NAMES','POS','newDynasty','simAdvance','ENGINE_V']}); A.newDynasty(team,5,'T'); let g=0; while(A.SEA.phase==='week'&&g++<60)A.simAdvance();
  const T={}, W=[]; let all=0; A.NAMES.forEach(t=>(A.SEA.roster[t]||[]).forEach((p,i)=>{ const k=p&&p.st2&&p.st2.tkl; if(!k)return; const q=A.POS[i%A.POS.length].p; (T[q]=T[q]||[]).push(k); all+=k })); Object.values(T).forEach(L=>L.sort((a,b)=>b-a));
  A.SEA.weeks.forEach(w=>(Array.isArray(w)?w:w.games||[]).forEach(q=>W.push([q.home,q.away,q.hp!=null?q.hp:q.hs,q.ap!=null?q.ap:q.as]))); console.log('\n@@'+JSON.stringify({e:A.ENGINE_V,n:A.NAMES.length,T,all,W,rec:A.SEA.rec})); process.exit(0) }
let bad=0; const ok=(c,m)=>{ if(!c)bad++; console.log((c?'ok   ':'FAIL ')+m) }, m=(L,a,b)=>L.slice(a,b).reduce((x,y)=>x+y,0)/(b-a);
const run=(p,t,e)=>{ const env=Object.assign({},process.env); if(e)env.ENGINE_NOW=e; const o=execFileSync(process.execPath,[__filename,'--child',path.join(DIST,p),t],{env,encoding:'utf8',maxBuffer:1<<28}); return JSON.parse(o.split('@@')[1]) };
const P=process.argv.slice(2), pages=P.length?P:['football-coach-pro.html','football-coach.html'];
for(const p of pages){ const pro=/pro/.test(p), R=run(p,pro?'Kansas City':'Texas'), O=run(p,pro?'Kansas City':'Texas','60.98'), n=R.n, C=R.T.CB, sh=C.reduce((a,b)=>a+b,0)/R.all, top=m(C,0,n), third=m(C,2*n,3*n); console.log(`${p} engine ${R.e} against ${O.e}: ${n} clubs, ${R.W.length} games`);
  ok(R.W.length>200&&R.W.every(g=>g[2]!=null&&g[3]!=null),`${R.W.length} games with a score`);
  ok(pro?top>=60&&top<=85:top>=42&&top<=62,`the ${n} busiest corners: ${top.toFixed(0)} tackles (${m(O.T.CB,0,n).toFixed(0)} at ${O.e}); want ${pro?'60 to 85':'42 to 62'}`); ok(C[0]<=(pro?115:90),`the busiest of all: ${C[0]} (${O.T.CB[0]})`); ok(sh>0.15&&sh<0.205,`corners' share of the tackles: ${(100*sh).toFixed(1)}% (${(100*O.T.CB.reduce((a,b)=>a+b,0)/O.all).toFixed(1)}%)`);
  if(pro)ok(third>=30,`a club's third corner: ${third.toFixed(0)} (${m(O.T.CB,2*n,3*n).toFixed(0)})`); ok(R.T.LB[0]>=(pro?145:115)&&R.T.LB[0]<=205,`the leader in tackles, a linebacker: ${R.T.LB[0]} (${O.T.LB[0]})`); ok(R.T.S[0]<=165,`the busiest safety: ${R.T.S[0]} (${O.T.S[0]})`);
  ok(JSON.stringify(R.W)===JSON.stringify(O.W),`every score as at ${O.e}`); ok(JSON.stringify(R.rec)===JSON.stringify(O.rec),'every record too') }
console.log(bad?'MISMATCH '+bad:'MATCH'); process.exit(bad?1:0);
