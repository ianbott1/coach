# The draw census: every draw in the five game engines

Made 2026-12-18 10:27 by `tools/measure/draw-census.js`, for engine 60.

Ian asked that every action be determined by the acting man's rating. All five engines resolve a game
from two team numbers (`playGame(rng, eloH, eloA, planH, planA, opts)`), so the question is which draws
decide an OUTCOME and whether any of them sees the man. This is the count, not an impression.

**191 draws in all**: 121 decide a yes or no against a rate, 10 walk a weighted list to choose WHICH option (a scheme, a system, a bucket), 35 decide a SIZE (how far, how long, how many), 16 pick a person, 8 are clock, weather or narration, and 1 are UNCLASSIFIED and need a human read.

**The build list is the first two: 156 draws that decide what happens.** Of those, **1 mention a player on their own line** and 155 do not. The unclassified count is reported honestly and is NOT treated as done.

The ones that DO mention a player, so the claim is not blanket:

| sport | line | the line |
|---|---|---|
| soccer | `src/soccer/50_game.js:729` | `if(rng.r()<p){ const bu=X.bookedJ==null?-1:X.on.findIndex(J=>J&&J.indexOf(X.bookedJ)>=0);   // (a booked man taken off sees no second)` |

| sport | draws | outcome | magnitude | walk | picks who | neither | unclassified |
|---|---|---|---|---|---|---|---|
| football | 44 | 24 | 18 | 2 | 0 | 0 | 0 |
| basketball | 33 | 23 | 3 | 3 | 3 | 1 | 0 |
| baseball | 34 | 31 | 3 | 0 | 0 | 0 | 0 |
| hockey | 33 | 16 | 8 | 2 | 3 | 4 | 0 |
| soccer | 47 | 27 | 3 | 3 | 10 | 3 | 1 |

## Draws that decide YES OR NO (the build list)

