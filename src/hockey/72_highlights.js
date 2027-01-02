/* Hockey's highlights (round 51, core 97_highlights): a goal or a big save from the engine's event, played out on a
   rink by twelve dots and a puck. The commentary's words pick the move where they say how ("tips in a point shot",
   "finishes a two-on-one", "jams a loose puck home at the crease"); the event's draw picks it otherwise. The scorer
   is the man the log names. As on the scoreboard's rink, the home side attacks to the left. */
const HL_SPORT=(function(){
  const PADX=0.03, PADY=0.06;
  // attack frame: 0 the side's own goal end, 1 the end it attacks. G, D, D, C, LW, RW
  const ATT=[[0.08,0.5],[0.63,0.3],[0.63,0.7],[0.8,0.5],[0.84,0.2],[0.84,0.8]];
  const DEF=[[0.92,0.5],[0.86,0.38],[0.86,0.62],[0.8,0.5],[0.72,0.25],[0.72,0.75]];
  const UNIT={C:3,LW:4,RW:5,D:1,D2:2}, GOAL=0.91, net=[0.47,0.53];
  /* the ways a chance comes about (23 December 2026). Every power-play chance was one picture, every point shot another, every rush a third (four paths for the 93
     shots of three matches), whatever the words said. [the puck's stops, how many of the last legs the shooter carries it, 1: the last leg is a shot tipped or loose
     in front, its family]; a: 0 his own end, 1 the other, y above a half his strong side. The word list says which of them a line can be */
  const HK_LOOK={alone:[[[0.34,0.42],[0.58,0.52],[0.865,0.5]],1,0,"rush"], two:[[[0.48,0.66],[0.78,0.74],[0.855,0.35]],0,0,"rush"], wide:[[[0.42,0.5],[0.67,0.84],[0.85,0.47]],0,0,"rush"], drop:[[[0.46,0.4],[0.74,0.7],[0.71,0.44]],0,0,"rush"],
    trail:[[[0.4,0.62],[0.69,0.2],[0.765,0.6]],0,0,"rush"], behind:[[[0.7,0.76],[0.945,0.84],[0.965,0.5],[0.865,0.45]],0,0,"cycle"], wrap:[[[0.72,0.8],[0.95,0.72],[0.968,0.46],[0.9,0.35]],2,0,"cycle"], walk:[[[0.69,0.7],[0.925,0.87],[0.872,0.6]],1,0,"cycle"],
    half:[[[0.93,0.84],[0.8,0.85],[0.8,0.52]],0,0,"cycle"], tip:[[[0.9,0.86],[0.655,0.64],[0.865,0.51]],0,1,"point"], jam:[[[0.92,0.84],[0.68,0.6],[0.893,0.54]],0,1,"point"], point:[[[0.92,0.84],[0.79,0.86],[0.67,0.4]],0,0,"point"], dd:[[[0.84,0.86],[0.655,0.7],[0.665,0.34]],0,0,"point"],
    seam:[[[0.655,0.52],[0.79,0.82],[0.805,0.22]],0,0,"pp"], bump:[[[0.655,0.48],[0.8,0.85],[0.8,0.5]],0,0,"pp"], umb:[[[0.79,0.84],[0.655,0.52],[0.775,0.2]],0,0,"pp"], low:[[[0.79,0.84],[0.935,0.74],[0.855,0.4]],0,0,"pp"]};
  const hkLooks=(T,pp)=>/point shot|deflect/.test(T)?["tip"]:/in alone/.test(T)?["alone"]:/two-on-one/.test(T)?["two"]:/wraparound|wraps it/.test(T)?["wrap"]:/slap shot/.test(T)?["point","dd","half"]:/from the circle/.test(T)?["seam","umb"]:/rebound|loose puck|crease|out of mid-air|off a skate/.test(T)?["jam","tip","walk"]:/screen/.test(T)?["point","dd"]:/sliding across|full stretch/.test(T)?["seam","two","trail","low"]
    :pp?["seam","bump","umb","low","dd","tip"]:hk605()?["wide","drop","trail","wide","behind","walk","half","point","dd","two","wrap"]:["wide","drop","trail","wide","behind","walk","half","point","dd","two"];
  const unitOf=u=>{ const x=u%100; return x<30?"C":x<52?"LW":x<74?"RW":x<88?"D":"D2" };
  const HL_CM=(typeof window!=="undefined"&&window.HLCM)||1;
  /* round 104: one rule for when a side is short a man, for the clips and the play between them. The engine places a
     power play's shots evenly through the stretch and the penalty at its own minute, so the window runs from whichever
     comes first, the call or the first power-play shot, for two minutes or to the last power-play shot. The man called
     sits it out (the commentary's man, hkSkater): he takes the sixth's place, which stays empty. */
  function hkPPWin(x,e){ if(e.two)return [e.m,e.m+2]; const pk=e.side, pp=pk==="home"?"away":"home", ms=[];
    (x.sv||[]).forEach(q=>{ if(q.pp&&q.side===pk)ms.push(q.m) }); (x.ev||[]).forEach(q=>{ if(q.k==="goal"&&q.pp&&q.side===pp)ms.push(q.m) });
    const s=Math.min(e.m,...(ms.length?ms:[e.m])), L=e.mn||2, z=Math.max(s+L,...(ms.length?ms.map(m=>m+1):[s+L])); return [s,z] }
  /* the second it is over: at the goal when that was the last of it and the penalty a minor, else when its time is up or its last shot is away. The window above is in whole minutes, and the badge and the empty place stayed up to a minute after both (1 January 2027) */
  function hkPPEnd(x,e,L){ const w=hkPPWin(x,e); if(e.two)return w[1]; const pp=e.side==="home"?"away":"home", at=q=>q.m+((q.u!=null?q.u:50)%60)/60; let t=-1, g=false;
    (x.sv||[]).forEach(q=>{ if(q.pp&&q.side===e.side&&at(q)>t){ t=at(q); g=false } }); (x.ev||[]).forEach(q=>{ if(q.k==="goal"&&q.pp&&q.side===pp){ const z=hkEvT(q,L.drives); if(z>=t){ t=z; g=true } } });
    return Math.min(w[1],g&&(e.mn||2)===2?t+0.01:Math.max(w[0]+(e.mn||2),t+0.01)) }
  /* round 107: the places left empty by how many men a side is missing: one (a penalty) the sixth; two (overtime's
     three-on-three, Instinct: "announced three-on-three while still drawing five skaters") a defenceman and the sixth */
  const HK_OUT=[new Set(),new Set([5]),new Set([2,5])], hpOut=n=>HK_OUT[Math.max(0,Math.min(2,+n||0))];
  // overtime: three a side (four on a power play, as the NHL plays it); engine 21
  // round 135: a game that went to a shootout too (its overtime stretch carries the shootout, d.so: its five minutes were
  // drawn five a side; hk-ot's seed 7)
  const hkOT=d=>!!(d&&typeof SEGS!=="undefined"&&d.seg>=SEGS&&(typeof ENGINE_V==="undefined"||ENGINE_V>=21));
  /* how many of them are in the box: two at once is five on three (engine 60.95) */
  function hkShortN(L,side,m,t){ let n=0; for(const x of (L.drives||[]))for(const e of (x.ev||[])){ if(e.k!=="pen"||e.side!==side)continue; const w=hkPPWin(x,e); if(m>=w[0]&&m<w[1]&&(t==null||t<hkPPEnd(x,e,L)))n++ } return Math.min(2,n) }
  /* and the second of them has the other empty place */
  function hkPen2(L,side,m){ if(hkShortN(L,side,m)<2)return null; for(const x of (L.drives||[]))for(const e of (x.ev||[]))if(e.two&&e.side===side&&m>=e.m&&m<e.m+2)return e; return null }
  function hkSit2(L,tm,side,m,z){ const e=hkPen2(L,side,m), j=e&&z&&z.idx?z.idx.indexOf(hkOffender(tm,e)):-1; if(j<1||j===2||j===5)return z; const sw=q=>{ q=q.slice(); [q[j],q[2]]=[q[2],q[j]]; return q }; return Object.assign({},z,{an:sw(z.an),idx:sw(z.idx)}) }
  function hkShort(L,side,m,t){ for(const x of (L.drives||[]))for(const e of (x.ev||[])){ if(e.k!=="pen"||e.side!==side)continue; const w=hkPPWin(x,e); if(m>=w[0]&&m<w[1]&&(t==null||t<hkPPEnd(x,e,L)))return e } return null }
  /* the rest of a telecast's score bug: shots on goal as the screen has shown them, and the power play counting down from the call */
  function hpBugOf(d,f){ const key=live.g.home+"|"+d.seg+"|"+Math.floor(f*150), c=hpBugOf.c; if(c&&c.key===key)return c.v; const L=live, i=L.drives.indexOf(d), o=hpTally(L,i<0?undefined:i,d,f).o, now=hkT0(d)+f*hkSpan(d), P=hpPlan(L,d), sh=P.shortAt(0,f)-P.shortAt(1,f); let pp=null;
    if(sh){ const s=sh>0?0:1, e=hkShort(L,s?"away":"home",Math.floor(now+1e-6),now), x=e&&L.drives.find(q=>(q.ev||[]).indexOf(e)>=0); if(e){ const mx=60*(e.mn||2), r=x?mx-Math.floor((now-hkPPWin(x,e)[0]+0.06)*60):0; pp={s:1-s,t:r>0?hkMS(Math.min(mx,r)):"",n:Math.abs(sh)} } }
    const v={lab:[0,1].map(s=>"SOG "+o[s].sog),max:0,pp}; hpBugOf.c={key,v}; return v }
  const hkMS=t=>Math.floor(t/60)+":"+String(t%60).padStart(2,"0");
  function hkOffender(team,e){ const n=hkSkater(team,e.u||0), R=(SEA.roster&&SEA.roster[team])||[]; return R.findIndex(p=>p&&p.n===n) }
  function clips(L,d,mode){
    // round 70: the shots stopped (d.sv, every one the engine played) give the saves; the commentary's big saves first.
    // Key moments: about one save for each goal over a game (Ian: "too high a share of goals")
    if(mode==="pb"){ // round 101: the full match: every goal and every shot stopped (d.sv is every one the engine played)
      // round 107: each big save the commentary logged is one of the stretch's stops, the nearest on that side: it takes
      // that one's place (matched within the minute only, a big save a minute or more from any stop was shown as well as
      // all the stops, a save more than the goalie made: Vegas stopped 33, the screen showed 35 stopped)
      const logged=(d.ev||[]).filter(e=>e.k==="save"), used=new Set(), took=new Map(), dsv=hkV44()&&hkOT(d)?hkOTSv(L.g,d):(d.sv||[]);   // engine 44: overtime's saves are its stops (hkOTSv)
      logged.forEach(x=>{ let bi=-1, bd=1e9; dsv.forEach((e,i)=>{ if(used.has(i)||e.side!==x.side)return; const dd=Math.abs(e.m-x.m); if(dd<bd){bd=dd;bi=i} }); if(bi>=0){ used.add(bi); took.set(x,dsv[bi]) } });
      const svAll=dsv.filter((e,i)=>!used.has(i));
      // engine 43: a stop shows the shooter the box names for it (the logged save's, the stop it takes the place of)
      const ev=(d.ev||[]).filter(e=>e.k==="goal"||e.k==="save").map(e=>took.has(e)?Object.assign({},e,{_sv:took.get(e)}):e).concat(svAll.map(e=>Object.assign({},e,{k:"save",_sv:e}))).sort((a,b)=>a.m-b.m);
      let rows=[]; try{ rows=rowsOf(L.g,L.drives) }catch(e){}
      const out=[]; let [sh,sa]=hkB4(d);
      if(d.so)return clips(L,d,"all");
      ev.forEach(e=>{ if(e.k==="goal"){ const c=mk(L,e,"goal",rows,d); if(e.side==="home")sh++; else sa++; c.after=[sh,sa]; out.push(c); return }
        const c=mk(L,e,"save",rows,d); c.base=c.ps?3400:2200; out.push(c) });
      out.forEach(c=>Object.defineProperty(c,"pbFrom",{value:L,writable:true,configurable:true,enumerable:false}));   // round 104: grows out of the touch-by-touch play
      return out }
    const all=mode==="all"||mode==="full", logged=(d.ev||[]).filter(e=>e.k==="save");
    const svPick=(d.sv||[]).filter(e=>all?e.u%3===0:e.u%5===0||(e.pp&&e.u%2===0)).filter(e=>!logged.some(x=>Math.abs(x.m-e.m)<1&&x.side===e.side));
    const ev=(d.ev||[]).filter(e=>e.k==="goal"||e.k==="save").concat(svPick.map(e=>Object.assign({},e,{k:"save"}))).sort((a,b)=>a.m-b.m);
    let rows=[]; try{ rows=rowsOf(L.g,L.drives) }catch(e){}
    const out=[]; let chance=0; let [sh,sa]=hkB4(d);
    // a shoot-out: the engine keeps only who won it (round 67: the deciding attempt was the only clip). Round 113 (Ian:
    // "it showed one team's goal but not the other team's miss: you should see every shot until it is over"; Muse: the
    // overtime before it wasn't shown at all): the overtime's chances, then every attempt, drawn to end as it did
    if(d.so){ hkOTChances(L,d,65).forEach(e=>{ const c=mk(L,e,"save",rows,d); c.base=2000; c.otSv=true; out.push(c) });
      const soW={}; hkSOSeq(L,d).forEach((a,i,A)=>{ const c=mk(L,{nm:hkSOWho(L.g,a,(a.u+i*17)%100,soW),k:a.goal?"goal":"save",side:a.goal?a.side:(a.side==="home"?"away":"home"),m:65,u:(a.u+i*17)%100,so:true,sn:i+1,last:i===A.length-1,soN:a.n},a.goal?"goal":"save",rows,d);
        c.base=a.goal&&i===A.length-1?3200:2400; c.soI=i; c.soT=a.tally; c.soG={away:L.g.away,home:L.g.home}; out.push(c) }); return out }
    if(hkOT(d)&&!d.so){ const gm=(d.ev||[]).find(e=>e.k==="goal"); hkOTChances(L,d,gm?gm.m:65).forEach(e=>{ const c=mk(L,e,"save",rows,d); c.base=2000; c.otSv=true; out.push(c) }) }
    ev.forEach(e=>{
      if(e.k==="goal"){ const c=mk(L,e,"goal",rows,d); if(e.side==="home")sh++; else sa++; c.after=[sh,sa]; out.push(c); return }
      if((mode==="key"&&chance<2&&Math.abs(sh-sa)<=3||all&&chance<4||e.cp)&&((e.u||0)%HL_CM===0||e.cp)){ chance++; out.push(mk(L,e,"save",rows,d)) } });
    return hlTrim(out,mode==="all"||mode==="full"?5:3);
  }
  /* the score as the stretch began. Overtime is kept with no goals of its own (h and a 0) and a score that has the winner in it, so the board counted him twice: 4-2 on it as the winner went in, in a match that ended 3-2 (27 December 2026) */
  const hkB4=d=>{ const n=k=>d.ot&&!d.so?(d.ev||[]).filter(e=>e.k==="goal"&&e.side===k).length:0; return [d.sh-((d.h||0)||n("home")),d.sa-((d.a||0)||n("away"))] };
  /* round 113: overtime's chances, for the screen only (the engine keeps the goal, if one came): two to four saves,
     each side's, before the goal or the five minutes' end. Drawn from the fixture and the score, the same every time */
  function hkOTChances(L,d,until){ if(hkV44())return hkOTSv(L.g,d).map(x=>({k:"save",side:x.side,m:x.m,u:x.u,_sv:x}));   /* engine 44: the stretch's own saves (hkOTSv), shots in the box too */
    const g=L.g, r=mulberry32(strHash("ot|"+g.home+"|"+g.away+"|"+(d.sh||0)+"|"+(d.sa||0))>>>0), n=2+Math.floor(r()*3), out=[], end=Math.max(60.5,Math.min(65,until));
    for(let i=0;i<n;i++){ const m=Math.min(64,60+Math.floor((end-60)*(i+0.3+r()*0.5)/n)); out.push({k:"save",side:r()<0.5?"home":"away",m,u:Math.floor(r()*100)}) }
    return out.sort((a,b)=>a.m-b.m) }
  /* round 113: the shoot-out, attempt by attempt: three each, then one each until one scores and the other doesn't, the
     road side first; about a third of attempts go in (NHL ~31%). Drawn until it ends with the side that won it. */
  /* who takes each attempt (31 December 2026): nobody goes twice until every skater his club dressed has been, as the rule is. Each try was drawn by itself, so one man took all of the first four. The better finishers go more often early */
  function hkSOWho(g,a,u,W){ const tm=a.side==="home"?g.home:g.away, D=hkDressed(tm,HK_GW,"sht"), S=W[a.side]||(W[a.side]=[]); if(!D.length)return undefined; if(S.length>=D.length)S.length=0; const n=hkWPick(D.filter(o=>!S.includes(o.n)),(u+0.5)/100); if(n)S.push(n); return n||undefined }
  function hkSOSeq(L,d){ const g=L.g, win=(d.sh||0)>(d.sa||0)?"home":"away";
    for(let tr=0;tr<60;tr++){ const r=mulberry32(strHash("so|"+g.home+"|"+g.away+"|"+(d.sh||0)+"|"+(d.sa||0)+"|"+tr)>>>0), A=[], sc={home:0,away:0}, n={home:0,away:0}; let w=null;
      for(let k=0;k<20&&!w;k++){ for(const sd of ["away","home"]){ const goal=r()<0.32; n[sd]++; if(goal)sc[sd]++; A.push({side:sd,goal,u:Math.floor(r()*100),n:n[sd],tally:[sc.away,sc.home]});
          const left=x=>Math.max(0,3-n[x]); if(k<3){ if(sc.home>sc.away+left("away")){w="home";break} if(sc.away>sc.home+left("home")){w="away";break} }
          else if(sd==="home"&&sc.home!==sc.away){ w=sc.home>sc.away?"home":"away"; break } }
        if(!w&&k===2&&sc.home!==sc.away)w=sc.home>sc.away?"home":"away" }
      if(w===win)return A }
    return [{side:win,goal:true,u:7,n:1,tally:win==="home"?[0,1]:[1,0]}] }
  function mk(L,e,kind,rows,d){ d=d||{};
    const g=L.g, attSide=kind==="goal"?e.side:(e.side==="home"?"away":"home"), tm=attSide==="home"?g.home:g.away, u=e.u||0;
    const r=mulberry32(((e.m||0)*7919+u*131+(attSide==="home"?17:29))>>>0);
    const GN=kind==="goal"&&!(e.so&&e.sn&&!e.last)?hkGoalNames(tm,e):null, shooter=GN?GN.n:(kind==="save"&&(e._sv||e.cp)&&typeof hkV43==="function"&&hkV43()?hkShotName(tm,e._sv||{m:e.m,u:e.u}):e.so&&e.nm?e.nm:hkSkater(tm,e.so&&e.sn?(u*7+e.sn*13)%100:u));   // engine 43: a stop's shooter is the box's
    // round 80: line changes (Ian): the men on the ice are the line and pair the scorer and his assist play on, the
    // first or the second, and in a chance the shift the clock and your ice time give; a fourth-line goal has no names.
    // The scorer is the dot that shoots (it was a slot by draw, wearing the first line's numbers).
    const R0=(SEA.roster&&SEA.roster[tm])||[], ix=n=>{ if(!n)return -1; for(let i=0;i<R0.length;i++)if(R0[i]&&R0[i].n===n)return i; return -1 };
    const si=ix(shooter), ai=GN?ix(GN.a):-1, nP=typeof POS!=="undefined"?POS.length:6, posOf=i=>i<0?-1:i%nP, DEEP=hkDeep(SEA.roster&&SEA.roster[tm]), lineOf=i=>i<0?-1:DEEP?hkLineOf(i):(i>=nP?1:0);   // engine 28: four lines
    const NS=!!GN||kind==="save"&&!!(e._sv||e.cp)&&typeof hkV43==="function"&&hkV43();   // engine 43: a stop's named shooter plays on his own line, as a scorer does
    let unit=unitOf(u); if(NS&&si>=0&&posOf(si)<5)unit=["C","LW","RW","D","D2"][posOf(si)];
    // round 136 (engine 44): a goal's words are its own side's (a goal at the same minute by the other side gave its words), and
    // a stop's are written from the stop itself (below: the shot's man first, the goalie in net), under the shooter's club as the
    // feed shows it (Muse: names under the wrong club; a stop took any big save's words at its minute, either side's)
    const V44=hkV44(), row=V44&&kind!=="goal"?null:rows.find(x=>(x.m===hkEvClk(e,L&&L.drives)||kind==="goal"&&!e.so&&d.ot&&x.tag==="OT GOAL" /* its row says OT and no clock: the winner had no words at all (31 December 2026) */)&&(!V44||x.team===tm)&&(kind==="goal"?/GOAL|EMPTY/.test(x.tag):!x.tag&&/save|robs|denied|gloves|stretches/i.test(x.text)));
    let text=row?row.text:"", T=text.toLowerCase(); if(V44&&kind==="save"&&!e.so)try{ const o=attSide==="home"?g.away:g.home, Q=(SEA.roster&&SEA.roster[o])||[]; T=hkSaveText44(Q[hkNetIdx(g,L.drives,d,attSide==="home"?"away":"home",L)],shooter,u,g).toLowerCase() }catch(er){}
    let plan=e.cp?e.cp:e.so?"so":e.en?"en":e.pp?"pp":/tips|point/.test(T)?"point":/two-on-one|walks in alone/.test(T)?"rush":/jams|crease|loose puck|bats|skate/.test(T)?"cycle":/one-times|circle/.test(T)?"pp"
      :["rush","cycle","point","pp"][Math.floor(r()*4)];
    const s=r()<0.5?0:1, sy=s?0.72:0.28;
    let W;
    if(plan==="so")W=[[0.5,0.5],[0.7,0.5+(r()-0.5)*0.25],[0.85,0.5+(r()-0.5)*0.14]];
    else if(plan==="rush")W=[[0.42,0.5],[0.66,s?0.32:0.68],[0.8,0.5+(s?0.08:-0.08)]];
    else if(plan==="cycle")W=[[0.7,sy],[0.95,s?0.8:0.2],[0.96,0.4+r()*0.2],[0.86,0.5+(r()-0.5)*0.08]];
    else if(plan==="point")W=[[0.74,s?0.85:0.15],[0.65,s?0.68:0.32],[0.84,0.5]];
    else if(plan==="pp")W=[[0.65,0.5],[0.78,s?0.82:0.18],[0.82,s?0.7:0.3]];
    else W=[[0.35,0.5],[0.55,0.5+(r()-0.5)*0.3]];   // empty net: from anywhere
    /* a penalty shot: a man in alone is hauled down from behind, now and then (about one in twenty games, as in the NHL). The shot and what came of it are the engine's own; what is different is that the rest of them stand and watch */
    const ps=V44&&!e.so&&!e.en&&!e.pp&&/in alone|goes in alone/.test(T)&&!hkOT(d)&&!hkShort(L,"home",e.m||0)&&!hkShort(L,"away",e.m||0)&&HKU("ps",e.m||0,u,g.home,g.away)<(kind==="goal"?0.06:0.006); if(ps){ plan="so"; W=[[0.5,0.5],[0.7,0.5+(r()-0.5)*0.25],[0.86,0.5+(r()-0.5)*0.14]] }
    let own=0, tip=0, lookK=""; if(V44&&plan!=="so"&&plan!=="en"){ const q=mulberry32(strHash("look|"+(e.m||0)+"|"+u+"|"+attSide+"|"+tm)>>>0), A=e.cp?{rush:["wide","drop","trail"],cycle:["behind","wrap","walk"],point:["point","tip","dd","jam"],pp:["seam","bump","umb"]}[e.cp]:hkLooks(T,!!e.pp), K=HK_LOOK[lookK=A[Math.floor(q()*A.length)%A.length]], up=q()<0.5;
      W=K[0].map(([a,y],i,Z)=>{ const z=i===Z.length-1?0.6:1, y1=y+(q()-0.5)*0.1*z; return [Math.min(0.97,a+(a>0.92?0:(q()-0.5)*0.04*z)),Math.max(0.05,Math.min(0.95,up?y1:1-y1))] }); own=K[1]; tip=K[2]; plan=K[3] }
    // round 104: a side short a man (a penalty in the last two minutes) has no sixth skater on the ice
    const penA=e.so?null:hkShort(L,attSide,e.m||0), penD=e.so?null:hkShort(L,attSide==="home"?"away":"home",e.m||0), ot=hkOT(d);
    const nA=ot?(penA?2:penD?1:2):penA?hkShortN(L,attSide,e.m||0):0, nD=ot?(penD?2:penA?1:2):penD?hkShortN(L,attSide==="home"?"away":"home",e.m||0):e.pp?1:0, shortA=nA>0, OA=hpOut(nA);
    let sIdx=UNIT[unit]||3; const sWas=sIdx; if(OA.has(sIdx))sIdx=sIdx===5?4:1;
    const rec=W.map((w,i)=>{ if(i>=W.length-1-own||plan==="so")return sIdx;   // a shoot-out: one man carries it all the way
 let b=3,bd=9; for(let k=1;k<6;k++){ if(k===sIdx||OA.has(k))continue; const p=ATT[k], dd=Math.hypot(p[0]-w[0],p[1]-w[1]); if(dd<bd){bd=dd;b=k} } return b });
    const end=kind==="goal"?[GOAL+0.012,net[0]+r()*(net[1]-net[0])]:[GOAL-0.012,0.5+(r()-0.5)*0.05];
    /* the words say off the post, so it goes in off the post (Ian: "It says the goal went off the post but in the replay it did not") */
    const post=kind==="goal"&&/off the post/.test(T)?[GOAL-0.002,end[1]>0.5?0.5335:0.4665]:null; if(post){ end[0]=GOAL+0.014; end[1]=0.5+(end[1]>0.5?0.006:-0.006) }
    const inks=hlKits(g.home,g.away).map(k=>k.fill); const gks=hlFar(["#111318","#E8F56B","#C9A0FF","#FF9F43"],inks);
    const nm=shooter?String(shooter).split(" ").slice(-1)[0]:"";
    // round 67: numbers on every man and a key under the rink; slots G, D, D, C, LW, RW are roster places 5, 3, 4, 0, 1, 2
    // the goalie in net is the one playing (round 71: the backup once he's in, or when he started)
    const gIn=sd=>!!((d.gIn&&d.gIn[sd])||(L.drives[0]&&L.drives[0].bk&&L.drives[0].bk[sd]));
    const shift=(team,grp,salt)=>{ if(hkDeep(SEA.roster&&SEA.roster[team]))return hkLineAt(team,grp,(((u*37+(e.m||0)*11+salt)%100)+0.5)/100);   // engine 28: the lines by their ice
      const dep=typeof deployOf==="function"?deployOf(SEA,team):{}, k=dep[grp]||"bal", b=typeof DEPLOY!=="undefined"&&DEPLOY[grp]&&DEPLOY[grp].opts[k]?DEPLOY[grp].opts[k].b:0.3;
      return (((u*37+(e.m||0)*11+salt)%100)+0.5)/100<(1-b)?0:1 };   // first unit about its share of the ice
    const pickLine=(team,grp,a,b,salt)=>{ const la=lineOf(a), lb=lineOf(b), want=x=>x>=0&&(grp==="f"?posOf(x)<3:posOf(x)>=3&&posOf(x)<5);
      return want(a)?la:want(b)?lb:shift(team,grp,salt) };
    const fL=GN&&GN.depth?1:pickLine(tm,"f",si,ai,3), dL=pickLine(tm,"d",si,ai,7);
    // round 97: a hurt man isn't on the ice (Grokbot: an injured player drawn in a clip; 144 of 900 clips in 33 games named
    // one, most often a hurt starting goalie): his line-mate at the spot instead, the backup in net
    const hurtOf=team=>new Set(SEA.talent&&SEA.talent.inj&&SEA.talent.inj[team]?SEA.talent.active(team).map(x=>x.idx):[]);
    // review round: the scorer and his assist played in this game, so a later injury never takes them off the ice when an old
    // game is watched again (hk-lines: 7 of 240 goals drew a line-mate shooting after the scorer was hurt weeks later)
    const H0=hurtOf(tm), bkOf=i=>typeof BK==="function"?BK(i):i+nP; if(GN){ H0.delete(si); H0.delete(ai) } else if(NS)H0.delete(si);
    const pickAt=(R,H,i,l)=>{ if(hkDeep(R))return hkAt(R,H,i,l); const j=l?bkOf(i):i, o=l?i:bkOf(i); return R[j]&&!H.has(j)?j:R[o]&&!H.has(o)?o:R[j]?j:i };
    const at=(i,l)=>pickAt(R0,H0,i,l);   // a man missing or hurt: the other line's
    const slots=sd=>{ const team=sd==="home"?g.home:g.away, H=hurtOf(team); return [V44?hkNetIdx(g,L.drives,d,sd,L):(gIn(sd)||H.has(5))&&typeof BK==="function"?BK(5):5,3,4,0,1,2] };   // engine 44: the man the box credits
    const defSide=attSide==="home"?"away":"home", opp=attSide==="home"?g.away:g.home;
    const SL=[slots(attSide)[0],at(3,dL),at(4,dL),at(0,fL),at(1,fL),at(2,fL)];
    if(sWas!==sIdx){ [SL[sIdx],SL[sWas]]=[SL[sWas],SL[sIdx]] }   // the shooter's dot is his: short a man, the right wing shoots from the left wing's place
    if(penA){ const o=hkOffender(tm,penA), j=SL.indexOf(o); if(j>0&&j!==5&&j!==sIdx){ [SL[j],SL[5]]=[SL[5],SL[j]] } }   // the man in the box isn't out there
    // the assist from the other line: he's out there too (a shift on the change), at his own place if the scorer isn't
    // in it, else beside him
    if(GN&&ai>=0&&!GN.depth&&SL.indexOf(ai)<0&&posOf(ai)<5){ const own=[3,4,5,1,2][posOf(ai)], grp=posOf(ai)<3?[3,4,5]:[1,2], shot=sIdx;
      const k=own!==shot?own:grp.find(x=>x!==shot); if(k!=null)SL[k]=ai }
    const Ro=(SEA.roster&&SEA.roster[opp])||[], HO=hurtOf(opp), atO=(i,l)=>pickAt(Ro,HO,i,l), oF=shift(opp,"f",13), oD=shift(opp,"d",19);
    const DL=[slots(defSide)[0],atO(3,oD),atO(4,oD),atO(0,oF),atO(1,oF),atO(2,oF)];
    if(penD){ const o=hkOffender(opp,penD), j=DL.indexOf(o); if(j>0&&j!==5){ [DL[j],DL[5]]=[DL[5],DL[j]] } const e2=nD>1&&!ot?hkPen2(L,attSide==="home"?"away":"home",e.m||0):null, j2=e2?DL.indexOf(hkOffender(opp,e2)):-1; if(j2>0&&j2!==5&&j2!==2){ [DL[j2],DL[2]]=[DL[2],DL[j2]] } }
    const an=hlNamed(tm,SL), dn=hlNamed(opp,DL), kits=hlKits(g.home,g.away);
    const sk=V44&&!e.so&&!e.en?hkShotKind({goal:kind==="goal",T,W,own,tip,look:lookK,code:kind==="goal"?null:HK_SAVE44[hkSaveCode(Ro[DL[0]],shooter,u,g)][0],p:R0[si],pp:!!e.pp,key:(e.m||0)+"|"+u+"|"+shooter+"|"+g.home}):null;
    let said=""; if(V44&&kind==="save"&&!e.so){ said=hkSaveText44(Ro[DL[0]],shooter,u,g); text=hkStopSay(sk,HK_SAVE44[hkSaveCode(Ro[DL[0]],shooter,u,g)][0],surnameIn(shooter,g),Ro[DL[0]]?surnameIn(Ro[DL[0]].n,g):"the goalie",W,(e.m||0)+"|"+u+"|"+shooter+"|"+g.home) }
    if(GN&&GN.depth){ an[3]=an[4]=an[5]=null }   // the fourth line: the roster doesn't carry them
    // the assist is the pass before the shot, when he's out there
    if(GN&&ai>=0&&rec.length>=2&&plan!=="so"){ let aSlot=SL.indexOf(ai)>0?SL.indexOf(ai):[3,4,5,1,2][posOf(ai)];   // round 104: where he is (the slots can swap)
      if(OA.has(aSlot)){ const o=nA<=1?(sIdx===4?3:4):[3,4,1].find(x=>x!==sIdx&&!OA.has(x)); [an[o],an[aSlot]]=[an[aSlot],an[o]]; [SL[o],SL[aSlot]]=[SL[aSlot],SL[o]]; aSlot=o }   // short a man: the assist from the man who's out there
      if(aSlot!=null&&aSlot!==sIdx&&rec.length>own+1)rec[rec.length-2-own]=aSlot }
    /* whose net is empty (31 December 2026; Muse: "the pulled goalie still labelled on ice"): the side a man up at the end has no goalie on the ice, in the picture or in the names under it */
    const outA=!e.so&&!e.en&&(!!e.extra||(()=>{ let o=false; for(const q of d.ev||[]){ if(q===e||q.m>=(e.m||0)&&(d.ev||[]).indexOf(e)<0)break; if(q.side===attSide&&q.k==="pull")o=true; if(q.side===attSide&&q.k==="gback")o=false } return o })()), outD=!!e.en;
    const OD=hpOut(nD), legend=[{team:tm,kit:kits[attSide==="home"?0:1],list:an.filter((x,i)=>x&&!(ot&&OA.has(i))&&!(outA&&!i))},{team:opp,kit:kits[attSide==="home"?1:0],list:dn.filter((x,i)=>x&&!(ot&&OD.has(i))&&!(outD&&!i))}];
    const gno=kind==="goal"&&!e.so?hlGoalNo(L,e,x=>{ const N=hkGoalNames(x.side==="home"?g.home:g.away,x); return N.depth?null:N.n }):0;
    return {ps,sk,said,outA,look:lookK,shortA,shortD:!!penD||!!e.pp,nA,nD,ot,who:shooter,gno,an,dn,legend:e.so?null:legend,kind,so:!!e.so,e,tm,home:attSide==="home",W,rec,own,tip,end,post,nm,text:e.so?"":text,plan,m:e.m,base:kind==="goal"&&!e.so?HK_CEL_BASE:3200,inks,gk:gks,en:!!e.en,pp:!!e.pp,/* round 163 (Muse: "a power-play goal is timestamped before the penalty"). The engine decides a power play by WHOLE
        minutes (Math.floor in 50_game.js), while the clock drawn over the play adds a sub-minute offset invented from
        each event's own seed. So a goal and the penalty that justified it can share a minute and be drawn out of
        order: measured, 6 of 38 and 7 of 47 power-play goals were shown AHEAD of their own penalty. This carries the
        penalty's drawn time so the clock can hold the goal behind it. Display only: no stored value changes, so
        careers that already exist are corrected too. */
        ppAt:(e.k==="goal"&&e.pp&&penD&&penD.m!=null)?penD.m+((penD.u!=null?penD.u:50)%60)/60:null};
  }
  // the home side attacks left: flip the attack frame for it
  /* the teams change ends every period (1 January 2027, Ian: "Yes, in every sport that does"): the home side starts at the end its own bench is by, and is there again in the third. A passage is worked out as it always
     was, home to the left, and turned round as it is drawn. hkRev: is this minute of the game turned */
  const hkRev=(m,x)=>typeof ENDS_OFF==="undefined"&&!x&&m!=null&&Math.floor(m/20)!==1&&m<60, hkRevC=c=>hkRev(c.m,c.so||c.otSv||c.ot);
  const P=(W,H,c,a,y)=>{ const lh=!!c.home!==hkRevC(c), X=lh?1-a:a, Y=lh?1-y:y; return [W*PADX+X*W*(1-2*PADX), H*PADY+Y*H*(1-2*PADY)] };
  function pitch(x,W,H){
    // the arena in the dark, the boards, then the ice: a cold sheen, skate marks, the lines and circles under it
    const bg=x.createLinearGradient(0,0,0,H); bg.addColorStop(0,"#151A24"); bg.addColorStop(1,"#0D1118"); x.fillStyle=bg; x.fillRect(0,0,W,H);
    const L=W*PADX, T=H*PADY, w=W*(1-2*PADX), h=H*(1-2*PADY), rr=h*0.28;
    const rink=(o)=>{ const l=L-o, t=T-o, ww=w+2*o, hh=h+2*o, r=rr+o; x.beginPath(); x.moveTo(l+r,t); x.lineTo(l+ww-r,t); x.quadraticCurveTo(l+ww,t,l+ww,t+r); x.lineTo(l+ww,t+hh-r);
      x.quadraticCurveTo(l+ww,t+hh,l+ww-r,t+hh); x.lineTo(l+r,t+hh); x.quadraticCurveTo(l,t+hh,l,t+hh-r); x.lineTo(l,t+r); x.quadraticCurveTo(l,t,l+r,t); x.closePath() };
    rink(Math.max(3,W/160)); x.fillStyle="#D9E1E8"; x.fill(); x.strokeStyle="#5F6B78"; x.lineWidth=1; x.stroke();
    x.save(); rink(0); x.clip();
    const ice=x.createRadialGradient(L+w/2,T+h/2,h*0.1,L+w/2,T+h/2,w*0.62); ice.addColorStop(0,"#F7FBFE"); ice.addColorStop(1,"#DCE8F1"); x.fillStyle=ice; x.fillRect(L,T,w,h);
    // skate marks: long faint arcs, from a seed
    { const r=mulberry32(5), pt=typeof M3!=="undefined"&&M3.paint; x.lineWidth=pt?0.16:0.5; for(let k=0;k<(pt?420:70);k++){ const cx=L+r()*w, cy=T+r()*h, R=h*(0.2+r()*0.8), a=r()*Math.PI*2;
      x.beginPath(); x.arc(cx,cy,R,a,a+0.25+r()*0.5); x.strokeStyle=`rgba(120,140,160,${0.05+r()*0.08})`; x.stroke() } }
    hlSpeckle(x,L,T,w,h,Math.round(w*h/60),9,0.04);
    const vl=(fx,col,lw)=>{ x.fillStyle=col; x.fillRect(L+fx*w-lw/2,T,lw,h) };
    const pt=typeof M3!=="undefined"&&M3.paint, lw=pt?w/200:Math.max(2.5,w/110), th=pt?0.22:0.35;   /* on the 3D ice the lines are the rule book's: a foot wide, the thin ones two inches or so. The flat rink keeps its bolder ones */
    /* the lines are where the men, the linesmen and a real rink have them, 25 feet from the middle: painted at .35 and .65 they were five feet too deep, and men who were onside by the play stood offside on the ice (1 January 2027) */ vl(0.375,"rgba(36,92,170,.88)",lw); vl(0.625,"rgba(36,92,170,.88)",lw); vl(0.5,"rgba(200,30,45,.85)",lw);
    // the centre line's notches, as the NHL paints it
    x.fillStyle="rgba(255,255,255,.7)"; for(let yy=T;yy<T+h;yy+=lw*2.4)x.fillRect(L+w/2-lw*0.12,yy,lw*0.24,lw*1.1);
    vl(GOAL,"rgba(200,30,45,.8)",Math.max(pt?0.5:1,lw*th)); vl(1-GOAL,"rgba(200,30,45,.8)",Math.max(pt?0.5:1,lw*th));
    const ring=(cx,cy,R,col)=>{ x.beginPath(); x.arc(cx,cy,R,0,Math.PI*2); x.strokeStyle=col; x.lineWidth=Math.max(pt?0.5:1,lw*th); x.stroke() };
    const dot=(cx,cy,R,col)=>{ x.beginPath(); x.arc(cx,cy,R,0,Math.PI*2); x.fillStyle=col; x.fill() };
    ring(L+w/2,T+h/2,h*(pt?0.176:0.13),"rgba(36,92,170,.85)"); dot(L+w/2,T+h/2,lw*0.5,"rgba(36,92,170,.9)");
    // the end-zone circles with their hash marks, and the neutral-zone dots
    [0.19,0.81].forEach(fx=>[0.24,0.76].forEach(fy=>{ const cx=L+fx*w, cy=T+fy*h, R=h*0.17; ring(cx,cy,R,"rgba(200,30,45,.75)"); dot(cx,cy,lw*(pt?1:0.7),"rgba(200,30,45,.85)");
      x.strokeStyle="rgba(200,30,45,.75)"; [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sy])=>{ x.beginPath(); x.moveTo(cx+sx*R*0.28,cy+sy*R*0.92); x.lineTo(cx+sx*R*0.28,cy+sy*R*1.15); x.stroke() }) }));
    [0.39,0.61].forEach(fx=>[0.24,0.76].forEach(fy=>dot(L+fx*w,T+fy*h,lw*(pt?1:0.6),"rgba(200,30,45,.85)")));
    // the creases and the nets
    [[GOAL,1],[1-GOAL,-1]].forEach(([gx,sd])=>{ const cx=L+gx*w, cy=T+h/2;
      x.beginPath(); x.moveTo(cx,cy-h*0.07); x.arc(cx,cy,h*0.07,sd>0?-Math.PI/2:Math.PI/2,sd>0?Math.PI/2:Math.PI*1.5,true); x.closePath();
      x.fillStyle="rgba(110,175,230,.55)"; x.fill(); x.strokeStyle="rgba(200,30,45,.8)"; x.lineWidth=1; x.stroke();
      hlNet(x,cx,T+h*net[0],T+h*net[1],w*0.018,sd); x.strokeStyle="#D7263D"; x.lineWidth=2; x.beginPath(); x.moveTo(cx,T+h*net[0]); x.lineTo(cx+w*0.018*sd,T+h*net[0]); x.lineTo(cx+w*0.018*sd,T+h*net[1]); x.lineTo(cx,T+h*net[1]); x.stroke() });
    // the glass's shadow on the ice along the boards
    const sg=x.createLinearGradient(0,T,0,T+h*0.06); sg.addColorStop(0,"rgba(30,40,55,.18)"); sg.addColorStop(1,"rgba(30,40,55,0)"); x.fillStyle=sg; x.fillRect(L,T,w,h*0.06);
    x.restore();
    rink(0); x.strokeStyle="#F5C342"; x.lineWidth=Math.max(1.5,W/400); x.stroke();   // the kick plate
  }
  /* ---- the full match (round 98: "watch it, not read it"; soccer's since round 68) ----
     Between the moments the ice keeps playing: the puck moved about by the side that has it, shared as the engine's balance
     of play for the stretch has it (its drive's mom), never into the slot and never a shot; each side's five keeps its
     shape around the puck, the goalies square to it. Every real moment still plays as its own clip. Drawn from the clock,
     not stored. */
  function ambient(x,W,H){
    /* round 99 (Ian: "never seeing any skating down the ice or passing; everything in the final third"): whole-rink
       possessions. Each one: a breakout from behind its own net (the D up the boards to a winger), the carry up the ice
       with the puck on his stick and his line skating with him, the entry over the blue line, a cycle of passes low and
       to the points, then the puck is lost (a stick check, a dump, a clear) and the other five break out the other way.
       Which side has it follows the stretch's balance of play (mom). The checkers back-check between the puck and their
       net, the goalies square to it. Never a shot: every shot is a real one, played as its own clip. */
    if(typeof live==="undefined"||!live||live.done||!live.g)return;
    const g=live.g, last=live.drives[live.drives.length-1], mom=last&&typeof last.mom==="number"?last.mom:0.5;
    const now=Date.now(), seedB=((live.step||0)*7919+live.drives.length*131+3)>>>0, PD=9000;
    const rnd=(k,j)=>((strHash(seedB+"|"+k+"|"+j)>>>0)%10000)/10000;
    // one possession's puck path in the frame of the side with it (a: 0 its own goal line end, 1 the end it attacks)
    const plan=k=>{ const home=rnd(k,0)<mom, sd=rnd(k,1)<0.5?0.14:0.86, os=1-sd, ent=rnd(k,2)<0.35;   // ent: dump it in
      // [time 0-1, a, y, who has it (index in the five: 0 D, 1 D, 2 C, 3 W strong side, 4 W weak side), pass?]
      const P0=[[0,0.07,0.5,0,0],[0.08,0.1,sd*0.6+0.2,0,0],[0.14,0.27,sd,3,1],[0.22,0.34,sd*0.85+0.075,3,0],[0.3,0.44,0.5+(sd-0.5)*0.4,2,1],
        [0.42,0.62,0.5+(os-0.5)*0.3,2,0],[0.5,ent?0.9:0.72,ent?sd:0.5+(os-0.5)*0.55,ent?3:4,ent?1:0],[0.6,0.86,os*0.9+0.05,4,ent?0:1],
        [0.68,0.68,os*0.7+0.15,1,1],[0.76,0.68,sd*0.7+0.15,0,1],[0.84,0.85,sd*0.9+0.05,3,1],[0.92,0.8,0.5+(sd-0.5)*0.3,2,1],[1,0.92,0.5+(sd-0.5)*0.2,2,0]];   // lost deep in their end, where the other five break out from
      return {home,sd,os,P:P0} };
    const at=T=>{ const k=Math.floor(T/PD), f=(T-k*PD)/PD, pl=plan(k); let i=0; while(i<pl.P.length-2&&pl.P[i+1][0]<=f)i++;
      const A=pl.P[i], B=pl.P[i+1], u=(f-A[0])/Math.max(1e-6,B[0]-A[0]), pass=B[4]===1, e=pass?Math.min(1,u*1.6):hlEase(u);
      return {k,f,pl,a:hlLerp(A[1],B[1],e),y:hlLerp(A[2],B[2],e),who:pass&&u<0.62?-1:(pass?B[3]:A[3]),toWho:B[3],pass,u} };
    // the five with the puck, around it: the man with it on it, the rest in lanes ahead or trailing
    const five=s=>{ const a=s.a, y=s.y, sd=s.pl.sd, os=s.pl.os, lane=v=>0.5+(v-0.5)*0.92;
      const P=[[Math.max(0.06,a-0.22),lane(0.32)],[Math.max(0.06,a-0.2),lane(0.68)],[Math.min(0.9,a+0.04),0.5+(y-0.5)*0.4],[Math.min(0.92,a+0.07),lane(sd*0.9+0.05)],[Math.min(0.92,a+0.1),lane(os*0.85+0.075)]];
      if(a>0.66){ P[0]=[0.66,lane(0.3)]; P[1]=[0.66,lane(0.7)]; P[2]=[0.8,0.5+(y-0.5)*0.3]; P[3]=[0.86,lane(sd*0.85+0.075)]; P[4]=[0.84,lane(os*0.75+0.125)] }   // set up in their end: the D at the points
      if(s.who>=0)P[s.who]=[a-0.012,y]; else { const t=s.pl.P, nx=t.find(q=>q[0]>s.f); if(nx)P[nx[3]]=[hlLerp(P[nx[3]][0],nx[1],0.7),hlLerp(P[nx[3]][1],nx[2],0.7)] }   // a pass: the man it's going to moves to meet it
      return P };
    // their five: between the puck and their own net (at 1 in this frame), tighter as it comes in
    const chk=s=>{ const a=s.a, y=s.y, d=Math.min(1,Math.max(0,(a-0.3)/0.5)), back=hlLerp(0.5,0.9,d);
      return [[Math.min(0.97,back+0.03),0.5+(y-0.5)*0.35-0.1],[Math.min(0.97,back+0.03),0.5+(y-0.5)*0.35+0.1],[Math.min(0.95,a+0.05),hlLerp(0.5,y,0.6)],[Math.min(0.93,back-0.07),0.24+(y-0.5)*0.2],[Math.min(0.93,back-0.07),0.76+(y-0.5)*0.2]] };
    const lag=fn=>{ const o=[[0,0],[0,0],[0,0],[0,0],[0,0]]; [0,90,180,270].forEach((dt,q)=>{ const w=4-q, s=at(now-dt), side=s.pl.home, P=fn(s);
        P.forEach((p,i)=>{ const X=side?1-p[0]:p[0], Y=side?1-p[1]:p[1]; o[i][0]+=X*w; o[i][1]+=Y*w }) }); return o.map(p=>[p[0]/10,p[1]/10]) };   // rink frame, smoothed
    const s=at(now), home=s.pl.home, kits=hlKits(g.home,g.away), r=Math.max(5,W/80), gks=hlFar(["#111318","#E8F56B","#C9A0FF","#FF9F43"],kits.map(k=>k.fill));
    const rv=hkRev(live.drives.length*5), RP=(X,Y)=>{ const sideF={home:rv}; return P(W,H,sideF,X,Y) };   // rink frame straight to the screen (home attacks left: X is already in rink terms)
    const puckX=home?1-s.a:s.a, puckY=home?1-s.y:s.y; let [qx,qy]=RP(puckX,puckY);
    const A5=lag(five), C5=lag(chk), ka=kits[home?0:1], kc=kits[home?1:0];
    // the goalies: on their lines, square to the puck
    [[GOAL,0],[1-GOAL,1]].forEach(([gx,ti],j)=>{ const [px,py]=RP(gx,0.5+(puckY-0.5)*0.12); hlPlayer(x,px,py,r,M3.rec?kits[ti]:hlKit("",gks[ti]),{gk:1,dir:Math.atan2(qy-py,qx-px)}) });
    // round 100 (Grokbot: "some frames still show unnamed dots"): every skater by number and name. The five out there
    // change by possession, the second unit about a third of them; a hurt man's line-mate takes his place
    const nP=typeof POS!=="undefined"?POS.length:6, bkI=i=>typeof BK==="function"?BK(i):i+nP;
    const fiveOf=(team,k,salt)=>{ const R=(SEA.roster&&SEA.roster[team])||[], H=new Set(SEA.talent&&SEA.talent.inj&&SEA.talent.inj[team]?SEA.talent.active(team).map(q=>q.idx):[]);
      const l=((k*7+salt)%3)===2?1:0, pk=i=>{ const j=l?bkI(i):i, o=l?i:bkI(i); return R[j]&&!H.has(j)?j:R[o]&&!H.has(o)?o:j };
      return hlNamed(team,[pk(3),pk(4),pk(0),pk(1),pk(2)]) };
    const aT=home?g.home:g.away, cT=home?g.away:g.home, ck=(s.k||0)+"|"+aT;
    const NM=ambient._n=ambient._n&&ambient._n.k===ck&&ambient._n.L===live?ambient._n:{k:ck,L:live,a:fiveOf(aT,s.k||0,1),c:fiveOf(cT,s.k||0,2)};
    const lab=q=>q?{num:q[0],sub:q[1]}:{};
    C5.forEach((p,i)=>{ const [px,py]=RP(p[0],p[1]); hlPlayer(x,px,py,r,kc,Object.assign({dir:Math.atan2(qy-py,qx-px)},lab(NM.c[i]))) });
    A5.forEach((p,i)=>{ let [px,py]=RP(p[0],p[1]); const on=s.who===i;
      if(on){ const back=home!==rv?1:-1; px=qx+back*r*1.2; py=qy+Math.sin(now/110)*r*0.25 }   // on his stick, worked side to side
      hlPlayer(x,px,py,r,ka,Object.assign({dir:on?(home!==rv?Math.PI:0):Math.atan2(qy-py,qx-px)},lab(NM.a[i]))) });
    if(s.who>=0){ qy+=Math.sin(now/110)*r*0.45 }   // stickhandling: the puck moves on his blade
    hlBall(x,qx,qy,r*0.5,0,null,{kind:"puck"});
    const Hd=hlHeld(), hs=Hd?Hd.h:live.eng.h, as=Hd?Hd.a:live.eng.a, m=Math.min(60,live.drives.length*5);
    m3Hint({ice:m}); hlBug(x,W,H,{home:g.home,away:g.away,hs:hs,as:as,hk:kits[0],ak:kits[1],clock:(Hd&&Hd.clock)||hkClk(m,!live.drives.some(d=>d.seg>=SEGS))});   // round 100: the header's clock when it holds one (it read 6', the rink 10')
  }
  function idle(x,W,H){ if(typeof live!=="undefined"&&live&&live.pb&&live.pb.d&&!live.done&&typeof hlEvDraw==="function"){ hlEvDraw(x,W,H); return }
    if(typeof hlAmbOn==="function"?hlAmbOn():typeof hlMode==="function"&&hlMode()==="full")ambient(x,W,H) }   // round 67: nothing until something happens, unless you asked for the full match
  /* ---- round 104: the full match, touch by touch (soccer's since round 103). Between the shots, each side's own numbers
     for the stretch are played (d.T, the tells, less the stretch before: the giveaways it forced in their zone, the zone
     entries it killed, the shifts it cycled below their goal line, so the read's numbers are what you saw); each penalty
     at its minute, the side short a man on the ice for its two minutes; whistles (icing, offside, a goalie freezing it)
     and faceoffs after them; hits at the league's rate. Each move is passed between the men on the ice, the lines
     changing every shift by the club's deployment (the first unit its share), every man named. Each move picks up where
     the last ended and the one before a shot ends where the shot's own move begins, on the shot's first man in his own
     number. Drawn from the stretch and how far through it the clock is (d, f): the same frame however it's reached.
     No game dice. */
  const HP_RATE={icing:0.35,off:0.3,hit:1.8,freeze:0.4,blk:1.15,wide:0.95};   // round 121: blocked and wide shot attempts a side in five minutes (NHL: about 14 and 11.5 a team a game)
  // a side's icings, offsides and hits in five minutes (NHL: about 4, 3.5, 22 a game); share of saves the goalie freezes
  /* round 122 (Ian: "do whatever is most realistic to view"): the skaters' shapes follow the puck over its last 2.1 s,
   about a second behind it on average (10 samples, 0.72 s, before; 20 in round 122, 26 in round 125: the real NHL's
   rosters, engine 37, read 12.1% held back at 20 on sc-motion's game, 11.1% at 26): a change of possession turns them round as skaters
   turn, not in a snap they couldn't skate (sc-motion hockey 12.2% held back to 10.9%, band 12%) */
