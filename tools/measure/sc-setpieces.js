// engine 43: the full match's fouls, corners, offsides per side (spTally); bookings: a man twice without a red; after a red: men of that side in a later stretch's chains, a change taking him off
const {load}=require(require('path').join(__dirname,'..','..','test','harness.js')); const F=process.argv[2]||require('path').join(__dirname,'..','..','dist','soccer-coach.html'), N=+(process.argv[3]||400);
const A=load({file:F,settable:['live'],expose:['SEA','NAMES','LEAGUE','newDynasty','makeLiveGame','RNG','gameCtx','HL_SPORT','live','ENGINE_V']});
A.newDynasty(A.NAMES[3],7,'T'); const T=A.LEAGUE.teams.map(t=>t[0]).slice(0,20);
let g=0,tal={foul:0,corner:0,off:0,sh:0},dbl=0,reds=0,over10=0,subOff=0,y=0,unnamed=0;
for(let i=0;i<N;i++){ const rr=new A.RNG(311+i), th=T[rr.int(20)]; let ta=T[rr.int(20)]; if(ta===th)continue;
  const e=A.makeLiveGame(new A.RNG(7100+i),A.SEA.elo[th],A.SEA.elo[ta],'balanced','balanced',{home:false,away:false},false,A.gameCtx(th,ta,A.SEA.year,i%38,A.SEA)); let x,k=0; while(!(x=e.next()).done&&k++<5000){ if(x.ask)e.reply(x.ask.opts[x.ask.opts.length-1][0]) }
  const D=x.drives||e.drives||[]; g++;
  const L={g:{home:th,away:ta},drives:D,step:0}; A.live=L;
  try{ const S=A.HL_SPORT.spTally(L,D.length,null,null); [0,1].forEach(s=>{ tal.foul+=S.o[s].foul; tal.corner+=S.o[s].corner; tal.off+=S.o[s].off; tal.sh+=S.o[s].sh }) }catch(err){ if(g<3)console.log('tally error',err.message) }
  const bk={home:{},away:{}}, red={};
  D.forEach(d=>{ (d.ev||[]).forEach(v=>{ if(v.k==="yellow"){ y++; if(!v.nm)unnamed++; else{ bk[v.side][v.nm]=(bk[v.side][v.nm]||0)+1 } } if(v.k==="red"){ reds++; red[v.side]={j:v.j,m:v.m,seg:d.seg} } });
    ["home","away"].forEach(sd=>{ const R=red[sd]; if(!R)return; if(d.sb&&d.sb[sd]&&d.seg>R.seg)d.sb[sd].forEach(q=>{ if(Array.isArray(q)&&q[1]===R.j)subOff++ });
      if(d.seg>R.seg&&d.ch){ const men=new Set(); d.ch.forEach(c=>c.a.forEach(z=>{ if((c.sd===sd&&"pas".indexOf(z[2])>=0)||(c.sd!==sd&&"wvf".indexOf(z[2])>=0))men.add(z[1]) })); if(men.size>10)over10++ } }) });
  ["home","away"].forEach(sd=>Object.values(bk[sd]).forEach(n=>{ if(n>=2)dbl++ })) }
console.log('engine',A.ENGINE_V,'games',g,'a side: fouls',(tal.foul/g/2).toFixed(2),'corners',(tal.corner/g/2).toFixed(2),'offsides',(tal.off/g/2).toFixed(2),'shots',(tal.sh/g/2).toFixed(2),'| yellows',(y/g).toFixed(2),'unnamed',unnamed,'a man booked twice',dbl,'reds',reds,'stretches with 11+ men after a red',over10,'changes taking the sent-off man off',subOff);
