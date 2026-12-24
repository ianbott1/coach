/* The men without the ball (24 December 2026): they stood 86% of a half-court play and up to 15 seconds on end. Runs the page's own plays, 700 of them, no browser.
     node test/bb-offball.js [dist] */
const fs=require('fs'),vm=require('vm'),path=require('path'); const DIST=path.resolve(process.argv[2]||process.env.DIST||path.join(__dirname,'..','dist'));
let fail=0,n=0; const ok=(c,t)=>{ n++; if(!c)fail++; console.log((c?'  ok   ':'  FAIL ')+t) };
const mul=a=>()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296 }, M=(a,b)=>Math.hypot((a[0]-b[0])*28.65,(a[1]-b[1])*15.24);
for(const pg of ['basketball-coach-pro','basketball-coach']){ const s=fs.readFileSync(path.join(DIST,pg+'.html'),'utf8'), a=s.indexOf('function bbSet('), z=s.indexOf('function bbGuard('); if(a<0||z<a){ ok(false,pg+': the plays not found'); continue }
  const C=vm.createContext({mulberry32:mul,Math}); vm.runInContext(s.slice(a,z).replace(/\/\*(?:(?!\*\/)[\s\S])*$/,''),C);
  const run=ob=>{ const R=mul(7), r={still:0,n:0,sp:0,close:0,pairs:0,long:0,longest:0,off:0,v:[],moved:0,late:0}, N=700;
    for(let g=0;g<N;g++){ const o={who:Math.floor(R()*5),t:R()<0.45?'make':R()<0.8?'miss':'to',three:R()<0.4,seed:Math.floor(R()*1e9),trans:false,rim:R()<0.6,off:null,av:7+R()*8,shot:null,ob:Array(5).fill(ob),sv:Array(5).fill(0.5)}, P=C.bbSet(o), Q=C.bbSet(Object.assign({},o,{still:true}));
      const B=P.pass.slice().sort((x,y)=>x[0]-y[0]), has=t=>{ let h=0; B.forEach(q=>{ if(q[0]<=t)h=q[1] }); return h }, wait=[0,0,0,0,0]; let pv=null;
      if(M(P.pos(o.who,0),Q.pos(o.who,0))>0.05)r.moved++; B.forEach(q=>{ if(M(P.pos(q[1],q[0]),Q.pos(q[1],q[0]))>0.9)r.late++ });
      const done=i=>{ if(wait[i]>3)r.long++; r.longest=Math.max(r.longest,wait[i]); wait[i]=0 };
      for(let t=-o.av;t<-0.1;t+=1/30){ const A=[0,1,2,3,4].map(i=>P.pos(i,t)), h=has(t); A.forEach((q,i)=>{ if(!(q[0]>0.4&&q[0]<1&&q[1]>-0.02&&q[1]<1.02))r.off++; if(!pv)return; const v=M(q,pv[i])*30; r.v.push(v); if(i===h){ done(i); return } r.n++; r.sp+=v; if(v<0.6){ r.still++; wait[i]+=1/30 } else done(i); for(let j=0;j<i;j++){ r.pairs++; r.close+=M(q,A[j])<1.1 } }); pv=A } wait.forEach((x,i)=>done(i)) }
    r.top=Math.max(...r.v.splice(0,1)); return Object.assign(r,{standing:r.still/r.n,mean:r.sp/r.n,crowd:r.close/r.pairs,perTrip:r.long/N}) };
  const top=ob=>{ const R=mul(9); let m=0; for(let g=0;g<200;g++){ const P=C.bbSet({who:Math.floor(R()*5),t:'make',three:R()<0.4,seed:Math.floor(R()*1e9),trans:false,rim:true,off:null,av:7+R()*8,shot:null,ob:Array(5).fill(ob),sv:Array(5).fill(1)}); for(let i=0;i<5;i++)for(let t=-7;t<-0.1;t+=1/30)m=Math.max(m,M(P.pos(i,t),P.pos(i,t+1/30))*30) } return m };
  const A=run(0.5), lo=run(0.1), hi=run(0.9), v=top(0.9);
  ok(A.standing<0.6,`${pg}: standing ${(100*A.standing).toFixed(0)}% of the time off the ball (60 at most)`); ok(A.perTrip<0.5,`${pg}: waits over 3 s: ${A.perTrip.toFixed(2)} a trip (0.5 at most)`); ok(A.mean>1.1,`${pg}: ${A.mean.toFixed(2)} m/s in a set (1.1 at least)`);
  ok(A.crowd<0.012,`${pg}: mates inside 1.1 m ${(100*A.crowd).toFixed(2)}% (1.2 at most)`); ok(A.off===0,`${pg}: nobody off the floor (${A.off})`); ok(v<9.5,`${pg}: the fastest any man goes, ${v.toFixed(1)} m/s (9.5 at most)`);
  ok(A.moved===0,`${pg}: the shooter shoots from where the play has him (${A.moved} of 700 not)`); ok(A.late===0,`${pg}: a man is where the ball comes to him (${A.late} passes not)`);
  ok(hi.mean>lo.mean*1.05&&hi.standing<lo.standing,`${pg}: men good without the ball move more: ${lo.mean.toFixed(2)} and ${hi.mean.toFixed(2)} m/s, standing ${(100*lo.standing).toFixed(0)}% and ${(100*hi.standing).toFixed(0)}%`) }
console.log(`${fail?'MISMATCH '+fail+' of '+n:'MATCH'} the men without the ball`); process.exit(fail?1:0);