| sport | line | draws | the line |
|---|---|---|---|
| football | `src/football/50_drives.js:257` | 1 | `const r = rng.r();` |
| football | `src/football/50_drives.js:269` | 1 | `return rng.r()<fgOdds(stall)?{pts:3,kind:"FG",stall:stall,togo:kt}:{pts:0,kind:"MISS",stall:stall,togo:kt} }` |
| football | `src/football/50_drives.js:271` | 1 | `return {pts:0, kind: rng.r()<0.55 ? "INT" : "FUM",` |
| football | `src/football/50_drives.js:277` | 1 | `const u = rng.r();` |
| football | `src/football/50_drives.js:284` | 1 | `const s = rng.r();` |
| football | `src/football/50_drives.js:291` | 2 | `if(stall>=K.range&&rng.r()<K.kick){ const dist=fgDistance(stall); if(rng.r()<fgOdds(stall))return {pts:3,kind:"FG",stall:stall,togo:togo,att:dist}; re` |
| football | `src/football/50_drives.js:296` | 1 | `kind=rng.r()<0.8?"PUNT":"DOWNS" }` |
| football | `src/football/50_drives.js:343` | 1 | `if(rng.r()>=goOdds(tg,offE,defE))return {pts:0,kind:"DOWNS",stall:res.stall,togo:tg,converted:false,` |
| football | `src/football/50_drives.js:347` | 1 | `if(r.kind==="FG"&&d<=-4)return rng.r()<0.42?{pts:7,kind:"TD",stall:100,converted:true,cv:cv,note:`went for it on fourth and ${tg}, then scored`}` |
| football | `src/football/50_drives.js:352` | 1 | `if(rng.r()<0.40)return {pts:7,kind:"TD",stall:100,note:"passed up the field goal and scored"};` |
| football | `src/football/50_drives.js:455` | 1 | `const good=rng.r()<fbTwoOdds(offE,defE);` |
| football | `src/football/50_drives.js:460` | 1 | `if(pro&&r.pts===0&&start<=FB_OT_SAF_AT&&rng.r()<FB_OT_SAF_P)` |
| football | `src/football/50_drives.js:463` | 1 | `const good=rng.r()<fbTwoOdds(offE,defE);` |
| football | `src/football/50_drives.js:528` | 1 | `res = rng.r()< (0.62 + (start-55)*0.006) ? {pts:3,kind:"FG"} : {pts:0,kind:"MISS"};` |
| football | `src/football/50_drives.js:532` | 1 | `const conv = rng.r() < 0.52;` |
| football | `src/football/50_drives.js:749` | 1 | `const tellDrive=sd=>{ const D=st.D[sd]; if(!D)return; const t=FB_TELL[D.sch], pz=l=>{ let k=0,p=Math.exp(-l),c=p,u=rng.r(); while(u>c&&k<12){k++;p*=l/` |
| football | `src/football/50_drives.js:863` | 1 | `if(rng.r()<goOdds(tg,offE,defE)){` |
| football | `src/football/50_drives.js:876` | 1 | `res = rng.r()<fgOdds(P.res.stall)` |
| football | `src/football/50_drives.js:902` | 1 | `if(choice==="onside"){ const ok=rng.r()<ONSIDE_P;` |
| football | `src/football/50_drives.js:919` | 1 | `res = rng.r()<0.47 ? {pts:8,kind:"TD",stall:100,note:"scored, and the two-point try was good"}` |
| football | `src/football/50_drives.js:922` | 1 | `res = rng.r()<0.97 ? {pts:7,kind:"TD",stall:100}` |
| football | `src/football/50_drives.js:976` | 1 | `if(rng.r()<(behind?FB_READ.swBehind:FB_READ.sw)){ const ks=SCHEME_KEYS.filter(k=>k!==D.sch); D.sch=ks[rng.int(ks.length)] } }) }` |
| football | `src/football/50_drives.js:1052` | 1 | `const ok=rng.r()<0.47; r2.pts=ok?8:6; r2.note=(r2.note?r2.note+"; ":"")+(ok?"went for two and got it":"went for two and was stopped") }` |
| basketball | `src/basketball/50_game.js:119` | 1 | `if(pressed){ if(rng.r()<BB.pressTO){st.to++; return 0} edge+=BB.pressEasy }   // against the press` |
| basketball | `src/basketball/50_game.js:120` | 1 | `if(rng.r() < BB.toBase - edge*BB.toGap*0.1 + m.to){ st.to++; return 0 }` |
| basketball | `src/basketball/50_game.js:122` | 1 | `const three = rng.r() < (bbV26()?Math.max(BB26_SHR[0],Math.min(BB26_SHR[1],A.three+m.share)):Math.max(0.05,Math.min(0.85,A.three+m.share)));` |
| basketball | `src/basketball/50_game.js:126` | 1 | `if(rng.r() < (three?BB.foul3:BB.foul2*m.f2)){          // fouled in the act` |
| basketball | `src/basketball/50_game.js:132` | 1 | `if(rng.r() < pMake){` |
| basketball | `src/basketball/50_game.js:135` | 1 | `if(!three&&rng.r()<BB.and1){st.fta++; if(ftMake(rng,m)){pts++;st.ftm++}}` |
| basketball | `src/basketball/50_game.js:138` | 1 | `if(rng.r() >= BB.oreb+(m.or\|\|0)) return 0;        // defense rebounds (engine 11: the two sides' Rebounding)` |
| basketball | `src/basketball/50_game.js:165` | 1 | `if(typeof ENGINE_V==="undefined"\|\|ENGINE_V<60\|\|!m\|\|!m.ftr)return rng.r()<BB.ft;` |
| basketball | `src/basketball/50_game.js:167` | 1 | `if(sh===null)return rng.r()<BB.ft;` |
| basketball | `src/basketball/50_game.js:168` | 1 | `return (typeof actorRoll==="function")?actorRoll(rng,{r:sh},{r:bbFtMid()},BB.ft,BB_FT_W):rng.r()<BB.ft }` |
| basketball | `src/basketball/50_game.js:329` | 1 | `let cx=rng.r(), crew=1; for(const [w,f] of BB.crews){ if(cx<w){crew=f;break} cx-=w }` |
| basketball | `src/basketball/50_game.js:355` | 1 | `const readIt=(side,p)=>{ if(rng.r()<p){st.S[side].def=STYLE[st.S[other(side)].off].answer; st.S[side].prepd=false} };` |
| basketball | `src/basketball/50_game.js:372` | 1 | `O.closeTo=rng.r()<(BB.closePref\|\|0.6)?cp:O.off;` |
| basketball | `src/basketball/50_game.js:380` | 1 | `O.closeTo=rng.r()<(BB.closePref\|\|0.6)?cp:O.off;` |
| basketball | `src/basketball/50_game.js:486` | 1 | `if(s<SEGS){ if(onH&&rng.r()<pStarH){ const u=rng.int(100); if(!H.out){ H.f++; ev.push({side:"home",k:"foul",f:H.f,u:u}); if(H.f>=BB.foulOut){H.out=tru` |
| basketball | `src/basketball/50_game.js:487` | 1 | `if(onA&&rng.r()<pStarA){ const u=rng.int(100); if(!A.out){ A.f++; ev.push({side:"away",k:"foul",f:A.f,u:u}); if(A.f>=BB.foulOut){A.out=true; A.outEv={` |
| basketball | `src/basketball/50_game.js:518` | 1 | `if(m3>=2\|\|(m3&&rng.r()<0.5))ev.push({side:sd,k:"three",n:m3,u:rng.int(100)});` |
| basketball | `src/basketball/50_game.js:519` | 1 | `if(m2>=4&&rng.r()<0.6)ev.push({side:sd,k:"inside",n:m2,u:rng.int(100)});` |
| basketball | `src/basketball/50_game.js:557` | 1 | `const made=rng.r()<(three?BB.three+e*2/3:BB.two+e)*(noTO?BB_GD.noTO:1);` |
| basketball | `src/basketball/50_game.js:652` | 1 | `if(humans[sd]){ const d=readCall(2,O.tell,O.lastCue,st.S[sd].def); d.pearl1=(st.p1\|\|{})[sd]; d.best1=(st.b1\|\|{})[sd]; queueCall(sd,d) } else if(rng.r(` |
| basketball | `src/basketball/50_game.js:659` | 1 | `if(trailer&&rng.r()<0.5){` |
| basketball | `src/basketball/50_game.js:665` | 1 | `if(s>=SEGS+6){ if(rng.r()<0.5)st.h++; else st.a++; st.done=true; return {done:true,h:st.h,a:st.a,drives:st.drives} }` |
| basketball | `src/basketball/50_game.js:708` | 1 | ``rng.r()<BB.ft`, a constant, in three places (:128 fouled in the act, :135 the and-one, :158 foulTrip). On the` |
| baseball | `src/baseball/50_game.js:132` | 2 | `for(let i=0;i<6;i++){ rep[r()<0.55?fav:APPROACH_KEYS[Math.floor(r()*3)]]++ } return rep }` |
| baseball | `src/baseball/50_game.js:191` | 1 | `const strike=()=>{ const x=r(); if(s===2)return x<0.55?"F":x<0.8?"C":"W"; return x<0.36?"C":x<0.62?"W":"F" };   // called, swinging, foul (a foul can'` |
| baseball | `src/baseball/50_game.js:193` | 2 | `const pre=(stopP,maxB,maxS)=>{ for(let k=0;k<12;k++){ if(r()<stopP&&k>0)break; const ball=r()<(b<maxB?0.4:0); if(ball)add("B"); else { const c=strike(` |
| baseball | `src/baseball/50_game.js:194` | 4 | `if(o==="k"){ for(let k=0;k<14&&s<2;k++){ if(b<3&&r()<0.36)add("B"); else { const c=strike(); add(c) } } for(let k=0;k<3&&r()<0.22;k++){ if(b<3&&r()<0.` |
| baseball | `src/baseball/50_game.js:195` | 2 | `else if(o==="bb"){ for(let k=0;k<14&&b<3;k++){ if(r()<0.62\|\|s>=2&&r()<0.8)add("B"); else { const c=strike(); if(s>=2&&c!=="F")add("F"); else add(c) } ` |
| baseball | `src/baseball/50_game.js:285` | 2 | `for(let j=0;j<8&&(!n\|\|seen.has(n));j++){ const f=PNAMES_F[Math.floor(r()*PNAMES_F.length)], l=PNAMES_L[Math.floor(r()*PNAMES_L.length)]; n=f+" "+(type` |
| baseball | `src/baseball/50_game.js:286` | 3 | `seen.add(n); out.push({n:n, r:Math.round(BS6_RP+off+(r()+r()+r()-1.5)*4), th:th, role:role}) });` |
| baseball | `src/baseball/50_game.js:377` | 1 | `const pickApp=side=>{ if(fav[side]&&rng.r()<0.6)return fav[side]; return APPROACH_KEYS[rng.int(3)] };` |
| baseball | `src/baseball/50_game.js:392` | 1 | `const readIt=(side,p)=>{ if(rng.r()<p){ st.S[side].ans=APPROACH[st.S[other(side)].app].counter; st.S[side].prepd=false } };` |
| baseball | `src/baseball/50_game.js:442` | 1 | `let u=rng.r(), o="out"; for(const k of ["k","bb","hbp","s1","s2","s3","hr"]){ if(u<p[k]){ o=k; break } u-=p[k] }` |
| baseball | `src/baseball/50_game.js:446` | 1 | `if(o==="k")T.k++; else if(o!=="bb"&&o!=="hbp"){ T.bip++; if(rng.r()<tl[0])T.pull++ }` |
| baseball | `src/baseball/50_game.js:594` | 1 | `if(o==="k"){ H.outs++; L.k++; if(b[0]+b[1]+b[2]>=2&&rng.r()<0.6){ const u=rng.int(100); if(!H.kkSaid){ H.kkSaid=true; H.ev.push({k:"kk",side:fs,u:u,in` |
| baseball | `src/baseball/50_game.js:596` | 2 | `else if(o==="s1"){ L.h++; H.hits++; let n=b[2]; b[2]=0; if(b[1]){ if(rng.r()<adv44(BS.adv2,bat,H.bn[1]))n++; else b[2]=1 } b[1]=0; if(b[0]){ if(!b[2]&` |
| baseball | `src/baseball/50_game.js:598` | 1 | `else if(o==="s2"){ L.h++; H.hits++; let n=b[2]+b[1]; b[2]=0; b[1]=0; if(b[0]){ if(rng.r()<adv44(BS.adv2*0.7,bat,H.bn[0]))n++; else b[2]=1 } b[0]=0; b[` |
| baseball | `src/baseball/50_game.js:603` | 2 | `if(b[0]&&H.outs<2&&rng.r()<dp44(fs)){ H.outs+=2; b[0]=0; if(H.outs<3&&b[2]&&rng.r()<0.4){ score(1); b[2]=0 } H.ev.push({k:"dp",side:fs,u:rng.int(100),` |
| baseball | `src/baseball/50_game.js:604` | 1 | `else if(b[2]&&H.outs<2&&rng.r()<BS.sf){ H.outs++; b[2]=0; score(1); H.ev.push({k:"rbi",side:bat,n:1,hit:0,u:rng.int(100),inn:inn(),slot:slot,nm:nm}) }` |
| baseball | `src/baseball/50_game.js:605` | 1 | `else{ H.outs++; if(H.outs<3&&b[1]&&!b[2]&&rng.r()<0.3){ b[2]=1; b[1]=0 } } }` |
| baseball | `src/baseball/50_game.js:626` | 1 | `const steal=(side)=>{ const ok=rng.r()<bsStealP(onFirst[side],catcherOf(other(side)),atOf(side,onFirst[side]),atOf(other(side),catcherOf(other(side)))` |
| baseball | `src/baseball/50_game.js:706` | 2 | `if((!humans[bat]\|\|!st.asked["steal"+inn()+bat])&&H.b[0]&&!H.b[1]&&H.outs<2&&(bsV6()?rng.r()<bsTryRate(onFirst[bat],atOf(bat,onFirst[bat]))*bsTacG(bat)` |
| hockey | `src/hockey/50_game.js:211` | 1 | `function goalsFrom(rng,n,p){ let g=0; for(let i=0;i<n;i++)if(rng.r()<p)g++; return g }` |
| hockey | `src/hockey/50_game.js:369` | 1 | `const readIt=(side,p)=>{ if(rng.r()<p){st.S[side].ans=SYSTEM[st.S[other(side)].sys].counter; st.S[side].prepd=false} };` |
| hockey | `src/hockey/50_game.js:393` | 1 | `if(st.out[o]){ if(rng.r()<HK_GD.ag*dt*(1-(-ed)*HK.finishEdge)){ g=1; ev.push({m:t+dt/2,side:sd,k:"goal",en:true,u:rng.int(100)}); out.en={side:sd,kind` |
| hockey | `src/hockey/50_game.js:394` | 1 | `else if(st.out[sd]){ if(rng.r()<HK_GD.s6*dt*(1+ed*HK.shotEdge)*(t<st.toAt[sd]+1?1+HK_GD.toPull:1)){ out.sh[sd]++;` |
| hockey | `src/hockey/50_game.js:397` | 1 | `if(rng.r()<lam*dt){ out.sh[sd]++; g=shoot(sd,1,HK.sh*(1+ed*HK.finishEdge)*(k[sd]+finG(sd))+st.S[o].form,false,k[sd],t+dt/2) } }` |
| hockey | `src/hockey/50_game.js:436` | 1 | `if(!(rng.r()<Math.max(0.01,p))){ sv.push(Object.assign({m:at,side:other(side),k:"sv",pp:!!pp,u:(s*31+i*13+sv.length*7+(side==="home"?3:5))%100},tag\|\|{` |
| hockey | `src/hockey/50_game.js:439` | 1 | `const bad=G.form>HK.offBy/2, zg=glOf(other(side),G.backupIn), soft=rng.r()<(bad?HK.softBad:HK.softOk)*(zg?Math.exp(-HK44.cm*zg.cm):1);` |
| hockey | `src/hockey/50_game.js:474` | 2 | `const trG=rng.r()<HK.pullFor*dt*(1+edge*HK.finishEdge), enG=rng.r()<HK.pullAgainst*dt*(1-edge*HK.finishEdge);` |
| hockey | `src/hockey/50_game.js:475` | 1 | `if(trG&&(!enG\|\|rng.r()<0.5)){ if(tr==="home")st.h++; else st.a++; en={side:tr,kind:"extra"};` |
| hockey | `src/hockey/50_game.js:520` | 1 | `if(gH\|\|gA){ const w=(gH&&(!gA\|\|rng.r()<gH/(gH+gA)))?"home":"away"; if(w==="home")st.h++; else st.a++;` |
| hockey | `src/hockey/50_game.js:522` | 1 | `if(st.h===st.a){ const w=rng.r()<pH?"home":"away"; if(w==="home")st.h++; else st.a++; ev.push({m:60+st.ot*20,side:w,k:"goal",u:rng.int(100)}) }` |
| hockey | `src/hockey/50_game.js:528` | 2 | `if(rng.r()<og){ const w=rng.r()<ph?"home":"away"; if(w==="home")st.h++; else st.a++; ev.push({m:60+rng.int(5),side:w,k:"goal",u:rng.int(100)}) }` |
| hockey | `src/hockey/50_game.js:529` | 1 | `else { st.so=true; const zh=glOf("home",st.S.home.backupIn), za=glOf("away",st.S.away.backupIn); if(rng.r()<0.5+(pH-0.5)*HK.soEdge+(zh&&za?HK44.so*(zh` |
| hockey | `src/hockey/50_game.js:614` | 1 | `if(rng.r()<(L>0?(HK.thirdSwitchBehind\|\|0.5):(HK.thirdSwitch\|\|0.25))){ const ks=SYSTEM_KEYS.filter(k=>k!==O.sys); O.sys=ks[rng.int(ks.length)] } } }` |
| soccer | `src/soccer/50_game.js:239` | 1 | `function poisson(rng,lam){ const L=Math.exp(-lam); let k=0,p=1; do{k++;p*=rng.r()}while(p>L&&k<12); return k-1 }` |
| soccer | `src/soccer/50_game.js:495` | 1 | `const n=Math.floor(SC42.poss)+(rng.r()<SC42.poss%1?1:0), t0=s*5, out={home:0,away:0}, pos={home:0,away:0}, ch=[];` |
| soccer | `src/soccer/50_game.js:498` | 1 | `const m=Math.min(t0+5,t0+1+Math.floor((i+rng.r())*5/n)), E=n*(sd==="home"?shH:1-shH), c=lam[sd]/fin[sd];` |
| soccer | `src/soccer/50_game.js:502` | 1 | `let v=rng.r()*SC42_ST_T, st0="won"; for(const x of SC42.start){ v-=x[1]; if(v<0){ st0=x[0]; break } }` |
| soccer | `src/soccer/50_game.js:514` | 1 | `const x=rng.r(); let o;` |
| soccer | `src/soccer/50_game.js:518` | 1 | `let as=null; if(o!=="g"\|\|rng.r()<SC42.assisted){ for(let t=0;t<4&&!as;t++){ const am=sc42Man(rng,X,Q,SC_UNIT[sc42Unit(rng,SC42.ast)]); if(am&&sh&&am.j` |
| soccer | `src/soccer/50_game.js:524` | 2 | `const ty=sh&&sh.u===1\|\|wide&&rng.r()<0.4?"head":sh&&sh.u>=2&&sh.u<=4&&rng.r()<0.35?"dist":"box", F=SC43F;` |
| soccer | `src/soccer/50_game.js:529` | 2 | `o=rng.r()<pg?"g":rng.r()<(pT-pG)/Math.max(1e-9,pS-pG)?"v":"x";` |
| soccer | `src/soccer/50_game.js:530` | 1 | `if(o==="g"&&as&&!(rng.r()<SC42.assisted)){ a.splice(a.findIndex(z=>z[2]==="a"),1); as=null } }   // a goal's last ball three times in four, as before` |
| soccer | `src/soccer/50_game.js:533` | 1 | `} else { o=rng.r()<0.62?"t":"out";   // lost: a tackle or an interception, or the ball out` |
| soccer | `src/soccer/50_game.js:547` | 1 | `won.forEach(c=>{ if(rng.r()<ph){ c.hi=1; T[sd].to++ } }) });` |
| soccer | `src/soccer/50_game.js:550` | 2 | `mine.forEach(c=>{ if(rng.r()<pc){ c.cr=1; T[sd].cr++ } if(rng.r()<pl){ c.lb=1; T[sd].lb++ } }) });` |
| soccer | `src/soccer/50_game.js:556` | 1 | `outs.forEach(c=>{ if(rng.r()<pk)c.co=1 }) });` |
| soccer | `src/soccer/50_game.js:563` | 1 | `if(y&&y.j!==f.j&&!(notJ&&notJ.has(y.j))&&rng.r()<1/(1+Math.exp(-SC43C.agg*2*(ay-af))))f=y }` |
| soccer | `src/soccer/50_game.js:583` | 2 | `const side0=()=>({weak:rng.r()<0.5?"left":"right", fl:[0,0], aim:null, F:[0,1,2].map(()=>SC.fit[0]+rng.r()*(SC.fit[1]-SC.fit[0])), E:[1,1,1], app:null` |
| soccer | `src/soccer/50_game.js:688` | 1 | `const readIt=(side,p)=>{ if(rng.r()<p){st.S[side].ctr=APPROACH[st.S[other(side)].app].counter; st.S[side].prepd=false; st.S[side].ctrMine=false} };` |
| soccer | `src/soccer/50_game.js:692` | 1 | `const aimIt=(side)=>{ if(rng.r()<0.4)st.S[side].aim=st.S[other(side)].weak };` |
| soccer | `src/soccer/50_game.js:729` | 1 | `if(rng.r()<p){ const bu=X.bookedJ==null?-1:X.on.findIndex(J=>J&&J.indexOf(X.bookedJ)>=0);   // (a booked man taken off sees no second)` |
| soccer | `src/soccer/50_game.js:730` | 2 | `const red=!!(X.booked&&!X.red&&bu>=0&&rng.r()<0.42); K[sd]={red:red,bu:bu,at:rng.r()*(red?0.6:1)} } }); st.c43=K }` |
| soccer | `src/soccer/50_game.js:776` | 1 | `const lf=legsF(sd); [0,1,2].forEach(u=>{ X.E[u]=Math.max(0,X.E[u]-SC.drain*ap.legs[u]*X.F[u]*hard*lf*(0.85+rng.r()*0.3)) }) });` |
| soccer | `src/soccer/50_game.js:781` | 1 | `if(rng.r()<p){` |
| soccer | `src/soccer/50_game.js:823` | 1 | `if(st.h===st.a){ st.so=true; const p=0.5+Math.tanh(e)*SC.penEdge; st.pens=rng.r()<p?"home":"away" }` |

