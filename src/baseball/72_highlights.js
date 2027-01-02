/* Baseball's highlights (round 52, core 97_highlights): the home runs, and in "key" mode the inning's biggest hit when
   it scores runs in a close game, drawn on a diamond: the pitch, the swing, the ball's flight to where it lands, the
   runners coming round. The man the commentary names hits it. Shown only while a clip plays (the line score is the
   live screen's own picture). */
const HL_SPORT=(function(){
  const BS_PT={FF:["four-seamer",92,98],SI:["sinker",91,96],SL:["slider",82,88],CH:["change-up",83,89],CU:["curveball",76,82],FC:["cutter",87,92],ST:["sweeper",80,86],FS:["splitter",84,89],LB:["lob",54,71]};
  const BS_ARS=new Map();
  function bsArsenal(pn){ if(BS_ARS.has(pn))return BS_ARS.get(pn); const v=bsArsenal0(pn); BS_ARS.set(pn,v); return v }
  function bsArsenal0(pn){ const h=k=>strHash("ars|"+pn+"|"+k)>>>0, fb=h(0)%3?"FF":"SI", sec=["SL","CH","CU","FC","ST","FS"], A=[fb], W=[50+h(9)%15];
    let k=1; while(A.length<3+(h(1)%2)){ const t=sec[h(k+1)%sec.length]; if(A.indexOf(t)<0){ A.push(t); W.push(10+h(k+20)%25) } k++ }
    const R=SEA&&SEA.roster?Object.values(SEA.roster).flat().concat(SEA.pen?Object.values(SEA.pen).flat():[]).find(p=>p&&p.n===pn):null, plus=R?Math.max(-2,Math.min(3,(R.r-60)*0.12)):0;
    if(R&&typeof bsErrV==="function"&&bsErrV()&&SEA&&SEA.roster){ const L=Object.values(SEA.roster).find(l=>l&&l.indexOf(R)>=0), i=L?L.indexOf(R):-1; if(i>=0&&!isPitcher(POS[i%POS.length].p))return {A:["LB"],W:[1],plus:0} }   /* a man off the bench, pitching */
    return {A,W,plus} }
  function bsPitchOf(pn,key,j){ const a=bsArsenal(pn), h=strHash("pt|"+pn+"|"+key+"|"+j)>>>0, tot=a.W.reduce((x,y)=>x+y,0); let z=h%tot, i=0; while(z>=a.W[i]){ z-=a.W[i]; i++ }
    const P=BS_PT[a.A[i]], lo=P[1]+a.plus, hi=P[2]+a.plus, mph=Math.round(lo+((h>>>8)%1000)/1000*(hi-lo)); return {t:P[0],mph} }
  const HOME=[0.5,0.9];
  /* round 67: not only home runs (Ian: "it shouldn't say home run first"; show doubles, triples, balls caught at the
     wall, double plays, the big moments). From what the engine logs: home runs; hits that score runs (singles,
     doubles, triples); sacrifice flies, drawn as the deep fly caught at the wall with the runner tagging; double plays;
     strikeouts with two or more on; runners caught stealing. Two at most an inning, the biggest first. */
  function clips(L,d,mode){
    // round 68: "every chance" (all, and the full match) drops the closeness rule and keeps three an inning
    const all=mode==="all"||mode==="full", close=all||Math.abs(d.sh-d.sa)<=3, late=all||(d.seg||0)>=5, C=[];
    (d.ev||[]).forEach(e=>{
      if(e.k==="hr"){ if(mode!=="goals"||close||e.n>=3)C.push([9+e.n,e]); return }
      if(mode==="goals")return;
      if(e.k==="rbi"&&e.hit>=1&&close)C.push([e.hit+e.n+(late?1:0),e]);
      else if(e.k==="rbi"&&e.hit===0&&!e.gb&&close)C.push([3+(late?1:0),e]);          // a sacrifice fly
      else if(e.k==="dp"&&(e.tp||close&&late))C.push([4,e]);
      else if(e.k==="kk"&&close&&(e.on||0)>=2)C.push([3+(late?1:0),e]);
      else if(e.k==="cs"&&close&&late)C.push([2,e]); });
    if(mode==="full"&&Array.isArray(d.pl))return [];   // round 101: the full match plays every at-bat instead
    C.sort((a,b)=>b[0]-a[0]); const pick=C.slice(0,all?3:2).map(x=>x[1]);
    // the score after each run-scoring play, so the page ticks up clip by clip (round 70)
    const di=(L.drives||[]).indexOf(d), pv=di>0?L.drives[di-1]:null; let sh=pv?pv.sh||0:0, sa=pv?pv.sa||0:0; const after=new Map();   // the inning keeps only its end score
    (d.ev||[]).forEach(e=>{ if((e.k==="hr"||e.k==="rbi"||e.k==="wp"||e.k==="pb"||e.k==="err"||e.k==="bk"||e.k==="d3")&&e.n){ if(e.side==="home")sh+=e.n; else sa+=e.n } after.set(e,[sh,sa]) });
    // round 100: a call inside this inning already showed its score: the plays up to the one that made it aren't shown
    // again (the 6th's leadoff run played after "6th inning, tied 2-2", which already counted it)
    let from=0; { const q=L.askScore; if(q&&q.n===di&&(q.h>(pv?pv.sh||0:0)||q.a>(pv?pv.sa||0:0))){ const E=d.ev||[]; for(let i=0;i<E.length;i++){ const a=after.get(E[i]); if(a&&a[0]>=q.h&&a[1]>=q.a&&(E[i].k==="hr"||E[i].k==="rbi")&&E[i].n){ from=i+1; break } } } }
    const out=(d.ev||[]).filter((e,i)=>i>=from&&pick.indexOf(e)>=0).map(e=>{ const c=mk(L,e,d); if((e.k==="hr"||e.k==="rbi")&&e.n)c.after=after.get(e); return c });
    // round 70: the out that ends a close game, the tying run at the plate or on base (Ian: "down 1 in the 9th, the game
    // just ended")
    const E=d.last; if(E&&mode!=="goals"){ const gap=Math.abs(d.sh-d.sa), on=(E.r||[]).filter(Boolean).length; if(all||gap<=1||on+1>=gap)out.push(mk(L,E,d)) }
    return out;
  }
  /* round 137 (Ian: "always show both the batter's and the pitcher's stats, today's and the season's. In relief
     alone is not enough"). One tally for the whole screen: the panel (liveStats), the highlight cards and the full
     match's cards all read bsRows, so no two of them can disagree, and the cards no longer count the log for
     themselves (they did it twice, by two different rules). Keyed the way the panel keys them: a batter by
     "<club>|<full name>", a man on the mound by "<club>|P|<name as the log carries it>". It counts the log as far
     as the screen has shown it, the at-bat in flight included. */
  /* the at-bats the screen has shown, in order: the drives behind the one playing, then the ones the playback has
     reached inside it. Everything that reads the game as shown goes through this, so the panel, the cards and the
     batting order are all looking at the same moment of the game. liveShown() alone drops the whole inning in
     flight, which would have left the order a full inning behind all the way through it. */
  function bsShownPA(L){ const out=[];
    (typeof liveShown==="function"?liveShown():L.drives).forEach(d=>(d.pl||[]).forEach(q=>out.push(q)));
    const Q=liveAskPart(); if(Q){ Q.pl.forEach(q=>out.push(q)); return out }
    const P=L.pb; if(P&&P.d&&!L.done&&Array.isArray(P.d.pl)){ const d=P.d, it=pbItems(d,P.from||0,P.to), el=P.frozen!=null?P.frozen:mNow()-P.at, T=bsAtT(it,Math.min(1,el/Math.max(1,P.ms)));
      d.pl.forEach((q,i)=>{ if(i<(P.from||0))out.push(q) }); it.P.forEach(C=>{ if(C.G&&C.at+C.tc+C.G.tEnd<=T)out.push(C.q) }) }
    return out }
  /* the at-bats before a clip's own (round 173): a highlight's cards are filled as the clip is made, when the whole inning is
     already in the log, so they told you the end of it ("1 for 1, HR" as he stepped in). The innings before this one and the
     at-bats before his; where his can't be found, the innings before alone. Null on a log with no at-bats in it */
  function bsBefore(L,d,e,bat,nm){ if(!Array.isArray(d.pl)||!d.pl.length)return null; const out=[], di=(L.drives||[]).indexOf(d);
    (di>=0?L.drives.slice(0,di):L.drives||[]).forEach(x=>(x.pl||[]).forEach(q=>out.push(q)));
    const s=bat==="home"?0:1; let at=-1; d.pl.forEach((q,i)=>{ if(at>=0&&e.k!=="end"||q.t!=="pa"||q.s!==s||q.nm!==nm)return; if((e.k==="hr")!==(q.o==="hr")&&e.k!=="end")return; if((e.k==="hr"||e.k==="rbi")&&(q.runs||0)!==(e.n||0))return; if(e.k==="kk"&&q.o!=="k"||e.k==="dp"&&!q.dp)return; at=i });
    for(let i=0;i<at;i++)out.push(d.pl[i]); return out }
  function bsRows(L,list){ const g=L.g, rows={};
    const add=q=>{ if(!q||q.t!=="pa")return; const tm=q.s===0?g.home:g.away, key=tm+"|"+q.nm, r=rows[key]=rows[key]||{tm,nm:sur(q.nm),full:q.nm,ab:0,h:0,hr:0,rbi:0,bb:0,k:0}, o=q.o;
      if(o==="bb"||o==="hbp")r.bb++; else if(!q.sf)r.ab++; if(o==="s1"||o==="s2"||o==="s3"||o==="hr")r.h++; if(o==="hr")r.hr++; if(o==="k")r.k++; if(o!=="e1")r.rbi+=q.runs||0
      // round 120 (Ian: "you should also see the pitchers' strikeouts"): the man on the mound, from the same log
      if(q.p&&q.p!=="bullpen"){ const pt=q.s===0?g.away:g.home, pk=pt+"|P|"+q.p, P=rows[pk]=rows[pk]||{tm:pt,nm:sur(q.p),full:q.p,pit:1,outs:0,k:0,h:0,r:0,bb:0};
        P.outs+=Math.max(0,(q.outs||0)-(q.out0||0)); if(o==="k")P.k++; if(o==="s1"||o==="s2"||o==="s3"||o==="hr")P.h++; if(o==="bb"||o==="hbp")P.bb++; P.r+=q.runs||0 } };
    (list||bsShownPA(L)).forEach(add);
    return rows }
  /* one formatter too, not two: the panel's line and the card's day are the same string for the same man, so the
     screen cannot say "1 for 3" in one place and "1 for 2" in the other. The empty case differs because the panel
     drops a man who has not batted and the card has to say something. */
  const bsBatLine=r=>`${r.h} for ${r.ab}${r.hr?", "+(r.hr>1?r.hr+" HR":"HR"):""}${r.rbi?", "+r.rbi+" RBI":""}${r.bb?", "+r.bb+" BB":""}${r.k?", "+r.k+" K":""}`;
  const bsPitLine=r=>`${Math.floor(r.outs/3)}.${r.outs%3} IP, ${r.k} K, ${r.h} H, ${r.r} R${r.bb?", "+r.bb+" BB":""}`;
  const bsBatDay=r=>r&&(r.ab||r.bb)?bsBatLine(r):"first time up";
  /* round 151 (Ian, 12 Dec: "'0 for 1' vs 'No at bats this season'"). The card draws today's line beside the
     season's, and the season record (st2) counts FINISHED games only, so a man batting in the season's first game
     read "0 for 1" and "No at-bats yet this season" at once, which contradicted itself on the same card. The season
     figure is right; only its words were. Now it says what is true: he has not batted BEFORE today. */
  /* round 167 (Ian, 17 Dec, reporting BOTH halves of this again: "baseball's pitcher with 3 K in the game still
     showing 0 K on the season in the live text" and '"no at-bats before today" for a man who is 0 for 1 that day').
     Round 151 read the contradiction as a wording problem and renamed the empty case; that wording is what Ian has
     now quoted back. The real fault is the JOIN: the season figure counts FINISHED games, so the card put a season
     line beside a day the season did not contain. The line IS finished games plus today now, which is the season
     the player is watching, and the empty case goes away on its own.
     Innings, strikeouts, at-bats, hits, home runs and runs batted in all join exactly, because today's row carries
     every one of them (bsRows above). EARNED RUNS DO NOT: the row keeps runs, not earned runs, so ERA stays the
     finished-games figure and is left out until there are finished innings, rather than being quietly computed
     from a number that is not the one it needs. */
  const bsSeasonBat=(bl,r)=>{ const ab=((bl&&bl.ab)||0)+((r&&r.ab)||0), h=((bl&&bl.h)||0)+((r&&r.h)||0);
    if(!ab)return (r&&r.bb)?`No at-bats yet, ${r.bb} on`:"No at-bats yet this season";
    return `${(h/ab).toFixed(3).replace(/^0/,"")} \u00b7 ${((bl&&bl.hr)||0)+((r&&r.hr)||0)} HR \u00b7 ${((bl&&bl.rbi)||0)+((r&&r.rbi)||0)} RBI` };
  const bsSeasonPit=(pl,r,closer)=>{ const o=((pl&&pl.ip)||0)+((r&&r.outs)||0), k=((pl&&pl.k)||0)+((r&&r.k)||0);
    if(!o&&!k)return "No innings yet this season";
    const era=(pl&&pl.ip)?`${(pl.er*27/pl.ip).toFixed(2)} ERA \u00b7 `:"";   /* what he gives up, not how long he has pitched (Ian, 88) */
    return closer?`${(pl&&pl.sv)||0} SV \u00b7 ${era}${k} K`
                 :`${era}${(pl&&pl.w)||0}-${(pl&&pl.l)||0} \u00b7 ${k} K${era?"":` \u00b7 ${Math.floor(o/3)}.${o%3} IP`}` };
  const bsPitDay=r=>r&&(r.outs||r.h||r.bb)?bsPitLine(r):"just in";
  function mk(L,e,d){
    const g=L.g, fieldEv=e.k==="dp"||e.k==="kk"||e.k==="cs", bat=e.k==="end"?e.bat:fieldEv?(e.side==="home"?"away":"home"):e.side, tm=bat==="home"?g.home:g.away, u=e.u||0;
    const kind=e.k==="end"?"end":e.k==="hr"?"hr":e.k==="rbi"&&e.hit===0?"sf":e.k==="rbi"?"hit":e.k;
    const r=mulberry32((u*7919+(d.seg||0)*131+(e.side==="home"?17:29))>>>0);
    let nm=e.nm||""; if(!nm)try{ nm=bsBatter(tm,e.slot!==undefined?e.slot:u%9,u)||"" }catch(er){}
    const ang=(-0.75+r()*1.5)*0.72, hr=e.k==="hr", how=kind==="end"?e.how:null;
    const dist=hr?1.08+r()*0.15:kind==="sf"?0.93+r()*0.04:how==="fly"?0.7+r()*0.2:e.hit===3?0.92:e.hit===2?0.82:0.55;
    const land=[HOME[0]+Math.sin(ang)*dist*0.62, HOME[1]-Math.cos(ang)*dist*0.78];
    const runners=kind==="sf"?1:kind==="kk"?Math.min(3,e.on||2):kind==="dp"||kind==="cs"?1:Math.max(0,(e.n||1)-(hr?1:0));
    // who was on (round 70: the engine now says, by base), and the men at the plate and on the mound for the panels
    const sur=n=>n?String(n).split(" ").slice(-1)[0]:"", on=(e.r||[]).map(sur), fteam=bat==="home"?g.away:g.home;
    const FR=(SEA.roster&&SEA.roster[fteam])||[], pn=e.p==="closer"?(FR[BS_CL]&&FR[BS_CL].n):e.p, pit=pn&&pn!=="bullpen"?bsPlayer(fteam,pn):null, bp=nm?bsPlayer(tm,nm):null, bl=bp&&bp.st2, pl=pit&&pit.st2;
    // round 137: today's line beside the season's, on both men (Ian). day: the game's own log; line: the season.
    const DAY=(()=>{ try{ return bsRows(L,bsBefore(L,d,e,bat,nm)) }catch(er){ return {} } })();
    const panels={bat:{nm:sur(nm),team:tm,day:bsBatDay(DAY[tm+"|"+nm]),
        line:bsSeasonBat(bl,DAY[tm+"|"+nm])},
      pit:{nm:pit?sur(pit.n):e.p==="bullpen"?"Bullpen":"",team:fteam,day:bsPitDay(DAY[fteam+"|P|"+e.p]),
        line:(pl&&pl.ip)||pit?bsSeasonPit(pl,DAY[fteam+"|P|"+e.p],e.p==="closer"):"In relief"}};
    // round 61: each one its own flight (a high fly or a line drive) and its distance (Instinct). A deep fly that's
    // caught climbs like a home run: you find out at the wall (round 67)
    const arc=hr||kind==="sf"?0.07+r()*0.11:0.03+r()*0.04, ft=hr&&typeof hrFeet==="function"?hrFeet(e):0;
    // round 67: the fielders by number (P, C, 1B, 2B, SS, 3B, LF, CF, RF are roster places 9, 0, 1, 2, 4, 3, 5, 6, 7), the batter
    // by his; a key under the diamond
    const fld=bat==="home"?g.away:g.home, K=hlKits(g.home,g.away), fn=hlNamed(fld,(H=>[9,0,1,2,4,3,5,6,7].map(i=>i!==9&&H.has(i)?BK(i):i))((()=>{ try{ return hurtSet(fld) }catch(e){ return new Set() } })()));   // round 71: the man playing, not the one hurt (Muse: injured Haddad at short)
    const BR=(SEA.roster&&SEA.roster[tm])||[], bi=BR.findIndex(p=>p&&nm&&p.n===nm), bno=bi>=0?shirtNo(tm,bi):null;
    const legend=[{team:fld,kit:K[bat==="home"?1:0],list:fn.filter(Boolean)},{team:tm,kit:K[bat==="home"?0:1],list:bno!=null?[[bno,String(nm).split(" ").slice(-1)[0]]]:[]}];
    // the man on the mound is the day's pitcher (the starter, the closer, or a reliever with no name), not the roster's first starter
    if(e.p){ const pi=pit?FR.indexOf(pit):-1; fn[0]=pi>=0?[shirtNo(fteam,pi),sur(pit.n)]:null; legend[0].list=fn.filter(Boolean) }
    const rv=kind==="end"?(how==="k"?0.62:how==="dp"?0.7:0.66):kind==="kk"?0.62:kind==="dp"?0.7:kind==="cs"?0.56:0.72;
    let od=null; if(hr){ const L=d.pl||[], s=bat==="home"?0:1, i=L.findIndex(q=>q.t==="pa"&&q.s===s&&q.nm===nm&&q.o==="hr"), q=i>=0&&L.slice(i+1).find(z=>z.t==="pa"&&z.s===s); if(q&&q.nm!==nm)od=q.nm }   /* who is up next: he is at the plate to meet him */
    return {kind,how,on,od,panels,outs:e.outs,half:bat==="home"?"Bottom":"Top",gap:Math.abs(d.sh-d.sa),reveal:rv,dpTo:r()<0.5?4:3,fn,bno,legend,e,tm,nm:nm?String(nm).split(" ").slice(-1)[0]:"",hr,land,runners,n:e.n||1,inn:d.seg+1,base:3200,inks:hlKits(g.home,g.away).map(k=>k.fill),side:bat,text:"",arc,ft};
  }
  /* the ground of the 3D park, in metres from the plate (26 December 2026: it was the map stretched over the ground, a park with its wall 290 feet away all round and 400 written on it). The dirt is the
     rule book's: 95 feet round the middle of the mound; the grass is mown in stripes, the track is five metres wide, the wall stands where bsWall has it */
  const BS_FLR=[250,155,140];   /* how wide and deep the painted ground is, and how far down it the plate is */
  function parkFloor(x,W,H){ const u=W/BS_FLR[0], A=0.822 /* the lines go over the bags as they are placed */, ring=(k,a1,F)=>{ x.beginPath(); x.moveTo(0,0); const n=240; for(let i=0;i<=n;i++){ const a=-a1+2*a1*i/n, r=(F||bsWall)(a)+k; x.lineTo(Math.sin(a)*r,-Math.cos(a)*r) } x.closePath() }, disc=(X,Y,r,c)=>{ x.beginPath(); x.arc(X,Y,r,0,Math.PI*2); x.fillStyle=c; x.fill() }, D="#B98656";
    const px=u, gr=(o)=>{ x.save(); x.scale(1/px,1/px); hlGrass(x,-W/2,-BS_FLR[2]*px,W,H,o); x.restore() }, sp=(X,Y,w,h,n,sd,al)=>{ x.save(); x.scale(1/px,1/px); hlSpeckle(x,X*px,Y*px,w*px,h*px,n,sd,al); x.restore() };
    x.save(); x.translate(W/2,H*BS_FLR[2]/BS_FLR[1]); x.scale(u,u); gr({bands:16,base:"#2C7A37",alt:"#33873F",seed:31});
    x.save(); x.beginPath(); x.rect(-125,-BS_FLR[2],250,BS_FLR[2]-60); x.clip(); ring(6,A+0.045,bsSeats); x.fillStyle="#1E2A36"; x.fill(); x.restore(); ring(0,A+0.045); x.fillStyle="#A9784C"; x.fill(); sp(-95,-130,190,130,2600,47,0.08);
    x.save(); ring(-5,A+0.045); x.clip(); gr({bands:20,base:"#2C7A37",alt:"#33873F",seed:31}); x.fillStyle="rgba(0,0,0,.05)"; for(let i=0;i<20;i+=2)x.fillRect(-125,-BS_FLR[2]+i*7.25,250,7.25); x.restore();
    x.save(); x.beginPath(); x.moveTo(0,3); x.lineTo(-64.4,-57); x.lineTo(0,-70); x.lineTo(64.4,-57); x.closePath(); x.clip(); disc(0,-18.44,28.96,D); sp(-30,-48,60,50,1500,41,0.12); x.restore();
    x.save(); x.beginPath(); [[0,-3.4],[16.2,-19.4],[0,-35.4],[-16.2,-19.4]].forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.clip(); gr({bands:22,vertical:false,base:"#2E7E39",alt:"#358B41",seed:33}); x.restore();
    BASES.slice(1,4).forEach(b=>{ const p=bsXY(b); disc(p[0]*0.985,-p[1],3.6,D) }); disc(0,-18.63,2.74,"#C08E5E"); x.fillStyle="#F4F1E8"; x.fillRect(-0.3,-18.7,0.6,0.15); disc(0,0,5.6,D); sp(-5,-5,10,10,220,43,0.1);
    x.strokeStyle="rgba(244,241,232,.95)"; x.lineWidth=0.1; [-1,1].forEach(s=>{ const r=bsWall(A); x.beginPath(); x.moveTo(s*0.2,-0.2); x.lineTo(s*Math.sin(A)*r,-Math.cos(A)*r); x.stroke(); x.strokeRect(s>0?0.35:-1.55,-0.9,1.2,1.8) });
    x.fillStyle="#F4F1E8"; BASES.slice(1,4).forEach(b=>{ const p=bsXY(b); x.save(); x.translate(p[0],-p[1]); x.rotate(Math.PI/4); x.fillRect(-0.23,-0.23,0.46,0.46); x.restore() });
    x.beginPath(); x.moveTo(-0.22,-0.22); x.lineTo(0.22,-0.22); x.lineTo(0.22,0); x.lineTo(0,0.22); x.lineTo(-0.22,0); x.closePath(); x.fill(); x.restore() }
  function pitch(x,W,H){ if(M3.paint){ parkFloor(x,W,H); return }
    const bg=x.createLinearGradient(0,0,0,H); bg.addColorStop(0,"#121722"); bg.addColorStop(1,"#0D1118"); x.fillStyle=bg; x.fillRect(0,0,W,H);
    const P=(a,b)=>[a*W,b*H], [hx,hy]=P(HOME[0],HOME[1]), R=H*0.86, a0=-Math.PI/2-0.82, a1=-Math.PI/2+0.82;
    const fan=k=>{ x.beginPath(); x.moveTo(hx,hy); bsParkPath(x,hx,hy,H,k,1); x.closePath() }, wallL=()=>{ x.beginPath(); bsParkPath(x,hx,hy,H,0) };
    // the stands' edge, the warning track, the outfield grass mown in a checkerboard
    fan(0.03); x.fillStyle="#1E2A36"; x.fill();
    fan(0); x.fillStyle="#A9784C"; x.fill();
    x.save(); fan(-0.039); x.clip(); hlGrass(x,0,0,W,H,{bands:16,base:"#2C7A37",alt:"#33873F",seed:31});
    { const n=16; for(let i=0;i<n;i++){ if(i%2)continue; x.fillStyle="rgba(0,0,0,.05)"; x.fillRect(0,i*H/n,W,H/n) } } x.restore();
    // the outfield wall, padded, with the distances
    wallL(); x.strokeStyle="#16324A"; x.lineWidth=Math.max(3,W/180); x.stroke();
    wallL(); x.strokeStyle="#F2C14E"; x.lineWidth=1; x.stroke();
    x.font=`700 ${Math.max(8,Math.round(W/60))}px 'Barlow Condensed',Impact,sans-serif`; x.fillStyle="rgba(246,250,242,.75)"; x.textAlign="center"; x.textBaseline="middle";
    bsParkSigns(bsPark()).forEach(([b,tx])=>{ const a=-Math.PI/2+Math.max(-0.76,Math.min(0.76,b)), r=bsMapR(a+Math.PI/2)/88.5*R*0.978; x.fillText(String(tx),hx+Math.cos(a)*r,hy+Math.sin(a)*r) });
    // the infield dirt: the arc behind the bases, then the grass diamond inside it
    const base=[[0.5,0.9],[0.62,0.72],[0.5,0.54],[0.38,0.72]].map(([a,b])=>P(a,b));
    x.save(); x.beginPath(); x.moveTo(hx,hy); x.arc(hx,hy,H*0.6,-Math.PI/2-0.82,-Math.PI/2+0.82); x.closePath(); x.clip(); x.beginPath(); x.arc(W*0.5,H*0.722,H*0.28,0,Math.PI*2); x.moveTo(hx,hy); x.arc(hx,hy,H*0.18,0,Math.PI*2); x.clip();
    x.fillStyle="#B98656"; x.fillRect(0,0,W,H); hlSpeckle(x,0,0,W,H,Math.round(W*H/30),41,0.12); x.restore();
    const sq=0.065; x.beginPath(); [[0.5,0.9-sq],[0.62-sq,0.72],[0.5,0.54+sq],[0.38+sq,0.72]].map(([a,b])=>P(a,b)).forEach(([px,py],i)=>i?x.lineTo(px,py):x.moveTo(px,py)); x.closePath();
    x.save(); x.clip(); hlGrass(x,0,0,W,H,{bands:8,vertical:false,base:"#2E7E39",alt:"#358B41",seed:33}); x.restore();
    // the cut-outs round the bases, the mound, the plate's circle
    base.forEach(([px,py],i)=>{ if(i===0)return; x.beginPath(); x.arc(px,py,H*0.045,0,Math.PI*2); x.fillStyle="#B98656"; x.fill() });
    const [mx,my]=P(0.5,0.72); x.beginPath(); x.arc(mx,my,H*0.035,0,Math.PI*2); x.fillStyle="#C08E5E"; x.fill(); x.fillStyle="#F4F1E8"; x.fillRect(mx-3,my-0.8,6,1.6);
    x.beginPath(); x.arc(hx,hy,H*0.045,0,Math.PI*2); x.fillStyle="#B98656"; x.fill();
    // the foul lines and the boxes at the plate
    hlLines(x,Math.max(1,W/500),()=>{ [a0,a1].forEach(a=>{ const r=bsMapR(a+Math.PI/2)/88.5*R; x.beginPath(); x.moveTo(hx,hy); x.lineTo(hx+Math.cos(a)*r,hy+Math.sin(a)*r); x.stroke() });
      x.strokeRect(hx-H*0.035,hy-H*0.02,H*0.022,H*0.04); x.strokeRect(hx+H*0.013,hy-H*0.02,H*0.022,H*0.04) });
    // bases and the plate
    base.forEach(([px,py],i)=>{ x.save(); x.translate(px,py); x.rotate(Math.PI/4); x.fillStyle="#F4F1E8"; const b=i?4:3.4; x.fillRect(-b,-b,2*b,2*b); x.restore() });
    // the dugouts along the lines
    [[0.2,0.94],[0.8,0.94]].forEach(([a,b])=>{ const [px,py]=P(a,b); x.fillStyle="#1C2733"; x.fillRect(px-W*0.06,py-H*0.015,W*0.12,H*0.03) });
  }
  /* ---- round 101: the full match, at-bat by at-bat (Ian: "as realistic as possible") ----
     The engine logs every plate appearance of the game on screen (d.pl: the batter, what happened, who was on before and
     after, the outs, the runs, the pitcher) and every steal. The diamond plays them in order: the pitch, then the
     result as it was: the strikeout, the walk, the hit and where the runners went, the out in play, the double play, the
     sacrifice fly, the home run and its trot. The score and the outs change as they happen. Names are the engine's
     own, so the box score (counted at bat by at bat) agrees. Between halves, a beat for the change of sides. */
  /* round 105: pitch by pitch. Each plate appearance's pitches lead to the result the engine logged: a strikeout ends on
     strike three (swinging or looking), a walk on ball four, a ball in play or a hit batter on the pitch the count
     leaves; fouls with two strikes keep it going. From the at-bat's own hash, no game dice (MLB: about 3.9 pitches a
     plate appearance, a quarter of strikeouts looking). */
  function bsPitches(q,z){ return q.ibb?["B4"]:q.sq?q.sq:bsPitchSeq(q,z) }   // (review round: the engine counts the same pitches, 50_game; an intentional walk is signalled, not pitched)
  const bsCount=(P,j)=>{ let b=0,s=0; for(let i=0;i<j;i++){ const c=P[i]; if(c==="B")b++; else if(c==="F"){ if(s<2)s++ } else if(c==="C"||c==="W")s++ } return [b,s] };
  /* round 111 (Ian: "Slow should be real time"; "a groundout where the runner was clearly safe", "singles no fielder gets
     to", "a sac fly with no tag", "no bat", "no curveballs", "runners don't lead off"): every play on real seconds, its
     men at real speeds, and the race the log decided is the race the screen shows. A fielder gets to the ball he fields;
     a ground ball's throw beats the runner it gets (the batter needs 4.3 s to first); on a sac fly the runner waits on
     third for the catch, then the throw comes in late. Between pitches the pitcher stands BS_DW seconds (the real pitch
     clock is 15 to 20: the wait is the one thing not in real time). Distances in metres (BS_MX, BS_MY: the field's
     width and depth in metres; the bases 27.4 m apart). */
  let CLR9=null;
  const BS_MX=167, BS_MY=103.5, BS_DW=6, BS_WIND=0.8, BS_SET=1.5, BS_CHANGE=10, BS_PEN=16, BS_VISIT=19, BS_VCAP=9.5;
  const V_RUN=8.35, BASE_M=27.4;
  const PLATE=[0.5,0.905], MOUND=[0.5,0.72], MITT=[0.5,0.93];
  /* 26 December 2026: the park at its real size. The plot (0 to 1 each way) stays the map it was, true to scale out to 50 m from the plate; past that it is drawn in, and these two
     turn a spot on it into metres from the plate (across, out) and back. The wall is where its own signs say: 330 feet down the lines, 375 in the gaps, 400 in centre */
  const BS_R0=50;   /* 31 December 2026: the wall is the home club's own (71_parks.js: bsWall, and bsMapR, where the flat map has it) */
  const bsXY=p=>{ const x=(p[0]-0.5)*BS_MX, y=(0.9-p[1])*BS_MY, r=Math.hypot(x,y); if(r<=BS_R0)return [x,y]; const a=Math.atan2(x,y), k=(BS_R0+(r-BS_R0)*(bsWall(a)-BS_R0)/(bsMapR(a)-BS_R0))/r; return [x*k,y*k] };
  const bsPt=(x,y)=>{ const r=Math.hypot(x,y); if(r>BS_R0){ const a=Math.atan2(x,y), k=(BS_R0+(r-BS_R0)*(bsMapR(a)-BS_R0)/(bsWall(a)-BS_R0))/r; x*=k; y*=k } return [0.5+x/BS_MX,0.9-y/BS_MY] };
  const bsM=(a,b)=>{ const p=bsXY(a), q=bsXY(b); return Math.hypot(q[0]-p[0],q[1]-p[1]) };
  const bsL=(a,b,t)=>{ t=Math.max(0,Math.min(1,t)); const p=bsXY(a), q=bsXY(b); return bsPt(hlLerp(p[0],q[0],t),hlLerp(p[1],q[1],t)) };
  const bsTo=(a,b,m)=>{ const D=bsM(a,b); return D<1e-6?a.slice():bsL(a,b,m/D) };   // m metres from a toward b
  const bsPo=(ang,r)=>bsPt(Math.sin(ang)*r,Math.cos(ang)*r), bsAng=p=>{ const q=bsXY(p); return Math.atan2(q[0],q[1]) }, bsRad=p=>{ const q=bsXY(p); return Math.hypot(q[0],q[1]) };
  /* a ball off the bat, as physics has it: gravity, the air's drag, and the lift its backspin gives it (more of it the higher it is hit). Fitted to 1,674 real balls and to Alan Nathan's
     figures (docs/REAL-MOVEMENT-DATA.md). ev miles an hour, la degrees; how far it has gone and how high it is every fiftieth of a second */
  const BS_SPN=[[8,-154],[17,535],[28,1482],[42,3172],[65,2957]], bsFlyC=new Map();
  function bsFly(ev,la){ const key=Math.round(ev*10)+"|"+Math.round(la*10); let F=bsFlyC.get(key); if(F)return F; let sp=BS_SPN[0][1]; for(let i=0;i<4;i++){ const a=BS_SPN[i], b=BS_SPN[i+1]; if(la>=a[0])sp=a[1]+(b[1]-a[1])*Math.min(1,(la-a[0])/(b[0]-a[0])) }
    const w=Math.abs(sp)*0.003833, sg=sp<0?-1:1, v=ev*0.44704, a=la*Math.PI/180, K=0.0175, dt=0.02; let vx=v*Math.cos(a), vy=v*Math.sin(a), x=0, y=0.9; const X=[0], Y=[0.9]; let top=0.9;
    for(let i=0;i<500&&y>0;i++){ const s=Math.hypot(vx,vy), q=w/Math.max(5,s), cl=sg*q/(0.4+2.32*q), cd=0.384+0.126*Math.min(q,0.6), ax=-K*s*(cd*vx+cl*vy), ay=-9.81-K*s*(cd*vy-cl*vx); x+=vx*dt+ax*dt*dt/2; y+=vy*dt+ay*dt*dt/2; vx+=ax*dt; vy+=ay*dt; X.push(x); Y.push(Math.max(0,y)); if(y>top)top=y }
    F={ev,la,dt,X,Y,top,T:(X.length-1)*dt,D:x}; if(bsFlyC.size>1500)bsFlyC.clear(); bsFlyC.set(key,F); return F }
  const bsDown=(F,h)=>{ let i=F.Y.length-1; while(i>1&&F.Y[i-1]<h)i--; return i };   // the picture it comes down to h metres in
  const bsHt=(F,r)=>{ let i=0; while(i<F.X.length-1&&F.X[i]<r)i++; return F.X[i]<r?-1:F.Y[i] };   // how high it is r metres out
  const bsAim=(r,la,h)=>{ let a=30, b=122; for(let i=0;i<13;i++){ const m=(a+b)/2, F=bsFly(m,la); if(F.X[bsDown(F,h)]<r)a=m; else b=m } return bsFly((a+b)/2,la) };   // how hard it has to be hit to come down r metres out
  const bsHit=(r,la,h,mx)=>{ let F=bsAim(r,la,h); for(let k=0;k<20&&F.ev>(mx||112);k++){ la+=la>32?-2:1; F=bsAim(r,la,h) } return F };   // the same, hit no harder than men hit it: a flatter or a loftier one instead
  const bsLow=(ev,r,h)=>{ let a=-3, b=22; for(let i=0;i<9;i++){ const m=(a+b)/2; if(bsHt(bsFly(ev,m),r)<h)a=m; else b=m } return bsFly(ev,(a+b)/2) };   // a liner that is h metres up when it gets to a man r metres out
  /* men on their feet: up to speed in a second or so. A runner's way to a base is the majors' own split times (90 feet in 4.03 s from his first step); a fielder gets going, runs, and pulls up under it */
  const BS_TAU=0.78, bsGone=(u,v)=>u<=0?0:v*(u-BS_TAU*(1-Math.exp(-u/BS_TAU))), bsDur=(D,v)=>{ let u=D/v+BS_TAU; for(let i=0;i<7;i++)u=D/v+BS_TAU*(1-Math.exp(-u/BS_TAU)); return u };
  const bsRunT=(D,v,st)=>{ const c=v*v/12+(st?v*v/14:0); return D>=c?D/v+v/12+(st?v/14:0):st?Math.sqrt(2*D/(1/6+1/7))*(1/6+1/7):Math.sqrt(D/3) };
  const bsRunD=(D,v,st,u)=>{ if(u<=0)return 0; const T=bsRunT(D,v,st); if(u>=T)return D; const p=D>=v*v/12+(st?v*v/14:0)?v:st?Math.sqrt(2*D/(1/6+1/7)):1e9; if(u<p/6)return 3*u*u; if(st&&u>T-p/7)return D-3.5*(T-u)*(T-u); return p*p/12+p*(u-p/6) };
  const bsNeed=(D,T,st)=>{ let a=0.3, b=14; if(bsRunT(D,b,st)>T)return b; for(let i=0;i<14;i++){ const m=(a+b)/2; if(bsRunT(D,m,st)>T)a=m; else b=m } return b };   // the pace that gets him there in T seconds
  /* what each of them has: a runner's top speed from his Speed (the majors' 25.6, 27.5 and 29.0 feet a second at one man in ten, the middle and nine in ten), an arm from his arm (Throwing arm; a catcher's Arm) at the
     average for the position he plays, a jump from his Range and his Routes */
  const bsFt=(a,nm)=>{ const s=a&&a.spd!=null?27.5+(a.spd-58)*0.21:{burn:29.6,fast:28.5,avg:27.3}[bsSpeed(nm,a)[2]]||25.6; return Math.max(22.4,Math.min(30.5,s))*0.3048 };
  const BS_ARMS=[84,82.7,75.8,77.8,84.3,83.3,86,87.3,88.4], BS_ROS=[9,0,1,2,4,3,5,6,7];
  function bsCrew(q){ const g=typeof live!=="undefined"&&live&&live.g, K=bsCrew.c||(bsCrew.c=new WeakMap()); if(!g||typeof SEA==="undefined"||!SEA||!SEA.roster)return {run:()=>8.35,f:BS_ARMS.map(m=>({v:8.35,re:0.42,arm:m*0.447}))}; let C=K.get(g); if(!C)K.set(g,C={});
    if(C[q.s])return C[q.s]; const bt=q.s===0?g.home:g.away, ft=q.s===0?g.away:g.home, BR=SEA.roster[bt]||[], FR=SEA.roster[ft]||[], V={}, at=m=>{ try{ return m?attrOf(m):null }catch(e){ return null } }, hb=(()=>{ try{ return hurtSet(ft) }catch(e){ return new Set() } })();
    return C[q.s]={run:nm=>V[nm]||(V[nm]=bsFt(at(BR.find(p=>p&&p.n===nm)),nm)), f:BS_ROS.map((r,i)=>{ const m=FR[i&&hb.has(r)?BK(r):r], a=at(m)||{}, n=(k,d)=>a[k]!=null?a[k]:d; return {v:i?bsFt(a,m&&m.n):7.6, re:Math.max(0.2,(i>5?0.46:0.3)-(n("rng",58)-58)*0.005-(i>5?(n("rte",58)-58)*0.005:0)), arm:(BS_ARMS[i]+(i?n("tha",n("arm",58))-58:0)*0.4)*0.447} })} }
  const bsThrT=(d,v0)=>(Math.exp(0.006*d)-1)/(0.006*v0);   // a throw slows on its way: d metres, let go at v0 a second
  const bsPc=(u,a,b,c)=>u<0.5?a+(b-a)*(u-0.1)/0.4:b+(c-b)*(u-0.5)/0.4;   // the value a share u of the way through a spread known at 10, 50 and 90 in a hundred
  // a pitch's kind from the at-bat's hash: about a third break (a slider or a curve: slower, bending), the rest straight
  const bsBreak=(z,j)=>{ const h=(z>>>((j*5+3)%27))&15; return h<5?(h&1?1:-1):0 };
  const bsFlight=(br,P)=>P&&P.mph?Math.max(0.39,Math.min(P.mph<72?0.72:0.56,41.1/P.mph)):br?0.52:0.43;   /* 55 feet at nine tenths of the speed on the card: a 98 mph fastball is on him in 0.42 s, a 76 mph curve in 0.54 */
  const bsHump=o=>{ const t=o&&o.t||""; return /curve/.test(t)?2.3:/sweep/.test(t)?1.35:/change|split/.test(t)?1.5:/slider/.test(t)?1.2:/sinker/.test(t)?1.05:/cutter/.test(t)?0.85:0.65 };   /* how far it falls out of the line it started on */
  /* where a pitch crosses, in metres from the middle of the plate and off the ground (the 3D view): a strike taken is in
     the zone, a ball is out of it, one he swings at can be either. From the at-bat's hash, so it is the same every time */
  const bsLoc=(z,j,code,br)=>{ const h=strHash(z+"|"+j+"|loc")>>>0, a=(h%100)/100, b=((h>>>8)%100)/100, sd=(h>>>16)&1?1:-1, out=code==="B"||code==="B4"||((code==="W"||code==="KS")&&(h>>>18)%5<2);
    if(code==="H"||code==="HB")return [-0.72,1.15]; if(!out)return [(a-0.5)*0.42,0.55+b*0.5];
    const e=(h>>>20)%(br?3:4); return e===0?[sd*(0.36+a*0.2),0.5+b*0.6]:e===3?[(a-0.5)*0.5,1.25+b*0.2]:[(a-0.3)*0.5*(br||sd),0.16+b*0.2] };
  /* 60.97: a pitch somebody called goes where he called it, and is the kind he called; a pitch that was challenged crossed where the picture of it said (57_pitches.js) */
  const locQ=(q,z,j,code,br)=>{ if(q&&q.ab&&q.ab.i===j){ const s=absSpot(q.ab.d,q.ab.e,q.ab.al); return [(s[0]-23)/39.37,0.76-(s[1]-18)/39.37] } return bsLocP(z,j,code,q&&q.pk&&q.pk[j],br) };
  const bsLocP=(z,j,code,pk,br)=>{ if(br===undefined)br=bsBreak(z,j); const L=bsLoc(z,j,code,br); if(!pk||code==="H"||code==="HB"||code==="HBP")return code==="HBP"?bsLoc(z,j,"H",br):L; const h=strHash(z+"|"+j+"|loc")>>>0, a=(h%100)/100, b=((h>>>8)%100)/100, sd=(h>>>16)&1?1:-1, out=code==="B"||code==="B4"||((code==="W"||code==="KS")&&(h>>>18)%5<(pk==="bo"?4:pk==="ff"?1:2));
    if(out)return pk==="ff"?[(a-0.5)*0.4,1.14+b*0.14]:pk==="fe"?[sd*(0.27+a*0.09),0.52+b*0.5]:pk==="bo"?[sd*(0.16+a*0.16),0.12+b*0.2]:pk==="ch"?[(a-0.5)*0.4,0.15+b*0.2]:[(a-0.5)*0.44,0.2+b*0.18];
    return pk==="ff"?[(a-0.5)*0.26,0.66+b*0.28]:pk==="fe"?[sd*(0.16+a*0.05),0.53+b*0.42]:pk==="bo"?[sd*(0.1+a*0.08),0.47+b*0.1]:pk==="ch"?[(a-0.5)*0.34,0.49+b*0.2]:[(a-0.5)*0.32,0.55+b*0.25] };
  const PT_F={f:["FF","SI","FC"],b:["SL","CU","ST"],c:["CH","FS"]};
  const pitQ=(q,d,j)=>{ const P=bsPitchOf(q.p,pKey(q,d),j), k=q.pk&&q.pk[j]; if(!k)return P; const A=bsArsenal(q.p), F=PT_F[BP_FAM[k]], t=BS_PT[A.A.find(x=>F.indexOf(x)>=0)||F[0]], h=strHash("ptq|"+q.p+"|"+pKey(q,d)+"|"+j)>>>0; return {t:t[0],mph:Math.round(t[1]+A.plus+(h%1000)/1000*(t[2]-t[1]))} };
  const pKey=(q,d)=>(q.nm||"")+"|"+(q.out0||0)+"|"+(q.h||0)+"|"+(q.a||0)+"|"+d.seg;
  /* how far a pitch bends in the 3D view: by its kind, the name on the screen and the ball's path the same pitch */
  const bsBend=(o,br)=>{ const t=o&&o.t||"", s=br||1; return /curve|sweep/.test(t)?1.15*s:/slider/.test(t)?0.85*s:/cutter/.test(t)?0.4*s:/change|split/.test(t)?-0.45*s:/sinker/.test(t)?-0.3*s:0 };
  const BS_OV=2.5;   /* a throw over goes this many seconds into the wait */
  const PS_S=BS_DW+BS_WIND+0.5+BS_SET;   // an earlier pitch, its start to the next one's
  /* the play after contact (or the last pitch), from the log's line: who fields it, where the ball goes, when each man
     gets where, and when it's decided (tEnd: the banner, the outs and the score) */
  /* what the picture shows of an out (a pop-up, a liner, and to whom): in games watched in 3D now, everywhere from engine 60 */
  const bsReal=()=>(typeof ENGINE_V!=="undefined"&&ENGINE_V>=60)||(typeof m3Flat==="function"&&!m3Flat()), BS_TO=["the mound","the catcher","first","second","short","third","left","center","right"];
  function bsGeom(q,z,on){ const rr=mulberry32((z^0x51ED27)>>>0), o=q.o, G={o,tEnd:0.3,tDur:2.6,legs:[],fl:{},run:[],bat:null}, hh=k=>((strHash(z+"|fl|"+k)>>>0)%10007)/10007, W=bsCrew(q), Wf=W.f, vb=W.run(q.nm);
    const post=q.post||[null,null,null], pre=q.pre||on||[null,null,null], postAt=nm=>{ const j=post.indexOf(nm); return j>=0?j+1:-1 };
    const hitN=o==="s1"||o==="e1"?1:o==="s2"?2:o==="s3"?3:o==="hr"?4:0;
    /* 30 December 2026: a home run that never leaves the park. A man who can really run, about one of his home runs in seventy: off the wall and away from them, and he does not stop */
    const itp=o==="hr"&&bsReal()&&vb>8.6&&typeof BSU==="function"&&BSU("itp",q.nm,z)<0.014; if(itp)G.itp=1;
    // the ball's path: legs [t0,t1,from,to,lift (a share of the field's height at the top),bounce,flight,slowing]
    const leg=(t0,t1,a,b,lift,bn,fl,sl)=>{ G.legs.push([t0,t1,a.slice(),b.slice(),lift||0,bn||0,fl||null,sl||0]); return t1 };
    /* a man's run [t0,t1,from,to,pace,pulls up]: at t1 he is there. mv: at the pace that takes (never less than lo of his best); go: at a pace of his own */
    const mv=(i,t0,t1,a,b,st,lo,cv /* going to cover, not to the ball: at a pace he has, and there when he is */)=>{ const D=bsM(a,b); if(D<0.05)return t1; let v=Math.max(bsNeed(D,Math.max(0.05,t1-t0),st),(lo||0)*Wf[i].v); if(cv&&!bsGeom.oldV)v=Math.min(v,Wf[i].v); const t2=t0+bsRunT(D,v,st); (G.fl[i]=G.fl[i]||[]).push([t0,t2,a.slice(),b.slice(),v,st]); return t2 };
    const fmove=(i,t0,t1,a,b)=>{ mv(i,t0,t1,a,b,1) };
    const reach=(i,T)=>{ let a=0, b=60; for(let k=0;k<12;k++){ const m=(a+b)/2; if(bsRunT(m,Wf[i].v*0.97,1)>T)b=m; else a=m } return a };   // how far he gets, pulling up, in T seconds
    /* 26 December 2026: nobody ever dived. A ball he can only get to off his feet: he leaves them 1.75 m short of it, takes it a foot off the grass and slides 1.3 m on. lay: the ball he can just reach that way */
    const lay=(i,T)=>{ let a=0, b=70; for(let k=0;k<12;k++){ const m=(a+b)/2; if(bsRunT(Math.max(0.1,m-0.49),Wf[i].v*0.98,1)>T+0.6)b=m; else a=m } return a };
    const dvTo=(i,t0,th,P)=>{ G.dv={i,t:th,p:P.slice()}; mv(i,t0,th+0.6,F[i],bsTo(F[i],P,Math.max(0.3,bsM(F[i],P)-0.49)),1) };
    const air=(F,ang,h,t1)=>{ const n=bsDown(F,h), P=bsPo(ang,F.X[n]); G.ev=F.ev; G.la=F.la; G.top=F.top; leg(0,n*F.dt,PLATE,P,Math.max(0.026,F.top/BS_MX),0,{X:F.X,Y:F.Y,n}); return P };
    const thr=(t0,i,a,b,share)=>{ const d=bsM(a,b), T=Math.max(0.2,bsThrT(d,Wf[i].arm*(share||1))); /* a throw from deep comes in low and on one hop: in the air all the way it had to go 24 metres up */ if(T>2.3&&!bsGeom.oldV){ const p=bsL(a,b,0.82), T1=T*0.74; leg(t0,t0+T1,a,p,9.81*T1*T1/8/BS_MX); return leg(t0+T1,t0+T,p,b,9.81*(T-T1)*(T-T1)/8/BS_MX) } return leg(t0,t0+T,a,b,Math.max(0.004,9.81*T*T/8/BS_MX)) };
    const thrT=(i,a,b)=>Math.max(0.2,bsThrT(bsM(a,b),Wf[i].arm));
    const B=k=>BASES[k], Go=bsBatGo({t0:0,v:vb,dest:1}), tB1=Go.at(1);
    const coverOf=(base,fi)=>base===1?(fi===2?0:2):base===2?(fi===4?3:4):base===3?(fi===5?4:5):1;
    // the runners: where the log put each one (a base, home, or out); out ones are put out at the play's out time
    let toScore=q.runs-(o==="hr"?1:0); const R=[];
    [2,1,0].forEach(i=>{ const nm=pre[i]; if(!nm)return; let dest=postAt(nm); if(dest<0){ if(toScore>0){ dest=4; toScore-- } else dest=-1 } R.push({nm,from:i+1,dest}) });
    const bd=o==="hr"?4:postAt(q.nm), of=a=>a<-0.236?6:a>0.236?8:7;
    const runFrom=(r,t0,v)=>{ r.t0=t0; r.v=v||W.run(r.nm) }, tAt=(r,n)=>bsBaseAt(r,n);
    /* where a man can get to a ball that is rolling along a line: r(t) metres out from t0 on, slowing at 4.5 */
    const roll=(i,ang,r0,t0,u0)=>{ const stop=u0/4.5, lim=bsWall(ang)-1.5; for(let t=t0;t<t0+12;t+=0.05){ const u=Math.min(stop,t-t0), r=Math.min(lim,r0+u0*u-2.25*u*u); if(r>44&&Wf[i].re+bsRunT(bsM(F[i],bsPo(ang,r)),Wf[i].v*0.95,1)<=t)return {t,r} } return {t:t0+stop,r:Math.min(lim,r0+u0*stop/2)} };
    const slow=(D,T)=>Math.max(0,Math.min(0.92,2.25*T*T/Math.max(1,D)));   // how much a ball slows over a roll of D metres and T seconds
    if(q.x9==="d3"){ /* strike three goes by the catcher: he runs, the catcher after it, and it is too late (or nobody covers) */
      const Q=[0.5+(z&1?2.6:-2.6)/BS_MX,0.9+7.2/BS_MY]; G.kind="d3"; G.d3=1; G.bat={from:0,dest:1,t0:0.35,v:vb}; const tb=bsBatGo(G.bat).at(1), tG=Math.max(2.1,tb-0.9); leg(0,1.3,[0.5+(z&1?0.4:-0.4)/BS_MX,0.915],Q,0,1,null,0.8); mv(1,0.35,tG-0.1,F[1],Q,1); mv(2,0.3,2.2,F[2],B(1),1); thr(tG+0.55,1,Q,B(1)); R.forEach(r=>{ if(r.dest>r.from)runFrom(r,0.4); else r.hold=1 }); G.tEnd=tb+0.1; G.tDur=tb+2 }
    else if(q.tp){ /* the triple play: a hard one straight at the third baseman, his foot on the bag, over to second, across to first */
      const I=bsPo(bsAng(B(3))+0.05,bsRad(B(3))+1.2), tI=0.78, w1=thrT(5,B(3),B(2)), w2=thrT(4,B(2),B(1)); let t1=tI+0.3, t2=t1+0.3+w1, t3=t2+0.34+w2; const k=Math.min(1,(tB1-0.1)/t3); t1*=k; t2*=k; t3*=k; G.kind="gb"; G.fi=5; G.ev=104; G.la=-3;
      leg(0,tI*k,PLATE,I,0,1,null,0.25); mv(5,0.05,tI*k,F[5],I,1); mv(5,tI*k+0.02,t1,I,B(3),0); mv(4,0.1,t2-0.1,F[4],B(2),1); mv(2,0.1,2.6,F[2],B(1),1); leg(t2-w1*k,t2,B(3),B(2),9.81*w1*w1/8/BS_MX); leg(t3-w2*k,t3,B(2),B(1),9.81*w2*w2/8/BS_MX);
      R.forEach(r=>{ if(r.dest===-1){ r.tOut=r.from===2?t1:t2; runFrom(r,0.1) } else r.hold=1 }); G.bat={from:0,dest:1,t0:0,v:vb,out:t3,thru:1}; G.tEnd=t3; G.tDur=t3+3 }
    else if(q.x9==="sh"||q.x9==="sq"){ /* the bunt: down either line and dead, the man charging takes the out at first, the men move up */
      const sd=hh("bs")<0.6?-1:1, ang=sd*(0.4+hh("ba")*0.25), I=bsPo(ang,9+hh("br")*4), fi=sd<0?(hh("bf")<0.7?5:0):(hh("bf")<0.5?0:2), tI=1.9+hh("bt")*0.35, c1=fi===2?3:2; G.kind="gb"; G.fi=fi; G.ev=38; G.la=-20; leg(0,tI,PLATE,I,0,1,null,0.7); mv(fi,0,tI,F[fi],I,1); mv(c1,0.1,3,F[c1],B(1),1); G.bat={from:0,dest:1,t0:0.25,v:vb*0.96,thru:1};
      const tb=bsBatGo(G.bat).at(1), w=thrT(fi,I,B(1)), t1=Math.max(tI+0.6+w,Math.min(tb-0.12,tI+1.25+w)); leg(t1-w,t1,I,B(1),9.81*w*w/8/BS_MX); G.bat.out=Math.min(t1,tb-0.05); R.forEach(r=>{ if(r.dest>r.from)runFrom(r,0); else r.hold=1 }); G.tEnd=t1; G.tDur=t1+2.2 }
    else if(o==="k"){ G.tEnd=0.2; G.tDur=2.6; R.forEach(r=>{ r.dest=r.from; r.hold=1 }); G.bat={stay:1.8};
      /* strike three in the dirt, with first base open (or two out): he has to be thrown out, so he runs and the catcher picks it up and throws (the out is the strikeout's own) */
      if(typeof BSU==="function"&&!q.ibb&&!pre[0]&&BSU("d3",q.nm,z)<0.09){ const P=bsPitches(q,z); if(P[P.length-1]==="KS"&&!bsSw(z,P.length-1,"KS")){ const Q=[0.5+(z&1?0.9:-0.9)/BS_MX,0.9+0.9/BS_MY], tG=1.25, w=thrT(1,Q,B(1)); G.d3=1; leg(0,0.45,[0.5,0.905],Q,0,1,null,0.6); mv(1,0.1,1.0,F[1],Q,1); mv(2,0.3,2.2,F[2],B(1),1); const t1=Math.min(tB1-0.15,Math.max(tG+w,tB1-1.1)); leg(t1-w,t1,Q,B(1),9.81*w*w/8/BS_MX); G.bat={from:0,dest:1,t0:0.35,v:vb*0.9,out:t1,thru:1}; G.tEnd=t1; G.tDur=t1+2 } }
      /* nobody on and the inning still going: the catcher sends it round the infield, third to short to second and back to the mound (30 December 2026) */
      if(typeof BSU==="function"&&!G.d3&&!q.ibb&&q.outs<3&&!pre[0]&&!pre[1]&&!pre[2]&&BSU("hn",q.nm,z)<0.24){ G.horn=1; let t=0.95, a=MITT; [[1,5],[5,4],[4,3],[3,0]].forEach(([i,j])=>{ t=thr(t,i,a,F[j],j?0.86:0.62)+0.5; a=F[j] }); G.tDur=t+0.2 } }
    else if(o==="bb"||o==="hbp"){ G.tEnd=0.4; G.bat={from:0,dest:1,t0:0.6,v:4.2}; G.tDur=bsBatGo(G.bat).at(1)+0.8; R.forEach(r=>{ if(r.dest>r.from)runFrom(r,0.6,4.2); else r.hold=1 }) }
    else if(o==="hr"&&!itp){ let ang=(-0.75+rr()*1.5)*0.72, ft=365+strHash(String(q.nm)+"|"+q.h+"|"+q.a)%75;
      if(!bsPark().P.plain&&hh("pl")<0.45){ const b=bsBats(q.nm), t=b==="S"?(q.p&&q.p!=="bullpen"&&bsThrows(q.p)==="L"?"R":"L"):b; ang=Math.abs(ang)*(t==="L"?1:-1) }   /* seven in ten are pulled */
      /* it has to go over the wall of this park, and over the top of it: a short one goes where the fence is near, nearest to where it was going and on that side if there is a way; a higher one, or one hit further, where there is none */
      let la=bsPc(hh("la"),24,29,36), f=null; for(let k=0;k<14&&!f;k++){ const F1=bsAim(ft*0.3048,la,0), D=F1.D, ok=a=>D>bsWall(a)+1.5&&bsHt(F1,bsWall(a))>bsWallH(a)+0.3; if(ok(ang))f=F1; else for(let sg=0;sg<2&&!f;sg++)for(let u=0.02;u<1.5&&!f;u+=0.02)for(const a of [ang+u,ang-u])if(Math.abs(a)<=0.77&&(a<0)===(sg?ang>=0:ang<0)&&ok(a)){ f=F1; ang=a; break } if(!f){ if(la<33)la+=3; else ft+=7 } }
      if(!f)f=bsAim(ft*0.3048,la,0); if(!bsGeom.oldV&&f.ev>114&&Math.abs(f.la-29)>1){ const f2=bsAim(ft*0.3048,29,0); if(f2.ev<f.ev&&f2.D>bsWall(ang)+1.5&&bsHt(f2,bsWall(ang))>bsWallH(ang)+0.3)f=f2 } const wl=bsWall(ang), seat=x=>bsSeatY(ang,x); let n=5; while(n<f.X.length-1&&!(f.X[n]>=wl&&f.Y[n]<=seat(f.X[n])))n++;
      const th=n*f.dt, P=bsPo(ang,f.X[n]), fi=of(ang), tv=Math.max(4.25,Math.min(5.5,4.88+(vb/0.3048-27.5)*0.16)); G.ev=f.ev; G.la=f.la; G.top=f.top; G.kind="hr"; G.ft=ft; G.h1=f.Y[n]; leg(0,th,PLATE,P,f.top/BS_MX,0,{X:f.X,Y:f.Y,n});
      { const W0=bsPo(ang,wl-1.6), D0=bsM(F[fi],W0), m=reach(fi,th-0.3-Wf[fi].re); mv(fi,Wf[fi].re,th-0.3,F[fi],D0>m?bsTo(F[fi],W0,m):W0,1) } G.tEnd=th;
      G.bat={from:0,dest:4,t0:bsReal()&&bsFlip(q)?th+1.45:0/* he stands and watches it go, and the bat goes up when it has: the picture cuts to him as it lands */,v:tv}; G.tA=bsBatGo(G.bat).at(4); R.forEach(r=>runFrom(r,0.6,tv)); G.tDur=G.tA+3.6 }   // the last of it is the greeting at the plate
    else if(hitN===2&&typeof BSU==="function"&&R.every(r=>r.dest===Math.min(4,r.from+2))&&BSU("grd",q.nm,z)<0.08){ /* a ground-rule double: it lands short of the track and hops the wall, everybody stops where the rule puts them (only where the men on moved up exactly two) */
      const s0=hh("gs")<0.5?1:-1, a0=0.28+hh("ga")*0.36, sd=bsWallH(s0*a0)>bsWallH(-s0*a0)+0.5&&bsWallH(s0*a0)>3.2?-s0:s0, ang=sd*a0, wl=bsWall(ang), fi=of(ang), f=bsAim(wl-10,25,0), Lp=air(f,ang,0), tb=G.legs[0][1], P2=bsPo(ang,wl+7), W1=bsPo(ang,wl-2.5); G.kind="fb"; G.hop=1; leg(tb,tb+1.5,Lp,P2,Math.max(5.4,bsWallH(ang)*1.35)/BS_MX,0);
      G.tF=tb+1.5; mv(fi,Wf[fi].re,tb+1.7,F[fi],W1,1); R.forEach(r=>runFrom(r,0.1)); G.bat={from:0,dest:2,t0:0,v:vb*0.94,round:1}; G.tEnd=Math.max(tb+1.1,bsBatGo(G.bat).at(2)); G.tDur=G.tEnd+1.8 }
    else if(hitN>1){ /* one double in five is on the ground, down the line past the man at the corner (35 of 173 real ones) */
      /* 23 December 2026 (Ian: "on a triple it doesn't actually look like a triple ... the outfield had it before he was even close to second. Same for some doubles"): the ball was
         back in four seconds before he got to second and eight before third. It goes into a gap or down a line now, past the man going for it, to the wall or off it; he runs it down, the relay
         comes in, and it is there just after the batter is. A man coming all the way round behind it draws the throw home */
      const tri=hitN>=3, sd=tri?(rr()<0.72?1:-1):(rr()<0.5?1:-1), line0=rr()<(tri?0.25:0.35), a0=line0?0.66+rr()*0.09:0.2+rr()*0.12, gd0=!tri&&bsReal()&&(strHash(z+"|dgb")>>>0)%100<20, line=line0||gd0, ang=sd*(gd0?0.735+hh("dl")*0.03:a0), wl=bsWall(ang), off=tri||rr()<0.45, fi=of(ang); G.kind="ld";
      let la=tri?bsPc(hh("la"),14,20,29):bsPc(hh("la"),9,15,23), Lr=wl*((off?0.8:0.7)+rr()*0.1), gd=gd0, f=bsAim(Lr,la,0); for(let k=0;k<14;k++){ const T=f.T, dd=bsM(F[fi],bsPo(ang,f.D)); if(f.ev<=112&&Wf[fi].re+bsRunT(dd,Wf[fi].v,0)>T+0.12)break; if(f.ev>112)Lr-=2.5; else la=Math.max(7,la-1.2); if(k>8)Lr-=2; f=bsAim(Lr,la,0) } for(let k=0;k<8&&f.ev>115&&!bsGeom.oldV;k++){ la+=1; f=bsAim(Lr,la,0) }   /* nobody hits a double 120 miles an hour */
      if(f.la>21)G.kind="fb"; const gv=bsPc(hh("gv"),92,99,107)*0.447*0.74, gT=gd?(gv-Math.sqrt(gv*gv-9*62))/4.5:0; if(gd){ G.kind="gb"; G.ev=gv/0.447/0.74; G.la=-bsPc(hh("la"),1,5,12); leg(0,gT,PLATE,bsPo(ang,62),0,1,null,slow(62,gT)) }
      const Lp=gd?bsPo(ang,62):air(f,ang,0), tb=G.legs[0][1], u0=gd?gv-4.5*gT:0.52*(f.X[f.X.length-1]-f.X[f.X.length-6])/0.1, Bt={from:0,dest:hitN,t0:0,v:vb,round:1}, tB=bsBatGo(Bt).at(hitN);
      let Wp=null, Q, tQ; if(off){ Wp=bsPo(ang,wl-0.4); let a2=ang-sd*(line?0.1:-0.07)*(1+rr()*0.5); if(itp){ const fr=a=>Math.min(...[6,7,8].map(i=>bsM(F[i],bsPo(a,wl-13)))); a2=[-0.24,-0.12,0.12,0.24].map(u=>ang+u).filter(a=>Math.abs(a)<0.74).sort((a,b)=>fr(b)-fr(a))[0] } Q=bsPo(a2,Math.min(wl,bsWall(a2))-(itp?13:tri?9:5)); tQ=tb+bsM(Lp,Wp)/Math.max(6,u0*0.75)+bsM(Wp,Q)/4 } else { Q=bsPo(ang,wl-(2+rr()*7)); tQ=tb+bsM(Lp,Q)/Math.max(5,u0*0.6) }
      const T=itp?MITT:B(hitN), cut=bsL(T,Q,tri?0.5:0.42), cm=Q[0]>0.5?3:4, D=bsM(F[fi],Q), w1=thrT(fi,Q,cut), w2=thrT(cm,cut,T); let tF=Math.max(tQ,Wf[fi].re+bsRunT(D,Wf[fi].v*0.95,1)+0.1); const late=tB+0.3+rr()*0.5-(tF+0.95+w1+0.55+w2); if(late>0)tF+=late; G.tF=tF;
      if(Wp){ const tw=Math.min(tb+bsM(Lp,Wp)/Math.max(6,u0*0.75),tF-0.6); leg(tb,tw,Lp,Wp,0,1,null,0.25); leg(tw,tF,Wp,Q,0,1,null,0.8) } else leg(tb,tF,Lp,Q,0,1,null,0.85);
      /* his way to it: he cuts for the ball where it might be stopped, it is by him, and he goes back after it; how far he goes for it is what makes him get there when he does, at a run */
      { const re=Wf[fi].re, v=Wf[fi].v*0.92, av=tF-0.1-re; let bp=null, bv=1e9, t1=0; for(let u=0.6;u<=1;u+=0.04){ const P=bsPo(ang,(wl-2)*u), a=bsRunT(bsM(F[fi],P),v,0), T=a+bsRunT(bsM(P,Q),v,1); if(T<=av&&av-T<bv){ bv=av-T; bp=P; t1=a } }   // the turn costs him his speed, and the time is counted at his own
        if(!bp||bsM(bp,Q)<1.5)mv(fi,re,tF-0.1,F[fi],Q,1); else { const k=av/(av-bv); mv(fi,re,re+t1*k,F[fi],bp,0); mv(fi,re+t1*k,tF-0.1,bp,Q,1) } }
      mv(cm,0.4,Math.max(2.4,tF-0.3),F[cm],cut,1,0.7,1); if(!tri){ const o2=cm===3?4:3; mv(o2,0.4,3.4,F[o2],B(2),1,0.6,1) }
      R.forEach(r=>{ if(r.dest>r.from)runFrom(r,0.1); else r.hold=1 });
      const tc=thr(tF+0.95,fi,Q,cut), tS=Math.max(-1,...R.filter(r=>r.dest===4).map(r=>tAt(r,4))); let tA; const E=tS>tB+0.4?MITT:T, w=thrT(cm,cut,E); tA=Math.max(tc+0.55+w,E===T?0:tS+0.3); thr(tA-w,cm,cut,E);
      G.bat=Bt; G.tEnd=tB; G.tDur=Math.max(tA+1.4,tB+1.4); if(itp){ G.tS=[tB-2.6,tB+1.9]; G.rw=Math.max(tB,tA); G.tDur=G.rw+2.8 } }
    else if(hitN){ // a single: the ball through or over the infield, the outfielder runs it down where it gets to, the throw back in
      let ang=(-0.75+rr()*1.5)*0.72; const d0=rr(), up=rr()<0.55&&o!=="e1"; let Q, tF, fi;
      if(up){ G.kind="ld"; fi=of(ang); let la=bsPc(hh("la"),7,11,18), r=54+d0*24, f=bsAim(r,la,0); for(let k=0;k<16;k++){ if(Wf[fi].re+bsRunT(Math.max(0,bsM(F[fi],bsPo(ang,f.D))-1),Wf[fi].v,0)>f.T+0.1)break; if(la>7&&f.ev<108)la-=1; else r-=2; f=bsAim(r,la,0) } while(f.ev>111&&r>44){ r-=2; f=bsAim(r,la,0) } [3,4].forEach(i=>{ const a=bsAng(F[i]); if(Math.abs(ang-a)<0.09)ang=a+(ang<a?-0.09:0.09) });
        const Lp=air(f,ang,0), tb=G.legs[0][1], u0=0.62*(f.X[f.X.length-1]-f.X[f.X.length-6])/0.1, e=roll(fi,ang,f.D,tb,u0); tF=e.t+0.15; Q=bsPo(ang,e.r); leg(tb,tF,Lp,Q,0,1,null,slow(bsM(Lp,Q),tF-tb)) }
      else { G.kind="gb"; const A=[5,4,3,2].map(i=>bsAng(F[i])), gaps=[[-0.775,A[0]],[A[0],A[1]],[A[1],A[2]],[A[2],A[3]],[A[3],0.775]].map((g,i)=>[i===0?g[0]+0.02:i===4?g[1]-0.02:(g[0]+g[1])/2,g[1]-g[0]]).filter(g=>g[1]>0.12).sort((a,b)=>Math.abs(a[0]-ang)-Math.abs(b[0]-ang)); ang=gaps[0][0]+(hh("j")-0.5)*0.05; if(o==="e1"){ /* right at him, and under his glove */ const ie=q.ef||4; ang=bsAng(F[ie])+(hh("j")-0.5)*0.012; const Pe=bsTo(PLATE,F[ie],bsM(PLATE,F[ie])-0.35), te=bsM(PLATE,Pe)/(bsPc(hh("ev"),84,95,107)*0.447*0.66); G.ef=ie; mv(ie,0.25,Math.max(0.5,te-0.1),F[ie],Pe,1) } fi=of(ang);
        const ev=bsPc(hh("ev"),84,95,107), u0=ev*0.447*0.74, e=roll(fi,ang,0,0,u0); G.ev=ev; G.la=-bsPc(hh("la"),1,6,16); tF=e.t+0.15; Q=bsPo(ang,e.r); leg(0,tF,PLATE,Q,0,1,null,slow(e.r,tF)) }
      mv(fi,Wf[fi].re,tF-0.1,F[fi],Q,1); G.tF=tF;
      const cut=B(2), cm=ang>0.05?4:3; mv(cm,0.4,Math.max(2.2,tF-0.2),F[cm],cut,1,0.6,1); let tA=thr(tF+0.8,fi,Q,cut);
      { /* the hit and run: a man on first who gets to third on a ground ball through the right side broke as it was thrown; about half of them did (30 December 2026) */ const h1=o==="s1"&&hitN===1&&R.length===1&&R[0].from===1&&R[0].dest===3&&(q.out0||0)<2&&(strHash(z+"|hnr")>>>0)%100<70; if(h1)G.hnr=R[0].nm;
        R.forEach(r=>{ if(r.dest>r.from)runFrom(r,h1?-0.55:0.1); else r.hold=1 }) }
      /* and with a man still on his way to third or home behind it, the relay goes there after him (it stopped at second while he ran) */
      { const l=R.filter(r=>!r.hold&&r.dest>=3).map(r=>[tAt(r,r.dest),r.dest]).sort((a,b)=>b[0]-a[0])[0]; if(l&&l[0]>tA+0.1){ const E=l[1]===4?MITT:B(3), w=thrT(cm,cut,E); if(l[1]===3)mv(5,0.4,2.6,F[5],E,1); const t1=Math.max(tA+0.6+w,l[0]+0.25); thr(t1-w,cm,cut,E); tA=t1 } }
      G.bat={from:0,dest:hitN,t0:0,v:vb,round:1}; G.tEnd=tB1+0.2; G.tDur=Math.max(tA+1.2,tB1+1.2,...R.map(r=>r.dest>r.from?tAt(r,r.dest)+1:0)) }
    else if(bsReal()&&o==="out"&&!q.sf&&!q.dp&&R.every(r=>r.dest===r.from)&&(()=>{ const h=strHash(z+"|air")>>>0; const stay=q.outs<3&&R.some(r=>r.from===1), m=h%100; G.stay=stay; /* a man forced off first who is still there afterwards means it was no ground ball */ G.air=stay?(m<25?"pop":m<47?"line":""):m<11?"pop":m<23?"line":""; G.gd=!stay&&m>=(q.out0===2&&R.some(r=>r.from===1)?49:55); if(q.x9==="fc"){ G.air=""; G.gd=1; return false } /* 26 December 2026: 43 of a hundred real outs are on the ground and 32 in the air to the outfield (1,984 of them, docs/REAL-MOVEMENT-DATA.md); it was 29 and 40 */ G.ah=((h>>>8)%1000)/1000; G.ad=((h>>>18)%1000)/1000; return G.air })()){ /* a pop-up on the infield, or a line drive at somebody: about three outs in ten of a real game's balls in play */
      const pop=G.air==="pop", a0=(-0.8+G.ah*1.6)*0.72, far=!pop&&G.ad>0.47; let f, ang=a0, P;
      const near=(L,p)=>L.slice().sort((a,b)=>bsM(F[a],p)-bsM(F[b],p))[0];
      if(pop){ G.kind="pu"; let r=Math.max(9,bsPc(G.ad,20,37,51)); ang*=1.25; if(typeof BSU==="function"){ if(!G.stay&&BSU("fp",q.nm,z)<0.27){ /* over in foul ground, by the seats: the catcher or the man at the corner */ G.foul=1; ang=(ang<0?-1:1)*(0.95+hh("fa")*0.2); r=15+hh("fr")*19 } else G.iff=pre[0]&&pre[1]&&q.outs<3?1:0 } /* a fair one that drops just in front of the plate is over before the catcher is out of his crouch: a few metres farther, and a corner man's */ const cn=!bsGeom.oldV&&!G.foul; if(cn)r=Math.max(r,18); const fi=near(G.foul?[1,2,5]:cn?[2,3,4,5]:[1,2,3,4,5],bsPo(ang,r)); G.fi=fi; f=bsHit(r,bsPc(hh("la"),56,66,74),1.8,93); /* too short a flight for him to get there: it went higher, as a pop-up by the plate does (Ian, 31 December 2026: "the fielder clearly wasn't in position") */ if(!bsGeom.oldV&&!G.foul)for(let k=0;k<12&&f.la<77&&bsM(F[fi],bsPo(ang,r))>reach(fi,f.T-1);k++)f=bsHit(r,Math.min(78,f.la+2),1.8,93); const m=reach(fi,f.T-1); P=bsPo(ang,r); if(bsM(F[fi],P)>m){ const P0=P, sd=ang<0?-1:1; P=bsTo(F[fi],P,m); if(G.foul&&Math.abs(bsAng(P))<0.86){ /* a foul pop is caught in foul ground: the nearest place out there he can get to, not on the way to it */ let bd=1e9; for(let r1=14;r1<=40;r1+=2)for(let a1=0.86;a1<=1.16;a1+=0.05){ const Z=bsPo(sd*a1,r1), dz=bsM(Z,P0); if(bsM(F[fi],Z)<=m&&dz<bd){ bd=dz; P=Z } } } ang=bsAng(P); f=bsHit(bsRad(P),f.la,1.8,93) } /* a shorter one comes down sooner: shorter again until his legs make it */ if(!bsGeom.oldV&&!G.foul)for(let k=0;k<14&&bsRunT(bsM(F[fi],P),Wf[fi].v*0.97,1)>f.T-0.75;k++){ P=bsTo(F[fi],P,bsM(F[fi],P)*0.93); ang=bsAng(P); f=bsHit(bsRad(P),Math.min(78,f.la+1),1.8,93) } }
      else if(far){ G.kind="ld"; const fi=of(ang); G.fi=fi; const cT=h=>bsGeom.oldV?f.T:bsDown(f,h)*f.dt; /* when it is at his glove, not when it would have come down */ let r=bsPc((G.ad-0.47)/0.53,74,88,99); f=bsHit(r,bsPc(hh("la"),12,16,22),1.2,110); P=bsPo(ang,r); const P0=P; if(bsM(F[fi],P)>reach(fi,cT(1.2)-Wf[fi].re-0.05)+0.05&&r<bsWall(ang)-6&&hh("dv")<0.5){ const la0=f.la; G.dv=1; for(let k=0;k<5;k++){ const m=lay(fi,cT(0.35)-Wf[fi].re); P=bsTo(F[fi],P0,Math.min(bsM(F[fi],P0),m)); ang=bsAng(P); f=bsHit(bsRad(P),la0,0.35,110) } } else for(let k=0;k<(bsGeom.oldV?6:22);k++){ const m=reach(fi,cT(1.2)-Wf[fi].re-0.05); if(bsM(F[fi],P)<=m+0.05)break; P=bsTo(F[fi],P,m*0.97); ang=bsAng(P); f=bsHit(bsRad(P),f.la,1.2,110) } }
      else { G.kind="ld"; const fi=near([2,3,4,5],bsPo(ang,38)); G.fi=fi; const ev=bsPc(hh("ev"),84,95,105), r=bsRad(F[fi])-0.6, sd=ang<bsAng(F[fi])?-1:1; const lt=hh("d")*hh("d")*2.6; G.dv=lt>1.6?1:0; ang=bsAng(F[fi])+sd*lt/r; f=bsLow(ev,r,G.dv?0.35+hh("h")*0.5:0.7+hh("h")*1.7); P=null; const n=f.X.findIndex(x=>x>=r), F2={ev:f.ev,la:f.la,dt:f.dt,top:f.top,X:f.X.slice(0,n+1),Y:f.Y.slice(0,n+1)}; G.ev=f.ev; G.la=f.la; P=bsPo(ang,F2.X[n]); G.top=f.top; leg(0,n*f.dt,PLATE,P,0.026,0,{X:F2.X,Y:F2.Y,n}) }
      if(!G.legs.length)P=air(f,ang,pop?1.8:G.dv?0.35:1.2); const fi=G.fi, th=G.legs[0][1], re=pop?0.6:Math.min(Wf[fi].re,th*0.4); if(G.dv)dvTo(fi,re,th,P); else mv(fi,re,Math.max(re+0.1,pop&&!bsGeom.oldV?Math.max(th-0.8,Math.min(th-0.06,re+bsRunT(bsM(F[fi],P),Wf[fi].v*0.97,1))):th-(pop?0.8:0.04)),F[fi],P,pop||far?1:0,pop?0.5:0);   /* he is under it as soon as his own legs get him there (he was given until 0.8 s before it came down, and ran at up to 11 m/s) */
     
      G.tEnd=th; R.forEach(r=>{ r.hold=1 }); G.tDur=Math.max(th+(G.dv?3:1.8),3.2); G.bat={from:0,dest:1,t0:0,v:vb,out:th+0.3} }
    else if(o==="out"&&(q.sf||(!q.dp&&q.x9!=="fc"&&(()=>{ const c=rr()>=0.5; return !bsReal()?c||G.stay:G.gd!=null?!G.gd:(strHash(z+"|adv")>>>0)%100<41 })()))){ // a fly ball caught: the man under it, the runners tag (a sac fly: the run comes in after the catch)
      let ang=(-0.75+rr()*1.5)*0.72; rr(); const fi=of(ang), u=hh("d"); let r=Math.min(bsWall(ang)-2,q.sf?bsPc(u,87.5,98.8,111.3):bsPc(u,71,92.5,112)), la=q.sf?bsPc(hh("la"),24,33,43):bsPc(hh("la"),26,36,51), f=bsAim(r,la,1.9); if(f.ev>111)f=bsAim(r,30,1.9);
      G.kind="fb"; G.fi=fi; for(let k=0;k<6;k++){ const m=reach(fi,bsDown(f,1.9)*f.dt-0.4-Wf[fi].re), P=bsPo(ang,r); if(bsM(F[fi],P)<=m+0.05)break; const Z=bsTo(F[fi],P,m*0.97); ang=bsAng(Z); r=bsRad(Z); f=bsAim(r,f.la,1.9) }
      /* a home run taken back (30 December 2026): once in ten games or so it was going over, and the man in the outfield goes up the wall for it */
      if(bsReal()&&!q.sf&&typeof BSU==="function"&&BSU("rob",q.nm,z)<0.02*Math.max(0.4,Math.min(2.2,1+(Wf[fi].v-8)*0.8))){ const sd=hh("rs")<0.5?-1:1; let a1=bsAng(F[fi])+sd*hh("ra")*0.16; a1=Math.max(-0.7,Math.min(0.7,a1)); const r1=bsWallH(a1)>3.2?999:bsWall(a1)-0.55, f1=r1>900?{ev:999}:bsAim(r1,bsPc(hh("la"),28,31,35),2.95); if(f1.ev<113&&bsM(F[fi],bsPo(a1,r1))<=reach(fi,bsDown(f1,2.95)*f1.dt-0.45-Wf[fi].re)){ ang=a1; r=r1; f=f1; G.rb={i:fi,t:0,p:bsPo(a1,r1),ft:Math.round((r1+3.5)/0.3048)} } }
      /* two catches of their own (30 December 2026, Ian: "amazing catches"): one hit hard over his head, run down and taken over his shoulder with his back to the plate, about every other game; and one run down at the wall, caught, and into it he goes */
      if(bsReal()&&!G.rb&&!R.some(r=>r.dest>r.from)&&typeof BSU==="function"&&BSU("osc",q.nm,z)<0.025){ const a0=bsAng(F[fi])+(hh("oa")-0.5)*0.07, rF=bsRad(F[fi]), la1=bsPc(hh("la"),20,23,26); for(let b=24;b>=9;b-=1){ const r1=rF+b; if(r1>bsWall(a0)-4.5)continue; const f1=bsAim(r1,la1,1.35), T=bsDown(f1,1.35)*f1.dt; if(f1.ev<113&&b<=reach(fi,T-0.05-Wf[fi].re)){ ang=a0; r=r1; f=f1; G.os={i:fi,t:0}; break } } }
      const Ld=air(f,ang,G.rb?2.95:G.os?1.35:1.9), th=G.legs[0][1]; if(G.rb)G.rb.t=th; if(G.os){ G.os.t=th; mv(fi,Wf[fi].re,th,F[fi],Ld,1); mv(fi,th,th+1.1,Ld,bsPo(ang,Math.min(bsWall(ang)-1.2,r+4)),0) } else mv(fi,Wf[fi].re,th-0.35,F[fi],Ld,1,0.62); G.tEnd=th;
      if(bsReal()&&!G.rb&&!G.os&&!q.sf){ const gap=bsWall(ang)-r; if(!R.length&&gap<4.2&&hh("wc")<0.3){ const e=bsPo(ang,Math.max(r,bsWall(ang)-1.25)); G.wc={i:fi,t:th+Math.max(0.24,Math.min(0.62,gap/7.5))}; mv(fi,th-0.34,G.wc.t,Ld,e,1) } }
      R.forEach(r=>{ if(r.dest>r.from){ r.tag=1; runFrom(r,th) } else r.hold=1 });
      const scorer=R.find(r=>r.tag&&r.dest===4);
      // round 113 (Ian: "on a fly out the man who catches it doesn't need to throw it away unless there are men on base"):
      // with nobody on he keeps it; with runners on, it comes in to second
      if(scorer){ const tH=tAt(scorer,4), w=thrT(fi,Ld,MITT), tA=Math.max(th+0.75+w,tH+0.25+hh("s")*0.4); thr(tA-w,fi,Ld,MITT); G.tEnd=tH; G.tDur=tH+2 } else if(R.length){ const t2=thr(th+0.9,fi,Ld,B(2)); mv(4,th-1.2,t2-0.1,F[4],B(2),1); G.tDur=Math.max(th+2,t2+0.8) } else G.tDur=th+(G.rb?3.4:G.wc?3.6:1.6);
      G.bat={from:0,dest:1,t0:0,v:vb,out:th+0.4} }
    else { /* a ground ball: he fields it where it comes to him, and the throw beats the runner it gets. The race is run backwards from the runner: when he will be there, by his own legs, and then a ball
         hit hard enough, a pick-up and a throw (by this man's arm) that get there first, by anything from a step to a yard or five */
      const fi0=q.dp?(rr()<0.5?4:3):[5,4,3,2][Math.floor(rr()*4)], fi=!q.dp&&bsReal()&&typeof BSU==="function"&&BSU("cmb",q.nm,z)<0.08?0:fi0; /* one in twelve is back at the pitcher */ G.kind="gb"; G.fi=fi; G.la=-bsPc(hh("la"),2,11,34);
      const outR=R.filter(r=>r.dest===-1).sort((a,b)=>b.from-a.from)[0];
      if(bsReal()&&q.outs>=3&&!q.dp){ let need=1; R.slice().sort((a,b)=>a.from-b.from).forEach(r=>{ if(r.from===need&&r.dest===r.from){ r.dest=r.from+1; need++ } }) }   // two out and the ball on the ground: everybody forced is running
      const h2=!q.dp&&o==="out"&&R.length===1&&R[0].from===1&&R[0].dest===2&&q.outs<3&&(strHash(z+"|hnr")>>>0)%100<30; if(h2)G.hnr=R[0].nm; /* he was off with the pitch, which is what keeps it from being two */
      R.forEach(r=>{ if(r.dest!==r.from)runFrom(r,h2?-0.55:0.1); else r.hold=1 });
      const lead=q.dp?(outR||{from:1}):null, b1=q.dp?lead.from+1:outR&&bd>0?outR.from+1:1, run1=b1===1?tB1:R.find(r=>r.from===b1-1)?bsBaseAt(Object.assign({},R.find(r=>r.from===b1-1)),b1):tB1, c1=coverOf(b1,fi), aF=bsAng(F[fi]), rF=bsRad(F[fi]), sd=hh("side")<0.5?-1:1, lat=hh("lat")*hh("lat")*5.5, gap=0.12+hh("gap")*0.75;
      let ev=bsPc(hh("ev"),68,86,101), ex=0.95-(Wf[fi].arm/0.447-80)*0.006, sh=1, best=null; const self=fi===2&&b1===1; if(self)G.self=1; const bob=!q.dp&&bd<=0&&fi>2&&!h2&&typeof BSU==="function"&&BSU("bob",q.nm,z)<0.045; if(bob){ ev=Math.max(ev,97); ex=1.75 }
      for(let k=0;k<26;k++){ const u0=ev*0.447*0.74, chg=Math.max(0,Math.min(9,(92-ev)*0.2)); let I=null, tI=0; for(let s=1;s>=0;s-=0.125){ const P=bsPo(aF+sd*lat*s/rF,rF-0.8-chg*Math.max(s,0.5)), r=bsRad(P), t=(u0-Math.sqrt(Math.max(1,u0*u0-9*r)))/4.5; if(0.28+bsRunT(bsM(F[fi],P),Wf[fi].v,0)<=t+0.05||s===0){ I=P; tI=t; break } }
        const tG=tI+ex; let t1,t2=0; if(self)t1=tI+0.25+bsRunT(bsM(I,B(1)),Wf[2].v*0.9,0); else t1=Math.max(tG+Math.max(0.2,bsThrT(bsM(I,B(b1)),Wf[fi].arm*sh)),0.25+bsRunT(bsM(F[c1],B(b1)),Wf[c1].v*0.95,1)+0.05);
        if(q.dp)t2=t1+Math.min(0.62,ex-0.1)+thrT(c1,B(b1),B(1)); const lim=q.dp?Math.min(tB1-0.1-t2,run1-0.1-t1):run1-t1; best={I,tI,tG,t1,t2,ev,lim}; if(lim>=(q.dp?0:Math.min(gap,0.12+k*0.0))&&(q.dp||lim<=gap+0.45))break;
        if(lim<(q.dp?0:0.12)){ if(ex>0.62)ex-=0.05; else if(ev<109)ev+=3; else ex=Math.max(0.45,ex-0.04) } else if(!self&&sh>0.8)sh-=0.04; else if(ex<1.5)ex+=0.09; else break }
      const {I,tI,tG}=best; let t1=best.t1; G.ev=best.ev; leg(0,tI,PLATE,I,0,1,null,slow(bsRad(I),tI)); mv(fi,Math.min(0.28,tI*0.4),tI,F[fi],I,0);
      if(q.dp){ if(c1!==fi)mv(c1,0.25,t1-0.05,F[c1],B(b1),1); const t2c=coverOf(1,c1===2?-1:fi); mv(t2c,0.2,2.8,F[t2c],B(1),1); leg(tG,t1,I,B(b1),9.81*(t1-tG)*(t1-tG)/8/BS_MX);
        let t2=best.t2; const w2=thrT(c1,B(b1),B(1)); if(t2>tB1-0.06){ const k=(tB1-0.06)/t2; G.legs.forEach(L=>{ L[0]*=k; L[1]*=k }); t1*=k; t2*=k } leg(Math.max(t1+0.2,t2-w2),t2,B(b1),B(1),9.81*w2*w2/8/BS_MX);
        if(outR)outR.tOut=t1; G.bat={from:0,dest:1,t0:0,v:vb,out:t2,thru:1}; G.tEnd=t2; G.tDur=Math.max(t2+2,tB1+1.5) }
      else { if(self){ leg(tI+0.25,t1,I,B(1),0); mv(2,tI+0.25,t1,I,B(1),0) } else { const w=Math.max(0.2,bsThrT(bsM(I,B(b1)),Wf[fi].arm*sh)); mv(c1,0.25,Math.max(1.5,t1-0.25),F[c1],B(b1),1); /* it comes out of his glove, he has it again and there is still time (30 December 2026: nobody ever had to pick one up twice) */ let I0=I; if(bob&&t1-w-tI>1.25){ G.bob=1; I0=[I[0]+(hh("bs")<0.5?-1:1)*1.25/BS_MX,I[1]+0.75/BS_MY]; leg(tI+0.06,tI+0.5,I,I0,0.75/BS_MX); mv(fi,tI+0.2,tI+0.95,I,I0,1) } leg(t1-w,t1,I0,B(b1),Math.max(0.004,9.81*w*w/8/BS_MX)) } G.tO=t1;
        if(outR)outR.tOut=G.tO; G.bat=bd>0?{from:0,dest:bd,t0:0,v:vb}:{from:0,dest:1,t0:0,v:vb,out:G.tO,thru:1}; G.tEnd=Math.max(G.tO,bd>0?tB1:0); G.tDur=Math.max(G.tEnd+2,tB1+1.5) } }   // he runs it out through the bag
    if(typeof m3Flat==="function"&&!m3Flat()){ bsJobs(q,G,R,F,Wf);
      /* a close run home is shown again: the picture stays long enough for it (it went to the next batter first, and in four games none of these was ever seen) */
      if(o!=="hr"&&!itp&&G.legs.length&&!G.dv){ const Lh=G.legs[G.legs.length-1], tH=Math.max(-1,...R.filter(r=>!r.hold&&r.dest===4).map(r=>tAt(r,4))); if(tH>0&&bsM(Lh[3],MITT)<1.5&&Math.abs(Lh[1]-tH)<0.9){ G.rw=Math.max(tH,Lh[1]); G.tDur=Math.max(G.tDur,G.rw+2.4) } }
      /* the last man home on a hit: seen crossing the plate, once the ball is in */
      if(o!=="hr"&&!q.sf&&G.legs.length){ const Ls=G.legs[G.legs.length-1][1], tS=Math.max(-1,...R.filter(r=>!r.hold&&r.dest===4).map(r=>tAt(r,4))); /* a throw that comes home after him: the plate is where to look as he comes down the line (since the outfield is as deep as a real one, 26 December, the ball was never in before he was, and this picture was never shown) */ const Lh=G.legs[G.legs.length-1]; if(tS>0&&bsM(Lh[3],MITT)<1.5){ G.tS=[Math.max(0.5,tS-1.7),Math.min(tS+1.6,Math.max(tS,Lh[1]))+0.8]; G.tDur=Math.max(G.tDur,G.tS[1]+0.4) } else if(tS-0.7>Ls-0.1){ G.tS=[Math.max(Ls-0.1,tS-1.8),tS+0.8]; G.tDur=Math.max(G.tDur,tS+1); G.tEnd=Math.max(G.tEnd,tS) } }
      /* 31 December 2026 (Ian: "there are some doubles where I don't even see the runner reach base. You should show them getting to second base even if standing"): the picture stayed with the ball or the plate while he came in. He is seen into the bag, and when a man scoring has the picture just then, seen standing on it straight after */
      if((o==="s2"||o==="s3")&&!itp&&!G.itp&&!bsGeom.oldBg&&G.bat&&G.bat.dest===hitN){ const tB=bsBatGo(G.bat).at(hitN), S=G.tS; let a=Math.max(tB-2.4,Math.min(tB-1.1,(G.tF||0)+0.3)), b=tB+1.5; if(S&&S[1]>a&&S[0]<b){ if(S[1]<tB-0.7)a=S[1]; else if(S[0]>tB+0.6)b=S[0]; else { a=S[1]; b=Math.max(tB+1.5,a+1.9) } } G.w2=[a,b]; G.tDur=Math.max(G.tDur,b+0.3) } }
    G.run=R; return G }
  /* 23 December 2026: everybody has a job. On a ball in play the man on it and the man on the bag moved and the other seven stood and watched. Now, in
     the 3D view, each goes where he goes in a real game: the next outfielder behind the ball, the middle men to the bag and the relay, the corners
     to their bags, the pitcher over to first or behind the base the throw is going to, the catcher up the line with nobody on. Nobody who has a part in the
     out is moved, and the ball and the runners are as they were */
  const bsRn=(G,q)=>G.itp?G.run.concat([Object.assign({nm:q.nm},G.bat)]):G.run;   /* the men on the bases, and the hitter himself when he goes all the way */
  function bsJobs(q,G,R,F,Wf){ const fmove=(i,t0,v,a,b)=>{ v=Math.min(v,Wf[i].v*0.9); (G.fl[i]=G.fl[i]||[]).push([t0,t0+bsRunT(bsM(a,b),v,1),a.slice(),b.slice(),v,1]) }; const L=G.legs[0], o=q.o; if(!L||o==="k"||o==="bb"||o==="hbp"||G.fi==null&&!(G.fl[6]||G.fl[7]||G.fl[8]))return; const V=k=>BASES[k], on=R.length>0, has=i=>!!G.fl[i], fi=G.fi!=null?G.fi:[6,7,8].find(has), Q=G.fl[fi]?G.fl[fi][G.fl[fi].length-1][3]:L[3];
    const far=(a,b,t)=>{ const p=bsXY(a), q=bsXY(b); return bsPt(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t) }, past=(P,m)=>{ const d=bsRad(P), a=bsAng(P); return bsPo(a,Math.max(d,Math.min(bsWall(a)-3,d+m))) }, beyond=(a,b,m)=>far(a,b,1+m/Math.max(1,bsM(a,b)));
    const go=(i,to,t0,v)=>{ if(has(i)||!to)return; const d=bsM(F[i],to); if(d<0.6)return; fmove(i,t0,v,F[i],to) }, step=(i,to,m,t0,v)=>go(i,bsTo(F[i],to,Math.min(m,Math.max(0,bsM(F[i],to)-3))),t0,v);
    const out=fi>=6, hit=/^s[123]$/.test(o), deep=o==="s2"||o==="s3"||o==="hr", next=fi===7?(Q[0]<0.5?6:8):7;
    if(o==="hr"&&!G.itp){ [6,7,8].forEach(i=>step(i,Q,i===next?16:7,0.4,4.5)); [2,3,4,5].forEach(i=>step(i,Q,2.5,0.9,1.6)); return }
    if(out){ let bk=past(Q,8); if(bsM(bk,Q)<5){ const l=Math.max(1,bsM(Q,F[next])); bk=bsL(Q,F[next],5.5/l) } go(next,bk,0.25,6.2); [6,7,8].forEach(i=>step(i,V(i===6?3:i===8?1:2),13,0.6,4.2));   /* the third man comes in behind a bag */
      if(hit){ const mid=has(3)?4:3; go(mid,deep?bsL(V(2),Q,0.12):bsL(V(2),Q,0.32),0.3,5.4); go(5,V(3),0.4,4.4); go(2,V(1),0.4,4.4);
        go(0,deep||on?beyond(Q,on&&!deep?PLATE:V(3),7):bsL(F[0],V(2),0.45),0.5,5) }
      else { [3,4].forEach(i=>{ if(i===(Q[0]<0.5?4:3))step(i,Q,15,0.25,5.2); else go(i,V(2),0.4,4.4) }); go(5,V(3),0.5,4); go(2,V(1),0.5,4); if(on)go(0,beyond(Q,q.sf?PLATE:V(3),6),0.7,4.4); else step(0,Q,4,0.9,2) } }
    else if(L[4]>0.02){ [0,2,3,4,5].forEach(i=>{ if(bsM(F[i],Q)<26)step(i,Q,Math.max(2,bsM(F[i],Q)-3.6),0.35,L[1]>2?4.6:5.4) }); [6,7,8].forEach(i=>step(i,Q,Math.abs(F[i][0]-Q[0])<0.22?17:8,0.3,5.4)) }
    else { [3,4].forEach(i=>go(i,V(2),0.3,5.4)); go(5,V(3),0.3,4.6); go(2,V(1),0.1,5.8); go(0,Q[0]>0.5?bsL(F[0],V(1),0.72):bsTo(F[0],Q,5),0.3,5.2);
      if(!on)go(1,bsL(PLATE,[V(1)[0]+4/BS_MX,V(1)[1]+4/BS_MY],0.78),0.4,5.4);   /* up the line behind the runner, in case the throw gets away */
      const back=Q[0]<0.42?6:Q[0]>0.58?8:7; step(back,Q,26,0.15,6); if(back!==8)go(8,beyond(Q,V(1),11),0.4,5.8); [6,7].forEach(i=>step(i,V(2),9,0.5,4)) } }
  /* where a ball went, for the words: the angle is from straight away centre, minus to left */
  const bsFld=a=>a<-0.42?"left":a<-0.17?"left-center":a<=0.17?"center":a<=0.42?"right-center":"right", bsHole=a=>Math.abs(a)<0.19?"up the middle":Math.abs(a)<0.66?a<0?"through the left side":"through the right side":a<0?"past third, down the line":"past first, down the line";
  const BS_ORDN={0:"1",1:"2",2:"3",3:"4",4:"6",5:"5"}, bsPick=(P,h)=>P?(h?`${P.mph>=80&&P.mph<90?"an":"a"} ${P.mph} mph ${P.t}`:`${/^[aeiou]/.test(P.t)?"an":"a"} ${P.t}`):"the pitch";
  /* the kind of swing on a pitch, one answer for the words, the bat and the umpire: he checked it, he could not hold it, he tipped it into the mitt */
  const bsSw=(z,j,code)=>{ const u=BSU("sw",z,j); return code==="B"&&u<0.055?"chk":(code==="W"||code==="KS")?(u<0.07?"went":u<0.13?"tip":""):"" };
  function bsEndText(q,G,C,d){ const T=bsEndText0(q,G); if(typeof BSU!=="function")return T; const t=bsTold(q,G,C,d); return t?sayAs(t.charAt(0).toUpperCase()+t.slice(1),T):T }
  /* jammed, or off the end: the bat comes apart in his hands, about once in two games. A weakly hit ball only */
  const bsSaw=(q,G,z)=>{ if(!G||!G.legs||!G.legs.length||/^(hr|k|bb|hbp|s3)$/.test(q.o)||q.x9)return false; const w=G.kind==="gb"?G.ev!=null&&G.ev<80:G.kind==="pu"||q.o==="s1"&&G.la>=15; return w&&BSU("saw",q.nm,z)<0.11 };
  function bsTold(q,G,C,d){ const t=bsTold0(q,G,C,d); return t&&bsSaw(q,G,C&&C.z||0)?t+", on a broken bat":t }
  function bsTold0(q,G,C,d){ const o=q.o, n=sur(q.nm), z=C&&C.z||0, u=k=>BSU(k,q.nm,z), rn=q.runs?q.runs===1?", a run scores":`, ${q.runs} score`:"", L=G.legs&&G.legs[0], say=(A,m)=>bsSayW(bsOf(A,u("t")),Object.assign({n},m)), ps=C&&C.ps, j=ps?ps.length-1:0;
    const P=d&&q.p&&q.p!=="bullpen"&&!q.ibb?pitQ(q,d,j):null, pt=bsPick(P,u("mph")<0.4), R=G.run||[], G3=typeof G.fi==="number"?G.fi:null, at=G3===0?"the pitcher":G3!=null?BS_TO[G3]:"";
    if(q.x9==="ci")return say(BS_CIW)+rn; if(q.x9==="d3")return say(BS_D3W)+rn; if(q.x9==="sh")return say(BS_SHW); if(q.x9==="sq"){ const r=R.find(r=>r.dest===4); return say(BS_SQW,{r:r?sur(r.nm):"the man on third"}) }
    if(o==="k"){ const c=ps&&ps[j]; if(c==="KC")return say(BS_KLW,{p:pt}); if(G.d3)return say(BS_KDW,{}); const w=bsSw(z,j,"KS"); if(w==="tip")return say(BS_KTW,{p:pt}); if(w==="went")return say(BS_KHW,{}); const l=bsLoc(z,j,"KS",bsBreak(z,j)); return say(Math.abs(l[0])>0.3||l[1]<0.4||l[1]>1.2?BS_KCW:BS_KSW,{p:pt}) }
    if(o==="bb"){ if(q.ibb)return `${n} is walked intentionally${rn}`; const b=ps?bsCount(ps,j):[0,0]; return say(b[1]===0&&b[0]===3&&ps.length===4?BS_BB4:b[1]===2?BS_BB3:BS_BBW)+rn }
    if(o==="hbp")return say(BS_HBPW,{p:bsPick(P,0)})+rn;
    if(o==="hr"&&G.itp){ const t=say(BS_ITP,{f:bsFld(bsAng(L[3]))}); return `HOME RUN! ${t}${q.runs>1?", "+q.runs+" score":""}` }
    if(o==="hr"){ const a=bsAng(L[3]), f=bsFld(a), far=G.ft>=425, t=say(far?BS_HRW.far:G.h1!=null&&G.ft<378?BS_HRW.wall:G.la<26?BS_HRW.line:BS_HRW.any,{f,d:Math.round(G.ft)}); return q.runs===4?`GRAND SLAM! ${t}`:`HOME RUN! ${t}${q.runs>1?", "+q.runs+" score":""}` }
    if(o==="e1")return say(BS_ERW,{b:BS_TO[q.ef||4]})+rn;
    if(o==="s1"){ const a=bsAng(L[3]), f=bsFld(a); if(G.hnr)return say(BS_HNR,{w:G.kind==="gb"?bsHole(a):"to "+f,r:sur(G.hnr)}); return (G.kind==="gb"?say(BS_1GW,{w:bsHole(a)}):say(G.la>=15||bsRad(L[3])<60?BS_1BW:BS_1LW,{f}))+rn }
    if(o==="s2"||o==="s3"){ const a=bsAng(L[3]), T=o==="s2"?BS_2W:BS_3W, line=Math.abs(a)>0.6, W=G.legs.some(l=>bsRad(l[3])>bsWall(bsAng(l[3]))-1), k=G.hop?"hop":line?"line":W?"wall":"gap"; return say(T[k],{f:bsFld(a),s:a<0?"left":"right"})+rn }
    if(q.tp)return say(BS_TPW);
    if(q.dp){ const lead=R.find(r=>r.dest===-1), b1=lead?lead.from+1:2, c=b1===2?(G.fi===4?"6-4-3":G.fi===3?"4-6-3":""):""; return c?say(BS_DPW,{c})+rn:null }
    if(q.sf){ const s=R.find(r=>r.dest===4&&r.tag); return s?say(BS_SFW,{f:bsFld(bsAng(L[3])),r:sur(s.nm)}):null }
    if(G.air==="pop")return G.foul?say(BS_POF,{b:G3===1?"the catcher":at}):G.iff?say(BS_IFF):say(BS_POW,{b:at})+rn;
    if(G.air==="line")return G3>=6?(G.dv?say(BS_FOV,{f:at}):say(BS_LOO,{b:at}))+rn:say(G.dv?BS_LOV:BS_LOW,{b:at})+rn;
    if(G.rb)return say(BS_RBW,{f:bsFld(bsAng(L[3])),b:"the "+at+" fielder"})+rn;
    if(G.wc||G.os)return say(G.wc?BS_WCR:BS_OSC,{f:bsFld(bsAng(L[3])),b:"the "+at+" fielder"})+rn;
    if(G.kind==="fb"){ const r=bsRad(L[3]), a=bsAng(L[3]); return say(r>bsWall(a)-9?BS_FOD:r<72?BS_FOS:BS_FOW,{f:bsFld(a)})+rn }
    if(G.kind==="gb"&&G3!=null){ const fc=R.find(r=>r.dest===-1&&r.tOut!=null); if(fc&&G.bat&&G.bat.out==null)return say(BS_FCW,{r:sur(fc.nm),b:at,q:["first","second","third","home"][fc.from]})+rn; if(G3===0)return say(BS_GO1)+rn; if(G3===2&&G.legs.length>1&&G.self)return say(BS_GO3)+rn; if(G.hnr)return say(BS_HNO,{b:at,r:sur(G.hnr)}); if(G.bob)return say(BS_GOB,{b:at}); return say(G.ev>=99?BS_GOH:G.ev<78?BS_GOS:BS_GOW,{b:at})+rn }
    return null }
  function bsBk(q){ return sayAs(`Balk by ${sur(q.p)}`+(q.runs?`: ${sur(q.nm)} scores`:", the men on move up"),`Wild pitch: ${sur(q.p)}${q.runs?", "+sur(q.nm)+" scores":""}`) }
  /* 30 December 2026: one man in three picked off first has gone too far to get back, and is run down between the bases: chased, thrown over, turned, tagged. The out is the engine's */
  const bsRdn=q=>q&&q.t==="po"&&typeof BSU==="function"&&BSU("rdn",q.nm,q.h,q.a,q.outs)<0.36, RDT=1.18, RDK=[[0.3,0.2],[0.8,0.24],[RDT+0.15,0.42],[RDT+1.25,0.68],[RDT+1.5,0.69],[RDT+2.25,0.42],[RDT+2.45,0.41],[RDT+3.05,0.52]];
  const rdAt=r0=>{ let i=0; while(i<RDK.length-1&&r0>RDK[i+1][0])i++; if(i>=RDK.length-1)return RDK[i][1]; const a=RDK[i], b=RDK[i+1]; return hlLerp(a[1],b[1],Math.max(0,Math.min(1,(r0-a[0])/(b[0]-a[0])))) };
  /* the bat flip: the big ones, and the men with a taste for it */
  const bsFlip=q=>typeof BSU==="function"&&BSU("flp",q.nm)*0.6+BSU("flp",q.nm,q.h,q.a,q.p)*0.4<(q.runs>=3?0.62:Math.abs(q.h-q.a)<=1?0.5:0.3);
  const bsPot=q=>q.t==="cs"&&typeof BSU==="function"&&BSU("pot",q.nm,q.h,q.a,q.outs)<0.2;
  function bsStl(q){ const po=q.t==="po", ok=q.t==="sb", T=po?`Picked off: ${sur(q.nm)}`:(ok?`Stolen base: ${sur(q.nm)}`:`Caught stealing: ${sur(q.nm)}`)+(q.to===3?", third":""); return typeof BSU!=="function"?T:sayAs(bsSayW(bsOf(po?(bsRdn(q)?BS_RDNW:BS_POOW):ok?BS_SBW:bsPot(q)?BS_POT:BS_CSW,BSU("st",q.nm,q.h,q.a,q.outs,q.t)),{n:sur(q.nm),b:q.to===3?"third":"second"}),T) }
  function bsEndText0(q,G){ const o=q.o, hitN=o==="s1"?1:o==="s2"?2:o==="s3"?3:o==="hr"?4:0, H_=["","single","double","triple"], rn=q.runs?`, ${q.runs} in`:"", fly=G.kind?G.kind==="fb":G.legs.length&&G.legs[0][4]>0.08;
    return o==="k"?`Strikeout: ${sur(q.nm)}`:o==="bb"?`Walk: ${sur(q.nm)}${rn}`:o==="hbp"?`Hit by pitch: ${sur(q.nm)}${rn}`
      :o==="hr"?(q.runs===4?`GRAND SLAM! ${sur(q.nm)}`:`${G.itp?"INSIDE-THE-PARK HOME RUN!":"HOME RUN!"} ${sur(q.nm)}${q.runs>1?", "+q.runs+" in":""}`)
      :o==="e1"?`Error at ${BS_TO[q.ef||4]}: ${sur(q.nm)} is safe${rn}`:hitN?`${sur(q.nm)}: ${H_[hitN]}${rn}`:q.tp?"TRIPLE PLAY!":q.dp?`Double play${rn}`:q.sf?`Sac fly: ${sur(q.nm)}, a run scores`:`${sur(q.nm)} ${G.air==="pop"?"pops out":G.air==="line"?"lines out":fly?"flies out":"grounds out"}${bsReal()&&G.fi!=null?" to "+BS_TO[G.fi]:""}${rn}` }
  // the ball at t seconds into the play: {p, lift} (lift a share of the field's height), or the last leg's end
  /* a ball on the ground, in metres off it: one bounce after another from when it first came down, each half the speed of the last, till it rolls
     (Ian, 27 December 2026: "the balls seems to bounce higher over time after a hit". Each part of its way started again at full height, so off the wall it hopped as high as when it landed) */
  function bsHop(G,l,t){ const i=G.legs.indexOf(l); let j=i; while(j>0&&G.legs[j-1][5])j--; const a=G.legs[j], q=j>0?G.legs[j-1][6]:null; let v, u=t-a[0];
    if(q&&q.n>0)v=Math.min(5.5,0.42*(q.Y[q.n-1]-q.Y[q.n])/((G.legs[j-1][1]-G.legs[j-1][0])/q.n)); else if(j===0){ v=G.ev!=null&&G.la!=null?Math.max(0.8,Math.min(4.5,0.55*G.ev*0.447*Math.sin(Math.abs(G.la)*Math.PI/180))):2.2; if(u<0.12)return 0.8*(1-u/0.12)*(1-u/0.12); u-=0.12 } else v=2;
    for(let k=0;k<9&&v>0.45;k++){ const T=2*v/9.81; if(u<T)return v*u-4.905*u*u; u-=T; v*=0.52 } return 0 }
  function bsBallAt(G,t){ if(!G.legs.length)return null; let L=G.legs[0]; if(t<L[0])return {p:L[2],lift:0};
    for(const l of G.legs){ if(t<=l[1]){ const s=Math.max(0,(t-l[0])/Math.max(1e-6,l[1]-l[0]));   /* in a man's hand until he throws it */
        if(l[6]){ const f=l[6], n=s*f.n, i=Math.min(f.n-1,Math.floor(n)), u=n-i; return {p:bsL(l[2],l[3],hlLerp(f.X[i],f.X[i+1],u)/f.X[f.n]),lift:hlLerp(f.Y[i],f.Y[i+1],u)/BS_MX} }
        return {p:bsL(l[2],l[3],l[5]?s*(1+l[7])-l[7]*s*s:s),lift:l[4]?4*s*(1-s)*l[4]:l[5]&&!bsBallAt.old?bsHop(G,l,t)/BS_MX:l[5]?Math.abs(Math.sin(s*Math.PI*3))*0.008*(1-s):0} } L=l }
    return {p:L[3],lift:G.h1?G.h1/BS_MX:0} }
  // a man's base position (0 home .. 4 home again) running from base `from` toward `dest` at v m/s from t0, off a lead
  const bsRunK=(from,dest,t0,v,t,lead)=>{ const st=from+(lead||0), d=Math.min(4,dest)-st; if(d<=0)return Math.min(4,dest); return st+Math.min(d,Math.max(0,t-t0)*v/BASE_M) };
  /* a man on a ball in play, from the base he was on (a lead of a fifth of the way, unless he tags up), at his own speed: how far round he is at t, and when he gets to base n */
  const bsGoK=(r,dest,t)=>{ const st=r.from+(r.tag?0:0.2), d=Math.min(4,dest)-st; return st+Math.min(d,bsGone(t-(r.t0||0),r.v||V_RUN)/BASE_M) }, bsBaseAt=(r,n)=>(r.t0||0)+bsDur((n-r.from-(r.tag?0:0.2))*BASE_M,r.v||V_RUN);
  const W_ITEM={sb:BS_DW+BS_WIND+5,cs:BS_DW+BS_WIND+5,wp:BS_DW+BS_WIND+6,pb:BS_DW+BS_WIND+6,po:BS_DW+4.2,bk:BS_DW+6};
  /* a visit to the mound (27 December 2026; Ian, 28: teams should slow a game down as they do in real life): the pitching coach comes out once in a half-inning, when his man is in trouble and stays in: two on, or a run in and one on.
     The picture's own, by the at-bat's hash: nothing in the innings changes */
  function bsVisit(L,d,i){ const q=L[i], at=k=>{ const u=L[k], pv=L[k-1], on=pv&&pv.s===u.s?pv.post||[]:[], n=on.filter(Boolean).length; let b=k-1; while(b>=0&&L[b].s===u.s)b--; const f=L[b+1], r0=b>=0&&L[b].h!=null?(u.s===0?L[b].h:L[b].a):null, c=pv&&pv.h!=null?(u.s===0?pv.h:pv.a):null, r=c==null?0:c-(r0==null?(live.pb&&live.pb.d===d?(u.s===0?live.pb.h0:live.pb.a0)||0:c):r0);
      return u.t==="pa"&&!u.ibb&&pv&&pv.t==="pa"&&pv.s===u.s&&(pv.outs||0)<3&&(n>=2||n&&r>0)&&(strHash("visit|"+d.seg+"|"+k+"|"+(u.nm||""))>>>0)%100<BS_VISP };
    if(!at(i))return false; for(let k=i-1;k>=0&&L[k].s===q.s;k--)if(at(k))return false; return true }
  const BS_VISP=34;
  /* the man coming out: his line so far, if it was a fine one, else 0. Off the whole log, not off what the page has shown: the time the picture gives him depends on it */
  function bsGem(d,i,s,was){ if(was==="bullpen"||!live||!live.drives)return 0; const A=[]; for(const D of live.drives){ if(D===d)break; (D.pl||[]).forEach(q=>A.push(q)) } d.pl.slice(0,i).forEach(q=>A.push(q)); const R=bsRows(live,A)[(s===0?live.g.away:live.g.home)+"|P|"+was]; return R&&(R.outs>=17&&R.r<=3||R.outs>=15&&R.r<=1)?R:0 }
  function pbItems(d,from,to){ const key=(from||0)+"|"+(to==null?d.pl.length:to)+"|"+d.pl.length+"|rt"; if(d._pb&&d._pb.key===key)return d._pb;
    const L=d.pl.slice(0,to==null?d.pl.length:to), out=[]; let tot=0, side=from>0&&L[from-1]?L[from-1].s:null;
    for(let i=from||0;i<L.length;i++){ const q=L[i], pv=i>0?L[i-1]:null, on=pv&&pv.s===q.s?(pv.post||[null,null,null]):[null,null,null];
      if(q.s!==side){ out.push({k:"change",s:q.s,at:tot,w:BS_CHANGE,i:i,str:d.seg===6&&q.s===0}); tot+=BS_CHANGE; side=q.s }
      // a new pitcher in the middle of an inning gets his walk in; between innings he has already warmed up
      else if(q.t==="pa"&&q.p&&q.p!=="bullpen"){ let b=i-1; while(b>=0&&L[b].s===q.s&&L[b].t!=="pa")b--; const lp=b>=0&&L[b].s===q.s?L[b].p:null; if(lp&&lp!==q.p){ out.push({k:"pen",s:q.s,at:tot,w:BS_PEN,i:i,was:lp,gm:bsGem(d,i,q.s,lp)}); tot+=BS_PEN } else if(q.vs||lp&&!(bpOn()&&typeof live!=="undefined"&&live&&live.eng&&live.userIsHome===(q.s===1))&&bsVisit(L,d,i)){ out.push({k:"visit",s:q.s,at:tot,w:BS_VISIT,i:i}); tot+=BS_VISIT } }
      const z=strHash("bs|"+d.seg+"|"+i+"|"+(q.nm||"")), ps=q.t==="pa"?bsPitches(q,z):null;
      const sf=bsField(live,d,q,q.pre||on,q.out0!=null?q.out0:pv&&pv.s===q.s?pv.outs||0:0,pv); F=sf;
      if(ps){ const G=bsGeom(q,z,on), nPre=ps.length-1, fl=bsFlight(bsBreak(z,nPre),q.p&&q.p!=="bullpen"&&!q.ibb?pitQ(q,d,nPre):null), fs=q.pk||q.ab&&q.ab.u?Math.min(nPre,q.ab?q.ab.i:nPre):0, w=(nPre-fs)*PS_S+BS_DW+BS_WIND+fl+G.tDur;   /* fs: an at-bat you called pitch by pitch is seen from its last one: the others were on the card */
        /* the pitcher throws over: a man on first who can run, and nobody in front of him. The picture's own (nobody is out: that is a pickoff, and in the log) */
        let ov=null; if(!q.ibb&&!fs&&nPre>0&&(q.pre||on)[0]&&!(q.pre||on)[1]){ const hz=strHash(z+"|over")>>>0, k=bsSpeed((q.pre||on)[0])[2], j=1+(hz>>>8)%nPre; if(hz%100<(k==="burn"?46:k==="fast"?34:15)&&(strHash(z+"|"+j+"|cut")>>>0)%8>=4)ov=j }
        out.push({k:q.t,q:q,sf,at:tot,w:w,ps:ps,i:i,z:z,G:G,ov,nPre:nPre,fs,tc:(nPre-fs)*PS_S+BS_DW+BS_WIND+fl}); tot+=w }
      else { const w=(W_ITEM[q.t]||8)+(bsRdn(q)?3.4:0); out.push({k:q.t,q:q,sf,at:tot,w:w,i:i,z:z}); tot+=w } }
    /* a man sent in to run (58_bench.js) is first on base in this play: he is seen coming on before it */
    (d.ev||[]).forEach(e=>{ if(e.k!=="prun")return; const C=out.find(c=>c.q&&c.k!=="change"&&(c.q.s===0)===(e.side==="home")&&(c.q.pre||[]).indexOf(e.nm)>=0); if(C&&(C.i===0||!L[C.i-1]||L[C.i-1].s!==C.q.s||(L[C.i-1].post||[]).indexOf(e.nm)<0))C.sub={nm:e.nm,was:e.was,b:C.q.pre.indexOf(e.nm)+1} });
    /* an inning still under way has no events on it yet, and every one with a question in it is shown that way: the name on the base has changed since the play before (the Mac, 2 January 2027: nobody was ever seen coming on) */
    /* and when the first thing he does is steal: that play has no list of who was on before it, and it kept the other man's name (the Mac, 2 January 2027) */
    out.forEach(c=>{ const v=c.i>0?L[c.i-1]:null, q=c.q; if(!q||c.sub||c.k==="change"||q.pre||!v||v.s!==q.s||!v.post||!q.nm||v.post.indexOf(q.nm)>=0||q.t!=="sb"&&q.t!=="cs")return; const g=[0,1,2].filter(k=>v.post[k]&&(q.post||[]).indexOf(v.post[k])<0); if(g.length===1)c.sub={nm:q.nm,was:v.post[g[0]],b:g[0]+1} });
    out.forEach(c=>{ const v=c.i>0?L[c.i-1]:null; if(!c.q||c.sub||c.k==="change"||!v||v.s!==c.q.s||!c.q.pre||!v.post)return; const b=[0,1,2].find(k=>c.q.pre[k]&&v.post[k]&&c.q.pre[k]!==v.post[k]&&v.post.indexOf(c.q.pre[k])<0); if(b!=null)c.sub={nm:c.q.pre[b],was:v.post[b],b:b+1} });
    F=F0; return d._pb={key:key,P:out,tot:tot} }
  /* the wait is squeezed, not the play. On Normal the whole of it ran at twice life: a man went to first in two seconds and a
     liner left at 120 m/s (measured). An inning takes as long as it did; inside it the pitch, the hit, the run and the throw
     go at close to real speed (1.2), jogging and changing over at the old rate, and the standing about between pitches is
     what gives way. Slow is still real time all through, Fast and Very fast squeeze everything. */
  /* in 3D (hlReel) the pitch, the hit, the run and the throw are at life speed. On Normal the standing about between pitches still
     gives way, and a long jog (to the plate, in and out between innings) is cut short; faster than that, the last pitch to each
     man is shown with what comes of it, and the pitches before it as there is time */
  function bsWarp3(it,r){ const Z=[], add=(n,c,w,e)=>{ if(n>1e-6)Z.push([n,c,w||0,e||0]) };   // c: 0 the play, 1 a jog, 2 a wait; e: which end of a jog is kept (1 the start, 2 the end)
    it.P.forEach(C=>{ if(C.k==="visit"){ add(7,1,0.1,2); add(6.6,0); add(C.w-13.6,1,0.1,1); return } if(C.str){ add(C.w,0,2); return } if(C.gm){ add(C.w*0.54,0,2); add(C.w*0.46,1,0.1,2); return } if(C.k==="change"||C.k==="pen"){ add(C.w,1,0.1,2); return } if(!C.G){ const a=Math.min(C.w,BS_DW); add(a,1,0.1,2); add(C.w-a,0,3); return }
      const o=C.G.o, big=2+(/^s|hr/.test(o)?0.5:0)+(C.q.runs?1:0);
      C.ps.forEach((_,j)=>{ if(j<C.fs)return; const cu=j>0&&(strHash(C.z+"|"+j+"|cut")>>>0)%8<4, lob=j>0&&"BCWF".indexOf(C.ps[j-1])>=0; if(j===C.fs)add(BS_DW,1,0.1,2); else if(lob&&!cu&&j===C.ov){ add(1.4,1); add(BS_OV-2,2); add(3.1,0,0.7); add(BS_DW-BS_OV-2.5,2) } else if(lob&&!cu){ add(1.4,1); add(BS_DW-1.4,2) } else if(cu){ add(1.4,lob?1:2); add(2.3,1); add(BS_DW-3.7,2) } else if(j===C.ov){ add(BS_OV-0.6,2); add(3.1,0,0.7); add(BS_DW-BS_OV-2.5,2) } else add(BS_DW,2); if(j<C.nPre){ const ac=C.ps[j]==="F"?1.9:0.95; add(BS_WIND+ac,0,0.4+j*0.05); add(BS_SET+0.5-ac,1) } });
      const fl=C.tc-(C.nPre-C.fs)*PS_S-BS_DW-BS_WIND, act=C.G.horn?C.G.tDur-0.2:o==="k"&&!(C.G.d3&&!bsWarp3.oldSp)/* one in the dirt is a race to first */||o==="bb"||o==="hbp"?0.8:Math.min(C.G.tDur,Math.max(C.G.tEnd+1,C.G.tS?C.G.tS[1]:0,C.G.rw?C.G.rw+1.3:0,C.G.w2?C.G.w2[1]:0)); add(BS_WIND+fl+act,0,big);
      /* a home run (Ian, 27 December 2026: "it seemed to skip the celebration and showing the players rounding the bases"): off the bat and round first, a cut, then home from third and the men waiting for him at the plate */
      if(o==="hr"&&C.G.tA&&!bsWarp3.old){ const rest=C.G.tDur-act, a=Math.min(4,rest), b=Math.min(8.1,rest-a); add(a,0,big); add(rest-a-b,1,0.1,3); add(b,0,big) } else add(C.G.tDur-act,1,0.1,1) });
    const P=[[0,0]], J=[]; let u=0, T=0; const go=(a,b,k)=>{ if(a>T+1e-6){ J.push(u); P.push([u,a]); T=a } u+=(b-a)/k; T=b; P.push([u,b]) };
    if(r>=0.45){ let at=0, A=0, B=0; const S=Z.reduce((t,q)=>t+q[0],0), keep=q=>q[3]===3?0:q[1]===1&&q[3]&&q[0]>2.5?Math.max(1.8,q[0]*0.35):q[0]; Z.forEach(q=>{ if(q[1]===2)B+=q[0]; else A+=keep(q) });
      /* 31 December 2026 (Ian: "how realistic the physics is"): to keep an inning to its old length the whole play ran 24 to 41% faster than life, so a 95 mph pitch crossed the picture at 120 and a man ran at 36 feet a second. The pitch, the
         hit, the run and the throw are at life speed now; the jogs give a little, the waits all they can, and what is left over makes the inning that much longer (playback, below) */
      const lf=!bsWarp3.oldSp, A0=lf?Z.reduce((t,q)=>q[1]===0?t+keep(q):t,0):0, ra=Math.max(1,Math.min(lf?1.3:99,(A-A0)/Math.max(1e-6,r*S-B/8-A0))), rb=Math.max(0.6,Math.min(lf?8:99,B/Math.max(1e-6,r*S-A0-(A-A0)/ra))); Z.forEach(q=>{ const n=q[0], k=keep(q), v=lf&&q[1]===0?1:ra; if(q[1]===2)go(at,at+n,rb); else if(k<n-1e-6){ if(q[3]===1)go(at,at+k,v); else go(at+n-k,at+n,v) } else go(at,at+n,v); at+=n }); if(T<at-1e-6){ P.push([u,at]) } return {r,on:1,P,J,u,T:at,ra,rb} }
    let at=0; const B=[]; Z.forEach(q=>{ if(q[1]===0)B.push({a:at,b:at+q[0],w:q[2]}); at+=q[0] }); hlReel(B,0,at,at*r,{gap:1.6}).forEach(q=>go(q[0],q[1],1)); return {r,on:1,P,J,u,T:at,ra:1,rb:1} }
  function bsCutAt(it,f){ const w=bsWarp(it); if(!w.J)return 0; const x=Math.max(0,Math.min(1,f))*w.u; let n=0; while(n<w.J.length&&w.J[n]<=x)n++; return n }
  function bsWarp(it){ const r=typeof fullRT==="function"?fullRT():0.5, on=typeof hlReelOn==="function"&&hlReelOn()?1:0; if(it.wp&&it.wp.r===r&&(it.wp.on||0)===on)return it.wp; if(on)return it.wp=bsWarp3(it,r); const Z=[], add=(n,c)=>{ if(n>1e-6)Z.push([n,c]) };   // c: 0 the play, 1 a jog, 2 a wait
    it.P.forEach(C=>{ if(C.k==="visit"){ add(7,1); add(6.6,0); add(C.w-13.6,1); return } if(C.k==="change"||C.k==="pen"){ add(C.w,1); return } if(!C.G){ const a=Math.min(C.w,BS_DW); add(a,1); add(C.w-a,0); return }
      C.ps.forEach((_,j)=>{ if(j<C.fs)return; const cu=j>0&&(strHash(C.z+"|"+j+"|cut")>>>0)%8<4; const lob=j>0&&"BCWF".indexOf(C.ps[j-1])>=0; if(j===C.fs)add(BS_DW,1); else if(j===C.ov){ add(BS_OV-0.6,2); add(3.1,0); add(BS_DW-BS_OV-2.5,2) } else if(lob&&!cu){ add(1.4,1); add(BS_DW-1.4,2) } else if(cu){ add(1.4,lob?1:2); add(2.3,1); add(BS_DW-3.7,2) } else add(BS_DW,2); if(j<C.nPre){ const ac=C.ps[j]==="F"?1.9:0.95; add(BS_WIND+ac,0); add(BS_SET+0.5-ac,1) } });
      const fl=C.tc-(C.nPre-C.fs)*PS_S-BS_DW-BS_WIND, o=C.G.o, act=C.G.horn?C.G.tDur-0.2:o==="k"?0.4:o==="bb"||o==="hbp"?0.4:Math.min(C.G.tDur,C.G.tEnd+1); add(BS_WIND+fl+act,0); add(C.G.tDur-act,1) });
    const A=Z.reduce((t,q)=>t+(q[1]===0?q[0]:0),0), B=Z.reduce((t,q)=>t+(q[1]===2?q[0]:0),0); let ra=1/r, rb=1/r; if(r<0.99&&A>0&&B>0){ const W=r*(A+B); ra=Math.max(1.2*Math.max(1,0.5/r),A/Math.max(1e-6,W-B/(5*Math.max(1,0.5/r)))); if(ra>1/r)ra=1/r; rb=B/Math.max(1e-6,W-A/ra) }
    let u=0, T=0; const P=[[0,0]]; Z.forEach(([n,c])=>{ T+=n; u+=n/(c===0?ra:c===2?rb:1/r); P.push([u,T]) }); return it.wp={r,P,u,T,ra,rb} }
  function bsAtT(it,f){ const w=bsWarp(it), P=w.P, x=Math.max(0,Math.min(1,f))*w.u; let a=0, b=P.length-1; while(b-a>1){ const m=(a+b)>>1; if(P[m][0]<=x)a=m; else b=m } const n=P[b][0]-P[a][0]; return n>0?P[a][1]+(P[b][1]-P[a][1])*(x-P[a][0])/n:P[b][1] }
  function playback(L,d,from,to){ if(!d||!Array.isArray(d.pl))return 0; const it=pbItems(d,from||0,to); if(!it.P.length)return 0;
    const r=typeof fullRT==="function"?fullRT():0.5, ms=it.tot*1000*r; if(r>=0.45&&!bsWarp3.oldSp&&typeof hlReelOn==="function"&&hlReelOn())return Math.round(Math.max(ms,bsWarp(it).u*1000)); return Math.round(ms) }
  /* where the nine stand: the majors' own averages for 2026 (Baseball Savant): first 111.5 feet from the plate, second and short 147.5, third 119, left and right 296, centre 323. The shortstop
     had been at 107, in front of the line between the bases */
  const F0at=()=>[[0.5,0.72],[0.5,0.95]].concat([[111.5,35],[147.5,12.3],[147.5,-11.6],[118.9,-31.4],[296.6,-27.1],[323.1,-0.2],[295.5,27.1]].map(([f,a],i)=>{ let r=f*0.3048; const b=a*Math.PI/180; if(i>3&&!bsPark().P.plain){ const w=bsWall(b), w0=100.6+21.3*Math.cos(2*b); r=Math.min(w-15,r+(w-w0)*0.4) } return bsPo(b,r) })), F0=F0at(); let F=F0;
  BSP.on=()=>F0at().forEach((p,i)=>{ F0[i][0]=p[0]; F0[i][1]=p[1] });   /* the outfield plays the park: in a little where the fence is near, back where it is far */
  /* 24 December 2026: the nine stood on the same nine spots for every man who came up. They set up as a side does now: the first baseman holds a runner on and comes off the bag with the pitch,
     the middle men cheat in and over with a double play to be had, the infield comes in from the fifth on with a run on third that matters, the lines are guarded to save a one-run lead, and the outfield goes
     back for a man with power, in for one without, and round to the side he pulls. Metres from the plate, across and out. Where they stand is where the play starts from; who fields what is as it was */
  function bsField(L,d,q,on,outs,pv){ const at=F0.map(p=>bsXY(p)), mv=(i,x,o)=>{ at[i][0]+=x; at[i][1]+=o }, put=(i,x,o)=>{ at[i]=[x,o] }, seg=d.seg||0, s=q.s; let hold=null, kind="normal";
    const nm=q.t==="pa"?q.nm:null; if(nm){ const c=bsField.c||(bsField.c=new Map()), key=nm+"|"+(L&&L.g?(s===0?L.g.home:L.g.away):""); let v=c.get(key); if(!v){ const T=L&&L.g&&typeof SEA!=="undefined"&&SEA&&SEA.roster&&SEA.roster[s===0?L.g.home:L.g.away]||[], m=T.find(p=>p&&p.n===nm); let a=null; try{ a=m?attrOf(m):null }catch(e){}
        v={pw:a&&a.pow!=null?Math.max(-1,Math.min(1,(a.pow-59)/13)):0, sp:bsSpeed(nm,a)[2], b:typeof bsBats==="function"?bsBats(nm):"R"}; if(c.size>400)c.clear(); c.set(key,v) }
      const dr=v.b==="L"?1:v.b==="S"?0:-1; [6,7,8].forEach(i=>mv(i,dr*(i===7?2.8:1.8),v.pw*4.2)); if(dr){ const near=dr>0?3:4, off=dr>0?4:3; mv(near,dr*1.1,0.9*Math.max(0,v.pw)); mv(off,dr*1.6*(0.6+0.4*Math.max(0,v.pw)),0) } if(v.sp==="burn"&&!on[0]&&!on[1]&&!on[2]){ mv(5,0,-2.2); mv(2,0,-1) } }
    const lead=pv&&pv.h!=null?(s===0?(pv.a||0)-(pv.h||0):(pv.h||0)-(pv.a||0)):0;   /* by how many the side in the field leads */
    if(on[2]&&outs<2&&seg>=4&&lead<=1&&lead>=(seg>=7?-1:-2)&&(!on[0]||seg>=8)){ kind="in"; put(2,15.6,19.6); put(3,7.4,23.4); put(4,-7.4,23.4); put(5,-15.6,19.6) }
    else if(on[0]&&outs<2){ kind="dp"; at[3]=[at[3][0]*0.45+6.8*0.55,40.6]; at[4]=[at[4][0]*0.45-6.8*0.55,40.6]; if(!on[2])mv(5,0,-0.8) }
    else if(seg>=8&&lead===1&&!on[1]){ kind="lines"; mv(2,2.1,0.8); mv(5,-2.1,0.8); [6,7,8].forEach(i=>mv(i,i===7?0:(i===6?-1.5:1.5),3)) }
    if(on[0]&&!on[1]){ hold=[0.5+19.2/BS_MX,0.9-18.1/BS_MY]; put(2,kind==="in"?16.4:16.2,20.4) }
    const f=at.map((p,i)=>i<2?F0[i]:bsPt(p[0],p[1])); f.hold=hold; f.kind=kind; return f }
  const BASES=[[0.5,0.9],[0.62,0.72],[0.5,0.54],[0.38,0.72],[0.5,0.9]];
  /* k bases round the diamond. A man on his way past a bag (to: the one he is going to) swings out before it and comes round it on a curve, as they do */
  const along=(k,to)=>{ const f=Math.max(0,Math.min(4,k)), i=Math.min(3,Math.floor(f)), s=f-i, a=BASES[i], b=BASES[i+1], p=[hlLerp(a[0],b[0],s),hlLerp(a[1],b[1],s)]; if(!to||to<2)return p;
    const o=i+1<to&&s>0.3?3*Math.sin(Math.PI*(s-0.3)/0.7):i>0&&i<to&&s<0.4&&k<to?1.7*Math.sin(Math.PI*s/0.4):0; if(!o)return p; const x=(b[0]-a[0])*BS_MX, y=(b[1]-a[1])*BS_MY, l=Math.hypot(x,y); return [p[0]-y/l*o/BS_MX,p[1]+x/l*o/BS_MY] };
  const sur=n=>n?String(n).split(" ").slice(-1)[0]:"";
  const BOX=[0.473,0.9];   // the right-handed batter's box (the third-base side of the plate)
  const bx0=()=>M3.rec?[0.5-1.05/BS_MX,0.9]:BOX.slice();   // the 3D view stands him at the plate, on his own side of it (m3Man)
  /* out of the box, for the 3D view (24 December 2026, Ian: "swing doesn't always look like a swing"): he had stopped swinging and been at a sprinter's
     top speed the instant he met the ball. He finishes the swing (or watches ball four), then gets going: a big-league man is at first in 4.45 s, a quick one in 4.1, a slow one near 5 */
  const BS_FIN=0.38, bsBatGo=B=>{ const v=B.v, u=v*977.3%1, h=Math.max(B.t0||0,BS_FIN+0.24*u*u/* no two men get out of the box alike, and some are slow about it: the slow tenth was at first in 4.55 s, a real one in 4.73 */); return {h, at:n=>h+bsDur(n*BASE_M,v), k:t=>bsGone(t-h,v)/BASE_M} };
  function absDraw(x,W,H,q,t){ HLK.ab=t; const A=q.ab, h=Math.min(H*0.6,250), w=h*0.86, l=(W-w)/2, tp=H*0.14, k=Math.min(1,t/0.3)*Math.min(1,(4.2-t)/0.3), S=(h*0.72)/34, X=v=>l+w/2+(v-23)*S, Y=v=>tp+h*0.14+(v-1)*S, [bx,by]=absSpot(A.d,A.e,A.al), go=hlEase(Math.max(0,Math.min(1,(t-0.5)/1.1))), done=t>1.75;
    x.save(); x.globalAlpha=Math.max(0,k); x.fillStyle="rgba(10,12,18,.92)"; hlRound(x,l,tp,w,h,8); x.fill(); x.textAlign="center"; x.textBaseline="middle"; x.fillStyle="rgba(255,255,255,.75)"; x.font=`600 ${Math.round(h*0.062)}px 'Barlow Condensed',Impact,sans-serif`; x.fillText(A.k==="K"?"CHALLENGE: CALLED STRIKE THREE":"CHALLENGE: CALLED BALL FOUR",l+w/2,tp+h*0.07,w-10);
    x.strokeStyle="#fff"; x.lineWidth=2; x.fillStyle="rgba(255,255,255,.08)"; x.fillRect(X(14.5),Y(6),17*S,24*S); x.strokeRect(X(14.5),Y(6),17*S,24*S); x.lineWidth=1; x.strokeStyle="rgba(255,255,255,.25)"; x.beginPath(); [20.17,25.83].forEach(v=>{ x.moveTo(X(v),Y(6)); x.lineTo(X(v),Y(30)) }); [14,22].forEach(v=>{ x.moveTo(X(14.5),Y(v)); x.lineTo(X(31.5),Y(v)) }); x.stroke();
    const px=hlLerp(10,bx,go), py=hlLerp(-1,by,go)-Math.sin(Math.PI*go)*2, r=1.45*S*(0.45+0.55*go); if(t>0.5){ x.beginPath(); x.arc(X(px),Y(py),r,0,7); x.fillStyle="#fff"; x.fill(); x.lineWidth=1.5; x.strokeStyle=done?(A.d>0?"#F4A63A":"#3fd07a"):"#b3202a"; x.stroke() }
    if(done){ x.fillStyle=A.ok?"#3fd07a":"#e9ecef"; x.font=`700 ${Math.round(h*0.105)}px 'Barlow Condensed',Impact,sans-serif`; x.fillText(A.ok?(A.k==="K"?"OVERTURNED: BALL":"OVERTURNED: STRIKE"):"THE CALL STANDS",l+w/2,tp+h*0.93,w-12) } x.restore() }
  let pbKey=""; const BS_VMAX=1.4;
  /* round 137 (Ian: "always show both the batter's and the pitcher's stats, today's and the season's"). Four lines
     now: the role, the man, what he has done today (bsRows, the screen's own tally) and his season. The pitcher's
     day is the one that was missing: his card said "In relief" and nothing else for a man who had got five men out. */
  function bsCards(x,W,H,bat,pit,ink,dink,low){ if(M3.rec){ m3Hint({cards:1}); M3.hud.push(q=>bsCards(q,W,H,bat,pit,ink,dink,1)); return } const pw=Math.min(W*0.28,170), fs=Math.max(9,Math.round(pw/12)), ph=fs*4.45, py=low?H-ph-8:H*0.66;
    const card=(l,cap,o,col)=>{ if(!o||!o.nm)return; if(low)hlHold(l<20?"bat":"pit",l,py,pw,ph); x.save(); x.fillStyle="rgba(10,12,18,.84)"; hlRound(x,l,py,pw,ph,5); x.fill(); x.fillStyle=col; x.fillRect(l,py,3,ph);
      x.textAlign="left"; x.textBaseline="top"; x.fillStyle="rgba(255,255,255,.55)"; x.font=`600 ${Math.round(fs*0.8)}px 'Barlow Condensed',Impact,sans-serif`; x.fillText(cap,l+9,py+fs*0.35);
      x.fillStyle="#fff"; x.font=`700 ${Math.round(fs*1.15)}px 'Barlow Condensed',Impact,sans-serif`; x.fillText(o.nm,l+9,py+fs*1.15,pw-14);
      if(o.day){ x.fillStyle="rgba(255,255,255,.92)"; x.font=`600 ${Math.round(fs*0.85)}px 'Barlow',system-ui,sans-serif`; x.fillText(o.day,l+9,py+fs*2.35,pw-14) }
      x.fillStyle="rgba(255,226,92,.95)"; x.font=`500 ${Math.round(fs*0.85)}px 'IBM Plex Mono',monospace`; x.fillText(o.line,l+9,py+fs*(o.day?3.4:2.35),pw-14); x.restore() };
    if(pit&&pit.warm){ const h=fs*1.7, t=py-h-3, l=W-8-pw; x.save(); x.fillStyle="rgba(10,12,18,.84)"; hlRound(x,l,t,pw,h,4); x.fill(); x.fillStyle="#F4A63A"; x.fillRect(l,t,3,h); x.textAlign="left"; x.textBaseline="middle"; x.font=`600 ${Math.round(fs*0.85)}px 'Barlow Condensed',Impact,sans-serif`; x.fillText("WARMING UP",l+9,t+h/2); const w0=x.measureText("WARMING UP ").width; x.fillStyle="#fff"; x.fillText(pit.warm,l+11+w0,t+h/2,pw-w0-18); x.restore() }
    card(8,"AT BAT"+(bat&&bat.cap||""),bat,ink); card(W-8-pw,"PITCHING"+(pit&&pit.cap||""),pit,dink) }
  /* what a man in the dugout keeps count of (Instinct, round 176): how many pitches the hitter has seen today and let go by, up to at-bat i of the inning being drawn, and who
     is getting loose in the bullpen (the next man in, once his side is within five hitters of him) */
  function bsTake(d,upto,nm,s){ let n=0, t=0; const one=(D,m)=>(D.pl||[]).forEach((q,i)=>{ if(i>=m||!q||q.t!=="pa"||q.ibb||q.nm!==nm||q.s!==s)return; bsPitches(q,strHash("bs|"+D.seg+"|"+i+"|"+(q.nm||""))).forEach(c=>{ n++; if(c==="B"||c==="C"||c==="KC"||c==="B4"||c==="HBP")t++ }) }); const k=live.drives.indexOf(d); live.drives.slice(0,k<0?live.drives.length:k).forEach(D=>one(D,1e9)); if(k>=0)one(d,upto); return {n,t} }
  function bsWarm(d,i,s,now){ let n=0; for(let j=i;j<(d.pl||[]).length&&n<6;j++){ const q=d.pl[j]; if(!q||q.t!=="pa"||q.s!==s)continue; if(q.p&&q.p!=="bullpen"&&q.p!==now)return q.p; n++ } return null }
  // a man from the bullpen who isn't on the squad list still has a number on his back: his own every time, and nobody else's
  const sld=(t,at)=>t>at-0.5&&t<at+0.8;   // he goes into the bag feet first (the 3D view)
  const penNo=(tm,FR,nm)=>{ const used=new Set(FR.map((p,i)=>p?+shirtNo(tm,i):0)); let n=40+(strHash(tm+"|"+nm)>>>0)%50; for(let k=0;k<50&&used.has(n);k++)n=40+(n-39)%50; return n };
  function pbDraw(x,W,H){
    const PB=live.pb, d=PB.d, it=pbItems(d,PB.from||0,PB.to), el=PB.frozen!=null?PB.frozen:mNow()-PB.at, f=Math.max(0,Math.min(0.9999,el/Math.max(1,PB.ms))), T=bsAtT(it,f), e1=20/Math.max(1,PB.ms), dT1=hlReelOn()?Math.min(bsAtT(it,Math.min(1,f+e1))-T,T-bsAtT(it,Math.max(0,f-e1)))/20:(bsAtT(it,Math.min(1,f+e1))-bsAtT(it,Math.max(0,f-e1)))/40, nJ=bsCutAt(it,f); hlReelCut("s|"+d.seg+"|"+(PB.from||0),nJ,nJ>0);
    let ci=it.P.findIndex(q=>T<q.at+q.w); if(ci<0)ci=it.P.length-1; const C=it.P[ci], tin=T-C.at;
    // the pitch cycle: which pitch (pj: an earlier one, or null for the last), seconds into it (pt); t: seconds after the last pitch reaches the plate
    const fs9=C.fs||0, pj=C.ps&&tin<(C.nPre-fs9)*PS_S?Math.floor(tin/PS_S)+fs9:null, pt=C.ps?(pj!=null?tin-(pj-fs9)*PS_S:tin-(C.nPre-fs9)*PS_S):tin, t=C.ps?tin-C.tc:tin-(BS_DW+BS_WIND+0.43);
    const g=live.g, Pp=(a,b)=>[a*W,b*H], r=Math.max(5,W/85), kits=hlKits(g.home,g.away);
    const prevQ=C.i>0?d.pl[C.i-1]:null, q=C.q||(C.k==="change"||C.k==="pen"||C.k==="visit"?d.pl[C.i]:null), batS=C.s!=null?C.s:q.s, bat=batS===0?"home":"away", fld=bat==="home"?"away":"home";
    const btm=g[bat], ftm=g[fld], ink=kits[batS===0?0:1].fill, dink=kits[batS===0?1:0].fill;
    const sameHalf=prevQ&&prevQ.s===batS;
    let visit=null, hs=prevQ&&prevQ.h!=null?prevQ.h:PB.h0, as=prevQ&&prevQ.a!=null?prevQ.a:PB.a0;
    let outs=sameHalf?prevQ.outs:0, on=sameHalf?(prevQ.post||[null,null,null]):[null,null,null];
    if(C.k==="change"){ on=[null,null,null]; outs=0 }
    if(C.sub)on=on.map(n=>n===C.sub.was?C.sub.nm:n);
    const inn=(d.seg||0)+1, half=bat==="home"?"Bot":"Top"; let GLV=null, SUB=null;
    const FR=(SEA.roster&&SEA.roster[ftm])||[], hurt=(()=>{ try{ return hurtSet(ftm) }catch(e){ return new Set() } })();
    const fn=hlNamed(ftm,[9,0,1,2,4,3,5,6,7].map(i=>i!==9&&hurt.has(i)?BK(i):i));
    /* a glove put in late (58_bench.js) is the man out there from then on */
    { const LD=typeof live!=="undefined"&&live&&live.drives||[], k9=LD.indexOf(d), ord=[9,0,1,2,4,3,5,6,7]; (k9>=0?LD.slice(0,k9+1):LD.concat([d])).forEach(x=>(x.ev||[]).forEach(e=>{ if(e.k!=="glove"||(e.side==="home")===(bat==="home"))return; let i=ord.findIndex((r,j)=>{ const m=FR[j&&hurt.has(r)?BK(r):r]; return m&&m.n===e.was }); if(i<0){ /* the man behind him had the place today: nobody was changed at all */ const w9=FR.findIndex(p=>p&&p.n===e.was); if(w9>=POS.length)i=ord.indexOf(w9%POS.length) } const n=FR.findIndex(p=>p&&p.n===e.nm); if(i>0&&n>=0){ /* he was resting today and the picture had him at his own place: the man behind him has it (his name was on two fielders) */ const o=fn.findIndex((z,j)=>j&&j!==i&&z&&z[0]===shirtNo(ftm,n)), b=o>0?BK(ord[o]):-1; if(o>0&&FR[b]&&b!==n)fn[o]=[shirtNo(ftm,b),sur(FR[b].n)]; fn[i]=[shirtNo(ftm,n),sur(e.nm)]; if(x===d&&C.k==="change")GLV={i,nm:e.nm,was:e.was,p:POS[ord[i]%POS.length].p} } })) }
    const qp=q&&(q.p||!M3.rec?q:d.pl.slice(C.i).concat(d.pl.slice(0,C.i).reverse()).find(v=>v&&v.t==="pa"&&v.s===q.s&&v.p)||q); const pn=qp&&qp.p==="closer"?(FR[BS_CL]&&FR[BS_CL].n):qp&&qp.p;
    if(pn&&pn!=="bullpen"){ const pi=FR.findIndex(p=>p&&p.n===pn); fn[0]=pi>=0?[shirtNo(ftm,pi),sur(pn)]:[M3.rec?penNo(ftm,FR,pn):null,sur(pn)] }
    const BR=(SEA.roster&&SEA.roster[btm])||[], noOf=nm=>{ const i=BR.findIndex(p=>p&&p.n===nm); return i>=0?shirtNo(btm,i):null };
    const z=C.z||0;
    let ball=null, lift=0, top="", end="", endInk=null, swing=null, batOn=false, batSec=null, jy9=null;
    F=C.sf||F0; const fpos=F.map(p=>p.slice()), men=[]; if(F.hold&&C.k!=="pa")fpos[2]=F.hold.slice();   // men: {nm, p, isB}
    const onTxt=b=>{ const k=[0,1,2].filter(i=>b[i]).map(i=>["1st","2nd","3rd"][i]); return !k.length?"bases empty":k.length===3?"bases loaded":(k.length===1?"runner on ":"runners on ")+k.join(" and ") };
    // the pitch: held, the windup, the flight (a breaking ball bends and loops), into the mitt; leads off and back
    /* the catcher throws it back (the 3D view): after a ball he kept, it goes from his mitt to the mound in the first second of the next pitch */
    const back3=M3.rec&&C.ps&&(pj!=null?pj:C.nPre)>0&&"BCWF".indexOf(C.ps[(pj!=null?pj:C.nPre)-1])>=0&&pt<1.4&&(pj!=null||t<0)?pt:-1;
    const cyc=(ptt,br,fl)=>{ const r0=ptt-BS_DW-BS_WIND; if(back3>=0&&r0<0){ const s=(back3-0.38)/1; if(s<1)return {ball:s<=0?MITT.slice():[hlLerp(0.503,0.5,s),hlLerp(MITT[1]-0.004,MOUND[1],s)],lift:s<=0?0:Math.sin(Math.PI*s)*0.009+0.004,phase:"set"} } if(r0<0){ if(ovT!=null&&ptt===pt){ const o=ovT, g=BASES[1]; if(o>0&&o<0.62)return {ball:bsL(MOUND,g,o/0.62),lift:Math.sin(Math.PI*o/0.62)*0.012+0.008,phase:"set"}; if(o>=0.62&&o<1.35)return {ball:g.slice(),lift:0,phase:"set"}; if(o>=1.35&&o<2.25){ const u=(o-1.35)/0.9; return {ball:bsL(g,MOUND,u),lift:Math.sin(Math.PI*u)*0.03+0.008,phase:"set"} } } return {ball:MOUND.slice(),lift:0,phase:"set"} }
      if(r0<fl){ const s=r0/fl; return {ball:[0.5+br*(0.011-0.026*s*s),hlLerp(0.72,0.905,s)],lift:Math.sin(Math.PI*s)*(br?0.024:0.012),phase:"fly",s} }
      return {ball:[MITT[0],hlLerp(0.905,MITT[1],Math.min(1,(r0-fl)/0.07))],lift:0,phase:"in",after:r0-fl} };
    const ovT=C.ov!=null&&(pj!=null?pj:C.nPre)===C.ov&&pt<BS_DW?pt-BS_OV:null;
    const leadAt=(ptt,base)=>{ if(ovT!=null&&base===1&&ptt===pt){ const L=0.13; if(ptt<1)return 0; if(ovT<0.12)return L*Math.min(1,(ptt-1)/1.3); if(ovT<0.85)return L*Math.max(0,1-(ovT-0.12)/0.6); if(ovT<1.9)return 0; return L*Math.min(1,(ovT-1.9)/1.3) } const L0=base===3?0.09:0.13, L1=base===3?0.15:0.2;
      if(ptt<2)return 0; if(ptt<BS_DW)return L0*Math.min(1,(ptt-2)/1.8); const r0=ptt-BS_DW; if(r0<BS_WIND+0.5)return hlLerp(L0,L1,Math.min(1,r0/(BS_WIND+0.5))); return L1*Math.max(0,1-(r0-BS_WIND-0.5)/1.2) };
    if(C.k==="change"){
      const was=prevQ?prevQ.s:null; top=`${half} ${ordw(inn)}`;
      end=`${half==="Top"?"Top":"Bottom"} of the ${ordw(inn)}`;   /* the half that is starting, as the corner of the picture has it ("Middle of the 1st" stood beside "Bot 1st") */
      /* the sides change over, in the 3D view: the men taking the field jog out from their dugout, the men who were out there jog in to theirs */
      if(M3.rec&&typeof m3Dug==="function"){ const u=Math.max(0,Math.min(1,tin/C.w)), sd=batS===0?-1:1, at=(s,al)=>{ const D=m3Dug(s,al,3); return [0.5+D[0]/BS_MX,0.9+D[1]/BS_MY] }; pbDraw.st=null;
        fpos.forEach((p,i)=>{ const a=at(sd,12+i*1.1), k0=i>=6?0.42:i===1?0:0.1, k=k0+(1-k0)*Math.min(1,Math.max(0,(u-(i%3)*0.02)/0.9)); fpos[i]=[hlLerp(a[0],p[0],k),hlLerp(a[1],p[1],k)] });
        /* a late glove is seen going out: the picture goes with him while the others wait for it */
        if(GLV&&u>0.16&&typeof m3Stop==="function"){ const st=m3Stop("gl|"+d.seg+"|"+C.i,4200), a=at(sd,12+GLV.i*1.1), D=bsM(a,F[GLV.i]), k=Math.min(1,(1.2+Math.max(0,st)*4.6)/Math.max(1,D)); if(st>=0){ fpos[GLV.i]=[hlLerp(a[0],F[GLV.i][0],k),hlLerp(a[1],F[GLV.i][1],k)]; GLV.k=k; C.gk=k; SUB={f:GLV.i,t:st,a:`${sur(GLV.nm)} for ${sur(GLV.was)}`,w:{LF:"left field",CF:"center field",RF:"right field","1B":"first base","2B":"second base","3B":"third base",SS:"shortstop"}[GLV.p]||""} } else if(C.gk!=null){ const o=fpos[GLV.i], k9=Math.max(C.gk,bsM(a,o)/Math.max(1,D)); fpos[GLV.i]=[hlLerp(a[0],F[GLV.i][0],k9),hlLerp(a[1],F[GLV.i][1],k9)] } }
        if(prevQ&&was!==batS){ const pp=BR.findIndex(p=>p&&p.n===(prevQ.p==="closer"?(BR[BS_CL]&&BR[BS_CL].n):prevQ.p)), hb=(()=>{ try{ return hurtSet(btm) }catch(e){ return new Set() } })(), ob=hlNamed(btm,[pp,0,1,2,4,3,5,6,7].map(i=>i>=0&&hb.has(i)&&i!==pp?BK(i):i));
          F.forEach((p,i)=>{ if(i===0&&pp<0)return; const a=at(-sd,12+i*1.1), k=Math.min(1,u/(i>=6?0.85:0.5)); const J=i===0&&pbDraw.jw&&pbDraw.jw.seg===d.seg&&pbDraw.jw.i===ci-1?pbDraw.jw.p:p; if(k<1)men.push({nm:"#in"+i,o:ob&&ob[i],p:[hlLerp(J[0],a[0],k),hlLerp(J[1],a[1],k)]}) }) }
        m3Hint({swap:[u,sd]}) }
      /* the middle of the seventh: everybody up, and the organ (30 December 2026). The tune is Von Tilzer's of 1908 */
      if(inn===7&&batS===0){ if(tin>1.2)end="The seventh-inning stretch"; if(M3.rec&&tin>0.3&&tin<1.6&&!d._str&&!(typeof HL!=="undefined"&&HL.dry)&&!(typeof speedMult==="function"&&speedMult()>1.01)){ d._str=1; sfx("stretch") } if(tin>0.6&&typeof crMo==="function")crMo("walk",0,"str|"+d.seg) }
      if(!prevQ&&!(inn===7&&batS===0&&tin>1.2))end=batS===1?`Top of the ${ordw(inn)}: ${btm} up`:`Bottom of the ${ordw(inn)}`;
      if(SUB){ end=`${SUB.w?"In "+SUB.w.replace(/^(first|second|third)/,"at $1").replace(/^shortstop/,"at shortstop"):"In the field"}: ${SUB.a}`.replace(/^In at/,"At"); endInk=dink }
    }else if(C.k==="visit"){   /* the pitching coach walks out, the infield comes in round the two of them with the catcher, a word, and back */
      const sd=batS===0?-1:1, od=typeof m3Dug==="function"?m3Dug(sd,12,3):[sd*22,-4], D=[0.5+od[0]/BS_MX,0.9+od[1]/BS_MY], M=F[0], rd=(a,R)=>[M[0]+Math.cos(a)*R/BS_MX,M[1]+Math.sin(a)*R/BS_MY], dir=Math.atan2((D[1]-M[1])*BS_MY,(D[0]-M[0])*BS_MX), vC=2.9, dC=bsM(D,M)-1.05, tC=0.3+dC/vC, tL=Math.min(C.w-4.6,tC+5.2);
      top=`${half} ${ordw(inn)} \u00b7 ${outs} out \u00b7 ${onTxt(on)}`; end="Mound visit"; endInk=dink;
      const cp=tin<tC?bsL(D,rd(dir,1.05),Math.max(0,tin-0.3)/(tC-0.3)):tin<tL?rd(dir,1.05):bsL(rd(dir,1.05),D,Math.min(1,(tin-tL)*vC/dC)); visit={M,cp,in:[tC,tL]};
      const ring=[1,2,3,4,5].map(i=>[i,Math.atan2((F[i][1]-M[1])*BS_MY,(F[i][0]-M[0])*BS_MX)]).map(([i,a])=>[i,Math.atan2(Math.sin(a-dir),Math.cos(a-dir))]).sort((a,b)=>a[1]-b[1]); ring.forEach(([i],n)=>{ const a=dir+(-1+2*(n+0.5)/ring.length)*Math.PI*0.72+(n*2<ring.length?-0.45:0.45)*1, to=rd(a,1.45), dd=bsM(F[i],to), v=3.6, t0=0.8+n*0.18, tb=tL+0.25+n*0.12; fpos[i]=tin<tb?bsL(F[i],to,Math.min(1,Math.max(0,tin-t0)*v/dd)):bsL(to,F[i],Math.min(1,(tin-tb)*v/dd)); if(tin>t0&&tin<tb+0.3&&bsM(fpos[i],to)<0.6)visit[i]=1 });
      on.forEach((nm,i)=>{ if(nm)men.push({nm,p:along(i+1)}) }); m3Hint({visit:{x:(M[0]-0.5)*BS_MX,z:(M[1]-0.9)*BS_MY,t:tin,on:tin>tC-2.2&&tin<tL+0.9?1:0,sd}});
    }else if(C.k==="pen"){   // the new man jogs in from beyond the infield, the catcher waits for him at the mound, the old one walks off
      const u=Math.max(0,Math.min(1,tin/C.w)), sd=batS===0?-1:1, far=bsTo(F[0],[0.5+sd*0.3,0.4],42), wi=FR.findIndex(p=>p&&p.n===(C.was==="closer"?(FR[BS_CL]&&FR[BS_CL].n):C.was)), od=typeof m3Dug==="function"?m3Dug(sd,12,3):[sd*22,-4], out=[0.5+od[0]/BS_MX,0.9+od[1]/BS_MY];
      top=`${half} ${ordw(inn)} · ${outs} out · ${onTxt(on)}`; end=`Pitching change: ${sur(pn)}`; endInk=dink;
      /* he went six or more and gave up two at most: the ground gets up for him, and he puts a hand to his cap on the way in (30 December 2026) */
      const ov=C.gm&&u<0.52; if(ov){ end=`${sur(C.was)} is done: ${bsPitLine(C.gm)}`; if(tin>1&&typeof crMo==="function")crMo(fld==="home"?"gem":"nice",fld==="home"?0:1,"ov|"+d.seg+"|"+C.i) }
      fpos[0]=bsL(far,F[0],Math.min(1,u/0.82)); { const mv=[0.503,0.741], k=u<0.42?hlEase(u/0.42):u>0.6?1-hlEase((u-0.6)/0.4):1; fpos[1]=bsL(F[1],mv,k) }
      if(C.was!=="bullpen"){ const p=bsL([0.497,0.716],out,Math.min(1,Math.max(0,u-0.04)/0.8)); if(u<0.84){ const [qx,qy]=Pp(p[0],p[1]); hlDot(x,qx,qy,r,dink,"rgba(0,0,0,.6)","",{num:wi>=0?shirtNo(ftm,wi):penNo(ftm,FR,C.was),sub:sur(C.was)}); if(ov){ m3CutTo(); if(tin>2.6&&fld==="home"||tin>4)m3Ev("gst","ov|"+d.seg+"|"+C.i+"|tipc") } } }
      on.forEach((nm,i)=>{ if(nm)men.push({nm,p:along(i+1)}) }); if(u>(ov?0.05:0.2)&&u<0.97)m3Hint({trot:1,pen:1});
    }else if(C.k==="sb"||C.k==="cs"){   // the runner goes with the windup, the catcher's throw to second
      const ok=C.k==="sb", c=cyc(pt,0,0.43), r0=pt-BS_DW, R3=M3.rec, i3=q.to===3?1:0, BT=BASES[2+i3];
      /* in 3D the race is run at life speed, by the two men in it (26 December 2026; every one was at 8.2 m a second and every throw 1.2 s): he goes on the pitcher's first move and runs at his own pace, the catcher has it away in
         0.65 s or so and throws it with his own arm (real ones: 1.95 s from mitt to bag at the middle). When the two of them would not give what happened, it was a good jump or a bad one first, and the catcher's hands after that */
      const Sb=R3?(C.stl||(C.stl=(()=>{ const W=bsCrew(q), hk=k=>((strHash(z+"|sb|"+k)>>>0)%1000)/1000, w=Math.max(0.6,bsThrT(bsM(MITT,BT),W.f[1].arm)); let v=W.run(q.nm), g=i3?-0.3+hk("g")*0.1:-0.08+hk("g")*0.14, ex=(i3?0.49:0.59)+hk("x")*0.12; const l=leadAt(BS_DW+g,1+i3), D=(1-l)*BASE_M, tM=BS_WIND+0.43, gap=()=>tM+ex+w-g-bsDur(D,v);
        if(ok){ let n=0.08-gap(); if(n>0){ const a=Math.min(n,g+(i3?0.55:0.34)); g-=a; n-=a; const b=Math.min(n,0.3); ex+=b; n-=b } for(let k=0;k<20&&gap()<0.07;k++)v*=1.01 }
        else { let n=gap()+0.2; if(n>0){ const a=Math.min(n,0.3); g+=a; n-=a; const b=Math.min(n,0.07); ex-=b; n-=b } for(let k=0;k<20&&gap()>-0.19;k++)v*=0.99
          /* and never by a mile: the glove is down a step before he gets there, 0.15 to 0.35 s (Ian, 31 December 2026: "the throw was WAY early like unrealistically so"). A slow man had the better jump, then the catcher took longer over it, then the throw had less on it */
          const mx=-0.15-hk("mx")*0.2; n=mx-gap(); if(n>0&&!bsGeom.oldCs){ const a=Math.min(n,g+(i3?0.55:0.4)); if(a>0){ g-=a; n-=a } const b=Math.min(n,0.25); ex+=b; n-=b; if(n>0)w+=Math.min(n,0.3*w); for(let k=0;k<30&&gap()<mx-0.02;k++)v*=1.01 } }
        return {g,l,v,w,tA:g+bsDur(D,v),tB:tM+ex+w} })())):null;
      const g0=R3?Sb.g:0, l0=R3?Sb.l:0.13, tArr=R3?Sb.tA:BS_WIND+(24/7.4), tBall=R3?Sb.tB:ok?tArr+0.3:tArr-0.35, tThr=R3?tBall-Sb.w:BS_WIND+0.43+0.7;
      ball=c.ball; lift=c.lift; if(r0>=tThr){ const s=Math.min(1,(r0-tThr)/Math.max(0.2,tBall-tThr)); ball=bsL(MITT,BT,s); lift=Math.sin(Math.PI*s)*(M3.rec?0.022:0.02)*(i3?0.7:1); if(M3.rec)m3Hint({of:[(BT[0]-0.5)*BS_MX,(BT[1]-0.9)*BS_MY,0.4+s*0.5,r0-Math.max(tArr,tBall)-0.8]}) }
      /* a pitchout: one runner in five who is caught was guessed. The pitch goes wide on purpose, and the catcher is up and out there to meet it (30 December 2026) */
      const P9=R3&&!ok&&bsPot(q), sd9=M3.lb?-1:1, u9=P9?hlEase(Math.max(0,Math.min(1,(r0-BS_WIND+0.12)/0.5))):0; if(P9){ fpos[1]=[F[1][0]+sd9*1.2*u9/BS_MX,F[1][1]]; if(u9>0)m3Hint({pot:u9}) }
      if(r0>tThr-0.5)fpos[4+i3]=bsL(F[4+i3],BT,(r0-(tThr-0.5))/1.2);
      on.forEach((nm,i)=>{ if(!nm)return; if(i===i3){ const k=r0<g0?1+i3+leadAt(pt,1+i3):R3?1+i3+l0+Math.min(1-l0,bsGone(r0-g0,Sb.v)/BASE_M):bsRunK(1+i3,2+i3,g0,7.4,r0,l0); if(ok||r0<tBall+(R3?2.4:0.6))men.push({nm,p:along(k),sl:sld(r0,tArr)}) } else men.push({nm,p:along(i+1+leadAt(pt,i+1))}) });
      const nb=M3.rec?(d.pl.slice(C.i+1).find(v=>v&&v.t==="pa"&&v.s===q.s)||{}).nm:null; men.push({nm:nb,p:bx0(),isB:true,box:true});
      if(nb&&r0<Math.min(tThr-0.25,BS_WIND+0.43+0.22)){ batOn=true; batSec=[r0-BS_WIND-0.43,0]; if(c.phase!=="set")m3Hint({fly:P9?[c.phase==="fly"?c.s:1,sd9*1.3,1.5,0]:[c.phase==="fly"?c.s:1,0.24,1.02,0]}) }
      top=`${half} ${ordw(inn)} · ${outs} out`; { const tu=r0-Math.max(tArr,tBall)-0.12; if(tu>0&&tu<2)m3Hint({ump:{w:i3?"3b":"2b",k:ok?"safe":"out",t:tu,t0:0,t1:1.2}}) } if(r0>=(M3.rec?Math.max(tArr,tBall)+0.4 /* when the umpire has called it, not before he is there */:Math.min(tArr,tBall))){ end=bsStl(q); endInk=ok?ink:dink; outs=q.outs }
    }else if(C.k==="wp"||C.k==="pb"){   /* the one that gets away: in the dirt or off the mitt to the screen, the catcher after it, the men up a base */
      const r0=pt-BS_DW, wp=C.k==="wp", sx=z&1?1:-1, c=cyc(pt,0,0.43), tP=BS_WIND+0.45, vR=7.6, post=q.post||[null,null,null], sc=(on||[]).find((nm,i)=>nm&&i===2&&post.indexOf(nm)<0), P0=[0.5+sx*(wp?0.75:0.15)/BS_MX,0.924];
      const l0=i=>leadAt(BS_DW+tP,i), tS=tP+0.3+(1-l0(3))*BASE_M/vR, Q=[0.5+sx*(sc?6.2:2.6)/BS_MX,0.9+(sc?8.6:9.4)/BS_MY], tG=sc?tS-0.4:tP+2.3, tH=tS+0.14, C0=F[1], HM=[0.5-sx*0.7/BS_MX,0.9025];
      if(r0<tP){ ball=c.ball; lift=c.lift; if(c.phase!=="set")m3Hint({fly:[c.phase==="fly"?c.s:1,sx*(wp?0.75:0.15),wp?0.07:0.42,0]}) }
      else { const t9=r0-tP; if(r0<tG){ const s=1-Math.pow(1-Math.min(1,t9/1.15),2); ball=bsL(P0,Q,s); lift=t9<1.15?Math.abs(Math.sin(t9*6.2))*0.008*(1-t9/1.15):0 }
        else if(sc){ const s=Math.min(1,(r0-tG-0.12)/Math.max(0.1,tH-tG-0.12)); ball=s<=0?Q.slice():bsL(Q,HM,s); lift=s>0&&s<1?Math.sin(Math.PI*s)*0.008+0.006:0 } else ball=Q.slice() }
      if(r0>tP+0.12)fpos[1]=bsL(C0,Q,hlEase(Math.min(1,(r0-tP-0.12)/(tG-tP-0.12)))); if(sc&&r0>tP+0.2)fpos[0]=bsL(F[0],HM,(r0-tP-0.2)/(tS-tP-0.35));
      on.forEach((nm,i)=>{ if(!nm)return; const to=nm===sc?4:Math.max(i+1,post.indexOf(nm)+1); if(to===i+1||r0<tP+0.3){ men.push({nm,p:along(i+1+leadAt(pt,i+1))}); return } const k=bsRunK(i+1,to,tP+0.3,vR,r0,l0(i+1)), tA=tP+0.3+(to-i-1-l0(i+1))*BASE_M/vR;
        if(to===4&&r0>tA+0.9){ men.push({nm,p:bsTo(PLATE,[batS===0?0.633:0.367,0.87],(r0-tA-0.9)*2.4)}); return } men.push({nm,p:along(k),sl:to===4&&sld(r0,tA)}) });
      const nb=(d.pl.slice(C.i+1).find(v=>v&&v.t==="pa"&&v.s===q.s)||{}).nm||null, away=sc?Math.min(1,Math.max(0,(r0-tP-0.4)/1.2)):0; men.push({nm:nb,p:[BOX[0]-away*3.4/BS_MX,BOX[1]-away*0.6/BS_MY],isB:true,box:!away});
      if(nb&&r0<tP+0.18){ batOn=true; batSec=[r0-BS_WIND-0.43,0] } if(sc&&M3.rec&&r0>tS-1.7&&r0<tS+1){ const k=along(bsRunK(3,4,tP+0.3,vR,r0,l0(3))); m3Hint({home:[(k[0]-0.5)*BS_MX,(k[1]-0.9)*BS_MY]}); if(r0>tS+0.12)m3Hint({ump:{w:"hp",k:"safe",t:r0-tS-0.12,t0:0,t1:1.2}}) }
      top=`${half} ${ordw(inn)} · ${outs} out · ${onTxt(r0>(sc?tS:tP+2)?post:on)}`; if(r0>=(sc?tS:tP+0.9)){ end=(wp?`Wild pitch: ${sur(q.p)}`:`Passed ball: ${sur(q.c)}`)+(sc?`, ${sur(sc)} scores`:""); endInk=ink; if(sc){ hs=q.h; as=q.a } }
    }else if(C.k==="bk"){   /* a balk: he starts, he stops, the umpire has seen it, and everybody walks up a base */
      const r0=pt-BS_DW, tB=0.9, vR=2.6, post=q.post||[null,null,null]; ball=MOUND.slice(); lift=0;
      on.forEach((nm,i)=>{ if(!nm)return; const to=post.indexOf(nm)<0?4:post.indexOf(nm)+1, l=leadAt(pt,i+1), t9=r0-tB-0.7-i*0.05; if(t9<=0){ men.push({nm,p:along(i+1+(r0>0?leadAt(BS_DW,i+1):l))}); return } const k=Math.min(to,i+1+leadAt(BS_DW,i+1)+t9*vR/BASE_M); men.push({nm,p:along(k)}) });
      const nb=(d.pl.slice(C.i+1).find(v=>v&&v.t==="pa"&&v.s===q.s)||{}).nm||null; men.push({nm:nb,p:bx0(),isB:true,box:true}); if(nb){ batOn=true; batSec=[-2,0] }
      top=`${half} ${ordw(inn)} \u00b7 ${outs} out \u00b7 ${onTxt(r0>tB+3?post:on)}`; if(r0>tB&&r0<tB+2)m3Hint({ump:{w:z&1?"1b":"3b",k:"out",t:r0-tB,t0:0,t1:1.4}}); if(r0>=tB+0.5){ end=bsBk(q); endInk=ink; if(q.runs){ hs=q.h; as=q.a } }
    }else if(C.k==="po"){   /* picked off: he leans, the pitcher whirls, the tag */
      const r0=pt-BS_DW, tT=0.62, tA=tT+0.56, g=BASES[1], L=r0<0.3?leadAt(pt,1):r0<tT+0.16?hlLerp(leadAt(BS_DW+0.3,1),0.225,Math.min(1,(r0-0.3)/0.4)):0.225*Math.max(0.035,1-(r0-tT-0.16)/0.62);
      ball=r0<tT?MOUND.slice():bsL(MOUND,g,Math.min(1,(r0-tT)/(tA-tT))); lift=r0>tT&&r0<tA?Math.sin(Math.PI*(r0-tT)/(tA-tT))*0.01+0.008:0; fpos[2]=bsL(F.hold||F[2],g,Math.min(1,Math.max(0,(pt-1.5)/2.6)));
      on.forEach((nm,i)=>{ if(!nm)return; if(i===0){ if(r0>tA+1.9)men.push({nm,p:bsTo(along(1),[batS===0?0.633:0.367,0.87],(r0-tA-1.9)*2.4)}); else men.push({nm,p:along(1+L),sl:sld(r0,tA+0.05)}) } else men.push({nm,p:along(i+1+leadAt(pt,i+1))}) });
      const RD=bsRdn(q), tO=RD?RDT+3.05:tA; if(RD&&r0>0.3){ /* the ball goes 1-3-4-3: thrown to first, on to the man covering second, back again, and the tag */
        const rk=1+rdAt(r0), H1=along(1+Math.max(0,Math.min(0.2,(r0-tA)*0.3))), H2=along(Math.max(rk+0.05,1.93-Math.max(0,r0-tA-0.95)*0.32)), H3=along(Math.min(rk-0.035,1.2+Math.max(0,r0-tA-1.95)*0.33)), fl=(A,B,a,b)=>{ const s=Math.max(0,Math.min(1,(r0-a)/(b-a))); lift=0.008+Math.sin(Math.PI*s)*0.008; return bsL(A,B,s) };
        fpos[3]=bsL(F[3],H2,hlEase(Math.min(1,Math.max(0,(r0-0.5)/1.5)))); if(r0>=tA)fpos[2]=r0<tA+1.95?H1:H3; if(r0>=tA+0.5)fpos[0]=bsL(F[0],BASES[1],Math.min(1,(r0-tA-0.5)/2.2));
        if(r0>=tA)ball=r0<tA+0.5?H1.slice():r0<tA+0.95?fl(H1,along(1.93),tA+0.5,tA+0.95):r0<tA+1.65?H2.slice():r0<tA+1.95?fl(H2,H3,tA+1.65,tA+1.95):H3.slice(); if(ball&&(r0>=tA&&r0<tA+0.5||r0>=tA+0.95&&r0<tA+1.65||r0>=tA+1.95))lift=0.012;
        const me=men.find(m=>m.nm===on[0]); if(me){ me.sl=false; me.p=r0>tO+1.4?bsTo(along(1+rdAt(9)),[batS===0?0.633:0.367,0.87],(r0-tO-1.4)*2.4):along(rk) } }
      const nb=(d.pl.slice(C.i+1).find(v=>v&&v.t==="pa"&&v.s===q.s)||{}).nm||null; men.push({nm:nb,p:bx0(),isB:true,box:true}); if(nb){ batOn=true; batSec=[-2,0] }
      top=`${half} ${ordw(inn)} · ${outs} out · ${onTxt(on)}`; { const tu=r0-tO-0.22; if(tu>0&&tu<2)m3Hint({ump:{w:"1b",k:"out",t:tu,t0:0,t1:1.2}}) } if(RD&&r0>tA+0.3&&r0<tO)end="Rundown!"; if(r0>=tO+0.15){ end=bsStl(q); endInk=dink; outs=q.outs }
    }else{
      const o=q.o, G=C.G, hitN=o==="s1"||o==="e1"?1:o==="s2"?2:o==="s3"?3:o==="hr"?4:0, done=t>=G.tEnd;
      const jj=pj!=null?pj:C.nPre, code=C.ps[jj], br=bsBreak(z,jj), fl=pj!=null&&(!M3.rec||bsWarp3.oldSp)?0.5:bsFlight(br,q.p&&q.p!=="bullpen"&&!q.ibb?pitQ(q,d,jj):null), c=cyc(pt,br,fl), sw=(q.x9==="sh"||q.x9==="sq")&&pj==null?false:code==="W"||code==="F"||code==="X"||code==="KS"||q.x9==="ci"&&pj==null;
      if(ovT!=null&&(ovT>-2.2||F.hold&&(pj!=null?pj:C.nPre)>0)&&ovT<(F.hold?3.3:99)){ const back=ovT<0.9&&(pj!=null?pj:C.nPre)>0; const u=ovT<0.9?Math.min(1,(ovT+2.2)/1.7):Math.max(0,1-(ovT-1.5)/1.8); fpos[2]=bsL(back?F[2]:F.hold||F[2],BASES[1],Math.max(0,u)) }   /* back to the bag from where the last pitch left him */
      else if(F.hold&&(pj!=null||t<0)){ const u=pt<5&&(pj!=null?pj:C.nPre)>0&&ovT==null?1-hlEase(Math.max(0,Math.min(1,(pt-0.2)/4.6))):hlEase(Math.max(0,Math.min(1,(pt-BS_DW-0.35)/0.95))); fpos[2]=bsL(F.hold,F[2],u) }
      // the batter in the box, the bat back; he swings as the ball gets there
      const swk=typeof BSU==="function"?bsSw(z,jj,code):""; batSec=[pt-BS_DW-BS_WIND-fl,sw?1:0].concat(swk==="chk"?[1]:(q.x9==="sh"||q.x9==="sq")&&(pj==null||jj===C.nPre)?[2]:[]); if(c.phase==="fly"&&sw&&c.s>0.6)swing=Math.min(1,(c.s-0.6)/0.4); else if(c.phase==="in"&&sw)swing=1;
      if(pj!=null||t<0){ ball=c.ball; lift=c.lift; batOn=true; if(c.phase!=="set"&&!(c.after>1)){ const L=locQ(q,z,jj,o==="hbp"&&q.x9!=="ci"&&pj==null?"H":code,br); m3Hint({fly:[c.phase==="fly"?c.s:1,L[0],L[1],M3.rec&&q.p&&q.p!=="bullpen"?bsBend(pitQ(q,d,jj),br):br,M3.rec&&q.p&&q.p!=="bullpen"?bsHump(pitQ(q,d,jj)):0].concat(code==="X"||code==="F"?[-0.36]:[])}) }
        if(M3.rec&&!q.ibb){ const mk=[], at=j=>locQ(q,z,j,C.ps[j],bsBreak(z,j)); for(let j=0;j<jj;j++)mk.push([...at(j),C.ps[j]]); let sp=null; if(c.phase==="in"){ mk.push([...at(jj),code==="KC"?"C":code==="KS"?"W":code==="B4"?"B":code,c.after]); if(q.p&&q.p!=="bullpen")sp=pitQ(q,d,jj) } m3Hint({zone:{mk,sp,a:c.after||0}}) }
        if(pj!=null&&c.phase==="in"&&code==="F"){ const v=Math.min(1,c.after/1.45), sd=(z>>>pj)&1?1:-1, hf=strHash(z+"|foul|"+pj)>>>0, e=(hf>>>4)%16/15; if(hf%9<4){ ball=[0.5+sd*v*(0.02+e*0.08),0.905+v*(0.13+e*0.07)]; lift=Math.sin(v*Math.PI*0.6)*(0.11+e*0.04) } else { ball=[0.5+sd*v*(0.26+e*0.08),0.905-v*(0.02+(hf>>>8)%16/15*0.14)]; lift=Math.sin(v*Math.PI)*(0.05+(hf>>>12)%16/15*0.08) } /* straight back into the seats, or down a side */ if(c.after>1.45)ball=null }
        /* the ball is gone: the umpire hands the catcher another and he throws it out to the mound (26 December 2026: it jumped fifty metres from the seats into the pitcher's hand) */
        if(back3>=0&&back3<0.3&&C.ps[jj-1]==="F")ball=null
        on.forEach((nm,i)=>{ if(nm)men.push({nm,p:along(i+1+leadAt(pt,i+1)),sl:i===0&&ovT!=null&&sld(ovT,0.72)}) });
        men.push({nm:q.nm,p:bx0(),isB:true,box:true}) }
      else { // the play
        if(o==="k"&&!G.d3&&!(G.horn&&t>0.95)||o==="bb"||o==="hbp"){ ball=MITT.slice() } else { const bb=bsBallAt(G,t); if(bb){ ball=bb.p; lift=bb.lift } { const L=G.legs[0]; if(M3.rec&&L&&L[4]>0.025&&(o!=="hr"||G.itp)&&t>0&&t<L[1]+1.1)m3Hint({of:[bsXY(L[3])[0],-bsXY(L[3])[1],t/L[1],t-L[1],G.kind==="fb"&&bsRad(L[3])>bsWall(bsAng(L[3]))-9?1:0]}) } if(o==="hr"&&!G.itp&&t>0)m3Hint({hr:[t/G.legs[0][1],G.ft,1]}) }
        Object.keys(G.fl).forEach(i=>G.fl[i].forEach(([t0,t1,a,b,v,st])=>{ if(t>=t0){ const D=bsM(a,b); fpos[i]=D>0.01?bsL(a,b,bsRunD(D,v,st,t-t0)/D):b.slice() } }));
        if(G.tO&&t>G.tO+0.8&&o==="out"){ }   // the fielders keep their places till the next pitch (the cap walks them back)
        if(G.rb&&t>G.rb.t+0.3&&G.legs.length<2){ ball=fpos[G.rb.i].slice(); lift=0 }
        if(G.dv&&t>G.dv.t){ ball=fpos[G.dv.i].slice(); lift=0 } if(M3.rec&&G.dv&&t>G.dv.t-0.4&&t<G.dv.t+2.6){ const z=bsXY(G.dv.p); m3Hint({dv:[z[0],-z[1],t-G.dv.t]}) }
        // a man who is out, or has scored, walks off to his dugout (the 3D view, which has one: home on the first-base side)
        const off=(nm,p,t0)=>{ if(M3.rec&&t<G.tDur+3)men.push({nm,p:bsTo(p,[batS===0?0.633:0.367,0.87],Math.max(0,t-t0)*2.4)}) };
        /* a home run is met at the plate (the 3D view): the men he drove in wait there, the next man up walks over, they
           slap hands and all go in together. tA: he touches home; the spots are metres from the plate, on the dugout's side */
        const tA=o==="hr"&&M3.rec?G.tA:null, gsd=batS===0?1:-1, gAt=i=>{ const v=BS_GR[i]; return [0.5+gsd*v[0]/BS_MX,0.9+v[1]/BS_MY] }; let gN=0;
        const greet=(nm,p,t0)=>{ const i=gN++, G2=gAt(i), d2=bsM(p,G2), leave=tA+2+i*0.18; if(t>leave){ off(nm,G2,leave); return } const m2={nm,p:d2<0.05?G2:bsTo(p,G2,Math.min(d2,Math.max(0,t-t0)*2.6))}; if(t>tA-2.2&&bsM(m2.p,G2)<0.3)m2.greet=t-tA; men.push(m2) };
        G.run.forEach(R0=>{ const lead=0.2*Math.max(0,1-t/0.6);
          if(R0.hold){ men.push({nm:R0.nm,p:along(R0.from+(R0.tag?0:lead))}); return }
          if(R0.dest===-1){ if(R0.tOut!=null&&t>R0.tOut+0.6){ off(R0.nm,along(R0.from+0.95),R0.tOut+0.6); return } men.push({nm:R0.nm,p:along(Math.min(R0.from+0.95,bsGoK(R0,R0.from+1,t))),sl:M3.rec&&R0.tOut!=null&&(a=>a<R0.tOut+0.75&&sld(t,a))(bsBaseAt(R0,R0.from+1))}); return }
          const k=bsGoK(R0,R0.dest,t); if(tA!=null&&k>=4){ greet(R0.nm,along(4),bsBaseAt(R0,4)); return } const tH=bsBaseAt(R0,4); if(M3.rec&&k>=4&&t>tH&&!q.sf){ /* through the plate and round to his dugout, slowing down */ const u=t-tH, e=1-Math.exp(-1.5*u), hx=(BASES[4][0]-BASES[3][0])*BS_MX, hy=(BASES[4][1]-BASES[3][1])*BS_MY, l=Math.hypot(hx,hy), w=bsTo(PLATE,[batS===0?0.633:0.367,0.87],1.9*(u-e/1.5)); men.push({nm:R0.nm,p:[w[0]+hx/l*4.8*e/BS_MX,w[1]+hy/l*4.8*e/BS_MY]}); return }
          if(k>=4&&t>tH+0.8){ off(R0.nm,along(4),tH+0.8); return } men.push({nm:R0.nm,p:along(k,R0.dest),sl:R0.dest>R0.from&&(R0.dest===4?q.sf:R0.dest===3&&!(M3.rec&&o==="out")&&(strHash(R0.nm+z)&1)===0)&&sld(t,bsBaseAt(R0,R0.dest))}) });
        if(tA!=null&&t>tA-9){ const cw=[0.5-gsd*2.7/BS_MX,0.9+1.5/BS_MY]; fpos[1]=bsTo(fpos[1],cw,Math.min(bsM(fpos[1],cw),(t-tA+9)*1.6)) }   /* the catcher leaves the plate to them */
        if(tA!=null){ const nx=d.pl[C.i+1]; if(nx&&nx.t==="pa"&&nx.s===q.s&&nx.nm!==q.nm&&t>tA-6)greet(nx.nm,[0.5+gsd*11/BS_MX,0.9-1.5/BS_MY],tA-5.5);
          if(t>tA+2.1)off(q.nm,along(4),tA+2.1); else if(t>tA){ const u=Math.min(0.36,(t-tA)*0.9), g0=gAt(0), h0=along(4); men.push({nm:q.nm,p:[h0[0]+(g0[0]-h0[0])*u,h0[1]+(g0[1]-h0[1])*u],isB:true,greet:t-tA,me:1}) } }
        /* the run: once the ball is in, the picture goes to the plate for the last man home */
        let ip9=null; if(G.itp){ const Go=bsBatGo(G.bat); if(t<G.tEnd)ip9=along(Go.k(t)); else { /* across the plate at a run, and round to his dugout */ const u=t-G.tEnd, e=1-Math.exp(-1.5*u), hx=(BASES[4][0]-BASES[3][0])*BS_MX, hy=(BASES[4][1]-BASES[3][1])*BS_MY, l=Math.hypot(hx,hy), w=bsTo(PLATE,[batS===0?0.633:0.367,0.87],1.9*(u-e/1.5)); ip9=[w[0]+hx/l*4.8*e/BS_MX,w[1]+hy/l*4.8*e/BS_MY]; men.push({nm:q.nm,p:ip9,isB:true}) }
          if(M3.rec&&t>G.tS[0]&&t<G.tS[1])m3Hint({home:[(ip9[0]-0.5)*BS_MX,(ip9[1]-0.9)*BS_MY]}) }
        if(M3.rec&&G.tS&&!G.itp&&t>G.tS[0]&&t<G.tS[1]){ const h0=men.filter(m=>m.nm&&!m.box&&bsRn(G,q).some(r=>r.nm===m.nm&&r.dest===4)).map(m=>m.p).sort((a,b)=>bsM(a,PLATE)-bsM(b,PLATE))[0]; if(h0)m3Hint({home:[(h0[0]-0.5)*BS_MX,(h0[1]-0.9)*BS_MY]}) }
        if(M3.rec&&(o==="s3"||G.itp)&&G.tF&&t>G.tF+0.45&&!(G.tS&&t>G.tS[0]&&(G.itp||t<G.tS[1]))){ const k=along(Math.min(3,bsBatGo(G.bat).k(t))); m3Hint({bag:[(k[0]-0.5)*BS_MX,(k[1]-0.9)*BS_MY]}) }
        if(M3.rec&&G.w2&&t>G.w2[0]&&t<G.w2[1]){ const me=men.find(m=>m.nm===q.nm), k=me?me.p:along(Math.min(hitN,bsBatGo(G.bat).k(t))); m3Hint({home:null,bag:[(k[0]-0.5)*BS_MX,(k[1]-0.9)*BS_MY,hitN]}) }
        const Bt=G.bat; if(Bt&&!(tA!=null&&t>tA)&&!(G.itp&&t>=G.tEnd)){ if(Bt.stay!=null){ if(t<Bt.stay)men.push({nm:q.nm,p:bx0(),isB:true,box:true}); else off(q.nm,bx0(),Bt.stay) }
          else { const Go=bsBatGo(Bt); let k=Math.min(Bt.dest,Go.k(t)); const bsl=Bt.round&&(Bt.dest===3||Bt.dest===2&&(z>>>6)%5<3); if(Bt.round&&Bt.dest<4&&!bsl){ const ta=Go.at(Bt.dest); if(t>ta){ const u=t-ta; k=Bt.dest+(M3.rec?Bt.v*0.92*u*Math.exp(-u/1.25)/BASE_M/* he rounds it at his own pace, pulls up four metres on and comes back: he had two thirds of his speed gone as he touched the bag, and his body went on without him (27 December 2026) */:0.1*Math.sin(Math.min(1,u/2.2)*Math.PI)) } }
            if(Bt.out!=null){ k=Math.min(1.12,Go.k(t)); const te=Bt.thru?Math.max(Bt.out+1.1,Go.at(1.12)+0.5):Bt.out+1.1; if(M3.rec){ /* 27 December 2026: at first his mark turned for second at a sprint and stopped dead there. Beaten by a throw he runs straight through the bag; on a ball in the air he rounds it; and when he knows he is out he eases up before he turns for the dugout */
                const at=u=>{ const k0=Go.k(u), c=Bt.thru?1:0.95, r=0.7*Bt.v/BASE_M, s=k0<=c?k0:c+r*(1-Math.exp(-(k0-c)/r)), a=BASES[0], b=BASES[1]; return Bt.thru?[hlLerp(a[0],b[0],s),hlLerp(a[1],b[1],s)]:along(s,2) };
                const P=at(te), Q=at(te-0.1), go=bsM(P,Q)>0.1, t2=te+(go?1.5:0), w=u=>{ const e=7*(1-Math.exp(-u/0.7)); return [P[0]+(P[0]-Q[0])*e,P[1]+(P[1]-Q[1])*e] };
                if(t>t2)off(q.nm,w(t2-te),t2); else if(t>Go.h&&t<G.tDur+3)men.push({nm:q.nm,p:t>te?w(t-te):at(t),isB:t<=te}); if(t>Go.h)k=-1 }
              else if(t>te){ off(q.nm,along(Math.min(1.12,Go.k(te))),te); k=-1 } }
            if(k>=0&&!(Bt.dest>=4&&k>=4&&t>Go.at(4)+0.8))men.push(t<Go.h?{nm:q.nm,p:bx0(),isB:true,box:true}:{nm:q.nm,p:(()=>{ const p=along(k,Bt.round?(M3.rec&&Bt.dest===1&&!bsl?2:Bt.dest):0), w=M3.rec?0:1-Math.min(1,Math.max(0,t-Go.h)/1.8); return w>0?[p[0]+(BOX[0]-PLATE[0])*w,p[1]+(BOX[1]-0.9)*w]:p })(),isB:true,sl:M3.rec&&bsl&&sld(t,Go.at(Bt.dest))}) } } }
      top=`${half} ${ordw(inn)} · ${outs} out · ${onTxt(on)} · ${sur(q.nm)} up${q.ph?" (pinch-hitting for "+sur(q.ph)+")":""}`;
      if(pj==null&&done){ outs=q.outs;
        end=bsEndText(q,G,C,d);
        endInk=o==="k"||o==="out"?dink:ink;
        top=`${half} ${ordw(inn)} · ${outs} out`+(outs<3?` · ${onTxt(q.post||[null,null,null])}`:"") }
      /* the umpires' arms, for the 3D view: a strike rung up behind the plate, out or safe at first when the throw goes there */
      if(typeof M3!=="undefined"&&M3.rec){ if(c.phase==="in"&&pj!=null&&(swk==="chk"||swk==="went")&&c.after>0.7&&c.after<2.1)m3Hint({ump:{w:"1b",k:swk==="chk"?"safe":"out",t:c.after-0.7,t0:0,t1:1}}); else if(c.phase==="in"&&pj!=null&&(code==="C"||code==="W")&&c.after>0.15&&c.after<1.7)m3Hint({ump:{w:"hp",k:"strike",t:c.after-0.15,t0:0,t1:0.95}});
        else if(pj==null&&G.iff&&t>0.9&&t<2.6)m3Hint({ump:{w:"3b",k:"out",t:t-0.9,t0:0,t1:1.5}}); /* the arm goes up while it is still in the air: the infield fly */ else if(pj==null&&t>=0.2&&t<2.2&&o==="k")m3Hint({ump:{w:"hp",k:"strike",t:t-0.2,t0:0,t1:1.4}});
        else if(pj==null&&G.bat&&G.bat.out!=null&&G.bat.thru&&t>G.bat.out+0.1&&t<G.bat.out+2)m3Hint({ump:{w:"1b",k:"out",t:t-G.bat.out-0.1,t0:0,t1:1.2}}) }
      /* rung up on a pitch he let go: now and then his manager is up on the top step about it (28 December 2026) */
      if(typeof m3Rx==="function"&&M3.rec&&pj==null&&o==="k"&&t>=1.75&&C.ps[C.ps.length-1]==="KC"&&m3RxPick("ks|"+z,3)<2){ const tm9=batS?g.away:g.home, E9=live._ej=live._ej||{}, k9=z+"|"+ci, ej=tm9!==S.myTeam&&(E9[batS]===k9||E9[batS]==null&&m3RxPick("ej|"+z,13)===0); /* one night in twenty or so it is one word too many, and he is sent to the clubhouse (30 December 2026): the other man, never you */
        if(E9[batS]==null||ej){ const st=m3Stop("rx|"+ci,ej?5400:2700); if(st>=0){ if(!ej)m3Rx(batS,m3RxPick("kt|"+z,2)?"rail":"why",st,"Thought it was outside"); else { E9[batS]=k9; if(st<2.8)m3Rx(batS,"rail",st,"Thought it was outside"); else m3Rx(batS,"turn",st-2.8,"Thrown out of the game for arguing") } } } }
      else if(typeof m3Rx==="function"&&M3.rec&&pj==null&&G.bat&&G.bat.out!=null&&G.bat.thru&&t>G.bat.out+1.6&&m3RxPick("fb|"+z,4)===0&&!(live._ej&&live._ej[batS]!=null)){ const st=m3Stop("rx|"+ci,2700); if(st>=0)m3Rx(batS,m3RxPick("ft|"+z,2)?"rail":"why",st,"Had him safe at first") }
      /* and the men themselves (30 December 2026; Ian: "reactions/celebrations that you have in real life"): the pitcher after a strikeout, most of all the one that ends the inning; the man rung up on a pitch he thought was
         outside; a hitter standing on second or third with a word for his dugout; the fielder who laid out for it. Seen close, the play over and the match waiting; some do and some do not */
      if(typeof m3Stop==="function"&&M3.rec&&pj==null&&done&&typeof BSU==="function"){ const k9=z+"|"+ci, u9=BSU("jy",k9), b9=G.bat, kc=o==="k"&&C.ps[C.ps.length-1]==="KC"; let w=null, at=1.2, L=null;
        const K3=o==="k"&&q.outs===3&&!pbDraw.oldK; /* 31 December 2026 (Ian: "After retiring the side with a strikeout you should see the pitcher celebrate in some way and start to walk to the dugout"): it was three in five of them, and he stood where he was. Every one now, and he walks off */
        if(G.horn); else if(o==="k"&&(q.outs===3?K3||u9<0.62:u9<0.2)){ w="p"; L=q.outs===3?["pump","roar","leap","muscle","pump"]:["pump","small","thump"] }
        else if(kc&&u9>0.6&&b9&&b9.stay!=null){ w="b"; at=b9.stay+0.5; L=["hands","head","hands"] }
        else if(G.rb){ w=G.rb.i; at=G.rb.t+1.3; L=["roar","muscle","pump"] } else if(G.dv&&/^(out|dp|fc)/.test(o)&&u9<0.7){ w=G.dv.i; at=G.dv.t+3.1; L=["pump","roar","tap","muscle"] }
        else if((o==="s2"||o==="s3")&&u9<0.6&&b9&&b9.out==null){ w="b"; at=Math.max(G.tDur+0.2,bsBatGo(b9).at(b9.dest)+1.9); L=["pump","roar","wide","tap","muscle","mill","shimmy","crowd"] }
        if(w!=null&&t>=Math.min(at,G.tDur-0.15)){ const wk9=w==="p"&&K3, st=m3Stop("jy|"+ci,wk9?4600:2600); if(wk9&&st>1.9){ const D=typeof m3Dug==="function"?m3Dug(batS===0?-1:1,12,3):null; if(D)pbDraw.jw={k:d.seg+"|"+ci,i:ci,seg:d.seg,p:bsTo(F[0],[0.5+D[0]/BS_MX,0.9+D[1]/BS_MY],(st-1.9)*1.45)} } if(st>0.1&&st<(wk9?4.5:2.5)){ jy9={w,g:bsOf(L,BSU("jg",k9)),k:"jy|"+d.seg+"|"+ci}; m3Hint({cut:"man",side:w==="b"?batS:1-batS,gs:1}) } } }
      // the count and the call
      let call=""; if(c.phase==="in"&&pj!=null)call=code==="B"?"Ball":code==="C"?"Called strike":code==="W"?"Swinging strike":"Foul"; if(call&&swk)call+=swk==="chk"?", he checked his swing":swk==="went"?", couldn't hold up":", tipped into the mitt";
      const thrown=pj!=null?(c.phase==="in"?pj+1:pj):(c.phase==="in"||t>=0?C.ps.length:C.ps.length-1), [cb,cs]=bsCount(C.ps,Math.min(thrown,C.nPre));
      // round 121 (Ian: "for pitches you should see the type of pitch and the speed"): each pitcher throws his own three or
      // four pitches (from his name: a four-seamer or a sinker, then a slider, change-up, curve or cutter), each at his own
      // speed (his rating adds a little), and which one comes, by hash. Shown with the call; nothing in the at-bat changes
      const pinfo=(pj!=null&&c.phase==="in"&&q.p&&q.p!=="bullpen")?pitQ(q,d,pj):null;
      if(pj!=null||!done)top=top+` · ${cb}-${cs}`+(call?` · ${call}`:"")+(pinfo?` · ${pinfo.mph} mph ${pinfo.t}`:"");
      if(pj==null&&!done&&t>=0){ const lastP=C.ps[C.ps.length-1]; const lc=lastP==="KC"?"Called strike three":lastP==="KS"?"Swinging strike three":lastP==="B4"?(C.q&&C.q.ibb?"Intentional walk":"Ball four"):""; if(lc)top=top+` · ${lc}` }
      if(done&&q.h!=null){ hs=q.h; as=q.a }
      pbDraw._thrown=thrown }
    // nobody outruns his legs: a fielder going back to his place after a play, any man between items, at most BS_VCAP m/s of the game's clock
    if(M3.rec&&C.k!=="change"){ const w=Math.max(0,1-bsM(fpos[1],F[1])/9); fpos[1]=[fpos[1][0]+0.0006*w,fpos[1][1]-0.0305*w] }   // the catcher comes up out of his crouch where he was, in front of the umpire, and goes from there (he dropped back three metres first)
    const mpos=men.map(m=>m.p.slice()), key=m=>m.nm||"#box";
    { const Q=pbDraw.st, dt=Q&&Q.d===d&&Q.rk===hlRk()&&Q.from===(PB.from||0)?el-Q.el:-1; let nCl=0, lagM=0;
      if(Q&&Q.who!==pn&&C.k==="pen"&&Q.f)Q.f[0]=fpos[0].slice();   // a new man: he comes from the bullpen, not from where the last one stood
      const lim=BS_VCAP*Math.max(0,dt>=0&&Q.T!=null?T-Q.T:0)/BS_MX;
      if(dt>=0&&dt<400){ const cap=(o,q2)=>{ const dx=q2[0]-o[0], dy=(q2[1]-o[1])*H/W, m=Math.hypot(dx,dy); if(m>lim&&m>0){ nCl++; lagM+=m-lim; return [o[0]+dx*lim/m,o[1]+dy*lim/m*W/H] } return q2 };
        fpos.forEach((p,i)=>{ if(Q.f[i])fpos[i]=cap(Q.f[i],p) }); men.forEach((m,j)=>{ const o=Q.r[key(m)]; if(o)mpos[j]=cap(o,mpos[j]) }) }
      pbDraw.st={rk:hlRk(),d,who:pn,from:PB.from||0,el,T,f:fpos.map(p=>p.slice()),r:Object.fromEntries(men.map((m,j)=>[key(m),mpos[j].slice()]))};
      pbDraw.pos={f:fpos,who:pn,r:men.map((m,j)=>({nm:key(m),p:mpos[j]})),nCl,lagM,upf:BS_VCAP*dT1/BS_MX/BS_VMAX,W,H,ball,t,ci} }
    /* a fielder on a bag stands on the side the throw comes from, a stride off it, and the runner has the bag (the 3D view) */
    if(M3.rec&&C.k!=="change")[1,2,3].forEach(b=>{ const B=BASES[b]; let nr=9; men.forEach((m,j)=>{ if(m.nm&&!m.box)nr=Math.min(nr,bsM(mpos[j],B)) }); if(nr>5)return; const w=hlEase(Math.min(1,(5-nr)/3.4)); [2,3,4,5].forEach(i=>{ const dd=bsM(fpos[i],B); if(dd<1.3){ const u=(1-dd/1.3)*w, v=b===1?[-0.9,-0.95]:b===2?[-1.25,0.35]:[0.9,-0.95], to=[fpos[i][0]+v[0]*u/BS_MX,fpos[i][1]+v[1]*u/BS_MY]; if(ball&&lift<0.012&&bsM(ball,fpos[i])<0.9)ball=to.slice(); fpos[i]=to } }) });
    /* a ball on the ground is fielded on the ground (30 December 2026: nobody ever bent down for one): who gets it, when, and how: both hands in front of him, across his body when it is to his right, or a slow one barehanded on the run */
    let GB9=null; if(M3.rec&&C.G&&q&&pj==null&&t>=0&&C.G.legs&&C.G.legs[0]&&!C.G.dv&&(C.G.kind==="gb"&&q.o!=="e1"||/^s[123]$/.test(q.o))){ const L9=C.G.legs[0], th9=L9[1]; if(t>th9-0.5&&t<th9){ let i9=-1, d9=1e9; fpos.forEach((p,i)=>{ const e=bsM(p,L9[3]); if(e<d9){ d9=e; i9=i } }); const f9=(C.G.fl||{})[i9], x9=f9&&f9[0]&&f9[0][2]?(L9[3][0]-f9[0][2][0])*BS_MX:0;
      if(d9<4.5)GB9={i:i9,t:th9,k:C.G.kind==="gb"&&C.G.ev!=null&&C.G.ev<74&&(i9===0||i9===1||i9===5)&&th9>1.1&&typeof BSU==="function"&&BSU("bare",q.nm,C.z||0)<0.65?"bare":x9<-1.4&&i9>1&&i9<6?"bh":"two"} } }
    /* a pinch runner comes on: out of his dugout at a run, and the man he runs for goes in (1 January 2027: the name on the base changed and nobody was seen) */
    if(M3.rec&&C.sub&&(tin<BS_DW-0.2||M3.rp&&M3.rp.stop==="pr|"+d.seg+"|"+C.i)&&typeof m3Stop==="function"&&typeof m3Dug==="function"){ const D0=m3Dug(batS===0?1:-1,12,3), D=[0.5+D0[0]/BS_MX,0.9+D0[1]/BS_MY], j=men.findIndex(m=>!m.box&&(m.nm===C.sub.nm||m.nm===C.sub.was)), B=j>=0?mpos[j].slice():null, dd=B?bsM(D,B):0, st=B?m3Stop("pr|"+d.seg+"|"+C.i,Math.min(8200,(0.9+dd/5.6)*1000)):-1;
      if(st>=0){ men[j].nm=C.sub.nm; mpos[j]=bsTo(D,B,Math.min(dd,Math.max(0,st-0.25)*5.6)); const p=bsTo(B,D,Math.min(dd,Math.max(0,st-0.5)*3.4)); if(bsM(p,D)>1){ men.push({nm:C.sub.was,p}); mpos.push(p) } SUB={m:C.sub.nm,t:st}; batOn=false; end=`${sur(C.sub.nm)} runs for ${sur(C.sub.was)}`; endInk=ink } }
    if(SUB&&SUB.t<(SUB.m?3.4:9))m3Hint({trot:1,pen:1});
    /* a home run goes on in the dugout: down the whole line of them, a hand from every man on the rail (30 December 2026) */
    if(M3.rec&&!M3.q&&q&&q.o==="hr"&&C.G&&C.k==="pa"&&pj==null&&t>=C.G.tDur-0.25&&typeof m3Stop==="function"){ const st=m3Stop("dug|"+ci,3700); if(st>=0){ const s9=batS===0?1:-1, u=8.6+2.9*st, D=m3Dug(s9,u,4.05); men.length=0; mpos.length=0; men.push({nm:q.nm,p:[0.5+D[0]/BS_MX,0.9+D[1]/BS_MY],fly:1}); mpos.push(men[0].p); m3Hint({cutk:"dug|"+ci,glt5:{s:batS,u,sd:s9}}); if(batOn)batOn=false } }
    /* one hit batsman in fourteen thinks it was meant: he goes toward the mound, the catcher gets in the way, and both dugouts empty. A lot of standing about and pushing, and nobody is thrown out (30 December 2026) */
    if(M3.rec&&!M3.q&&q&&q.o==="hbp"&&C.G&&C.k==="pa"&&pj==null&&t>=1.1&&typeof m3Stop==="function"&&typeof BSU==="function"&&BSU("clr",d.seg,ci,q.nm)<0.072){ const st=m3Stop("clr|"+ci,9000); if(st>=0){ const gx=batS===0?-1:1, V=(x9,z9)=>[0.5+x9/BS_MX,0.9+z9/BS_MY], go9=(p,x9,z9,t0,v)=>{ const D=V(x9,z9), m=bsM(p,D); return m<0.02?D:bsTo(p,D,Math.min(m,Math.max(0,st-t0)*v)) }, KB=CLR9=(CLR9&&CLR9.k===d.seg+"|"+ci)?CLR9:{k:d.seg+"|"+ci,f:fpos.map(p=>p.slice()),m:mpos.map(p=>p.slice())};
      fpos.forEach((p,i)=>{ const c9=i===0?[gx*1.25,-11.6]:i===1?[gx*0.5,-9.7]:[gx*(1.5+0.85*((i-2)%2)),-7.2-0.95*((i-2)>>1)-0.4*(i%2)]; fpos[i]=go9(KB.f[i]||p,c9[0],c9[1],i===0?1.4:i===1?0.45:0.9+0.1*i,i===0?1.6:i===1?4.4:5.2) });
      men.forEach((m,j)=>{ if(!m.nm)return; const b=m.isB||m.nm===q.nm; mpos[j]=go9(KB.m[j]||mpos[j],b?-gx*0.45:-gx*(1.4+0.6*j),b?-9.5:-8.4-j,b?0.3:1.3,b?2.1:4.6); m.p=mpos[j]; m.box=0 });
      m3Hint({cutk:"clr|"+ci,clr:{t:st,b:batS}}); if(st>1.5)M3.hud.push(x=>hlTicker(x,W,H,`${sur(q.nm)} didn't like where that one was: the benches clear`,8+Math.max(10,Math.round(W/44))*1.7+6)) } }
    // draw: the fielders, the runners and the batter with his bat, the ball
    if(M3.rec&&C.G&&C.G.bob&&q&&pj==null&&t>C.G.legs[1][0]&&t<C.G.legs[1][1]+0.34)m3Hint({kn:1});
    { const J=pbDraw.jw; if(J&&J.k===d.seg+"|"+ci&&C.k==="pa")fpos[0]=J.p; else if(J&&(J.seg!==d.seg||ci<J.i||ci>J.i+1))pbDraw.jw=null }
    fpos.forEach((p,i)=>{ const [px,py]=Pp(p[0],p[1]); hlDot(x,px,py,r,dink,"rgba(0,0,0,.6)","",fn&&fn[i]?{num:fn[i][0],sub:fn[i][1]}:null); if(jy9&&(jy9.w===i||jy9.w==="p"&&i===0)){ m3CutTo(); m3Ev("gst",jy9.k+"|"+jy9.g) } if(M3.rec&&M3.men.length&&C.k!=="change"&&C.k!=="pen"&&!visit){ const m9=M3.men[M3.men.length-1]; /* the fielders come down into their ready stance as each pitch is thrown, and a pitcher now and then shakes his catcher off (30 December 2026: they stood straight up through all of it) */ if(i>1&&t>-1.7&&t<0.32)m9.rdy=m3Bump(t,-1.7,-0.75-0.1*(i%3),0.02,0.32)*(i<6?1:0.55); else if(i===0&&batOn&&pt>2.4&&pt<4.7&&typeof BSU==="function")m9.shk=[pt-2.4,BSU("shk",d.seg,ci,pj||0)<0.09?1:0] } if(GB9&&i===GB9.i&&t>GB9.t-0.5&&t<GB9.t)m3Ev("field","gbf|"+d.seg+"|"+ci+"|"+GB9.k); if(C.G&&C.G.bob&&i===C.G.fi&&t>C.G.legs[1][1]-0.08&&t<C.G.legs[1][1]+0.4)m3Ev("field","gbb|"+d.seg+"|"+ci+"|two"); if(C.G&&C.G.dv&&i===C.G.dv.i&&t>C.G.dv.t-0.34&&t<C.G.dv.t+1)m3Ev("bdive","bd|"+d.seg+"|"+ci); if(C.G&&C.G.rb&&i===C.G.rb.i&&t>C.G.rb.t-0.5&&t<C.G.rb.t+1){ m3Ev("wjump","wj|"+d.seg+"|"+ci) } if(C.G&&C.G.os&&i===C.G.os.i&&t>C.G.os.t-0.06&&t<C.G.os.t+0.2)m3Ev("osc","os|"+d.seg+"|"+ci); if(C.G&&C.G.wc&&i===C.G.wc.i&&t>C.G.wc.t-0.06&&t<C.G.wc.t+0.2)m3Ev("wcr","wc|"+d.seg+"|"+ci); if(visit&&(visit[i]||i===0&&tin>visit.in[0]-0.8&&tin<visit.in[1]))m3Pose("hud",Math.atan2((visit[i]?(visit.M[1]-p[1]):(visit.cp[1]-p[1]))*BS_MY,(visit[i]?(visit.M[0]-p[0]):(visit.cp[0]-p[0]))*BS_MX)); if(i===0&&C.k==="pen"&&!(C.gm&&tin/C.w<0.52)||SUB&&SUB.f===i)m3CutTo(); if(i===0&&M3.rec&&M3.men.length)M3.men[M3.men.length-1].mnd=1; if(i===1)m3Catcher(1); if(i===1&&C.k!=="change"&&batOn){ if(back3>=0)m3Pose("mitt",back3+0.001); else m3Pose("mitt") } if(i===0&&C.k!=="change"&&batOn){ const wu=(pt-BS_DW)/BS_WIND; if(C.k!=="po"&&wu>-1.25&&wu<2.2)m3Pose("pitch",Math.max(0,Math.min(1.2,wu)),(wu-1)*BS_WIND) } });
    if(visit){ const [vx,vy]=Pp(visit.cp[0],visit.cp[1]); hlDot(x,vx,vy,r,dink,"rgba(0,0,0,.6)","",{num:40+(strHash("pc|"+ftm)>>>0)%50,sub:""}); if(tin>visit.in[0]&&tin<visit.in[1])m3Pose("hud",Math.atan2((visit.M[1]-visit.cp[1])*BS_MY,(visit.M[0]-visit.cp[0])*BS_MX)) }
    /* between pitches, as a telecast does it: the batter as he steps in, later his face again, the pitcher's or the dugout,
       and back to centre field well before the windup. By the at-bat's hash; the 3D view alone looks at it */
    if(batOn&&C.ps){ const j=pj!=null?pj:C.nPre, h0=strHash(z+"|"+j+"|cut")>>>0, hc=h0%8, rb=on[2]?2:on[1]?1:on[0]?0:-1, cu=j===0?"bat":["bat","arm","dug",rb>=0?"run":"arm"][hc]||null; if(cu&&pt>(j===0?0.25:1.4)&&pt<3.7)m3Hint({cut:cu,cv:(h0>>>5)%3,rb,side:batS===0?1:-1}) }
    if(batOn&&!(ovT!=null&&ovT>-0.35&&ovT<2.2)&&!(C.k==="po"&&pt>BS_DW+0.62))m3Hint({pitch:1}); else if(C.k==="change")m3Hint({chg:1});
    if(C.k==="change"&&M3.rec)men.forEach(m=>{ const q2=Pp(m.p[0],m.p[1]); hlDot(x,q2[0],q2[1],r,ink,"rgba(0,0,0,.6)","",m.o?{num:m.o[0],sub:m.o[1]}:null) });
    if(M3.rec&&q&&C.G&&pj==null&&t>=0&&!batOn&&q.o==="hr"&&!C.G.itp&&bsFlip(q))m3Hint({bdrop:1}); if(M3.rec&&q&&C.G&&pj==null&&t>=0&&!batOn&&typeof BSU==="function"&&bsSaw(q,C.G,C.z||0))m3Hint({bdrop:2}); const trot=M3.rec&&q&&q.o==="hr"&&C.G&&!C.G.itp&&pj==null&&t>C.G.tEnd+0.9; if(trot)m3Hint(C.G.tA&&t>C.G.tA-4.5?{trot:2,tb:batS===0?1.3:0.35}:{trot:1});   // the 3D view: once it is gone, the picture is his, all the way round
    if(M3.rec&&C.k!=="change"){ const st={1:[0,0],3:[0,0]}, G=pj==null&&C.G||null; if(G&&G.bat&&t>=0){ const kb=G.bat.dest>0?bsBatGo(G.bat).k(t):0;
        if(G.tA!=null){ st[1]=kb<1.35?[3,kb/0.55]:[4,1-(kb-1.35)*1.4]; if(kb>1.7)st[3]=kb<3.6?[3,(kb-1.9)/0.6]:[4,1-(kb-3.6)*1.4] }
        else { if(G.bat.dest>1&&kb>0.3&&kb<1.2)st[1]=[1,0]; else if(G.bat.dest===1&&kb>=1&&G.bat.out==null&&t<G.tDur+1.5)st[1]=[4,0];
          (G.run||[]).concat(G.bat.dest>1?[{from:0,dest:G.bat.dest,b:1}]:[]).forEach(R0=>{ if(R0.hold||R0.from>=3)return; const k=R0.b?kb:bsGoK(R0,R0.dest,t); if(R0.dest===4&&k>1.7&&k<3.25)st[3]=[1,0]; else if(R0.dest===3&&k>2.2&&st[3][0]!==1&&t<G.tDur+1)st[3]=[k<3||t<(R0.b?bsBatGo(G.bat).at(3):bsBaseAt(R0,3))+0.7?2:4,0] }) } }
      bsCo(x,Pp,r,ink,btm,st) }
    if(C.k!=="change")men.forEach((m,j)=>{ const [rx,ry]=Pp(mpos[j][0],mpos[j][1]);
      if(m.box&&m.nm&&!M3.rec){ // the bat: back over the shoulder, through the zone on a swing
        const a0=-2.2, a1=0.35, ang=swing==null?a0:hlLerp(a0,a1,swing), L=r*2.9, hx=rx+r*0.6, hy=ry-r*0.25, ex=hx+Math.cos(ang)*L, ey=hy+Math.sin(ang)*L;
        x.save(); x.lineCap="round"; x.strokeStyle="rgba(0,0,0,.55)"; x.lineWidth=Math.max(3,r*0.5); x.beginPath(); x.moveTo(hx,hy); x.lineTo(ex,ey); x.stroke();
        x.strokeStyle="#D9B27A"; x.lineWidth=Math.max(2,r*0.34); x.beginPath(); x.moveTo(hx,hy); x.lineTo(ex,ey); x.stroke(); x.restore() }
      if(m.nm)hlDot(x,rx,ry,r,ink,"rgba(0,0,0,.6)","",{num:noOf(m.nm),sub:sur(m.nm)}); m3Lid(); if(SUB&&SUB.m===m.nm)m3CutTo(); if(m.fly&&M3.men.length)M3.men[M3.men.length-1].rdy=1; if(m.sl)m3Ev("slide","sl|"+d.seg+"|"+ci+"|"+m.nm+(q&&(q.dp||q.o==="out"&&!q.sf)?"|f":typeof BSU==="function"&&(C.k==="po"||pj!=null||C.k!=="pa"&&BSU("hf",m.nm)<0.62||BSU("hf",m.nm)<0.4)?"|hf":"")); if(jy9&&jy9.w==="b"&&(m.isB||q&&m.nm===q.nm)){ m3CutTo(); m3Ev("gst",jy9.k+"|"+jy9.g) } if(m.isB&&trot){ m3CutTo(); if(m.greet==null)m3Pose("hrj",0) } if(m.greet!=null){ m3Pose(m.me?"greeted":"greet",m.greet); m3Hint({greet:batS===0?1:-1}) } if(m.box&&m.nm)m3Pose("bat",swing||0,batSec) });
    /* round 114 (Ian: batter and pitcher cards): in the full match too, while the batter is in the box: his day so far and
       his season, and the pitcher's season. The same cards as the highlights' (bsCards). */
    if(C.k==="pa"&&q&&batOn&&q.nm&&W>=360){ const RW=(()=>{ try{ return bsRows(live) }catch(er){ return {} } })();
      const bp=bsPlayer(btm,q.nm), bl=bp&&bp.st2;
      const pp=pn&&pn!=="bullpen"?bsPlayer(ftm,pn):null, pl2=pp&&pp.st2;
      const tk0=d.seg+"|"+C.i, TK=pbDraw.tk&&pbDraw.tk.k===tk0?pbDraw.tk:(pbDraw.tk={k:tk0,t:bsTake(d,C.i,q.nm,q.s),w:bsWarm(d,C.i,q.s,q.p)});
      bsCards(x,W,H,{cap:TK.t.n>2?` \u00b7 HAS TAKEN ${TK.t.t} OF ${TK.t.n}`:"",nm:sur(q.nm),day:bsBatDay(RW[btm+"|"+q.nm]),line:bsSeasonBat(bl,RW[btm+"|"+q.nm])},
        {cap:pn&&pn!=="bullpen"&&pbDraw.pcK===d.seg+"|"+pn&&pbDraw.pc>0?` \u00b7 ${pbDraw.pc} PITCH${pbDraw.pc===1?"":"ES"}`:"",warm:TK.w?sur(TK.w):"",nm:pn==="bullpen"?"Bullpen":sur(pn),day:bsPitDay(RW[ftm+"|P|"+(q.p||"")]),line:(pl2&&pl2.ip)||pp?bsSeasonPit(pl2,RW[ftm+"|P|"+(q.p||"")],false):"In relief"},ink,dink) }
    if(ball){ const [qx,qy]=Pp(ball[0],ball[1]); hlBall(x,qx,qy,r*0.55,lift*H,null,{ring:"#C8102E"}) }
    // the pitcher's count, as a manager watches it (every pitch he has thrown this game as shown)
    let pcTxt=""; if((typeof ENGINE_V==="undefined"||ENGINE_V>=22)&&pn&&pn!=="bullpen"&&q){ const cnt=(dd,upto)=>{ let k=0; (dd.pl||[]).forEach((qq,ii)=>{ if(ii>=upto||!qq||qq.t!=="pa"||qq.ibb||qq.p!==q.p||qq.s!==batS)return; k+=bsPitches(qq,strHash("bs|"+dd.seg+"|"+ii+"|"+(qq.nm||""))).length }); return k };
      let tot=0; const di0=live.drives.indexOf(d); live.drives.slice(0,di0<0?live.drives.length:di0).forEach(dd=>{ tot+=cnt(dd,1e9) }); tot+=cnt(d,C.i);
      if(C.ps&&C.k!=="change")tot+=pbDraw._thrown||0;
      pcTxt=` · ${sur(pn)} ${tot}p`; pbDraw.pc=tot; pbDraw.pcK=d.seg+"|"+pn }
    const clock=`${half==="Top"?"▲":"▼"}${inn} · ${outs} out${pcTxt}`;
    if(M3.rec){ const [cb,cs]=batOn&&C.ps?bsCount(C.ps,Math.min(pbDraw._thrown||0,C.nPre)):[0,0]; hlBug(x,W,H,{home:g.home,away:g.away,hs:hs,as:as,hk:kits[0],ak:kits[1],clock:`${half==="Top"?"▲":"▼"}${inn}`,bs:{on:on.map(v=>!!v),outs,cnt:batOn&&C.ps?cb+"-"+cs:""}}); if(!batOn)hlTicker(x,W,H,top,8.01); else if(typeof voxHear==="function")M3.hud.push(()=>voxHear("T",top)) }   /* the count is in the bug and the pitch beside it; the commentator calls it as it changes there */
    else { hlBug(x,W,H,{home:g.home,away:g.away,hs:hs,as:as,hk:kits[0],ak:kits[1],clock:clock}); hlTicker(x,W,H,top,8.01) }
    if(end&&q&&typeof crMo==="function"){ const s9=q.s, o=q.o, kk=d.seg+"|"+ci+"|"+end, cm=(w,s,x)=>crMo(w,s,kk,x), rn=q.runs||0; if(q.t==="sb")cm("good",s9); else if(end==="Rundown!"){} else if(q.t==="cs"||q.t==="po")cm("gem",1-s9); else if(q.t==="wp"||q.t==="pb"||q.t==="bk")cm(rn?"run":"nice",s9,0.8); else if(q.t==="pa"||o){ if(o==="k")cm("k",1-s9); else if(o==="bb")cm("walk",s9,rn?1.8:1); else if(o==="hbp")cm("hurt",s9,1.3); else if(o==="hr")cm("hr",s9); else if(/^s[123]$/.test(o))cm(rn?"run":"hit",s9,(o==="s1"?0.9:1.2)*(rn>1?1.1:1)); else if(o==="e1")cm(rn?"run":"nice",s9,0.9); else if(q.dp)cm("gem",1-s9); else if(q.sf)cm("run",s9,0.8); else if(C.G&&(C.G.dv||C.G.rb||C.G.os||C.G.wc))cm("gem",1-s9,1.2) /* a catch like that brings the house down (Ian, 31 December 2026) */; else cm("out",1-s9) } }
    /* 60.97: the challenge, as the majors show it: the zone, and the ball coming in to where it crossed. By the clock on the wall, so no speed hurries it */
    if(q&&q.ab&&C.ps){ const wp=bsWarp(it), T0=C.at+(q.ab.i-fs9)*PS_S+BS_DW+BS_WIND+1.1, P=wp.P; let b=1; while(b<P.length-1&&P[b][1]<T0)b++; const a=b-1, n=P[b][1]-P[a][1], u0=P[a][0]+(n>0?(P[b][0]-P[a][0])*Math.max(0,Math.min(1,(T0-P[a][1])/n)):0), age=(f*wp.u-u0)/Math.max(1e-6,wp.u)*PB.ms/1000; /* the picture waits for it: the next man was up before the answer was on the board (Ian, 31 December 2026: "After a call challenge i didn't see the result"). And nothing under the picture says how it ended first */
      const hs9=M3.rec&&age>0&&age<1.4&&typeof m3Stop==="function"?m3Stop("abs|"+ci,4600):-1, a9=hs9>=0?hs9:C._abs?9:age; if(hs9>=0)C._abs=1; if(a9<1.9)end=null; if(a9>0&&a9<4.2){ if(M3.rec)M3.hud.push(q2=>absDraw(q2,W,H,q,a9)); else absDraw(x,W,H,q,a9) } }
    if(end){ const k2=ci+"|"+end; if(pbDraw._b!==k2){ pbDraw._b=k2; pbDraw._b0=mNow() } hlBanner(x,W,H,end,endInk&&endInk!=="#fff"?{fill:endInk}:null,Math.max(0,(mNow()-pbDraw._b0)/1200)) }
    // round 111 (Ian: a play by play in every sport, synced): each at-bat once it's decided, steals as they happen
    if(typeof m3Cue==="function"&&q&&q.o==="hr"&&C.G&&!C.G.itp&&pj==null){ if(!C.nm)C.nm=sur(q.nm); C._m3full=1; m3Cue(C,t>=0,t>=C.G.tEnd+4.8) }   // the 3D view: a home run again from beside the batter
    /* 26 December 2026: only home runs came round again. A catch off his feet, a double play, a run that beats the throw home or doesn't by a step, and a third strike that leaves men on second or third: once, never within 25 seconds of the last.
       What is chosen and where from is settled when the ball is dead, so nothing is given away */
    if(M3.rec&&typeof m3Cue==="function"&&C.k==="pa"&&q&&(q.o!=="hr"||C.G&&C.G.itp)&&C.G&&pj==null&&t>=0){ const G=C.G, id="rp|"+d.seg+"|"+ci; let z=C._rp9&&C._rp9.id===id?C._rp9:null;
      if(!z){ const Lz=G.legs[G.legs.length-1], tH=q.sf||G.tS?Math.max(-1,...bsRn(G,q).filter(r=>!r.hold&&r.dest===4).map(r=>bsBaseAt(r,4))):-1, hm=!G.dv&&tH>0&&Lz&&bsM(Lz[3],MITT)<1.5&&Math.abs(Lz[1]-tH)<0.9, k3=q.o==="k"&&q.outs>=3&&(on[1]||on[2]), dp=!!q.dp&&G.kind==="gb"&&G.fi!=null, w=G.dv||G.rb?bsXY((G.dv||G.rb).p):null, sc=hm&&bsRn(G,q).find(r=>r.dest===4&&Math.abs(bsBaseAt(r,4)-tH)<0.05), dvr=G.dv||G.rb, nm=dvr?fn&&fn[dvr.i]&&fn[dvr.i][1]:hm?sc&&sur(sc.nm):k3?sur(q.p):dp?fn&&fn[G.fi]&&fn[G.fi][1]:"", ok=!!(dvr||hm||k3||dp)&&(!!G.rb||HLK.now/1000-(M3.nrT==null?-99:M3.nrT)>25);
        z={id,ok,_nr:1,one:1,nm:nm||"",ink:hm?ink:dink,at:dvr?dvr.t:hm?Math.max(tH,Lz[1]):dp?G.tEnd:0,win:dvr?[2.3,1.6]:hm?[2.4,1.1]:dp?[2.5,0.7]:[1.1,1.3],fx:dvr?{k:"dv",x:w[0],z:-w[1]}:hm?{k:"hm"}:dp?{k:"dp"}:null}; Object.defineProperty(C,"_rp9",{value:z,writable:true,configurable:true,enumerable:false}) }
      if(z.ok)m3Cue(z,t>=z.at,t>=z.at+(z.fx?1.9:1.6)) }
    if(typeof hlFeedTick==="function")hlFeedTick(()=>{ const out=[]; it.P.forEach((C2,j)=>{ const q2=C2.q; if(!q2)return; const tE=C2.G?C2.at+C2.tc+C2.G.tEnd:C2.at+C2.w-2; if(tE>T)return;
      const tx=C2.G?bsEndText(q2,C2.G,C2,d):q2.t==="sb"||q2.t==="cs"?bsStl(q2):q2.t==="wp"?`Wild pitch: ${sur(q2.p)}${q2.runs?", "+sur(q2.nm)+" scores":""}`:q2.t==="pb"?`Passed ball: ${sur(q2.c)}${q2.runs?", "+sur(q2.nm)+" scores":""}`:q2.t==="po"?bsStl(q2):q2.t==="bk"?bsBk(q2):""; if(!tx)return; const sd=q2.s===0?"home":"away";
      out.push({k:d.seg+"|"+(PB.from||0)+"|"+C2.i,m:`${q2.s===0?"▼":"▲"}${(d.seg||0)+1}`,team:g[sd],text:tx,big:q2.o==="hr"?"hr":q2.runs?"run":null}) }); return out });
    // the page follows: the score, the half and the outs; the hits so far as shown
    const HIT={s1:1,s2:1,s3:1,hr:1}, di=live.drives.indexOf(d), pd=di>0?live.drives[di-1]:di<0&&live.drives.length?live.drives[live.drives.length-1]:null, hh=pd&&pd.hits?pd.hits.slice():[0,0];
    for(let i=0;i<C.i;i++){ const qq=d.pl[i]; if(qq&&qq.t==="pa"&&HIT[qq.o])hh[qq.s]++ } if(q&&C.k==="pa"&&C.G&&pj==null&&t>=C.G.tEnd&&HIT[q.o])hh[q.s]++; if(bsErrV()){ while(hh.length<4)hh.push(0); for(let i=0;i<C.i;i++){ const qq=d.pl[i]; if(qq&&qq.o==="e1")hh[3-qq.s]++ } if(q&&C.k==="pa"&&C.G&&pj==null&&t>=C.G.tEnd&&q.o==="e1")hh[3-q.s]++ } PB.hits=hh;
    const head=`${half==="Top"?"Top":"Bottom"} of the ${ordw(inn)}, ${outs} out`, k2=hs+"|"+as+"|"+head+"|"+hh.join(",");
    if(k2!==pbKey){ const was=pbKey, H0=live.hold; pbKey=k2; hlPage(()=>{ if(live&&live.hold&&live.hold===H0){ const runUp=live.hold.h!==hs||live.hold.a!==as; live.hold.h=hs; live.hold.a=as; live.hold.clock=head; live.hold.hits=hh;
        if(runUp&&was&&typeof sfx==="function"){ const mine=(bat==="home")===(g.home===S.myTeam); sfx(mine?(q&&q.o==="hr"?"hr":"run"):"against",1) } }
      setTimeout(()=>{ if(live&&live.pb&&typeof render==="function")render() },0) }) }
  }
  /* The first-base and third-base coaches (28 December 2026, Ian: "It's good to have the coach there but they shouldn't hit unless the coach gives him a pat on the back"): baseball had none on
     the field. In the full uniform and a helmet, as they are, each in his box in foul ground: hands on his knees for the pitch, the arm going round to send a man home, both hands up to hold
     him, and on a home run a step up to the line for a slap of hands as he comes by. st: {1:[what he is doing, how far he has come up to the line],3:[...]}. The 3D view only */
  const BCO_N={}, BS_GR=[[1.05,0.6],[0.35,1.45],[1.95,0.25],[1.5,1.5]]; /* where his team-mates wait for him: behind the plate on their own side. The first of them stood on the line from third, half a metre from the middle of him as he came in */
  function bsCo(x,P,r,ink,tm,st){ if(!M3.rec||M3.oldBC)return; const N=BCO_N[tm]||(BCO_N[tm]=(()=>{ const R=(typeof SEA!=="undefined"&&SEA&&SEA.roster&&SEA.roster[tm])||[], had=new Set(R.map((_,i)=>shirtNo(tm,i))), h=strHash("bco|"+tm)>>>0, o=[]; for(let i=0;i<40&&o.length<2;i++){ const n=60+(h+i*7)%39; if(!had.has(n)&&!o.includes(n))o.push(n) } return o })());
    [1,3].forEach((b,i)=>{ const s=b===1?1:-1, [m,w]=st&&st[b]||[0,0], bx=(BASES[b][0]-0.5)*BS_MX, bz=(BASES[b][1]-0.9)*BS_MY, l=Math.hypot(bx,bz), d=[bx/l,bz/l], n=[-s*d[1],s*d[0]], u=hlEase(Math.max(0,Math.min(1,w))), back=hlLerp(2.3,b===1?1.5:2.7,u), out=hlLerp(5.2,1.02,u), X=bx-d[0]*back+n[0]*out, Z=bz-d[1]*back+n[1]*out, q=P(0.5+X/BS_MX,0.9+Z/BS_MY);
      hlDot(x,q[0],q[1],r,ink,"rgba(0,0,0,.6)","",{num:N[i],sub:""}); m3Lid(); m3Pose("bco",m,b) }) }
  function idle(x,W,H){ if(typeof live!=="undefined"&&live&&live.pb&&live.pb.d&&!live.done){ pbDraw(x,W,H); return } }   // round 67: otherwise nothing to say until something happens (Ian)
  function frame(x,W,H,c,t){
    const P=(a,b)=>[a*W,b*H], ink=c.inks[c.side==="home"?0:1], dink=c.inks[c.side==="home"?1:0], r=Math.max(5,W/85);
    // the fielders: nine of them in their places, the pitcher on the mound
    const F=F0;
    const bases=[[0.5,0.9],[0.62,0.72],[0.5,0.54],[0.38,0.72],[0.5,0.9]];
    const along=(k)=>{ const f=Math.max(0,Math.min(4,k)), i=Math.min(3,Math.floor(f)), s=f-i; return [hlLerp(bases[i][0],bases[i+1][0],s),hlLerp(bases[i][1],bases[i+1][1],s)] };
    const tp=0.18, tl=c.reveal;
    // the game's last out plays as the out it was: a strikeout, a fly caught, a grounder thrown to first, a double play
    const K=c.kind==="end"?({k:"kk",dp:"dp",fly:"fo",gb:"go"}[c.how]||"go"):c.kind;
    const flight=K==="hr"||K==="hit"||K==="sf"||K==="fo";
    const fi=c.land[0]<0.4?6:c.land[0]>0.6?8:7, gbTo=c.land[0]<0.45?(c.land[0]<0.4?5:4):3;
    // round 70: the fielder runs the ball down and throws it in (Ian: "they keep running to the ball and throw it")
    const tGet=K==="hit"?tl+0.07:tl, roll=K==="hit"?[c.land[0]+(c.land[0]-HOME[0])*0.06,c.land[1]+(c.land[1]-HOME[1])*0.06]:c.land;
    const wallAt=[HOME[0]+(c.land[0]-HOME[0])*0.86,HOME[1]+(c.land[1]-HOME[1])*0.86];
    const throwTo=K==="sf"?[0.5,0.89]:bases[2];
    const ballAt=tt=>{ tt=Math.max(0,tt); const mound=[0.5,0.72], plate=[0.5,0.905], mitt=[0.5,0.93];
      if(tt<tp)return [mound[0],hlLerp(mound[1],plate[1],tt/tp),0];
      if(flight){ if(tt<tl){ const s=(tt-tp)/(tl-tp); return [hlLerp(HOME[0],c.land[0],s),hlLerp(HOME[1],c.land[1],s),Math.sin(s*Math.PI)*(c.arc||0.05)] }
        if(K==="hr")return [c.land[0],c.land[1],0];
        if(tt<tGet){ const s=(tt-tl)/(tGet-tl); return [hlLerp(c.land[0],roll[0],s),hlLerp(c.land[1],roll[1],s),Math.abs(Math.sin(s*Math.PI*2))*0.008*(1-s)] }
        const s=Math.min(1,(tt-tGet-0.03)/0.16); if(s<=0)return [roll[0],roll[1],0];
        return [hlLerp(roll[0],throwTo[0],s),hlLerp(roll[1],throwTo[1],s),Math.sin(s*Math.PI)*0.03] }
      if(K==="kk"){ const s=Math.min(1,(tt-tp)/(tl-tp)); return [0.5,hlLerp(plate[1],mitt[1],s),0] }
      if(K==="cs"){ if(tt<tp+0.08)return [0.5,hlLerp(plate[1],mitt[1],(tt-tp)/0.08),0]; const s=Math.min(1,(tt-tp-0.08)/(tl-tp-0.08)); return [hlLerp(0.5,bases[2][0],s),hlLerp(mitt[1],bases[2][1],s),Math.sin(s*Math.PI)*0.02] }
      if(K==="go"){ const fd=F[gbTo], g1=0.42; if(tt<g1){ const s=(tt-tp)/(g1-tp); return [hlLerp(HOME[0],fd[0],s),hlLerp(HOME[1],fd[1],s),0] }
        const s=Math.min(1,(tt-g1-0.03)/(tl-g1-0.03)); if(s<=0)return [fd[0],fd[1],0]; return [hlLerp(fd[0],bases[1][0],s),hlLerp(fd[1],bases[1][1],s),Math.sin(s*Math.PI)*0.015] }
      // a double play: the grounder, the flip to second, the throw to first
      const fd=F[c.dpTo], g1=0.4, g2=0.53;
      if(tt<g1){ const s=(tt-tp)/(g1-tp); return [hlLerp(HOME[0],fd[0],s),hlLerp(HOME[1],fd[1],s),0] }
      if(tt<g2){ const s=(tt-g1)/(g2-g1); return [hlLerp(fd[0],bases[2][0],s),hlLerp(fd[1],bases[2][1],s),0] }
      const s=Math.min(1,(tt-g2)/(tl-g2)); return [hlLerp(bases[2][0],bases[1][0],s),hlLerp(bases[2][1],bases[1][1],s),Math.sin(s*Math.PI)*0.015] };
    const [bx,by,z]=ballAt(t);
    // the fielders
    const goal=K==="hr"?wallAt:K==="hit"?roll:[Math.max(0.08,Math.min(0.92,c.land[0])),Math.max(0.06,c.land[1])];
    const chase=flight&&t>tp?Math.min(1,(t-tp)/((K==="hit"?tGet:tl)-tp)):0;
    F.forEach((p,i)=>{ let q=p;
      if(flight&&i===fi)q=[hlLerp(p[0],goal[0],hlEase(chase)),hlLerp(p[1],goal[1],hlEase(chase))];
      if((K==="dp"&&i===(c.dpTo===4?3:4))||(K==="cs"&&i===4)||(flight&&K!=="hr"&&i===(c.land[0]<0.5?4:3))){ const s=Math.min(1,Math.max(0,(t-tp)/0.25)); q=[hlLerp(p[0],bases[2][0],s),hlLerp(p[1],bases[2][1]+0.01,s)] }
      if((K==="dp"||K==="go")&&i===2){ const s=Math.min(1,Math.max(0,(t-tp)/0.3)); q=[hlLerp(p[0],bases[1][0]-0.01,s),hlLerp(p[1],bases[1][1],s)] }
      if(K==="go"&&i===gbTo){ const s=Math.min(1,Math.max(0,(t-tp)/(0.42-tp))); q=[hlLerp(p[0],p[0]+(HOME[0]-p[0])*0.12,s),hlLerp(p[1],p[1]+(HOME[1]-p[1])*0.12,s)] }
      if(K==="sf"&&i===1&&t>tl)q=[0.5,hlLerp(0.95,0.91,Math.min(1,(t-tl)/0.1))];
      const [px,py]=P(q[0],q[1]); hlDot(x,px,py,r,dink,"rgba(0,0,0,.6)","",c.fn&&c.fn[i]?{num:c.fn[i][0],sub:c.fn[i][1]}:null); if(i===1&&(t<tp+0.03||K==="kk"))m3Pose("mitt"); if(i===0&&t<tp*0.5)m3Pose("pitch",0.85+t/tp*0.7) });
    if(t<tp+0.02||K==="kk")m3Hint({pitch:1,fly:[Math.min(1,t/tp),0.06,0.92,0,0].concat(K==="kk"||K==="cs"?[]:[-0.36])}); if(K==="hr"&&t>tp)m3Hint({hr:[(t-tp)/(tl-tp),c.ft||395]});
    // the batter and the runners, by name (round 70)
    const after=Math.max(0,(t-tp)/(1-tp)), hitN=c.e.hit||1;
    const trot=M3.rec&&K==="hr"&&t>tl+0.07, el3=M3.rec&&K==="hr"&&c.dur?Math.max(0,t-tp)*c.dur/1000+(M3.rp&&M3.rp.cel?M3.rp.el/1000:0):null;
    /* hm: seconds since the picture went to him coming home from third (the clip waits for it, m3Cue); he touches the plate at hA */
    const hR=M3.rec&&K==="hr"&&c._hj!=null&&t>0.9?(M3.rp&&M3.rp.cel?M3.rp.el/1000-c._hj:99):-1, hm=hR>=0?hR:null, hA=3.6, gs=c.side==="home"?1:-1; if(trot&&!(hm>hA+2.4))m3Hint(hm!=null?{trot:2,tb:gs>0?1.3:0.35,reel:"hrh|"+c.inn+"|"+c.nm}:{trot:1});
    let bRun=hm!=null?Math.min(4,4-(hA-hm)*4.8/27.4):el3!=null?Math.min(4,el3*6.2/27.4):K==="hr"?after*4:K==="hit"?after*Math.min(3,hitN):K==="sf"||K==="fo"?Math.min(0.7,after*1.4):K==="dp"||K==="go"?Math.min(0.95,after*1.3):0;
    const [bxp,byp]=P(...(q0=>{ if(!(hm>hA))return q0; const u=Math.min(0.36,(hm-hA)*0.9), v=BS_GR[0]; return [q0[0]+gs*v[0]/BS_MX*u,q0[1]+v[1]/BS_MY*u] })(along(bRun))); if(!(hm>hA+2.4)){ hlDot(x,bxp,byp,r,ink,"rgba(0,0,0,.6)",t>=tl&&c.kind!=="end"?c.nm:"",c.bno!=null?{num:c.bno,sub:c.nm}:{sub:c.nm}); m3Lid(); if(trot){ m3CutTo(); m3Pose("hrj",0) } if(hm>=hA)m3Pose("greeted",hm-hA) } if(hm!=null&&hm<hA+2.4){ const w=[c.od].concat((on0=>on0?[2,1,0].map(i=>on0[i]).filter(Boolean):[])(c.on)).filter(Boolean).slice(0,4); m3Hint({greet:gs}); w.forEach((nm,i)=>{ const v=BS_GR[i], [gx,gy]=P(0.5+gs*v[0]/BS_MX,0.9+v[1]/BS_MY); const sn=String(nm).split(" ").slice(-1)[0], R=(SEA.roster&&SEA.roster[c.tm])||[], ri=R.findIndex(p=>p&&(p.n===nm||nm===sn&&String(p.n).split(" ").slice(-1)[0]===sn)); hlDot(x,gx,gy,r,ink,"rgba(0,0,0,.6)","",ri>=0?{num:shirtNo(c.tm,ri),sub:sn}:{sub:sn}); m3Lid(); m3Pose("greet",hm-hA) }) } if(bRun<0.02)m3Pose("bat",Math.max(0,(t-tp*0.55)/(tp*0.45)),[(typeof hlClipMs==="function"&&c.dur?hlClipMs(c,tp,t):(t-tp)*(c.base||6000))/1000,1]); /* in seconds: as a part of the clip his swing came a sixth as fast up to the ball, and his stride and the turn of his hips were never seen (25 December 2026) */
    const runAt=(start,k,nm)=>{ const v=Math.min(4,start+k); if(v>=4)return; const [rx,ry]=P(...along(v)); hlDot(x,rx,ry,r,ink,"rgba(0,0,0,.6)","",nm?{sub:nm}:null); m3Lid() };
    const on=c.on&&c.on.length===3?c.on:null;
    if(M3.rec){ const st={1:[0,0],3:[0,0]}, up=on?[2,1].filter(i=>on[i]).length:c.runners||0; if(K==="hr"&&t>tl){ st[1]=bRun<1.35?[3,bRun/0.55]:[4,1-(bRun-1.35)*1.4]; if(bRun>1.7)st[3]=bRun<3.6?[3,(bRun-1.9)/0.6]:[4,0] } else if(K==="hit"&&after>0){ st[1]=hitN>1&&bRun>0.3&&bRun<1.2?[1,0]:bRun>=1?[4,0]:[0,0]; if(up&&after>0.15&&after<0.8)st[3]=[1,0]; else if(hitN===3&&bRun>2.2)st[3]=[2,0] } bsCo(x,P,r,ink,c.tm,st) }
    if(on){ // the men who were on: the leading ones score, the rest move up behind them
      const occ=[2,1,0].filter(i=>on[i]), scoring=K==="hr"?occ.length:K==="hit"?Math.min(occ.length,c.n):K==="sf"?1:0;
      let cap=K==="hit"?Math.min(3,hitN)-1:3;   // the batter's base, a runner stays ahead of it
      occ.forEach((i,k)=>{ const st=i+1; let fin=st;
        if(k<scoring)fin=4; else if(K==="hit"){ fin=Math.min(3,st+hitN); cap=Math.max(cap,0) }
        else if(K==="dp"&&i===0)fin=1.95; else if(K==="cs"&&i===0)fin=2;
        const sp=K==="cs"?Math.min(1,Math.max(0,(t-tp+0.05)/(tl-tp+0.03))):K==="sf"?(t<tl?0:Math.min(1,(t-tl)/(1-tl)*1.1)):Math.min(1,after*1.3);
        const lead=K==="kk"||K==="go"||K==="fo"?0.06:0;
        runAt(st,(fin-st)*sp+lead,on[i]) }) }
    else if(K==="hr"||K==="hit")for(let k=0;k<Math.min(3,c.runners);k++)runAt(3-k,bRun,"");
    else if(K==="sf")runAt(3,t<tl?0.08:Math.min(1,(t-tl)/(1-tl)*1.1),"");
    else if(K==="kk")for(let k=0;k<c.runners;k++)runAt(1+k,0.06,"");
    else if(K==="dp")runAt(1,Math.min(0.95,after*1.2),"");
    else if(K==="cs")runAt(1,Math.min(1,Math.max(0,(t-tp+0.05)/(tl-tp+0.03))),"");
    const tr=[]; for(let q=8;q>=1;q--){ const b=ballAt(t-q*0.012); const pp=P(b[0],b[1]); tr.push([pp[0],pp[1]-b[2]*H]) }
    const [qx,qy]=P(bx,by); hlBall(x,qx,qy,r*0.55,z*H,t>tp?tr:null,{ring:"#C8102E"});
    // the man at the plate and the man on the mound, low down either side (round 70: Ian)
    if(c.panels&&!trot)bsCards(x,W,H,c.panels.bat,c.panels.pit,ink,dink);
    // the inning only, until it's done: the result waits for the ball (round 67)
    const onTxt=on?(()=>{ const b=[0,1,2].filter(i=>on[i]).map(i=>["1st","2nd","3rd"][i]); return !b.length?"bases empty":b.length===3?"bases loaded":(b.length===1?"runner on ":"runners on ")+b.join(" and ") })():"";
    const top=c.kind==="end"?`${c.half} ${ordw(c.inn)} · ${c.outs} out · ${onTxt}${c.gap?` · down ${c.gap}`:" · tied"}`
      :`${M3.rec?c.half+" ":""}${ordw(c.inn)}${K==="kk"?" · "+(M3.rec&&onTxt?onTxt:"runners on"):""}`;
    /* the picture's strip in a highlight says the inning, the outs and who is on, as it does in the full match (Instinct, 24 December) */
    if(M3.rec)m3Hint({bs:{ck:(c.half==="Top"?"\u25B2":"\u25BC")+c.inn,on:t<tl&&on?on.map(v=>!!v):null,outs:c.outs}});
    const HITS=["","single","double","triple"];
    const end=t<tl?null:c.kind==="end"?(K==="kk"?"STRIKE THREE! Ballgame":K==="fo"?"CAUGHT! Ballgame":K==="dp"?"DOUBLE PLAY! Ballgame":"OUT AT FIRST! Ballgame")
      :K==="hr"?(c.n===4?`GRAND SLAM! ${c.nm}${c.ft?` · ${c.ft} ft`:""}`:`HOME RUN! ${c.nm}${c.ft?` · ${c.ft} ft`:""}`)
      :K==="hit"?`${c.nm}: ${HITS[c.e.hit||1]}, ${c.n} in`:K==="sf"?"Caught at the wall! The run scores"
      :K==="kk"?`STRIKE THREE! ${c.runners} left on`:K==="dp"?"DOUBLE PLAY!":K==="cs"?"CAUGHT STEALING!":null;
    if(end&&typeof crMo==="function"){ const s9=c.side==="home"?0:1, kk=(c.f||"")+"|"+c.inn+c.half+"|"+end; if(c.kind==="end")crMo("win",1-s9,kk); else crMo(K==="hr"?"hr":K==="hit"||K==="sf"?"run":K==="kk"?"k":"gem",K==="hr"||K==="hit"||K==="sf"?s9:1-s9,kk,K==="kk"?1.4:1) }
    hlCaption(x,W,H,top,end,K==="dp"||K==="kk"||K==="cs"||c.kind==="end"?dink:ink);
  }
  /* the crowd at the moment the run crosses (round 70: Ian, a celebration for your home runs, a smaller one for a run) */
  function sound(c){ if(!c.after||typeof sfx!=="function")return false; const mine=(c.side==="home")===(live&&live.g.home===S.myTeam);
    sfx(mine?(c.kind==="hr"?"hr":"run"):"against",1); return true }

  // round 72: the header says the inning a clip shows ("After the 1st" stayed up through the 2nd's home run)
  const headClock=c=>c&&c.inn&&c.half?`${c.half} of the ${ordw(c.inn)}`:null;
  /* round 111: live player stats from the log, as far as the screen has shown: each batter's hits and at-bats, homers, runs batted in, walks */
  const lsOut=(rows,key,line)=>{ const T={}; Object.values(rows).forEach(r=>{ (T[r.tm]=T[r.tm]||[]).push(r) }); Object.keys(T).forEach(tm=>{ T[tm]=T[tm].sort(key).map(r=>({nm:r.nm,r,line:line(r)})).filter(r=>r.line) }); return T };
  function liveStats(L){ const g=L.g, rows=bsRows(L);
    const TT={}; [g.home,g.away].forEach(tm=>{ const R=Object.values(rows).filter(r=>r.tm===tm&&!r.pit), P=Object.values(rows).filter(r=>r.tm===tm&&r.pit), s=(A,k)=>A.reduce((t,r)=>t+(r[k]||0),0);
      TT[tm]=[["Hits",s(R,"h")],["Home runs",s(R,"hr")],["Walks",s(R,"bb")],["Strikeouts (pitchers)",s(P,"k")]] });   // round 121: team totals
    const T=lsOut(rows,(a,b)=>(b.pit||0)-(a.pit||0)||(a.pit?b.outs-a.outs:b.h-a.h||b.rbi-a.rbi||b.bb-a.bb),r=>r.pit?"P: "+bsPitLine(r):r.ab+r.bb?bsBatLine(r):""); T.__team=TT; return T }
  return {ballAt:bsBallAt, geoms:d=>pbItems(d,0).P.filter(C=>C.G).map(C=>({q:C.q,G:C.G})), park:{at:(px,py)=>bsXY([px,py]),pt:bsPt,wall:bsWall,seats:bsSeats,wallH:bsWallH,fence:bsParkFence,id:()=>bsPark().P.plain?"":BSP.g.home,open:()=>bsPark().P.o||0,beyond:bsParkBeyond,floor:BS_FLR}, liveStats, bsRows, bsShownPA, bsPitches, bsLocP, bsWhen:(PB,k,o)=>{ const it=pbItems(PB.d,PB.from||0,PB.to), w=bsWarp(it), C=it.P.find(c=>c.i===k&&(!o||c.k===o)); if(!C)return 0; const T=C.at+(o?0:Math.max(0,C.w-14)), P=w.P; let b=1; while(b<P.length-1&&P[b][1]<T)b++; return P[b-1][0]/Math.max(1e-6,w.u)*PB.ms },   /* when a play of the inning comes up, in milliseconds (the checks jump to it) */ bsWarm, bsTake, bsBatDay, bsSeasonBat, sfOf:()=>F.kind, drawPos:()=>pbDraw.pos||null, reveal:0.72, collapseIdle:true, ambient:true, m3:"baseball", field9:()=>[[0.5,0.72],[0.5,0.95],[0.6,0.66],[0.56,0.6],[0.44,0.6],[0.4,0.66],[0.25,0.38],[0.5,0.25],[0.75,0.38]], aspect:0.62, clips, pitch, idle, frame, sound, headClock, playback, gameAt:el=>{ const P=live.pb; return bsAtT(pbItems(P.d,P.from||0,P.to),el/Math.max(1,P.ms)) }, allLabel:"Every big hit", fullLabel:"Full game", goalsLabel:"Big home runs", bsPitches, bsCount};
})();
