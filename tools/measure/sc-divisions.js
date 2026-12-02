// engine 41 vs 42 on the same pairings: per division goals, H/D/A, shots, on target, cards; the chains' own numbers; time
const path=require('path'); const {load}=require(require('path').join(__dirname,'..','..','test','harness.js'));
const file=process.argv[2]||require('path').join(__dirname,'..','..','dist','soccer-coach.html'), N=+(process.argv[3]||6000);
const A=load({file,expose:['SEA','NAMES','LEAGUE','newDynasty','makeLiveGame','RNG','gameCtx','ENGINE_V']});
A.newDynasty(A.NAMES[3],7,'T');
const T=A.LEAGUE.teams, div={}; T.forEach(t=>{ (div[t[2]]=div[t[2]]||[]).push(t[0]) });
const R={}, CH={poss:0,pass:0,g:0,ga:0,unit:{},games:0,shots:0}; let ms=0, games=0;
for(const dv of Object.keys(div)){ const L=div[dv], r=R[dv]={n:0,g:0,h:0,d:0,a:0,sh:0,sot:0,y:0,red:0,fav:0,favN:0};
  for(let i=0;i<N/Object.keys(div).length;i++){ const rr=new A.RNG(1000+i*7+dv.length*131), th=L[rr.int(L.length)]; let ta=L[rr.int(L.length)]; if(ta===th)continue;
    const eh=A.SEA.elo[th], ea=A.SEA.elo[ta], ctx=A.gameCtx(th,ta,A.SEA.year,i%38,A.SEA);
    const t0=process.hrtime.bigint(); const e=A.makeLiveGame(new A.RNG(5000+i+dv.length*999),eh,ea,'balanced','balanced',{home:false,away:false},false,ctx); let x,k=0; while(!(x=e.next()).done&&k++<5000){ if(x.ask)e.reply(x.ask.opts[x.ask.opts.length-1][0]) } ms+=Number(process.hrtime.bigint()-t0)/1e6; games++;
    const D=e.st?e.st.drives:null; const st=e.st; 
    const dr=x.drives||e.drives||[]; const last=dr.filter(d=>d&&d.st).pop();
    const h=x.h, a=x.a;
    r.n++; r.g+=h+a; if(h>a)r.h++; else if(h===a)r.d++; else r.a++;
    if(Math.abs(eh-ea)>0){ r.favN++; const fh=eh>ea; if((fh&&h>a)||(!fh&&a>h))r.fav++ }
    if(last){ r.sh+=last.st.home[0]+last.st.away[0]; r.sot+=last.st.home[1]+last.st.away[1] }
    dr.forEach(d=>{ (d.ev||[]).forEach(v=>{ if(v.k==='yellow')r.y++; if(v.k==='red')r.red++; if(v.k==='goal'){ if(v.un)CH.unit[v.un]=(CH.unit[v.un]||0)+1; if(v.as)CH.ga++ } });
      if(d.ch){ CH.poss+=d.ch.length; d.ch.forEach(c=>{ CH.pass+=c.a.filter(z=>z[2]==='p').length; if(c.o==='g')CH.g++ }) } });
    if(dr.some(d=>d.ch))CH.games++;
  } }
console.log('engine',A.ENGINE_V,'file',path.basename(file),'games',games,'ms a match',(ms/games).toFixed(3));
for(const dv in R){ const r=R[dv]; console.log(dv.padEnd(4),'goals',(r.g/r.n).toFixed(2),'H/D/A',[r.h,r.d,r.a].map(v=>(100*v/r.n).toFixed(1)).join('/'),'shots',(r.sh/r.n/2).toFixed(1),'on target',(r.sot/r.n/2).toFixed(1),'yellows',(r.y/r.n).toFixed(2),'reds',(r.red/r.n).toFixed(3),'fav',(r.fav/r.favN).toFixed(3)) }
if(CH.games){ const G=CH.games; console.log('chains: possessions',(CH.poss/G).toFixed(1),'passes a possession',(CH.pass/CH.poss).toFixed(2),'goals assisted',(100*CH.ga/CH.g).toFixed(0)+'%','scorers by unit',JSON.stringify(Object.fromEntries(Object.entries(CH.unit).map(([k,v])=>[k,(100*v/CH.g).toFixed(0)+'%'])))) }