## Draws that decide a SIZE (the build list too)

| sport | line | draws | the line |
|---|---|---|---|
| football | `src/football/50_drives.js:260` | 1 | `if(ENGINE_V<2)return {pts:3, kind:"FG", stall:Math.min(92,startYd+Math.round(rng.range(12,40)))};` |
| football | `src/football/50_drives.js:266` | 1 | `const dist=Math.round(Math.max(19,Math.min(ENGINE_V>=54?68:60,rng.gauss(38,9)))), stall=117-dist;` |
| football | `src/football/50_drives.js:272` | 1 | `stall:Math.min(96,startYd+Math.round(rng.range(0,42)))};` |
| football | `src/football/50_drives.js:275` | 1 | `const gain = Math.round(rng.gauss(22,17)+(sm?sm.gain:0));` |
| football | `src/football/50_drives.js:279` | 1 | `u<0.86?7 : u<0.93?9 : Math.round(rng.range(11,17));` |
| football | `src/football/50_drives.js:370` | 1 | `if (prevKind === "INT") return cl(100-at+rng.gauss(6,9), 2, 95);      // and a return` |
| football | `src/football/50_drives.js:371` | 1 | `if (prevKind === "FUM") return cl(100-at+rng.gauss(2,4), 2, 95);` |
| football | `src/football/50_drives.js:377` | 2 | `if (prevKind === "PUNT"){ const land=100-at-rng.gauss(PUNT_GROSS+FB_PS,7); return land<=0?20:cl(land+Math.max(0,rng.gauss(6,5)),2,70) }` |
| football | `src/football/50_drives.js:379` | 1 | `if (prevKind === "ONSIDE") return cl(rng.gauss(52,4), 40, 65);          // you recovered your own onside kick` |
| football | `src/football/50_drives.js:380` | 1 | `if (prevKind === "ONSIDEX") return cl(rng.gauss(58,5), 45, 75);         // they recovered it: a short field` |
| football | `src/football/50_drives.js:381` | 1 | `if (prevKind === "TD" \|\| prevKind === "FG") return Math.round(rng.gauss(26, 6));` |
| football | `src/football/50_drives.js:382` | 1 | `if (prevKind === "PUNT") return Math.round(Math.max(4, Math.min(60, rng.gauss(24, 10))));` |
| football | `src/football/50_drives.js:383` | 1 | `if (prevKind === "INT" \|\| prevKind === "FUM") return Math.round(Math.max(4, Math.min(75, rng.gauss(42, 16))));` |
| football | `src/football/50_drives.js:384` | 1 | `if (prevKind === "DOWNS") return Math.round(Math.max(10, Math.min(80, rng.gauss(48, 12))));` |
| football | `src/football/50_drives.js:385` | 1 | `if (prevKind === "MISS") return Math.round(Math.max(15, Math.min(60, rng.gauss(32, 8))));` |
| football | `src/football/50_drives.js:386` | 1 | `return Math.round(rng.gauss(26, 6));` |
| football | `src/football/50_drives.js:1110` | 1 | `return Math.max(18, Math.round(b+(rng?rng.range(-34,34):0))) }` |
| basketball | `src/basketball/50_game.js:515` | 1 | `T.tpa+=tpa; T.fga+=fga; T.paint+=paint; T.pnr+=Math.max(0,Math.round(rng.gauss(X.off==="pnr"?BB.pnrTell[1]:BB.pnrTell[0],1.3))); T.n++;` |
| basketball | `src/basketball/50_game.js:527` | 2 | `const tf=ENGINE_V>=27?Math.max(0,Math.round(oFta/2+rng.gauss(BB.teamFouls/SEGS*0.45*crew,0.8))):Math.max(0,Math.round(rng.gauss(BB.teamFouls/SEGS*crew` |
| baseball | `src/baseball/50_game.js:371` | 1 | `const side0=sd=>({app:null, ans:null, prepd:false, sp:{n:(SPc[sd]&&SPc[sd].n)\|\|null, q:(SPc[sd]&&SPc[sd].q)\|\|0, form:rng.gauss(0,bsV26()?BS26R.form:BS` |
| baseball | `src/baseball/50_game.js:444` | 1 | `const T=st.S[bat].tell, tl=BS_TELL[st.S[bat].app]; T.pa++; T.pit+=Math.max(1,Math.round(rng.gauss(tl[1],BS_TELL_SD.pit)));` |
| baseball | `src/baseball/50_game.js:445` | 1 | `T.wh=(T.wh\|\|0)+Math.max(0,Math.round(rng.gauss(tl[2],BS_TELL_SD.wh)));` |
| hockey | `src/hockey/50_game.js:210` | 1 | `function shotsIn(rng,lam){ return Math.max(0,Math.round(rng.gauss(lam,Math.sqrt(Math.max(lam,0.01))*HK.shotSd))) }` |
| hockey | `src/hockey/50_game.js:305` | 3 | `const night=(sd,bk)=>{ const z=glOf(sd,bk); return rng.r()<HK.offNight*(z?Math.exp(-HK44.cn*z.cn):1)?HK.offBy+rng.gauss(0,HK.formSd):rng.gauss(0,HK.fo` |
| hockey | `src/hockey/50_game.js:460` | 2 | `T.to+=Math.max(0,Math.round(rng.gauss(t[0],Math.sqrt(t[0])))); T.fe+=Math.max(0,Math.round(rng.gauss(t[1],Math.sqrt(t[1]))));` |
| hockey | `src/hockey/50_game.js:461` | 1 | `T.cy+=Math.max(0,Math.round(rng.gauss(t[2],Math.sqrt(t[2])))); T.n++;` |
| hockey | `src/hockey/50_game.js:501` | 1 | `const mom=Math.max(0.12,Math.min(0.88,(xH+0.5)/(xH+xA+1)+rng.gauss(0,0.05)));` |
| soccer | `src/soccer/50_game.js:759` | 1 | `T.pos+=t[3]+rng.gauss(0,6); T.n++;` |
| soccer | `src/soccer/50_game.js:788` | 1 | `const mom=ch42?Math.max(0.12,Math.min(0.88,ch42.share)):Math.max(0.12,Math.min(0.88,lamH/(lamH+lamA)+rng.gauss(0,0.07)));   // engine 42: the share of` |
| soccer | `src/soccer/50_game.js:896` | 1 | `if(scV18()&&humans[sd]){ const rd=X=>Math.round(Math.max(5,Math.min(95,65-25*scLegsZ(X)+rng.gauss(0,SC18.noise))));   // the staff's read of each back` |

