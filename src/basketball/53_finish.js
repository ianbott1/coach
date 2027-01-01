/* ============ engine 60.5: the last two minutes, and the end of overtime, on a clock ============
   Ian, 27 December 2026: "Teams should manage the clock and use more of the shot clock when they are winning big or start to go fast if they are down a lot", "Are timeouts built into the
   game engine now? They should be if not. Teams should also manage the clock using timeouts as they do in real life".
   Before it a game was a count of trips shared out over eight stretches: nothing knew the time. The side behind sent the other to the line up to four times whatever was left, and the last shot
   was a coin flip when the margin was exactly two after the horn (0.8% of games).

   The last stretch is dealt as before down to about two minutes (BBF.W); from there each trip takes seconds and the game ends when they are gone. One set of rules for every coach, yours
   included. Figures aimed at: a side three down with the ball and 20 to 30 seconds left wins 10 to 15% (darrylblackport.com, 20 seasons); three to tie in the last 24 seconds go in 18.9% of
   the time, a side three up fouls on purpose 34% of the time inside ten seconds and wins as often either way, 92.0% and 91.7% (ESPN, 27 April 2026).
   The odds belong to the two sides, never to a man: who shot it is named afterwards (10_players bbNameStretch), so a finished game plays the same again after a trade. */
function bbFinV(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=60.5 }
const BBF={W:120, SC:BB.quarters?24:30, up3:0.36, own:0.42, heave:0.03};
/* what real sides do, counted from the play-by-play of the four NBA seasons 2022-23 to 2025-26 (4,920 games; the public Apache-licensed archive github.com/shufinskiy/nba_data; counts only, nothing
   of it is in the game). By the seconds left when the ball changes hands (at: more than 80, 60, 45 ... ) and the lead of the side that has it. sec: how long the trip lasts, the middle one; w: the share
   of its shots that are threes; foul: how often a side ahead is sent to the line on purpose; fsec: how soon; to: how often the side with the ball calls time first; up3: how often a side three up
   fouls. The college game has no such record here: it plays by the same habits, on its own shot clock */
const BBT={at:[80,60,45,34,28,24,19,14,10,7,4,0],
  sec:{up:[18.3,18.5,19.2,20,21,13,6.5,5.5,4.5,3.2,2.2,1],lv:[17,16,17.9,15.4,21.1,23.3,20.8,15.3,10.6,7.4,4.5,1.6],m1:[15,13.2,15,11.4,13,14.9,11.9,10.6,7,6.9,4.5,1.5],m2:[15,14,12.7,10.7,10.4,12.5,11.3,8.8,7.4,6.9,4.3,1.6],
    m3:[14,12,11.5,9.2,9.4,8.6,7.4,8.2,6.3,4.6,3.9,1.6],m4:[12,10.5,8.9,7.5,7.6,6.5,6.1,6.2,5.2,4.6,4,1.5],m7:[10,8,8.1,7,6.7,6.7,6.7,6.3,6.4,5.5,4.5,2],m11:[11.5,11,10.8,10.8,10.8,10,9,8,6.5,5.5,4.5,2]},
  w:{up:[.38,.38,.36,.36,.35,.27,.1,.1,.05,.05,0,0],lv:[.37,.36,.38,.3,.29,.35,.4,.38,.39,.45,.4,.55],m1:[.4,.37,.39,.34,.26,.2,.2,.3,.21,.25,.33,.5],m2:[.39,.34,.37,.28,.35,.27,.27,.32,.39,.5,.52,.7],
    m3:[.4,.4,.42,.43,.49,.59,.6,.55,.76,.84,.92,.98],m4:[.44,.44,.49,.48,.53,.54,.61,.67,.7,.74,.79,.9],m7:[.44,.46,.5,.54,.53,.6,.54,.56,.67,.62,.82,.84],m11:[.43,.45,.45,.45,.45,.46,.46,.46,.48,.5,.6,.7]},
  foul:[[.01,.01,.01,.05,.18,.62,.75,.84,.8,.86,.85,.49],[.01,.02,.02,.08,.2,.67,.82,.89,.88,.82,.77,.54],[.01,.05,.15,.49,.74,.78,.8,.76,.69,.64,.42,.19],[.04,.12,.32,.46,.45,.45,.41,.43,.27,.09,.09,.04],[.03,.08,.1,.1,.04,.03,.05,.07,.02,.04,.03,0]],
  fsec:[9,8.5,8,8,6,5,4.6,3.7,2.5,2,1.7,1.1],
  to:{up:[.03,.06,.1,.15,.22,.23,.32,.32,.33,.35,.3,.25],lv:[.02,.09,.11,.27,.35,.36,.4,.52,.67,.66,.73,.49],m1:[.05,.09,.17,.31,.41,.48,.45,.54,.6,.65,.7,.65],m4:[.08,.12,.18,.34,.3,.35,.37,.39,.48,.44,.52,.34],m7:[.09,.14,.14,.22,.23,.22,.2,.19,.2,.15,.13,.03]},
  up3:[0,0,.02,.02,.05,.02,.08,.12,.32,.37,.29,.04]};
