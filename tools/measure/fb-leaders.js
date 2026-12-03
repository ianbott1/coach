/* Football's season leaders over seeds (round 134): points a side, passing, rushing, receiving, sacks, picks, tackles.
     DIST=dir node tools/measure/fb-leaders.js [file-prefix] */
const path=require('path');const {load}=require(require('path').join(__dirname,'..','..','test','harness.js'));
const D=f=>path.join(process.env.DIST||path.join(__dirname,'..','..','dist'),f);
let bad=0, checks=0; const ok=(c,m)=>{ checks++; console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++ };
const inBand=(v,lo,hi,m)=>ok(v>=lo&&v<=hi,`${m}: ${typeof v==='number'&&v%1?v.toFixed(v<1?3:1):v} (band ${lo}-${hi})`);
const EXPOSE=['ENGINE_V','S','SEA','NAMES','LEAGUE','POS','STAT_KEYS','glStride','newDynasty','boxLines','ENGINE_V','CONF','doAdvance','live','liveTick','answerLive','scOnAt','BK'];
function season(A){ let g=0; while(A.SEA.phase!=='done'&&g++<9000)A.SEA.advance() }
// a player's regular-season league games, from his game log (step before the playoffs, cup bit clear)
function reg(A,p){ const gl=p.gl||[], w=A.glStride(), o={g:0}; for(let j=0;j+w<=gl.length;j+=w){ if(gl[j]>=A.LEAGUE.weeks||(gl[j+2]&2))continue;
  const Q=A.POS[gl[j+5]]; if(!Q)continue; o.g++; (A.STAT_KEYS[Q.p]||[]).forEach((k,q)=>o[k]=(o[k]||0)+gl[j+6+q]) } return o }
function rows(A,flt){ const R=[]; A.NAMES.forEach(t=>(A.SEA.roster[t]||[]).forEach((p,i)=>{ if(!p||!p.st2||!p.st2.g)return; const s=reg(A,p); if(s.g)R.push({t,i,slot:A.POS[i%A.POS.length].p,p,s}) }));
  return flt?R.filter(flt):R }
const top=(R,f,k=0)=>R.map(f).filter(x=>x!=null&&!isNaN(x)).sort((a,b)=>b-a)[k]||0;
// round 119: a season's leader from one league swings with who stays healthy (pro football's passing leader read 4,272 in one
// season on a build whose three leagues' leaders were 4,790-5,292); the median of every season's leader
const medTop=(S,f)=>{ const v=S.map(R=>top(R,f)).sort((a,b)=>a-b); return v.length?v[Math.floor(v.length/2)]:0 };
const only=process.argv[2];
const run=(f,fn)=>{ if(only&&!f.startsWith(only))return; const t0=Date.now(); console.log(f); const A=load({file:D(f),expose:EXPOSE}); fn(A); console.log(`  (${((Date.now()-t0)/1000).toFixed(0)}s)`) };


const med=a=>{ const b=a.slice().sort((x,y)=>x-y); return b[Math.floor(b.length/2)] };

// round 134: football's season leaders over seeds (DIST=dir node tools/measure/fb-leaders.js [file-prefix])
for(const [f,team] of [['football-coach-pro.html','Kansas City'],['football-coach.html','Alabama']])
run(f,A=>{ const out={}; for(let sd=1;sd<=+(process.env.SEEDS||4);sd++){ A.newDynasty(team,sd,'T'); season(A); const R=rows(A);
  let G=0,pts=0; A.SEA.weeks.slice(0,A.LEAGUE.weeks).forEach(W=>W.games.forEach(x=>{ if(x.hp==null)return; G++; pts+=x.hp+x.ap }));
  const add=(k,v)=>(out[k]=out[k]||[]).push(v), mx=k=>Math.max(0,...R.map(r=>r.s[k]||0));
  add('pts a side',pts/G/2); add('pass yds',mx('pyd')); add('pass td',mx('ptd')); add('rush yds',mx('ryd')); add('rec yds',mx('cyd')); add('rec',mx('rec')); add('sacks',mx('sck')); add('ints',mx('ints')); add('tackles',mx('tkl')) }
  console.log(f.replace('.html',''),'engine',A.ENGINE_V,Object.keys(out).map(k=>k+' '+med(out[k]).toFixed(k==='pts a side'?1:0)+' ['+out[k].map(v=>v.toFixed(k==='pts a side'?1:0)).join(' ')+']').join(' | ')) });