## Draws that WALK a weighted list to choose which option

| sport | line | draws | the line |
|---|---|---|---|
| football | `src/football/50_drives.js:646` | 1 | `for(let g=0;g<FB_READ.scouted;g++){ let x=r.r()*tot, i=0; while(x>w[i]){x-=w[i];i++} n[SCHEME_KEYS[i]]++ }` |
| football | `src/football/50_drives.js:743` | 1 | `if(fav){ const w=SCHEME_KEYS.map(k=>k===fav?fbFavW():1); let x=rng.r()*w.reduce((a,b)=>a+b), i=0; while(x>w[i]){x-=w[i];i++} sch=SCHEME_KEYS[i] }` |
| basketball | `src/basketball/50_game.js:304` | 1 | `for(let g=0;g<BB.scouted;g++){ let x=r.r()*tot, i=0; while(x>w[i]){x-=w[i];i++} n[STYLE_KEYS[i]]++ }` |
| basketball | `src/basketball/50_game.js:352` | 1 | `const w=STYLE_KEYS.map(k=>k===fav[side]?BB.favW:1); let x=rng.r()*w.reduce((a,b)=>a+b), i=0; while(x>w[i]){x-=w[i];i++} return STYLE_KEYS[i] };` |
| basketball | `src/basketball/50_game.js:736` | 1 | `let v=rng.r()*T; for(const r of arr){ v-=Math.max(1,r-30); if(v<0)return r } return arr[0] }` |
| hockey | `src/hockey/50_game.js:289` | 1 | `for(let g=0;g<HK.scouted;g++){ let x=r.r()*tot, i=0; while(x>w[i]){x-=w[i];i++} n[SYSTEM_KEYS[i]]++ }` |
| hockey | `src/hockey/50_game.js:358` | 1 | `let x=rng.r()*w.reduce((a,b)=>a+b), i=0; while(x>w[i]){x-=w[i];i++} return SYSTEM_KEYS[i];` |
| soccer | `src/soccer/50_game.js:343` | 1 | `for(let g=0;g<SC.scouted;g++){ let x=r.r()*tot, i=0; while(x>w[i]){x-=w[i];i++} n[APPROACH_KEYS[i]]++ }` |
| soccer | `src/soccer/50_game.js:476` | 1 | `function sc42Unit(rng,W){ let T=0; for(const k in W)T+=W[k]; let v=rng.r()*T; for(const k in W){ v-=W[k]; if(v<0)return k } return Object.keys(W)[0] }` |
| soccer | `src/soccer/50_game.js:622` | 1 | `let x=rng.r()*w.reduce((a,b)=>a+b), i=0; while(x>w[i]){x-=w[i];i++} return APPROACH_KEYS[i];` |