/* how readily a club's coach fouls three up: some always do, some never (the club and the year say so, not the roster) */
function bbfLean(t,y){ const u=(strHash(t+"|"+y+"|up3")%1000)/1000; return Math.max(0,Math.min(1,0.5+(u-0.66)*2.2)) }
/* o: {rng, st, sec, first (0 home, 1 away), m (seconds a trip, the pace's), eh, ea (edges), modH, modA, mode [home, away], press [home, away], dh, da (this stretch so far), pl, rec(side,line,before,late),
   lean [home, away], ot, foul(side): a star's foul on the defending side, ev}. run() plays on to the horn, or stops and hands back a call for a person ({side, dp}) */
/* engine 60.9998: the pass in. A side behind in the last minute has every man up on his own before the ball is thrown in. st: how often it is picked off, five: how often nobody gets open in five seconds and there is no timeout to save
   it (with one left it is called, tc of the time). About one finish in five that is within six points with half a minute left sees one lost. deny: what the call to sell out for it is worth, and what it costs when it is beaten: behind everybody is a way to the basket,
   and it takes longer to foul */
const BBI={s:60, st:BB.quarters?0.05:0.06, five:BB.quarters?0.035:0.03, tc:0.85, deny:3, over:0.3};
function bbFinish(o){
  const rng=o.rng, st=o.st, SC=BBF.SC, F={sec:o.sec,sec0:o.sec,b:o.first,h:0,a:0,r:[],tw:[0,0],last:null,k0:o.pl?o.pl.length:0,dead:false,n:0}, SD=["home","away"], ck=(v,a,b)=>v<a?a:v>b?b:v;
  const LN=i=>i?st.lines.a:st.lines.h, lead=i=>{ const d=st.h+o.dh+F.h-(st.a+o.da+F.a); return i?-d:d }, U=(a,b)=>a+(b-a)*rng.r();
  const snap=L=>[L.to,L.fta,L.ftm,L.tpa,L.tpm,L.fga2,L.fgm2,L.oreb];
  /* the trip is over: its points, its seconds, whose ball next */
  const end=(i,b0,pts,t,late,kind,same)=>{ if(i)F.a+=pts; else F.h+=pts; const u=Math.min(F.sec,Math.max(0.1,t)); if(o.pl){ o.rec(i,LN(i),b0,late); F.r.push([Math.round(F.sec*10),Math.round(u*10),F.to||0,kind||""]) } else if(rlV())delete LN(i).x9;
    F.sec=Math.max(0,F.sec-u); if(F.sec<0.3)F.sec=0; F.to=0; F.adv=false; F.pick=null; F.no=false; if(F.bk){ if(!F.bk.off&&F.bk.o){ const R=st.bkR=st.bkR||{}; (R[F.bk.side]=R[F.bk.side]||[]).push(F.bk.o) } F.bk=null } if(!same)F.b=1-i; F.n++ };
  /* one trip from the floor: up goes the shot after t seconds; w what share of them are threes, q3 and q2 what the shots are worth against an ordinary one */
  const shot=(i,t,w,q3,q2,kind,pressed,xto)=>{ const L=LN(i), b0=snap(L), m=i?o.modA:o.modH, e0=i?o.ea:o.eh; let e=e0, left=F.sec-t, used=t, pts=0, lastTo=false;
    if(pressed){ if(rng.r()<BB.pressTO)lastTo=true; else e+=BB.pressEasy }
    if(!lastTo&&rng.r()<(BB.toBase-e*BB.toGap*0.1+(m.to||0)+(xto||0))*(t<3?0.6:1))lastTo=true;
    if(lastTo){ L.to++; o.foul(1-i,true); F.dead=false; end(i,b0,0,t*U(0.45,1),0,kind); return }
    let three=false, made=false; const b9=bbBonus(L); if(b9&&F.sec>1&&rng.r()<BB69.bon){ pts=bbBonusTrip(rng,L,b9); o.foul(1-i,true); F.dead=pts>0; end(i,b0,pts,t*U(0.4,0.9),0,kind); return }
    const two9=bbK("two"), three9=bbK("three"), f29=bbK("foul2"), f39=bbK("foul3");
    for(let k=0;k<3;k++){ three=rng.r()<ck(w,0,1); const p=three?(three9+e*2/3+(m.p3||0))*q3:(two9+e+(m.p2||0))*q2;
      if(rng.r()<(three?f39:f29*(m.f2==null?1:m.f2)*(q2<1?0.8:1))*(F.sec<5?0.3:1)){ const n=three?3:2; L.fta+=n; pts=ftTrip(rng,n,L); made=pts===n; break }
      if(three)L.tpa++; else L.fga2++;
      if(rng.r()<p){ made=true; if(three)L.tpm++; else L.fgm2++; pts=three?3:2; if(!three&&rng.r()<BB.and1){ L.fta++; pts+=ftTrip(rng,1,L) } break }
      if(left<0.6||k===2||rng.r()>=BB.oreb+(m.or||0))break; /* the defence has it, or the horn has */
      L.oreb++; const x=left<5?U(0.5,Math.min(2,left)):U(1.5,Math.min(9,left)); left-=x; used+=x; if(left<8){ q3=Math.min(q3,0.8); q2=Math.max(q2,0.9) } }
    o.foul(1-i,false); const D=lead(i);
    if(left<4&&D<=0&&D>=-3)F.last={side:SD[i],choice:three?"three":"two",made:pts>0&&D+pts>=0,won:D+pts>0,sec:Math.max(0,left),pi:o.pl?o.pl.length:0};
    F.dead=pts>0; end(i,b0,pts,used,0,kind) };
  /* sent to the line on purpose */
  const line=(i,t,kind)=>{ const L=LN(i), b0=snap(L), D=lead(i), left=F.sec-t; o.foul(1-i,true); F.dead=true;
    if(kind==="up3"){ L.fta+=2; const one=ftTrip(rng,1,L); if(one&&left<5){ /* he needs two more and there is no time for another trip: the second is missed on purpose */
        const own=left>0.5&&rng.r()<BBF.own; if(own)L.oreb++; end(i,b0,one,t,1,"miss",own); if(!own){ F.dead=false; return } const b1=snap(L); L.fga2++; const ok=rng.r()<BB.two*0.85; if(ok)L.fgm2++; F.last={side:SD[i],choice:"two",made:ok,won:false,sec:Math.max(0,F.sec-0.8),pi:o.pl?o.pl.length:0}; F.dead=ok; end(i,b1,ok?2:0,Math.min(F.sec,U(0.4,1.2)),0,"tip"); return }
      end(i,b0,one+ftTrip(rng,1,L),t,1,"up3"); return }
    const m9=L.fta-L.ftm, z9=foulTrip(rng,L), own=rlV()&&left>0.8&&L.fta-L.ftm>m9&&!L.x9&&rng.r()<BB.ftor; if(own){ L.oreb++; L.x9="kp" } end(i,b0,z9,t,1,"foul",own); if(own)F.dead=false };
  /* a timeout: the clock stands, a play is drawn up, and in the pros the ball goes to the front court. Two a side in the last three minutes there */
  const tmo=i=>{ const s=SD[i]; if(!BB_GD||!st.TO||st.TO[s]<=0||F.tw[i]>=2)return false; st.TO[s]--; F.tw[i]++; F.to=i+1; F.adv=true; o.ev.push({side:s,k:"to",left:st.TO[s],late:1,pi:(o.pl?o.pl.length:0),u:(F.n*37+st.h*3+st.a)%100}); return true };
  /* 60.97: the playbook (57_sets.js). What the record says of a side in this place: its share of threes */
  const KB=typeof bbkOn==="function"&&bbkOn(), w3of=(D,s)=>{ const z=s*24/SC, k=BBT.at.findIndex(v=>z>v); return BBT.w[D>0?"up":D===0?"lv":D>=-3?"m"+(-D):D>=-6?"m4":D>=-10?"m7":"m11"][k<0?11:k] }; if(KB)o.w3=w3of;
  const called=(i,M)=>{ if(M&&o.pl)(F.wh=F.wh||[]).push([o.pl.length,i,M.who||"",M.db,M.set,M.d]) };
  const step=()=>{ if(o.want&&o.want())return {side:null,k:"mine9"}; const i=F.b, D=lead(i), s=F.sec, me=SD[i], opp=SD[1-i], hum=st.humans||{}, z=s*24/SC, k=BBT.at.findIndex(v=>z>v), K=k<0?11:k;
    const lm=st.late&&st.late[me], keep=hum[me]&&lm==="keep", milk=hum[me]&&lm==="sit"&&D>0, row=D>0?"up":D===0?"lv":D>=-3?"m"+(-D):D>=-6?"m4":D>=-10?"m7":"m11", LG=(m,q)=>m*Math.exp(rng.gauss(0,q)), G=(m,q)=>rng.gauss(m,q);
    /* 60.97: without the ball, how to guard this one, or the foul */
    if(KB&&hum[opp]&&!F.bk){ const q=bbkAsk(rng,F,opp,false,D,s,SC,st,o,s>1.6); if(q){ q.left=st.TO?st.TO[opp]:undefined; return q } }
    const mineB=KB&&F.bk&&F.bk.off, theirB=KB&&F.bk&&!F.bk.off;
    if(theirB&&F.bk.v==="foul3"){ line(i,Math.min(s-0.3,LG(2.6,0.5)),"up3"); return null }
    /* ahead, with the ball: sent to the line, or a stop played for? */
    if(D>0&&!mineB){ const can=D<=Math.min(9,3*(1+Math.floor(s/11)));
      if(!theirB&&!(KB&&st.bkC&&st.bkC[opp]&&st.bkC[opp].no)&&hum[opp]&&!o.ot&&!st.lpAsked&&s<=60&&s>SC+2&&D<=8&&can){ st.lpAsked=true; F.wait=opp; return {side:opp,k:"defend",down:D,ftm:LN(i).ftm,fta:LN(i).fta} }
      const an=theirB?(F.bk.v==="foul"?"foul":BBK_D[F.bk.v]?"defend":null):F.wait===opp?(st.lf&&st.lf[opp]):null; F.wait=null; const p=an==="foul"?1:an==="defend"?0:BBT.foul[D<=2?0:D===3?1:D<=6?2:D<=9?3:4][K]*(D>14?0:1);
      F.toNo=F.toNo||rng.r()>=BBT.to.up[K]*(D<=3?1.15:D<=6?0.6:0.15); if(!F.toNo&&s>0.6)tmo(i); F.toNo=false;
      /* the pass in, with every man of the side behind up on his own */
      let late9=0; if(ibV()&&(F.dead||F.adv)&&s<=BBI.s&&D<=9&&s>0.6){ const dn=theirB&&F.bk.v==="deny", x=dn?BBI.deny:1, b0=snap(LN(i));
        if(rng.r()<BBI.five*x){ if(!(st.TO&&st.TO[me]>0&&rng.r()<BBI.tc&&tmo(i))){ LN(i).to++; LN(i).x9="ib5"; F.dead=true; end(i,b0,0,0.1,0,"ib"); F.nr=1; return null } }
        if(rng.r()<BBI.st*x){ LN(i).to++; LN(i).x9="ibs"; F.dead=false; end(i,b0,0,Math.min(s*0.5,U(0.7,1.6)),0,"ib"); F.nr=1; return null }
        if(dn){ if(rng.r()<BBI.over&&s>3){ F.dead=false; shot(i,Math.min(s-0.3,LG(4,0.25)),0,1,1.5,"quick"); return null } late9=1.2 } }
      if(s>0.5&&rng.r()<p){ line(i,Math.min(s-0.1,Math.max(0.3,LG(BBT.fsec[K],0.5)+late9)),"foul"); return null }
      if(z<=24){ const lost=s>4?(D<=3?0.5:D<=6?0.32:0.12):0.06, b0=snap(LN(i));
        if(rng.r()<lost){ LN(i).to++; o.foul(1-i,true); F.dead=false; end(i,b0,0,Math.min(s*0.9,LG(2.6+s*0.12,0.5)),0,"lost"); return null }
        if(D<=6&&z>7&&rng.r()<(D<=3?0.85:0.4)){ const M=theirB?bbkMeet(F,o):null; called(i,M); shot(i,ck(LG(4.5,0.4),1.5,s-0.5),M?M.w*0.5:0.08,0.8*(M?M.m:1),1.05*(M?M.m:1),"quick",false,M?M.to:0); return null }
        F.dead=false; end(i,b0,0,s,0,"out"); return null }
      /* well ahead with little more than a shot clock: it is held till it runs out */
      if(D>=7&&z<=34&&rng.r()<(D>=10?0.78:0.6)){ const b0=snap(LN(i)); LN(i).to++; F.dead=true; end(i,b0,0,SC,0,"held"); return null } }
    /* three up without it, and seconds to go */
    const L9=bblOn()&&!KB; if(L9&&F.bl&&F.bl.p!==undefined&&st.lsPick==="foul3"){ F.bl=null; st.lsPick=null; F.no=true; line(i,Math.min(s-0.3,LG(2.6,0.5)),"up3"); return null }
    if(D===-3&&s>1.5&&!F.no&&!(theirB&&BBK_D[F.bk.v])&&!mineB&&!(L9&&hum[opp]&&(F.bl?BBL_D.indexOf(st.lsPick)>=0:s<=SC&&((st.lsN||{}).g||0)<BBL.most))){ F.no=true; if(rng.r()<BBT.up3[K]*o.lean[1-i]/BBF.up3){ if(L9){ F.bl=null; st.lsPick=null } line(i,Math.min(s-0.3,LG(2.6,0.5)),"up3"); return null } }
    /* level or behind: time to draw one up? */
    if(D<=0&&!F.adv&&!F.toNo&&s>0.7){ F.toNo=true; const T=BBT.to[D===0?"lv":D>=-3?"m1":D>=-6?"m4":"m7"][K]*(D<=-11?0.1:1.25); if(rng.r()<T)tmo(i) }
    /* 60.95: the last shot, drawn up or defended (54_lastshot.js) */
    if(L9&&!F.bl){ const q=bblAsk(rng,F,me,opp,hum,D,s,SC,st.lsN=st.lsN||{},s>(F.adv&&BB.quarters?0.8:F.dead?(F.adv?2.4:3):1.4)+0.9); if(q){ q.adv=!!F.adv; q.left=st.TO?st.TO[q.side]:undefined; return q } }
    if(KB&&hum[me]&&!F.bk){ const q=bbkAsk(rng,F,me,true,D,s,SC,st,o,s>(F.adv&&BB.quarters?0.8:F.dead?(F.adv?2.4:3):1.4)+0.9); if(q){ q.adv=!!F.adv; q.left=st.TO?st.TO[me]:undefined; return q } }
    if(!L9&&!KB&&hum[me]&&!o.ot&&!st.lastDone&&D===-2&&s<=SC&&s>1){ st.lastDone=true; F.pickOf=me; return {side:me,k:"last",left:st.TO?st.TO[me]:undefined} }
    const M9=KB?bbkMeet(F,o):L9&&F.bl?bblMeet(F,st.lsPick):null; if(KB)called(i,M9); st.lsPick=null;
    F.toNo=false; const pick=F.pickOf===me?(F.pickOf=null,st.lastPick):null, minT=F.adv&&BB.quarters?0.8:F.dead?(F.adv?2.4:3):1.4, noTO=!F.adv&&F.dead&&s<9?BB_GD.noTO:1;
    if(s<=minT+0.4){ /* off a rebound or a basket the whole floor is still to cover: under two seconds that is a heave, unless a timeout has moved the ball up (the pros only) */ if(s>=0.4&&(F.adv&&BB.quarters||s>=2.1))shot(i,s*0.75,pick==="two"?0:pick==="three"||D<=-3?1:0.55,(D<=-4?0.42:D===-3?0.38:0.34)*(s<1?0.6:1),(s<1?0.24:0.42),"last"); else shot(i,Math.max(0.1,s-0.1),1,BBF.heave/BB.three,1,"heave"); return null }
    const sh=(i?o.modA:o.modH).share||0, late=s<SC+1; let w=ck(BBT.w[row][K]+sh*0.6+(BB.quarters?0:0.0),0.03,1), q3=1, q2=1, m=BBT.sec[row][K]*(D>=0&&K<7?SC/24:1), kind="";
    if(D>0){ if(keep)m=BBT.sec.lv[0]*SC/24; if(milk)m=SC-3; kind="slow" }
    else if(D===0){ if(late){ q3=0.74; q2=0.78; kind="last" } }
    else if(D>=-3){ kind=late?"last":s<SC+19?"quick":""; q3=q2=1.04; if(late){ q2=s<7?0.72:s<10?0.8:0.95; q3=D===-3?(s<14?0.6:0.72):q2 } }
    else { kind="quick"; q3=q2=s>SC?1.07:s>14?1:s>7?0.95:0.8; if(s<14)q3=0.86*(s<7?0.85:1) }
    if(pick)w=pick==="three"?1:0; if(M9){ w=M9.w; q3*=M9.m; q2*=M9.m; if(M9.quick){ m=Math.min(m,4.5); q2*=1.12 } if(!KB&&(M9.who||M9.db)&&o.pl)(F.wh=F.wh||[]).push([o.pl.length,i,M9.who||"",M9.db]) }
    if(F.nr){ /* they have it under the other side's basket, with nobody set */ F.nr=0; if(D<0){ m=Math.min(m,4); q2*=1.15; q3*=1.05 } }
    let t=D===0&&late&&s>4?s-Math.abs(G(0,1.6))-0.4:D===0&&z<34?G(m-0.8,m*0.16):D>=0?G(m-1.2,m*0.28):LG(m*0.9,0.36);
    t=ck(t,minT,Math.min(SC-0.3,s-0.2)); shot(i,t,w,q3*noTO,q2*noTO,kind,o.press[1-i],M9&&M9.to||0); return null };
  F.run=()=>{ let g=0; while(F.sec>0&&g++<120){ const c=step(); if(c)return c } return null };
  return F }
