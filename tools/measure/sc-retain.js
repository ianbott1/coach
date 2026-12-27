/* Soccer: how much of a club's last season is still there after the summer, by division, over several summers. Real clubs kept 87% of the minutes in the Premier League,
   69% in the Championship, 65% in League One and 57% in League Two (Press Association, 29 July 2022). Starts stand in for minutes. Also the men's level, age, wages and how full
   the squads are, so a change to who is kept can be read against the pyramid's balance.   DIST=<dir> [ENGINE_NOW=n] node tools/measure/sc-retain.js [seed] [summers] */
const {load}=require('../../test/harness.js'), path=require('path'), D=process.env.DIST||path.join(__dirname,'..','..','dist');
const A=load({file:path.resolve(D,'soccer-coach.html'),expose:['S','SEA','U','newDynasty','openOffseason','commitOffseason','budgetOf','scIsStarter','CONF','NAMES','payroll','ENGINE_V','simAdvance']});
const N=+(process.argv[3]||3), T={}, ORD=['PL','CH','L1','L2','NL','NN','NS']; A.newDynasty('Everton',+(process.argv[2]||7),'T');
const id=p=>p.n+'|'+p.p; console.log('engine',A.ENGINE_V,'seed',process.argv[2]||7);
for(let y=0;y<N;y++){ let g=0; while(A.SEA.phase!=='done'&&g++<5000)A.SEA.advance();
  const was={}, div={}; A.NAMES.forEach(t=>{ const R=A.U.roster[t]; div[t]=A.CONF[t]; was[t]=R.map((p,i)=>p?[id(p),A.scIsStarter(R,i)?1:0.25,A.scIsStarter(R,i)?1:0]:null).filter(Boolean) });
  A.openOffseason(); for(let c=0;c<6&&A.S.off;c++){ if(A.S.off.act&&A.S.off.act.userOpen&&A.S.off.move===null)A.S.off.move=A.S.myTeam; A.commitOffseason() }
  A.NAMES.forEach(t=>{ const R=A.U.roster[t], now=new Set(R.filter(Boolean).map(id)), x=(T[div[t]]=T[div[t]]||[])[y]=T[div[t]][y]||{n:0,k:0,a:0,s:0,sa:0}; x.n++; was[t].forEach(([k,w,s])=>{ x.a+=w; x.sa+=s; if(now.has(k)){ x.k+=w; x.s+=s } });
    const z=(T['_'+A.CONF[t]]=T['_'+A.CONF[t]]||[])[y]=T['_'+A.CONF[t]][y]||{n:0,r:0,rs:0,ns:0,age:0,m:0,pay:0}; z.n++; z.pay+=A.payroll(R)/A.budgetOf(A.U,t); R.forEach((p,i)=>{ if(!p)return; z.m++; z.r+=p.r; z.age+=p.age; if(A.scIsStarter(R,i)){ z.rs+=p.r; z.ns++ } }) }) }
for(const d of ORD)console.log(d.padEnd(3),'minutes kept',T[d].map(x=>Math.round(100*x.k/x.a)+'%').join(' '),'| starters kept',T[d].map(x=>Math.round(100*x.s/x.sa)+'%').join(' '),'| starters rated',T['_'+d].map(z=>(z.rs/z.ns).toFixed(1)).join(' '),'| squad',T['_'+d].map(z=>(z.r/z.m).toFixed(1)).join(' '),'| age',T['_'+d].map(z=>(z.age/z.m).toFixed(1)).join(' '),'| men',T['_'+d].map(z=>(z.m/z.n).toFixed(1)).join(' '),'| of the wage budget',T['_'+d].map(z=>Math.round(100*z.pay/z.n)+'%').join(' '));
