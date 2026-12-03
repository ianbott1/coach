// round 136 (engine 44's keepers): by division on the same pairings, goals a game, H/D/A, clean sheets (a side's games
// with none against), save rate (on target that didn't go in), the favourite's wins; and, the Premier League pooled, the
// keepers by how they lean (the best and worst third of keepers in each part of the job against their own rating):
// goals against per shot on target. ENGINE_NOW=43 or 44.   node tools/measure/sc-keepers.js [file] [games=6000]
const path=require('path'); const {load}=require(path.join(__dirname,'..','..','test','harness.js'));
const file=process.argv[2]||path.join(__dirname,'..','..','dist','soccer-coach.html'), N=+(process.argv[3]||6000);
const A=load({file,expose:['SEA','NAMES','LEAGUE','newDynasty','makeLiveGame','RNG','gameCtx','ENGINE_V','attrOf','ATTRS','scOnAt']});
A.newDynasty(A.NAMES[3],7,'T');
const T=A.LEAGUE.teams, div={}; T.forEach(t=>{ (div[t[2]]=div[t[2]]||[]).push(t[0]) });
const R={}, KP={}; let ms=0, games=0;
for(const dv of Object.keys(div)){ const L=div[dv], r=R[dv]={n:0,g:0,h:0,d:0,a:0,sot:0,cs:0,fav:0,favN:0};
  for(let i=0;i<N/Object.keys(div).length;i++){ const rr=new A.RNG(1000+i*7+dv.length*131), th=L[rr.int(L.length)]; let ta=L[rr.int(L.length)]; if(ta===th)continue;
    const eh=A.SEA.elo[th], ea=A.SEA.elo[ta], ctx=A.gameCtx(th,ta,A.SEA.year,i%38,A.SEA);
    const t0=process.hrtime.bigint(); const e=A.makeLiveGame(new A.RNG(5000+i+dv.length*999),eh,ea,'balanced','balanced',{home:false,away:false},false,ctx); let x,k=0; while(!(x=e.next()).done&&k++<5000){ if(x.ask)e.reply(x.ask.opts[x.ask.opts.length-1][0]) } ms+=Number(process.hrtime.bigint()-t0)/1e6; games++;
    const dr=x.drives||e.drives||[], last=dr.filter(d=>d&&d.st).pop(), h=x.h, a=x.a;
    r.n++; r.g+=h+a; if(h>a)r.h++; else if(h===a)r.d++; else r.a++; r.cs+=(h===0)+(a===0);
    if(eh!==ea){ r.favN++; if((eh>ea&&h>a)||(eh<ea&&a>h))r.fav++ }
    if(last){ r.sot+=last.st.home[1]+last.st.away[1] }
    // the keeper on each side, his leans; the goals he let in from the on target he faced (regulation)
    if(dv===Object.keys(div)[0]&&last)[['home',th,a,last.st.away[1]],['away',ta,h,last.st.home[1]]].forEach(([sd,t,ga,sot])=>{ const on=A.scOnAt(dr,sd,null), j=on&&Array.isArray(on[0])?on[0][0]:0, p=A.SEA.roster[t][j], At=p&&A.attrOf(p); if(!At)return;
      const q=KP[p.n]=KP[p.n]||{p,At,ga:0,sot:0,n:0}; q.ga+=ga; q.sot+=sot; q.n++ });
  } }
console.log('engine',A.ENGINE_V,'games',games,'ms a match',(ms/games).toFixed(3));
for(const dv in R){ const r=R[dv]; console.log(dv.padEnd(4),'goals',(r.g/r.n).toFixed(2),'H/D/A',[r.h,r.d,r.a].map(v=>(100*v/r.n).toFixed(1)).join('/'),'clean sheets',(100*r.cs/r.n/2).toFixed(1)+'%','save rate',(100*(1-r.g/Math.max(1,r.sot))).toFixed(1)+'%','on target',(r.sot/r.n/2).toFixed(2),'fav',(r.favN?r.fav/r.favN:0).toFixed(3)) }
// the keepers by lean: each part of the job, his attributes there against his rating (weighted), best third v worst third
const K=Object.values(KP).filter(q=>q.n>=20), W=A.ATTRS.w.GK, parts=W.kck!=null?{stop:['ref','div','agi','ooo','rsh'],hands:['han','cnc','cmp'],air:['cmd','air','pun','com','str'],reading:['pos','ant']}:{stop:['ref','ooo'],hands:['han','cmp'],air:['cmd'],reading:['pos']};
const rate=L=>{ const ga=L.reduce((t,q)=>t+q.ga,0), so=L.reduce((t,q)=>t+q.sot,0); return so?ga/so:0 };
console.log('PL keepers',K.length,'(20+ games), goals per shot on target',rate(K).toFixed(3),Object.keys(parts).map(nm=>{ const z=q=>parts[nm].reduce((t,k)=>t+(q.At[k]-q.p.r)*(W[k]||0),0), S=K.slice().sort((x,y)=>z(y)-z(x)), n=Math.floor(S.length/3);
  return `${nm}: best ${rate(S.slice(0,n)).toFixed(3)} worst ${rate(S.slice(-n)).toFixed(3)}` }).join('; '));
