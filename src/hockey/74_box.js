/* Hockey's box score (round 73, core 96_moments): goals with scorer and assist, shots, saves, power plays. Saves are
   the shots each goalie stopped, as the engine played them; shots on goal are those saves and the goals. */
function sportBox(g){
  const D=g.drives||[], goals=[], pen={home:0,away:0}, sv={home:0,away:0}, shots={home:0,away:0};
  D.forEach(d=>{ (d.ev||[]).forEach(e=>{ if(e.k==="goal")goals.push(e); else if(e.k==="pen")pen[e.side]++ });
    (hkV44()?hkOTSv(g,d).concat(d.seg<SEGS?d.sv||[]:[]):d.sv||[]).forEach(x=>sv[x.side]++) });   // engine 44: overtime's saves too (hkOTSv)
  // shots on goal: the goals that came from a shot and the saves against, shot by shot as the engine played them (the
  // spell totals miss overtime's shots and count a few more; round 73 measured them one or two apart)
  ["home","away"].forEach(sd=>{ const o=sd==="home"?"away":"home"; shots[sd]=goals.filter(e=>e.side===sd&&(hkV44()||!e.en&&!e.extra)).length+sv[o] });
  // round 136 (engine 44): every goal is a shot (the extra attacker's was left out, so the goalie's saves and goals against
  // came to a shot more than the box's: Muse), and the empty-net goals are named, so a side's saves and goals against are
  // its shots against less them
  const enG=sd=>goals.filter(e=>e.side===sd&&e.en).length, EN=hkV44()&&(enG("home")||enG("away"));
  const tot=sd=>goals.filter(e=>e.side===sd).length, ppg=sd=>goals.filter(e=>e.side===sd&&e.pp).length, other=sd=>sd==="home"?"away":"home";
  const rows=[["Goals",tot("away"),tot("home")],["Shots on goal",shots.away,shots.home],["Saves",sv.away,sv.home],EN?["Empty-net goals",enG("away"),enG("home")]:null,
    ["Power plays",`${ppg("away")} of ${pen.home}`,`${ppg("home")} of ${pen.away}`]];
  const per=m=>m<20?"1st":m<40?"2nd":m<60?"3rd":"OT";
  /* round 137: the list keeps the engine's order, which is the order the goals were scored. Their minutes are whole
     numbers (measured: 498 of 498), so a shared minute leaves two goals in the order the engine put them and a sort
     by minute is stable. What was wrong was the clock beside them: hkEvClk draws each goal's seconds from its own
     number, and within a shared minute those seconds did not ascend, so a row could show more time left than the row
     above it ("Vegas 17:39 listed after Chicago 17:10": Instinct, round 136). The seconds of each shared minute are
     put in ascending order here, which leaves every goal where the engine had it. Sorting the list by those seconds
     instead reorders real goals: measured, it moved 11 of 81 games away from the engine's order, so the log would
     have named the wrong scorer first. */
  const sorted=goals.slice().sort((a,b)=>a.m-b.m);
  const clk=sorted.map(e=>hkClk(hkEvT(e,D)));   /* 31 December 2026: hkEvT keeps that order itself now, for the clips and the run of play too */
  const list=sorted.map((e,ix)=>{ const tm=e.side==="home"?g.home:g.away, N=hkGoalNames(tm,e);
    return {c:[clk[ix],esc(tAb(tm)),`<span style="white-space:normal">`+esc(N.n)+(N.a?` <span style="color:var(--muted)">(${esc(N.a)}${N.a2?", "+esc(N.a2):""})</span>`:"")+(e.pp?" PP":e.en?" EN":"")+"</span>"]} });
  return boxTeams(g,rows,false)+(list.length?`<div class="boxhead">Goals</div>`+statTable(["","",""],list,3):"")
    +(g.so?`<div class="fnote">Level after overtime: ${esc(g.winner)} won the shootout.</div>`:"");
}

/* round 74: each side's skaters dressed and the goalie (his saves and goals against as the game played them); the
   goals the roster's depth scored are listed above as the fourth line's */