## Draws that pick a PERSON (already weighted in places)

| sport | line | draws | the line |
|---|---|---|---|
| basketball | `src/basketball/50_game.js:520` | 3 | `if(rng.r()<0.3){ const k=rng.r()<BB.cueTrue?X.off:rng.pick(STYLE_KEYS), u=rng.int(100);` |
| hockey | `src/hockey/50_game.js:462` | 3 | `if(rng.r()<0.3){ const k=rng.r()<HK.cueTrue?X.sys:rng.pick(SYSTEM_KEYS), u=rng.int(100);` |
| soccer | `src/soccer/50_game.js:483` | 1 | `const M=J.map(j=>Q.u[uu].m.find(x=>x.j===j)).filter(Boolean); if(!M.length)return null; const T=M.reduce((t,m)=>t+(m.f\|\|1),0); let v=rng.r()*T;` |
| soccer | `src/soccer/50_game.js:497` | 1 | `const sd=rng.r()<shH?"home":"away", od=sd==="home"?"away":"home", X=st.S[sd], O=st.S[od], Q=XI[sd], QO=XI[od];` |
| soccer | `src/soccer/50_game.js:555` | 1 | `lost.forEach(c=>{ const x=rng.r(); if(x<pf){ c.fo=1; sc43Foul(rng,st.S[od],XI[od],c) } else if(x<pf+po)c.of=1 });` |
| soccer | `src/soccer/50_game.js:619` | 1 | `return rng.pick(["wing","direct"]) }` |
| soccer | `src/soccer/50_game.js:738` | 1 | `C.filter(c=>c.o==="v"\|\|c.o==="x").forEach(c=>{ if(!(rng.r()<(c.o==="v"?0.9*0.55/SC42.sotK:0.9*0.45/(SC42.shotK-SC42.sotK))))return; const shm=c.a.find` |
| soccer | `src/soccer/50_game.js:770` | 3 | `if(rng.r()<0.32){ const k=rng.r()<SC.cueTrue?X.app:rng.pick(APPROACH_KEYS), u=rng.int(100);` |
| soccer | `src/soccer/50_game.js:881` | 2 | `if(rng.r()<(lead(sd)<0?0.5:0.25)){ X.app=rng.pick(APPROACH_KEYS.filter(k=>k!==X.app));` |

