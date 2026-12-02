const {load}=require(require('path').join(__dirname,'..','..','test','harness.js'));
const A=load({file:require('path').join(__dirname,'..','..','dist','soccer-coach.html'),expose:['SEA','NAMES','LEAGUE','newDynasty','makeLiveGame','RNG','gameCtx']});
A.newDynasty(A.NAMES[3],7,'T'); const T=A.LEAGUE.teams.map(t=>t[0]).slice(0,20);
let y=0,yd=0,r=0,yn=0,g=0,fo=0,co=0,of=0,offPlays=0;
for(let i=0;i<3000;i++){ const rr=new A.RNG(77+i), th=T[rr.int(20)]; let ta=T[rr.int(20)]; if(ta===th)continue;
  const e=A.makeLiveGame(new A.RNG(9000+i),A.SEA.elo[th],A.SEA.elo[ta],'balanced','balanced',{home:false,away:false},false,A.gameCtx(th,ta,A.SEA.year,i%38,A.SEA)); let x,k=0; while(!(x=e.next()).done&&k++<5000){ if(x.ask)e.reply(x.ask.opts[x.ask.opts.length-1][0]) }
  g++; const D=x.drives||e.drives||[]; let redJ={};
  D.forEach(d=>{ (d.ev||[]).forEach(v=>{ if(v.k==="yellow"){ y++; if(v.def)yd++; if(v.nm)yn++ } if(v.k==="red"){ r++; if(v.j!=null)redJ[v.side]={j:v.j,m:v.m,side:v.side} } });
    (d.ch||[]).forEach(c=>{ if(c.fo)fo++; if(c.co)co++; if(c.of)of++; const R=redJ[c.sd]; if(R&&c.m>R.m&&c.a.some(z=>z[1]===R.j&&(c.sd===R.side?"pas".indexOf(z[2])>=0:"wv".indexOf(z[2])>=0)))offPlays++ }) }) }
console.log(process.env.ENGINE_NOW,'games',g,'yellows',(y/g).toFixed(2),'def share',(yd/y).toFixed(2),'named',(yn/y).toFixed(2),'reds',(r/g).toFixed(3),'fouls won a side',(fo/g/2).toFixed(2),'corners',(co/g/2).toFixed(2),'offsides',(of/g/2).toFixed(2),'sent-off man in a later chain',offPlays);
