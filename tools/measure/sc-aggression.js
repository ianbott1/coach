const {load}=require(require('path').join(__dirname,'..','..','test','harness.js'));
const A=load({file:require('path').join(__dirname,'..','..','dist','soccer-coach.html'),expose:['SEA','NAMES','LEAGUE','newDynasty','makeLiveGame','RNG','gameCtx','attrOf']});
A.newDynasty(A.NAMES[3],7,'T'); const T=A.LEAGUE.teams.map(t=>t[0]).slice(0,20);
let hi=0,lo=0,yh=0,yl=0,onH=0,onL=0;
for(let i=0;i<1500;i++){ const rr=new A.RNG(77+i), th=T[rr.int(20)]; let ta=T[rr.int(20)]; if(ta===th)continue;
  const ctx=A.gameCtx(th,ta,A.SEA.year,i%38,A.SEA); const e=A.makeLiveGame(new A.RNG(9000+i),A.SEA.elo[th],A.SEA.elo[ta],'balanced','balanced',{home:false,away:false},false,ctx); let x,k=0; while(!(x=e.next()).done&&k++<5000){ if(x.ask)e.reply(x.ask.opts[x.ask.opts.length-1][0]) }
  const agg=(sd,j)=>{ const p=A.SEA.roster[sd==='home'?th:ta][j]; const a=p&&A.attrOf(p); return a&&a.agg!=null?a.agg-p.r:0 };
  ['home','away'].forEach(sd=>ctx.xi[sd].u.forEach((U,u)=>{ if(u>0)U.on.forEach(j=>{ if(agg(sd,j)>0)onH++; else onL++ }) }));
  (x.drives||[]).forEach(d=>{ (d.ch||[]).forEach(c=>c.a.forEach(z=>{ if(z[2]==='f'){ const sd=c.sd==='home'?'away':'home'; if(agg(sd,z[1])>0)hi++; else lo++ } })); (d.ev||[]).forEach(v=>{ if(v.k==='yellow'&&v.j!=null){ if(agg(v.side,v.j)>0)yh++; else yl++ } }) }) }
console.log('fouls by men above their rating in Aggression',(hi/(hi+lo)*100).toFixed(1)+'%','bookings',(yh/(yh+yl)*100).toFixed(1)+'%','their share of the men on',(onH/(onH+onL)*100).toFixed(1)+'%');