## UNCLASSIFIED: these need a human read, and are not counted as done

| sport | line | draws | the line |
|---|---|---|---|
| soccer | `src/soccer/50_game.js:505` | 1 | `const nP=1+Math.floor(-Math.log(1-rng.r()*0.999)*1.6);   // passes: one, often three or four` |

## Neither: clock, weather, narration, ordering

| sport | line | draws | the line |
|---|---|---|---|
| basketball | `src/basketball/50_game.js:321` | 1 | `let poss=Math.max(50,Math.round(rng.gauss(BB.pace*tempo,BB.paceSd)));` |
| hockey | `src/hockey/50_game.js:428` | 1 | `const t0=s*5, minute=()=>t0+rng.r()*span;` |
| hockey | `src/hockey/50_game.js:450` | 1 | `if(rng.r()<HK.pens/SEGS*span/5){ ppH=shotsIn(rng,HK.ppShots); ev.push({m:penAt("away",minute()),side:"away",k:"pen",u:rng.int(100)});` |
| hockey | `src/hockey/50_game.js:452` | 1 | `if(rng.r()<HK.pens/SEGS*span/5){ ppA=shotsIn(rng,HK.ppShots); ev.push({m:penAt("home",minute()),side:"home",k:"pen",u:rng.int(100)});` |
| hockey | `src/hockey/50_game.js:457` | 1 | `[["home",sA+ppA],["away",sH+ppH]].forEach(([sd,n])=>{ if(n>=3&&rng.r()<0.35)ev.push({m:minute(),side:sd,k:"save",u:rng.int(100)}) });` |
| soccer | `src/soccer/50_game.js:748` | 1 | `if(poisson(rng,lam*0.9)>0){ const e={m:minute(),side:sd,k:rng.r()<0.55?"save":"miss",u:rng.int(100)}; ev.push(e);` |
| soccer | `src/soccer/50_game.js:782` | 1 | `if(X.booked&&!X.red&&rng.r()<0.42){ X.red=true; X.booked=0; ev.push({m:minute(),side:sd,k:"red"}) }` |
| soccer | `src/soccer/50_game.js:783` | 1 | `else{ const def=rng.r()<0.45; if(def)X.booked=1; ev.push({m:minute(),side:sd,k:"yellow",def:def,u:rng.int(100)}) }` |