/* ---- ratings out of 10 (23 December 2026, Ian): what his line was worth; rate10 (core 96) sets it against an ordinary night for his place ---- */
function ratingRaw(x,f,a){ const s=x.s; if(x.pos==="G")return (s.sv||0)*0.1-(s.ga||0)*0.9; return (s.goals||0)*1.1+(s.ast||0)*0.75+(s.sog||0)*0.13+(/^D/.test(x.pos)?0.16:0.08)*((f||0)-(a||0)) }
function RATE_AV(p){ return p==="G"?[0.2,1.2]:/^D/.test(p)?[0.49,0.62]:[0.78,0.82] }
/* the goalies' minutes (31 December 2026; Muse: "goalie ice time is blank"): the stretches each was in net for, less what his net stood empty; overtime to its goal, the shootout not */
function hkNetMins(g,sd){ const D=g.drives||[], G=D[0]&&D[0].gks&&D[0].gks[sd], M={}; if(!G||!G.s)return M; let sw=false;
  D.forEach(d=>{ if(typeof d.seg!=="number")return; if(d.gIn&&d.gIn[sd])sw=true; const ot=d.seg>=SEGS, ev=d.ev||[], a=ot?60:hkT0(d), gm=ot?ev.find(e=>e.k==="goal"):null, b=ot?(gm?Math.min(65,hkEvT(gm)):65):a+hkSpan(d);
    let t=b-a, out=null; if(!ot)ev.forEach(e=>{ if(e.side!==sd)return; if(e.k==="pull"&&out==null)out=e.cont?a:Math.max(a,Math.min(b,hkEvT(e))); else if(e.k==="gback"&&out!=null){ t-=Math.max(0,Math.min(b,hkEvT(e))-out); out=null } }); if(out!=null)t-=b-out;
    const n=sw&&G.o?G.o:G.s; M[n]=(M[n]||0)+Math.max(0,t) }); return M }
function sportBoxPlayers(g,BL){
  return ["away","home"].map(sd=>{ const R=BL[sd], sk=R.filter(x=>x.pos!=="G"), gk=R.filter(x=>x.pos==="G");
    const TM=(g.drives&&g.drives[0]&&g.drives[0].toi)||{}; sk.forEach(x=>{ if(TM[x.n]>0)x.s=Object.assign({},x.s,{toi:TM[x.n]}) });
    const GM=hkNetMins(g,sd), T=sk.some(x=>x.s.toi>0);   // round 120: ice time, when the game kept it (engine 34)
    const rows=sk.map(x=>({c:[boxNm(g[sd],x.n)+` <span style="color:var(--muted)">${esc(x.pos==="D2"?"D":x.pos)}</span>`,x.s.goals,x.s.ast,x.s.pts,x.s.sog].concat(T?[x.s.toi>0?hkTOI(x.s.toi):"-"]:[]).concat([rateCell(x,g,sd)]).map(String)}))
      .concat(gk.map(x=>({c:[boxNm(g[sd],x.n)+' <span style="color:var(--muted)">G</span>',`${x.s.sv} sv`,`${x.s.ga} ga`,x.s.sv+x.s.ga?(x.s.sv/(x.s.sv+x.s.ga)).toFixed(3).replace(/^0/,""):"",""].concat(T?[GM[x.n]>0?hkTOI(GM[x.n]):"-"]:[]).concat([rateCell(x,g,sd)])})));
    return boxSide(g,sd,["","G","A","Pts","SOG"].concat(T?["TOI"]:[]).concat(["Rating"]),rows) }).join("");
}

/* round 155: ice time in a FINISHED game's box score. The minutes are worked out in the lines pass
   (10_players.js, gated on engine 34) and written onto drives[0]; that pass runs only inside Season._creditV4,
   when the game is first played. A finished game keeps no drives (96_moments replays it), so the minutes were
   recomputed by nobody and the column was simply absent, while the SAME numbers were on the player page and in
   the season totals the whole time. Testers reported the gap; this fills it where the box reads it from.
   It runs on the replayed copy only, credits nothing (teamLines' return value, which is what _creditV4 credits
   from, is deliberately discarded here), and is a pure function of the stored game, so a replay of a replay
   gives the same minutes. Both sides, because a box has two. */
function sportReplayFill(g,step){
  if(!g||!g.drives||!g.drives.length||typeof teamLines!=="function")return;
  if(typeof SEA==="undefined"||!SEA||!SEA.roster)return;
  [["home",g.home,g.hp,g.ap],["away",g.away,g.ap,g.hp]].forEach(([side,tm,pf,pa])=>{
    const R=SEA.roster[tm]; if(!R)return;
    try{
      const hurt=new Set(SEA.talent?SEA.talent.active(tm).map(x=>x.idx):[]);
      if(typeof statDeploy==="function")statDeploy(SEA,tm);
      const act=(typeof sportActOf==="function"&&sportActOf(R,hurt))||
        POS.map((P,i)=>({pl:hurt.has(i)?R[BK(i)]:R[i],i:i,P:P.p})).filter(x=>x.pl);
      /* the same seed the season used for this side, so the minutes a replay shows are the minutes that were
         played: Season._creditV4 keys its RNG on year|step|home|away|side. */
      const rng=new RNG(strHash(SEA.year+"|"+step+"|"+g.home+"|"+g.away+"|"+side));
      teamLines(rng,{tm:tm,side:side,pf:pf,pa:pa,drives:g.drives,R:R,act:act,home:g.home,away:g.away,sea:SEA});
    }catch(e){}
  });
}