const HP_WIN=Array.from({length:26},(_,q)=>q);
const HP34=()=>typeof ENGINE_V==="undefined"||ENGINE_V>=34;
  const HKSG=2200;   /* how long the referee is on the screen with his sign for a penalty */
  const HP_POS=["the goalie","the defenceman","the defenceman","the centre","the left wing","the right wing"];
  // the six on the ice for a side and a shift (roster places, by slot: G, D, D, C, LW, RW), as the clips pick them
  function hpSix(L,d,sd,fL,dL,off){ const g=L.g, team=sd==="home"?g.home:g.away, R=(SEA.roster&&SEA.roster[team])||[], nP=POS.length, bk=i=>typeof BK==="function"?BK(i):i+nP;
    const H=new Set(SEA.talent&&SEA.talent.inj&&SEA.talent.inj[team]?SEA.talent.active(team).map(x=>x.idx):[]);
    const pick=(i,l)=>{ if(hkDeep(R))return hkAt(R,H,i,l); const j=l?bk(i):i, o=l?i:bk(i); return R[j]&&!H.has(j)?j:R[o]&&!H.has(o)?o:R[j]?j:i };
    const gIn=!!((d.gIn&&d.gIn[sd])||(L.drives[0]&&L.drives[0].bk&&L.drives[0].bk[sd]));
    const gk=hkV44()?hkNetIdx(g,L.drives,d,sd,L):(gIn||H.has(5))&&typeof BK==="function"?BK(5):5, idx=[gk,pick(3,dL),pick(4,dL),pick(0,fL),pick(1,fL),pick(2,fL)];
    if(off!=null&&off>=0){ const j=idx.indexOf(off); if(j>0&&j!==5)[idx[j],idx[5]]=[idx[5],idx[j]] }   // the man in the box takes the empty sixth place
    return {idx,an:hlNamed(team,idx)} }
  const HK_WOP=0.05, HK_WBP=0.12, HK_NOF=0.06;
  const hpWho=(S,s)=>S&&S.an&&S.an[s]?S.an[s][1]:HP_POS[s];
  // where the six stand for a puck at (a,y) in the frame of the side with it (0 its own end), the other side between it and its net
  let hpSys=null;   /* the two sides' systems in the stretch on the picture, home first */
  function hpSysOf(L,d){ const e=d&&d._sys||(L&&L.eng&&L.eng.S&&L.eng.S.home?[L.eng.S.home.sys,L.eng.S.away.sys]:null); hpSys=hpDraw.plain?null:e; hpWay=hpSys&&hpDraw.plan!==0?hpWayOf(L,d):null; return hpSys }
  /* your instruction, as the men stand it (25 December 2026, Muse: "an instruction visibly changes the shape within one possession"; measured, the three plans stood the men in the same places to a point). Clog it up and
     Lock it down set the 1-3-1 off the puck and hold a man back on it; Skate with them and Pour it on send two in and bring the line up. Yours alone: theirs shows their own system, which is yours to read */
  let hpWay=null;
  function hpWayOf(L,d){ if(!L||!L.g)return null; const di=d&&L.drives?L.drives.indexOf(d):(L.drives||[]).length, my=L.h2h?null:typeof S!=="undefined"&&S?S.myTeam:null; return ["home","away"].map((sd,i)=>{ if(my&&L.g[sd]!==my)return null; let v=L.args?L.args[i+2]:null; (L.pm||[]).forEach(x=>{ if(x[1]===sd&&x[0]<=Math.max(0,di)&&!/^(sub|act):/.test(String(x[2])))v=x[2] }); return v==="aggressive"||v==="sit"?"trap":v==="safe"||v==="push"?"forecheck":null }) }
  function hpShape(a,y,s,re){ if(HP34()&&!hpDraw.old)return hkShape(a,y,hpSys&&s!=null?(hpWay&&hpWay[s])||hpSys[s]:null,hpSys&&s!=null?(hpWay&&hpWay[1-s])||hpSys[1-s]:null,re); const lane=v=>0.5+(v-0.5)*(typeof ENGINE_V!=="undefined"&&ENGINE_V>=34?1.06:0.92);   // round 121: the wide men nearer the boards
    let A=[[0.08,0.5+(y-0.5)*0.1],[Math.max(0.06,a-0.2),lane(0.32)],[Math.max(0.06,a-0.18),lane(0.68)],[Math.min(0.9,a+0.03),0.5+(y-0.5)*0.45],[Math.min(0.92,a+0.07),lane(0.18+(y-0.5)*0.25)],[Math.min(0.92,a+0.07),lane(0.82+(y-0.5)*0.25)]];
    if(a>0.66){ A[1]=[0.67,lane(0.3)]; A[2]=[0.67,lane(0.7)]; A[3]=[0.8,0.5+(y-0.5)*0.35]; A[4]=[0.86,lane(0.22+(y-0.5)*0.4)]; A[5]=[0.86,lane(0.78+(y-0.5)*0.4)] }
    const d=Math.min(1,Math.max(0,(a-0.3)/0.5)), back=hlLerp(0.55,0.9,d);
    let D=[[0.92,0.5+(y-0.5)*0.12],[Math.min(0.97,back+0.03),0.5+(y-0.5)*0.35-0.1],[Math.min(0.97,back+0.03),0.5+(y-0.5)*0.35+0.1],[Math.min(0.95,a+0.06),hlLerp(0.5,y,0.6)],[Math.min(0.93,back-0.08),0.24+(y-0.5)*0.2],[Math.min(0.93,back-0.08),0.76+(y-0.5)*0.2]];
    // round 108 (engine 22): deep in its own end the side with the puck breaks out (wingers up the boards, the centre low
    // in support, the D in the corners), and the other side forechecks it (one on the puck, two high, the D at the blue
    // line) where it stood back at centre ice and let them out
    if(typeof ENGINE_V==="undefined"||ENGINE_V>=22){ const fc=Math.max(0,Math.min(1,(0.42-a)/0.22)), bl=(P,Q)=>P.map((p,i)=>i&&Q[i]?[hlLerp(p[0],Q[i][0],fc),hlLerp(p[1],Q[i][1],fc)]:p);
      if(fc>0){ A=bl(A,[null,[Math.max(0.05,a-0.05),lane(0.28)],[Math.max(0.05,a-0.05),lane(0.72)],[a+0.07,0.5+(y-0.5)*0.4],[a+0.16,0.1],[a+0.16,0.9]]);
        D=bl(D,[null,[Math.max(0.36,a+0.3),0.3],[Math.max(0.36,a+0.3),0.7],[a+0.045,hlLerp(0.5,y,0.9)],[a+0.14,y<0.5?0.32:0.22],[a+0.17,y<0.5?0.78:0.68]]) } }
    return {A,D} }   // both in the attacking side's frame
  const hpNear=(P,a,y,skip,short)=>{ let b=3,bd=9; const O=hpOut(short); for(let k=1;k<6;k++){ if(k===skip||O.has(k))continue; const dd=Math.hypot(P[k][0]-a,P[k][1]-y); if(dd<bd){bd=dd;b=k} } return b };
  function hpAfter(m){ const s=m.side, o=1-s, c=m.c;
    if(m.end==="clip")return c.kind==="goal"?{side:null,kind:"faceoff",zone:"centre"}:((c.e.u||0)%100)<HP_RATE.freeze*100?{side:null,kind:"faceoff",zone:"d",def:o}:{side:o,kind:"won"};
    if(m.end==="icing")return {side:null,kind:"faceoff",zone:"d",def:s}; if(m.end==="off")return {side:null,kind:"faceoff",zone:"n"};
    if(m.end==="pen")return {side:null,kind:"faceoff",zone:"d",def:m.pen};   // the side short a man defends the draw
    if(m.end==="hold")return {side:s,kind:"won"};
    if(m.end==="wide"&&m.oop)return {side:null,kind:"faceoff",zone:"d",def:o};   /* over the glass: dead */
    if(m.end==="wide"&&m.nog)return {side:null,kind:"faceoff",zone:/^(off|gi)$/.test(m.nog)?"n":"d",def:o};   /* in the net, and waved off */
    if(m.end==="wide")return {side:m.wo?o:s,kind:"won"};   // round 121: wide, round the boards to whoever gets there
    return {side:o,kind:"won"} }
  const HK_NOG=11, HK_NOGT=1.5, hkNogOn=()=>typeof HP34==="function"&&HP34(), HK_NOGW={hs:"High stick",kick:"Kicked in",gi:"Goaltender interference",off:"Offside on the way in",wh:"The whistle had gone"};
  function hpPlan(L,d){ hpSysOf(L,d);
    const nD=(L.drives||[]).length; if(d._hp&&d._hp.L===L&&d._hp.n===nD)return d._hp;
    const g=L.g, EP=typeof hlEvPlan==="function"?hlEvPlan(L,d):{clips:[]}, di=(L.drives||[]).indexOf(d), pv=di>0?L.drives[di-1]:null, t0=hkT0(d), SP=hkSpan(d), SK=SP/5;
    const r=mulberry32(strHash("hp|"+g.home+"|"+g.away+"|"+d.seg+"|"+d.sh+"|"+d.sa+(d.lm?"|lm":""))), ri=n=>Math.floor(r()*n), cl=v=>Math.max(0.02,Math.min(0.98,v));
    const pois=lam=>{ const Lx=Math.exp(-lam*SK); let k=0,p=1; do{ k++; p*=r() }while(p>Lx&&k<9); return k-1 };
    const dl=(sd,k)=>{ const a=d.T&&d.T[sd], b=pv&&pv.T&&pv.T[sd]; return a?Math.max(0,Math.round((a[k]||0)-(b?b[k]||0:0))):pois(0.7) };
    const N={}; ["home","away"].forEach(sd=>{ N[sd]={to:dl(sd,"to"),fe:dl(sd,"fe"),cy:dl(sd,"cy"),icing:pois(HP_RATE.icing),off:pois(HP_RATE.off),hit:pois(HP_RATE.hit)}; if(HP34()){ N[sd].blk=pois(HP_RATE.blk); N[sd].wide=pois(HP_RATE.wide) } });
    // the penalties: this stretch's at their minutes; a side is short for two minutes (one from the stretch before can run on)
    const pens=(d.ev||[]).filter(e=>e.k==="pen"&&e.co!==2).map(e=>{ const w=hkPPWin(d,e); return {side:e.side==="home"?0:1,f:Math.max(0.02,(w[0]-t0)/SP-0.012),e:e} });   // called just before the window opens
    const minAt=f=>Math.floor(t0+f*SP+1e-6), penAt=(s,f)=>hkShort(L,s?"away":"home",minAt(f),t0+f*SP), OT=hkOT(d), shortAt=(s,f)=>OT?(penAt(s,f)?2:penAt(1-s,f)?1:2):hkShortN(L,s?"away":"home",minAt(f),t0+f*SP);
    const pullAt=s=>{ const e=(d.ev||[]).find(q=>q.k==="pull"&&q.side===(s?"away":"home")); return e?Math.max(0,(e.m-t0)/SP):2 };   // the goalie comes out for an extra man
    const netOut=(s,f)=>{ const p=pullAt(s); if(f<p)return false; const b=(d.ev||[]).find(q=>q.k==="gback"&&q.side===(s?"away":"home")); return !(b&&f>=Math.max(p,(b.m-t0)/SP)) };   // and goes back when the bench thinks again
    // the shifts: a line change every 45 seconds of play, the first unit its deployment share (the clips' rule)
    const shiftLines=(sd,k)=>{ const team=sd==="home"?g.home:g.away, dep=typeof deployOf==="function"?deployOf(SEA,team):{}, b=grp=>{ const q=dep[grp]||"bal"; return typeof DEPLOY!=="undefined"&&DEPLOY[grp]&&DEPLOY[grp].opts[q]?DEPLOY[grp].opts[q].b:0.3 };
      const h=strHash(team+"|"+d.seg+"|"+k); if(hkDeep(SEA.roster&&SEA.roster[team]))return {fL:hkLineAt(team,"f",((h%100)+0.5)/100), dL:hkLineAt(team,"d",(((h>>>8)%100)+0.5)/100)};   // engine 28: four lines, three pairs on their ice
      return {fL:((h%100)+0.5)/100<(1-b("f"))?0:1, dL:(((h>>>8)%100)+0.5)/100<(1-b("d"))?0:1} };
    const sixAt=(s,f)=>{ const sd=s?"away":"home", k=Math.floor(f*SP*60/45), q=shiftLines(sd,k), pe=penAt(s,f); const z6=hpSix(L,d,sd,q.fL,q.dL,pe?hkOffender(sd==="home"?g.home:g.away,pe):null); return pe&&!OT?hkSit2(L,sd==="home"?g.home:g.away,sd,minAt(f),z6):z6 };
    // the anchors: each shot's move at its clip's minute (on the clip's own men), each penalty at its minute
    const anchors=[]; EP.clips.forEach(c=>{ const s=c.home?0:1, w0=c.W[0]; anchors.push({f:c.f,side:s,end:"clip",c:c,ea:w0[0],ey:w0[1],slot:c.rec[0]}) });
    pens.forEach(p=>{ let text=""; try{ text=hkEventText(g,p.e).text; if(p.e.co){ const e2=(d.ev||[]).find(e=>e.co===2); if(e2)text=`${hkSkater(p.side?g.away:g.home,p.e.u||0)} and ${hkSkater(p.side?g.home:g.away,e2.u||0)} go off together, two minutes each for ${hkPenWhy(p.e)}: four on four` } }catch(er){} anchors.push({f:Math.max(0.02,Math.min(0.97,p.f)),side:1-p.side,end:"pen",pen:p.side,e:p.e,text:text}) });
    anchors.sort((a,b)=>a.f-b.f);
    const fl=[]; [0,1].forEach(s=>{ const n=N[s?"away":"home"], o=N[s?"home":"away"];
      for(let k=0;k<o.to;k++)fl.push({side:s,end:"forced"});   // they forced a giveaway in our zone
      for(let k=0;k<o.fe;k++)fl.push({side:s,end:"killed"});   // they killed our entry
      for(let k=0;k<n.icing;k++)fl.push({side:s,end:"icing"});
      for(let k=0;k<n.off;k++)fl.push({side:s,end:"off"});
      const BW=[]; for(let k=0;k<(n.blk||0);k++)BW.push({side:s,end:"blk"});   // round 121: a shot that a man in front blocks
      for(let k=0;k<(n.wide||0);k++)BW.push({side:s,end:"wide",wo:r()<0.55?1:0});   // and one that misses the net
      const mine=fl.filter(m=>m.side===s), cyc=mine.filter(m=>m.end==="lost"||m.end==="off");
      let c=n.cy; for(let k=0;k<c;k++){ fl.push({side:s,end:r()<0.6||!hpPlan.oldCy?"lost":"icing",cy:1})   /* nobody works it round behind their net and then all the way back over the red line to ice it: twelve of a match's twenty-odd icings were that (31 December 2026) */ }
      /* a cycle that would have lost the puck low ends in the shot instead (blocked or wide), so the stretch doesn't gain
         moves: more moves in five minutes swung the shapes faster than a man skates (sc-motion's cap, 14% held back) */
      BW.forEach(w=>{ const q=fl.find(m=>m.side===s&&m.cy&&m.end==="lost"&&!m.bw); if(q){ q.end=w.end; q.bw=1; if(w.wo!=null)q.wo=w.wo } else fl.push(w) });
      const tgt=SP<2?1:2; for(let k=fl.filter(m=>m.side===s).length+anchors.filter(a=>a.side===s).length;k<tgt;k++)fl.push({side:s,end:"lost"}) });
    // the hits: on a move of the side hit (it keeps the puck or loses it; a hit that loses it is the giveaway already counted)
    const hits=[[],[]]; [0,1].forEach(s=>{ for(let k=0;k<N[s?"away":"home"].hit;k++)hits[s].push(1) });
    for(let i=fl.length-1;i>0;i--){ const j=ri(i+1); [fl[i],fl[j]]=[fl[j],fl[i]] }
    const gaps=[]; let f0=0; anchors.forEach(a=>{ gaps.push({f0:f0,f1:a.f,a:a,m:[]}); f0=a.f }); gaps.push({f0:f0,f1:1,a:null,m:[]});
    const room=gaps.map(q=>Math.max(0.0001,q.f1-q.f0)), tot=room.reduce((s,x)=>s+x,0);
    fl.forEach(m=>{ let x=r()*tot, j=0; while(j<gaps.length-1&&x>room[j]){ x-=room[j]; j++ } gaps[j].m.push(m) });
    /* the call was for a faceoff in one end: the stretch starts with it, and what comes off it is the chance (31 December 2026, Ian: "in the moment it says face off in their end but then never shows the face off") */
    const DZ=!hpPlan.oldDz&&!d.lm&&gaps[0].a&&gaps[0].a.end==="clip"&&gaps[0].a.c.e&&gaps[0].a.c.e.dz?{w:gaps[0].a.side,d:1-gaps[0].a.side}:null, LM=d.lm||DZ;
    const capOf=j=>!j&&DZ?0:!gaps[j].a&&room[j]<0.06?0:Math.max(0,Math.floor(room[j]/(0.03/SK))-(gaps[j].a?1:0));   /* a chance in the last seconds: no new move crammed in behind it */
    for(let j=0;j<gaps.length;j++){ const q=gaps[j], cap=capOf(j);
      while(q.m.length>cap){ const m=q.m.pop(); let k=-1; for(let z=1;z<gaps.length&&k<0;z++){ for(const jj of [j+z,j-z]){ if(jj>=0&&jj<gaps.length&&gaps[jj].m.length<capOf(jj)){ k=jj; break } } } if(k<0){ q.m.push(m); break } gaps[k].m.push(m) } }
    // the start: a faceoff at centre to open each period, else where the stretch before left it
    let ball=LM?{side:LM.w,fo:1,kind:"faceoff",zone:"d",def:LM.d,x:LM.d===1?0.155:0.845,y:d.sh%2?0.24:0.76}:d.seg%4===0?{side:null,kind:"faceoff",zone:"centre",x:0.5,y:0.5}:null;
    if(!ball){ let q=null; try{ q=pv&&pv.seg===d.seg-1?hpPlan(L,pv).last:null }catch(e){} ball=q?Object.assign({},q):{side:r()<0.5?0:1,kind:"won",x:0.5,y:0.5} }
    // a faceoff's winner from the stretch's hash
    /* 25 December: and by the men who take them: the two sides' centers, on their faceoffs */
    const FOP=(()=>{ if(!HP34()||hpPlan.old)return 0.5; try{ const v=tm=>{ const R=SEA.roster[tm], i=POS.findIndex(p=>p.p==="C"), q=[R[i],R[BK(i)]].filter(Boolean).map(p=>attrOf(p).fac).filter(x=>typeof x==="number"); return q.length?q.reduce((a,b)=>a+b,0)/q.length:null }, a=v(g.home), b=v(g.away); return a==null||b==null?0.5:Math.max(0.38,Math.min(0.62,0.5+(a-b)*0.006)) }catch(e){ return 0.5 } })();
    const settle=b=>{ if(b.side==null){ b.side=r()<FOP?0:1; b.fo=1 } return b };
    const seqs=gaps.map(q=>({q,seq:[]}));
    let side=null; { const b=Object.assign({},ball); settle(b); ball=b; side=b.side }
    seqs.forEach(G=>{ const pool=G.q.m.slice();
      const after=m=>{ const a=hpAfter(m); return a.side==null?(r()<FOP?0:1):a.side };
      while(pool.length){ let j=pool.findIndex(m=>m.side===side); if(j<0){ j=0; G.seq.push({side:side,end:"lost"}); side=1-side } const m=pool.splice(j,1)[0]; G.seq.push(m); m.next=after(m); side=m.next }
      if(G.q.a){ if(G.q.a.side!==side){ if(G.q.f1-G.q.f0<0.03*(G.seq.length+2))G.q.a.steal=1; else G.seq.push({side:side,end:"lost",next:1-side}); side=1-side } G.seq.push(G.q.a); G.q.a.next=after(G.q.a); side=G.q.a.next }   // no room for a move of theirs: a takeaway on the spot
      /* the time left after the stretch's last chance is played too (23 December): with no move of its own the man on the puck stood on it for up to half a minute */
      if(!G.q.a&&!G.seq.length&&!hpPlan.old){ const rm=G.q.f1-G.q.f0, n=rm*SK>0.012?Math.max(1,Math.round(rm*SK/0.09)):0; for(let k=0;k<n;k++){ const last=k===n-1; G.seq.push({side:side,end:last?"hold":"lost",next:last?side:1-side}); if(!last)side=1-side } }
      G.seq.forEach(m=>{ if(m.next==null)m.next=1-m.side; m.nT=m.end==="clip"?2+ri(2):2+(r()<0.4?1:0)+(m.cy?2:0)+(m.end==="blk"||m.end==="wide"?1:0) }) });
    const moves=[];
    const toRink=(s,a,y)=>s===0?[1-a,1-y]:[a,y];   // the home side attacks left
    const fromRink=(s,x,y)=>s===0?[1-x,1-y]:[x,y];
    const push=(m,fA,fB)=>{ const s=m.side, short=shortAt(s,fA); if(ball.side!==s){ ball.side=s; ball.by=null; if(!ball.fo)ball.kind="won" } const [sa,sy]=fromRink(s,ball.x,ball.y);
      let sp; if(m.end==="clip")sp=[m.ea,m.ey];
      else if(m.end==="forced")sp=[0.12+r()*0.16,r()<0.5?0.12:0.88];   // lost behind or along our own boards
      else if(m.end==="killed")sp=[0.6+r()*0.06,0.25+r()*0.5];          // stood up at their blue line
      else if(m.end==="hold")sp=[0.42+r()*0.2,0.2+r()*0.6];
      else if(m.ctr)sp=[0.68+r()*0.12,0.25+r()*0.5];   // lost deep, and away they go
      else if(m.end==="icing")sp=[0.3+r()*0.1,0.3+r()*0.4];
      else if(m.end==="off")sp=[0.67,0.3+r()*0.4];
      else if(m.end==="pen")sp=[0.3+r()*0.5,0.2+r()*0.6];
      else if(m.end==="blk")sp=m.cy?[0.84+r()*0.04,0.35+r()*0.3]:[0.68+r()*0.12,0.25+r()*0.5];   // from the point or the high slot, into a man in front (off a cycle, from low)
      else if(m.end==="wide")sp=m.cy?[0.84+r()*0.04,0.3+r()*0.4]:[0.7+r()*0.16,0.2+r()*0.6];
      else sp=m.cy?[0.9,r()<0.5?0.15:0.85]:[0.35+r()*0.45,0.15+r()*0.7];
      const pts=[{x:sa,y:sy,k:ball.fo?"faceoff":ball.kind==="won"?"won":"carry"}];
      const mid=m.nT-1; let cur=[sa,sy];
      if(m.cy){ const sd=sp[1]<0.5?0.12:0.88; pts.push({x:0.94,y:sd,k:"cycle"}); pts.push({x:0.95,y:sd<0.5?0.3:0.7,k:"cycle"}); cur=[0.95,sd<0.5?0.3:0.7] }
      for(let k=pts.length;k<mid;k++){ const t=(k-pts.length+1)/(mid-pts.length+1); pts.push({x:cl(hlLerp(cur[0],sp[0],t)+(r()-0.5)*0.06),y:cl(hlLerp(cur[1],sp[1],t)+(r()-0.5)*0.3),k:"pass"}) }
      if(m.end==="icing"){ pts.push({x:sp[0],y:sp[1],k:"ice"}); sp=[0.97,0.5+(r()-0.5)*0.6] }
      /* 30 December 2026: the dump-in. The puck that was always picked off a man in the neutral zone is, close to half the time, fired in behind them from the red line on; and two in five of those go round the boards to the goalie, who comes out behind his net, stops it and leaves it for his defenceman (goalies never played it at all). His dice are his own: whose puck it is next does not move */
      if(m.end==="lost"&&!m.cy&&HP34()&&!hpPlan.old&&hkNogOn()&&sp[0]<0.655){ const h=strHash("dump|"+g.home+"|"+g.away+"|"+d.seg+"|"+fA)>>>0; if(h%100<46){ m.dp=1; if(short||(h>>>9)%100>=42||sixAt(1-s,fB)&&fB>=pullAt(1-s)){ } else m.gk=1; const a0=Math.max(0.5,Math.min(0.63,sp[0])), y0=sp[1]; pts.push({x:a0,y:y0,k:"ice"}); const u1=((h>>>16)%100)/100, sd=y0<0.5?-1:1; sp=m.gk?[0.981,0.5+sd*0.03]:[0.955+0.02*u1,0.5+((h>>>24)%3?sd:-sd)*(0.3+0.09*u1)] } }
      if(m.end==="wide"){ pts.push({x:sp[0],y:sp[1],k:"ice"}); sp=[0.985,sp[1]<0.5?0.78:0.22] }   // the shot, then off the end boards to the far side
      if(m.end==="blk"){ const b=[sp[0]+0.035,sp[1]+(0.5-sp[1])*0.15]; pts.push({x:sp[0],y:sp[1],k:"shot"}); sp=b }   // the shot travels a stride into the blocker
      pts.push({x:sp[0],y:sp[1],k:"end"});
      const T=pts.map((p,k)=>{ const [x,y]=toRink(s,p.x,p.y); return {x,y,a:p.x,ay:p.y,f:hlLerp(fA,fB,k/(pts.length-1)),k:p.k} });
      const six=m.end==="clip"?{an:m.c.an,clip:1}:sixAt(s,fA), oSix=m.end==="clip"?{an:m.c.dn,clip:1}:sixAt(1-s,fA);
      T.forEach((t,k)=>{ if(k===0&&ball.by!=null&&!hpOut(shortAt(s,t.f)).has(ball.by)){ t.s=ball.by; return } const S=hpShape(t.a,t.ay,s).A; t.s=k===T.length-1&&m.slot!=null?m.slot:hpNear(S,t.a,t.ay,k>0?T[k-1].s:-1,shortAt(s,t.f)) });
      const e=T[T.length-1]; if(m.end==="forced"||m.end==="killed"||m.end==="lost"||m.end==="pen"||m.end==="blk"||m.end==="wide"&&m.wo){ const S=hpShape(e.a,e.ay,s).D; m.by=hpNear(S,e.a,e.ay,-1,shortAt(1-s,e.f)) }
      if(m.end==="pen"){ const o=hkOffender(m.pen?g.away:g.home,m.e), j=oSix.idx?oSix.idx.indexOf(o):-1; if(j>0)m.by=j }
      // a hit on our man along the way
      if(hits[s].length&&T.length>2&&m.end!=="clip"&&m.end!=="hold"){ hits[s].pop(); let k=1+ri(T.length-2); if(m.dp&&k>1&&T[k].k==="ice")k--; if(HP34()&&!hpPlan.old){ /* two hits in three are finished against the boards: the touch nearest them, and he has gone wide with it */ const hb=strHash("glass|"+g.home+"|"+d.seg+"|"+fA)>>>0; if(hb%100<66){ for(let j=1;j<T.length-1;j++)if(Math.abs(T[j].ay-0.5)>Math.abs(T[k].ay-0.5))k=j; const t=T[k]; if(t.a>0.1&&t.a<0.9&&t.k!=="shot"&&t.k!=="ice"&&T[k-1].k!=="ice"&&T[k-1].k!=="faceoff"){ t.ay=(t.ay===0.5?(hb>>>8)%2:t.ay>0.5)?0.966:0.034; const [x,y]=toRink(s,t.a,t.ay); t.x=x; t.y=y; t.wall=1 } else if(t.k==="cycle"&&t.a>=0.9)t.wall=1 } } const S=hpShape(T[k].a,T[k].ay,s).D; T[k].hit=hpNear(S,T[k].a,T[k].ay,-1,shortAt(1-s,T[k].f)) }
      /* round 111: in real time a leg of five or six seconds left the man on the puck crawling; the puck moves on every three
         seconds or so (passes in between, on their own dice so the counted events don't move) */
      if(HP2()&&evPB.rt){ const rf=mulberry32(strHash("hpf|"+g.home+"|"+d.seg+"|"+fA)>>>0);
        /* a shot or a puck fired down the ice is there when it gets there: what was left of its leg was spent looking at a dead puck, up to eleven seconds of it. The men have that time on the puck before it */
        if(!hpPlan.old)for(let k=T.length-2;k>0;k--){ const A=T[k], B=T[k+1]; if(A.k!=="ice"&&A.k!=="shot")continue; const n=(hpDist(A,B)/22+(A.k==="shot"?0.55:m.end==="wide"&&HP34()?1.9:m.gk?2.6:m.dp?1.5:1.25))/(SP*60); if(B.f-A.f>n)A.f=B.f-n }
        for(let k=T.length-2;k>=0;k--){ let A=T[k]; const B=T[k+1], fo=A.k==="faceoff"&&!hpPlan.old; if(A.k==="ice"||A.k==="shot"||A.k==="faceoff"&&hpPlan.old||B.k==="ice"&&hpPlan.old&&!(HP34()&&m.end==="wide"))continue; if(fo){ /* he wins it back to a defenceman, and it is moved on from there: he stood on it till the next touch the stretch had, four seconds or sixteen */ if((B.f-A.f)*SP*60<3.6)continue; const a=cl(Math.max(A.a-0.13,Math.min(A.a,0.12))), ay=cl(A.ay+(rf()<0.5?-1:1)*0.13), f=A.f+2.5/(SP*60), [x,y]=toRink(s,a,ay), q={a,ay,x,y,f,k:"pass",s:hpNear(hpShape(a,ay,s).A,a,ay,A.s,shortAt(s,f))}; T.splice(k+1,0,q); A=q; k++ }
          const Ls=(B.f-A.f)*SP*60; /* real touches, one after another, from where he has it to where the play has it next (1 January 2027; HKRD, 71_shape.js) */ if(HP34()&&!hpPlan.old&&!hkShape.old){ const u=1/(SP*60), add=[]; let t=A.f, a=A.a, y=A.ay, p=A.s, left=Ls, gone=0, own9=0, up9=a<0.5?0:9; const DFT=3.2;
              while(left>2.4&&add.length<24){ /* a carry at a pace he has; and a defenceman is not at their line for it when it was back at centre two or three seconds ago: he had to sprint the length of a zone to be there */ const Kk=z=>Math.hypot((z.ca-a)*60,(z.cy-y)*26)<7.5*z.hold+2&&!(z.a>0.6&&z.a<0.8&&up9+z.hold+z.fly<DFT&&[1,2].includes(hpNear(hpShape(z.a,z.ay,s,1).A,z.a,z.ay,p,shortAt(s,t+(gone+z.hold)*u)))); const Zk=z=>{ if(!hpPlan.oldSlot&&(hkInSlot(z.ca,z.cy)||hkInSlot(z.a,z.ay)))return false; if(hkNetWay(z.ca,z.cy,z.a,z.ay)||hkNetWay(a,y,z.ca,z.cy))return false; if(z.ca<0.63&&z.a>0.65)return false; return !(a>0.625&&B.a>0.6&&(z.a<0.632||z.ca<0.632)) }; /* out of their own end they stay out of it, and after seven seconds in there it goes forward: they turned back at centre and passed it round behind their own line for up to twenty seconds (1 January 2027) */ const lg=Ls>11&&B.a<0.37&&left>6.5, G7=lg?[0.56,y<0.5?0.3:0.7,Math.min(5,left-gone)]:[B.a,B.ay,left-gone]; /* lg: the puck is to be lost in their own end, and not for a while: out to centre with it first, and back once */ const q=hkHop(a,y,G7[0],G7[1],G7[2],rf,z=>Zk(z)&&Kk(z)&&!((lg||B.a>0.35)&&(a>0.38&&(z.a<0.37||z.ca<0.37)||a<=0.38&&own9>(lg?4:7)&&z.a<a+0.03)))||hkHop(a,y,B.a,B.ay,left-gone,rf,Zk); if(!q)break; own9=q.a<0.37?own9+q.hold+q.fly:0; up9=q.a<0.5?0:up9+q.hold+q.fly;
                const w=add.length?add[add.length-1]:null, rel=gone+q.hold; if(w){ w.f=t+rel*u; w.ca=q.ca; w.cy=q.cy } else if(!fo){ A.ca=q.ca; A.cy=q.cy }
                const z={a:q.a,ay:q.ay,f:0,k:"pass"}, c=toRink(s,q.a,q.ay); z.x=c[0]; z.y=c[1]; z.s=hpNear(hpShape(q.a,q.ay,s,1).A,q.a,q.ay,p,shortAt(s,t+rel*u)); add.push(z); t+=rel*u; left-=rel; gone=q.fly; a=q.a; y=q.ay; p=z.s }
              if(add.length){ const w=add[add.length-1]; w.f=Math.max(t+(gone+0.3)*u,B.f-Math.max(0.5,Math.min(0.45*left,Math.hypot((B.a-a)*60,(B.ay-y)*26)/11))*u); if(w.f>=B.f-0.25*u)add.pop(); T.splice(k+1,0,...add) } continue }
          const n=hpPlan.old?Math.min(3,Math.floor(Ls/3.2)):Math.min(16,Math.floor(Ls/1.75)); if(n<1)continue;
          /* 23 December (Ian: "There's not enough passing back and forth between players ... passing the puck around at speed"): a touch lasts anything from under a second to three, and about two in five go
             straight back where they came from: defenceman to defenceman, a give and go, the half wall and the point */
          const add=[], wt=[]; for(let j=0;j<=n;j++)wt.push(hpPlan.old?1:0.55+Math.pow(rf(),1.6)*1.5); const WT=wt.reduce((x,y)=>x+y,0); let at=0, bk=A.s, b1={a:A.a,ay:A.ay,s:A.s}, prv=A.s;
          for(let j=1;j<=n;j++){ at+=wt[j-1]/WT; const t=at; let a=cl(hlLerp(A.a,B.a,t)+(rf()-0.5)*0.08), ay=cl(hlLerp(A.ay,B.ay,t)+(rf()-0.5)*0.36), back=null; const ret=rf()<0.42;
            if(!hpPlan.old){ const zone=a>0.64, side=(add.length?add[add.length-1].ay:A.ay)<0.5?1:-1; if(zone&&HP34()&&rf()<0.72){ const w=rf(), z=rf(); if(w<0.27){ a=cl(0.665+z*0.05); ay=cl(0.5+side*(0.08+rf()*0.3)) } else if(w<0.52){ a=cl(0.73+z*0.09); ay=cl(0.5+side*(0.3+rf()*0.13)) } else if(w<0.72){ a=cl(0.87+z*0.06); ay=cl(0.5+side*(0.31+rf()*0.12)) } else { a=0.945+z*0.02; ay=cl(0.5+side*(0.04+rf()*0.26)) } } else if(zone&&rf()<0.55){ a=cl(rf()<0.5?0.67+rf()*0.05:0.78+rf()*0.12); ay=cl(0.5+side*(0.14+rf()*0.26)) } else if(rf()<0.5)ay=cl(0.5+side*(0.1+rf()*0.24)); if(ret&&j>1&&b1.s!==prv&&Math.abs(b1.a-a)<0.16){ a=cl(b1.a+(a-b1.a)*0.4+0.02); ay=cl(b1.ay+(rf()-0.5)*0.08); back=b1.s } }
            const q={a,ay,f:hlLerp(A.f,B.f,t),k:"pass"}, [x,y]=toRink(s,a,ay); q.x=x; q.y=y; q.s=back!=null&&!hpOut(shortAt(s,q.f)).has(back)?back:hpNear(hpShape(a,ay,s).A,a,ay,prv,shortAt(s,q.f)); if(!hpPlan.old){ const g=hpShape(a,ay,s).A[q.s], pl=HP34()&&a>0.64?0.12:0.45; if(g){ q.a=hlLerp(a,g[0],pl); q.ay=hlLerp(ay,g[1],pl); const w=toRink(s,q.a,q.ay); q.x=w[0]; q.y=w[1] } } /* to the man, not to a place he has to get to */ const last=add.length?add[add.length-1]:{a:A.a,ay:A.ay,s:A.s}; b1={a:last.a,ay:last.ay,s:last.s}; prv=q.s; add.push(q) }
          T.splice(k+1,0,...add) } }
      if(HP34()&&T[0].k==="faceoff"&&T.length>1)T[0].f=fA+Math.min(0.0025,(T[1].f-fA)*0.2);   // the lines set and the puck on the dot before anybody wins it
      /* nobody gives it away from in front of the net (31 December 2026, Ian: "right in front of the goalie with a shooting chance and just passed it away. That should never happen"): a touch that ends in a pass is out on the wing or up at the
         top of the circles, and the man who has it in front of the goalie is the one who shoots */
      if(!hpPlan.oldSlot)for(let k=0;k<T.length-1;k++){ const t=T[k]; if(t.k==="ice"||t.k==="shot"||t.k==="faceoff"||t.a<0.755||t.a>0.93||Math.abs(t.ay-0.5)>0.3)continue; const h=k?0:strHash("slt|"+fA)&1, sd=t.ay===0.5?h?1:-1:t.ay<0.5?-1:1; if(t.a<0.8&&k)t.a=0.745; else t.ay=0.5+sd*(0.3+Math.abs(t.ay-0.5)*0.2); const w=toRink(s,t.a,t.ay); t.x=w[0]; t.y=w[1] }
      moves.push({side:s,end:m.end,m:m,T:T,f0:fA,f1:fB,six,oSix,short,oShort:shortAt(1-s,fA)});
      /* one miss in four of those the defence would have had goes over the glass and into the seats (a game sees five or six pucks leave the ice) */
      if(HP34()&&!hpPlan.old&&m.end==="wide"&&m.wo&&(strHash("oop|"+g.home+"|"+d.seg+"|"+fA)>>>0)%100<26){ m.oop=1; const q=T[T.length-2]; e.ay=cl(0.5+(q.ay-0.5)*0.7+(q.ay<0.5?-0.12:0.12)); const w=toRink(s,e.a,e.ay); e.x=w[0]; e.y=w[1] }
      /* 30 December 2026: the goal that does not count. In the net, the light on, the arms up, and the referee waves it off. One shot in a hundred that the engine has going wide: the count of shots and the score never move */
      if(hkNogOn()&&!hpPlan.old&&m.end==="wide"&&!m.oop&&T.length>1){ const h=strHash("nog|"+g.home+"|"+g.away+"|"+d.seg+"|"+fA)>>>0; if(h%1000<HK_NOG){ m.nog=["hs","kick","gi","off","gi","kick","wh"][(h>>>10)%7]; const q=T[T.length-2]; e.a=0.922; e.ay=0.5+(q.ay<0.5?0.022:-0.022); const w=toRink(s,e.a,e.ay); e.x=w[0]; e.y=w[1] } }
      const nx=hpAfter(m); ball={side:m.next,kind:nx.kind,x:e.x,y:e.y,by:nx.kind==="won"?m.end==="hold"?e.s:m.by:null,fo:nx.kind==="faceoff"?1:0};
      if(nx.kind==="faceoff"){ if(nx.zone==="centre"){ ball.x=0.5; ball.y=0.5 } else if(nx.zone==="n"){ const [x,y]=toRink(s,0.61,e.ay<0.5?0.24:0.76); ball.x=x; ball.y=y } else { const df=nx.def, [x,y]=toRink(df,0.19,e.ay<0.5?0.24:0.76); ball.x=x; ball.y=y } }
      if(m.end==="clip"&&nx.kind==="won"){ const [x,y]=toRink(1-s,0.12,0.5); ball.x=x; ball.y=y } };
    seqs.forEach(G=>{ const q=G.q, n=G.seq.length; if(!n)return; const W2=G.seq.reduce((t,m)=>t+m.nT,0); let at=q.f0;
      /* the counter-attack (31 December 2026, Ian: "sprint skate down the ice at times like on a counter attack"): a chance off the rush, with the puck just taken off the other side, is up the ice and on the net in six or seven seconds, everybody flat out */
      const cm=G.seq[n-1], cb=G.seq[n-2], ct=n>1&&!hpPlan.oldRush&&HP2()&&evPB.rt&&cm.end==="clip"&&cm.c.plan==="rush"&&!cm.c.en&&cb.side!==cm.side&&(cb.end==="lost"||cb.end==="killed"||cb.end==="forced")&&(q.f1-q.f0)*SP*60>13?q.f1-6.6/(SP*60):0; if(ct){ cm.rush=1; if(cb.end==="lost"){ cb.ctr=1; cb.cy=0 } }
      G.seq.forEach((m,k)=>{ const W1=ct?W2-cm.nT:W2, F1=ct||q.f1, fB=k===n-1?q.f1:ct&&k===n-2?ct:at+(F1-q.f0)*m.nT/W1; push(m,at,fB); at=fB }) });
    /* the men on the ice for a chance are its own (the goal's names, the shift), and the play about it drew its lines by the clock: at a save six men became six others where they stood (26 December 2026, from a film: Boston's
       60 was 18 in the next picture). So the play that leads to a chance, back to the last faceoff or 40 seconds, has the chance's men, and so has what follows till the next faceoff or 15 seconds; a change comes at a
       whistle, or on the fly between two plays that have the time for it (hpChanges) */
    if(HP34()&&!hpPlan.old){ const sit=(z,sd,f)=>{ /* the commentary can give a chance to the man in the box: he is out there for it, and not for the play before it */ const e=penAt(sd,f), j=e?z.idx.indexOf(hkOffender(sd?g.away:g.home,e)):-1; if(j<1||j===5)return z; const sw=q=>{ q=q.slice(); [q[j],q[5]]=[q[5],q[j]]; return q }; return {an:sw(z.an),idx:sw(z.idx),clip:1} }, ix=(sd,an)=>{ const t=sd?g.away:g.home, all=hlNamed(t,(SEA.roster&&SEA.roster[t]||[]).map((_,i)=>i)); return an.map(q=>q?all.findIndex(z=>z&&z[0]===q[0]&&z[1]===q[1]):-1) }, put=(m,c)=>{ if(m.short!==c.short&&m.side===c.side||m.side!==c.side&&m.short!==c.oShort)return false; const own=m.side===c.side; const s2=(z,sd)=>OT?z:hkSit2(L,sd?g.away:g.home,sd?"away":"home",minAt(m.f0),z); m.six=s2(sit(own?c.six:c.oSix,m.side,m.f0),m.side); m.oSix=s2(sit(own?c.oSix:c.six,1-m.side,m.f0),1-m.side); return true };
      moves.forEach(c=>{ if(c.end!=="clip"||!c.six.an||!c.oSix.an||c.m.c.so)return; c.six={an:c.six.an,idx:ix(c.side,c.six.an),clip:1}; c.oSix={an:c.oSix.an,idx:ix(1-c.side,c.oSix.an),clip:1} });
      moves.forEach((c,j)=>{ if(c.end!=="clip"||!c.six.idx||!c.oSix.idx)return; for(let i=j+1;i<moves.length;i++){ const m=moves[i]; if(m.T[0].k==="faceoff"||m.end==="clip"||m.f0>c.f1+15/(SP*60)||!put(m,c))break } });
      moves.forEach((c,j)=>{ if(c.end!=="clip"||!c.six.idx||!c.oSix.idx)return; for(let i=j-1;i>=0;i--){ const m=moves[i]; if(moves[i+1].T[0].k==="faceoff"||m.end==="clip"||m.f1<c.f0-40/(SP*60)||!put(m,c))break } }) }
    const out={L:L,n:nD,moves,N,pens,shortAt,pullAt,netOut,last:Object.assign({},ball,{fo:0})};
    if(HP34()&&typeof hkFightOf==="function"){ out.fight=hkFightOf(L,d,out,hpSix); hkFightOut(L,d,out,hpSix) }
    Object.defineProperty(d,"_hp",{value:out,writable:true,configurable:true,enumerable:false});
    return out }
  function hpCounts(L,d){ const P=hpPlan(L,d), o=[{to:0,fe:0,cy:0,icing:0,off:0,hit:0,pen:0,blk:0,wide:0},{to:0,fe:0,cy:0,icing:0,off:0,hit:0,pen:0,blk:0,wide:0}];
    P.moves.forEach(m=>{ const s=m.side; if(m.end==="forced")o[1-s].to++; if(m.end==="killed")o[1-s].fe++; if(m.m.cy)o[s].cy++; if(m.end==="icing")o[s].icing++; if(m.end==="off")o[s].off++; if(m.end==="pen")o[m.m.pen].pen++; if(m.end==="blk")o[1-s].blk++; if(m.end==="wide")o[s].wide++;
      m.T.forEach(t=>{ if(t.hit!=null)o[1-s].hit++ }) });
    return o }
  // round 104: the game's numbers so far, as the screen has shown them (shots on goal the engine's; power plays, the
  // penalties drawn and the goals scored on them; hits as shown)
  function hpTally(L,upto,d,f){ if(!(upto>=0))upto=(L.drives||[]).length;   /* round 107: a stretch still being played (a partial, not yet among the drives) counts every stretch before it: it read 0-0 for that stretch (measured, 37 times in two soccer matches) */
    const o=[{sog:0,pp:0,ppg:0,pim:0,hit:0,blk:0,wide:0},{sog:0,pp:0,ppg:0,pim:0,hit:0,blk:0,wide:0}], D=(L.drives||[]).filter(x=>x&&typeof x.seg==="number"&&x.seg<SEGS);
    let last=null; D.forEach(x=>{ const di=L.drives.indexOf(x); if(di>=upto)return; last=x;
      (x.ev||[]).forEach(e=>{ const s=e.side==="home"?0:1; if(e.k==="pen"){ o[s].pim+=e.mn||2; if(!e.co)o[1-s].pp++ } if(e.k==="goal"&&e.pp)o[s].ppg++ }); if(hkFightIn(L,x,9)){ o[0].pim+=5; o[1].pim+=5 }
      let c=null; try{ c=hpCounts(L,x) }catch(e){} if(c)[0,1].forEach(s=>{ o[s].hit+=c[s].hit; o[s].blk+=c[s].blk||0; o[s].wide+=c[s].wide||0 }) });
    if(last&&last.sog){ o[0].sog=last.sog[0]; o[1].sog=last.sog[1] }
    if(d&&f!=null){ let PP=null; try{ PP=hpPlan(L,d) }catch(e){} (PP?PP.pens:[]).forEach(p=>{ if(p.f>f)return; o[p.side].pim+=p.e&&p.e.mn||2; o[1-p.side].pp++ });   // the penalty as the play calls it
      if(hkFightIn(L,d,f)){ o[0].pim+=5; o[1].pim+=5 }
      const EP=d._ev; if(EP)EP.clips.forEach(c=>{ if(c.f>=f)return; const s=c.home?0:1; o[s].sog++; if(c.kind==="goal"&&c.pp)o[s].ppg++ });
      let P=null; try{ P=hpPlan(L,d) }catch(e){} if(P)P.moves.forEach(m=>{ m.T.forEach(t=>{ if(t.hit!=null&&t.f<=f)o[1-m.side].hit++ }); const z=m.T[m.T.length-1]; if(z.f<=f){ if(m.end==="blk")o[1-m.side].blk++; if(m.end==="wide")o[m.side].wide++ } }) }
    return {o} }
  function hpTallyHTML(T){ const o=T.o, row=(l,a,b)=>`<span class="sct"><b>${a}</b><i>${l}</i><b>${b}</b></span>`;
    return row("Shots",o[1].sog,o[0].sog)+row("Power play",o[1].ppg+"/"+o[1].pp,o[0].ppg+"/"+o[0].pp)+row("Hits",o[1].hit,o[0].hit) }   /* 1 January 2027: three numbers, not six: penalty minutes and blocked shots are in the table below */   // the away side on the left, as hockey's scoreboard has it
  /* a stick that breaks: about once a match, on a shot that is blocked or goes wide. He is left with nothing in his hands until somebody gives him another (30 December 2026) */
  const hpSnap=(P,mv)=>hkNogOn()&&!hpPlan.old&&(mv.end==="blk"||mv.end==="wide")&&!mv.m.nog&&!mv.m.oop&&mv.T.length>1&&mv.T[mv.T.length-2].k==="shot"&&HKU("snap",hpU(P,mv,mv.T.length-1,"end"))<0.03;
  /* when a touch is there to be told, s, and where the two men are drawn then: a pass when it leaves his stick, a shot when he shoots, a man who has it when he has it (1 January 2027; three captions in four that said "has it" named a man the puck was still on its way to) */
  function hpTold(P,mv,k){ const R=P.trk, j=P.moves.indexOf(mv); if(!R||hkShape.old)return null; const G=R.segs.find(q=>j>=q.a&&j<=q.b), q=G&&G.M&&G.fly.find(z=>z.j===j&&z.k===k&&!z.lk); if(!q||!q.from)return null; const T=mv.T, own=T[k].k==="won"||T[k+1]&&T[k+1].s===T[k].s&&T[k].k!=="ice"&&T[k].k!=="shot"&&T[k].k!=="faceoff"; const at=(h,t)=>{ const m=G.M[h.si][h.i], z=t/TK_H-G.n0, x=tkAt(m.X,z,G.n), y=tkAt(m.Y,z,G.n); return h.si?{a:x/60+0.5,ay:y/26+0.5}:{a:0.5-x/60,ay:0.5-y/26} };
    return {t:T[k].k==="faceoff"?q.from.t0:own?q.from.t0+0.05:q.t0-0.05,tl:q.tl,a:q.from.fo?null:at(q.from,own?q.from.t0:q.t0),b:q.to?at(q.to,own?q.to.t1:q.t1):null} }
  function hpText(P,mv,k){ const t=hpText0(P,mv,k); return t&&k===mv.T.length-1&&hpSnap(P,mv)?sayAs(mv.end==="blk"&&mv.m.by!=null?hkSay("{b} blocks it, and {a} is left with half a stick",{a:hpWho(mv.six,mv.T[mv.T.length-2].s),b:hpWho(mv.oSix,mv.m.by)}):hkSay("{a} breaks his stick on the shot",{a:hpWho(mv.six,mv.T[mv.T.length-2].s)}),mv.end==="blk"?`${mv.m.by!=null?hpWho(mv.oSix,mv.m.by):""} blocks the shot`:`${hpWho(mv.six,mv.T[mv.T.length-2].s)} shoots wide`):t }
  function hpText0(P,mv,k){ const S=mv.six, O=mv.oSix, t=mv.T[k], z=mv.T[mv.T.length-1], Q=hpU(P,mv,k,"end"), a=hpWho(S,t.s), nx=mv.T[k+1], b=nx?hpWho(S,nx.s):"";
    if(k===mv.T.length-1){ const by=mv.m.by!=null?hpWho(O,mv.m.by):"";
      if(mv.end==="clip")return ""; if(mv.end==="hold")return ""; /* nothing happened: no line in the feed */ if(mv.end==="blk")return sayAs(hkSay(hkOf(HK_ENDW.blk,Q),{o:by,a:hpWho(S,mv.T[mv.T.length-2].s)}),`${by} blocks the shot`); if(mv.end==="wide"){ const sh=hpWho(S,mv.T[mv.T.length-2].s); if(mv.m.nog)return hkSay(hkOf(HK_ENDW["ng"+mv.m.nog],Q),{a:sh}); if(mv.m.oop)return hkSay(hkOf(HK_ENDW.oop,Q),{a:sh}).replace("into the seats","over the glass, into the seats"); return sayAs(mv.m.wo?hkSay(hkOf(HK_ENDW.widew,Q),{a:sh,o:by}):sh===a?`${sh} shoots wide, and is first to his own rebound off the end boards`:hkSay(hkOf(HK_ENDW.wides,Q),{a:sh,b:a}),`${sh} shoots wide`) } if(mv.end==="forced")return sayAs(hkSay(hkOf(HK_ENDW.forced,Q),{o:by,a}),`${by} forces a giveaway`); if(mv.end==="killed")return sayAs(hkSay(hkOf(HK_ENDW.killed,Q),{o:by,a}),`${by} stands up`);
      if(mv.end==="icing")return sayAs(hkSay(hkOf(HK_ENDW.icing,Q),{a:hpWho(S,mv.T[mv.T.length-2].s)}),"Icing"); if(mv.end==="off"){ const w=hpWhy(P,mv), tx=hkSay(hkOf(HK_ENDW[w],Q),{a}); return w==="off"?sayAs(tx,`${a} is offside`):tx } if(mv.end==="pen")return mv.m.text||`Penalty: ${by}, two minutes`;
      if(mv.m.dp){ const w=hpWho(S,mv.T[mv.T.length-2].s); return sayAs(hkSay(hkOf(mv.m.gk?HK_ENDW.dpgk:HK_ENDW.dp,Q),{o:by,a:w,g:hpWho(O,0)}),`${by} picks it off`) }
      return sayAs(hkSay(hkOf(z.a>0.86?z.a>0.915?HK_ENDW.low:HK_ENDW.low.filter(w=>!/behind/.test(w)):HK_ENDW.lost,Q),{o:by,a}),`${by} picks it off`) }
    if(t.hit!=null)return hpHitSay(P,mv,k);
    if(t.k==="faceoff")return `${a} wins the faceoff`; if(t.k==="cycle")return `${a} cycles it low`; if(t.k==="ice")return mv.end==="wide"?`${a} shoots: wide of the net`:mv.m.dp?sayAs(hkSay(hkOf(mv.m.gk?HK_ENDW.rim:HK_ENDW.dump,Q),{a}),`${a} fires it down the ice`):`${a} fires it down the ice`; if(t.k==="shot")return `${a} shoots`;
    if(t.k==="won")return `${a} has it`; return hpGoSay(P,mv,k,a,b) }
  /* what stopped it when it was "offside": now and then a hand pass or a high stick, at about their share of the whistles */
  const hpU=(P,mv,k,w)=>HKU("pb",P.L.g.home,P.L.g.away,Math.round(mv.f0*5000),mv.T[k]?mv.T[k].s:0,k,w||"",P.n);
  const hpWhy=(P,mv)=>{ const u=hpU(P,mv,0,"why"); return u<0.12?"hand":u<0.2?"high":"off" };
  const hpHitSay=(P,mv,k)=>{ const t=mv.T[k], u=hpU(P,mv,k,"hit"); return sayAs(hkSay(hkOf(t.wall?HK_HITW.wall:t.a>0.36&&t.a<0.64?HK_HITW.open.filter(x=>!/center ice/.test(x)||Math.abs(t.a-0.5)<0.09):HK_HITW.mid,u),{a:hpWho(mv.six,t.s),o:hpWho(mv.oSix,t.hit)}),`Hit on ${hpWho(mv.six,t.s)} by ${hpWho(mv.oSix,t.hit)}`) };
  /* a pass by where it goes, a carry by where he has it */
  function hpSpot(P,mv,k){ const t=mv.T[k], nx=mv.T[k+1], W=nx?hpTold(P,mv,k):null; return [W&&W.a?Object.assign({},t,W.a):t,W&&W.b?Object.assign({},nx,W.b):nx] }
  function hpGoSay(P,mv,k,a,b){ const [t,nx]=hpSpot(P,mv,k), u=hpU(P,mv,k), m={a,b}, D=i=>i===1||i===2; if(!nx)return `${a} has it`;
    if(nx.s===t.s)return sayAs(hkSay(hkOf(t.a<0.095?HK_CARRYW.own:t.a<0.37?HK_CARRYW.out:t.a<0.615&&nx.a>0.64?HK_CARRYW.line:t.a<0.61?HK_CARRYW.mid:D(t.s)&&t.a<0.76?HK_CARRYW.pt:t.a>0.86?HK_CARRYW.low:HK_CARRYW.zone,u),m),`${a} carries it`);
    return sayAs(hkSay(hkOf(HK_PASSW[hpPassK(P,mv,k)],u),m),`${a} to ${b}`) }
  function hpPassK(P,mv,k){ const [t,nx]=hpSpot(P,mv,k), pv=mv.T[k-1], dx=(nx.a-t.a)*60, dy=(nx.ay-t.ay)*26, L=Math.hypot(dx,dy), D=i=>i===1||i===2, v=hpU(P,mv,k,"k"); if(pv&&pv.s===nx.s&&t.s!==nx.s&&!(k>1&&mv.T[k-2].s===t.s))return "give"; /* the third time round it is said another way */ if(t.a>0.912&&dx<0)return "net"; if(D(t.s)&&D(nx.s)&&t.a>0.62&&nx.a>0.62&&nx.a<0.76)return "dd";
    if(t.a>0.74&&D(nx.s)&&nx.a<0.74)return "back"; if(dx>17)return "long"; if(L>5&&L<17&&v<0.2&&t.a>0.4)return "sau"; if(dx<-1&&dx>-7&&Math.abs(dy)<5&&t.a>0.4)return "drop"; if(t.a<0.3&&dx>4)return "out"; if(Math.abs(dy)>11&&t.a>0.62)return "cross"; if(nx.a>0.72&&nx.a<0.88&&Math.abs(nx.ay-0.5)>0.27)return "half"; return "any" }
  // round 108 (engine 22): the rink moves like hockey (sc-motion's rules): a longer, even lag behind the puck, the man
  // it goes to skating onto it, and nobody faster than his legs frame to frame (metres a stretch; the rink 60 by 26)
  const HP2=()=>typeof ENGINE_V==="undefined"||ENGINE_V>=22, HP_VMAX=1500;   // 7% of man-frames held back, 0.53 m on average (test/sc-motion.js hockey)
  /* round 111 (Ian: "jankiness in the moment of players ... The timing also feels off"): as soccer's, the puck at a
     pass's real speed and the man it reaches skating it on toward his next pass in the time left, the shapes following
     it as it really moves (each touch eased the play to a stop); in game time, a stretch's minutes */
  const HP_V=15, HP_SKATE=6.5, HP_VRUN=8, HP_TOP=9;   /* 9 m/s, twenty miles an hour: a burst most skaters make a few times a game */
  /* and by the man: the best skaters a tenth faster than the usual one, the worst a tenth slower */
  function hpPace(six,team,i){ if(!six||!six.idx)return 1; const K=six._pc||(six._pc=[]); if(K[i]!=null)return K[i]; let v=1; try{ const p=SEA.roster[team][six.idx[i]], o=p&&attrOf(p); if(o&&o.skt!=null)v=Math.max(0.9,Math.min(1.1,1+(o.skt-59)*0.009)) }catch(e){} return K[i]=v }
  function hpMsF(d){ return evPB.span(d)*60000 }
  function hpDist(a,b){ return Math.hypot((b.a-a.a)*60,(b.ay-a.ay)*26) }
  function hpTravel(a,b,segMs){ return Math.max(120,Math.min(0.8*segMs,hpDist(a,b)/(a.k==="ice"||a.k==="shot"?22:HP_V)*1000+100)) }
  /* in front of the net, where nobody gives it away */ const hkInSlot=(a,y)=>a>=0.755&&a<=0.93&&Math.abs(y-0.5)<=0.3;
  function hpCarry(T,i,msF){ if(T[i].ca!=null&&i>0&&i<T.length-1)return {a:T[i].ca,ay:T[i].cy}; if(i<=0||i>=T.length-1)return {a:T[i].a,ay:T[i].ay}; const P=T[i], N=T[i+1], A=T[i-1], dd=hpDist(P,N); if(dd<1)return {a:P.a,ay:P.ay};
    const rem=Math.max(0,(P.f-A.f)*msF-hpTravel(A,P,(P.f-A.f)*msF)), cd=Math.min(0.5*dd,HP_SKATE*rem/1000*0.8), w=cd/dd; return {a:hlLerp(P.a,N.a,w),ay:hlLerp(P.ay,N.ay,w)} }
  function hpPuck(T,k,f,msF){ const a=T[k], b=T[Math.min(T.length-1,k+1)], segMs=Math.max(1,(b.f-a.f)*msF), u=b.f>a.f?Math.max(0,Math.min(1,(f-a.f)/(b.f-a.f))):1;
    const A=hpCarry(T,k,msF);
    // the move's last leg: the man on the puck skates it in to where the move ends (a pass there left the puck lying still till the next move)
    if(b!==a&&k+1===T.length-1&&b.k==="end"&&a.k!=="ice"){ const C={a:hlLerp(A.a,b.a,0.4),ay:hlLerp(A.ay,b.ay,0.4)}, tf=hpTravel({a:A.a,ay:A.ay,k:a.k},C,segMs)/segMs;
      if(u<tf){ const q=u/tf, e=1-Math.pow(1-q,1.4); return {a:hlLerp(A.a,C.a,e),ay:hlLerp(A.ay,C.ay,e),tr:q,A,rcv:C,tl:(tf-u)*segMs/1000} }
      const y=(u-tf)/Math.max(1e-6,1-tf); return {a:hlLerp(C.a,b.a,y),ay:hlLerp(C.ay,b.ay,y),tr:1,A,rcv:C} }
    const tf=b===a?1:hpTravel({a:A.a,ay:A.ay,k:a.k},b,segMs)/segMs;
    if(u<tf){ const q=u/tf, e=1-Math.pow(1-q,1.4); return {a:hlLerp(A.a,b.a,e),ay:hlLerp(A.ay,b.ay,e),tr:q,A,tl:(tf-u)*segMs/1000} }
    const R=k+1<=T.length-1?hpCarry(T,k+1,msF):{a:b.a,ay:b.ay}, y=Math.pow((u-tf)/Math.max(1e-6,1-tf),1.2); return {a:hlLerp(b.a,R.a,y),ay:hlLerp(b.ay,R.ay,y),tr:1,A} }
  /* a change on the fly (23 December), for the 3D view: the line is chosen possession by possession and a man used to turn
     into his replacement where he stood. Now he peels off once he has done with the puck, skates to his own bench, and the
     man for him comes over the boards in time for his own first touch. Where the play leaves no time for it, the old swap.
     All times are in f; the engine's lines are read and not touched */
  const HP_CH=6.2, hpSixOf=(m,si)=>m.side===si?m.six:m.oSix;
  const hpDoor=(si,i)=>[0.5+(si?1:-1)*(3.2+(i-1)*1.15)/60,0.028];
  /* the faceoff each timeout of this stretch is taken at: {move: event} */
  function hpTmo(P,d){ const E=(d.ev||[]).filter(e=>e.k==="to"); if(P.tmo&&P.tmoN===E.length)return P.tmo; const L={}, ok=P.moves.map((m,j)=>m.T&&m.T[0].k==="faceoff"&&(j>0||d.seg%4!==0)&&!(j&&P.moves[j-1].end==="pen")&&!(P.fight&&P.fight.i===j)); E.forEach(e=>{ const f=(e.m-hkT0(d))/hkSpan(d)-0.002; let i=ok.findIndex((o,j)=>o&&!L[j]&&P.moves[j].T[0].f>=f); if(i<0)for(let j=ok.length-1;j>=0;j--)if(ok[j]&&!L[j]){ i=j; break } if(i>=0)L[i]=e }); P.tmoN=E.length; return P.tmo=L }
  function hpChanges(P,msF,rv){ if(P.chg)return P.chg; const out=[], sec=1000/msF, st={same:0,fly:0,swap:0};
    for(let j=1;j<P.moves.length;j++){ const A=P.moves[j-1], B=P.moves[j]; if(B.T[0].k==="faceoff"||A.end==="clip"||B.end==="clip")continue; const tb=B.f0, e=B.T[0], sh=hpShape(e.a,e.ay,B.side);
      [0,1].forEach(si=>{ const O=hpSixOf(A,si), N=hpSixOf(B,si); if(!O||!N||!O.an||!N.an)return; const now=new Set(N.an.filter(Boolean).map(q=>q[0])), was=new Set(O.an.filter(Boolean).map(q=>q[0]));
        for(let i=1;i<6;i++){ const o=O.an[i], n=N.an[i]; if(!o||!n||o[0]===n[0]){ st.same++; continue }
          if(now.has(o[0])||was.has(n[0])||hpOut(P.shortAt(si,tb)).has(i)){ st.swap++; continue }
          let tp=A.f0, tn=B.f1; A.T.forEach((t,k)=>{ if(A.side===si&&t.s===i||A.side!==si&&t.hit===i)tp=Math.max(tp,(k<A.T.length-1&&A.side===si?A.T[k+1].f:t.f)) }); if(A.side!==si&&A.m.by===i)tp=tb;
          for(let k=B.T.length-1;k>=0;k--){ const t=B.T[k]; if(B.side===si&&t.s===i||B.side!==si&&t.hit===i){ const z=B.T[k-1]; tn=z?z.f+hpTravel(z,t,(t.f-z.f)*msF)/msF*(B.side===si?1:0.6):t.f } } if(B.side!==si&&B.m.by===i)tn=Math.min(tn,B.f1);
          const q=(si===B.side?sh.A:sh.D)[i], rx=B.side?1-q[0]:q[0], ry=B.side?1-q[1]:q[1], w=(w0=>rv?[1-w0[0],1-w0[1]]:w0)(hpDoor(si,i)), z=B.T[Math.min(1,B.T.length-1)], q2=(si===B.side?hpShape(z.a,z.ay,B.side).A:hpShape(z.a,z.ay,B.side).D)[i], D=Math.max(Math.hypot((rx-w[0])*60,(ry-w[1])*26),Math.hypot(((B.side?1-q2[0]:q2[0])-w[0])*60,((B.side?1-q2[1]:q2[1])-w[1])*26)), dur=Math.max(1.2,D/HP_CH)*sec, lag=(i*0.22)*sec;
          const o0=Math.max(tb-2.6*sec+lag,tp+0.35*sec), i1=Math.min(tb+2.2*sec+lag,tn-0.7*sec), i0=i1-dur-0.4*sec;
          if(i0<o0-2.4*sec||i0<A.f0||o0>tb+1.5*sec){ st.swap++; continue }
          st.fly++; out.push({si,i,o,n,tb,o0,o1:o0+dur,i0,i1,tn,w,sec}) } }) }
    P.chgN=st; return P.chg=out }
  /* he skates it: from where he is, up to speed over a second, straight for the door or for his place in the play as it moves */
  function hpSkate(c,k,f,from,to,near,t0,t1){ let q=c[k]; if(!q||f<q.f||f-q.f>1.5*c.sec){ const late=f-t0>0.3*c.sec, u=late?Math.max(0,Math.min(1,(f-t0)/(t1-t0))):0; /* the picture joined it part way (it skips to the next chance): he is where he would have got to */ q=c[k]={f,p:[hlLerp(from[0],to[0],u),hlLerp(from[1],to[1],u)],v:late?6:1.5,done:u>=1?1:0} } if(q.done){ q.f=f; return null } const dt=(f-q.f)/c.sec, dx=(to[0]-q.p[0])*60, dy=(to[1]-q.p[1])*26, m=Math.hypot(dx,dy);
    q.v=Math.min(8.6,q.v+6*dt); q.f=f; const g=Math.min(m,q.v*dt); if(m>0){ q.p=[q.p[0]+dx/m*g/60,q.p[1]+dy/m*g/26] } if(m-g<near)q.done=1; return q.p }
  /* THE WHOLE PASSAGE AT ONCE (25 December 2026, Ian: "we should also make sure that's the case for all games"). Measured against the NHL's own skating figures, our men stood still for a fifth of the time and then went the length of the ice
     at a sprint a real player shows a few times a night: each was chasing a place that moved under him. The moves of a stretch are known before it is drawn, so every man's way through a passage (from a faceoff or a shot to the next) is laid
     down at once, the one that costs him least (hkGlide): off before he is needed, at a steady stride, on the puck when it is his. The puck goes from the man who has it to the man who gets it, so it is always on somebody's blade. The same
     picture however it is reached. Kept on the plan; the faster man may go faster and covers more ice */
  const TK_H=0.1, TK_LAM=0.05, TKR_LAM=0.19, TK_CAP=7.4, TK_IT=6;
  const HK_SLOT=8.5;   /* metres from the goal */
  function hpTrk(L,d,P){ if(P.trk)return P.trk; hpSysOf(L,d); /* this stretch's systems: laying the plan looks at the one before, and leaves that one's behind */ const msF=hpMsF(d), TS=msF/1000, N=Math.round(TS/TK_H)+1, mv=P.moves, nm=mv.length, g=L.g, s2f=1/TS, RX=v=>(v-0.5)*60, RY=v=>(v-0.5)*26, toX=(s,a)=>RX(s?a:1-a), toY=(s,y)=>RY(s?y:1-y), tn=f=>f*TS;
    /* the puck as the plan has it, for the shapes */
    const bx=new Float64Array(N), by=new Float64Array(N), bs=new Uint8Array(N); { let j=0; for(let n=0;n<N;n++){ const f=Math.min(1,n/(N-1)); while(j<nm-1&&f>mv[j].f1)j++; const m=mv[j], T=m.T; let k=0; while(k<T.length-2&&f>T[k+1].f)k++; const q=T[k].k==="shot"||T[k].k==="ice"&&m.end==="wide"?T[k]:hpPuck(T,k,f,msF); bx[n]=m.side?q.a:1-q.a; by[n]=m.side?q.ay:1-q.ay; bs[n]=m.side } }
    const pre=A=>{ const o=new Float64Array(N+1); for(let n=0;n<N;n++)o[n+1]=o[n]+A[n]; return o }, PX=pre(bx), PY=pre(by), PS=pre(bs), avg=(o,a,b)=>{ a=Math.max(0,a); b=Math.min(N,b); return (o[b]-o[a])/(b-a) };
    /* where the ten are wanted, every fifth of a second */
    const men=[0,1].map(()=>[0,1,2,3,4,5].map(()=>({qx:new Float64Array(N),qy:new Float64Array(N)})));
    const paceAt=(si,i,j)=>i?hpPace(mv[j].side===si?mv[j].six:mv[j].oSix,si?g.away:g.home,i):1;
    { let j=0; for(let n=0;n<N;n+=2){ const f=n/(N-1); while(j<nm-1&&f>mv[j].f1)j++; const px=avg(PX,n-TKW.bk,n+TKW.fw), py=avg(PY,n-TKW.by,n+TKW.fy), h1=avg(PS,n-TKW.sb,n+TKW.sf), hs=[1-h1,h1], S=[0,1].map(sd=>hpShape(sd?px:1-px,sd?py:1-py,sd,1));
        for(let si=0;si<2;si++)for(let i=0;i<6;i++){ const p=S[si].A[i], q=S[1-si].D[i]||p, h=hs[si], ax=h*toX(si,p[0])+(1-h)*toX(1-si,q[0]), ay=h*toY(si,p[1])+(1-h)*toY(1-si,q[1]), M=men[si][i]; M.qx[n]=ax; M.qy[n]=ay } }
      men.forEach(A=>A.forEach(M=>{ for(let n=1;n<N;n+=2){ const b=Math.min(N-1,n+1); M.qx[n]=n+1<N?(M.qx[n-1]+M.qx[b])/2:M.qx[n-1]; M.qy[n]=n+1<N?(M.qy[n-1]+M.qy[b])/2:M.qy[n-1] } })) }
    /* the passages */
    const segs=[]; mv.forEach((m,j)=>{ if(!j||m.T[0].k==="faceoff"||mv[j-1].end==="clip")segs.push({a:j,b:j}); else segs[segs.length-1].b=j });
    segs.forEach((G,z)=>{ G.n0=z?Math.min(N-1,Math.round(tn(mv[G.a].f0)/TK_H)):0; G.fo=mv[G.a].T[0].k==="faceoff"; if(z)segs[z-1].n1=G.n0 }); segs[segs.length-1].n1=N-1; segs.forEach(G=>{ G.n1=Math.max(G.n1,Math.min(N-1,G.n0+3)); G.n=G.n1-G.n0+1 });
    /* who has the puck, from when to when, and where the plan wants him: {si,i,t0,t1,x0,y0,x1,y1}; and each time it goes from one to the next, by the touch it leaves */
    segs.forEach(G=>{ const H=G.hold=[], F=G.fly=[]; for(let j=G.a;j<=G.b;j++){ const m=mv[j], s=m.side, T=m.T, X=t=>toX(s,t.a), Y=t=>toY(s,t.ay), K=T.length;
        for(let k=0;k<K-1;k++){ const A=T[k], B=T[k+1], leg=tn(B.f)-tn(A.f), shot=A.k==="ice"||A.k==="shot", end=k+1===K-1;
          /* knocked off his stick and away to where nobody is, and the two of them go after it (31 December 2026, Ian: "it can go in a lot of directions or to empty ice and people have to sprint toward it") */
          if(!k&&j>G.a&&!hpPlan.oldLoose&&A.k!=="faceoff"&&/^(lost|killed|forced)$/.test(mv[j-1].end)&&!mv[j-1].m.dp&&!m.m.rush&&leg>1.45&&H.length){ const pr=H[H.length-1], h9=strHash("lsp|"+d.seg+"|"+j)>>>0; if(pr.si!==s&&h9%100<46){ const an=((h9>>>8)%1000)/1000*2.6-1.3+(s?0:Math.PI), tc=Math.min(1.65,leg*0.6), R9=1.6+tc*2.4+((h9>>>18)%100)/100*2, x9=Math.max(-26.5,Math.min(26.5,X(A)+Math.cos(an)*R9)), y9=Math.max(-11.6,Math.min(11.6,Y(A)+Math.sin(an)*R9)), t9=tn(m.f0);
              F.push({j:j-1,k:mv[j-1].T.length-1,t0:t9+0.02,t1:t9+tc*0.8,from:pr,x:x9,y:y9,to:null,lk:1,s:1-s,sd:1}); H.push({si:s,i:A.s,t0:t9+tc,t1:t9+tc+Math.min(0.25,leg*0.1),x0:x9,y0:y9,x1:x9,y1:y9,j,k:0,lk:t9,ot:[pr.si,pr.i]}) } }
          if(!k&&!(H.length&&H[H.length-1].j===j)){ const wait=A.k==="faceoff"?0:Math.min(0.9,leg*0.35), yA=j&&mv[j-1].m.gk?-2.2*Y(A):Y(A) /* the goalie pushes it on to the defenceman beside him */; H.push({si:s,i:A.s,t0:tn(A.k==="faceoff"?A.f:m.f0),t1:tn(A.f)+wait,x0:X(A),y0:yA,x1:X(A),y1:yA,j,k:0,fo:A.k==="faceoff"}) }
          const h0=H[H.length-1], dist=Math.hypot(X(B)-h0.x1,Y(B)-h0.y1), t0=h0.t1, tr=Math.max(0.12,Math.min(0.8*Math.max(0.15,tn(B.f)-t0),dist/(shot?22:HP_V)+0.1));
          if(shot&&!hkShape.old&&!m.m.gk&&!m.m.dp&&(A.k==="shot"||m.end==="wide")){ /* a shot goes at a shot's pace, late in the time there is for it: it took all of it and rolled at a walk, and nobody seemed to have shot. One that misses comes back off the end boards (1 January 2027) */ const wd=m.end==="wide", xb=wd?Math.sign(X(B))*29.5:X(B), yb=wd?Y(B)*0.62:Y(B), fl=Math.max(0.12,Math.hypot(xb-h0.x1,yb-h0.y1)/23), te=tn(B.f), ts=Math.max(t0,te-fl-(wd?0.9:0.03)); h0.t1=ts; F.push({j,k,t0:ts,t1:wd?Math.max(ts+fl+0.1,te):ts+fl,tl:ts+fl,bd:wd?[xb,yb]:null,from:h0,x:X(B),y:Y(B),to:null,s,sd:B.ay<0.5?-1:1}); continue }
          if(shot){ F.push({j,k,t0,t1:Math.max(t0+0.12,tn(B.f)),from:h0,x:X(B),y:Y(B),to:null,gk:m.m.gk?1:0,s,sd:B.ay<0.5?-1:1}); continue }
          let C=B, E=B; if(end){ if(B.k==="end")C={a:hlLerp(A.a,B.a,0.4),ay:hlLerp(A.ay,B.ay,0.4)} } else E=hpCarry(T,k+1,msF);
          const h={si:s,i:B.s,t0:Math.min(t0+tr,tn(B.f)),t1:tn(B.f),x0:X(C),y0:Y(C),x1:X(E),y1:Y(E),j,k:k+1,wall:B.wall,hit:B.hit,clip:end&&m.end==="clip"}; H.push(h); h0.pass=1; F.push({j,k,t0,t1:h.t0,from:h0,to:h}) }
        const nx=j<G.b?mv[j+1]:null, z=T[K-1]; if(nx){ G.pick=G.pick||[]; G.pick.push({t:tn(m.f1),si:nx.side,i:nx.T[0].s,x:X(z),y:m.m.gk?-2.2*Y(z):Y(z),loose:T[K-2].k==="ice"||T[K-2].k==="shot",t0:tn(T[K-2].f)}) } } });
    /* the puck that comes a step or two out over their line and goes straight back in: nobody has the time to get out after it, so it is kept in, on the line (1 January 2027) */
    if(!hkShape.old)segs.forEach(G=>{ const H=G.hold, ok=h=>h.i&&!h.fo&&!h.clip&&h.lk==null, U=h=>h.si?1:-1; for(let k=1;k<H.length-1;k++){ const s=H[k].si, u=U(H[k]), p=H[k-1]; if(p.si!==s||p.fo||p.x1*u<7.2||Math.min(H[k].x0*u,H[k].x1*u)>=8.2)continue; let e=k, lo=99; while(e<H.length&&H[e].si===s&&ok(H[e])){ lo=Math.min(lo,H[e].x0*u,H[e].x1*u); if(H[e].x1*u>8.2)break; e++ }
        if(e>=H.length||H[e].si!==s||H[e].x1*u<=8.2||lo<-1||(H[e].x0*u>8.2?H[e].t0:H[e].t1)-p.t1>TKR.kp)continue; for(let q=k;q<=e;q++){ H[q].x0=Math.max(9,H[q].x0*u)*u; H[q].x1=Math.max(9,H[q].x1*u)*u } k=e } });
    /* over their line on his stick, not to a man who waits for it inside: he takes it across and gives it there, where he has the time (1 January 2027) */
    if(!hkShape.old)segs.forEach(G=>G.fly.forEach(q=>{ const h=q.from, o=q.to; if(!o||o.si!==h.si||h.fo||h.clip||h.hit!=null||h.lk!=null||h.wall||!h.i)return; const u=h.si?1:-1; if(h.x1*u>7.4||o.x0*u<8.6)return; if(8-h.x0*u<=7.6*(h.t1-h.t0)){ h.x1=8*u; h.ov=1 } /* and the one he gives it to cannot be further in than he gets in the time */ if(!o.wall&&!o.clip&&o.hit==null){ const mx=8.8+6.3*(o.t0-h.t1); if(o.x0*u>mx)o.x0=mx*u } }));
    /* a man with the puck skates with it, and hardly ever in a straight line: real ones cover about four and a half metres a second with it, half as much again as from where they get it to where they let it go. So he curls, in from the boards or round whoever is on him (1 January 2027) */
    if(!hkShape.old)segs.forEach(G=>G.hold.forEach(h=>{ if(h.fo||h.clip||h.ov||h.hit!=null||h.lk!=null||h.wall||!h.i||h.t1-h.t0<0.7)return; const dx=h.x1-h.x0, dy=h.y1-h.y0, c=Math.hypot(dx,dy), L=TKR.cv*Math.min(3.2,h.t1-h.t0), am=Math.min(4.2,Math.sqrt(Math.max(0,L*L-c*c))*0.42); if(am<0.5)return; const my=(h.y0+h.y1)/2, mx=(h.x0+h.x1)/2; let nx=c>0.5?-dy/c:0.8, ny=c>0.5?dx/c:0.6; const h9=strHash("crl|"+d.seg+"|"+h.j+"|"+h.k)>>>0; let sg=h9&1?1:-1; if(Math.abs(my+ny*am*sg)>11||Math.abs(mx+nx*am*sg)>23.5&&Math.abs(mx)<23.5)sg=-sg; h.cv=[Math.max(-28.5-mx,Math.min(28.5-mx,nx*am*sg)),Math.max(-11.6-my,Math.min(11.6-my,ny*am*sg))] }));
    if(!hpPlan.oldRub)segs.forEach(G=>G.hold.forEach(h=>{ if(h.fo||h.clip||h.hit!=null||h.lk!=null||!h.i||h.t1-h.t0<1)return; const h9=strHash("rub|"+d.seg+"|"+h.j+"|"+h.k)>>>0; if(h9%100>=15)return; const e=Math.max(0,Math.min(N-1,Math.round(h.t0/TK_H))), o=1-h.si, sh=hpOut(mv[h.j].oShort||0); let b=-1, bd=9; for(let i=1;i<6;i++){ if(sh.has(i))continue; const D=Math.hypot(men[o][i].qx[e]-h.x0,men[o][i].qy[e]-h.y0); if(D<bd){ bd=D; b=i } } if(b>0)h.rb=[o,b,Math.abs(h.y0)>9.5?(h.y0>0?-1:1):h9&1024?1:-1] }));
    /* a passage is laid when it is wanted, and the one after it a sixth at a time while this one is watched: all of a stretch at once held the picture up for an eighth of a second */
    const lay=function*(G){ const n0=G.n0, n=G.n, tx=new Float64Array(n), ty=new Float64Array(n), w=new Float64Array(n), ix=t=>Math.max(0,Math.min(n-1,Math.round(t/TK_H)-n0)), H=G.hold, F0=G.fly, M=men.map(A=>A.map(m=>({qx:m.qx.slice(n0,n0+n),qy:m.qy.slice(n0,n0+n),gx:new Float64Array(n),gy:new Float64Array(n),X:new Float64Array(n),Y:new Float64Array(n),mu:new Float64Array(n)})));
      const jn=new Uint16Array(n); { let j=G.a; for(let e=0;e<n;e++){ while(j<G.b&&(n0+e)*TK_H>tn(mv[j].f1))j++; jn[e]=j } }
      const FO=G.fo?(()=>{ const m=mv[G.a], a=m.T[0], s=m.side, a0=a.a, y0=a.ay, A=[null,[a0-0.13,y0-0.12],[a0-0.13,y0+0.12],[a0-0.014,y0],[a0-0.025,y0-0.09],[a0-0.025,y0+0.09]], D=[null,[a0+0.13,y0-0.12],[a0+0.13,y0+0.12],[a0+0.014,y0],[a0+0.025,y0-0.09],[a0+0.025,y0+0.09]], O=[]; O[s]=A.map(q=>q&&[toX(s,q[0]),toY(s,Math.max(0.05,Math.min(0.95,q[1])))]); O[1-s]=D.map(q=>q&&[toX(s,q[0]),toY(s,Math.max(0.05,Math.min(0.95,q[1])))]); return O })():null, foE=FO?ix(tn(mv[G.a].T[0].f)+0.35):0;
      /* his own stride: he never stands on his place, he skates round it at a steady pace, leaning one way and then the other, and goes with it when it moves */
      M.forEach((A,si)=>A.forEach((m,i)=>{ if(!i){ m.gx.set(m.qx); m.gy.set(m.qy); return } const h0=strHash("hks|"+d.seg+"|"+n0+"|"+si+"|"+i)>>>0, r=mulberry32(h0), ld=Math.round((hkShape.old?TKW:TKR).ld/TK_H); let px=FO?FO[si][i][0]:m.qx[0], py=FO?FO[si][i][1]:m.qy[0], th=Math.atan2(m.qy[Math.min(n-1,20)]-py,m.qx[Math.min(n-1,20)]-px)+(r()-0.5), v=FO?0.5:3, k0=0, k1=(r()*2-1), ku=0, kl=0.8+r()*1.2, j=-1, pc=1; const RL=!hkShape.old, W=RL?TKR:TKW;
        /* real men are not on the middle place of their job: each is off it by some metres, a few seconds at a time, and that is most of what makes a real picture of ten look alive */
        if(RL){ const kn=()=>{ const a=r()+r()+r()-1.5, b=r()+r()+r()-1.5; return [a*2*W.ox,b*2*W.oy,W.op*(0.6+r()*0.9)] }; let p0=kn(), p1=kn(), p2=kn(), p3=kn(), c=r(); const X=m.qx.slice(), Y=m.qy.slice(); for(let e=0;e<n;e++){ c+=TK_H/p1[2]; if(c>=1){ c-=1; p0=p1; p1=p2; p2=p3; p3=kn() } const g=q=>p1[q]+0.5*c*(p2[q]-p0[q]+c*(2*p0[q]-5*p1[q]+4*p2[q]-p3[q]+c*(3*(p1[q]-p2[q])+p3[q]-p0[q])));
            const u=Math.min(1,Math.max(0,(Math.hypot(24.6-Math.abs(X[e]),Y[e])-1)/5))*0.6+0.4; const gl=Math.abs(X[e])<24.2?23.9:28.8; /* nobody wanders in behind the net whose place is in front of it */ m.qx[e]=Math.max(-gl,Math.min(gl,X[e]+g(0)*u)); m.qy[e]=Math.max(-12.1,Math.min(12.1,Y[e]+g(1)*u)) } }
        for(let e=0;e<n;e++){ m.gx[e]=px; m.gy[e]=py; if(FO&&e<foE)continue; if(jn[e]!==j){ j=jn[e]; pc=1+(paceAt(si,i,j)-1)*2 } const z=Math.min(n-1,e+ld), dx=m.qx[z]-px, dy=m.qy[z]-py, D=Math.hypot(dx,dy), nt=Math.min(1,Math.max(0.35,(Math.hypot(24-Math.abs(m.qx[z]),m.qy[z])-1.5)/4)) /* in front of the net a man holds his ground */; ku+=TK_H; if(ku>kl){ ku=0; k0=k1; k1=(r()*2-1); k1=Math.sign(k1)*(0.35+0.65*Math.abs(k1)); kl=0.8+r()*1.2 }
          const turn=(k0+(k1-k0)*hlEase(ku/kl))*W.turn, home=Math.min(1,Math.max(0,(D-W.r0*nt)/W.r1)); let da=Math.atan2(dy,dx)-th; da=Math.atan2(Math.sin(da),Math.cos(da)); /* the boards turn him, and the goal line where his place is in front of it */ if(Math.abs(px)>23.6&&Math.abs(m.qx[z])<24.2&&Math.cos(th)*px>0)da=(Math.sin(th)*px>0?1:-1)*1.6; else if(Math.abs(py)>11.3&&Math.sin(th)*py>0)da=(Math.cos(th)>0?-1:1)*Math.sign(py)*1.2;
          const om=Math.max(-3.2,Math.min(3.2,turn*(1-home)+da*(home*3.2+(Math.abs(py)>11.3||Math.abs(px)>23.6&&Math.abs(m.qx[z])<24.2?2.5:0)))); th+=om*TK_H; const want=Math.min(TK_CAP*pc,((RL?W.v*(i>2?W.vf:1)*Math.min(1,W.v0+D/W.vr):W.v*(0.55+0.45*nt))+Math.max(0,D-W.r0*nt-1.5)*0.9)*pc)*(1-0.22*Math.min(1,Math.abs(om)/2.5)); v+=Math.max(-4,Math.min(3.4,(want-v)*2.2))*TK_H; px+=Math.cos(th)*v*TK_H; py+=Math.sin(th)*v*TK_H; px=Math.max(-29,Math.min(29,px)); py=Math.max(-12.4,Math.min(12.4,py)); if(RL&&mv[j].side===si){ /* he waits at their line for the puck, and so sets off from there when it comes */ const u=si?1:-1, p9=RX(bx[Math.min(N-1,n0+e+TKR.wl)])*u; const L9=6.2-hkDep(h0,n0+e); if(p9<7.5&&p9>-24&&px*u>L9)px=Math.max(L9,px*u-0.75)*u } if(RL){ const q=hkRound(px,py,0.3); if(q){ px=q[0]; py=q[1] } } } }));
      /* how far up each man may be at each step: short of their line, at his own depth, while the puck is out; once it is over, as far as a man gets who was skating at the line when it went. The man with it is not held (1 January 2027) */
      const lim=(si,i)=>{ const u=si?1:-1, R=new Float64Array(n).fill(99), h9=strHash("dep|"+d.seg+"|"+si+"|"+i)>>>0; let c=99, D=0; for(let e=0;e<n;e++){ const p=(G.px?G.px[e]:RX(bx[n0+e]))*u; if(mv[jn[e]].side!==si){ c=99; continue } if(p<7.1){ c=0; D=hkDep(h9,n0+e); R[e]=6.4-D*(p>-10?1:0.4) } else if(c<30){ c++; const t=c*TK_H; R[e]=6.4-D+(t<1?5*t+t*t:6+6.8*(t-1)) } } H.forEach(h=>{ if(h.si!==si||h.i!==i)return; for(let e=Math.max(0,ix(h.t0)-1);e<=Math.min(n-1,ix(h.t1)+1);e++)R[e]=99 }); return R };
      /* and the man who has it at the point keeps it in: his stick is out in front of him, so he stands a step inside their line (1 January 2027) */ const keep=(si,i)=>{ const u=si?1:-1, R=new Float64Array(n).fill(-99); H.forEach(h=>{ if(h.si===si&&h.i===i&&!h.fo&&!h.clip&&h.lk==null&&h.x0*u>=8.2&&h.x1*u>=8.2)for(let e=Math.max(0,ix(h.t0));e<=Math.min(n-1,ix(h.t1));e++)R[e]=9.2 }); return R };
      for(let it=0;it<TK_IT;it++){ for(let si=0;si<2;si++)for(let i=0;i<6;i++){ const m=M[si][i], put=(e,x,y,W)=>{ if(e<0||e>=n)return; const q=w[e]+W; tx[e]=(tx[e]*w[e]+x*W)/q; ty[e]=(ty[e]*w[e]+y*W)/q; w[e]=q };
          for(let e=0;e<n;e++){ tx[e]=m.gx[e]; ty[e]=m.gy[e]; w[e]=1 }
          if(!i)F0.forEach(q=>{ /* out of his crease, round the post, the puck stopped on the boards behind the net, and home */ if(!q.gk||q.s===si)return; const u=Math.sign(q.x), v=Math.sign(q.y)||1, W=hkShape.old?[[q.t0+0.15,u*25.1,0],[q.t0+0.75,u*26,v*1.95],[q.t1-1.05,u*28.1,v*1.5],[q.t1-0.35,u*28.1,v*1.5],[q.t1+0.35,u*26,v*1.95],[q.t1+1,u*25.1,0]]:[[q.t0-0.25,u*24.9,0],[q.t0+0.25,u*24.1,v*1.5],[q.t0+0.75,u*26,v*2],[q.t1-1.05,u*28.1,v*1.6],[q.t1-0.35,u*28.1,v*1.6],[q.t1+0.3,u*26,v*2],[q.t1+0.8,u*24.1,v*1.5],[q.t1+1.3,u*24.9,0]]; for(let z=0;z<W.length-1;z++){ const A=W[z], B=W[z+1]; for(let e=Math.max(0,Math.ceil(A[0]/TK_H)-n0);e<n&&(n0+e)*TK_H<=B[0];e++){ const c=((n0+e)*TK_H-A[0])/(B[0]-A[0]); put(e,A[1]+(B[1]-A[1])*c,A[2]+(B[2]-A[2])*c,25) } } });
          if(FO&&i)for(let e=0;e<=foE;e++)put(e,FO[si][i][0],FO[si][i][1],400);
          if(i){ H.forEach(h=>{ if(h.fo)return; if(h.lk!=null&&h.ot[0]===si&&h.ot[1]===i){ /* the one who lost it goes for it as well, and is half a stride late */ const b=ix(h.t0); for(let e=b-3;e<=b+2;e++)put(e,h.x0-(si?1:-1)*0.95,h.y0+(i%2?0.7:-0.7),e===b?60:15); return } if(h.rb&&h.rb[0]===si&&h.rb[1]===i){ /* shoulder to shoulder with him */ const c=M[h.si][h.i], a=ix(h.t0+0.25), b=ix(h.t1-0.1); if(it)for(let e=a;e<=b;e++)put(e,c.X[e]-(h.si?1:-1)*0.12,c.Y[e]+h.rb[2]*0.82,Math.min(40,4+(e-a)*6)); return } if(h.si===si&&h.i===i){ const a=ix(h.t0), b=ix(h.t1), W=h.clip?14:h.wall?12:hkShape.old?TKW.pk:TKR.pk; for(let e=a;e<=b;e++){ const u=b>a?(e-a)/(b-a):1, cv=h.cv?Math.sin(Math.PI*u):0; put(e,h.x0+(h.x1-h.x0)*u+(cv?h.cv[0]*cv:0),h.y0+(h.y1-h.y0)*u+(cv?h.cv[1]*cv:0),W) } if(h.clip)put(b,h.x1,h.y1,4000); else if(h.wall)put(b,h.x1,h.y1,120) }
              /* the man who hits him: there with him */ else if(h.hit===i&&h.si!==si){ const c=M[h.si][h.i], b=ix(h.t1), o=(si?1:-1)*0.8; for(let e=b-3;e<=b+3;e++){ const z=Math.max(0,Math.min(n-1,e)); put(e,it?c.X[z]+(Math.abs(h.y1)>10?o*0.6:o):h.x1+o,(it?c.Y[z]:h.y1)-(h.y1>10?0.5:h.y1<-10?-0.5:0),e===b?120:25) } } });
            /* he is going to give it to somebody: then he is not standing in front of the net with it. Out to the wing or back to the top of the circles */
            if(it&&!hpPlan.oldSlot)H.forEach(h=>{ if(!h.pass||h.fo||h.si!==si||h.i!==i)return; const a=ix(h.t0), b=ix(h.t1), u=si?1:-1; for(let e=a;e<=b;e++){ const D=24.6-m.X[e]*u, y=m.Y[e], r=Math.hypot(D,y); if(D<=-0.3||r>=HK_SLOT+0.6||Math.abs(y)>D*1.3+2)continue; const g=y===0?(i%2?1:-1):Math.sign(y), z=D<4.5?[D,g*(D*1.3+2.4)]:[D*(HK_SLOT+0.9)/r,y*(HK_SLOT+0.9)/r]; put(e,(24.6-z[0])*u,z[1],e===b?1500:e>b-8?200:30) } });
            /* the man who takes it off him, or who is first to it loose */ (G.pick||[]).forEach(q=>{ if(q.si!==si||q.i!==i)return; const b=ix(q.t), c=q.loose?null:H.find(h=>h.t1>=q.t-0.06&&h.t1<=q.t+0.06&&h.si!==si), o=(si?1:-1)*0.7; for(let e=b-3;e<=b+2;e++){ const z=Math.max(0,Math.min(n-1,e)), m2=c&&it?M[c.si][c.i]:null; put(e,m2?m2.X[z]+o:q.x,m2?m2.Y[z]:q.y,e===b?90:20) } });
            /* nobody over the line before the puck */ if(it&&hkShape.old)for(let e=foE+1;e<n;e++){ const j=jn[e]; if(mv[j].side!==si)continue; const u=si?1:-1, p=G.px?G.px[e]*u:RX(bx[n0+e])*u, x=m.X[e]*u; if(p<6.9&&p>-12&&x>6.3)put(e,6*u,m.Y[e],x>6.7?14:5) }
            if(it&&!hkShape.old){ const u=si?1:-1, R=lim(si,i); for(let e=foE+1;e<n;e++){ const x=m.X[e]*u; if(x>R[e])put(e,R[e]*u,m.Y[e],TKR.os) } const K9=keep(si,i); for(let e=foE+1;e<n;e++)if(m.X[e]*u<K9[e])put(e,K9[e]*u,m.Y[e],TKR.os) }
            /* and the man with it does not take his curl over that line and back (1 January 2027) */ if(it&&!hkShape.old)H.forEach(h=>{ if(h.si!==si||h.i!==i||h.fo||h.clip)return; const u=si?1:-1, p=h.x0*u, q=h.x1*u, a=ix(h.t0), b=ix(h.t1); if(p>7.2&&q>7.2){ for(let e=a;e<=b;e++)if(m.X[e]*u<8)put(e,8.3*u,m.Y[e],80) } else if(p<6.6&&q<6.6){ for(let e=a;e<=b;e++)if(m.X[e]*u>6.2)put(e,5.9*u,m.Y[e],80) } });
            /* the goal and the man in it are in the way: round them */ if(it&&!hkShape.old)for(let e=foE+1;e<n;e++){ const q=hkRound(m.X[e],m.Y[e],0.15); if(q)put(e,q[0],q[1],TKR.nt) }
            /* two of a side keep out of each other's way, and everybody goes round a goalkeeper, not through him */ const R2=hkShape.old?3:TKR.ap, g9=hkShape.old?1:4; if(it)for(let e=foE+1;e<n;e++){ const x=m.X[e], y=m.Y[e]; for(let o=1;o<6;o++){ if(o===i)continue; const q=M[si][o], dx=x-q.X[e], dy=y-q.Y[e], D=Math.hypot(dx,dy); if(D<R2){ const c=D||0.01; put(e,x+(D?dx/c:i<o?-1:1)*(R2+0.1-D)*0.6,y+dy/c*(R2+0.1-D)*0.6,D<2.4?6:2) } }
              for(let o=0;o<2;o++){ const q=M[o][0], up=o?-1:1, dx=x-q.X[e], dy=y-q.Y[e], D=Math.hypot(dx,dy); if(D<1.6){ const sy=dy||(i%2?0.1:-0.1), ax=Math.max(dx*up,0.4)*up, c=Math.hypot(ax,sy); put(e,q.X[e]+ax/c*1.75,q.Y[e]+sy/c*1.75,(D<1.3?9:4)*g9) } } } }
          if(i&&it){ /* no faster than he can go: the pace is held down where he went over it */ let j=-1, cap=TK_CAP; for(let e=0;e<n-1;e++){ if(jn[e]!==j){ j=jn[e]; cap=TK_CAP*(1+(paceAt(si,i,j)-1)*1.4)*(mv[j].m.rush?(hkShape.old?1.27:i>2?1.1:1.1):1)*(hkShape.old?1:0.92) } const v=Math.hypot(m.X[e+1]-m.X[e],m.Y[e+1]-m.Y[e])/TK_H; m.mu[e]=v>cap*0.94?Math.min(hkShape.old?40:80,(m.mu[e]+(hkShape.old?0.15:0.3))*Math.pow(v/(cap*0.94),4)):m.mu[e]*0.8 } }
          hkGlide(tx,ty,w,m.mu,i?(hkShape.old?TK_LAM:TKR_LAM):0.12,TK_H,m.X,m.Y);
          if(i&&it>=TK_IT-2&&!hkShape.old){ /* what the pull did not settle is settled here: onside, and round the goal (and once before the last time round, so the puck and the rest know of it) */ const u=si?1:-1, R=lim(si,i), K9=keep(si,i), T9=new Uint8Array(n); let ch=0; for(let e=foE+1;e<n;e++)if(m.X[e]*u>R[e]+0.5){ m.X[e]=(R[e]+0.5)*u; T9[e]=1; ch=1 } else if(m.X[e]*u<K9[e]-0.4){ m.X[e]=(K9[e]-0.4)*u; T9[e]=1; ch=1 }
            /* and from there he skates to where he would have been: he was there in one stride, ten metres a second from a standstill (1 January 2027) */ for(let e=Math.max(2,foE+2),on=0,v=0;e<n;e++){ if(T9[e]&&m.X[e]*u<8){ on=1; v=Math.max(0.35,(m.X[e]-m.X[e-1])*u); continue } if(!on)continue; v=Math.min(CU9,v+0.06); if((m.X[e]-m.X[e-1])*u>v){ m.X[e]=m.X[e-1]+v*u; T9[e]=1 } else on=0 }
            if(ch)for(let q=0;q<3;q++){ const X0=m.X.slice(); for(let e=Math.max(1,foE+1);e<n-1;e++)if(T9[e]||T9[e-1]||T9[e+1]||T9[Math.max(0,e-3)]||T9[Math.min(n-1,e+3)])m.X[e]=(X0[e-1]+2*X0[e]+X0[e+1])/4 }
            const cl=H.filter(h=>h.clip&&h.si===si&&h.i===i).map(h=>[ix(h.t1)-4,ix(h.t1)+1]); hkClear(m.X,m.Y,n,foE+1,e=>cl.some(c=>e>=c[0]&&e<=c[1])) } }
        /* the puck, from man to man */
        if(!G.px){ G.px=new Float64Array(n); G.py=new Float64Array(n); G.tr=new Float32Array(n); G.k=new Uint8Array(n) }
        G.fly.forEach(q=>{ if(!q.to)return; const A=M[q.from.si][q.from.i], B=M[q.to.si][q.to.i], a=ix(q.t0), b=ix(q.to.t0), D=Math.hypot(B.X[b]-A.X[a],B.Y[b]-A.Y[a]); q.t1=q.to.t0=Math.min(q.t0+Math.max(0.12,D/HP_V+0.06),Math.max(q.t0+0.2,q.to.t1-0.12)) });
        for(let e=0;e<n;e++){ const t=(n0+e)*TK_H, p=hpTrkPuck(G,M,t,n0); G.px[e]=p[0]; G.py[e]=p[1]; G.tr[e]=p[2] } if(it<TK_IT-1)yield it }
      delete G.px; delete G.py; delete G.tr; delete G.k; G.M=M; G.gen=null };
    segs.forEach(G=>{ G.gen=lay(G) });
    return P.trk={segs,N,TS} }
  function hpLay(G,all){ if(G&&!G.M)do{ G.gen.next() }while(all&&!G.M) }
  /* where he is at a moment: one curve through his steps */
  const tkAt=(A,z,n)=>{ const k=Math.max(0,Math.min(n-2,Math.floor(z))), e=Math.max(0,Math.min(1,z-k)), a=A[k?k-1:0], b=A[k], c=A[k+1], q=A[k+2<n?k+2:n-1]; return b+0.5*e*(c-a+e*(2*a-5*b+4*c-q+e*(3*(b-c)+q-a))) };
  /* round the boards: hard into the corner, along the glass and behind the net, slowing as it goes */
  function hpRim(a,b,u,more){ const q=Math.sign(b[0])||1, v=Math.sign(b[1])||1, P=[a,[q*20.5,v*12.4],[q*25,v*11.6],[q*28,v*8.8],[q*29,v*5],b], L=[0]; for(let i=1;i<P.length;i++)L[i]=L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]); const z=L[L.length-1]*(1-Math.pow(1-u,1.45)); let i=1; while(i<P.length-1&&z>L[i])i++; const w=Math.min(1,(z-L[i-1])/(L[i]-L[i-1])); return [P[i-1][0]+(P[i][0]-P[i-1][0])*w,P[i-1][1]+(P[i][1]-P[i-1][1])*w].concat(more) }
  /* the puck at t (seconds into the stretch): [x, y, how far the pass has gone (0 on his blade, 1 there), the flight, the man who has it] */
  function hpTrkPuck(G,M,t,n0){ const F=G.fly, H=G.hold, n=G.n, at=(h,q)=>{ const m=M[h.si][h.i], z=q/TK_H-n0; return [tkAt(m.X,z,n),tkAt(m.Y,z,n)] }; let q=null, k=-1; for(let i=0;i<F.length;i++){ if(F[i].t0<=t)k=i; else break } q=k>=0?F[k]:null;
    if(!q){ const h=H[0]; if(h.fo)return [h.x0,h.y0,0,null,null,null,0]; const p=at(h,t); return [p[0],p[1],0,null,h,h,0] }
    if(t<q.t1&&q.bd){ const a=at(q.from,q.t0), b=q.bd, v=Math.min(1,(t-q.t0)/(q.tl-q.t0)), w=t>q.tl?hlEase(Math.min(1,(t-q.tl)/Math.max(0.1,q.t1-q.tl))):0, u=(t-q.t0)/(q.t1-q.t0); return v<1?[a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v,u,q,q.from,null,v]:[b[0]+(q.x-b[0])*w,b[1]+(q.y-b[1])*w,u,q,q.from,null,1] }
    if(t<q.t1){ const u=(t-q.t0)/(q.t1-q.t0), e=q.to?1-Math.pow(1-u,1.25):1-Math.pow(1-u,1.4), a=q.from.fo?[q.from.x0,q.from.y0]:at(q.from,q.t0), b=q.to?at(q.to,q.t1):[q.x,q.y]; if(q.gk)return hpRim(a,b,Math.min(1,(t-q.t0)/Math.max(0.5,q.t1-q.t0-0.75)),[u,q,q.from.fo?null:q.from,null,1]); if(q.to&&!hkShape.old){ const w=hkBend(a,b); if(w){ const L=Math.hypot(b[0]-a[0],b[1]-a[1]), z=Math.sin(Math.PI*e)*w/L; return [a[0]+(b[0]-a[0])*e-(b[1]-a[1])*z,a[1]+(b[1]-a[1])*e+(b[0]-a[0])*z,u,q,q.from.fo?null:q.from,q.to,e] } } return [a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e,u,q,q.from.fo?null:q.from,q.to,e] }
    /* it is his; at the end of a move, whoever has it next takes it over */
    const nx=H[H.indexOf(q.to)+1]||null, z=q.to?null:H.find(h=>h.j===q.j+1&&h.k===0); let h=q.to; if(q.to&&nx&&nx.j===q.j+1&&nx.k===0&&t>=nx.t0){ const u=hlEase(Math.min(1,(t-nx.t0)/0.3)), a=at(q.to,t), b=at(nx,t), o=hkOutNet(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u); return [o[0],o[1],0,q,q.to,nx,u] }
    if(!q.to){ if(z&&t>=z.t0-0.15){ const b=at(z,t), D=hkShape.old?0:Math.hypot(b[0]-q.x,b[1]-q.y), u=hlEase(Math.min(1,(t-z.t0+0.15)/Math.max(0.3,Math.min(1,D/13)))), o=hkOutNet(q.x+(b[0]-q.x)*u,q.y+(b[1]-q.y)*u); return [o[0],o[1],t>=z.t0?0:1,q,null,z,u] } return [q.x,q.y,1,q,null,null,0] }
    const p=at(h,t); return [p[0],p[1],1,q,h,h,0] }
  /* the same for the real places: a man settles when he is where he should be */ const TKR={v:7.6,vf:1.12,v0:0.1,vr:4,ld:0.9,r0:1.5,r1:4,turn:0.6,ox:7,oy:5.3,op:2.6,cv:8,pk:14,wl:0,ow:25,os:60,ol:9.5,nt:100,ap:5.2,kp:4.5};
  const CU9=0.86;   /* metres in a tenth of a second */
  const TKW={v:7,ld:0.8,r0:1.8,r1:3.4,turn:1.8,bk:12,fw:16,by:7,fy:12,sb:16,sf:20,pk:9};
  function hpTkAt(L,d,P,mv,k,f){ const R=hpTrk(L,d,P), mi=P.moves.indexOf(mv), gi=R.segs.findIndex(G=>mi>=G.a&&mi<=G.b), G=R.segs[gi]; hpLay(G,1); hpLay(R.segs[gi+1]); const t=f*R.TS, z=t/TK_H-G.n0, p=hpTrkPuck(G,G.M,t,G.n0), q=p[3]; let nCl=0, lagM=0; const e=Math.max(0,Math.min(G.n-1,Math.round(z)));
    G.M.forEach(A=>A.forEach((m,i)=>{ if(i&&m.mu[e]>0.5){ nCl++; lagM+=Math.hypot(m.X[e]-m.qx[e],m.Y[e]-m.qy[e]) } }));
    /* how long until the puck goes in over their line, s; 99 where it is in already or does not */ let cross=99; if(!hkShape.old&&(!hpDraw.tko||hpDraw.tko.sg!==(L.drives||[]).indexOf(d)+"|"+gi+"|"+R.segs.length)){ const u=mv.side?1:-1; if(p[0]*u<7.2)for(let c=1;c<36&&e+c*2<G.n;c++)if(hpTrkPuck(G,G.M,t+c*0.2,G.n0)[0]*u>7.2){ cross=c*0.2; break } }
    return {cross,sg:(L.drives||[]).indexOf(d)+"|"+gi+"|"+R.segs.length,pos:G.M.map(A=>A.map(m=>[tkAt(m.X,z,G.n)/60+0.5,tkAt(m.Y,z,G.n)/26+0.5])),bx:p[0]/60+0.5,by:p[1]/26+0.5,tr:q&&q.j===mi&&q.k===k?p[2]:0,free:q&&!q.to&&(q.j===mi&&q.k===k||q.lk&&(p[2]===1||t<q.t1))?1:0, lk:q&&q.lk&&!q.to&&!(p[4]===null&&p[2]===0)&&t<q.t1+0.3?1:0, rb:(()=>{ const h=p[4]&&p[4]===p[5]?p[4]:null; return h&&h.rb&&t>h.t0+0.3&&t<h.t1?[h.si,h.i,h.rb[0],h.rb[1],h.rb[2],h.j+"|"+h.k]:null })(),by1:p[4]&&[p[4].si,p[4].i],by2:p[5]&&[p[5].si,p[5].i],e:p[6],nCl,lagM} }
  function hpDraw(x,W,H,d,f){
    const L=live, P=hpPlan(L,d); let mv=P.moves.find(m=>f>=m.f0&&f<=m.f1)||P.moves.filter(m=>m.f0<=f).pop()||P.moves[0]; if(!mv){ ambient(x,W,H); return }
    const T=mv.T; let k=0; while(k<T.length-2&&f>T[k+1].f)k++;
    const a=T[k], b=T[Math.min(T.length-1,k+1)], u=b.f>a.f?Math.max(0,Math.min(1,(f-a.f)/(b.f-a.f))):1, rt=HP2()&&evPB.rt, msF=hpMsF(d), TK=rt&&HP34()&&!hpDraw.old?hpTkAt(L,d,P,mv,k,f):null, PK=rt&&!TK?hpPuck(T,k,f,msF):null;
    const tr=TK?TK.tr:rt?PK.tr:Math.min(1,u/0.6), e=a.k==="ice"||a.k==="shot"?tr:hlEase(tr), pa=TK?0:rt?PK.a:hlLerp(a.a,b.a,e), py=TK?0:rt?PK.ay:hlLerp(a.ay,b.ay,e);
    const s=mv.side, rv=hkRev(hkT0(d)+0.5,hkOT(d)||d.so), rs=rv?-1:1, ab=q=>rv?[1-q[0],1-q[1]]:q /* a place on the rink itself, a bench or a box: the other way round when the play is */, toS=(X,Y)=>{ if(rv){ X=1-X; Y=1-Y } return [W*PADX+X*W*(1-2*PADX), H*PADY+Y*H*(1-2*PADY)] }, toR=(sd,aa,yy)=>sd===0?[1-aa,1-yy]:[aa,yy];
    let pos, bx, by; if(TK){ pos=TK.pos; bx=TK.bx; by=TK.by; if(k===0&&a.k==="faceoff"&&f<=a.f+0.0015)m3Hint({fo:1}) } else {
    // the shapes a moment behind the puck
    const shapeAt=fq=>{ const mm=P.moves.find(q=>fq>=q.f0&&fq<=q.f1)||mv, TT=mm.T; let kk=0; while(kk<TT.length-2&&fq>TT[kk+1].f)kk++;
      if(rt){ const fly=HP34()&&(TT[kk].k==="shot"||TT[kk].k==="ice"&&mm.end==="wide"), q=fly?TT[kk]:hpPuck(TT,kk,fq,msF), sh=hpShape(q.a,q.ay,mm.side); /* round 121: nobody chases a shot in flight */ return {s:mm.side,A:sh.A.map(p=>toR(mm.side,p[0],p[1])),D:sh.D.map(p=>toR(mm.side,p[0],p[1]))} }
      const A=TT[kk], B=TT[Math.min(TT.length-1,kk+1)], uu=B.f>A.f?Math.max(0,Math.min(1,(fq-A.f)/(B.f-A.f))):1, tt=hlEase(Math.min(1,uu/0.6));
      const sh=hpShape(hlLerp(A.a,B.a,tt),hlLerp(A.ay,B.ay,tt),mm.side); return {s:mm.side,A:sh.A.map(p=>toR(mm.side,p[0],p[1])),D:sh.D.map(p=>toR(mm.side,p[0],p[1]))} };
    const acc=[[],[]]; (rt?(HP34()?HP_WIN:[0,1,2,3,4,5,6,7,8,9]).map(q=>q*80/msF):HP2()?[0,0.0025,0.005,0.0075,0.01,0.0125,0.015,0.0175,0.02,0.0225]:[0,0.005,0.01,0.015]).forEach((dt,q)=>{ const w=HP2()?1:4-q, S=shapeAt(Math.max(0,f-dt)); [[S.s,S.A],[1-S.s,S.D]].forEach(([si,arr])=>arr.forEach((p,i)=>{ if(!acc[si][i])acc[si][i]=[0,0,0]; acc[si][i][0]+=p[0]*w; acc[si][i][1]+=p[1]*w; acc[si][i][2]+=w })) });
    pos=[0,1].map(si=>acc[si].map(o=>[o[0]/o[2],o[1]/o[2]]));
    // round 132 (engine 43, as soccer's round 131): the side with the puck felt over the last three seconds, not the
    // window above: a change of possession swung all ten skaters from one shape to the other inside it (the cap held men
    // back in 12-13% of frames); the puck's place still over the window, the two shapes blended by how much of the three
    // seconds each side had it
    let has=[0.5,0.5]; if(rt&&HP34()&&typeof ENGINE_V!=="undefined"&&ENGINE_V>=43){ const pk=fq=>{ const mm=P.moves.find(q=>fq>=q.f0&&fq<=q.f1)||mv, TT=mm.T; let kk=0; while(kk<TT.length-2&&fq>TT[kk+1].f)kk++;
        const fly=(TT[kk].k==="shot"||TT[kk].k==="ice"&&mm.end==="wide"), q=fly?TT[kk]:hpPuck(TT,kk,fq,msF), R=toR(mm.side,q.a,q.ay); return [R[0],R[1],mm.side] };
      const win=HP_WIN; let px=0, py2=0; win.forEach(q=>{ const P2=pk(Math.max(0,Math.min(1,f-q*80/msF))); px+=P2[0]; py2+=P2[1] }); px/=win.length; py2/=win.length;
      let h0=0; for(let q=0;q<30;q++)if(pk(Math.max(0,Math.min(1,f-q*100/msF)))[2]===0)h0++; const hs=[h0/30,1-h0/30]; has=hs;
      const att=[0,1].map(sd=>{ const c=toR(sd,px,py2), sh=hpShape(c[0],c[1],sd); return {A:sh.A.map(p=>toR(sd,p[0],p[1])),D:sh.D.map(p=>toR(sd,p[0],p[1]))} });
      pos=[0,1].map(si=>att[si].A.map((p,i)=>{ const q=att[1-si].D[i]||p, h=hs[si]; return [h*p[0]+(1-h)*q[0],h*p[1]+(1-h)*q[1]] })) }
    // round 111: skaters never stand still: each loops round his spot on the game's clock (about 2 m/s; a frozen frame is still)
    // round 121 (Ian: "they aren't really using the perimeter or edges of the rink"; no repeating loops): engine 34 and on,
    // each skater moves between points of his own, a new one every second or two (hockey's pace), and the wingers' and
    // the D's points lean out to the boards; eased, seeded by the man and the moment, never the same figure twice
    if(rt&&typeof ENGINE_V!=="undefined"&&ENGINE_V>=34){ const gs=(hkT0(d)+f*hkSpan(d))*60, hz=(k,a,b)=>((strHash("hkw|"+a+"|"+b+"|"+k)>>>0)%2001)/1000-1;
      pos=pos.map((A,si)=>A.map((q,i)=>{ if(i===0)return q; const per=1.1+((strHash("hkp|"+si+"|"+i)>>>0)%1400)/1000, t=gs/per+i*0.41+si*0.73, k=Math.floor(t), e=t-k, sm=e*e*(3-2*e), out=q[1]<0.5?-1:1, bd=i===4||i===5||i===1||i===2;
        const wx=hlLerp(hz(k,si,i),hz(k+1,si,i),sm)*0.05, wy0=hlLerp(hz(k+5003,si,i),hz(k+5004,si,i),sm)*0.08, board=bd?Math.max(0,hz(k+911,si,i))*0.07*out:0;
        return [q[0]+wx,Math.max(0.03,Math.min(0.97,q[1]+wy0+board))] })) }
    else if(rt){ const gs=(hkT0(d)+f*hkSpan(d))*60; pos=pos.map((A,si)=>A.map((q,i)=>i===0?q:[q[0]+Math.sin(gs*0.75+i*2.1+si*1.3)*0.04,q[1]+Math.sin(gs*1.1+i*1.7+si*0.7)*0.075])) }
    [bx,by]=toR(s,pa,py);
    // a faceoff: both lines set at the dot, centres over the puck, wings on the hash marks, the D behind, until it's won
    const FOW=typeof ENGINE_V!=="undefined"&&ENGINE_V>=34?0.7:0.45;   // round 121 (Ian: "I haven't seen faceoffs"): the lines held set at the dot longer
    if(k===0&&a.k==="faceoff"&&u<FOW){ const w=1-hlEase(Math.max(0,(u/FOW-0.3)/0.7)), a0=a.a, y0=a.ay, o=1-s; if(w>0.45)m3Hint({fo:1});
      const FA=[null,[a0-0.13,y0-0.12],[a0-0.13,y0+0.12],[a0-0.014,y0],[a0-0.025,y0-0.09],[a0-0.025,y0+0.09]], FD=[null,[a0+0.13,y0-0.12],[a0+0.13,y0+0.12],[a0+0.014,y0],[a0+0.025,y0-0.09],[a0+0.025,y0+0.09]];
      for(let i=1;i<6;i++){ const pA=toR(s,FA[i][0],FA[i][1]), pD=toR(s,FD[i][0],FD[i][1]); pos[s][i]=[hlLerp(pos[s][i][0],pA[0],w),hlLerp(pos[s][i][1],pA[1],w)]; pos[o][i]=[hlLerp(pos[o][i][0],pD[0],w),hlLerp(pos[o][i][1],pD[1],w)] } }
    if(rt){ if(tr<1){ const A1=toR(s,PK.A.a,PK.A.ay), ax=A1[0], ay=A1[1]; pos[s][a.s]=[hlLerp(pos[s][a.s][0],ax,0.85*(1-tr)),hlLerp(pos[s][a.s][1],ay,0.85*(1-tr))] }
      const R0=PK.rcv||b, R1=toR(s,R0.a,R0.ay), [tx,ty]=tr<1?R1:[bx,by], wb=tr<1?0.95*hlEase(tr):1; pos[s][b.s]=[hlLerp(pos[s][b.s][0],tx,wb),hlLerp(pos[s][b.s][1],ty,wb)] }
    else { if(tr<1){ const [ax,ay]=toR(s,a.a,a.ay); pos[s][a.s]=[hlLerp(pos[s][a.s][0],ax,0.85*(1-tr)),hlLerp(pos[s][a.s][1],ay,0.85*(1-tr))] }
    { const [tx,ty]=toR(s,b.a,b.ay), wb=HP2()?0.95*hlEase(tr):0.4+0.55*tr; pos[s][b.s]=[hlLerp(pos[s][b.s][0],tx,wb),hlLerp(pos[s][b.s][1],ty,wb)] } }
    if(rt&&!hpDraw.old&&k+2<T.length){ const n2=T[k+2]; if(n2.s!==b.s&&n2.s!==a.s){ const [nx,ny]=toR(s,n2.a,n2.ay), left=Math.max(0,(b.f-f)*msF/1000), w=0.75*(1-Math.min(1,left/2.6)); pos[s][n2.s]=[hlLerp(pos[s][n2.s][0],nx,w),hlLerp(pos[s][n2.s][1],ny,w)] } }
    if(b.hit!=null&&tr>0.2){ const o=1-s, wh=0.8*hlEase(Math.min(1,(tr-0.2)/0.7)); /* he skates into it: he was put there in one picture */ pos[o][b.hit]=[hlLerp(pos[o][b.hit][0],bx,wh),hlLerp(pos[o][b.hit][1],by,wh)] }
    if(k===T.length-2&&mv.m.by!=null&&tr>0.5){ const o=1-s; pos[o][mv.m.by]=[hlLerp(pos[o][mv.m.by][0],bx,(tr-0.5)*1.6),hlLerp(pos[o][mv.m.by][1],by,(tr-0.5)*1.6)] }
    }
    /* the whistle after a save he holds on to: a beat with the puck in his glove or under it, men stopping round the crease, before the picture goes to the dot */
    let CV=-1, NG=null, SCR=null, OFN=null; if(M3.rec&&rt&&HP34()&&!hpDraw.old&&k===0&&a.k==="faceoff"&&f<T[0].f&&hpDraw.st&&!(P.fight&&P.moves[P.fight.i]===mv)){ const mi=P.moves.indexOf(mv), pm=P.moves[mi-1]; if(pm&&pm.end==="clip"&&pm.m.c.kind!=="goal"&&!pm.m.c.so){ /* one freeze in five does not end with the whistle: two of theirs have got to the crease, two of his go and see to them, hands to chests, till the linesman is in among it (30 December 2026) */ const scr=HKU("scrum",Math.round(pm.f0*1e5),d.seg)<0.2; const off9=!scr&&HKU("nof",Math.round(pm.f0*1e5),d.seg)<HK_NOF /* and in one of ten a man who could not stop takes the net with him: off its posts, and the goalie shoves it back on */; CV=m3Stop("cv|"+mi,scr?5200:off9?5000:1900); if(CV>=0){ const gs=1-pm.side, id=(L.drives||[]).indexOf(d)+"|"+mi; if(!hpDraw.cv||hpDraw.cv.id!==id)hpDraw.cv={id,p:hpDraw.st.pos.map(A=>A.map(q=>q.slice()))}; const p0=hpDraw.cv.p, G=p0[gs][0], up=G[0]<0.5?1:-1, near=[]; hpDraw.cvo=0; p0.forEach((A,si)=>A.forEach((q,i)=>{ if(i)near.push([Math.hypot((q[0]-G[0])*60,(q[1]-G[1])*26),si,i]) })); near.sort((x1,y1)=>x1[0]-y1[0]); const u1=hlEase(Math.min(1,CV/1.7)); SCR=null;
      pos=p0.map(A=>A.map(q=>q.slice())); near.forEach(([m,si,i],n)=>{ const q=p0[si][i], an=(n%2?-1:1)*(0.5+0.42*Math.floor(n/2)), R=n<4?2.3+0.5*(n%3):0, tx=n<4?G[0]+up*Math.cos(an)*R/60:q[0]+(G[0]-q[0])*0.12, ty=n<4?G[1]+Math.sin(an)*R/26:q[1]+(G[1]-q[1])*0.12, dd=Math.hypot((tx-q[0])*60,(ty-q[1])*26), w=u1*Math.min(1,5/Math.max(0.01,dd)); pos[si][i]=[q[0]+(tx-q[0])*w,q[1]+(ty-q[1])*w] }); bx=G[0]+up*0.35/60; by=G[1]; m3Hint({fo:0});
      if(off9){ const w0=near.find(z=>z[1]===1-gs), fy=(w0?p0[1-gs][w0[2]][1]:0)>=G[1]?1:-1; if(w0){ const i=w0[2], q=p0[1-gs][i], a=Math.min(1,CV/0.75), e=1-(1-a)*(1-a), sl=1-Math.exp(-Math.max(0,CV-0.75)*2.4), tx=G[0]-up*(0.5+1.7*sl)/60, ty=0.5+fy*(1.75+0.5*sl)/26; pos[1-gs][i]=[q[0]+(tx-q[0])*e,q[1]+(ty-q[1])*e]; const o=CV<0.7?0:1-Math.exp(-(CV-0.7)*5), b=hlEase(Math.max(0,Math.min(1,(CV-3.2)/1.1))); OFN={i,si:1-gs,t:CV,gs}; pos[gs][0]=[G[0]-up*0.25*o*(1-b)/60,G[1]-fy*0.45*o/26]; m3Hint({cage:[-up*rs,0.95*o*(1-b),-fy*rs*0.35*o*(1-b),fy*rs*0.3*o*(1-b)]}) } if(CV>0.8&&typeof crMo==="function")crMo("check",1-gs,"nof|"+id) }
      if(scr){ const pick=si=>near.filter(z=>z[1]===si).slice(0,2).map(z=>z[2]), A9=pick(1-gs), D9=pick(gs), w9=hlEase(Math.min(1,CV/1.5)), fy=G[1]<0.5?1:-1; SCR={t:CV,k:{}}; if(A9.length===2&&D9.length===2)[0,1].forEach(n=>{ const cx=G[0]+up*(1.9+0.9*n)/60, cy=G[1]+fy*(n?-1.9:1.7)/26, wb=0.12*Math.sin(CV*2.1+n*2), at=[[cx+up*(0.42+wb)/60,cy],[cx-up*(0.42-wb)/60,cy]]; [[1-gs,A9[n],0],[gs,D9[n],1]].forEach(([si,i,e])=>{ const q=p0[si][i], dd=Math.hypot((at[e][0]-q[0])*60,(at[e][1]-q[1])*26), w=w9*Math.min(1,9/Math.max(0.01,dd)); pos[si][i]=[q[0]+(at[e][0]-q[0])*w,q[1]+(at[e][1]-q[1])*w]; SCR.k[si+"|"+i]=[(e?1:-1)*up*rs>0?0:Math.PI,w*dd>dd-0.5] }) }); if(CV>1.2&&typeof crMo==="function")crMo("check",gs,"scr|"+id) } const dn=pm.m.c.dn; hpDraw.cvn=dn&&dn[0]&&dn[0][1]||"" } } }
    /* after a goal the five who were on go past their own bench in a line, gloves out, the scorer first, and everybody on it leans over to them (30 December 2026) */
    /* his third, in his own building: the hats come down (30 December 2026: the result card said they had, and nobody saw it) */
    let HAT=null; if(CV<0&&M3.rec&&rt&&HP34()&&!hpDraw.old&&k===0&&a.k==="faceoff"&&f<T[0].f&&hpDraw.st){ const mi=P.moves.indexOf(mv), pm=P.moves[mi-1]; if(pm&&pm.end==="clip"&&pm.m.c.kind==="goal"&&!pm.m.c.so&&pm.side===0&&pm.m.c.gno===3){ CV=m3Stop("hat|"+mi,6600); const id="ht|"+(L.drives||[]).indexOf(d)+"|"+mi; if(CV>=0){ const S=pm.side, gz=pm.T[pm.T.length-1], gx=toR(S,gz.a,gz.ay)[0]>0.5?1:-1; if(!hpDraw.cv||hpDraw.cv.id!==id)hpDraw.cv={id,p:hpDraw.st.pos.map(A=>A.map(q=>q.slice()))}; const p0=hpDraw.cv.p; pos=p0.map(A=>A.map(q=>q.slice())); const Q=pm.T.slice().reverse().find(q=>q.s), SN=pm.six&&pm.six.an||pm.m.c.an||[], wj=SN.findIndex((v,i)=>i&&v&&pm.m.c.who&&(pm.m.c.who===v[1]||pm.m.c.who.endsWith(" "+v[1]))), w1=wj>0?wj:Q?Q.s:3, w9=hlEase(Math.min(1,CV/2.2)), cx=0.5+gx*(13-0.5*CV)/60, ms=[1,2,3,4,5].filter(i=>i!==w1); pos[S][w1]=[hlLerp(p0[S][w1][0],cx,w9),hlLerp(p0[S][w1][1],0.5,w9)]; ms.forEach((i,n)=>{ const an=n*1.57+0.5+CV*0.22, R=n%2?2.1:2.9; pos[S][i]=[hlLerp(p0[S][i][0],cx+Math.cos(an)*R/60,w9),hlLerp(p0[S][i][1],0.5+Math.sin(an)*R/26,w9)] });
      pos[1-S]=p0[1-S].map((q,i)=>{ const z=ab([0.5+((1-S)?1:-1)*(3+1.7*i)/60,0.09]), v=hlEase(Math.min(1,CV/5)); return i?[hlLerp(q[0],z[0],v),hlLerp(q[1],z[1],v)]:q }); bx=0.5; by=0.5; hpDraw.cvo=2; hpDraw.cvn=""; HAT={s:S,i:w1,t:CV,who:pm.m.c.who}; m3Hint({fo:0,cutk:id,joy1:1,hats:{t:CV,g:gx*rs,k:id}}); if(typeof crMo==="function"&&CV>0.2)crMo("goal",S,"hat|"+id) } else if(hpDraw.cv&&hpDraw.cv.id===id||M3.rp&&/^fly/.test(M3.rp.stop||""))m3Hint({hats:{t:99,g:toR(pm.side,pm.T[pm.T.length-1].a,0.5)[0]>0.5?rs:-rs,k:id}}) } }
    let FLY=null; if(CV<0&&M3.rec&&rt&&HP34()&&!hpDraw.old&&k===0&&a.k==="faceoff"&&f<T[0].f&&hpDraw.st&&!M3.q){ const mi=P.moves.indexOf(mv), pm=P.moves[mi-1]; if(pm&&pm.end==="clip"&&pm.m.c.kind==="goal"&&!pm.m.c.so){ CV=m3Stop("fly|"+mi,3400); if(CV>=0){ const id="fl|"+(L.drives||[]).indexOf(d)+"|"+mi, S=pm.side, sd=S?1:-1; if(!hpDraw.cv||hpDraw.cv.id!==id)hpDraw.cv={id,p:hpDraw.st.pos.map(A=>A.map(q=>q.slice()))};
      pos=hpDraw.cv.p.map(A=>A.map(q=>q.slice())); const Q=pm.T.slice().reverse().find(q=>q.s), SN=pm.six&&pm.six.an||pm.m.c.an||[], wj=SN.findIndex((v,i)=>i&&v&&pm.m.c.who&&(pm.m.c.who===v[1]||pm.m.c.who.endsWith(" "+v[1]))), w1=wj>0?wj:Q?Q.s:3, od=[w1].concat([4,3,5,2,1].filter(i=>i!==w1&&!hpOut(P.shortAt(S,pm.f1||f)).has(i))), x0=sd*(10.4-3.8*CV); od.forEach((i,n)=>{ pos[S][i]=ab([(x0+sd*1.75*n)/60+0.5,(0.72+0.1*(n%2))/26]) }); pos[1-S]=pos[1-S].map((q,i)=>i?[q[0]+(0.5-q[0])*0.05*CV,q[1]+(0.5-q[1])*0.05*CV]:q); bx=0.5; by=0.5; hpDraw.cvo=2; hpDraw.cvn=""; FLY={s:S,t:CV,x:x0,od}; m3Hint({fo:0,cutk:id,glt5:{s:S,x:x0,d:-sd,n:od.length}}) } } }
    if(CV<0&&M3.rec&&rt&&HP34()&&!hpDraw.old&&k===0&&a.k==="faceoff"&&f<T[0].f&&hpDraw.st){ const mi=P.moves.indexOf(mv), pm=P.moves[mi-1]; if(pm&&pm.m.oop){ /* the puck is in the seats: everybody straightens up and watches it go */ CV=m3Stop("op|"+mi,1500); if(CV>=0){ const id="op|"+(L.drives||[]).indexOf(d)+"|"+mi, z=pm.T[pm.T.length-1], c=toR(pm.side,z.a,z.ay); if(!hpDraw.cv||hpDraw.cv.id!==id)hpDraw.cv={id,p:hpDraw.st.pos.map(A=>A.map(q=>q.slice()))}; pos=hpDraw.cv.p.map(A=>A.map(q=>q.slice())); bx=c[0]; by=c[1]; hpDraw.cvo=1; hpDraw.cvn=""; m3Hint({fo:0,oop:1}) } }
      else if(pm&&pm.m.nog){ const id="ng|"+(L.drives||[]).indexOf(d)+"|"+mi, z=pm.T[pm.T.length-1], c=toR(pm.side,z.a,z.ay); CV=m3Stop(id,4300); if(CV>=0){ if(!hpDraw.cv||hpDraw.cv.id!==id)hpDraw.cv={id,p:hpDraw.st.pos.map(A=>A.map(q=>q.slice()))}; pos=hpDraw.cv.p.map(A=>A.map(q=>q.slice())); bx=c[0]; by=c[1]; hpDraw.cvo=0; hpDraw.cvn=""; NG={s:CV,m:pm,id}; m3Hint({fo:0}); if(CV<HK_NOGT)m3Hint({lamp:1}); else if(CV>HK_NOGT+0.2&&CV<HK_NOGT+1.7)m3Hint({cut:"ref",sig:{k:"safe",t:CV-HK_NOGT-0.2,t0:0.05,t1:1.2,id:id,a:"No goal",b:HK_NOGW[pm.m.nog],ink:hlKits(L.g.home,L.g.away)[pm.side].fill}}) } } }
    /* a whistle, and a goalie takes the bottle off the top of his net (30 December 2026) */
    let WB=null; if(M3.rec&&rt&&HP34()&&!hpDraw.old&&CV<0&&k===0&&a.k==="faceoff"&&f<T[0].f&&hpDraw.st&&!(P.fight&&P.moves[P.fight.i]===mv)){ const mi=P.moves.indexOf(mv), pm=P.moves[mi-1], x9=hpU(P,mv,0,"wb"); if(pm&&/^(icing|off)$/.test(pm.end)&&HKU("wo",hpU(P,mv,0,"wo"))>=HK_WOP&&HKU("wb",x9)<HK_WBP){ const st=m3Stop("wb|"+mi,2900), si=HKU("wbs",x9)<0.5?0:1;
      if(st>=0&&f<P.pullAt(si)){ const id=(L.drives||[]).indexOf(d)+"|"+mi, tm=(si?mv.side===1?mv.six:mv.oSix:mv.side===0?mv.six:mv.oSix); CV=st; hpDraw.cvo=4; hpDraw.cvn=hpWho(tm,0)+" takes a drink"; WB={s:si,id}; pos=pos.map(A=>A.map(q=>q.slice())); bx=toR(s,a.a,a.ay)[0]; by=toR(s,a.a,a.ay)[1]; m3Hint({cut:"man",side:si,gs:1,fo:0}) } } }
    /* thrown out of the circle: a centre who comes in early is stood up and sent away by the linesman, and one of his wings has to take it (30 December 2026: two or three a match in life). The side that goes on to
       lose the draw, so whoever is named for winning it is the man who took it */
    if(M3.rec&&rt&&HP34()&&!hpDraw.old&&k===0&&a.k==="faceoff"&&u<0.7&&!(P.fight&&P.moves[P.fight.i]===mv)){ const mi=P.moves.indexOf(mv), pm=P.moves[mi-1], x9=hpU(P,mv,0,"wo"); if(pm&&pm.end!=="pen"&&pm.end!=="clip"&&!pm.m.oop&&!pm.m.nog&&HKU("wo",x9)<HK_WOP){ const o=1-s, wg=HKU("ww",x9)<0.5?4:5; let t=99; if(CV<0&&f<T[0].f&&hpDraw.st){ const st=m3Stop("wo|"+mi,4600); if(st>=0)t=st }
      const done=d._m3s&&d._m3s["wo|"+mi], W=t<99?m3ck((t-1.5)/1.7,0,1):done?1-hlEase(m3ck((u/0.7-0.3)/0.7,0,1)):0; if(W>0){ const c=pos[o][3].slice(), g=pos[o][wg].slice(), bk=Math.sign(toR(s,0.6,0.5)[0]-toR(s,0.4,0.5)[0]), v=hlEase(W), v2=hlEase(m3ck((W-0.12)/0.88,0,1)), hp=Math.sin(Math.PI*v); pos[o][3]=[hlLerp(c[0],g[0],v)+bk*2.1/60*hp,hlLerp(c[1],g[1],v)]; pos[o][wg]=[hlLerp(g[0],c[0],v2)+bk*0.5/60*Math.sin(Math.PI*v2),hlLerp(g[1],c[1],v2)] }
      if(t<99){ const id=(L.drives||[]).indexOf(d)+"|"+mi, qO=toR(s,0.6,0.5)[0]-toR(s,0.4,0.5)[0]; CV=t; hpDraw.cvo=3; hpDraw.cvn=[hpWho(mv.oSix,3),hpWho(mv.oSix,wg)]; hpDraw.foJ=hpDraw.foK=id; bx=toR(s,a.a,a.ay)[0]; by=toR(s,a.a,a.ay)[1]; m3Hint({cutk:"fo|"+id,fo:1,wo:{t,d:qO<0?-rs:rs}}); hpDraw.st.pos=pos.map(A=>A.map(q=>q.slice())) } } }
    if(M3.rec&&rt&&mv.m.oop&&k===T.length-2&&a.k==="ice"&&tr>0.01&&!hpDraw.old)m3Hint({oop:1});
    if(HP2()&&CV<0){ const Q=hpDraw.st, di=(L.drives||[]).indexOf(d); let df=-1, jump=0;
      /* the 3D picture: a whistle at one end and a faceoff at the other is a cut, as on television, with the lines already
         set at the dot; not ten men skating the length of an empty rink while the puck waits */
      if((M3.rec||M3.tk)&&rt&&k===0&&a.k==="faceoff"&&f<T[0].f){ const id=di+"|"+P.moves.indexOf(mv); if(hpDraw.foK!==id){ hpDraw.foK=id; let m=0; if(Q)[0,1].forEach(si=>{ for(let i=1;i<6;i++)m+=Math.hypot((pos[si][i][0]-Q.pos[si][i][0])*60,(pos[si][i][1]-Q.pos[si][i][1])*26)/10 }); if(Q&&m>5){ jump=1; hpDraw.foJ=id } } if(hpDraw.foJ===id)m3Hint({cutk:"fo|"+id}); if((strHash("org|"+id)>>>0)%10<7)m3Hint({org:"org|"+id}) }
      if(Q&&Q.rk!==hlRk())df=-1; else if(!jump&&Q&&Q.d===d&&f>=Q.f)df=f-Q.f; else if(Q&&Q.di===di-1&&Q.f>0.97&&f<0.03&&d.seg%4!==0)df=f+1-Q.f;
      let nCl=0, lagM=0; const want=pos.map(A=>A.map(q=>q.slice())), kept=df>=0&&df<0.02;
      if(TK){ /* on from where he was last drawn (a shot's own picture, the stretch before), let go of over a few strides */ let O=hpDraw.tko; if(!kept)O=null; else if(!Q.sg||Q.sg!==TK.sg||O&&O.sg!==TK.sg)O={sg:TK.sg,f,v:pos.map((A,si)=>A.map((q,i)=>{ const x=Q.pos[si][i][0]-q[0], y=Q.pos[si][i][1]-q[1], m=Math.hypot(x*60,y*26); const fw=!hkShape.old&&i&&a.k!=="faceoff"&&si===s&&x*(si?1:-1)>0.02&&TK.cross<9; return m<0.05?null:[x,y,Math.max(0.8,fw?Math.min(m/3.5,Math.max(m/6,TK.cross-0.1)):m/3.5)*1000/msF] }))};
        hpDraw.tko=O; if(O){ const D=O.v.map(A=>A.map(v=>{ const u2=v?(f-O.f)/v[2]:1; if(u2>=1||u2<0)return null; const e2=1-hlEase(u2); return [v[0]*e2,v[1]*e2] })); pos=pos.map((A,si)=>A.map((q,i)=>D[si][i]?[q[0]+D[si][i][0],q[1]+D[si][i][1]]:q)); if(!hkShape.old)pos=pos.map((A,si)=>A.map((q,i)=>{ if(!i||!D[si][i])return q; const z=hkRound((q[0]-0.5)*60,(q[1]-0.5)*26,0); if(!z)return q; const o=[z[0]/60+0.5,z[1]/26+0.5]; D[si][i]=[D[si][i][0]+o[0]-q[0],D[si][i][1]+o[1]-q[1]]; return o })); /* and the puck is on the blade of the man as he is drawn */ [[TK.by1,1-TK.e],[TK.by2,TK.e]].forEach(([m,w])=>{ const v=m&&D[m[0]][m[1]]; if(v){ bx+=v[0]*w; by+=v[1]*w } }) } if(kept){ nCl=TK.nCl; lagM=TK.lagM } }
      else if(kept){ const lim=rt?HP_VRUN*df*msF/1000:HP_VMAX*df; pos=pos.map((A,si)=>A.map((q,i)=>{ const o=Q.pos[si][i], dx=(q[0]-o[0])*60, dy=(q[1]-o[1])*26, m=Math.hypot(dx,dy), pc=rt&&!hpDraw.old&&i?hpPace(si===s?mv.six:mv.oSix,si?L.g.away:L.g.home,i):1, L2=lim*(si===s&&(i===b.s||i===a.s)?(rt?1.4:2.2):pc*(rt&&!hpDraw.old?HP_TOP/HP_VRUN:1))*(i===0?0.6:1);
        const far=m>L2&&m>0; if(far){ nCl++; lagM+=m-L2 } const dt=df*msF/1000, VV=Q.vel, on=si===s&&(i===b.s||i===a.s&&(tr<0.12||a.s===b.s))||i===0; if(!VV||hpDraw.old||on||!rt){ const r=far?[o[0]+dx*L2/m/60,o[1]+dy*L2/m/26]:q; if(VV&&dt>0){ const vx=(r[0]-o[0])*60/dt, vy=(r[1]-o[1])*26/dt, vm=Math.max(1,Math.hypot(vx,vy)/8.5); VV[si][i]=[vx/vm,vy/vm,0,0] } return r }
        const w0=Q.want&&Q.want[si][i], r=hlFollow([o[0]*60,o[1]*26],VV[si][i],[q[0]*60,q[1]*26],w0?[w0[0]*60,w0[1]*26]:null,dt,HP_TOP*pc,10); return [r[0]/60,r[1]/26] })) }
      pos=pos.map(A=>A.map(q=>[Math.max(0.01,Math.min(0.99,q[0])),Math.max(0.02,Math.min(0.98,q[1]))]));
      hpDraw.st={rk:hlRk(),sg:TK?TK.sg:null,d,di,f,at:mNow(),pos:pos.map(A=>A.map(q=>q.slice())),want,vel:kept&&Q.vel||pos.map(A=>A.map(()=>[0,0,0,0]))}; hpDraw.cl={nCl,lagM} }
    hpDraw.pos=pos; hpDraw.dbg={s,as:a.s,bs:b.s,u,bx,by,cl:hpDraw.cl,k,nT:T.length,tr,free:TK?TK.free:0,fo:a.k,bk:b.k,same:a===b};
    const g=L.g, kits=hlKits(g.home,g.away), inks=kits.map(k=>k.fill), gks=hlFar(["#111318","#E8F56B","#C9A0FF","#FF9F43"],inks), r=Math.max(5,W/80);
    const [qx,qy]=toS(bx,by);
    /* a penalty, for the 3D view alone: the referee's arm goes up as it happens, then the man himself in the box, where he
       stays until his time is up. The engine's own penalty, offender and clock */
    let FT=null, fst=-1, FA=null; const di0=(l,x)=>(l.drives||[]).indexOf(x);
    if(M3.rec&&rt){ const tm1=hkT0(d)+f*hkSpan(d), min=Math.floor(tm1+1e-6), pv=P.moves[P.moves.indexOf(mv)-1], box=[], add=(si,e,now)=>{ const tm=si?g.away:g.home, j=hkOffender(tm,e); if(j<0)return; let why=""; try{ why=(/ for ([a-z' -]+)/i.exec(hkEventText(g,e).text)||[])[1]||"" }catch(er){} box[si]=[shirtNo(tm,j),SEA.roster[tm][j].n,why,now?1:0] };
      [0,1].forEach(si=>{ const e=hkShort(L,si?"away":"home",min,tm1); if(e)add(si,e); if(e&&hkShortN(L,si?"away":"home",min,tm1)>1){ const e2=(d.ev||[]).find(q=>q.two&&q.side===(si?"away":"home")), b1=box[si]; if(e2&&e2!==e){ add(si,e2); const b2=box[si]; box[si]=b1; if(b2&&b2[0]!==b1[0])b1[5]=[b2[0],b2[1]] } } });
      const FM=L._ft||{}, FN=P.fight&&P.moves[P.fight.i]===mv&&k===0&&f<T[0].f?P.fight:null, fs=FN?m3Stop("ft|"+FN.i,HKF.ms):-1; Object.keys(FM).forEach(q=>{ const F=FM[q], a=F?(+q+F.f)*5:0, t=(d.seg+f)*5; if(F&&(F===FN?fs<0&&d._m3s&&d._m3s["ft|"+F.i]||fs>=HKF.box:t>a&&t<a+5))[0,1].forEach(si=>{ if(!box[si])box[si]=[F.A[si].no,SEA.roster[F.A[si].tm][F.A[si].j].n,"fighting",F===FN?1:0,"Five"] }) });
      const jp=k===0&&T[0].k==="faceoff"&&pv&&pv.end==="pen"&&f<T[0].f?pv:null; if(jp){ add(jp.m.pen,jp.m.e,1); if(jp.m.e&&jp.m.e.co){ const e2=(d.ev||[]).find(e=>e.co===2); if(e2)add(1-jp.m.pen,e2,1) } }
      const st=jp?m3Stop("pen|"+P.moves.indexOf(mv),4200+HKSG+(typeof m3RxPick==="function"&&m3RxPick("hp|"+d.seg+"|"+P.moves.indexOf(mv),2)===0?900:0)):-1; if(box[0]||box[1])m3Hint({box});
      /* his time is up: the door opens and he comes out of it into the play */ { const B=hpDraw.bx, sec=1000/msF, okB=B&&B.rk===hlRk()&&B.d===d&&f>=B.f&&f-B.f<2*sec; if(okB&&!hpDraw.old)[0,1].forEach(si=>{ if(B.box[si]&&!box[si]&&P.shortAt(si,f)===0&&k+1<T.length){ hpDraw.ex=hpDraw.ex||[]; hpDraw.ex[si]={d,mv,f0:f,sec,an:[B.box[si][0],String(B.box[si][1]).split(" ").slice(-1)[0]],w:ab([0.5+(si?1:-1)*1.3/60,0.982])} } }); hpDraw.bx={rk:hlRk(),d,f,box} } const sg=HKSG/1000; if(st>0.35&&st<0.35+sg){ const why=(box[jp.m.pen]||[])[2]||((/ for ([a-z' -]+)/i.exec(jp.m.text||"")||[])[1]||"").trim(); m3Hint({cut:"ref",sig:{k:HK_SIGN[why]||"intf",t:st-0.35,t0:0.15,t1:sg-0.45,id:"pn"+d.seg+"|"+P.moves.indexOf(mv),a:why?why[0].toUpperCase()+why.slice(1):"Penalty",b:({4:"Double minor, four minutes, ",5:"Five-minute major, "}[(jp.m.e||{}).mn]||"Two minutes, ")+((jp.m.e||{}).co?"one from each side":jp.m.pen?g.away:g.home),ink:kits[jp.m.pen].fill}}) } else if(st>2.4+sg&&typeof m3Rx==="function"&&m3RxPick("hp|"+d.seg+"|"+P.moves.indexOf(mv),4)<3)m3Rx(jp.m.pen,m3RxPick("hq|"+d.seg+"|"+P.moves.indexOf(mv),2)?"rail":"why",st-2.4-sg,"Wants to know what that was for"); else if(st>0.45&&st<3.9+sg&&box[jp.m.pen])m3Hint({cut:"box",side:jp.m.pen}); else if(st>=0)m3Hint({arm:1}); else if(k===0&&T[0].k==="faceoff"&&f<T[0].f&&!jp&&fs<0&&CV<0){ const k9="hg|"+d.seg+"|"+P.moves.indexOf(mv), gl=pv&&pv.end==="clip"&&pv.m.c.kind==="goal"&&!pv.m.c.so&&typeof m3Rx==="function"&&m3RxPick(k9,3)<2, sh9=!gl&&typeof m3Rx==="function"&&m3RxPick(k9+"w",5)===0, s9=m3Stop("fo|"+P.moves.indexOf(mv),gl?3900:sh9?3200:1500); /* after a goal: one bench or the other */ if(gl&&s9>=0&&s9<2.4){ const o9=m3RxPick(k9+"o",5)<3, h9=m3RxPick(k9+"h",2); m3Rx(o9?pv.side:1-pv.side,o9?(h9?"fist":"clap"):(h9?"head":"turn"),s9) } else if(sh9&&s9>=0&&s9<2.5)m3Rx(m3RxPick(k9+"o",2),"shout",s9) /* a word with the five going out */ } else if(mv.end==="pen"&&k===T.length-2&&u>0.55)m3Hint({arm:1});
      if(fs>=0){ const id=di0(L,d)+"|"+FN.i; hpDraw.foJ=hpDraw.foK=id; if(fs>=HKF.box)m3Hint({cut:"box",side:fs<HKF.box2?1-FN.win:FN.win}); else { FT=FN; fst=fs; m3Hint({cutk:"ft|"+id,fo:fs<HKF.gloves-0.3?1:0,arm:0}) } } }
    /* a timeout: at the first faceoff after the engine's own, both benches talk it over (97_timeout3d) */
    if(M3.rec&&rt&&HP34()&&!hpDraw.old&&k===0&&T[0].k==="faceoff"&&f<T[0].f&&fst<0&&CV<0&&typeof m3Tmo==="function"){ const mi=P.moves.indexOf(mv), e=hpTmo(P,d)[mi]; if(e){ const V=si=>{ const Q=si===s?mv.six:mv.oSix, sh=hpOut(si===s?P.shortAt(s,f):P.shortAt(si,f)); return [1,2,3,4,5].map(i=>Q&&Q.an&&Q.an[i]&&!sh.has(i)?Q.an[i]:null) }, sd=e.side==="home"?0:1, bk=hlHeld(), h0=bk?bk.h:live.eng.h, a0=bk?bk.a:live.eng.a, df=(h0-a0)*(sd?-1:1);
      if(m3Tmo(x,W,H,{key:d.seg+"|"+mi,side:sd,why:"The only one they get"+(df<0?", "+(df===-1?"a goal":-df+" goals")+" down":df===0?", all square":""),five:[V(0),V(1)]})){ hlBug(x,W,H,{home:g.home,away:g.away,hs:h0,as:a0,hk:kits[0],ak:kits[1],clock:(bk&&bk.clock)||evPB.clock(d,f),bk:!hlBug.old&&d.seg<SEGS?hpBugOf(d,f):null}); hlTicker(x,W,H,"Timeout, "+(sd?g.away:g.home),8+Math.max(10,Math.round(W/44))*1.7+6); return } } }
    const chg=M3.rec&&rt&&HP34()&&!hpDraw.old?hpChanges(P,msF,rv).filter(c=>f>=Math.min(c.o0,c.i0)&&f<=c.tb+8*c.sec&&f<P.moves[P.moves.length-1].f1):[], ext=[];
    if(FT){ const V=q=>[(q[0]-0.5)*60*rs,(q[1]-0.5)*26*rs], back=q=>[q[0]*rs/60+0.5,q[1]*rs/26+0.5], w=hlEase(m3ck((fst-HKF.gloves+0.2)/1.5,0,1)); FA=hkFightAt(FT,V([bx,by]),fst); pos=pos.map((A,si)=>A.map((q,i)=>{ if(!i)return q; const o=V(q); if(i!==4){ const p=hkFightOff(FA,o,si,i), v=hlEase(m3ck((fst-HKF.gloves+0.5)/2.2,0,1)); return back([o[0]+(p[0]-o[0])*v,o[1]+(p[1]-o[1])*v]) } FA.o=FA.o||[]; FA.o[si]=o; const p=FA.p[si]; return back([o[0]+(p[0]-o[0])*w,o[1]+(p[1]-o[1])*w]) }));
      m3Hint({fight:{F:FT,t:fst,c:FA.c,dir:FA.dir,ax:FA.ax}}) }
    const wm=CV>=0?P.moves[P.moves.indexOf(mv)-1]:null; /* the beat at the whistle is still the men who were on for it: the lines change at the cut to the dot */
    /* the man who is about to be sent off goes to the puck over the last three seconds: he was nine to seventeen metres from it when the arm went up */
    /* the delayed call (30 December 2026): two in five are on a man who has just moved it. The arm goes up, his side still has the puck, and nobody stops till the other side touches it */
    const DP=!hpDraw.oldPen&&mv.end==="pen"&&mv.m.by!=null&&T.length>2&&T[T.length-2].s&&T[T.length-2].k!=="faceoff"&&HKU("dlp",Math.round(mv.f0*1e5),d.seg)<0.42&&(z=>z>1300&&z<9000)((T[T.length-1].f-T[T.length-2].f)*msF)?T[T.length-2]:null, vS=DP?DP.s:b.s;
    const zF=DP?{s:DP.s,f:DP.f+260/msF}:T[T.length-1], lF=(zF.f-f)*msF, FO=!hpDraw.oldPen&&!FT&&M3.rec&&mv.end==="pen"&&mv.m.by!=null&&lF<3300&&(!DP||lF>-900)&&k>=T.length-3; if(DP&&M3.rec&&lF<-450&&k>=T.length-2)m3Hint({arm:1}); if(FO){ const o=pos[1-s][mv.m.by], v=pos[s][zF.s], dx=(o[0]-v[0])*60, dy=(o[1]-v[1])*26, m=Math.hypot(dx,dy)||1, w=hlEase(Math.min(1,(3300-lF)/2600))*(DP&&lF<-300?Math.max(0,1-(-300-lF)/600):1), q=Math.min(m,hlLerp(m,1.05,w)); pos[1-s][mv.m.by]=[v[0]+dx/m*q/60,v[1]+dy/m*q/26] }
    const PF=FO&&(DP?lF>-700:k===T.length-2)&&lF<750&&Math.hypot((pos[s][vS][0]-pos[1-s][mv.m.by][0])*60,(pos[s][vS][1]-pos[1-s][mv.m.by][1])*26)<2; if(PF&&!DP&&(b.f-f)*msF<160)m3Stop("pf|"+P.moves.indexOf(mv),1300);
    /* the moves with the puck: a man who has it a second or more, with somebody near him, tries something as often as his hands allow */
    /* the goalie behind his net: the picture lets him out of his crease for it */
    if(M3.rec&&TK){ const G9=P.trk&&P.trk.segs.find(G=>G.M&&f*P.trk.TS>=(G.n0-1)*0.1&&f*P.trk.TS<=(G.n1+1)*0.1), t9=f*(P.trk||{TS:0}).TS, q9=G9&&G9.fly.find(q=>q.gk&&(hkShape.old?t9>q.t0+0.3&&t9<q.t1+0.9:t9>q.t0-0.1&&t9<q.t1+1.15)); /* his own way goes round the post: all of it is his until he is in front of his line again (1 January 2027: he was let go of behind the net, and came home through it) */ if(q9)m3Hint({gpk:[q9.x>0?rs:-rs,Math.max(0,Math.min(1,hkShape.old?(t9-q9.t0-0.3)/0.5:(t9-q9.t0+0.1)/0.35,hkShape.old?(q9.t1+0.9-t9)/0.5:(q9.t1+1.15-t9)/0.35))]}) }
    const TKf=!!(TK&&TK.free); let dkOn=""; if(M3.rec&&rt&&HP34()&&a.k!=="faceoff"&&a.k!=="shot"&&a.k!=="ice"&&a.s&&tr<=0&&(b.f-a.f)*msF>1100&&(f-a.f)*msF>150&&(f-a.f)*msF<450){ const m=mv.six&&mv.six.idx?SEA.roster[s?g.away:g.home][mv.six.idx[a.s]]:null, hn=m?attrOf(m).hnd:60, nr=Math.min(...pos[1-s].slice(1).map(q=>Math.hypot((q[0]-bx)*60,(q[1]-by)*26))); if(nr<5.5&&hpU(P,mv,k,"dk")<Math.max(0.04,Math.min(0.6,(hn-45)/75)))dkOn=hkOf(["toe","fb","toe","fb","spin","legs"],hpU(P,mv,k,"dk2")) }
    if(M3.rec&&rt&&HP34()&&tr>0&&tr<1&&a.s!==b.s&&hpPassK(P,mv,k)==="sau")m3Hint({sau:1});
    [0,1].forEach(si=>{ const S=FT?{an:FT.A[si].an}:wm&&wm.six?(wm.side===si?wm.six:wm.oSix):si===s?mv.six:mv.oSix, short=si===s?P.shortAt(s,f):P.shortAt(si,f);
      chg.forEach(c=>{ if(c.si!==si)return; c.at=null; if(hpOut(short).has(c.i))return; const p=pos[si][c.i].slice(), off=f>=c.o0?hpSkate(c,"a",f,p,c.w,0.3,c.o0,c.o1):null, on2=f>=c.i0?hpSkate(c,"b",f,c.w,p,0.25,c.i0,Math.min(c.i1,c.tn)):null;
        if(f<c.tb){ c.at=f<c.o0?null:off||0; if(on2)ext.push([si,c.i,on2,c.n]); else if(f>=c.i0)ext.push([si,c.i,p,c.n]) } else { c.at=f<c.i0?0:on2; if(off)ext.push([si,c.i,off,c.o]); else if(f<c.o0)ext.push([si,c.i,p,c.o]) } });
      pos[si].forEach((p,i)=>{ if(hpOut(short).has(i)||i===0&&P.netOut(si,f))return; const ch=chg.find(c=>c.si===si&&c.i===i&&c.at!=null); if(ch&&ch.at===0)return; if(ch)p=ch.at; const EX=i===5&&M3.rec&&hpDraw.ex&&hpDraw.ex[si], ex=EX&&EX.d===d&&EX.mv===mv&&f>=EX.f0&&!FT?EX:null; if(ex)p=hpSkate(ex,"a",f,ex.w,p,0.35,ex.f0,ex.f0+4*ex.sec)||p; const [px,py]=toS(p[0],p[1]), on=!(TK&&TK.free)&&si===s&&(i===b.s&&tr>=1||i===a.s&&tr<1);
        hlDot(x,px,py,r,i||M3.rec?inks[si]:gks[si],"rgba(0,0,0,.6)","",Object.assign(i?{}:{gk:1},ex?{num:ex.an[0],sub:ex.an[1]}:S&&S.an&&S.an[i]?{num:S.an[i][0],sub:S.an[i][1]}:{},on?{hot:true}:{},HP34()?{stick:[qx,qy],hand:(i%2?-0.45:0.45)}:{}));
        if(TK&&TK.rb&&M3.rec&&!FT&&CV<0&&(si===TK.rb[0]&&i===TK.rb[1]||si===TK.rb[2]&&i===TK.rb[3])){ const q=si===TK.rb[0]?pos[TK.rb[2]][TK.rb[3]]:pos[TK.rb[0]][TK.rb[1]]; if(Math.hypot((q[0]-p[0])*60,(q[1]-p[1])*26)<1.35)m3Ev("rub","rb|"+d.seg+"|"+TK.rb[5]+"|"+si) }
        if(OFN&&M3.rec&&OFN.si===si&&OFN.i===i&&OFN.t>0.5)m3Ev("fall","nof|"+Math.round(P.moves.indexOf(mv))+"|"+d.seg);
        { const z9=SCR&&M3.rec&&SCR.k[si+"|"+i]; if(z9&&z9[1]&&SCR.t>0.9&&M3.men.length){ m3Pose("shv",z9[0]); M3.men[M3.men.length-1].mob=1 } }
        if(WB&&si===WB.s&&!i){ m3CutTo(); m3Ev("drink","wb|"+WB.id) }
        if(HAT&&si===HAT.s&&i===HAT.i&&HAT.t>0.5)hlCheer(x,px,py,r,inks[si],0.5);
        if(FLY&&si===FLY.s&&FLY.od.includes(i)&&M3.men.length)M3.men[M3.men.length-1].rdy=1;
        if(NG&&M3.rec&&si===NG.m.side&&i){ const sh=NG.m.T[NG.m.T.length-2].s; if(NG.s>0.15&&NG.s<HK_NOGT&&(i===sh||(i+sh)%2))m3Ev("gst",NG.id+"|"+i+"|"+(i===sh?"wide":"pump")); if(NG.s>=HK_NOGT+0.3&&i===sh)m3Ev("gst",NG.id+"|z|"+(strHash(NG.id)%2?"head":"hands")) }
        if(NG&&NG.s>=HK_NOGT&&typeof crMo==="function"&&!si&&!i)crMo("offs",1-NG.m.side,NG.id);
        if(FT){ const me=pos[si][i], T4=i===4?pos[1-si][4]:pos[FT.A?0:0][4], an=Math.atan2((T4[1]-me[1])*26*rs,(T4[0]-me[0])*60*rs); if(i===4&&fst>0.6){ const o=FA.o[si], g=Math.atan2(FA.o[1-si][1]-o[1],FA.o[1-si][0]-o[0]); m3Pose("fight",an,[fst,si,o[0],o[1],g]); M3.men[M3.men.length-1].mob=1 } else if(i&&fst>HKF.gloves)m3Pose("watch",an); return }
        /* the foul itself (Ian, 27 December 2026: "Sometimes it says go to the power play but I'm not sure I actually saw the foul"): only the referee's arm was drawn. The man who is sent off gets to the one with the puck and does what the call
           says: a stick round him or in his skates and he goes down, or a hit he should not have made. The whistle waits for it to be seen */
        if(PF&&M3.rec&&(si===s&&i===vS||si!==s&&i===mv.m.by)){ const kk="pf|"+d.seg+"|"+P.moves.indexOf(mv), body=/roughing|interference|charging|boarding|cross-checking|elbowing|kneeing|unsportsmanlike/.test(mv.m.text||""); if(si===s)m3Ev(body?"checkf":"fall",kk+"|v"); else m3Ev(body?"check":"hook",kk+"|o") }
        const hk=b.hit!=null&&tr>0.9?k+1:a.hit!=null&&u<0.3?k:-1; if(M3.rec&&mv.end==="blk"&&k===T.length-2&&a.k==="shot"&&si!==s&&i===mv.m.by){ const w=hpText(P,mv,T.length-1); m3Ev("hblk","bk|"+d.seg+"|"+P.moves.indexOf(mv)+"|"+(/slides|goes down/.test(w)?"slide":/shin|eats/.test(w)?"kneel":"stand")) }
        if(M3.rec&&si===s&&k===T.length-2&&u>0.04&&i===a.s&&hpSnap(P,mv))m3Ev("stkb","sb|"+d.seg+"|"+P.moves.indexOf(mv));
        if(M3.rec&&si===s&&i===a.s&&!TKf&&k<T.length-1&&a.hit==null&&dkOn)m3Ev("hdk","dk|"+d.seg+"|"+P.moves.indexOf(mv)+"|"+k+"|"+dkOn);
        if(hk>=0&&typeof M3!=="undefined"&&M3.rec&&(!T[hk].wall||hk===k&&u>0.24||m3Brd((pos[s][T[hk].s][0]-0.5)*61,(pos[s][T[hk].s][1]-0.5)*26,{len:61,wid:26})[0]<2)&&Math.hypot((pos[s][T[hk].s][0]-pos[1-s][T[hk].hit][0])*60,(pos[s][T[hk].s][1]-pos[1-s][T[hk].hit][1])*26)<2){ const kk=d.seg+"|"+P.moves.indexOf(mv)+"|"+hk; if(si===s&&i===T[hk].s)m3Ev(hk>=T.length-2&&/^(forced|lost|killed)$/.test(mv.end)?"checkf":"checked","ck1|"+kk); else if(si!==s&&i===T[hk].hit){ m3Ev("check","ck0|"+kk+(/throws the hip/.test(hpText(P,mv,hk))?"|hip":"")); if(!hpDraw.ck||hpDraw.ck[0]!==kk)hpDraw.ck=[kk,HLK.now]; if(typeof crMo==="function")crMo("check",1-s,"ck|"+kk) } } }) });
    ext.forEach(([si,i,p,an])=>{ const [px,py]=toS(p[0],p[1]); hlDot(x,px,py,r,inks[si],"rgba(0,0,0,.6)","",{num:an[0],sub:an[1],stick:[qx,qy],hand:(i%2?-0.45:0.45)}) });
    hlBall(x,qx,qy,r*0.5,0,null,{kind:"puck"});
    const Hd=hlHeld(), hs=Hd?Hd.h:live.eng.h, as=Hd?Hd.a:live.eng.a;
    m3Hint({ice:(d.seg+f)*5}); hlBug(x,W,H,{home:g.home,away:g.away,hs:hs,as:as,hk:kits[0],ak:kits[1],clock:(Hd&&Hd.clock)||evPB.clock(d,hlRunF(d,f)),bk:M3.rec&&!hlBug.old&&d.seg<SEGS?hpBugOf(d,f):null});
    const kTn=k===T.length-2&&u>0.6, kT=b.hit!=null&&tr>0.9&&rt&&!hpDraw.old?k+1:k===T.length-2&&u>(mv.m.dp?0.78:0.6)&&mv.end!=="hold"?T.length-1:k; /* the touch to tell now: the last one that has happened, and till one has, what was said last */ let kS=kT; const tS=f*(P.trk?P.trk.TS:0), tl9=TK&&!hkShape.old; if(tl9){ const sh=T.length>1&&hpTold(P,mv,T.length-2), ended=sh&&sh.tl!=null?tS>=sh.tl:kT===T.length-1; if(ended)kS=T.length-1; else { kS=-1; for(let j=T.length-2;j>=0;j--){ const w=T[j].hit!=null?(kT>=j?{t:-1}:null):hpTold(P,mv,j); if(w&&w.t<=tS){ kS=j; break } } } }
    const sd9=hpDraw.sd&&hpDraw.sd.d===d&&f>=hpDraw.sd.f&&(f-hpDraw.sd.f)*hpMsF(d)<4500?hpDraw.sd.t:""; let txt=NG?NG.s<HK_NOGT?"It's in the net":hpText(P,NG.m,NG.m.T.length-1):mv.m.nog&&kTn?"It's in the net":CV>=0&&hpDraw.cvo===4?hpDraw.cvn:CV>=0&&hpDraw.cvo===3?(CV<1.1?"The linesman stands up: he isn't happy with it":`${hpDraw.cvn[0]} is thrown out of the circle. ${hpDraw.cvn[1]} takes it`):CV>=0&&hpDraw.cvo===2?"Down the line at the bench":CV>=0&&hpDraw.cvo?"Over the glass and out of play":CV>=0?"Whistle"+(hpDraw.cvn?": "+hpDraw.cvn+" holds on":""):k===0&&a.k==="faceoff"&&f<T[0].f+0.0015?"Faceoff":TK&&TK.lk&&M3.rec?"Loose puck, and they are both after it":kS<0?sd9:hpText(P,mv,kS);
    /* in 3D the hit is said when it lands, and not at all when the two never meet: the words were a third of a second ahead of the bodies (27 December 2026) */
    if(typeof M3!=="undefined"&&M3.rec&&rt&&kS>=0&&kS<T.length-1&&T[kS].hit!=null&&!/^Faceoff|^Whistle/.test(txt)){ const hk=tl9?kS:b.hit!=null&&tr>0.9?k+1:k, ck=hpDraw.ck; if(!ck||ck[0]!==d.seg+"|"+P.moves.indexOf(mv)+"|"+hk||HLK.now-ck[1]<120)txt=hk>k&&a.hit==null?hpText(P,mv,k):hpWho(mv.six,T[k].s)+" has it" } if(tl9&&/ has it$/.test(txt)){ const q9=pos.map((A,si)=>A.map((q,i)=>hpWho(si===s?mv.six:mv.oSix,i)+" has it"===txt?Math.hypot((q[0]-bx)*60,(q[1]-by)*26):99)).flat(), m9=Math.min(...q9); if(m9>2.3&&m9<99)txt=/ has it$/.test(sd9)?"":sd9 } if(txt&&(!hpDraw.sd||hpDraw.sd.t!==txt||hpDraw.sd.d!==d))hpDraw.sd={d,f,t:txt}; else if(txt&&txt!==sd9)hpDraw.sd.f=f;
    const sh0=P.shortAt(0,f), sh1=P.shortAt(1,f);
    if(sh0&&sh1&&!hkOT(d))txt=(txt?txt+" · ":"")+"Four on four"; else if(sh0||sh1)txt=(txt?txt+" · ":"")+"Power play, "+(sh0?g.away:g.home);
    if(FT){ const a=FT.A[FT.win], l=FT.A[1-FT.win]; txt=fst<HKF.gloves+0.6?"Words at the faceoff":fst<HKF.down+0.7?"The gloves are off":a.sub+" takes "+l.sub+" down"; hkFightCard(x,W,H,FT,kits,m3ck((fst-HKF.grab)/0.4,0,1)*m3ck((HKF.box-0.2-fst)/0.4,0,1),FA&&FA.dir>0) } else if(P.fight&&fst<0&&M3.rec&&M3.rp&&M3.rp.stop==="ft|"+P.fight.i)txt="Five minutes each for fighting";
    if(HAT&&HAT.t>0.6)hlTicker(x,W,H,`Hat trick for ${HAT.who}! The hats are coming down`,8+Math.max(10,Math.round(W/44))*1.7+6); else if(OFN&&OFN.t>1.2)hlTicker(x,W,H,"The net is off its posts",8+Math.max(10,Math.round(W/44))*1.7+6); else if(SCR&&SCR.t>1.3)hlTicker(x,W,H,"A bit of a scrum in front of the net after the whistle",8+Math.max(10,Math.round(W/44))*1.7+6); else if(DP&&M3.rec&&lF<-450)hlTicker(x,W,H,`Delayed penalty on ${s?g.home:g.away}: the arm is up`,8+Math.max(10,Math.round(W/44))*1.7+6); else if(txt)hlTicker(x,W,H,txt.charAt(0).toUpperCase()+txt.slice(1),8+Math.max(10,Math.round(W/44))*1.7+6);
    // round 111 (Ian: a play by play in every sport, synced): each move's end as it is shown, by name
    if(typeof hlFeedTick==="function")hlFeedTick(()=>{ const out=[]; P.moves.forEach((m2,i)=>{ const z=m2.T[m2.T.length-1]; if(z.f>f||m2.end==="clip"||m2.m.nog&&(m2===mv||NG&&NG.m===m2&&NG.s<HK_NOGT))return; const tx=hpText(P,m2,m2.T.length-1); if(!tx)return;
      const sd=m2.end==="pen"?m2.m.pen:m2.end==="icing"||m2.end==="off"||m2.end==="wide"?m2.side:1-m2.side; out.push({k:d.seg+"|h"+i,m:evPB.clock(d,m2.end==="pen"?z.f:hlRunF(d,z.f)),team:sd?g.away:g.home,text:tx.charAt(0).toUpperCase()+tx.slice(1),big:m2.end==="pen"?"pen":null}) });
      if(hkFightIn(L,d,f)){ const F=P.fight; out.push({k:d.seg+"|ft",m:evPB.clock(d,F.f),team:F.A[F.win].tm,text:`${F.A[0].sub} and ${F.A[1].sub} drop the gloves off the draw. ${F.A[F.win].sub} gets the better of it. Five minutes each`,big:"pen"}) } return out });
    if(typeof crMo==="function"&&k===T.length-2&&u>0.7){ const kk=d.seg+"|"+P.moves.indexOf(mv); if(mv.m.nog)crMo("goal",s,kk); else if(mv.end==="pen")crMo(mv.m.e&&mv.m.e.co?"check":"pp",s,kk); else if(mv.end==="wide")crMo("wide",s,kk,mv.m.oop?0.6:0.85); else if(mv.end==="blk")crMo("stop",1-s,kk,0.65); else if(mv.end==="off"||mv.end==="icing")crMo("offs",1-s,kk,0.8) }
    if(FT&&fst>HKF.gloves&&typeof crMo==="function")crMo("fight",0,d.seg+"|ft|"+FT.i);
    if(mv.end==="pen"&&k===T.length-2&&u>0.7)hlBanner(x,W,H,"PENALTY",{fill:"#F2C14E"},(u-0.7)/0.3);
    // round 108: the bench changes how it plays (the computer pushing in the third or locking it down, your call)
    else if(HP2()&&f<0.16&&d.md){ const di=(L.drives||[]).indexOf(d), pv=di>0?L.drives[di-1]:null;
      if(pv&&pv.md&&pv.seg===d.seg-1)for(let si=0;si<2;si++){ const sd=si?"away":"home", a0=pv.md[sd], b0=d.md[sd], SAY={push:"%s PINCH THE D AND PUSH",sit:"%s LOCK IT DOWN",safe:"%s OPEN IT UP",aggressive:"%s CLOG THE MIDDLE"};
        if(a0!==b0&&SAY[b0]){ hlBanner(x,W,H,SAY[b0].replace("%s",String(si?g.away:g.home).toUpperCase()),kits[si],Math.min(1,f/0.04)*(f>0.13?(0.16-f)/0.03:1)); break } } }
    if(Date.now()-(hpDraw.t||0)>500){ hpDraw.t=Date.now(); try{ const els=document.querySelectorAll(".scstats"); if(els.length){ const di=(L.drives||[]).indexOf(d), h=hpTallyHTML(hpTally(L,di,d,f)); els.forEach(el=>el.innerHTML=h) } }catch(e){} }
  }
  /* round 101: the full match on a running clock (core hlEvPlan): five minutes a stretch, about twelve seconds of play */
  /* what is worth watching in a stretch (hlReel): the move that leads to a moment always; then how near the goal it got, how
     it ended, and a little of chance, so a move shown is not always one that comes to something */
  const beats=(L,d,q)=>hpPlan(L,d).moves.map((m,i)=>({a:m.f0*60*hkSpan(d),b:m.f1*60*hkSpan(d),w:m.end==="clip"&&Math.abs(m.f1-q.f1)<0.012?9:i===0&&d.seg===0||i===0&&d.lm?5:Math.max.apply(null,m.T.map(t=>t.a))+(/^(corner|blk|wide|pen|card|off|foul)$/.test(m.end)?0.25:0)+((strHash("beat|"+d.seg+"|"+i)>>>0)%100)/250}));
  /* when: hockey's minutes count from 0 and its events carry their second, so a chance is played at the time the scoring list gives it (round
     173: every one was played 45 seconds early, and the board ran on to it and back) */
  const evPB={beats, when:c=>hkShownAt(c), mode:"pb", rt:true, run:true, fixed:d=>{ try{ return hpPlan(HL_CUR_L||live,d).pens.map(p=>p.f) }catch(e){ return [] } }, t0:d=>hkT0(d), span:d=>hkSpan(d), ms:d=>28000*hkSpan(d)/5, clock:(d,f)=>{   /* round 104: twenty-eight seconds of play between the shots a stretch at Normal (was twelve): room for the touches */ return hkClk(Math.min(60,hkT0(d)+f*hkSpan(d)),d.seg<SEGS) }, skip:d=>d.seg>=SEGS};
  const HK_CEL_BASE=4400;   /* round 114: a goal's clip, 3.2 s of play and 1.2 s of the celebration */
  /* the puck before a shot, at a pass's pace, in the 3D view (as soccer's spPass3): on the stick of the man who has it while he skates, then across to the next as he
     gets there; a shot from the point that is tipped goes at a shot's */
  function hkPass3(c,t,tb){ const n=c.W.length, q=t/tb*(n-1), k=Math.min(n-2,Math.floor(q)), a=c.W[k], b=c.W[k+1], tk=tb*k/(n-1), CF=c.kind==="goal"&&!c.so&&c.base===HK_CEL_BASE?3200/HK_CEL_BASE:1, seg=hlClipMs(c,tk*CF,tb*(k+1)/(n-1)*CF)/1000, el=hlClipMs(c,tk*CF,t*CF)/1000, dx=(b[0]-a[0])*60, dy=(b[1]-a[1])*26, m=Math.hypot(dx,dy);
    if(!(seg>0)||m<0.5)return null; const own=c.rec[k]===c.rec[k+1], v=c.tip&&k===n-2?27:16.5, cd=own?m:Math.min(m*0.45,Math.max(0,seg-m*0.55/v)*5.5), fl=own?0:Math.min(seg*0.95,(m-cd)/v), hold=seg-fl;
    if(own||el<hold){ const g=own?Math.min(1,el/seg):hold>0?cd/m*Math.min(1,el/hold):0; return {bx:a[0]+(b[0]-a[0])*g,by:a[1]+(b[1]-a[1])*g,on:c.rec[k],ux:dx/m,uy:dy/m,off:0,lf:own?9:hold-el} }
    const g=cd/m+(1-cd/m)*Math.min(1,(el-hold)/fl); return {bx:a[0]+(b[0]-a[0])*g,by:a[1]+(b[1]-a[1])*g,on:c.rec[k],ux:dx/m,uy:dy/m,off:el-hold,lf:hold-el,px:a[0]+(b[0]-a[0])*cd/m,py:a[1]+(b[1]-a[1])*cd/m} }
  /* the slap shot (28 December 2026, Ian: "Is the slapshot built into the games yet?"). Until now every shot was one short drag of the blade. From range, with room, he may lean back and hit it: the point man's shot that
     is tipped, or the shot itself from out by the circles or the blue line. Whether he does is his point shot and this number (m3Man) */
  function hkSlapOf(c){ if(c._slp===undefined){ const n=c.W.length, w=String(c.text||"").toLowerCase(), u=((strHash("slap|"+(c.m||0)+"|"+c.nm+"|"+c.home)>>>0)%1000)/1000, named=/slap shot/.test(w); let v=0; if(c.sk&&!c.tip)v=c.sk==="slap"||c.sk==="one"&&u<0.6?0.001:0; else if(!c.so&&!c.en){ if(c.tip){ if(c.W[n-2][0]<0.74)v=0.01+u*0.75 } else if(named)v=0.01; else if(c.W[n-1][0]<0.845&&!/snaps|wires|five-hole|jams|alone|wrap|loose|skate|mid-air|two-on-one/.test(w))v=0.01+u*(c.W[n-1][0]<0.72?0.7:1.15) } Object.defineProperty(c,"_slp",{value:v,writable:true,configurable:true,enumerable:false}) } return c._slp }
  const m3Carry=u=>Math.min(1,u*6,(1-u)*6);
  /* the least a slice of a clip can take: a man with the puck on his stick goes at a skater's pace, ten metres a second and a bit. A breakaway was over in half the time it takes, with the puck eight metres ahead of him */
  function hkCarryMs(c,u,du){ if(frame.oldW)return 0; const CF=c.kind==="goal"&&!c.so&&c.base===HK_CEL_BASE?3200/HK_CEL_BASE:1, n=c.W.length, tb=0.72, at=t=>{ const f=Math.min(0.9999,t/CF/tb)*(n-1), k=Math.min(n-2,Math.floor(f)), s=hlEase(f-k); return [c.W[k][0]+(c.W[k+1][0]-c.W[k][0])*s,c.W[k][1]+(c.W[k+1][1]-c.W[k][1])*s,c.rec[k]===c.rec[k+1]?1:0] }; if(u/CF>=tb)return 0; const a=at(u), b=at(u+du); return a[2]&&b[2]?Math.hypot((b[0]-a[0])*61,(b[1]-a[1])*26)/10.4*1000:0 }
  function hkRb(c,tb,ts,CF){ const a=c.W[c.W.length-1], d=Math.hypot((c.end[0]-a[0])*61,(c.end[1]-a[1])*26), z=hkSlapOf(c), v=z&&!c.tip&&z<0.5?38:22+((strHash("wr|"+(c.m||0)+"|"+c.nm)>>>0)%9), ms=hlClipMs(c,tb*CF,ts*CF); if(!(ms>0))return tb; return ts-(ts-tb)*Math.min(1,Math.max(0.16,d/v*1000/ms)) }
  /* a goal goes in between the posts. One wrapped round from beside the net was drawn straight to where it ended, which took it in through the side netting: every wraparound (Ian, 31 December 2026: "definitely not a goal, it hit the side netting"). It comes past the near post now, in front of it */
function hkShotAt(c,a,s){ const e=c.end, p=c.post; if(!p){ if(c.kind==="goal"&&e[0]>0.91&&a[0]<0.91&&!frame.oldWrap){ const y=hlLerp(a[1],e[1],(0.91-a[0])/(e[0]-a[0]))-0.5; if(Math.abs(y)>0.029){ const v=[0.9095,0.5+Math.sign(y)*0.026], l=Math.hypot((v[0]-a[0])*61,(v[1]-a[1])*26), u=l/(l+Math.hypot((e[0]-v[0])*61,(e[1]-v[1])*26)); return s<u?[hlLerp(a[0],v[0],s/u),hlLerp(a[1],v[1],s/u)]:[hlLerp(v[0],e[0],(s-u)/(1-u)),hlLerp(v[1],e[1],(s-u)/(1-u))] } } return [hlLerp(a[0],e[0],s),hlLerp(a[1],e[1],s)] } const u=0.86; return s<u?[hlLerp(a[0],p[0],s/u),hlLerp(a[1],p[1],s/u)]:[hlLerp(p[0],e[0],(s-u)/(1-u)),hlLerp(p[1],e[1],(s-u)/(1-u))] }
  function frame(x,W,H,c,tc){ hpSysOf(live,null);
    /* round 114 (Ian: celebrations): a goal's clip runs 1.2 s longer; the play keeps its old timing (t) and the scorer's
       team-mates mob him in the rest (cu). Not in the shoot-out. */
    const CF=c.kind==="goal"&&!c.so&&c.base===HK_CEL_BASE?3200/HK_CEL_BASE:1, t=Math.min(1,tc/CF), cu=CF<1&&tc>0.86*CF?Math.min(1,(tc-0.86*CF)/(1-0.86*CF)):0;
    const n=c.W.length, tb=0.72, ts=0.86;
    /* a shot leaves at a shot's pace (28 December 2026: every one had the same part of the clip to get there, so from close in it crawled at thirteen metres a second and a slap shot at sixteen). He has it on his blade a moment longer
       and lets it go so that it arrives when it always did: 38 metres a second for a slap shot, 22 to 30 for the rest */
    const rb=x&&M3.rec&&c.life&&!c.so&&!frame.oldR?hkRb(c,tb,ts,CF):tb;
    let bx,by;
    if(t<tb){ const f=t/tb*(n-1); const k=Math.min(n-2,Math.floor(f)), s=hlEase(f-k), a=c.W[k], b=c.W[k+1]; bx=hlLerp(a[0],b[0],s); by=hlLerp(a[1],b[1],s) }
    else if(t<ts){ const s=Math.max(0,(t-rb)/(ts-rb)), a=c.W[n-1], q=hkShotAt(c,a,s); bx=q[0]; by=q[1];
      if(x&&M3.rec&&c.post){ m3Hint({iron:Math.max(0.01,hlClipMs(c,Math.min(tc,(rb+(ts-rb)*0.86)*CF),(rb+(ts-rb)*0.86)*CF)/1000)}); const z=frame._ir=frame._ir&&frame._ir.c===c&&s>=frame._ir.s?frame._ir:{c,s}; if(s>=0.86&&z.s<0.86)z.at=mNow(); if(z.at&&mNow()-z.at<40){ bx=c.post[0]; by=c.post[1] } z.s=s } }   /* the moment it is on the iron is always one of the pictures: at thirty metres a second it fell between two of them */
    else{ bx=c.end[0]; by=c.end[1] }
    if(x&&M3.rec&&t>tb-0.12){ /* for the 3D picture: how high it comes and to which hand, from the words the stop or the goal is going to be told in */ const w=String(c.text||"").toLowerCase(), G=c.kind==="goal", hs=G?/top corner|over the glove|bats|mid-air|under the bar|lifts it home/.test(w)?1.02:/five-hole|jams|skate|loose|point shot/.test(w)?0.02:null:/glove/.test(w)?0.95:/blocker/.test(w)?0.78:/robb|full stretch/.test(w)?0.86:/pad|rebound|wraparound|sliding/.test(w)?0.06:null, sd=G?0:/glove|robb/.test(w)?1:/blocker/.test(w)?-1:0; if(hs!=null)m3Hint({svh:hs}); if(!G&&/stack|one on top/.test(w))m3Hint({svk:"stk",svh:0.12}); else if(!G&&/poke/.test(w))m3Hint({svk:"pok",svh:0.02}); if(sd)m3Hint({svs:sd}) }
    const PS=x&&M3.rec&&c.life&&t<tb&&!c.so&&n>1&&!frame.oldP?hkPass3(c,t,tb):null; if(PS){ bx=PS.bx; by=PS.by } if(x&&M3.rec&&n===4&&c.W[2][0]>0.955&&c.rec[1]===c.rec[3]&&t>rb-0.03&&t<rb+0.06)m3Hint({wr:1}); if(x&&M3.rec&&!frame.noSlap){ const z=hkSlapOf(c); if(z&&(c.tip?PS&&t>tb*(n-2)/(n-1)&&PS.lf<0.08&&PS.lf>-0.3:t>rb-0.03&&t<rb+0.06))m3Hint({sl:z}) }
    if(x&&M3.rec&&c.sk==="back"&&t>rb-0.03&&t<rb+0.06)m3Hint({bh:1});
    if(x&&M3.rec&&c.look==="two"&&/saucer/.test(c.text||"")&&t>tb*0.45&&t<tb*0.98)m3Hint({sau:1});
    const prog=Math.min(1,t/tb);
    const att=ATT.map((p,i)=>{ if(i===0)return [0.08,0.5]; let a=hlLerp(p[0]-0.25,p[0],prog), y=p[1]+(by-0.5)*0.15;
      /* round 79: a man who takes the puck twice goes to each spot in turn (it found his first only, and the pass went to
         empty ice: Ian, "invisible passers") */ let j=-1, near=0; c.rec.forEach((ri,q)=>{ if(ri!==i)return; const v=t<tb?Math.max(0,1-Math.abs(t/tb*(n-1)-q)):q===n-1?1:0; if(j<0||v>near){ j=q; near=v } }); if(j>=0){ const w=c.W[j]; a=hlLerp(a,w[0],hlEase(Math.min(1,near*1.4))); y=hlLerp(y,w[1],hlEase(Math.min(1,near*1.4))) }
      if(i===c.rec[n-1]&&t>=tb){ a=c.W[n-1][0]; y=c.W[n-1][1] }
      /* a man who carries it from one spot to the next is with it all the way (30 December 2026): halfway he was a fifth of the way back to his place in the shape, six metres behind his own puck, and shot from there on a breakaway */
      if(t<tb&&!frame.oldW){ const q=t/tb*(n-1), k=Math.min(n-2,Math.floor(q)); if(c.rec[k]===i&&c.rec[k+1]===i){ const w=hlEase(m3Carry(q-k)); a=hlLerp(a,bx,w); y=hlLerp(y,by,w) } }
      return [a,y] });
    const def=DEF.map((p,i)=>{ if(i===0){ if(c.en)return null; let y=0.5+(by-0.5)*0.3; if(t>=tb&&c.kind!=="goal")y=hlLerp(y,c.end[1],hlEase((t-tb)/(ts-tb))); return [GOAL-0.015,Math.max(0.45,Math.min(0.55,y))] }
      if(c.nD!=null?hpOut(c.nD).has(i):(c.pp||c.shortD)&&i===5)return null;   // a man short (overtime: two)
      return [hlLerp(p[0]-0.1,p[0],prog),p[1]+(by-0.5)*0.25] });
    // round 104: in the full match the shot's move grows out of the play before it (each man from where it had him)
    // round 108: from where the rink last drew them, when it just did, and back to it after (sc-clipjoin's rules)
    const sA=c.home?0:1, flip=q=>q?(c.home?[1-q[0],1-q[1]]:[q[0],q[1]]):q;
    if(x&&HP2()&&c.pbFrom&&t<0.05&&!c._from&&!c.so){ const Q=hpDraw.st; if(Q&&mNow()-Q.at<800&&Math.abs(Q.f-c.f)<0.06)Object.defineProperty(c,"_from",{value:{A:Q.pos[sA].map(flip),D:Q.pos[1-sA].map(flip)},writable:true,configurable:true,enumerable:false}) }
    if(c.pbFrom&&t<(c.join||0.16)&&!c.so&&!c.ps){ const w=1-hlEase(t/(c.join||0.16)), S=HP2()&&c._from?c._from:hpShape(c.W[0][0],c.W[0][1],c.home?0:1);
      att.forEach((p,i)=>{ if(p&&S.A[i])att[i]=[hlLerp(p[0],S.A[i][0],w),hlLerp(p[1],S.A[i][1],w)] }); def.forEach((p,i)=>{ if(p&&S.D[i])def[i]=[hlLerp(p[0],S.D[i][0],w),hlLerp(p[1],S.D[i][1],w)] }) }
    if(PS&&att[PS.on]){ const w=PS.off>0?1-hlEase(PS.off/0.9):1, X=PS.off>0?PS.px:bx, Y=PS.off>0?PS.py:by, q=att[PS.on]; if(w>0)att[PS.on]=[hlLerp(q[0],X-PS.ux*0.9/60,w),hlLerp(q[1],Y-PS.uy*0.9/26,w)] }
    /* round 136 (engine 44): the man pulled halfway to the puck is chosen once for the clip, from the play's own opening
       shape, and held. Choosing him afresh every frame let two defenders swap the role mid-clip, and the man taking it
       jumped (hk-clipjoin, seed 7 drive 3 clip 0 frame 10: def2 moved 5.06 m in one 16 ms frame while def3 sprang back).
       The pick is a pure function of the clip, so a live watch and a rewatch hold the same man. Engines 43 and below keep
       the per-frame pick, so old careers draw exactly as they did. */
    let hold=-1;
    if(typeof hkV44==="function"&&hkV44()){ const S0=hpShape(c.W[0][0],c.W[0][1],c.home?0:1).D, b0=c.W[0]; let best=Infinity;
      def.forEach((p,i)=>{ if(!p||!i||!S0[i])return; const q=Math.hypot(S0[i][0]-b0[0],S0[i][1]-b0[1]); if(q<best){ best=q; hold=i } }) }
    else { let nr=[]; def.forEach((p,i)=>{ if(p&&i)nr.push([Math.hypot(p[0]-bx,p[1]-by),i]) }); nr.sort((a,b)=>a[0]-b[0]); if(nr.length)hold=nr[0][1] }
    const preHold=hold>0&&def[hold]?def[hold].slice():null;   /* where the held man sits before the pull, for the tests */
    if(hold>0&&def[hold]){ const p=def[hold]; def[hold]=[hlLerp(p[0],bx,0.5),hlLerp(p[1],by,0.5)] }
    /* in alone is alone (30 December 2026): two of theirs and one of his own stood in his road to the net. The men he has beaten are wide of him and a step behind, and chase; his own side is behind the puck */
    if((c.sk==="deke"||c.look==="alone")&&!c.so&&!c.ps&&!frame.oldW){ const w=hlEase(Math.max(0,Math.min(1,(t/tb-0.2)/0.35))), me=c.rec[n-1], sg=v=>v<0?-1:1; if(w>0){ def.forEach((p,i)=>{ if(!p||!i)return; const g=p[1]-by, wd=0.14+(i%3)*0.05, a=Math.max(Math.min(p[0],0.7+(i%3)*0.02),Math.min(0.81,bx-0.055-(i%3)*0.015)), side=Math.abs(g)<0.02?(i%2?1:-1):sg(g); def[i]=[hlLerp(p[0],a,w),hlLerp(p[1],Math.abs(g)<wd?by+side*wd:p[1],w)] }); att.forEach((p,i)=>{ if(!p||!i||i===me)return; const g=p[1]-by; att[i]=[hlLerp(p[0],Math.min(p[0],bx-0.07-(i%3)*0.03),w),hlLerp(p[1],Math.abs(g)<0.16?by+sg(g)*0.16:p[1],w)] }) } }
    if(!x)return {att,def,b:[bx,by]};   /* only asked where they are (hlLife) */
    frame.dbg={att,def,home:c.home,hold,pre:preHold};
    if(HP2()&&c.pbFrom&&!c.so&&hpDraw.st&&typeof live!=="undefined"&&live&&live.pb&&live.pb.d===hpDraw.st.d){ const Q=hpDraw.st;
      att.forEach((p,i)=>{ if(p)Q.pos[sA][i]=flip(p) }); def.forEach((p,i)=>{ if(p)Q.pos[1-sA][i]=flip(p) }); Q.f=Math.max(Q.f,c.f); Q.at=mNow(); Q.sg=null }
    let cheer=-1; if(cu>0){ cheer=c.rec[n-1]; const s0=att[cheer], e=hlEase(cu), sp=[hlLerp(s0[0],Math.min(0.9,s0[0]),e),hlLerp(s0[1],s0[1]<0.5?0.1:0.9,e*0.8)]; att[cheer]=sp;
      att.map((p,i)=>[p?Math.hypot(p[0]-sp[0],p[1]-sp[1]):9,i]).filter(([d,i])=>i&&i!==cheer&&att[i]).sort((a,b2)=>a[0]-b2[0]).slice(0,3)
        .forEach(([d,i],q)=>{ const ang=q*2.1+0.4, tg=[sp[0]+Math.cos(ang)*0.035,sp[1]+Math.sin(ang)*0.05]; att[i]=[hlLerp(att[i][0],tg[0],e*0.9),hlLerp(att[i][1],tg[1],e*0.9)] }) }
    const r=Math.max(5,W/80), ink=c.inks[c.home?0:1], dink=c.inks[c.home?1:0];
    def.forEach((p,i)=>{ if(!p||(c.so||c.ps)&&i)return; const [px,py]=P(W,H,c,p[0],p[1]); hlDot(x,px,py,r,i||M3.rec?dink:c.gk[1],"rgba(0,0,0,.6)","",Object.assign(i?{}:{gk:1},c.dn&&c.dn[i]?{num:c.dn[i][0],sub:c.dn[i][1]}:{},HP34()?{stick:P(W,H,c,bx,by),hand:(i%2?-0.45:0.45)}:{})) });
    att.forEach((p,i)=>{ if(i===0&&c.outA||(c.so||c.ps)&&i!==c.rec[n-1]||(c.nA!=null?hpOut(c.nA).has(i):c.shortA&&i===5))return; const [px,py]=P(W,H,c,p[0],p[1]); hlDot(x,px,py,r,i||M3.rec?ink:c.gk[0],"rgba(0,0,0,.6)",i===c.rec[n-1]&&t>=ts?c.nm:"",Object.assign(i?{}:{gk:1},c.an&&c.an[i]?{num:c.an[i][0],sub:c.an[i][1]}:{},HP34()?{stick:P(W,H,c,bx,by),hand:(i%2?0.45:-0.45)}:{}));
      if(M3.rec&&c.sk&&i===c.rec[n-1]&&!c.rec.slice(0,-1).every(z=>z!==i)&&(c.sk==="deke"||c.sk==="spin"||c.look==="walk"||c.ps||/lacrosse/.test(c.text||""))){ const ms=hlClipMs(c,t*CF,rb*CF); if(ms>0&&ms<1050)m3Ev("hdk","dkc|"+(c.m||0)+"|"+c.nm+"|"+(c.f||0)+"|"+(/lacrosse/.test(c.text||"")?"lax":/his own legs/.test(c.text||"")?"legs":c.sk==="spin"?"spin":hkOf(c.sk==="deke"||c.ps?["fb","fb","legs","toe"]:["toe","fb","toe"],HKU("dk",c.m,c.nm)))) } });
    const [qx,qy]=P(W,H,c,bx,by);
    const pos=tt=>{ tt=Math.max(0,tt); if(tt<tb){ const f=tt/tb*(n-1), k=Math.min(n-2,Math.floor(f)), s=hlEase(f-k), a=c.W[k], b=c.W[k+1]; return P(W,H,c,hlLerp(a[0],b[0],s),hlLerp(a[1],b[1],s)) }
      if(tt<ts){ const q=hkShotAt(c,c.W[n-1],(tt-tb)/(ts-tb)); return P(W,H,c,q[0],q[1]) } return P(W,H,c,c.end[0],c.end[1]) };
    const tr=[]; for(let q=8;q>=1;q--)tr.push(pos(t-q*0.012));
    hlBall(x,qx,qy,r*0.55,0,t>0.1&&!PS?tr:null,{kind:"puck"});
    if(M3.rec&&t>=ts&&c.kind==="goal")m3Hint({lamp:1});   /* the red light: it is in */
    if(cheer>=0){ const [cx,cy]=P(W,H,c,att[cheer][0],att[cheer][1]); hlCheer(x,cx,cy,r,ink,cu) }
    if(c.ps&&x&&M3.rec){ const st=t<0.03?m3Stop("ps|"+(c.m||0)+"|"+c.nm,2700):-1; if(st>=0)m3Hint({cut:"ref",sig:{k:"pshot",pre:"fist",t:st,t0:0.7,t1:2.0,id:"ps"+c.m+c.nm,a:"Penalty shot",b:c.nm+" was hauled down from behind",ink}}); m3Hint({cutk:"ps|"+c.m}) }
    const top=c.ps?`Penalty shot, ${c.nm}`:c.so?`Shoot-out${c.soT?` \u00b7 ${c.e&&c.e.soN>3?"sudden death":"round "+(c.e?c.e.soN:1)}`:""}`:c.otSv?`Overtime \u00b7 3 on 3`:`${hkCap(c)}${c.pp?" power play":""}`;   // round 66: whose chance it is waits for the outcome
    const soTxt=c.so&&c.soT?`${c.nm} ${c.kind==="goal"?"scores":"is stopped"} (${c.soG.away} ${c.soT[0]}, ${c.soG.home} ${c.soT[1]})`:"";
    const end=t>=ts?(c.so?(c.e&&c.e.last?`${c.kind==="goal"?c.nm:"Saved!"} ${c.kind==="goal"?"wins":(c.soT[0]>c.soT[1]?c.soG.away:c.soG.home)+" win"} the shoot-out!` /* it named the man who was stopped, on the side that lost */:c.kind==="goal"?`${c.nm} scores!`:"Saved!"):c.kind==="goal"?(c.en&&(c.gno||1)<3?`EMPTY NET! ${c.nm}`:hlGoalWord(c.gno||1,c.nm)):"Saved!"):null;
    if(end&&typeof crMo==="function"){ const aS=c.home?0:1, kk=(c.f||"")+"|"+(c.m||"")+"|"+(c.so?"so"+c.soI:""); if(c.kind==="goal")crMo("goal",aS,kk); else if(c.post)crMo("post",aS,kk); else { const z=c.W&&c.W[c.W.length-1], far=z&&c.end&&Math.hypot((z[0]-c.end[0])*60,(z[1]-c.end[1])*26)>10; crMo("save",1-aS,kk,c.so?1.2:far?0.5:1) } }
    // round 113: overtime and the shoot-out in the play by play too (they weren't: it went from the third to the result)
    if(t>=ts&&(c.so||c.otSv)&&typeof hlFeedTick==="function"&&typeof live!=="undefined"&&live&&!live.done){ const k="so|"+(c.soI!=null?c.soI:"o"+c.m+"|"+c.e.u);
      hlFeedTick(()=>[{k,m:c.so?"SO":hkClk(hkShownAt(c)),team:c.tm||"",text:c.so?soTxt:`${c.nm||"A shot"}, saved`,big:c.so&&c.kind==="goal"?"goal":null}]) }
    if(t>=ts&&c.said)sayAs(c.text,c.said); hlCaption(x,W,H,t>=ts&&c.text?`${hkCap(c)} ${c.text}`:top,end,c.kind==="goal"?ink:null);
  }
  // round 72: the header's clock while a clip plays, in its words: the period and the game minute
  const hkShownAt=c=>{ const t=c.e&&c.e.k==="goal"&&!c.so&&HL_CUR_L&&HL_CUR_L.drives?hkEvT(c.e,HL_CUR_L.drives):c.m+((c.e&&c.e.u!=null?c.e.u:50)%60)/60;
    return (c.ppAt!=null&&t<c.ppAt+1/60)?c.ppAt+1/60:t };   /* round 163: never drawn ahead of the penalty that made the
       power play. It sits at this scope, beside headClock, because the feed below uses it from INSIDE a function body,
       which runs long after this line, so the order on the page is not the order of execution: moving it up to satisfy
       a static read of the line numbers put it inside that function and broke headClock outright. */
  // in the full match a chance is drawn where the running clock has got to: the board went back six seconds for it
  const hkCap=c=>{ const L=typeof live!=="undefined"?live:null, Q=hpDraw.st; if(!c.so&&L&&L.pb&&Q&&L.pb.d===Q.d&&Q.f>0&&Q.f<1)return HL.clk||evPB.clock(Q.d,Q.f); return hkClk(hkShownAt(c)) };
  const headClock=c=>c?(c.so?"Shootout":c.m!=null?hkCap(c):null):null;
  /* round 111: live player stats from the log, as far as the screen has shown: goals and shots */
  const lsOut=(rows,key,line)=>{ const T={}; Object.values(rows).forEach(r=>{ (T[r.tm]=T[r.tm]||[]).push(r) }); Object.keys(T).forEach(tm=>{ T[tm]=T[tm].sort(key).map(r=>({nm:r.nm,r,line:line(r),full:r.full})).filter(r=>r.line) }); return T };
  /* round 136 (engine 44): one ledger. The panel counts what the box counts, from the same shots: every goal and every stop
     the rink has shown (overtime's too, the shootout not), each stop and each goal against (not into an empty net) the
     goalie in net's (the backup once he's in), the empty-net goals named; each man by his full name, so a tap opens his
     page (Muse: a goalie's surname opened a skater's who shared it) and two of one surname read apart (surnameIn) */
  function liveStats44(L){ const rows={}, g=L.g, sides=["home","away"], tmOf=sd=>sd==="home"?g.home:g.away, G={home:{},away:{}}, en={home:0,away:0}, sh={home:0,away:0}, gl={home:0,away:0}, svN={home:0,away:0}, asT={home:0,away:0};   /* round 151: assists, per side, for the panel Ian reads */
    let cur=null; const keeper=sd=>{ const R=(SEA.roster&&SEA.roster[tmOf(sd)])||[]; return R[hkNetIdx(g,L.drives,cur||L.drives[L.drives.length-1],sd,L)] };
    const one=(d,fl)=>{ if(!d||typeof d.seg!=="number")return; cur=d; let E=null; try{ E=hlEvPlan(L,d) }catch(e){ return }
      (E.clips||[]).forEach(c=>{ if(c.f>=fl||!c.who||!c.tm||c.kind==="red"||c.so||c.e&&c.e.k==="nogoal" /* taken off after a challenge: no goal, and no shot on goal */)return; const at=c.home?"home":"away", df=at==="home"?"away":"home", key=c.tm+"|"+c.who;
        const r=rows[key]=rows[key]||{tm:c.tm,nm:surnameIn(c.who,g),full:c.who,g:0,s:0,a:0}; r.s++; sh[at]++; if(c.kind==="goal"){ r.g++; gl[at]++ } else svN[df]++;
          /* round 151 (Ian, 12 Dec: "In stats I'm seeing goals and shots but not assists, this should be being tracked as
             well as ideally minutes played"). The clip already carried the assist (an) and its event carries the second
             (e.an2); the panel simply threw them away. Each assister gets his own row, which is also how he appears at
             all when he has not had a shot. Unnamed men ("a forward") are skipped. */
          if(c.kind==="goal"){ const N0=c.e?hkGoalNames(c.tm,c.e):{}, AS=[N0.a,N0.a2].filter(x=>typeof x==="string"&&x&&x!=="a forward"&&x!==c.who);   /* measured: the clip's own `an` is the array of skaters on the ice, not the assist; the assist is on the event (e.an, e.an2) */
            AS.forEach(an=>{ const ak=c.tm+"|"+an, q=rows[ak]=rows[ak]||{tm:c.tm,nm:surnameIn(an,g),full:an,g:0,s:0,a:0}; q.a=(q.a||0)+1; asT[at]++ }) }
        if(c.kind==="goal"&&c.en){ en[at]++; return } const k=keeper(df); if(!k)return; const q=G[df][k.n]=G[df][k.n]||{tm:tmOf(df),nm:surnameIn(k.n,g),full:k.n,g:0,s:0,gk:1,sv:0,ga:0}; if(c.kind==="goal")q.ga++; else q.sv++ }) };
    (typeof liveShownNow==="function"?liveShownNow():L.drives).forEach(d=>one(d.part||d,d.part?(L.pb&&L.pb.d===d.part?0:hlPartF(L,d)):9));
    const P=L.pb; if(P&&P.d&&!L.done)one(P.d,hlEvCurF(P.d));
    const TT={}, EN=en.home||en.away; sides.forEach(sd=>{ const o=sd==="home"?"away":"home"; TT[tmOf(sd)]=[["Goals",gl[sd]],["Assists",asT[sd]],["Shots on goal",sh[sd]],["Saves",svN[sd]]].concat(EN?[["Empty-net goals",en[sd]]]:[]);
      const ks=Object.values(G[sd]); if(!ks.length){ const k=keeper(sd); if(k)ks.push({tm:tmOf(sd),nm:surnameIn(k.n,g),full:k.n,g:0,s:0,gk:1,sv:0,ga:0}) } ks.forEach((q,i)=>rows[tmOf(sd)+"|GK|"+q.full]=q) });
    /* round 151: assists and minutes in the live panel. TOI is the game's own record (drives[0].toi), the same
       place the box score reads it, so the two cannot disagree. Shown only when the game kept it. */
    const TOI=(g.drives&&g.drives[0]&&g.drives[0].toi)||{};
    const T=lsOut(rows,(a,b)=>(a.gk||0)-(b.gk||0)||(b.g+(b.a||0))-(a.g+(a.a||0))||b.g-a.g||b.s-a.s,r=>r.gk?`${r.sv} saves, ${r.ga} against`:`${r.g?(r.g>1?r.g+" goals, ":"goal, "):""}${r.a?r.a+" assist"+(r.a>1?"s":""):""}${r.a&&r.s?", ":""}${r.s?r.s+" shot"+(r.s>1?"s":""):(r.a||r.g?"":"0 shots")}${TOI[r.full]>0?", "+TOI[r.full]+" min":""}`); T.__team=TT; return T }
  function liveStats(L){ if(hkV44())return liveStats44(L); const rows={}, sur=n=>n?String(n).split(" ").slice(-1)[0]:"?";
    const one=(d,fl)=>{ if(!d||typeof d.seg!=="number"||d.so)return; let E=null; try{ E=hlEvPlan(L,d) }catch(e){ return } (E.clips||[]).forEach(c=>{ if(c.f>=fl||!c.who||!c.tm||c.kind==="red"||c.so)return; const key=c.tm+"|"+c.who, r=rows[key]=rows[key]||{tm:c.tm,nm:sur(c.who),g:0,s:0}; r.s++; if(c.kind==="goal")r.g++ }) };
    (typeof liveShown==="function"?liveShown():L.drives).forEach(d=>one(d,9));
    const P=L.pb; if(P&&P.d&&!L.done)one(P.d,hlEvCurF(P.d));
    // round 121 (Ian: team stats; goalies' saves): each side's goals and shots from the same clips, and its goalie's saves
    const TT={}, tms=[L.g.home,L.g.away], tot=tm=>{ const R=Object.values(rows).filter(r=>r.tm===tm); return {g:R.reduce((t,r)=>t+r.g,0),s:R.reduce((t,r)=>t+r.s,0)} };
    tms.forEach((tm,i)=>{ const me=tot(tm), op=tot(tms[1-i]), sv=Math.max(0,op.s-op.g), R=(SEA.roster&&SEA.roster[tm])||[], gi=POS.findIndex(P=>/^(G|GK)$/.test(P.p)), gk=gi>=0&&R[gi]?sur(R[gi].n):null;
      TT[tm]=[["Goals",me.g],["Shots on goal",me.s],["Saves",sv]]; if(gk)rows[tm+"|GK|"+gk]={tm,nm:gk,g:0,s:0,gk:1,sv,ga:op.g} });
    const T=lsOut(rows,(a,b)=>(a.gk||0)-(b.gk||0)||b.g-a.g||b.s-a.s,r=>r.gk?`${r.sv} saves, ${r.ga} against`:`${r.g?(r.g>1?r.g+" goals, ":"goal, "):""}${r.s} shot${r.s>1?"s":""}`); T.__team=TT; return T }
  return {offender:hkOffender, liveStats, whole:true, boxDbg:()=>hpDraw.ex||null, planOf:hpPlan, hpText, feedClips:true, frameDbg:()=>frame.dbg||null, drawPos:()=>hpDraw.pos||null, drawDbg:()=>hpDraw.dbg||null, allLabel:"Goals and saves", fullLabel:"Full game", reveal:0.86, ambient:true, fullMs:10000, m3:"hockey", clipLife:{least:hkCarryMs,L:61,W:26,v:10,b:38,join:0.35}, aspect:0.5, clips, pitch, idle, frame, headClock, evPB, amb:(x,W,H,d,f)=>d&&f!=null&&typeof d.seg==="number"&&d.seg<SEGS?hpDraw(x,W,H,d,f):ambient(x,W,H), playback:(L,d)=>hlEvPlayback(L,d), gameAt:hlEvAt, hpPlan, hpCounts, hpTally, hpTallyHTML, hkShort, hkOffender};
})();