## A correction to this census's own method

This census counted **draw lines** and reported that 131 of 132 outcome draws "do not mention a player on their own
line". That number is true and it is misleading, and soccer is what exposed it.

A sport can be thoroughly per-man with no player named on the draw line at all, because the ratings are folded into
the probability BEFORE the draw. Soccer's `rng.r()<pg` names nobody, yet `pg` carries the shooter's composure and
finishing against the keeper's reflexes. Baseball's `let u=rng.r()` at `50_game.js:442` names nobody, yet the vector
it walks has already been multiplied by the batter's contact and eye and the pitcher's stuff and control.

**So read the line count as "where to look", never as "what is broken".** Each sport has to be measured.

| sport | per-man before this work? | how that is known |
|---|---|---|
| soccer | **yes, thoroughly** | measured: bands 0.103 to 3.633 over 679 goals |
| baseball | **yes, thoroughly** | measured: hits 1332 to 2628 and strikeouts 1886 DOWN to 1411 across the dose |
| basketball | no, now wired | measured both before and after |
| hockey | no for finishing, now wired | measured both before and after |
| football | **more than I said**: see `SCOPE-FOOTBALL-PER-MAN.md` | measured, after two bad instruments |

**Baseball is SETTLED, and it is thoroughly per-man.** `tools/measure/bs-dose.js` doses what `playGame` actually
reads. The first attempt doped `SEA.roster` and moved nothing, because baseball takes its men from the game CONTEXT:
`ctx.at` carries every man's contact, power, eye, speed, fielding and arm keyed by name, `ctx.lineup` the batting
order, `ctx.rate` the ratings. Same seeds in every cell, 200 games each, the home side's contact, power and eye doped:

| dose | hits | HR | walks | Ks | runs |
|---|---|---|---|---|---|
| -20 | 1332 | 116 | 380 | **1886** | 463 |
| -10 | 1515 | 165 | 479 | 1768 | 613 |
| 0 | 1826 | 253 | 642 | 1571 | 888 |
| +10 | 2189 | 357 | 766 | 1478 | 1288 |
| +20 | 2628 | 520 | 999 | **1411** | 1817 |

