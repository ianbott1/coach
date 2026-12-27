/* What soccer's staff plan does with the men whose deals are up, at every club at once: how many starters are up, how
   many it keeps, and why the rest go.   DIST=<dir> node tools/measure/sc-resign.js [seed] [seasons] */
const {load}=require('../../test/harness.js'), path=require('path'), D=process.env.DIST||path.join(__dirname,'..','..','dist');
const A=load({file:path.resolve(D,'soccer-coach.html'),expose:['S','SEA','U','newDynasty','openOffseason','nflResignPlan','budgetOf','RESIGN_WHY','scIsStarter','CONF','NAMES','payroll','ENGINE_V']});
A.newDynasty('Everton',+(process.argv[2]||7),'T'); let g=0; while(A.SEA.phase!=='done'&&g++<5000)A.SEA.advance(); A.openOffseason();
const T={}, why={};
A.NAMES.forEach(t=>{ const R=A.U.roster[t], b=A.budgetOf(A.U,t), K=A.nflResignPlan(R,b), W=A.RESIGN_WHY, d=A.CONF[t]; const x=T[d]=T[d]||{clubs:0,up:0,kept:0,st:0,stKept:0,none:0,squad:0,all:0,room:0};
  let k=0; x.clubs++; x.room+=b-R.filter(p=>p&&p.k.yrs>1).reduce((s,p)=>s+p.k.sal,0); Object.keys(K).forEach(i=>{ const s=A.scIsStarter(R,+i); x.up++; if(s)x.st++; if(K[i]){ x.kept++; k++; if(s)x.stKept++ } else if(s){ const w=String(W[i]).replace(/[\d.]+/g,'#').replace(/£#M/,'£#'); why[d]=why[d]||{}; why[d][w]=(why[d][w]||0)+1 } }); if(!k)x.none++; x.squad+=R.filter(Boolean).length });
console.log('engine',A.ENGINE_V,'seed',process.argv[2]||7); for(const d in T){ const x=T[d]; console.log(d.padEnd(3),`${x.clubs} clubs | a club has ${(x.squad/x.clubs).toFixed(1)} men, ${(x.up/x.clubs).toFixed(1)} up, keeps ${(x.kept/x.clubs).toFixed(1)} | starters up ${(x.st/x.clubs).toFixed(1)}, kept ${(x.stKept/x.clubs).toFixed(1)} (${Math.round(100*x.stKept/Math.max(1,x.st))}%) | keeps nobody: ${x.none} | room £${(x.room/x.clubs).toFixed(0)}M |`,JSON.stringify(why[d]||{})) }