Every column monotonic: hits nearly double, home runs rise 4.5-fold, runs 3.9-fold. **The strikeouts move the
OPPOSITE way**, 1886 down to 1411, which is the strongest evidence of all: this is attribute-specific modelling, not
one multiplier applied to everything. `tools/measure/bs-perman.js` is the broken one and reports MISMATCH; use
`bs-dose.js`.

## Soccer was ALREADY per-man before any of this work

Measured, not read: 679 goals named with none unmatched, each rating band's share of goals over its share of the
squad, at engine 59 with nothing changed. 0-29: 0.103. 30-39: 0.681. 40-49: 1.065. 50-59: 1.545. 60-69: 1.936.
70-99: **3.633.** Monotonic across six bands, a 35-fold range.

Since engine 43 the shot has been settled on the shooter's own composure and finishing (or long shots, or heading,
by shot type) against the keeper's positioning, reflexes, handling and command, referenced against the side's own
expected mean. Earlier drafts of the report said soccer "has none of this" and that was wrong.

**Do not wire soccer's finish.** A second rating term on top of the existing one would double-count and would likely
break a working calibration.

## What is WIRED so far (engine 60, all gated on `ENGINE_V>=60`)

Three actions, each accepted against the same three criteria: the league rate holds, the rating moves the act
monotonically, and engine 59 is untouched with its goldens MATCH.

| action | where | measured |
|---|---|---|
| college football's field goal | `leagues/cfb/97_zspec.js`, consumed at `football/50_drives.js:317` | from 45 yards a 40-rated kicker makes 0.3333 and an 85-rated one 0.9094, where both made 0.6843; league drift 0.0155 |
| college football's punt | same, consumed at `football/50_drives.js:377` | the gross moves -6.6 to +6.9 yards; an average punter moves it 0 |
| basketball's free throw | `basketball/50_game.js` `bbFtCtx` / `ftMake`, three draws plus `foulTrip` | a 40 shoots 0.6588, a 66 shoots 0.8275; real-game drift **-0.0098** (the isolated +0.0097 had the sign wrong) |
| basketball's SHOT, twos and threes | `bbShotMake` at `50_game.js:132`, the man from `ctx.nm43` | per-man 2P% from real box scores runs 0.4747 to 0.6213 across rating bands, monotonic, against 0.0313 and not monotonic at engine 59 |
| and the man is CREDITED | `d.pw` to `bbNameStretch` (`10_players.js`) | the man who takes a shot is now the man the box score credits; before, those were two independent picks |
| basketball's free-throw TRIP, board and turnover | `ftTrip`, `st.who` kinds 4/5/6 | per-man FT% runs 0.7103 to 0.8721 across bands, where engine 59 was pure scatter; the trip fix cut the aggregate drift from -0.0108 to -0.0014 |
| hockey's shot | `hkShotP` at `50_game.js`, the man from `u` via `hkWPickO` | at engine 59 every band scored EXACTLY its share of the shooting weight (0.996, 1.030, 0.991, 0.996, 0.975); at 60 the top band scores 1.175 of it |

Everything else below is still unwired.

## Named build-list entries, measured (added as they are found)

**DONE, engine 60: college football's kicker and punter.** They carried NO RATING at all
(`cfbSpecMake` returned `{n, c, p}`), so a college season was identical at 9-4 play for play with the club's kicker
doped to 45 or 90, and all 132 programs kicked alike by construction. Now rated and wired through the same
`fbKickCtx` shape pro football uses. Measured at engine 60: from 45 yards a 40-rated kicker makes 0.3333 and an
85-rated one 0.9094, where both made 0.6843 before; a 62-rated kicker, the measured college mean, reproduces the old
curve to the digit; league-wide drift over the 132 kickers is at worst 0.0155. The punter moves the punt's gross from
-6.6 to +6.9 yards with an average punter at exactly 0. Gate verified: at engine 59 there is no kick or punt context
at all and the fast golden is MATCH.

**DONE, engine 60, the purest case in any of the seven games: basketball's FREE THROW.**
`basketball/50_game.js` makes every free throw at `rng.r()<BB.ft`, a constant, in three places (`:128` fouled in the
act, `:135` the and-one, `:158` `foulTrip`). Measured on the built page (`tools/measure/bb-freethrow.js`):
**`BB.ft` is 0.785, and 450 rated men across 30 clubs, rated 40 to 66, share that one rate.** A free throw has no
defender, no team and no tactics in it, only the man and the basket, and the man is not consulted at all.
**BUILT, and the league check caught a real error.** bbFtCtx threads the men who could be at the line through the
game context, where sea.roster is already in scope, riding on the modifier possession already receives. Measured at
60,000 draws a band: engine 59 flat at 0.7850; engine 60 a 40-rated man shoots 0.7159 and a 66-rated man 0.8622,
monotonic, gap 0.1464. The reference was first set to 50.6, basketball mean RATING, and the league rate rose to
0.8430, a drift of +0.0580, because bbFtShooter weights towards the better men and the man who actually SHOOTS
averages 56.68 pro and 58.49 college. Recentred on the typical SHOOTER and keyed by league, the drift is +0.0097
pro and -0.0001 college. **Known gap, unwired:** foulTrip is called without a modifier at its sites, so deliberate
late fouls still use the flat rate.

**The original note on why it was deferred, kept for the record:** `possession(rng, edge, mode, st, pressed, m)` has no men in it, and
`st.lines.h` is a team stat accumulator rather than a lineup, so the shooter must be threaded in first, exactly as
football needed. That threading plus its calibration would not have finished before the freeze, and a sport whose
scoring moved is not an acceptable result. **It is the first thing to build next.**
