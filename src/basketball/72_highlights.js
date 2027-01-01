/* Basketball's highlights (round 51, core 97_highlights): a stretch's big basket from the engine's event (a three, an
   and-one inside), and the last shot of a game, played out on a court by ten dots. The man the commentary names takes
   the shot. In "key" mode, one basket a stretch while the game is within ten, and every last shot; "goals" mode keeps
   only the last five minutes of a close game and the last shot. The home side attacks to the right. */
const HL_SPORT=(function(){
  const PADX=0.03, PADY=0.05, RIM=[0.945,0.5];
  // attack frame: 0 the side's own baseline, 1 the one it attacks. PG, SG, SF, PF, C
  const ATT=[[0.64,0.5],[0.76,0.12],[0.77,0.88],[0.86,0.3],[0.9,0.66]];
  const BENCH_P=[0,0.45,0.3,0.05,0,0.45,0.3,0.05];
  /* who's on the floor for a stretch (round 80: starters open each half and close, the bench in for parts of each
     quarter); the shooter's slot (si) is the man the run of play names. Round 100: the full match's play between the
     moments uses it too, so every man there has his number and name (Grokbot: "a court of unnamed dots") */
  function onFloor(team,salt,seg,bn,si,nm,off){ const R=(SEA.roster&&SEA.roster[team])||[], hurt=new Set(SEA.talent?SEA.talent.active(team).map(x=>x.idx):[]), bk=i=>typeof BK==="function"?BK(i):i+5;
    let h=0; for(const ch of team+salt)h=(h*31+ch.charCodeAt(0))>>>0;
    return [0,1,2,3,4].map(i=>{ const st=hurt.has(i)?-1:i, b=R[bk(i)]&&!hurt.has(bk(i))?bk(i):-1;
      if(i===si){ if(b>=0&&R[b].n===nm)return b; if(st>=0)return st; return b>=0?b:i }
      const x=(((h+i*97+(seg+1)*53)%100)+0.5)/100, benchIn=bn||(seg>=0&&x<(BENCH_P[seg%8]||0));
      if(off&&st>=0&&R[st]&&R[st].n===off&&b>=0)return b;   // review round: the star sitting with fouls is off the floor
      return st<0?(b>=0?b:i):benchIn&&b>=0?b:st }) }
  function clips(L,d,mode){
    const g=L.g, out=[];
    if(d.seg==="last"){ out.push(mk(L,{k:d.made?"last":"lastmiss",side:d.side,u:(d.sh*7+d.sa*13)%100,choice:d.choice,m:"0:04"},d)); return out }
    if(mode==="full"&&Array.isArray(d.pl)&&d.pl.length)return out;   // round 101: the full match plays every possession instead
    if(d.last&&d.last.made&&Array.isArray(d.nm)){ const q=d.nm[d.last.pi]||"", z=(d.last.side==="home"?"h":"a"), t=q.split(" ").find(t=>t[0]===z&&(t[1]==="3"||t[1]==="2")); if(t){ out.push(mk(L,{k:"last",side:d.last.side,u:(d.sh*7+d.sa*13)%100,choice:t[1]==="3"?"three":"two",m:"0:0"+Math.min(9,Math.ceil(d.last.sec)),j:+t.slice(2),won:d.last.won},d)); return out } }
    const SG=typeof SEGS!=="undefined"?SEGS:8, late=d.seg>=SG-1, close=Math.abs(d.sh-d.sa)<=(late?5:10);
    if(mode==="goals"&&!(late&&close))return out;
    const all=mode==="all"||mode==="full";   // round 68: every big basket, whatever the score
    if(!close&&!all)return out;
    const ev=(d.ev||[]).filter(e=>e.k==="three"||e.k==="inside");
    if(!ev.length)return out;
    // the stretch's moment: the last side to score big, its draw picking which
    const e=ev[(ev.length-1+((ev[0].u||0)%2))%ev.length];
    const all2=d.ev||[], pos=(all2.indexOf(e)+1)/(all2.length+1);
    out.push(mk(L,Object.assign({},e,{m:segMoment(d.seg,pos)}),d));   // round 93: the moment inside its stretch (every clip read the stretch's end: "End of Q4" at 84-94 of a 105-106 game)
    return out;
  }
  function mk(L,e,d){
    const g=L.g, tm=e.side==="home"?g.home:g.away, u=e.u||0;
    const r=mulberry32((u*131+(typeof e.m==="string"?e.m.length*977:0)+(e.side==="home"?17:29))>>>0);
    const kind=e.k==="last"||e.k==="lastmiss"?(e.choice==="three"?"three":"two"):e.k;
    const made=e.k!=="lastmiss";
    /* round 163 (Muse): the man the RECORD names, not a man drawn from the event's seed. mk built its shooter with
       bbSlot(tm,kind,u) and never read d.nm, the very record the box score tallies, so the highlights and the box
       disagreed about who shot: measured against the segment the clip sits in, 63 to 71% of shown threes named a
       man the record does not credit there. Not engine-gated on purpose: d.nm has been stored since engine 43, so
       reading it fixes careers that already exist, and no number moves either way, only the name. Spends no new
       dice: the choice is taken with the event's own u. */
    const bbLedNm=(()=>{ if(!d||!Array.isArray(d.nm))return null;
      const sd=e.side==="home"?"h":"a", k0=e.k==="lastmiss"?"x":e.k==="three"?"3":e.k==="inside"?"2":null;
      if(!k0)return null; const cand=[];
      d.nm.forEach(s=>{ if(!s)return; String(s).split(" ").forEach(t=>{ if(t&&t[0]===sd&&t[1]===k0){ const j=+t.slice(2); if(j>=0)cand.push(j) } }) });
      return cand.length?cand[(u*7+13)%cand.length]:null })();
    const idx=e.j!=null?e.j%5:bbLedNm!=null?(bbLedNm%((typeof POS!=="undefined"&&POS.length)||5)):kind==="three"||kind==="inside"?bbSlot(tm,kind,u):(u%2?0:1);   /* the SPOT, as pbNamed does with j%5: idx indexes the five drawn (rec ends on it and the dot is labelled there),
        so a roster index for a bench man put the label outside the five. Measured after I first got this wrong and
        pushed it: 43 of 187 and 47 of 158 clips labelled a dot that was not on the floor, against 0 of 187 and 0 of
        158 on the published build. The exact man still comes from the roster for the NAME, just below. */
    const bnA=!!(d&&d.bn&&d.bn[e.side]), bnD=!!(d&&d.bn&&d.bn[e.side==="home"?"away":"home"]);
    const offA=typeof bbOff==="function"?bbOff(d,e.side,tm):null, offD=typeof bbOff==="function"?bbOff(d,e.side==="home"?"away":"home",e.side==="home"?g.away:g.home):null;
    let nm=""; try{ const RL=(typeof SEA!=="undefined"&&SEA.roster&&SEA.roster[tm])||null;
          nm=(bbLedNm!=null&&RL&&RL[bbLedNm]&&RL[bbLedNm].n)||bbPlayer(tm,idx,u,bnA,offA)||(e.k==="last"||e.k==="lastmiss"?bbStar(tm):"") }catch(er){}
    if(e.j!=null){ try{ nm=SEA.roster[tm][e.j].n }catch(er){} }
    else if(e.k==="last"||e.k==="lastmiss"){ try{ nm=bbStar(tm) }catch(er){} }
    // the spot: a three from the corner, the wing or the top; inside at the rim; a two from the elbow
    const spot=kind==="three"?[[0.92,0.035],[0.77,0.14],[0.69,0.5],[0.77,0.86],[0.92,0.965]][Math.floor(r()*5)]:kind==="inside"?[0.93,0.5+(r()-0.5)*0.12]:[0.84,0.38+r()*0.24];
    // ball movement: two or three passes round the perimeter, then the shooter
    const W=[[0.62,0.5]]; const k=1+Math.floor(r()*2);
    for(let i=0;i<k;i++)W.push([[0.76,0.15],[0.7,0.5],[0.76,0.85]][Math.floor(r()*3)]);
    if(kind==="inside")W.push([0.82,0.5+(r()-0.5)*0.4]);
    W.push(spot);
    const rec=W.map((w,i)=>{ if(i===W.length-1)return idx; let b=0,bd=9; ATT.forEach((p,j)=>{ if(j===idx)return; const dd=Math.hypot(p[0]-w[0],p[1]-w[1]); if(dd<bd){bd=dd;b=j} }); return b });
    const inks=hlKits(g.home,g.away).map(k=>k.fill), last=e.k==="last"||e.k==="lastmiss";
    // round 67: every man on the floor by number and name (Ian: only the ball carrier was named)
    // round 80: rotations (Ian): who's on the floor follows the stretch: starters to open each half and to close, the bench
    // in for the late first and third quarters and the start of the second and fourth (about the bench's fifth of the
    // minutes), each position on its own rhythm; the shooter's man is the one the run of play names, starter or backup
    const opp=e.side==="home"?g.away:g.home, seg=d&&typeof d.seg==="number"?d.seg:-1;
    const floor=(team,salt,shooter,bn)=>onFloor(team,salt,seg,bn,shooter?idx:-1,nm,shooter?offA:offD);
    const an=hlNamed(tm,floor(tm,"a",true,bnA)), dn=hlNamed(opp,floor(opp,"d",false,bnD)), kits=hlKits(g.home,g.away);
    /* the dot the clip labels sits at idx, and onFloor fills the five by rotation without honouring the name, so a man
       the record names off the bench could be labelled with the starter who shares his spot: 7 of 187 and 6 of 158
       before this line. The man named and the man drawn are one by construction after it. */
    if(bbLedNm!=null&&an&&idx>=0&&idx<an.length){ try{ const one=hlNamed(tm,[bbLedNm]); if(one&&one[0])an[idx]=one[0] }catch(er){} }
    const legend=[{team:tm,kit:kits[e.side==="home"?0:1],list:an.filter(Boolean)},{team:opp,kit:kits[e.side==="home"?1:0],list:dn.filter(Boolean)}];
    return {won:e.won,kind,made,last,e,tm,home:e.side==="home",rv:bbRev(d&&typeof d.seg==="number"?d.seg:last?9:null),W,rec,nm:nm?String(nm).split(" ").slice(-1)[0]:"",m:e.m,base:(last?3600:2600)+(made?BB_CEL:0),inks,an,dn,legend,
      andOne:kind==="inside",text:""};
  }
  /* the teams change ends at half-time (1 January 2027, Ian: "Yes, in every sport that does"): the home side goes toward the far basket from its own bench in the first half and the one beside it in the second and in overtime, as the rule book has it.
     A trip is worked out as it always was, home to the right, and turned round as it is drawn (rv) */
  const bbRev=s=>typeof ENDS_OFF==="undefined"&&s!=null&&s>=4;
  const P=(W,H,c,a,y)=>{ const lh=!!c.home!==!!c.rv, X=lh?a:1-a, Y=lh?y:1-y; return [W*PADX+X*W*(1-2*PADX), H*PADY+Y*H*(1-2*PADY)] };
  function pitch(x,W,H){
    const bg=x.createLinearGradient(0,0,0,H); bg.addColorStop(0,"#161B26"); bg.addColorStop(1,"#0E121A"); x.fillStyle=bg; x.fillRect(0,0,W,H);
    const L=W*PADX, T=H*PADY, w=W*(1-2*PADX), h=H*(1-2*PADY);
    // the apron, then maple boards running the length of the floor, each its own shade, with grain
    x.fillStyle="#7A4E2A"; x.fillRect(L-W*0.012,T-H*0.02,w+W*0.024,h+H*0.04);
    { const r=mulberry32(3), bh=Math.max(3,h/34); for(let yy=T,row=0;yy<T+h;yy+=bh,row++){ let xx=L-r()*w*0.2;
        while(xx<L+w){ const bl=w*(0.12+r()*0.18), tone=r(); x.fillStyle=`rgb(${Math.round(206+tone*22)},${Math.round(160+tone*18)},${Math.round(104+tone*14)})`;
          x.fillRect(Math.max(L,xx),yy,Math.min(bl,L+w-Math.max(L,xx)),Math.min(bh,T+h-yy)); x.fillStyle="rgba(90,55,25,.18)"; x.fillRect(Math.max(L,xx),yy,0.7,Math.min(bh,T+h-yy)); xx+=bl }
        x.fillStyle="rgba(90,55,25,.12)"; x.fillRect(L,yy,w,0.6) }
      for(let k=0;k<260;k++){ const gx=L+r()*w, gy=T+r()*h; x.fillStyle=`rgba(120,75,35,${0.05+r()*0.08})`; x.fillRect(gx,gy,4+r()*18,0.6) } }
    // varnish: the arena lights reflected down the middle
    const gl=x.createLinearGradient(0,T,0,T+h); gl.addColorStop(0,"rgba(255,255,255,0)"); gl.addColorStop(0.5,"rgba(255,248,230,.16)"); gl.addColorStop(1,"rgba(255,255,255,0)"); x.fillStyle=gl; x.fillRect(L,T,w,h);
    const lw=Math.max(1.3,W/480);
    // the painted lanes and the centre circle
    [[RIM[0],1],[1-RIM[0],-1]].forEach(([rx,sd])=>{ x.fillStyle=(typeof M3!=="undefined"&&M3.paint&&M3.floor)||"rgba(28,58,120,.78)"; x.fillRect(sd>0?L+w*0.81:L,T+h*0.34,w*0.19,h*0.32) });
    x.beginPath(); x.arc(L+w/2,T+h/2,h*0.12,0,Math.PI*2); x.fillStyle="rgba(28,58,120,.55)"; x.fill();
    hlLines(x,lw,()=>{
      x.strokeRect(L,T,w,h);
      x.beginPath(); x.moveTo(L+w/2,T); x.lineTo(L+w/2,T+h); x.stroke(); x.beginPath(); x.arc(L+w/2,T+h/2,h*0.12,0,Math.PI*2); x.stroke();
      x.beginPath(); x.arc(L+w/2,T+h/2,h*0.04,0,Math.PI*2); x.stroke();
      [[RIM[0],1],[1-RIM[0],-1]].forEach(([rx,sd])=>{ const cx=L+rx*w, cy=T+h/2;
        x.strokeRect(sd>0?L+w*0.81:L,T+h*0.34,w*0.19,h*0.32);
        const fx=sd>0?L+w*0.81:L+w*0.19; x.beginPath(); x.arc(fx,cy,h*0.12,sd>0?Math.PI/2:-Math.PI/2,sd>0?Math.PI*1.5:Math.PI/2); x.stroke();
        // the three-point line: straight from the baseline in the corners, then the arc round the rim
        const Rr=h*0.45, th=Math.asin(Math.min(0.999,0.44/0.45));
        x.beginPath(); x.moveTo(sd>0?L+w:L,cy-h*0.44); x.lineTo(cx-sd*Rr*Math.cos(th),cy-h*0.44);
        x.arc(cx,cy,Rr,sd>0?Math.PI+th:-th,sd>0?Math.PI-th:th,sd>0); x.lineTo(sd>0?L+w:L,cy+h*0.44); x.stroke();
        // the restricted-area arc and lane hash marks
        x.beginPath(); x.arc(cx,cy,h*0.08,sd>0?Math.PI/2:-Math.PI/2,sd>0?Math.PI*1.5:Math.PI/2); x.stroke();
        [0.86,0.9].forEach(fz=>{ const hx=sd>0?L+w*fz:L+w*(1-fz); x.beginPath(); x.moveTo(hx,T+h*0.34); x.lineTo(hx,T+h*0.32); x.moveTo(hx,T+h*0.66); x.lineTo(hx,T+h*0.68); x.stroke() }) });
    });
    // the baskets: backboard, rim, net (real ones in the 3D view)
    if(!M3.paint)[[RIM[0],1],[1-RIM[0],-1]].forEach(([rx,sd])=>{ const cx=L+rx*w, cy=T+h/2, rr=Math.max(3,w*0.012);
      x.fillStyle="rgba(240,244,248,.9)"; x.fillRect(cx+sd*rr*1.6-(sd>0?0:2),cy-h*0.09,2.2,h*0.18);
      x.beginPath(); x.arc(cx,cy,rr,0,Math.PI*2); x.fillStyle="rgba(255,255,255,.35)"; x.fill();
      x.strokeStyle="rgba(255,255,255,.6)"; x.lineWidth=0.6; for(let a=0;a<6;a++){ x.beginPath(); x.moveTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr); x.lineTo(cx+Math.cos(a+1.2)*rr*0.4,cy+Math.sin(a+1.2)*rr*0.4); x.stroke() }
      x.beginPath(); x.arc(cx,cy,rr,0,Math.PI*2); x.strokeStyle="#E8553D"; x.lineWidth=2; x.stroke() });
  }
  /* ---- the full match (round 98: "watch it, not read it") ----
     Between the moments the floor keeps playing: possessions trade ends, the ball worked round the arc by passes, each
     defender between his man and the rim, never a shot (the shots are the clips). Drawn from the clock, not stored. */
  function ambient(x,W,H){
    if(typeof live==="undefined"||!live||live.done||!live.g)return;
    const g=live.g, PD=6500, DT=1100, TR=2100, now=Date.now(), seed=((live.step||0)*7919+(live.g.home||"").length*131)>>>0;
    const hz=(a,b)=>strHash(seed+"|"+a+"|"+b);
    const sway=(i,T)=>[Math.sin(T/700+i*1.7)*0.012,Math.cos(T/830+i*2.3)*0.02];
    const holder=(k,j)=>{ if(j<=0)return 0; const p=holder(k,j-1), h=1+hz(k,j)%4; return (p+h)%5 };   // never to himself
    const defOf=(A,bi)=>A.map(([a,y],i)=>{ const d=i===bi?0.3:0.22; return [hlLerp(a,RIM[0],d),hlLerp(y,RIM[1],d)] });
    const mir=p=>[1-p[0],1-p[1]];
    const at=T=>{ const k=Math.floor(T/PD), tIn=T-k*PD, home=k%2===0, j=Math.floor(tIn/DT), hj=holder(k,j);
      /* the visitors set up the other way round: a man keeps to his own side of the floor when the ends change (all ten ran corner to corner and met in a heap at the center circle) */ const A5=home?ATT:ATT.map(p=>[p[0],1-p[1]]), B5=home?ATT.map(p=>[p[0],1-p[1]]):ATT, set=A5.map((p,i)=>{ const s=sway(i,T); return [p[0]+s[0],p[1]+s[1]] });
      // round 99: the man with it puts it on the floor and drives at the rim once a trip, then kicks it out
      { const dj=2+hz(k,99)%3; if(j===dj){ const ph0=(tIn-j*DT)/DT, d=Math.sin(Math.min(1,ph0)*Math.PI)*0.55; set[hj]=[hlLerp(set[hj][0],RIM[0]-0.05,d),hlLerp(set[hj][1],RIM[1],d)] } }
      // the ball between two men while a pass is in the air, else with the man who has it
      let ball; const ph=(tIn-j*DT)/DT; if(j>0&&ph<0.32){ const a=set[holder(k,j-1)], b=set[hj], e=hlEase(ph/0.32); ball=[hlLerp(a[0],b[0],e),hlLerp(a[1],b[1],e)] } else ball=[set[hj][0]-0.012,set[hj][1]];
      let att=set, def=defOf(set,j>0&&ph<0.32?-1:hj);
      if(tIn<TR){ // bringing it up: last trip's defenders run up, last trip's attackers get back
        const e=hlEase(tIn/TR), pAtt=B5, pDef=defOf(B5,0), fromA=pDef.map(mir), fromD=pAtt.map(mir);
        att=set.map((p,i)=>[hlLerp(fromA[i][0],p[0],e),hlLerp(fromA[i][1],p[1],e)]); def=def.map((p,i)=>[hlLerp(fromD[i][0],p[0],e),hlLerp(fromD[i][1],p[1],e)]); ball=[att[0][0]-0.015,att[0][1]] }
      return {home,att,def,ball,air:j>0&&ph<0.32&&tIn>=TR,up:tIn<TR,who:tIn<TR?0:hj} };
    const b=at(now), c={home:b.home,rv:bbRev(live.drives.length)}, lhA=b.home!==c.rv, kits=hlKits(g.home,g.away), r=Math.max(5,W/80), ink=kits[b.home?0:1].fill, dink=kits[b.home?1:0].fill;
    // the men on the floor now: the stretch being played, the bench in when the last one ended with it on (d.bn)
    const seg=live.drives.length, ld=live.drives[seg-1], aT=b.home?g.home:g.away, dT=b.home?g.away:g.home, aS=b.home?"home":"away", dS=b.home?"away":"home";
    const key=seg+"|"+aT, CA=ambient._c=ambient._c&&ambient._c.k===key&&ambient._c.L===live?ambient._c:{k:key,L:live,
      an:hlNamed(aT,onFloor(aT,"a",seg,!!(ld&&ld.bn&&ld.bn[aS]),-1,"")),dn:hlNamed(dT,onFloor(dT,"d",seg,!!(ld&&ld.bn&&ld.bn[dS]),-1,""))};
    const scr=b.att.map(p=>P(W,H,c,p[0],p[1])), crowd=(px,py)=>scr.some(q=>Math.abs(q[0]-px)<r*5&&Math.abs(q[1]-py)<r*2.6);
    b.def.forEach((p,i)=>{ const [px,py]=P(W,H,c,p[0],p[1]), q=CA.dn[i]; hlDot(x,px,py,r,dink,"rgba(0,0,0,.6)","",q?{num:q[0],sub:crowd(px,py)?"":q[1]}:null) });
    b.att.forEach((p,i)=>{ const [px,py]=P(W,H,c,p[0],p[1]), q=CA.an[i]; hlDot(x,px,py,r,ink,"rgba(0,0,0,.6)","",q?{num:q[0],sub:q[1]}:null); if(!b.air&&i===b.who)m3Own() }); m3Hint({kn:1}); if(M3.rec)m3Hint({air:b.air?1:0,mk:0});
    // round 99 (Ian: "still not seeing dribbling"): a ball in a man's hands is dribbled: it bounces at his side, the
    // shadow on the floor, quicker on the move up the floor
    let [qx,qy]=P(W,H,c,b.ball[0],b.ball[1]); const held=!b.air, bo=held?Math.abs(Math.sin(now/(b.up?120:150)))*r*1.3:0;
    if(held){ qx+=(lhA?1:-1)*r*0.15; qy+=r*0.75 }
    hlBall(x,qx,qy,r*0.62,M3.rec&&b.air?1.35/((M3.world&&M3.world.mx)||0.03):bo,null,{fill:"#E8702A",ring:"#2a1406"});
    const Hd=hlHeld(), hs=Hd?Hd.h:live.eng.h, as=Hd?Hd.a:live.eng.a, SG=typeof SEGS!=="undefined"?SEGS:8, q=Math.min(4,Math.floor(live.drives.length*4/SG)+1);
    hlBug(x,W,H,{home:g.home,away:g.away,hs:hs,as:as,hk:kits[0],ak:kits[1],clock:(Hd&&Hd.clock)||(typeof m3PgClk==="function"&&m3PgClk())||(BB.quarters?"Q"+q:q>2?"2nd":"1st")});
  }
  /* ---- round 101: the full match, possession by possession (Ian: "as realistic as possible ... in Football Manager I
     would do this all the time") ----
     The engine keeps each possession of the game on screen (d.pl, read off the box-score lines, no draws). The court
     plays them back in order: the clock runs through the stretch, the ball is brought up and worked round, and each
     possession ends as it did: a basket (the score moves as it drops), a miss and the rebound (an offensive board goes
     again), a turnover, free throws. The page holds the score until the stretch is over and moves it basket by basket.
     Who: the stretch's five on each side (onFloor, one five a side for the stretch), the shooter by position from the
     possession's own hash: the team totals are the engine's, the names are the screen's (the box score credits its own). */
  const PB_W={to:0.8, att:1, ft:0.9, base:0.55}, BB_VMAX=3.5;   // courts a unit of the playback's own clock at most (a unit is 700 ms at Normal), round 108: it holds a man back only on a jump (4% of man-frames, 0.05 m behind on average; test/bb-motion.js)
  const TRPN=14; /* of a hundred trips */
  const pbSeed=(d,i,k)=>strHash((live&&live.step||0)+"|"+d.seg+"|"+i+"|"+k);
  const pickBy=(w,u)=>{ let t=w.reduce((a,b)=>a+b,0), x=(u%1000)/1000*t; for(let i=0;i<w.length;i++){ x-=w[i]; if(x<0)return i } return w.length-1 };
  const W3=[25,30,25,12,8], W2=[14,14,20,26,26], WTO=[40,25,15,12,8], WRB=[6,8,14,32,40], WST=[30,26,20,14,10];
  /* at the line: what he shoots there this season (Ian, 23 December 2026: "you should see their free throw percentage") */
  /* this season once he has taken ten, else last season, else his career: there is a figure from the first game on (Ian, 27 December, 60) */
  const ftOf=(tm,j)=>{ const p=j!=null&&SEA.roster&&SEA.roster[tm]&&SEA.roster[tm][j]; if(!p)return null; const h=(p.hist||[]).slice(-1)[0], L=[[p.st2,10,"this season"],[h&&h.s,10,"last season"],[p.car,4,"in his career"],[p.st2,1,"this season"]].find(z=>z[0]&&z[0].fta>=z[1]); return L?{pc:Math.round(100*L[0].ftm/L[0].fta),w:L[2]}:null };
  const ftLine=(tm,j)=>{ const f=ftOf(tm,j); return f?` \u00b7 ${f.pc}% ${f.w}`:"" };
  /* and beside him while he is there, big enough to read */
  function ftCard(x,W,H,nm,f,kit,sh){ if(M3.rec){ m3Hint({ftc:1}); M3.hud.push(q=>ftCard(q,W,H,nm,f,kit,sh)); return } const fs=Math.max(11,Math.round(W/50)), F=(w,k)=>`${w} ${Math.round(fs*k)}px 'Barlow Condensed',Impact,sans-serif`, h=fs*3.3, l=10, t=H-h-10; x.save(); x.textBaseline="middle"; x.textAlign="left"; x.font=F(700,1.9); const big=f?f.pc+"%":"", bw=big?x.measureText(big).width+fs*0.7:0; x.font=F(700,1.15); const w1=x.measureText(nm).width; x.font=F(500,0.95); const s2=(f?"Free throws "+f.w:"At the line"), w2=x.measureText(s2).width, tw=bw+Math.max(w1,w2)+fs*1.6;
    x.fillStyle="rgba(10,12,18,.86)"; hlRound(x,l,t,tw,h,5); x.fill(); x.fillStyle=kit&&kit.fill||"#fff"; x.fillRect(l,t+4,4,h-8); x.fillStyle="#F4C95D"; x.font=F(700,1.9); x.fillText(big,l+fs*0.8,t+h*0.42); x.fillStyle="#fff"; x.font=F(700,1.15); x.fillText(nm,l+fs*0.8+bw,t+h*0.28); x.fillStyle="#C9CEDA"; x.font=F(500,0.95); x.fillText(s2,l+fs*0.8+bw,t+h*0.6);
    for(let i=0;i<sh[1];i++){ x.beginPath(); x.arc(l+fs*0.8+bw+fs*0.3+i*fs*0.85,t+h*0.85,fs*0.24,0,Math.PI*2); x.fillStyle=i<sh[0]?"rgba(255,255,255,.75)":"rgba(255,255,255,.22)"; x.fill() } x.restore() }
  /* a two sent back: the engine's own blocks where it names its men (a.bj, the one the box credits), and before that about one miss in eight */
  /* on a break, now and then, the man with it throws it up to the rim for the one running with him (24 December 2026). Some of them are missed */
  const OOP_C=0.24;   /* caught this long before it is through the rim */
  /* a side's standing instructions as it played this game (d._sty: a test's own) */
  const bbStyOf=(d,t)=>{ const o=d&&d._sty; if(o)return o[t]||{}; if(bbStyOf.plain||typeof tacOf!=="function"||typeof SEA==="undefined"||!SEA)return {}; const k=t+"|"+(SEA.step||0)+(SEA.userTeam===t&&SEA.tac?"|"+SEA.tac.shot+"|"+SEA.tac.def+"|"+SEA.tac.pace:""); if(bbStyOf.k!==SEA){ bbStyOf.k=SEA; bbStyOf.m={} } if(bbStyOf.m[k])return bbStyOf.m[k]; try{ return bbStyOf.m[k]=tacOf(SEA,t)||{} }catch(e){ return {} } };
  const isOop=(a,d,pi,k,tr)=>!!tr&&k===0&&(a.t==="make"||a.t==="miss")&&!a.three&&a.who>0&&!isBlk(a,d,pi,k)&&pbSeed(d,pi,"sp0")%5<3&&pbSeed(d,pi,"oop")%100<(a.t==="make"?42:12)&&bbSrc(d,pi)!==a.who;
  const bbSrc=(d,pi)=>{ const v=pbPrev(d,pbPlan(d),pi), l=v&&v.q.acts[v.q.acts.length-1]; return !l?-1:l.t==="miss"?l.rb:l.t==="to"?l.st:4 };
  const isChs=(a,d,pi,k,tr)=>!!tr&&k===0&&isBlk(a,d,pi,k)&&a.bj!=null&&pbSeed(d,pi,"chs")%100<35;
  const isBlk=(a,d,pi,k)=>a.t==="miss"&&!a.three&&(a.nb?a.bj!=null:pbSeed(d,pi,"blk"+k)%8===0);
  function pbActs(d,i,p){ const A=pbActs0(d,i,p); if(p[10]&&p[10]!=="kp")A.forEach(a=>{ if(p[10]==="gt"?a.t==="make"&&!a.three:a.t==="ft"||p[10]==="lane"&&a.and1)a.x9=p[10] }); if(Array.isArray(d.nm)&&d.nm[i]!=null)pbNamed(A,d.nm[i],p[0]); A.forEach((a,k)=>{ if(a.t==="to"&&a.ns&&!a.hold&&pbSeed(d,i,"jb"+k)%(BB.quarters?20:15)===0)a.jb=1; else if(a.t==="to"&&a.ns&&!a.hold&&!a.of&&A.length===1&&!(d.tp&&i>=d.tp.k)&&!pbPlan.oldSc&&pbSeed(d,i,"scv")%100<(BB.quarters?8:12))a.hold=2 }); A.forEach((a,k)=>{ const b=k?A[k-1]:null; if(b&&b.t==="miss"&&b.reb==="off"&&b.rb===a.who&&!a.three&&(a.t==="make"||a.t==="miss")){ if(a.bj==null&&!a.and1&&pbSeed(d,i,"tp"+k)%100<47)a.tp=1; else a.qk=1 } }); /* his own board: 4.5 of 9.6 a game are tipped, and most of the rest go straight back up within a second */ { const k=A.length-1, a=A[k]; if(a&&a.t==="make"&&a.and1)A.push({t:"ft",n:1,m:a.ftm?1:0,a1:1,who:a.who,j:a.j}) /* the shot he earned is taken, like any other */ } return A }   // engine 43: the engine's men
  function pbActs0(d,i,p){   // [side, to, fta, ftm, tpa, tpm, fga2, fgm2, oreb, late]
    const sd=p[0], to=p[1], fta=p[2], ftm=p[3], tpa=p[4], tpm=p[5], fga2=p[6], fgm2=p[7], ob=p[8], late=p[9];
    const A=[], u=k=>pbSeed(d,i,k);
    let x3=tpa-tpm, x2=fga2-fgm2, k=0;
    const miss=(off)=>{ const three=x3>0&&(x2<=0||u("m"+k)%2===0); if(three)x3--; else x2--; const who=pickBy(three?W3:W2,u("s"+k)); let rb=pickBy(WRB,u("r"+k)); if(off&&rb===who)rb=(rb+4)%5; A.push({t:"miss",three:three,who:who,reb:off?"off":"def",rb:rb}); k++ };   // round 111: not his own miss
    if(d.tp&&i>=d.tp.k&&!tpa&&!fga2&&!fta){ const kd=(d.tp.r[i-d.tp.k]||[])[3]; if(kd==="out"||kd==="held"){ /* no shot: the last of the clock dribbled out, or a shot clock let run down. The ball stays in his hands */ A.push({t:"to",who:0,st:0,ns:1,hold:kd==="out"?1:2}); return A } }
    if(to&&!tpa&&!fga2&&!fta){ A.push({t:"to",who:pickBy(WTO,u("t")),st:pickBy(WST,u("st"))}); return A }
    /* 60.9995: more of their own boards than shots they missed: one of them was off the free throw, which came first */
    const kp=fta>0&&!to&&(p[10]==="kp"||ob>x3+x2); if(kp){ const who=late?pickBy(WTO,u("f")):pickBy(fta===3?W3:W2,u("f")); let rb=pickBy(WRB,u("rf")); if(rb===who)rb=(rb+4)%5; A.push({t:"ft",n:fta,m:ftm,late:!!late,who,reb:"off",rb,kp:1}); for(let j=0;j<ob-1;j++)miss(true); if(tpm||fgm2)A.push({t:"make",three:!!tpm,who:pickBy(tpm?W3:W2,u("s"+k)),pts:tpm?3:2,and1:false,ftm:0}); else if(x3>0||x2>0)miss(false); return A }
    for(let j=0;j<ob;j++)miss(true);
    if(tpm||fgm2){ const three=!!tpm; A.push({t:"make",three:three,who:pickBy(three?W3:W2,u("s"+k)),pts:three?3:2,and1:!three&&fta===1,ftm:ftm}); return A }
    if(fta>=2||fta===1&&!fgm2){ /* one try and no basket: the front end of a one-and-one, missed */ A.push({t:"ft",n:fta,m:ftm,late:!!late,who:late?pickBy(WTO,u("f")):pickBy(fta===3?W3:W2,u("f"))}); return A }
    if(x3>0||x2>0)miss(false);
    if(to)A.push({t:"to",who:pickBy(WTO,u("t")),st:pickBy(WST,u("st"))});
    return A }
  /* engine 43 (round 131): the engine named every man of the possession (d.nm, 10_players bbNameStretch); the acts take
     them: "who" and the rest are spots on the floor (a man's spot: his roster index mod five), and the five on the floor
     at each possession carries the men named so far (pbFive). A board or a turnover with no one named (a team board, a
     turnover with no steal) says so (tr, ns). */
  function pbNamed(A,str,sd){ const me=sd?"a":"h", T={}; String(str).split(" ").forEach(t=>{ if(!t)return; const k=(t[0]===me?"o":"d")+t[1]; (T[k]=T[k]||[]).push(+t.slice(2)) });
    const take=k=>{ const L=T[k]; return L&&L.length?L.shift():null }, sp=j=>j%5;
    A.forEach(a=>{ if(a.t==="make"){ const j=take(a.three?"o3":"o2"), z=take("oa"); if(j!=null){ a.who=sp(j); a.j=j } if(z!=null)a.as=z /* the man the box gives the assist to */ }
      else if(a.t==="ft"){ const L=(T.oF&&T.oF[0])!=null?T.oF[0]:(T.of&&T.of[0]); if(L!=null){ a.who=sp(L); a.j=L } if(a.kp){ const r=take("or"); if(r!=null){ a.rb=sp(r); a.rj=r } else a.tr=1 } }
      else if(a.t==="miss"){ const j=take(a.three?"ox":"oy"); if(j!=null){ a.who=sp(j); a.j=j } a.nb=1; if(!a.three){ const b=take("db"); if(b!=null){ a.bs=sp(b); a.bj=b } } const r=take(a.reb==="off"?"or":"dr"); if(r!=null){ a.rb=sp(r); a.rj=r } else a.tr=1 }
      else if(a.t==="to"){ const j=take("ot"); if(j!=null){ a.who=sp(j); a.j=j } const st=take("ds"); if(st!=null){ a.st=sp(st); a.sj=st } else { a.ns=1 } } });
    // a make's free throw (an and-one) is his own
    return A }
  // the five on the floor at possession pi (roster indices by spot): the stretch's five, each spot taking the man the
  // engine named there, from his possession on
  function pbFive(team,d,side,pi){ if(!d._pb)pbPlan(d); /* the plan works the five out */ const C=d._five=d._five||{}, key=side; if(!C[key]){ const base=onFloor(team,"f",d.seg,!!(d.bn&&d.bn[side?"away":"home"]),-1,"",bbOff(d,side?"away":"home",team)), out=[];
      let cur=base.slice(); const plan=pbPlan(d); plan.P.forEach(q=>{ q.acts.forEach(a=>{ const set=j=>{ if(j!=null)cur[j%5]=j }; if(q.side===side){ set(a.j); if(a.reb==="off")set(a.rj) } else { set(a.bj); if(a.reb==="def")set(a.rj); set(a.sj) } }); out.push(cur.slice()) });
      // before his first named possession a spot shows the man it will name next
      for(let k=out.length-2;k>=0;k--)for(let z=0;z<5;z++)if(out[k][z]===base[z]&&out[k+1][z]!==base[z]&&!plan.P.slice(0,k+1).some(q=>q.acts.some(a=>[a.j,a.rj,a.sj].indexOf(base[z])>=0)))out[k][z]=out[k+1][z];
      C[key]={base:base,at:out} } const F=C[key]; return F.at[Math.max(0,Math.min(F.at.length-1,pi))]||F.base }
  /* the rotation (24 December 2026: a man vanished with the ball and another stood 5 m away, some forty times a game in open play, because every man had one spot and the engine named two of
     the same spot one after the other). The five are worked out from who the engine names: a man it needs comes on at the last whistle that will do, for the one it needs again latest, takes his
     place on the floor and keeps it till he goes off. Who did what is the engine's and does not move */
  const pbSk=(tm,F,k)=>F.map(j=>{ try{ const v=attrOf(SEA.roster[tm][j]); return v&&v[k]!=null?Math.max(0,Math.min(1,(v[k]-45)/45)):0.5 }catch(e){ return 0.5 } });
  const pbWhis=v=>!v?2:v.t==="ft"||v.and1||v.t==="to"&&(v.ns||v.st==null)||v.t==="miss"&&(v.tr||v.rb==null)?2:v.t==="make"?1:0;
  function pbRot(d,plan){ const g=typeof live!=="undefined"&&live&&live.g; if(!g||!Array.isArray(d.nm)||!plan.P.length)return; const P=plan.P, n=P.length, L=live.drives||[], z=L.indexOf(d)<0?L[L.length-1]:L[L.indexOf(d)-1] /* worked out before the stretch is in the list, it began again from five other men */, q4=BB.quarters?2:4, cont=z&&z!==d&&Array.isArray(z.nm)&&z.seg===d.seg-1&&d.seg<8&&d.seg%q4!==0?z:null; if(cont)pbPlan(cont);
    const W=P.map((q,i)=>i?pbWhis(P[i-1].acts[P[i-1].acts.length-1]):cont&&cont._pb?pbWhis(cont._pb.P[cont._pb.P.length-1].acts.slice(-1)[0]):2), CB=[14,9,1], five={};
    [0,1].forEach(sd=>{ const tm=sd?g.away:g.home, base=onFloor(tm,"f",d.seg,!!(d.bn&&d.bn[sd?"away":"home"]),-1,"",bbOff(d,sd?"away":"home",tm)), req=P.map(q=>{ const o=new Set(); q.acts.forEach(a=>(q.side===sd?[a.j,a.reb==="off"?a.rj:null]:[a.bj,a.reb==="def"?a.rj:null,a.sj]).forEach(j=>{ if(j!=null)o.add(j) })); return o });
      const next=(j,i)=>{ for(let k=i;k<n;k++)if(req[k].has(j))return k-i; return 60 }, last=(j,i)=>{ for(let k=i-1;k>=0;k--)if(req[k].has(j))return k; return -1 };
      const pv=cont&&cont._five&&cont._five[sd]&&cont._five[sd].at, st=pv&&pv.length?pv[pv.length-1]:base, at=[], F=st.slice(), en=[0,0,0,0,0], put=(j,i,first)=>{ let b=null; F.forEach((e,s)=>{ if(req[i].has(e)||e===j)return; const lo=Math.max(en[s]>0?en[s]+1:0,last(e,i)+1), gap=next(e,i);
          for(let k=i;k>=lo;k--){ if(first&&(W[k]<2||gap<5))continue; const c=CB[W[k]]+6*Math.exp(-gap/10)+0.4*Math.abs(e%5-j%5)+(i-k)*0.02; if(!b||c<b.c)b={c,s,k} } }); if(!b)return; for(let k=b.k;k<i;k++)at[k][b.s]=j; F[b.s]=j; en[b.s]=b.k };
      for(let i=0;i<n;i++){ req[i].forEach(j=>{ if(F.indexOf(j)<0)put(j,i) }); if(P[i].side===sd)P[i].acts.forEach(a=>{ if(a.as!=null&&F.indexOf(a.as)<0)put(a.as,i,1) }); /* the man who made the pass comes on for it at a whistle there really was, if he can */ at.push(F.slice()) } five[sd]={base,at} });
    if([0,1].some(sd=>five[sd].at.some(f=>new Set(f).size<5)))return; d._five=five;
    /* men came on with the ball live or straight after a basket, a dozen or so a game, because the engine needed them there (Ian, 27 December 2026: "in real life that's not possible"). Those trips now begin with a whistle: a timeout if the stretch has one, or play stopped, and the ball thrown in from the side */
    d._wh={}; if(!pbRot.oldWh)for(let i=0;i<n;i++){ const pv=i?null:cont&&cont._five; if(W[i]>1||P[i].trans||!i&&!pv)continue; if([0,1].some(sd=>{ const o=i?five[sd].at[i-1]:pv[sd].at[pv[sd].at.length-1]; return five[sd].at[i].some((j,k)=>j!==o[k]) }))d._wh[i]=W[i]?2:1 }
    P.forEach((q,i)=>{ const O=five[q.side].at[i], D=five[1-q.side].at[i], sp=(F,j,o)=>{ const k=j==null?-1:F.indexOf(j); return k<0?o:k }; q.acts.forEach(a=>{ a.who=sp(O,a.j,a.who); if(a.rj!=null)a.rb=sp(a.reb==="off"?O:D,a.rj,a.rb); if(a.bj!=null)a.bs=sp(D,a.bj,a.bs); if(a.sj!=null)a.st=sp(D,a.sj,a.st) }) }) }
  function pbPlan(d){
    if(d._pb)return d._pb; const out=[]; let tot=0;
    (d.pl||[]).forEach((p,i)=>{ const acts=pbActs(d,i,p); let w=PB_W.base; acts.forEach(a=>{ w+=a.t==="to"?PB_W.to:a.t==="ft"?PB_W.ft:PB_W.att });
      // round 111 (Ian: "no transition play"): off a stop (a defensive board or a turnover), a side runs about two in three times (about 15% of trips, the NBA's share)
      // when the trip ends in a shot from the floor: up the floor in about 3 s and straight at the rim, no half-court set
      const pv=out[out.length-1], pe=pv&&pv.acts[pv.acts.length-1], stop=pe&&pv.side!==p[0]&&(pe.t==="to"&&!pe.ns&&pe.st!=null||pe.t==="miss"&&pe.reb==="def"&&!pe.tr), a0=acts[0];
      const s9=d.tp&&i>=d.tp.k?(d.tp.r[i-d.tp.k]||[0,150])[1]/10:0; /* on the clock (53_finish), a break is a trip that took no longer than one */
      const trans=!(d.wh&&d.wh.some(z=>z[4]&&z[0]===i))&&BB_RT&&!!stop&&a0&&(a0.t==="make"||a0.t==="miss")&&!a0.three&&(s9?s9<=7.5&&s9>=3.4&&acts.length===1&&!d.tp.r[i-d.tp.k][2]:pbSeed(d,i,"tr")%100<(BB_CT?72:65)); if(trans){ w*=0.5; if(BB_CT&&pe.t==="to")pe.fast=1 }
      out.push({side:p[0],acts:acts,w:w,at:tot,pts:2*p[7]+3*p[5]+p[3],trans}); tot+=w });
    /* a break is up the floor and at the rim in the time men take to run it, however long the trips round it are (it had twice that, and the man on the ball dawdled while everybody caught up) */
    const K9=d.tp?d.tp.k:1e9, n9=spanOf(d)*60-(d.tp?d.tp.sec/10:0), B=BB_CT?out.filter((q,i)=>q.trans&&i<K9):[]; if(B.length){ const n=n9, tr=q=>3.4+q.acts.reduce((s,a)=>s+pbPer(a),0), T=B.reduce((s,q)=>s+tr(q),0), W=out.reduce((s,q,i)=>s+(q.trans||i>=K9?0:q.w),0); if(W>0&&T<n*0.6){ const k=W/(n-T); tot=0; out.forEach(q=>{ if(q.trans)q.w=tr(q)*k; q.at=tot; tot+=q.w }) } }
    /* well ahead after half-time a side uses more of the shot clock, and the side behind goes sooner (Ian, 27 December 2026): each pair of trips keeps its own time, so the clock and the score of the stretch are as they were */
    if(d.seg>=(BB.quarters?4:4)&&d.seg<8&&d.sh!=null){ const ad=Math.min(Math.abs(d.sh-d.sa),Math.abs(d.sh-d.h-d.sa+d.a)), up=d.sh>d.sa?0:1, same=(d.sh-d.sa)*(d.sh-d.h-d.sa+d.a)>0; const v=!same||ad<5?0:d.seg<7?(ad<10||ad>=20?0.025:0.04):ad<10?0.09:ad<20?0.12:0.045; /* as real sides do: over the last six minutes 17.3 seconds a trip up ten to nineteen and 13.7 down that, 15.8 and 14.6 in the six before, and hardly a difference once it is twenty (4,920 NBA games) */ if(v){ for(let i=0;i+1<Math.min(out.length,K9);i++){ const x=out[i], y=out[i+1]; if(x.side===y.side||x.trans||y.trans||x.sw||y.sw)continue; const m=Math.min(x.w,y.w)*v, A=x.side===up?x:y, B9=A===x?y:x; A.w+=m; B9.w-=m; x.sw=y.sw=1 } tot=0; out.forEach(q=>{ q.at=tot; tot+=q.w }) } }
    /* a shot clock that is let run down takes all of it (Ian, 31 December 2026): about one a game for both sides together in the pros, as in life. The seconds come from the other trips of the stretch */
    { const full=(BB.quarters?24:30)+1.1, V=out.filter((q,i)=>i<K9&&q.acts.length===1&&q.acts[0].hold===2&&!q.trans), O=out.filter((q,i)=>i<K9&&!q.trans&&V.indexOf(q)<0), W=out.reduce((s,q,i)=>s+(i<K9?q.w:0),0), w1=full*W/Math.max(1,n9), a=V.reduce((s,q)=>s+w1-q.w,0), b=O.reduce((s,q)=>s+q.w,0);
      if(V.length&&a>0&&b-a>0.62*b){ V.forEach(q=>{ q.w=w1 }); O.forEach(q=>{ q.w*=(b-a)/b }); tot=0; out.forEach(q=>{ q.at=tot; tot+=q.w }) } else if(V.length&&a>0)V.forEach(q=>{ q.acts[0].hold=0 }) }
    /* the trips on the clock have their own seconds */
    if(d.tp){ let W0=0; out.forEach((q,i)=>{ if(i<K9)W0+=q.w }); const u9=W0>0&&n9>0?W0/n9:1; tot=0; out.forEach((q,i)=>{ if(i>=K9)q.w=Math.max(0.05,(d.tp.r[i-K9]||[0,1])[1]/10)*u9; q.at=tot; tot+=q.w }); tot=spanOf(d)*60*u9 }
    /* half a stretch, up to a call of yours: the rest of its time is still to come */
    else if(d.partial)tot+=2.4*(PB_W.base+PB_W.att);
    d._pb={P:out,tot:tot}; pbRot(d,d._pb); return d._pb }
  const BB_CT=true, pbPer=(a,k,A)=>a.jb?4.2:a.tp?0.95:a.qk?1.9:a.t==="ft"?3*a.n:a.t==="to"?(a.fast?1.35:2):k>0&&A&&!pbDraw.old&&A[k-1].reb==="off"&&A[k-1].rb!=null&&A[k-1].rb!==a.who?4.2:2.6;
  /* each act of a trip takes its own seconds (28 December 2026): they had equal slices, so a tip-in and a trip to the line were as long as each other. pbV: which act, and how far through it, as one number; pbU: the other way; pbS: act k's share of the time the acts have */
  function pbEdge(acts){ const n=acts.length, E=[0]; if(pbDraw.old){ for(let k=1;k<=n;k++)E.push(k/n); return E } let s=0; const w=acts.map((a,k)=>pbPer(a,k,acts)), T=w.reduce((x,y)=>x+y,0)||1; w.forEach(x=>{ s+=x/T; E.push(s) }); E[n]=1; return E }
  function pbV(acts,u,tw){ const x=(u-tw)/(1-tw), n=acts.length, E=pbEdge(acts); if(x<=0)return x*n; if(x>=1)return n+(x-1)*n; let k=0; while(k<n-1&&x>=E[k+1])k++; return k+(x-E[k])/(E[k+1]-E[k]) }
  function pbU(acts,v){ const n=acts.length, E=pbEdge(acts), k=Math.max(0,Math.min(n-1,Math.floor(v))); return E[k]+(v-k)*(E[k+1]-E[k]) }
  const pbS=(acts,k)=>{ const E=pbEdge(acts); return E[k+1]-E[k] };
  /* the trip before this one: in this stretch, or the last of the stretch before it in the same quarter or half */
  function pbPrev(d,plan,pi){ if(pi>0)return {d,plan,q:plan.P[pi-1],pi:pi-1}; const L=live&&live.drives||[], i=L.indexOf(d), z=i>0?L[i-1]:null, n=BB.quarters?2:4; if(!z||!Array.isArray(z.pl)||!z.pl.length||z.seg!==d.seg-1||d.seg>=8||d.seg%n===0)return null; const P=pbPlan(z); return {d:z,plan:P,q:P.P[P.P.length-1],pi:P.P.length-1} }
  /* how a trip starts: taken out behind the basket after one goes in, thrown in from the side after a whistle, or off the board or a steal and away. src has it first, c is the man who brings it up */
  /* who takes it out goes by who was nearest on the last picture, so it is kept from the first time a trip is drawn: watched again, or come back to, it is the same men */
  const pbKept=new WeakMap();
  function pbStart(d,plan,pi,A0,b0){ let K=pbKept.get(d); if(!K)pbKept.set(d,K={}); return K[pi]||(K[pi]=pbStart0(d,plan,pi,A0,b0)) }
  function pbStart0(d,plan,pi,A0,b0){ const cur=plan.P[pi], v=pbPrev(d,plan,pi), la=v&&v.q.side!==cur.side?v.q.acts[v.q.acts.length-1]:null, w=cur.acts[0]&&cur.acts[0].who||0, near=(x,y)=>{ let b=3, bd=1e9; A0.forEach((p,i)=>{ if(!i)return; const m=Math.hypot((p[0]-x)*28.65,(p[1]-y)*15.24); if(m<bd){ bd=m; b=i } }); return b };
    const made=!!la&&(la.t==="make"||la.t==="ft"&&la.m===la.n), dead=!la||!made&&(la.kp||la.t==="to"&&(la.ns||la.st==null)||la.t==="miss"&&(la.tr||la.reb==="off"||la.rb==null));
    const to9=!!(d.tp&&pi>=d.tp.k&&(d.tp.r[pi-d.tp.k]||[])[2]&&v), wh=to9||d._wh&&d._wh[pi]&&v&&v.q.side!==cur.side; if(wh){ const x=to9&&BB.quarters?0.6 /* a late timeout moves the ball up (the pros) */:b0?Math.max(0.12,Math.min(0.88,b0[0])):0.42, y=pbSeed(d,pi,"ti")%2; return {k:"side",src:near(x,y),c:0,v,la,at:[x,y]} }
    if(made)return {k:"base",made,src:near(0.055,0.5),c:0,v,la}; if(dead){ const x=b0?Math.max(0.06,Math.min(0.94,b0[0])):0.42, y=(b0?b0[1]:pbSeed(d,pi,"ti")%2)<0.5?0:1; return {k:"side",src:near(x,y),c:0,v,la,at:[x,y]} }
    const src=la.t==="ft"?4:la.t==="miss"?la.rb:la.st; return {k:"live",src,c:cur.trans?isOop(cur.acts[0],d,pi,0,true)?0:(src===w||w===0||pbSeed(d,pi,"bc")%100<55?w:src===0?0:pbSeed(d,pi,"bd")%2?0:w):0,v,la} }
  /* running: a share of the ground against a share of the time, away over the first part a and pulling up over the last part b */
  const pbRun=(q,a,b)=>{ q=q<0?0:q>1?1:q; const T=1-a/2-b/2; return (a>0&&q<a?q*q/(2*a):b>0&&q>1-b?T-(1-q)*(1-q)/(2*b):q-a/2)/T };
  /* the men the screen showed scoring in a stretch it played back: [side 0/1, kind 3 / 2 / 1 (a free throw), roster slot],
     kept with the game so the box score credits them (teamLines) */
  function namesOf(L,d){ if(!d||!Array.isArray(d.pl))return null; const g=L.g, plan=pbPlan(d), out=[];
    plan.P.forEach((q,pi)=>q.acts.forEach(a=>{ const sl=pbFive(q.side?g.away:g.home,d,q.side,pi)[a.who]; if(sl==null)return;
      if(a.t==="make"){ out.push([q.side,a.three?3:2,sl]) }
      else if(a.t==="ft"){ for(let z=0;z<a.m;z++)out.push([q.side,1,sl]) } }));
    return out }
  /* how long the stretch takes on screen (ms), or 0 where there's nothing to play back */
  /* round 111 (Ian: "basketball is very fast ... Slow should be real time"): the full match in real time on Slow, half
     of it on Normal (fullRT); a possession takes its share of the stretch's minutes, in game seconds (pbTimes) */
  const BB_RT=true, BB_VRUN0=7.5, BB_VRUN43=8.5;   // round 133 (engine 43): 8.5 m/s; see 72_highlights notes
  const bbVrun=()=>typeof ENGINE_V!=="undefined"&&ENGINE_V>=43?BB_VRUN43:BB_VRUN0;
  function spanOf(d){ return d.seg>=8?5:BB.quarters?6:5 }
  /* where trip i starts on screen (ms of the stretch's own time): a call stops the picture there, and it goes on from there (Muse, 27 December 2026: resuming began the stretch again) */
  function playAt(L,d,i,ms){ const plan=pbPlan(d), n=plan.P.length; if(!n)return 0; const x=i>=n?(plan.P[n-1].at+plan.P[n-1].w)/plan.tot:plan.P[i].at/plan.tot; if(!hlReelOn())return x*ms;
    const W=pbReel(d,plan), p=x*spanOf(d)*60; let a=0, b=0; W.forEach(q=>{ a+=Math.max(0,Math.min(p,q[1])-q[0]); b+=q[1]-q[0] }); return b>0?a/b*ms:0 }
  const playPts=(d,i)=>pbPlan(d).P.slice(0,i).reduce((t,q)=>{ t[q.side]+=q.pts; return t },[0,0]);
  function playback(L,d){ if(!d||!Array.isArray(d.pl)||!d.pl.length)return 0;
    if(BB_RT&&typeof fullRT==="function")return Math.round(spanOf(d)*60000*fullRT());
    const sp=typeof hlMult==="function"?hlMult():1; return Math.round(pbPlan(d).tot*700/Math.pow(Math.max(0.25,sp),0.75)) }
  /* a possession's phases in game seconds: up the floor (about 5 s, less when short), the acts at their real lengths (a
     shot's gather, flight and board about 2.6 s, a trip to the line 3 s a shot, a turnover 2 s), and the ball worked round
     the floor in what's left, a pass every 2.4 s or so */
  function pbTimes(G,acts,trans){ let TA=acts.reduce((s,a,k)=>s+pbPer(a,k,acts),0), TB=trans?Math.max(0.3*G,G-TA):BB_CT?Math.min(7.2,0.41*G):Math.min(5,0.3*G);
    if(TB+TA>0.92*G&&!trans){ const k=0.92*G/(TB+TA); TB*=k; TA*=k } if(trans)return {tb:TB/G, tw:TB/G, np:1};
    const TW=Math.max(0,G-TB-TA); return {tb:TB/G, tw:(TB+TW)/G, np:Math.max(1,Math.min(7,Math.round(TW/2.4)))} }
  // the clock at a fraction of a stretch (the full stretch, unclamped)
  const clockAt=(s,f)=>{ f=Math.max(0,Math.min(1,f)); const mm=x=>{ const t=Math.max(0,Math.round(x*60)), m=Math.floor(t/60), sec=t%60; return m+":"+(sec<10?"0":"")+sec };
    if(s>=8)return "OT"+(s-7>1?(s-7):"")+" "+mm(5*(1-f));
    if(BB.quarters){ const q=Math.floor(s/2)+1, start=s%2?6:12; return "Q"+q+" "+mm(start-6*f) }
    return (s<4?"1st":"2nd")+" "+mm(20-5*(s%4)-5*f) };
  // the page's own scoreboard follows the basket that just dropped (it is held while the stretch plays)
  let pbShown="";
  function pbPatch(h,a,clock){ const k=h+"|"+a+"|"+clock; if(k===pbShown)return; const moved=pbShown.split("|").slice(0,2).join("|")!==h+"|"+a; pbShown=k;
    if(moved&&typeof hlStatNow==="function")hlStatNow();   // round 136: the stats move with the score (they were patched once a second)
    if(live.hold){ live.hold.h=h; live.hold.a=a; live.hold.clock=clock }
    if(typeof lwRefresh==="function")setTimeout(lwRefresh,0);
    try{ const top=document.querySelector(".wtop"); if(!top)return; const sd=top.querySelectorAll(".wside"), wn=top.querySelectorAll(".wn");
      if(wn.length===2){ wn[0].textContent=a; wn[1].textContent=h; sd[0].classList.toggle("lead",a>h); sd[1].classList.toggle("lead",h>a) }
      const lb=top.querySelector(".wlabel"); if(lb){ const t=lb.textContent||"", i=t.indexOf("\u00b7"); lb.innerHTML=`<span class="live"></span>${esc(clock)}${i>=0?" "+esc(t.slice(i).replace(/\s+/g," ")):""}` }
      if(typeof miniBar==="function")miniBar() }catch(e){} }
  /* what is worth watching (hlReel): each trip's end, from a pass or so before the shot (a run-out from the steal or the board) */
  function pbReel(d,plan){ const r=fullRT(), n=spanOf(d)*60; if(d._reel&&d._reel.r===r)return d._reel.W; const k=n/plan.tot;
    const B=plan.P.map((q,i)=>{ const G=q.w*k, PT=pbTimes(G,q.acts,q.trans), a=q.trans?0:Math.max(0,PT.tw*G-3.5); /* the picture stays for a second after the trip is over: the ball drops through the net and is taken out, or the board is pulled down and he turns with it. And a trip is no likelier to be shown for going in (Ian: "I'm really not seeing any missed shots"): nearly every one that was cut was a miss */ return {a:q.at*k+a,b:(q.at+q.w)*k+(i===plan.P.length-1?0:1.1),w:(q.pts?0.08:0)+(q.pts>2?0.1:0)+(q.trans?0.3:0)+(i===plan.P.length-1?0.4:0)+(pbSeed(d,i,"beat")%100)/100} });
    const W=r>0.15||d.tp?pbRunOf(d,plan,k,n,n*r):hlReel(B,0,n,n*r,{gap:1.5}); Object.defineProperty(d,"_reel",{value:{r,W},writable:true,configurable:true,enumerable:false}); return W }
  /* Fast: one unbroken run of whole trips, the best the stretch has, so there is one cut a stretch; a quarter's last stretch, and the end of a game, run to the horn */
  function pbRunOf(d,plan,k,n,bud){ const P=plan.P, val=P.map((q,i)=>q.pts*0.12+(q.trans?0.4:0)+(q.pts>2?0.15:0)+q.acts.length*0.1+(pbSeed(d,i,"beat")%100)/300), end=d.seg>=6||d.seg%2===1; let best=null; if(d.seg===0)return [[0,bud]];
    if(!end)P.forEach((q,i)=>{ const a=q.at*k; if(a+bud>n)return; let v=0; P.forEach((z,j)=>{ if(z.at*k>=a-0.01&&(z.at+z.w)*k<=a+bud+0.01)v+=val[j] }); if(!best||v>best[0])best=[v,a] }); const a=best?best[1]:n-bud; return [[a,a+bud]] }
  function pbShare(d,plan,x){ if(!hlReelOn())return [x,0,false]; const W=pbReel(d,plan), z=hlReelAt(W,x); return [z[0]/(spanOf(d)*60),z[1],z[1]>0||W[0][0]>0.05] }
  /* the 3D view's ball (22 December 2026): who has it in his hands, or where it is in the air, for the moment of the possession being drawn. The play
     (who shoots, whether it goes in and when, who gets the board) is the engine's and untouched; this is only how the ball gets there. */
  /* half the steals are off the dribble, half are a pass that somebody saw coming */
  const pbLane=(d,pi)=>pbSeed(d,pi,"lane")%100<50;
  /* a ball knocked loose that two men throw themselves on the floor for (31 December 2026, Ian: "tussling for the ball on the ground"): about a third of the strips, never one he is away with */
  const pbScr=(d,pi,k,a)=>!pbDraw.old&&a.t==="to"&&a.st!=null&&!a.ns&&!a.fast&&!a.hold&&!a.of&&!pbLane(d,pi)&&pbSeed(d,pi,"scr"+k)%100<34;
  /* 31 December 2026, play-testing. A thrown ball falls as a real one does for as long as it is in the air: a pass across the floor hung for eight tenths of a second at the height of a chest, as if gravity were a fifth of what it is.
     T: how long it is in the air, when that is not what its length gives */
  function bbPass(a,b,u,d,bn,T){ const v=m3Pass(a,b,u,d,bn); if(pbDraw.oldAir)return v; T=T||Math.max(0.32,d/11.5+0.08); const G=4.905, sag=(w,t)=>G*t*t*w*(1-w); v[2]=bn&&d<7.5?v[2]+(u<0.6?sag(u/0.6,0.6*T):sag((u-0.6)/0.4,0.4*T)):hlLerp(1.3,1.25,u)+sag(u,T); return v }
  function pbBall3(q){ const {d,plan,pi,u,tb,tw,G,acts,na,passes,att,def,in3,brk:in3b}=q, MX=28.65, MY=15.24, M=p=>[(p[0]-RIM[0])*MX,(p[1]-0.5)*MY], F=(v)=>[RIM[0]+v[0]/MX,0.5+v[1]/MY,v[2]], h=n=>(pbSeed(d,pi,n)%1000)/1000, h4=n=>[h(n+"a"),h(n+"b"),h(n+"c"),h(n+"d")], ck=(v,a,b)=>v<a?a:v>b?b:v, dist=(a,b)=>Math.hypot((a[0]-b[0])*MX,(a[1]-b[1])*MY), pass=(a,b,t,n,T)=>{ const id=d.seg+"|"+pi+"|"+n; let z=pbBall3.bn; if(!z||z.id!==id||z.d!==d)z=pbBall3.bn={id,d,v:h(n)<(!pbDraw.old&&Math.hypot(...M(b))<4.4?0.46:0.22)}; return bbPass(a,b,ck(t,0,1),dist(a,b),z.v,T) };
    if(u<tb){ if(!in3)return {oa:0}; const {IB,fl,src,sec,c,k:kd,b0}=in3; if(sec>=IB)return {oa:c}; if(src===c)return {oa:c};
      if(kd==="base"&&sec<IB*0.36){ const z=pbTimes(in3.pG,in3.v.q.acts,in3.v.q.trans), A9=in3.v.q.acts, aS=(1-z.tw)*in3.pG*pbS(A9,A9.length-1), la=in3.la, m=m3Drop((la.t==="ft"?0.4*aS/la.n:0.25*aS)+sec), e=hlEase(ck((sec/(IB*0.36)-0.35)/0.65,0,1)), o=[1-RIM[0]-m[0]/MX,0.5]; return {p:[hlLerp(o[0],att[src][0],e),hlLerp(o[1],att[src][1],e),hlLerp(m[2],1.15,e)]} }
      if(kd==="side"&&sec<IB*0.5){ const e=hlEase(ck((sec/(IB*0.5)-0.55)/0.45,0,1)), o=in3.spot; return {p:[hlLerp(o[0],att[src][0],e),hlLerp(o[1],att[src][1],e),hlLerp(0.13,1.15,e)]} }
      if(sec<IB-fl)return {oa:src}; return {p:pass(att[src],att[c],(sec-IB+fl)/fl,"in")} }
    const H0=q.play&&q.play.h0||0, RL=!!(q.play&&q.play.real!=null), LP=RL?q.play.pass[q.play.pass.length-1]:null, on=!!LP&&acts[0].t!=="ft"&&pbV(acts,u,tw)<1&&q.sR<LP[0]+Math.max(0.32,dist(att[LP[1]],att[q.play.pass.length>1?q.play.pass[q.play.pass.length-2][1]:H0])/11.5+0.08);
    if(u<tw||on){ if(q.play){ const L=q.play.pass; let k=L.length-1; while(k>=0&&q.sR<L[k][0])k--; if(k<0)return {oa:H0}; const from=k?L[k-1][1]:H0, to=L[k][1], f=Math.max(0.32,dist(att[to],att[from])/11.5+0.08), z=(q.sR-L[k][0])/f, nx=k<L.length-1?L[k+1][0]:-1.1, dk=d.seg+"|"+pi+"|"+k; let Z=pbBall3.df; if(!Z||Z.id!==dk){ Z=pbBall3.df={id:dk,i:-1}; if(from!==to&&!pbDraw.old&&q.stl&&nx-L[k][0]>f*1.7+0.45){ const a=att[from], b=att[to], X=(b[0]-a[0])*MX, Y=(b[1]-a[1])*MY, l2=X*X+Y*Y; let bd=2.5; if(l2>12)def.forEach((p,i)=>{ if(i===from)return; const w=((p[0]-a[0])*MX*X+(p[1]-a[1])*MY*Y)/l2; if(w<0.3||w>0.85)return; const e=Math.abs((p[0]-a[0])*MX*Y-(p[1]-a[1])*MY*X)/Math.sqrt(l2); if(e<bd){ bd=e; Z.i=i; Z.zt=w } }); if(Z.i>=0&&h("df"+k)>0.05+0.3*q.stl(Z.i))Z.i=-1; if(Z.i>=0){ const n=Math.sqrt(l2), sg=((def[Z.i][0]-a[0])*MX*Y-(def[Z.i][1]-a[1])*MY*X)>0?1:-1, m=Math.min(0.75,bd); Z.T=L[k][0]+Z.zt*f; Z.z0=Z.zt*f; Z.p=[a[0]+(X*Z.zt+Y/n*sg*m)/MX,a[1]+(Y*Z.zt-X/n*sg*m)/MY] } Z.s=h("dfs"+k)<0.5?-1:1 } }
        if(Z.i>=0&&z<1.65&&z>=0){ const P=pass(att[from],att[to],Math.min(z,Z.zt),"bp"+k); if(z<Z.zt)return {p:P,dfl:Z.i+1,dz:(z-Z.zt)*f}; /* tipped: it comes off the hand, drops, and the man it was meant for goes and gets it on the bounce */ const e=(z-Z.zt)/(1.65-Z.zt), a=att[from], b=att[to], n=Math.max(0.5,dist(a,b)), o=Z.s*0.95*Math.sin(Math.PI*e), hz=e<0.5?hlLerp(P[2],0.12,4*e*e):hlLerp(0.12,1.08,1-Math.pow(2-2*e,2)); return {p:[hlLerp(P[0],b[0],e)-(b[1]-a[1])*MY/n*o/MX,hlLerp(P[1],b[1],e)+(b[0]-a[0])*MX/n*o/MY,hz],dfl:Z.i+1,dz:(z-Z.zt)*f} }
        return z<1?{p:pass(att[from],att[to],z,"bp"+k)}:{oa:to} }
      const v=(u-tb)/(tw-tb)*passes.length, k=Math.min(passes.length-1,Math.floor(v)), ph=v-k, from=k?passes[k-1]:0, to=passes[k], pS=(tw-tb)*G/passes.length, f=Math.min(0.6,Math.max(0.35,dist(att[to],att[from])/11+0.1)/pS); return ph<f?{p:pass(att[from],att[to],ph/f,"bp"+k)}:{oa:to} }
    const v=pbV(acts,u,tw), k=Math.min(na-1,Math.floor(v)), ph=v-k, a=acts[k], aS=(1-tw)*G*pbS(acts,k), tA=ph*aS, me=a.who, a0=k?acts[k-1]:null, was=a0?((a0.t==="miss"||a0.kp)&&a0.reb==="off"&&a0.rb!=null?a0.rb:a0.who):RL?(LP?LP[1]:H0):in3b!=null?in3b:q.play?(q.play.pass.length?q.play.pass[q.play.pass.length-1][1]:0):tw>tb+0.002&&passes.length?passes[passes.length-1]:0;
    if(was!==me&&isOop(a,d,pi,k,plan.P[pi].trans)){ /* the lob: up from the passer, met above the rim, thrown down */ const tC=0.75*aS-OOP_C, fl=ck(dist(att[was],att[me])/8.5,0.62,0.95), g=tA-tC+fl; if(g<0)return {oa:was,soon:-1};
      if(tA<tC){ const O=pbBall3.o&&pbBall3.o.id===d.seg+"|"+pi?pbBall3.o:(pbBall3.o={id:d.seg+"|"+pi,p:M(att[was])}), B=M(att[me]); return {p:F(m3Fly([[0,O.p[0],O.p[1],2.0],[fl,B[0]*0.75,B[1]*0.75,3.15]],g)),oop:1} }
      if(a.t==="make"){ const t=tA-0.75*aS, B=M(att[me]); if(t<-0.09)return {p:F([B[0]*0.7,B[1]*0.7,3.18+0.12*Math.sin(Math.PI*ck((t+OOP_C)/(OOP_C-0.09),0,1))]),oop:2,shot:1}; if(t<0){ const e=(t+0.09)/0.09; return {p:F([B[0]*0.7*(1-e),B[1]*0.7*(1-e),hlLerp(3.18,3.05,e)]),shot:1,oop:2} } } else if(tA<tC+0.06)return {oa:me,soon:me,oop:2} }
    const T2=k>0&&q.two?q.two(k):null; if(T2&&was!==me){ const z=(tA-T2.T-T2.tp)/Math.max(0.28,dist(att[was],att[me])/11.5+0.08); if(z<0)return {oa:was}; if(z<1)return {p:pass(att[was],att[me],z,"ap"+k)} } if(a.a1&&tA<0.45)return {p:pass([RIM[0]-0.6/MX,0.5],att[me],tA/0.45,"a1",0.45)}; const tP=T2?0:a.t==="ft"?Math.min(0.45,0.17*aS/a.n):0.45; if(was!==me&&tA<tP)return {p:pass(att[was],att[me],tA/tP,"ap"+k,tP)};   /* the whistle waits for it to be caught */
    const hold=(t0,t)=>({oa:me,soon:t0-t<0.42?me:-1}), S0=n=>{ const id=d.seg+"|"+pi+"|"+n, st=pbBall3.s; return st&&st.id===id?st.S:(pbBall3.s={id,S:M(att[me])}).S };
    const nx=acts[k+1]&&acts[k+1].tp, board=(t,T,c,Q,k2)=>nx?(T=0.25*aS,{p:F(m3Fly([[0,c[1],c[2],c[3]],[T,M(Q)[0],M(Q)[1],2.98]],Math.min(t,T))),tipin:t>T-0.12?1:0}):t<T?{p:F(m3Fly([[0,c[1],c[2],c[3]],[T,M(Q)[0],M(Q)[1],2.35]],t))}:k2;
    if(a.t==="to"){ const t1=0.42*aS, t=tA-t1; if((a.of||q.vio)&&!pbDraw.old&&ph>0.28)return {oa:me,soon:me}; /* the whistle: he has it in both hands */ if(t<0||a.hold||a.of)return {oa:me}; if(a.ns||a.st==null){ const s=att[me][1]<0.5?-1:1, A=M(att[me]), y1=s*(MY/2+0.4), w=ck(t/0.75,0,1.7), y=w>1&&!pbBall3.oldOut?y1+s*0.4*(1-Math.exp(-4*(w-1))):hlLerp(A[1],y1,w), x=A[0]+1.2*(pbBall3.oldOut?w:Math.min(1,w)); /* over the line it is stopped by the people sitting there: it rolled three metres through them and jumped back to the line for the throw-in */ return {p:F([x,y,w<1?hlLerp(1.3,0.12,w)+Math.sin(Math.PI*w)*0.35:0.12+0.6*Math.abs(Math.sin((w-1)*4.4))*Math.max(0,1.5-w)])} }
      if(pbDraw.old)return t<0.28?{p:pass(att[me],def[a.st],t/0.28,"zz")}:{od:a.st};
      if(pbLane(d,pi)){ const T=Math.max(0.28,dist(att[me],def[a.st])/11); return t<T?{p:pass(att[me],def[a.st],t/T,"zz"),stl:a.st+1,lane:1}:{od:a.st} }
      /* poked away: it is on the floor for a moment, and he runs on to it. Now and then both of them go down for it (pbScr) */ const A=att[me], B=def[a.st]; if(pbScr(d,pi,k,a)){ const T=Math.min(1.5,0.75*(aS-t1)), e=t/T, w=ck(t/0.5,0,1), L=q.scr||A; return e<1?{p:[hlLerp(A[0],L[0],w)+0.006*Math.sin(t*9)*w*(1-e),hlLerp(A[1],L[1],w)+0.01*Math.sin(t*7+1)*w*(1-e),hlLerp(0.95,0.12,Math.min(1,w*w*1.6))+0.1*Math.abs(Math.sin(t*8))*(1-e)*w],stl:a.st+1}:{od:a.st} } const T=0.46, e=t/T; return e<1?{p:[hlLerp(A[0],B[0]-0.03,e),hlLerp(A[1],B[1],e),pbDraw.oldAir?0.95*(1-e)*(1-e)+0.12+0.8*Math.pow(Math.max(0,e-0.45)/0.55,2):e<0.6?1.07-0.95*Math.pow(e/0.6,2):0.12+0.8*(1-Math.pow(1-(e-0.6)/0.4,2)) /* it falls faster and faster and comes up slower and slower */],stl:a.st+1}:{od:a.st} }
    if(a.t==="ft"){ const n=a.n, j=Math.min(n-1,Math.floor(ph*n)), T=aS/n, t=(ph*n-j-0.6)*T, ok=j<a.m, z=m3Shot(M(att[me]),ok,h4("f"+k+"|"+j)), f=ck((q.play?z.t0<-1.3?0.42:0.34:0.45)*T/-z.t0,0,1), P=m3Fit(z.P,f); const rfP=()=>{ const L=typeof M3X!=="undefined"&&M3X.st&&M3X.st[M3X.bq?"trail":"lead"], g=!!q.home!==bbRev(d.seg)?1:-1; return L&&Math.abs(L[0])>12?[0.5+g*(L[0]+0.25*(L[0]>0?-1:1))/28.65,0.5+g*L[1]/15.24]:[1.01,0.38] }, hid=d.seg+"|"+pi+"|"+k+"|"+j, rf=q.play&&!pbDraw.old; if(q.hs)pbBall3.hsd=hid; if(q.hs&&q.hs.t<1.7){ const o=rfP(), z=(q.hs.t-1.25)/0.45; return z<0?{p:[o[0],o[1],1.15]}:{p:pass(o,att[me],z,"hs")} } if(rf&&j>0&&!q.hs&&pbBall3.hsd!==hid){ const p9=ph*n-j, o=rfP(); if(p9<0.05)return {p:[o[0],o[1],1.15]}; if(p9<0.13)return {p:pass(o,att[me],(p9-0.05)/0.08,"hs")} } if(t<P[0][0])return q.rt?{oa:me}:hold(P[0][0],t); if(t<0)return {p:F(m3Fly(P,t)),shot:1,tr:-t,ti:P.ti};
      const last=j===n-1, L=P[P.length-1]; if(last){ if(ok)return {p:F(m3Drop(t)),mk:1}; if(a.kp)return board(t,Math.min(0.62,0.32*T),L,att[a.rb],{oa:a.rb}); return board(t,Math.min(0.62,0.32*T),L,def[q.play?4:0],{od:q.play?4:0}) }
      let g=0, gd=99; def.forEach((p,i)=>{ const m=Math.hypot(...M(p)); if(m<gd){ gd=m; g=i } }); const R=0.4*T, t1=0.52*R, t2=0.68*R, G0=M(def[g]); if(t<t1){ if(!ok)return board(t,t1,L,def[g],{od:g}); const m=m3Drop(t), e=hlEase(ck((t/t1-0.45)/0.55,0,1)); return {p:F([hlLerp(m[0],G0[0],e),hlLerp(m[1],G0[1],e),hlLerp(m[2],1.1,e)]),mk:1} } return t<t2?{od:g}:{p:pass(def[g],rf?rfP():att[me],(t-t2)/(R-t2),"fb"+j)} }
    /* a shot: over at three quarters of the act, as the score has it */
    const t=(ph-0.75)*aS, Tr=Math.max(0.3,0.25*aS-0.12), off=a.reb==="off", Q=a.rb!=null?(off?att[a.rb]:def[a.rb]):def[0], got=off&&a.rb!=null?{oa:a.rb}:{od:a.rb!=null?a.rb:0};
    /* nobody is down for the rebound: it went out of play, and the other side takes it from where it left (Ian, 27 December 2026: "After a block the ball just kind of glitched and then randomly the team inbounded".
       A man was drawn catching it, and then there was a throw-in). From where it was touched to over the sideline, with one bounce on the way */
    const gone=!pbBall3.oldOut&&k===na-1&&a.t==="miss"&&(a.tr||a.rb==null), over=(A,t,T0,T1)=>{ const ys=Math.abs(A[1])>0.6?Math.sign(A[1]):h("oy")<0.5?-1:1, o1=RIM[0]<0.5?1:-1, X=[o1*ck(o1*A[0]+1.2+3.4*h("ox"),0.6,9),ys*(MY/2+0.35)], m=0.52; return {p:F(m3Fly([[T0,A[0],A[1],A[2]],[T0+(T1-T0)*m,hlLerp(A[0],X[0],0.56),hlLerp(A[1],X[1],0.56),0.12],[T1,X[0],X[1],0.5]],Math.min(t,T1))),out:1} };
    if(a.tp){ const S=S0(k), z=m3Shot(S,a.t==="make",h4("s"+k)).P, L=z[z.length-1], t0=-0.75*aS; if(t<0)return {p:F(m3Fly([[t0,S[0],S[1],2.98],[0,L[1],L[2],L[3]]],t)),shot:1,tr:-t,ti:0,tipin:tA<0.1?1:0}; if(a.t==="make")return {p:F(m3Drop(t)),mk:1}; if(!gone)return board(t,Tr,L,Q,got); return over([L[1],L[2],L[3]],t,0,Tr) }
    if(isBlk(a,d,pi,k)){ const t0=-0.3*aS; if(t<t0)return hold(t0,t); const S=S0(k), D=M(def[a.bj!=null?a.bs:me]), B=M(Q), t1=t0+0.15, dS=Math.max(0.5,Math.hypot(S[0],S[1])), wa=Math.atan2(S[1],S[0])+(h("bw")-0.5)*1.5, wr=2.2+2*h("bv"), O=[Math.cos(wa)*wr,Math.sin(wa)*wr];   /* swatted away from the rim, hard */ if(gone&&t>=t1)return Object.assign(over([hlLerp(S[0],D[0],0.6),hlLerp(S[1],D[1],0.6),2.75],t,t1,Tr),{blk:(a.bj!=null?a.bs:me)+1}); return t<Tr?{p:F(m3Fly([[t0,S[0],S[1],2.3],[t1,hlLerp(S[0],D[0],0.6),hlLerp(S[1],D[1],0.6),2.75],[t1+(Tr-t1)*0.5,hlLerp(S[0]+O[0],B[0],0.25),ck(hlLerp(S[1]+O[1],B[1],0.25),-MY/2+0.4,MY/2-0.4),0.12],[Tr,B[0],B[1],1.15]],t)),shot:t<t1?1:0,blk:t>=t1?(a.bj!=null?a.bs:me)+1:0}:got }
    const made=a.t==="make", z0=m3Shot(M(att[me]),made,h4("s"+k)), f=ck(0.47*aS/-z0.t0,0,1); if(t<z0.t0*f){ /* the pump fake (the clip Ian sent, 24 December 2026): set, with the ball in his hands and a jump shot in front of him, he shows it and brings it back before he goes up. How often is his mid-range game and his decisions */
      const tL=z0.t0*f-t, B=M(att[me]), Z=pbBall3.pf&&pbBall3.pf.id===d.seg+"|"+pi+"|"+k?pbBall3.pf:(pbBall3.pf={id:d.seg+"|"+pi+"|"+k,p:B,t:tA,v:9,ok:null}); if(tA-Z.t>0.04){ Z.v=Math.hypot(B[0]-Z.p[0],B[1]-Z.p[1])/(tA-Z.t); Z.p=B; Z.t=tA }
      if(Z.ok==null&&Z.v<9&&tL<0.92){ Z.L=tL; Z.ok=tL>0.52&&Z.v<1.4&&Math.hypot(B[0],B[1])>3&&!(q.play&&(q.play.sty||q.play.post))&&h("pf"+k)<0.08+0.24*(q.sk?q.sk("mid",me)+q.sk("dec",me):0.8) }
      return Z.ok?{oa:me,soon:me,pf:ck((Z.L-tL)/Math.min(0.5,Z.L-0.24),0.001,1)}:hold(z0.t0*f,t) }
    const z=m3Shot(S0(k),made,h4("s"+k)), P=m3Fit(z.P,f); if(a.x9==="gt"&&t>=-0.24){ /* goaltending: on its way down when a hand takes it away. It counts all the same */ const B=m3Fly(P,-0.24), w=(h("gw")-0.5)*2.2+(B[0]<0?Math.PI:0), c=Math.cos(w), s=Math.sin(w), Y=v=>ck(v,-MY/2+0.4,MY/2-0.4); return {p:F(m3Fly([[-0.24,B[0],B[1],B[2]],[0.32,B[0]+1.7*c,Y(B[1]+1.7*s),1.5],[0.6,B[0]+2.5*c,Y(B[1]+2.5*s),0.12],[1.1,B[0]+3.6*c,Y(B[1]+3.6*s),0.7],[1.5,B[0]+4.3*c,Y(B[1]+4.3*s),0.12]],Math.min(t,1.5))),blk:me+1} }
    if(t<0)return {p:F(m3Fly(P,t)),shot:1,tr:-t,ti:P.ti,go:made?1:0}; if(made)return {p:F(m3Drop(t)),mk:1};
    if(gone){ const L=P[P.length-1]; return over([L[1],L[2],L[3]],t,0,Tr) } return board(t,Tr,P[P.length-1],Q,got) }
  /* the fouls that send nobody to the line (Ian, 23 December 2026: "I don't think that all the fouls are shown even though I'm watching a full game"). The engine counts each side's fouls by the stretch
     (d.fouls); those not seen as a trip to the line are whistled in the trips where the other side had the ball, one a trip, while it is being worked round. plan.cf[trip]={s: who fouled, u: when, n: his side's how manyth} */
  const pbTek=a=>/^(def3|tech|hang|slow)$/.test(a.x9||"");   /* a technical is nobody's team foul */
  function pbCommon(d,plan){ if(plan.cf)return plan.cf; const cf={}; plan.cf=cf; if(!d.fouls||typeof live==="undefined"||!live)return cf; const D=live.drives||[], per=z=>z.seg>=8?bb69V()?1:"o"+z.seg:Math.floor(z.seg/(BB.quarters?2:4)), prev=D.filter(z=>z.seg<d.seg&&z.fouls), last=prev[prev.length-1], old=prev.filter(z=>per(z)!==per(d)).pop();
    [0,1].forEach(s=>{ const k=s?"away":"home", a=last?last.fouls[k]||0:0, b=old?old.fouls[k]||0:0, tot=(d.fouls[k]||0)-a, line=(p,upto)=>p.side===s?0:p.acts.reduce((n,x,i)=>n+(x.t==="ft"&&i<upto&&!pbTek(x)?1:0),0), all=plan.P.reduce((n,p)=>n+line(p,99),0); let need=tot-all; if(!(need>0))return;
      const mx=BB.quarters?4:6, K9=d.tp?d.tp.k:1e9, C=plan.P.map((p,i)=>({p,i})).filter(x=>x.p.side!==s&&!x.p.trans&&x.p.acts[0].t!=="ft"&&!cf[x.i]&&x.i<K9&&(x.i>0||d.seg>0)).sort((x,y)=>pbSeed(d,x.i,"cf")-pbSeed(d,y.i,"cf"));
      /* once the bonus is on, a foul like these is two shots and not a throw-in: they come while it is still off, and the rest are fouls by the man with the ball, which send nobody to the line. The trips on the clock (53_finish) have their own */
      const over=()=>{ let n=a-b, bad=false; plan.P.forEach((p,i)=>{ if(cf[i]&&cf[i].s===s){ if(!cf[i].of&&n>=mx)bad=true; n++ } n+=line(p,99) }); return bad };
      const own=m=>{ for(const x of plan.P.map((p,i)=>({p,i})).filter(x=>x.p.side===s&&x.i<K9&&!cf[x.i]).sort((x,y)=>pbSeed(d,x.i,"of")-pbSeed(d,y.i,"of"))){ if(!need||!m)break; const q=x.p.acts[x.p.acts.length-1]; if(q.t!=="to"||!q.ns||q.jb||q.hold)continue; cf[x.i]={s,of:1,r:1}; if(over()){ delete cf[x.i]; continue } q.of=1; need--; m-- } };
      if(pbSeed(d,s,"ofs")%100<24)own(1); for(const x of C){ if(!need)break; cf[x.i]={s,z:pbSeed(d,x.i,"cz")%3,r:0.2+(pbSeed(d,x.i,"cu")%60)/100}; if(over())delete cf[x.i]; else need-- }
      own(99);
      if(need&&!(typeof bbFinV==="function"&&bbFinV()))for(const x of C){ if(!need)break; if(cf[x.i])continue; cf[x.i]={s,z:pbSeed(d,x.i,"cz")%3,r:0.2+(pbSeed(d,x.i,"cu")%60)/100}; need-- } /* engines before 60.5 counted a few that can be neither: thrown in, as they were */
      let n=a-b; plan.P.forEach((p,i)=>{ if(cf[i]&&cf[i].s===s)cf[i].n=++n; n+=line(p,99) }) });
    return cf }
  /* what each act of a trip is called (71_words.js): decided once, the first time it is asked, and kept, so the picture, the banner, the referee and the play by play cannot differ. c: what only the picture knows (the play, where he shoots from, how close his man is) */
  /* is this a trip he plays his own way (55_stars.js)? Asked of the man who ends it, in or out alike. pbSg gives the move, pbNl whether the last pass is a passer's own, pbWant who calls for the ball late in a close one */
  const pbSgs=new WeakMap();
  function pbSg(d,plan,pi){ if(pbDraw.noSg||typeof ENGINE_V!=="undefined"&&ENGINE_V<43)return null; let M=pbSgs.get(plan); if(!M)pbSgs.set(plan,M={}); if(M[pi]!==undefined)return M[pi]; const cur=plan.P[pi], a=cur.acts[0], g=live&&live.g; M[pi]=null; if(!g||!a||a.t!=="make"&&a.t!=="miss"||cur.trans||a.tp||a.qk||a.jb)return null;
    const tm=cur.side?g.away:g.home, s=bbSgMan(tm,pbFive(tm,d,cur.side,pi)[a.who]); if(!s)return null; const q=BBSG[s.k]; if(q.t!==(a.three?3:2)||s.k==="jam"&&a.t!=="make"||q.sty&&isBlk(a,d,pi,0)&&q.post)return null; const p=s.k==="jam"?BBSGP.jam:bbSgLate(d,plan,pi)?BBSGP.late:BBSGP.p; return M[pi]=pbSeed(d,pi,"sig")%100<p?s.k:null }
  const pbRim=(d,plan,pi)=>{ const s=pbSg(d,plan,pi); return s&&BBSG[s].z?BBSG[s].z==="rim":pbSeed(d,pi,"sp0")%5<3 };
  const BB_SVE=60, BB_DFL=48; /* of a thousand trips up the floor: a ball saved over the line (or thrown off a man's leg on the way), and one knocked out by the defence */
  /* round behind his back, the last pass before the basket: a good passer, about once a match. The 3D view throws it and the words say so */
  function pbBb(d,plan,pi,P){ if(!P||P.post||!P.pass||!P.pass.length||plan.P[pi].trans||pbNl(d,plan,pi,P)>=0)return -1; const L=P.pass, cur=plan.P[pi], g=live.g, tm=cur.side?g.away:g.home, from=L.length>1?L[L.length-2][1]:P.h0||0; if(from===L[L.length-1][1])return -1; return pbSeed(d,pi,"bbk")%100<3+9*pbSk(tm,pbFive(tm,d,cur.side,pi),"ply")[from]?from:-1 }
  function pbNl(d,plan,pi,P){ if(!P||P.post||pbDraw.noSg||!P.pass||!P.pass.length||pbSeed(d,pi,"nl")%100>=BBSGP.pass)return -1; const L=P.pass, cur=plan.P[pi], g=live.g, tm=cur.side?g.away:g.home, w=L[L.length-1], from=L.length>1?L[L.length-2][1]:P.h0||0; if(from===w[1])return -1; const s=bbSgMan(tm,pbFive(tm,d,cur.side,pi)[from]); return s&&s.k==="nolook"?from:-1 }
  function pbWant(d,plan,pi){ let M=plan._want; if(!M)Object.defineProperty(plan,"_want",{value:M={},enumerable:false}); if(M[pi]!==undefined)return M[pi]; const cur=plan.P[pi], g=live.g, tm=cur.side?g.away:g.home; M[pi]=-1; if(pbDraw.noSg||cur.trans||cur.acts[0].t==="ft"&&cur.acts[0].late||!bbSgLate(d,plan,pi))return -1; const F=pbFive(tm,d,cur.side,pi), i=F.indexOf(bbSgTop(tm)); if(i<0||!bbSgMan(tm,F[i]))return -1; return M[pi]=pbSeed(d,pi,"wnt")%100<(cur.acts[0].who===i?80:35)?i:-1 }
  /* the star they send two at on this trip, by his place in the five, or -1 (10_players bbNameStretch) */
  function pbDb(d,plan,pi){ const j=d.db&&d.db[pi]; if(!j)return -1; const g=live&&live.g, sd=plan.P[pi].side; return g?pbFive(sd?g.away:g.home,d,sd,pi).indexOf(j-1):-1 }
  const pbWds=new WeakMap();
  function pbWd(d,plan,pi,k,c){ let M=pbWds.get(plan); if(!M)pbWds.set(plan,M={}); const id=pi+"|"+k; if(M[id])return M[id]; const cur=plan.P[pi], a=cur.acts[k], g=live.g, sd=cur.side, tm=sd?g.away:g.home, dt=sd?g.home:g.away, F=pbFive(tm,d,sd,pi), G5=pbFive(dt,d,1-sd,pi), r=n=>(pbSeed(d,pi,"w"+k+n)%1000)/1000, ln=(t,j,f)=>{ const q=j!=null&&hlNamed(t,[j])[0]; return q&&q[1]?String(q[1]):f };
    const P=c&&k===0&&c.play||null, nm=P?P.nm:"", as=a.as!=null?F.indexOf(a.as):-1, me=F[a.who], w=ln(tm,a.j,ln(tm,me,tm)), dm=ln(dt,G5[a.who],dt), o={w,d:dm,b:ln(dt,a.bj,dt),p:as>=0?ln(tm,a.as,""):"",m:ln(tm,F[(a.who+1+pbSeed(d,pi,"mt"+k)%4)%5],"")}, W=M[id]={o,who:a.who,as,x:[r("a"),r("b")]};
    const at=j=>{ const p=SEA.roster&&SEA.roster[tm]&&SEA.roster[tm][j]; return p&&typeof m3Attr==="function"?{p,g:m3Attr(p)}:null };
    if(a.t==="make"||a.t==="miss"){ const sp=c&&c.sp||[0.9,0.5], D=Math.hypot((sp[0]-RIM[0])*28.65,(sp[1]-0.5)*15.24), blk=isBlk(a,d,pi,k), sty=P?P.sty||null:null, S=[(sp[0]-RIM[0])*28.65,(sp[1]-0.5)*15.24], h=n=>(pbSeed(d,pi,"s"+k+n)%1000)/1000, near=D<2.6, z=typeof m3Shot==="function"&&!a.tp?m3Shot(S,a.t==="make",[h("a"),h("b"),h("c"),h("d")]).P[1]:null, A=at(me);
      let dunk=false; if(!a.three&&!blk&&!a.tp&&(!sty||sty==="roll"&&cur.trans)&&D<2.3&&A){ let tall=0.99; try{ tall=m3Look(A.p.n,A.p.age,A.p.pos).tall }catch(e){} dunk=A.g("vrt",0.5)*0.45+A.g("fin",0.5)*0.35+(tall-0.97)*3.2+Math.floor(r("dk")*10)/25>(a.t==="make"?0.76:1.22) } const SG=k===0?pbSg(d,plan,pi):null; if(SG==="jam"&&D<2.3&&(!sty||sty==="roll")&&!blk)dunk=true;
      const hdl=A?A.g("hdl",0.4):0.4, L=P&&P.pass||[], q=L[L.length-1], had=P&&(q?q[1]===a.who?-(q[0]-(P.dl||0)):0:P.h0===a.who?9:0); let mv=null;
      if(P&&as<0&&!cur.trans&&!P.post&&nm!=="roll"&&nm!=="cut"&&had>2.5&&!(sty&&!/^(step|float|roll|euro)$/.test(sty))&&r("mv")<0.14+0.55*hdl){ const x=r("mk"); mv=x<0.32?"c":x<0.48?"l":x<0.62?"b":x<0.8?"h":x<0.9||D>6?"i":"s" }
      if(P&&P.sg===SG&&SG&&BBSG[SG].mv)mv=had>2.3?BBSG[SG].mv:null;
      /* now and then the move leaves his man behind altogether (30 December 2026): he stumbles, or he is on the floor. A handler's trick: how often is his own handle */
      const ak=mv&&/[cbh]/.test(mv)&&!blk&&a.bj==null&&r("ak")<(SG==="cross"?0.12:0.05)+0.3*Math.max(0,hdl-0.35)?(r("af")<0.4?2:1):0;
      const kd=bbKind({t:a.t,three:!!a.three,D,y:sp[1],sty,post:!!(P&&P.post),nm,trans:!!cur.trans,oop:isOop(a,d,pi,k,cur.trans),tp:a.tp,qk:a.qk,dunk,glass:!!(z&&z[3]>3.3&&z[1]>0),asst:as>=0,guard:!ak&&c&&c.guard!=null?c.guard:9,mv,r}); o.f=Math.max(3,Math.round(D*3.281)); Object.assign(W,{kd,dunk,mv:/^(oop|tip|put|putd|poster|dunk|brk|brkl)$/.test(kd)&&kd!=="dunk"?null:mv,blk}); W.ak=W.mv?ak:0; W.sg=SG&&(SG==="jam"?dunk:P&&P.sg===SG&&(!BBSG[SG].mv||W.mv===BBSG[SG].mv))&&BBSG[SG].kd.test(kd)?SG:null; if(P&&k===0&&pbNl(d,plan,pi,P)===as&&as>=0)W.nl=1; else if(P&&k===0&&as>=0&&pbBb(d,plan,pi,P)===as)W.bb=1; /* he goes down as if he had been run over, and the referee has seen it before (30 December 2026) */ W.flp=!W.ak&&!blk&&!a.and1&&!a.x9&&P&&!P.post&&!cur.trans&&/^(drive|layup|euro|glass|float|rev)$/.test(kd)&&!cur.acts.some(q=>q.t==="ft")&&r("flp")<0.16?1:0; W.pst=kd==="poster"&&a.t==="make"&&!blk?r("pst")<0.45?2:1:0;
      W.b=a.x9==="gt"?"goaltending, it counts":bbFill((BBK[kd]||BBK.jump).b,o); W.txt=bbTell(kd,o,W.x,{make:a.t==="make",block:blk&&a.bj!=null,and1:a.and1,asst:as>=0&&!/^(tip|put|putd)$/.test(kd),nm,trans:cur.trans,mv:W.mv,ak:W.ak,nl:W.nl,bb:W.bb}); if(W.sg&&W.sg!=="jam"&&!W.blk&&!W.ak&&!a.and1&&!a.x9){ const lt=bbSgLate(d,plan,pi), T=BBSGT[a.t==="make"?lt?"late":"make":lt?"lateX":"miss"]; if(lt?r("sgw")<0.8:r("sgw")<0.35)W.txt=T[lt&&(as>=0||P&&P.h0!==a.who)?1:Math.floor(r("sgv")*T.length)].replace("%w",w).replace("%n",BBSG[W.sg].n)+(as>=0?", "+bbFill(BBAS.any[Math.floor(r("sgp")*2)],o):""); if(a.t==="make")W.b=`the ${BBSG[W.sg].n}, his move!` } const DB=k===0&&!cur.trans?pbDb(d,plan,pi):-1; if(DB>=0&&!W.blk&&!a.x9&&!a.tp){ if(DB===a.who)W.txt+=", with two men on him"; else if(DB===as)W.txt+=", out of the double team" } if(a.t==="miss"&&!W.blk&&!a.tp&&D>4.6&&h("b")<0.04){ /* the picture has it short of everything (m3Shot) */ W.air=1; W.txt=W.txt.replace(/but misses .*$|misses .*$/,z=>(/^but/.test(z)?"but ":"")+(a.three?"shoots an air ball from three":"shoots an air ball")); W.b="air ball!" } if(a.x9==="gt")W.txt=`${w}'s shot is goaltended by ${dm}, and it counts` }
    else if(a.t==="to"){ let kd=null, T=null; if(a.hold||a.jb){} else if(a.of){ const x=r("of"); kd=x<0.28&&/^(pnr|roll|pop|pin)$/.test(nm)?"scr":x<0.42?"arm":x<0.48?"elb":"chg"; T=BBOF[kd] }
      else if(a.ns||a.st==null){ const y=c&&c.at?c.at[1]:0.5, post=!!(P&&P.post), pro=!!BB.quarters, L=[["pass",34],["lost",13],["walk",pro?24:30],["line",y<0.17||y>0.83?14:0],["key3",a.who>=3||post?pro?9:6:0],["back5",post?6:0],["dd",pro?1.5:3],["palm",pro?1.5:2],["over",c&&c.at&&Math.abs(c.at[0]-0.5)*28.65<7?24:0]]; if(!P)L.length=2; let x=r("to")*L.reduce((s,q)=>s+q[1],0); for(const q of L){ x-=q[1]; if(x<0){ kd=q[0]; break } } T=BBTO[kd||(kd="pass")]; }
      W.kd=kd; if(kd==="lost"&&c&&c.at&&(c.at[1]<0.36||c.at[1]>0.64)&&r("dvl")<0.7)W.dvl=1; /* near enough to the line to get there */ if(T){ W.T=T; W.vio=!!T.s&&!a.of; W.txt=`${w} ${bbFill(W.dvl?"loses the handle and dives for it, but it is out of bounds":bbOf(T.f,W.x[0]),o)}`; W.e=T.e } }
    else if(a.t==="ft"){ const z=pbSeed(d,pi,"fl"+k)%3; W.z=z; W.call=a.n===3&&z===1?"no room to land":BBFT[z][pbSeed(d,pi,"fw"+k)%3]; const ms=a.n===1?(a.m?"makes the free throw":"misses the free throw"):a.m===a.n?a.n===2?"makes both":`makes all ${a.n===3?"three":a.n}`:a.m?`makes ${a.m} of ${a.n}`:a.n===2?"misses both":`misses all ${a.n===3?"three":a.n}`; if(a.x9&&BBX9[a.x9]){ const X=BBX9[a.x9]; W.call=X.c; W.x9=X; W.txt=`${bbFill(X.f,Object.assign({},o,{t:dt}))}: ${w} ${ms}` } else W.txt=a.a1?`${w} ${ms}`:`${w} is fouled${a.late?" to stop the clock":a.n===3?" on the three":""}, ${ms}`; if(a.kp){ const q=ln(tm,a.rj,""); W.txt+=q?`, and ${q} gets the rebound`:", and they keep the ball" } }
    return W }
  const pbCfNm=(d,pi,cf)=>BBCF[cf.z][pbSeed(d,pi,"cn")%3];
  /* the rest of a telecast's score bug: the shot clock, each side's fouls this half (or quarter) and its timeouts, all as they stand at this
     moment of the picture and never ahead of it. Fouls: what the stretches before came to, and in this one the ones seen (a trip to the line,
     a basket and one) with the common fouls spread over it */
  function pbBugOf(d,plan,pi,u,f,acts,G,tw,PT){
    const D=live.drives||[], per=z=>z.seg>=8?bb69V()?1:"o"+z.seg:Math.floor(z.seg/(BB.quarters?2:4)), P0=per(d), prev=D.filter(z=>z.seg<d.seg&&z.fouls), last=prev[prev.length-1], old=prev.filter(z=>per(z)!==P0).pop(), z0={home:0,away:0};
    const FT=(p,side,upto)=>p.acts.reduce((n,a,k)=>n+(a.t==="ft"&&!pbTek(a)&&p.side!==side&&k<upto?1:0),0), na=acts.length, seenK=u<tw?0:Math.min(na,Math.floor(pbV(acts,u,tw))+1);
    const fl=["home","away"].map((s,i)=>{ const a=(last?last.fouls:z0)[s]||0, b=(old?old.fouls:z0)[s]||0; if(!d.fouls){ if(!d.partial)return 0; let n=a-b; for(let j=0;j<=pi;j++)n+=FT(plan.P[j],i,j<pi?99:seenK); return n } const all=plan.P.reduce((n,p)=>n+FT(p,i,99),0); let see=0; for(let j=0;j<=pi;j++)see+=FT(plan.P[j],i,j<pi?99:seenK); const CF=pbCommon(d,plan); let w=0, nc=0; Object.keys(CF).forEach(j=>{ const x=CF[j]; if(x.s!==i)return; nc++; if(+j<pi||+j===pi&&PT&&u>=(x.of?tw+(1-tw)*pbU(acts,na-0.62):PT.tb+(tw-PT.tb)*x.r))w++ });
      return Math.max(0,a-b+Math.min((d.fouls[s]||0)-a,see+w+Math.floor(Math.max(0,(d.fouls[s]||0)-a-all-nc)*f))) });
    const to=["home","away"].map(s=>{ let n=BB_GD.timeouts; D.forEach(z=>{ if(z.seg<=d.seg)(z.ev||[]).forEach(e=>{ if(e.k==="to"&&e.side===s&&e.left!=null&&(z!==d||((e.u||0)%100)/100<=f))n=Math.min(n,e.left) }) }); return n });
    /* the shot clock: 24 or 30 when they get it, 14 or 20 for an offensive rebound, off when the period has less left than it does */
    let sc=null; if(PT){ const full=BB.quarters?24:30, again=BB.quarters?14:20, ks=u<tw?-1:Math.min(na-1,Math.floor(pbV(acts,u,tw))), ph=ks<0?0:pbV(acts,u,tw)-ks, a=ks>=0?acts[ks]:null; let from=0, n=full;
      for(let k=0;k<=ks;k++)if((acts[k].t==="miss"||acts[k].kp)&&acts[k].reb==="off"&&(k<ks||ph>=0.8)){ from=tw+(1-tw)*pbU(acts,k+0.8); n=again }
      /* it never sticks at 1 while they play on: a trip drawn longer than the clock allows has it run a little slower, to be at 1 or 2 when the shot goes. A violation goes all the way to 0 and stays there */
      const over=a&&ks===na-1&&ph>=(a.t==="to"?a.hold===2?0.38:0.45:0.78), vio=a&&a.t==="to"&&a.hold===2; let ke=Math.max(0,ks); while(ke<na-1&&!((acts[ke].t==="miss"||acts[ke].kp)&&acts[ke].reb==="off"&&(ke>ks||ph<0.8)))ke++; const z=acts[ke], used=(tw+(1-tw)*pbU(acts,ke+(z.t==="to"?vio?0.38:0.45:z.t==="ft"?0.02:0.78))-from)*G, rate=used>0&&(vio||used>n-1.2)?(vio?n:n-1.2)/used:1;
      sc=a&&a.t==="ft"?null:vio&&over?0:over?full:Math.max(vio?0:1,Math.ceil(n-(u-from)*G*rate));
      const L=clockAt(d.seg,f), q=/(\d+):(\d+)/.exec(L); if(q&&sc!=null&&+q[1]*60+ +q[2]<sc)sc=null }
    const c9=bb69V(), lim=BB.quarters?5:c9?6:7; return {sc,fl,bon:fl.map((n,i)=>fl[1-i]>=lim&&(c9?fl[1-i]>=9?"BONUS":"1 & 1":true)),to,max:BB_GD.timeouts} }
  /* which trip each timeout of this stretch comes before (its own moment, moved on to the next dead ball: never into a break), one at most to a trip */
  const pbTmo=(d,plan)=>{ if(d._tmo&&d._tmo.n===(d.ev||[]).length&&d._tmo.p===plan.P.length)return d._tmo.L; const L={}; (d.ev||[]).forEach(e=>{ if(e.k!=="to")return; if(e.late&&e.pi!=null){ if(plan.P[e.pi])L[e.pi]=e; return } const f=((e.u||0)%100)/100; let i=-1; { let bd=0.4; Object.keys(d._wh||{}).forEach(z=>{ const j=+z, m=Math.abs(plan.P[j].at/plan.tot-f); if(!L[j]&&m<bd&&!(j===0&&(d.seg===0||d.seg>=8))){ bd=m; i=j } }) } if(i<0)i=plan.P.findIndex((q,j)=>q.at/plan.tot>=f&&!q.trans&&!L[j]&&!(j===0&&(d.seg===0||d.seg>=8))); if(i<0)for(let j=plan.P.length-1;j>0;j--)if(!plan.P[j].trans&&!L[j]){ i=j; break } if(i>=0)L[i]=e }); d._tmo={n:(d.ev||[]).length,p:plan.P.length,L}; return L };
  /* what it is about: the other side's run, when there is one (counted off this stretch's own trips) */
  const pbRunTxt=(plan,pi,sd,g)=>{ let r=0, z=0; for(let j=pi-1;j>=0;j--){ const q=plan.P[j]; if(q.side===sd&&q.pts)break; if(q.side!==sd)r+=q.pts; z++ } return r>=6?`${sd?g.home:g.away} on ${aN(r)} ${r}-0 run`:"" };
  const PB_NM={pnr:"High pick and roll",roll:"Roll to the rim",pop:"Pick and pop",kick:"Drive and kick",iso:"Clear out",iso0:"Clear out",post:"Feed the post",cut:"Backdoor cut",pin:"Pin down",swing:"Swing it round"};
  const pbBoard=(PLAY,av,no)=>{ const c=p=>[Math.max(0,Math.min(1,(p[0]-0.5)*2)),Math.max(0,Math.min(1,p[1]))], n=16, t0=-Math.min(av,5.5), ln=[0,1,2,3,4].map(i=>Array.from({length:n+1},(_,j)=>c(PLAY.pos(i,t0*(1-j/n))))), ps=(PLAY.pass||[]).filter(z=>z[0]>t0&&z[0]<0).map((z,k,L)=>{ const all=PLAY.pass.indexOf(z), from=all>0?PLAY.pass[all-1][1]:PLAY.h0||0; return from===z[1]?null:[c(PLAY.pos(from,z[0])),c(PLAY.pos(z[1],Math.min(0,z[0]+0.4)))] }).filter(Boolean);
    const arc=[]; for(let a=0;a<=24;a++){ const v=-1.35+a*2.7/24; arc.push([0.89-Math.cos(v)*7.24/14.3,0.5+Math.sin(v)*7.24/15.24]) } return {nm:PB_NM[PLAY.nm]||"The next one",ln,ps,no,court:[[[1,0],[1,1],[0,1],[0,0],[1,0]],[[1,0.34],[0.595,0.34],[0.595,0.66],[1,0.66]],[[1,arc[0][1]]].concat(arc,[[1,arc[24][1]]]),[[0.915,0.44],[0.915,0.56]]]} };
  function pbDraw(x,W,H){
    const PB=live.pb, d=PB.d, plan=pbPlan(d), cf0=pbCommon(d,plan), el=PB.frozen!=null?PB.frozen:mNow()-PB.at, ZR=pbShare(d,plan,el/Math.max(1,PB.ms)), f=Math.max(0,Math.min(0.9999,ZR[0])), T=f*plan.tot; hlReelCut("b|"+d.seg,ZR[1],ZR[2]); hlPage(()=>{ PB.tShown=T; PB.tD=d });   /* round 136: what the court has drawn (liveStats, liveLines) */
    const g=live.g, kits=hlKits(g.home,g.away), r=Math.max(5,W/80);
    let pi=plan.P.findIndex(q=>T<q.at+q.w); if(pi<0)pi=plan.P.length-1;
    const cur=plan.P[pi], u=(T-cur.at)/cur.w;   // 0..1 through this possession
    // the score: every basket of the possessions before this one, and this one's once it has dropped
    pbDraw._now={pi,u,trip:cur,next:plan.P[pi+1]||null};
    let hs=PB.h0, as=PB.a0; for(let j=0;j<pi;j++){ if(plan.P[j].side===0)hs+=plan.P[j].pts; else as+=plan.P[j].pts }
    const home=cur.side===0, aT=home?g.home:g.away, dT=home?g.away:g.home, c={home:home,rv:bbRev(d.seg)}, lh=home!==c.rv /* the side with the ball goes to the right of the picture */;
    const bnA=!!(d.bn&&d.bn[home?"home":"away"]), bnD=!!(d.bn&&d.bn[home?"away":"home"]);
    const NM=pbDraw._n=pbDraw._n&&pbDraw._n.d===d&&pbDraw._n.pi===pi?pbDraw._n:{d:d,pi:pi,home:hlNamed(g.home,pbFive(g.home,d,0,pi)),away:hlNamed(g.away,pbFive(g.away,d,1,pi))};
    const an=home?NM.home:NM.away, dn=home?NM.away:NM.home;
    // round 136: engine 43 on, an act's men are the engine's own (a.j, a.rj, a.sj: the box's tokens), whoever holds that spot
    // in the five drawn (two men named at one spot in a possession left the first under the second's name)
    const nj=(tm,j,q)=>j!=null?(hlNamed(tm,[j])[0]||q):q; let anD=an, dnD=dn;
    // phases: bring it up (to tb), work it round (to tw), then the possession's acts share the rest
    const acts=cur.acts, na=acts.length, G=cur.w/plan.tot*spanOf(d)*60, gs=(d.seg*spanOf(d)+f*spanOf(d))*60, PT=BB_RT?pbTimes(G,acts,cur.trans):null, tb=PT?PT.tb:0.22, tw=PT?PT.tw:0.42; if(u>=tw)for(let z=Math.min(na-1,Math.floor(pbV(acts,u,tw)))-1;z>=0;z--)if(acts[z].kp){ if(home)hs+=acts[z].m; else as+=acts[z].m } /* the free throws they made before they kept the ball stay on the board (1 January 2027) */
    const seed=pbSeed(d,pi,"p"), rr=mulberry32(seed>>>0);
    const passes=[]; { let h=0; const n=PT?PT.np:1+Math.floor(rr()*3); for(let k=0;k<n;k++){ let q=Math.floor(rr()*5); if(q===h)q=(q+1)%5; passes.push(q); h=q } }
    const clkS=BB_RT?gs:mNow()/1000;   // round 111: the men's drift on the game's clock (a frozen frame is still)
    const sway=(i)=>[Math.sin(clkS*1000/700+i*1.7)*0.01,Math.cos(clkS*1000/830+i*2.3)*0.016];
    // the set they run: five out, four out and one in, horns, a post-up (from the possession's own hash; a side that
    // lives on threes spreads the floor more often)
    const SETS=[ATT,[[0.66,0.5],[0.8,0.06],[0.8,0.94],[0.72,0.2],[0.72,0.8]],[[0.64,0.5],[0.79,0.1],[0.79,0.9],[0.8,0.39],[0.8,0.61]],[[0.66,0.5],[0.78,0.12],[0.76,0.86],[0.84,0.7],[0.9,0.38]]];
    const offK=(()=>{ try{ return live.eng&&live.eng.S&&live.eng.S[home?"home":"away"].off }catch(e){ return null } })();
    const setW=offK==="threes"?[20,45,15,20]:offK==="paint"?[25,10,25,40]:offK==="pnr"?[30,15,40,15]:[34,22,22,22];
    const R34=typeof ENGINE_V!=="undefined"&&ENGINE_V>=34;
    /* a man keeps his side of the floor from trip to trip (the visitors' set is drawn the other way up): everyone used to cross through the middle on the way up, all ten in a clump at half court */
    const own=A=>R34&&!home?A.map(p=>[p[0],1-p[1]]):A;
    /* how each of them plays, seen on the floor (24 December 2026): bigs on the blocks or everybody outside, the paint walled off or every man picked up the length of the floor */
    const SB=typeof BBK_D!=="undefined"&&d.wh?d.wh.find(z=>z[0]===pi&&z[1]===cur.side&&z[4]):null, styO=bbStyOf(d,aT), styD=SB?Object.assign({},bbStyOf(d,dT),{def:BBK_D[SB[5]].xs}):bbStyOf(d,dT);
    /* the play they run (bbSet, 71_sets.js): what the engine says comes of the trip, played as basketball */
    /* what he likes to do with it, and when the ball will really leave his hand (pbBall3 has the flight): bbFin */
    const finO=()=>{ const a=acts[0], F5=pbFive(aT,d,cur.side,pi), g=k=>pbSk(aT,F5,k)[a.who], aS=(1-tw)*G*pbS(acts,0), h=n=>(pbSeed(d,pi,n)%1000)/1000, rim=!a.three&&pbRim(d,plan,pi), z=isBlk(a,d,pi,0)?0:0.3*aS-Math.min(0.47*aS,-m3Shot([a.three?-6.6:rim?-0.7:-2.8,a.three?3:1],a.t==="make",[h("s0a"),h("s0b"),h("s0c"),h("s0d")]).t0); return {sg:pbSg(d,plan,pi),w:a.who,three:!!a.three,rim,seed,dl:Math.max(-0.4,Math.min(1.4,z)),pst:g("pst"),mid:g("mid"),hdl:g("hdl"),fin:g("fin")} };
    /* a real possession that ended as this one does (bbReal, 71_real.js) */
    const realZ=()=>{ /* the same start ST has below, asked first */ const L0=own(ATT), Q=pbDraw.st, v=pbPrev(d,plan,pi), sA=home?0:1, bk=p=>home?p:[1-p[0],1-p[1]], on=Q&&v&&Q.rk===hlRk()&&Q.d===v.d&&Q.pi===v.pi&&Q.pos["0|0"], A0=on?[0,1,2,3,4].map(i=>bk(Q.pos[sA+"|"+i])):L0.map((p,i)=>[1-(p[0]+(RIM[0]-p[0])*0.22),p[1]+(RIM[1]-p[1])*0.22]); return pbStart(d,plan,pi,A0,on&&Q.ball?bk(Q.ball):null) };
    const realO=()=>{ const a=acts[0], go=a.t==="make"||a.t==="miss"; if(pbDraw.noReal||a.jb||isOop(a,d,pi,0,cur.trans))return null; const F5=pbFive(aT,d,cur.side,pi), f=go?finO():{dl:0,pst:0.5,mid:0.5,hdl:0.5,fin:0.5}, Z=realZ(); return bbReal({sg:f.sg||null,as:a.t==="make"&&a.as!=null?F5.indexOf(a.as):-1,w:a.who,kind:a.t==="ft"?"foul":a.t==="to"?"to":a.three?"three":f.rim?"rim":"mid",made:a.t==="make",trans:!!cur.trans,c:Z.c,src:Z.k==='live'?null:Z.src,av,dl:f.dl,seed,off:offK,shot:styO.shot,ob:pbSk(aT,F5,"obm"),sv:pbSk(aT,F5,"spd"),pst:f.pst,mid:f.mid,hdl:f.hdl,fin:f.fin}) };
    const uR=tw+(1-tw)*pbU(acts,acts[0].t==="ft"?0.02:acts[0].t==="to"?0.42:0.45), av=Math.max(0.6,(uR-tb)*G), sR=(u-uR)*G, PLAY=R34&&!pbDraw.old?(pbDraw._pl&&pbDraw._pl.k===seed&&pbDraw._pl.o===offK+styO.shot?pbDraw._pl.p:(pbDraw._pl={k:seed,o:offK+styO.shot,gl:pbSk(dT,pbFive(dT,d,1-cur.side,pi),"pd"),p:(SB?null:realO())||bbFin(bbSet({set:SB?SB[4]:null,ob:pbSk(aT,pbFive(aT,d,cur.side,pi),"obm"),sv:pbSk(aT,pbFive(aT,d,cur.side,pi),"spd"),who:acts[0].who,t:acts[0].t,three:!!acts[0].three,seed,trans:!!cur.trans,oop:isOop(acts[0],d,pi,0,cur.trans)?0.3*(1-tw)*G*pbS(acts,0)-OOP_C:0,rim:pbRim(d,plan,pi),off:offK,av,shot:styO.shot}),isOop(acts[0],d,pi,0,cur.trans)||acts[0].t!=="make"&&acts[0].t!=="miss"?{}:finO())}).p):null;
    const RL=!!(PLAY&&PLAY.real!=null), SET=PLAY?own([0,1,2,3,4].map(i=>PLAY.pos(i,-av))):own(SETS[pickBy(setW,seed)]);
    // off the ball: men cut and relocate through the half-court (a slow figure of eight round their spot)
    const cutT=clkS;
    // round 121 (Ian: "people are just moving around in circles in the same area of the court ... real players move all
    // over the court"): engine 34 and on, each man off the ball runs a route of his own through the half-court for the
    // possession (cuts to the rim, relocations to a corner or a wing, a pop to the elbow), from the possession's hash:
    // he runs, stops, reads, runs again, each man to his own timing, never the same loop twice. Speed is held by the
    // legs clamp below. Older seasons keep the drift they had.
    const SPOTS=[[0.92,0.06],[0.92,0.94],[0.79,0.12],[0.79,0.88],[0.69,0.28],[0.69,0.72],[0.66,0.5],[0.83,0.37],[0.83,0.63],[0.91,0.4],[0.91,0.6],[0.75,0.5],[0.87,0.2],[0.87,0.8]];
    // the five routes made together: at each step a man's next spot is one of the five nearest to him (a cut, not a sprint
    // across the floor) that no team-mate is heading for at that step (they kept arriving on top of each other)
    const routes=()=>{ const R=[0,1,2,3,4].map(i=>{ const rq=mulberry32((seed^Math.imul(i+1,0x9E3779B1))>>>0); return {rq,W:[SET[i]],n:2+Math.floor(rq()*2),off:rq()*0.5,mv:0.55+rq()*0.25} });
      for(let k=0;k<3;k++){ const used=new Set(); R.forEach(r=>{ if(k>=r.n)return; const c=r.W[r.W.length-1], near=SPOTS.map((q,z)=>[Math.hypot((q[0]-c[0])*28,(q[1]-c[1])*15),z]).filter(x=>x[0]>2&&!used.has(x[1])).sort((a,b)=>a[0]-b[0]).slice(0,5);
        const z=near.length?near[Math.floor(r.rq()*near.length)][1]:null; if(z==null)return; used.add(z); r.W.push(SPOTS[z]) }) }
      return R.map(r=>({W:r.W,off:r.off,mv:r.mv})) };
    const RT=R34?(pbDraw._rt&&pbDraw._rt.k===seed?pbDraw._rt.r:(pbDraw._rt={k:seed,r:routes()}).r):null;
    const along=(i,uu)=>{ const r=RT[i], n=r.W.length-1, s0=Math.max(0,Math.min(0.9999,(uu-tb)/(1-tb)*(1+r.off)-r.off*0.5)); if(s0<=0)return r.W[0];
      const k=Math.min(n-1,Math.floor(s0*n)), ph=s0*n-k, e=ph<r.mv?hlEase(ph/r.mv):1, a=r.W[k], b=r.W[k+1]; return [hlLerp(a[0],b[0],e),hlLerp(a[1],b[1],e)] };
    let WD=null, VIO=0, SO=0, SV=-1, KO=null, SCR=null, OFD=-1, DVL=-1, DVD=-1, TEE=0, FTR=null, HSL=null, HEAT=null, FS=null, A1=null, in3=null, ftOn=0, att=SET.map((p,i)=>{ const s=sway(i); if(RL){ const q=PLAY.pos(i,sR); return [q[0],home?q[1]:1-q[1]] } if(PLAY){ const q=PLAY.pos(i,sR), z=Math.min(1,Math.abs(sR)/6); return [Math.min(0.955,q[0]+s[0]*0.25*z),Math.max(0.025,Math.min(0.975,(home?q[1]:1-q[1])+s[1]*0.25*z))] } if(R34){ const q=along(i,u); return [Math.min(0.95,q[0]+s[0]*0.4),Math.max(0.03,Math.min(0.97,q[1]+s[1]*0.4))] }
      const cx=Math.sin(cutT*0.9+i*2.1+seed%7)*0.035, cy=Math.sin(cutT*1.8+i*1.3)*0.05; return [Math.min(0.95,p[0]+s[0]+cx),Math.max(0.03,Math.min(0.97,p[1]+s[1]+cy))] }), ball, held=true, lift=0, top="", end="", endInk=null;
    /* the man guarding a cutter sees it go and then goes: a beat late, less for a good one */
    const late=(A,bi)=>A.map((p,i)=>{ if(i===bi)return p; const g=0.16+0.3*(1-pbDraw._pl.gl[i]), a=PLAY.pos(i,sR-g), b=PLAY.pos(i,sR); return [p[0]+a[0]-b[0],p[1]+(a[1]-b[1])*(home?1:-1)] });
    const defOf=(A,bi)=>RL?bbRealGuard(PLAY,A,sR,home?1:-1,pbDraw._pl.gl,styD.def,bi>=0?bi:0,ball&&ball.length?ball:A[bi>=0?bi:0],RIM):PLAY&&bi>=0&&A[bi]?bbGuard(late(A,bi),bi===holder&&ball&&ball.length?ball:A[bi],bi,RIM,styD.def):A.map(([a,y],i)=>{ const dd=i===bi?0.3:0.22; return [hlLerp(a,RIM[0],dd),hlLerp(y,RIM[1],dd)] });
    const SH3=[[0.92,0.035],[0.77,0.14],[0.69,0.5],[0.77,0.86],[0.92,0.965]];
    const spotOf=(a,k)=>{ if(PLAY&&k===0)return home?PLAY.sp:[PLAY.sp[0],1-PLAY.sp[1]]; const z=pbSeed(d,pi,"sp"+k); return a.three?SH3[z%5]:z%5<3?[0.925,0.5+((z>>3)%7-3)*0.02]:[0.84,0.36+((z>>4)%5)*0.07] };
    const surname=q=>q&&q[1]?String(q[1]):"";
    const brdOf=(a,k)=>{ const tpn=acts[k+1]&&acts[k+1].tp, hh=q=>(pbSeed(d,pi,q+k)%1000)/1000, off3=a.t==="miss"&&a.reb==="off", i3=a.t==="miss"&&a.rb!=null?a.rb:(a.who+1+pbSeed(d,pi,"cr"+k)%4)%5; let to3=tpn?[RIM[0]-(0.5+0.5*hh("rx"))/28.65,0.5+(hh("ry")-0.5)*1.5/15.24]:[RIM[0]-(0.9+(a.three?2.6:1.5)*hh("rx"))/28.65,0.5+(hh("ry")-0.5)*(a.three?5:3)/15.24]; /* his own miss: he goes after it as far as a man gets in the time, and it comes long to him */ const own3=off3&&i3===a.who&&!!PLAY&&(k===0||!!twoOf(k)); if(own3){ const P=k?twoOf(k).sp:spotOf(a,0), z=Math.min(1,3/Math.max(0.1,Math.hypot((to3[0]-P[0])*28.65,(to3[1]-P[1])*15.24))); to3=[P[0]+(to3[0]-P[0])*z,P[1]+(to3[1]-P[1])*z] } return {off3,i3,to3,own3} };
    /* a second go (bbTwo, 71_real.js): from where the ten are as the board comes down, which is worked out and not taken from the picture, so it is the same however he got here. s: seconds from the end of act k */
    const aSk=k=>(1-tw)*G*pbS(acts,k), twEnd=(k)=>{ const a=acts[k], aS2=aSk(k); if(a.t==="to")return 0.42*aS2; const h=n=>(pbSeed(d,pi,n)%1000)/1000, id="s"+k; return isBlk(a,d,pi,k)?0.45*aS2:0.75*aS2-Math.min(0.47*aS2,-m3Shot([a.three?-6.8:-1.6,a.three?2:0.8],a.t==="make",[h(id+"a"),h(id+"b"),h(id+"c"),h(id+"d")]).t0) };
    const twoAt=(k,s,H)=>{ const gl=pbDraw._pl.gl, sg=home?1:-1, sw=D=>{ const a=acts[k]; if(a.bj!=null&&a.bs!==a.who){ const z=D[a.who]; D[a.who]=D[a.bs]; D[a.bs]=z } return D }; if(k===0){ const v=s, A=[0,1,2,3,4].map(i=>{ const q=PLAY.pos(i,v); return [q[0],home?q[1]:1-q[1]] }), w=acts[0].who; if(!RL)A[w]=spotOf(acts[0],0).slice(); return {A,D:sw(RL?bbRealGuard(PLAY,A,v,sg,gl,styD.def,w,A[w],RIM):bbGuard(A,A[w],w,RIM,styD.def).map(p=>p.slice()))} } return {A:[0,1,2,3,4].map(i=>H.pos(i,s)),D:sw([0,1,2,3,4].map(i=>H.dpos(i,s)))} };
    const twoOf=k=>{ if(!(PLAY&&k>0&&typeof m3Shot==="function"&&!pbDraw.noTwo))return null; const id=d.seg+"|"+pi+"|"+seed+"|"+na+"|"+offK+styO.shot, Z=pbDraw._two&&pbDraw._two.id===id&&pbDraw._two.d===d?pbDraw._two:(pbDraw._two={id,d,L:[]}); if(Z.L[k]!==undefined)return Z.L[k]; const a0=acts[k-1], a=acts[k]; if(a0.t!=="miss"||a0.reb!=="off"||a0.rb==null||!(a.t==="make"||a.t==="miss"||a.t==="to")||a.jb||isOop(a,d,pi,k,cur.trans)||k>1&&!twoOf(k-1))return Z.L[k]=null;
      const e0=k>1?twEnd(k-1):0.45*aSk(k-1), sE=aSk(k-1)-e0, H=k>1?Z.L[k-1]:null, s1=twoAt(k-1,sE,H), s0=twoAt(k-1,sE-0.1,H), {to3}=brdOf(a0,k-1), v=(p,q)=>p.map((z,i)=>[(z[0]-q[i][0])*10,(z[1]-q[i][1])*10]); s1.A[a0.rb]=to3.slice(); s0.A[a0.rb]=to3.slice(); const T=twEnd(k), o=bbTwo({w:a.who,r:a0.rb,kind:a.t==="to"?"to":a.three?"three":"two",T,A:s1.A,D:s1.D,vA:v(s1.A,s0.A),vD:v(s1.D,s0.D),gl:pbDraw._pl.gl,xs:styD.def,seed:pbSeed(d,pi,"two"+k)}); if(o)o.T=T; return Z.L[k]=o };
    /* a timeout called before this trip: the clock stands while they talk it over (97_timeout3d) */
    if(R34&&u*G<0.3&&typeof m3Stop==="function"&&M3.rec&&d._wh&&d._wh[pi]&&!pbTmo(d,plan)[pi]){ const st=m3Stop("wh|"+d.seg+"|"+pi,2100); if(st>=0){ /* a whistle straight after a basket has to be for something: nobody can come on for a basket alone. The inbounds pass knocked out, a foot to it, now and then the floor or the clock (30 December 2026: a dozen a game said only that play was stopped) */
        const h9=(strHash("wh|"+d.seg+"|"+pi+"|"+aT)>>>0)%100, w9=d._wh[pi]===1?["arrow","Out of play",`Changes made. ${aT} to throw it in`]:h9<62?["arrow","Out of bounds",[`Off a ${dT} hand. ${aT} keep it, and changes are made`,`The pass in is knocked away. Still ${aT}'s, with changes`][h9%2]]:h9<78?["arrow","Kicked ball",`A ${dT} foot to the pass in. ${aT} again, with changes`]:h9<90?["contact","Play is stopped",`A wet patch under the basket is wiped up. Changes made`]:["contact","Play is stopped",`The clock is put right. Changes made, ${aT} to throw it in`];
        m3Hint({cut:"ref",sig:{k:w9[0],pre:w9[0]==="contact"?"fist":undefined,t:st,t0:0.6,t1:1.4,d2:lh?-1:1,id:"wh"+d.seg+"|"+pi,a:w9[1],b:w9[2],ink:kits[home?0:1].fill}}) } }
    if(R34&&u*G<0.8&&typeof m3Tmo==="function"&&M3.rec){ const e=pbTmo(d,plan)[pi]; if(e){ const sd=e.side==="home"?0:1, mine=PLAY&&aT===S.myTeam?pbBoard(PLAY,av,pbFive(aT,d,cur.side,pi).map(i=>shirtNo(aT,i))):null;
      if(m3Tmo(x,W,H,{key:d.seg+"|"+pi,side:sd,left:e.left,why:pbRunTxt(plan,pi,sd,g),five:[pbFive(g.home,d,0,pi),pbFive(g.away,d,1,pi)],play:mine&&Object.assign(mine,{side:cur.side})})){ const ck=clockAt(d.seg,f);
        hlBug(x,W,H,{home:g.home,away:g.away,hs,as,hk:kits[0],ak:kits[1],clock:ck,bk:typeof BB_GD!=="undefined"&&!hlBug.old?pbBugOf(d,plan,pi,u,f,acts,G,tw,PT):null}); hlTicker(x,W,H,`${ck} \u00b7 Timeout, ${sd?g.away:g.home}`,8.01); return } } }
    /* a real trip's ball, by its passes: they run on into the act, up to the last of them, the one he shoots off */
    const rBall=()=>{ const L=PLAY.pass; let k=L.length-1; while(k>=0&&sR<L[k][0])k--; const from=k>0?L[k-1][1]:PLAY.h0, to=k>=0?L[k][1]:PLAY.h0, a=att[from], b=att[to], fl=Math.max(0.32,Math.hypot((b[0]-a[0])*28.65,(b[1]-a[1])*15.24)/11.5+0.08), z=k<0?1:(sR-L[k][0])/fl; if(z<1){ ball=[hlLerp(a[0],b[0],z),hlLerp(a[1],b[1],z)]; held=false; holder=-1 } else { holder=to; held=true; ball=[b[0]-0.012,b[1]] } return k<L.length-1||z<1 };
    let holder=0, def, tip=0, tipA=4, tipD=4;
    const clk=clockAt(d.seg,f);
    /* where the ten of them stood when the last trip ended: as the picture left them, or (after a cut) about where they would have been */
    const ST=(()=>{ if(!R34)return null; const key=d.seg+"|"+pi+"|"+cur.side, o=pbDraw._s0; if(o&&o.key===key&&o.d===d)return o; const Q=pbDraw.st, v=pbPrev(d,plan,pi), bk=p=>home?p:[1-p[0],1-p[1]], sA=home?0:1, on=Q&&v&&Q.rk===hlRk()&&Q.d===v.d&&Q.pi===v.pi&&Q.pos["0|0"], L0=own(ATT), D=defOf(L0,-1).map(p=>[1-p[0],p[1]]);
      const A0=on?[0,1,2,3,4].map(i=>bk(Q.pos[sA+"|"+i])):D, S0=on?[0,1,2,3,4].map(i=>bk(Q.pos[(1-sA)+"|"+i])):L0.map(p=>[1-p[0],p[1]]), Z=pbStart(d,plan,pi,A0,on&&Q.ball?bk(Q.ball):null);
      /* on a break one or two of them are back, the rest chase it: how long after the ball each is up with the play */
      const nb=1+pbSeed(d,pi,"nb")%2, ord=[0,1,2,3,4].sort((a,b)=>S0[b][0]-S0[a][0]), late=[]; ord.forEach((i,z)=>{ late[i]=z<nb?0.1:1.5+0.3*z }); if(isChs(cur.acts[0],d,pi,0,cur.trans))late[cur.acts[0].bs]=0.25; return pbDraw._s0={key,d,on:!!on,A0,S0,Z,late} })();
    /* the man who took it out behind the basket trails the play: he had to be in his place as the ball was over half way, and sprinted there every trip */
    const TI=RL&&ST&&!cur.trans&&ST.Z.k!=="live"&&!((d.seg===0||d.seg>=8)&&pi===0)?(()=>{ const i=ST.Z.src, TB=tb*G, g=PLAY.pass.find(q=>q[1]===i), k=ST.Z.k; const IB=k==="base"?Math.min(2.7,TB*0.42):Math.min(2.5,TB*0.42), at=k==="side"?[ST.Z.at[0],ST.Z.at[1]?1.03:-0.03]:[-0.022,ST.Z.y3=SET[i][1]<0.5?0.36:0.64], ft=acts[0].t==="ft", W=x=>own([0,1,2,3,4].map(j=>PLAY.pos(j,Math.min(ft?0:9,x-av))))[i];
      /* he throws it in from the side he will run up (it went by the last picture drawn, and watched again he could come up the other side) */
      /* he runs straight for where his place will be when he gets there, at a run and not a sprint (he was led at a place that was moving, so the two speeds added up: 7 metres a second, trip after trip; 26 December 2026), and he is there before the ball comes to him */
      const mx=Math.max(0.05,Math.min(ft?6:av,g?g[0]+av-0.2:9)); let e=Math.min(3.2,av*0.8,mx), P=W(e); for(let k=0;k<4;k++){ const D=Math.hypot((P[0]-at[0])*28.65,(P[1]-at[1])*15.24); e=Math.max(0.05,Math.min(Math.max(Math.min(3.2,av*0.8),IB+D/4.7-TB),mx)); P=W(e) } return {i,IB,TE:TB+e,at,P} })():null;
    if(TI&&u>=tb&&u*G<TI.TE&&(acts[0].t!=="ft"||u<uR)){ const q=pbRun((u*G-TI.IB)/(TI.TE-TI.IB),0.2,0.1), p=TI.P; att=att.slice(); att[TI.i]=[hlLerp(TI.at[0],p[0],q),hlLerp(TI.at[1],p[1],q)] }
    if(u<tb){ // bring it up: from the other end, the defence getting back
      const e=hlEase(u/tb), mir=p=>[1-p[0],1-p[1]];
      att=att.map((p,i)=>{ const m=mir(defOf(ATT,-1)[i]); return [hlLerp(m[0],p[0],e),hlLerp(m[1],p[1],e)] });
      const ed=cur.trans?Math.pow(e,1.6):e;   // on the break the defence trails the ball up the floor
      def=defOf(att,0).map((p,i)=>{ const m=mir(ATT[i]); return [hlLerp(m[0],p[0],ed),hlLerp(m[1],p[1],ed)] });
      ball=[att[0][0]-0.015,att[0][1]];
      if(R34){ // from where the last trip ended, every man from where he stood when it did (pbStart: how the ball comes in)
        const sec=u*G, TB=tb*G, {Z,A0,S0}=ST, src=Z.src, c=Z.c, up=(a,b)=>(sec-a)/Math.max(0.2,b-a), lp=(a,b,q)=>[hlLerp(a[0],b[0],q),hlLerp(a[1],b[1],q)], far=(a,b)=>Math.hypot((a[0]-b[0])*28.65,(a[1]-b[1])*15.24);
        const IB=Z.k==="base"?Math.min(2.7,TB*0.42):Z.k==="side"?Math.min(2.5,TB*0.42):cur.trans?(src===c?0:1):Math.min(1.35,TB*0.25), A1=RL&&!tip?att.map(p=>p.slice()):SET, y3=Z.y3!=null?Z.y3:(Z.y3=A0[src][1]<0.5?0.36:0.64), spot=Z.k==="side"?[Z.at[0],Z.at[1]?1.03:-0.03]:[-0.022,y3];
        const go=Z.k==="base"?[0.11,y3<0.5?0.5:0.5]:Z.k==="side"?[Z.at[0]>0.5?Z.at[0]-0.13:Math.max(0.09,Z.at[0]-0.05),Z.at[1]?0.74:0.26]:[Math.min(0.5,A0[src][0]+0.1),A0[src][1]<0.5?0.27:0.73], fl=Math.min(IB*0.5,far(spot,go)/11+0.14);
        if(cur.trans)att=A1.map((p,i)=>lp(A0[i],p,pbRun(up(0,TB),0.16,0)));
        else att=A1.map((p,i)=>i===c?(src===c?lp(A0[i],p,pbRun(up(0,TB),0.15,0.15)):sec<IB*0.9?lp(A0[i],go,pbRun(up(IB*0.12,IB*0.9),0.3,0.4)):lp(go,p,pbRun(up(IB*0.9,TB),0.2,0.15)))
          :i===src&&Z.k!=="live"?(Z.k==="base"&&sec<IB*0.34?lp(A0[i],[0.035,0.5+(y3-0.5)*0.25],pbRun(up(0,IB*0.34),0.3,0.2)):sec<IB*0.6?lp(Z.k==="base"?[0.035,0.5+(y3-0.5)*0.25]:A0[i],spot,Z.k==="base"?pbRun(up(IB*0.34,IB*0.6),0.2,0.4):pbRun(up(0,IB*0.5),0.25,0.3)):sec<IB?spot:lp(spot,TI?TI.P:p,pbRun(up(IB,TI?TI.TE:TB*1.02),0.2,0.1)))
          :i===src?(sec<IB?lp(A0[i],lp(A0[i],p,0.03),up(0,IB)):lp(lp(A0[i],p,0.03),p,pbRun(up(IB,TB),0.2,0.15)))
          :lp(A0[i],p,pbRun(up(0.15*(i%3),TB*0.97),0.2,0.25)));
        def=defOf(A1,0); if(!cur.trans||RL)def=def.map((p,i)=>lp(S0[i],p,pbRun(up(0.1*i,TB*0.93),0.18,0.3)));
        if(!cur.trans&&styD.def==="press"&&TB>3&&Z.k!=="side"){ /* picked up the length of the floor: each goes to his man where he is, stays in front of him to half court, and the ball has company */
          const w0=hlEase(Math.max(0,Math.min(1,sec/1.5))), w1=1-hlEase(Math.max(0,Math.min(1,(sec-TB*0.62)/(TB*0.38)))), wp=w0*w1; if(wp>0)def=def.map((p,i)=>{ const m=att[i], g=(i===c?1.3:2.2)/28.65, q=[Math.max(0.02,m[0])+g,m[1]+(0.5-m[1])*0.08]; return lp(p,q,wp) }) }
        if(!pbDraw.oldLn&&!tip){ const L=bbLanes(att,def,A0,S0,A1,defOf(A1,0),c,src!==c?src:-1,TB); att=L.att; def=L.def }
        in3={k:Z.k,IB,fl,src,c,sec,spot,v:Z.v,la:Z.la,pG:Z.v?Z.v.q.w/Z.v.plan.tot*spanOf(Z.v.d)*60:0};
        if(sec>=IB||src===c){ holder=c; ball=[att[c][0]-0.012,att[c][1]] } else if(sec<IB-fl){ holder=src; if(Z.k!=="live"&&sec<IB*0.36){ held=false; holder=-1; ball=lp(Z.k==="base"?[1-RIM[0],RIM[1]]:spot,att[src],hlEase(sec/(IB*0.36))) } else ball=[att[src][0]-0.012,att[src][1]] }
        else { held=false; holder=-1; ball=lp(att[src],att[c],(sec-IB+fl)/fl) } }
      top=cur.trans?`${clk} · ${aT} on the break`:`${clk} · ${aT} bring it up`;
      // the opening tip: the two centres in the circle, the rest round it, the ball thrown up and won by the side the
      // engine gave the first trip to; then they run up the floor from there
      if(R34&&(d.seg===0||d.seg>=8)&&pi===0){ const tp=u/(tb*0.55), TA=[[0.37,0.47],[0.44,0.2],[0.462,0.82],[0.592,0.31],[0.4865,0.5]], TD=[[0.64,0.54],[0.542,0.15],[0.56,0.79],[0.4,0.69],[0.5135,0.5]] /* 29 December 2026: a little more room round the circle, a man of each side well back */, M=0.0328*W; if(!home)[TA,TD].forEach(A=>A.forEach(p=>{ p[1]=1-p[1] }));
        if(tp<1){ tip=tp<0.34?1:tp<0.6?2:3; att=TA.map(p=>p.slice()); def=TD.map(p=>p.slice()); held=false; holder=-1; top=`${clk} · The tip`;
          if(M3.rec&&!pbDraw.oldTip){ /* 31 December 2026 (Ian: "the tip off is off, the jump comes way too early"). They went up as the ball left the referee's hand, and were down again before it got to its top; it hung three metres up over him before that. He holds it at his chest, throws it
             up a little over a metre higher than they can reach, and they go for it as it comes down: they are at the top of the jump when a hand gets to it */ const m1=M; m3Hint({sf:1});
              if(tp<0.34){ ball=[0.5,0.478]; lift=1.25*m1 } else if(tp<0.6){ const q=(tp-0.34)/0.26; ball=[0.5,hlLerp(0.478,0.5,Math.min(1,q*2))]; lift=(1.35+7.43*q-5.58*q*q)*m1; if(q>0.74)tip=4 } else { const q=(tp-0.6)/0.22; ball=[hlLerp(0.5,att[0][0]-0.015,Math.min(1,q)),hlLerp(0.5,att[0][1],Math.min(1,q))]; lift=(3.2+1.6*q-3.5*q*q)*m1; if(q>=1){ held=true; holder=0; lift=0 } if(q>0.7)top=`${clk} \u00b7 ${aT} win the tip` } }
            else if(tp<0.34){ ball=[0.5,0.478]; lift=1.15*M } else if(tp<0.6){ const q=(tp-0.34)/0.26; ball=[0.5,hlLerp(0.478,0.5,Math.min(1,q*2))]; lift=(1.15+2.05*Math.sin(Math.min(1,q)*Math.PI*0.62))*M } else { const q=(tp-0.6)/0.4; ball=[hlLerp(0.5,0.392,q),0.5]; lift=hlLerp(3.1,1.2,q*q)*M; if(q>0.9)top=`${clk} · ${aT} win the tip` } }
        else { const z=hlEase((tp-1)/0.82), z1=SET; att=TA.map((p,i)=>[hlLerp(p[0],z1[i][0],z),hlLerp(p[1],z1[i][1],z)]); const D1=defOf(z1,0); def=TD.map((p,i)=>[hlLerp(p[0],D1[i][0],z),hlLerp(p[1],D1[i][1],z)]); ball=[att[0][0]-0.015,att[0][1]] } }
    }else if(u<tw){ // the ball round the floor
      if(RL){ rBall(); def=defOf(att,holder>=0?holder:0); top=`${clk} \u00b7 ${aT} ball` }
      else if(PLAY){ const L=PLAY.pass; let k=L.length-1; while(k>=0&&sR<L[k][0])k--; const from=k>0?L[k-1][1]:0, to=k>=0?L[k][1]:0, a=att[from], b=att[to], fl=Math.max(0.32,Math.hypot((b[0]-a[0])*28.65,(b[1]-a[1])*15.24)/11.5+0.08), z=k<0?1:(sR-L[k][0])/fl;
        if(z<1){ ball=[hlLerp(a[0],b[0],z),hlLerp(a[1],b[1],z)]; held=false; holder=-1; def=bbGuard(att,ball,to,RIM,styD.def) } else { holder=to; ball=[b[0]-0.012,b[1]]; def=bbGuard(att,ball,to,RIM,styD.def) } top=`${clk} \u00b7 ${aT} ball` }
      else { const v=(u-tb)/(tw-tb)*passes.length, k=Math.min(passes.length-1,Math.floor(v)), ph=v-k, from=k?passes[k-1]:0, to=passes[k];
      const pS=PT?(tw-tb)*G/passes.length:1, fl=PT?Math.min(0.6,Math.max(0.35,Math.hypot((att[to][0]-att[from][0])*28,(att[to][1]-att[from][1])*15)/11+0.1)/pS):0.35;
      if(ph<fl){ const e=PT?ph/fl:hlEase(ph/fl), a=att[from], b=att[to]; ball=[hlLerp(a[0],b[0],e),hlLerp(a[1],b[1],e)]; held=false; holder=-1 }
      else { holder=to; if(R34){ const hp=(ph-fl)/Math.max(0.01,1-fl), dv=pbSeed(d,pi,"dr"+k)%3, depth=dv===0?0.13:dv===1?0.07:0.03, side=(pbSeed(d,pi,"ds"+k)%2?1:-1)*0.06;   // he puts it on the floor: a drive at the rim and a kick out, a probe, or a jab
          const o=Math.sin(Math.min(1,hp)*Math.PI); att=att.slice(); att[to]=[Math.min(0.94,att[to][0]+depth*o),Math.max(0.05,Math.min(0.95,att[to][1]+side*o+(RIM[1]-att[to][1])*0.25*o))] }
        ball=[att[to][0]-0.012,att[to][1]] }
      def=defOf(att,holder); top=`${clk} · ${aT} ball` }
      { const cf=R34&&PT?pbCommon(d,plan)[pi]:null; if(cf&&!cf.of){ const uc=tb+(tw-tb)*cf.r, th=["1st","2nd","3rd"][cf.n-1]||cf.n+"th", nm0=pbCfNm(d,pi,cf), pd=d.seg>=8?"overtime":BB.quarters?"quarter":"half"; if(u>=uc&&(u-uc)*G<2.6){ if(typeof crMo==="function")crMo("hurt",home?0:1,"cf|"+d.seg+"|"+pi,0.75); top=`${clk} \u00b7 Foul on ${dT}, ${nm0}: their ${th} this ${pd}`;
          if((u-uc)*G<0.8&&typeof M3!=="undefined"&&M3.rec){ const st=m3Stop("cf|"+d.seg+"|"+pi,7000); if(st>=0&&st<2.5)m3Hint({cut:"ref",sig:{k:["hold","block","pi"][cf.z],pre:"fist",t:st,t0:0.8,t1:1.9,d2:lh?-1:1,id:"cf"+d.seg+"|"+pi,a:`Foul: ${nm0}`,b:`${dT}, ${th} of the ${pd}. Side out`,ink:kits[home?1:0].fill}});
            else if(st>=2.5&&st<5.1&&typeof m3Rx==="function"&&m3RxPick("cf|"+d.seg+"|"+pi,5)<3)m3Rx(home?1:0,m3RxPick("cq|"+d.seg+"|"+pi,2)?"rail":"whyo",st-2.5,"Didn't see a foul there");
            if(st>0.5)SO=st; if(st>=2.5)top=`${clk} \u00b7 ${aT} to throw it in` } } }
        /* saved (30 December 2026, Ian: "saving from going out of bounds"): it gets away from him toward the sideline, he goes after it, leaves his feet over the line and throws it back in to a team-mate, who gives it him again.
           Once a match or so, and the clock waits for it as it does for a whistle */
        else if(!cf&&R34&&PT&&typeof M3!=="undefined"&&M3.rec&&!pbDraw.old&&!pbDraw.noSv&&!cur.trans&&acts[0].t!=="ft"&&holder>=0&&pbSeed(d,pi,"sve")%1000<BB_SVE&&Math.abs(att[holder][1]-0.5)>0.24&&(!pbDraw._sv||pbDraw._sv.id!==d.seg+"|"+pi||pbDraw._sv.g===live)){ const id=d.seg+"|"+pi, Q=pbDraw._sv, uc=tb+(tw-tb)*(0.3+(pbSeed(d,pi,"svu")%35)/100); if(u>=uc&&(u-uc)*G<2.6){ const st=(u-uc)*G<0.9||Q&&Q.id===id&&Q.on?m3Stop("sv|"+id,pbSeed(d,pi,"svl")%100<42?8200:5600):-1;
          if(st>=0){ const lg=pbSeed(d,pi,"svl")%100<42; pbDraw._sv={id,lg,g:live,on:st<(lg?8.1:5.5),c:Q&&Q.id===id?Q.c:holder}; SV=st; if(lg&&st>3.2)SO=st-2.7; if(lg)top=st<1.5?`${clk} \u00b7 It gets away from ${surname(an[pbDraw._sv.c])}`:st<5.8?`${clk} \u00b7 ${surname(an[pbDraw._sv.c])} throws it off ${dn[pbDraw._sv.c]?(n=>n+(/s$/i.test(n)?"'":"'s"))(surname(dn[pbDraw._sv.c])):"his man's"} leg: ${aT} ball`:`${clk} \u00b7 ${aT} to throw it in`; else top=st<1.5?`${clk} \u00b7 It gets away from ${surname(an[pbDraw._sv.c])}`:`${clk} \u00b7 ${surname(an[pbDraw._sv.c])} saves it and throws it back in` } } }
        /* knocked away by his man and over the line: they keep it, and it is thrown in from there (31 December 2026, Ian: "balls being thrown or deflected out of bounds"). Two or three times a match */
        else if(!cf&&R34&&PT&&typeof M3!=="undefined"&&M3.rec&&!pbDraw.old&&!pbDraw.noSv&&!cur.trans&&acts[0].t!=="ft"&&holder>=0&&pbSeed(d,pi,"dfo")%1000<BB_DFL&&Math.abs(att[holder][1]-0.5)>0.16&&(!pbDraw._ko||pbDraw._ko.id!==d.seg+"|"+pi||pbDraw._ko.g===live)){ const id=d.seg+"|"+pi, Q=pbDraw._ko, uc=tb+(tw-tb)*(0.3+(pbSeed(d,pi,"dfu")%40)/100); if(u>=uc&&(u-uc)*G<2.6){ const st=(u-uc)*G<0.9||Q&&Q.id===id&&Q.on?m3Stop("ko|"+id,6500):-1;
          if(st>=0){ const c=Q&&Q.id===id?Q.c:holder; pbDraw._ko={id,g:live,on:st<6.4,c}; holder=c; KO={st,c,T:1.5,H:att[c].slice(),s:att[c][1]<0.5?-1:1}; if(st>KO.T)SO=st-KO.T+0.5; top=st<0.35?`${clk} \u00b7 ${aT} ball`:st<4?`${clk} \u00b7 ${dn[c]?surname(dn[c])+" knocks it":"Knocked"} out of bounds: ${aT} keep it`:`${clk} \u00b7 ${aT} to throw it in` } } }
        /* a kicked ball: a foot in the way of the pass, and it is thrown in from the side again. About once in a match (30 December 2026) */
        else if(!cf&&R34&&PT&&typeof M3!=="undefined"&&M3.rec&&!pbDraw.old&&pi>0&&!cur.trans&&passes.length>1&&acts[0].t!=="ft"&&pbSeed(d,pi,"kck")%1000<8){ const uc=tb+(tw-tb)*(0.35+(pbSeed(d,pi,"kcu")%40)/100); if(u>=uc&&(u-uc)*G<2.6){ top=`${clk} \u00b7 Kicked ball: ${aT} keep it`;
          if((u-uc)*G<0.8){ const st=m3Stop("kb|"+d.seg+"|"+pi,5200); if(st>=0&&st<2.3)m3Hint({cut:"ref",sig:{k:"arrow",t:st,t0:0.5,t1:1.7,d2:lh?-1:1,id:"kb"+d.seg+"|"+pi,a:"Kicked ball",b:`${aT} ball, side out`,ink:kits[home?0:1].fill}}); if(st>0.5)SO=st; if(st>=2.3)top=`${clk} \u00b7 ${aT} to throw it in` } } } }
    }else{ // the acts: shots, boards, the turnover, free throws
      const v=pbV(acts,u,tw), k=Math.min(na-1,Math.floor(v)), ph=v-k, a=acts[k], q=nj(aT,a.j,an[a.who]), nm=surname(q), TW=twoOf(k), aSn=(1-tw)*G*pbS(acts,k), s2=TW?ph*aSn-TW.T:0, dfo=(A,bi)=>TW?[0,1,2,3,4].map(i=>TW.dpos(i,s2)):defOf(A,bi); if(TW)att=att.map((p,i)=>TW.pos(i,s2));
      if(a.j!=null||a.rj!=null||a.sj!=null){ anD=an.slice(); dnD=dn.slice(); anD[a.who]=q; if(a.rj!=null){ if(a.reb==="off")anD[a.rb]=nj(aT,a.rj,an[a.rb]); else dnD[a.rb]=nj(dT,a.rj,dn[a.rb]) } if(a.sj!=null)dnD[a.st]=nj(dT,a.sj,dn[a.st]); if(a.bj!=null&&(ph<0.75||a.rj==null||a.rj%5!==a.bs))dnD[a.bs]=nj(dT,a.bj,dn[a.bs]) }
      { const M9=PLAY&&k===0?{play:PLAY}:{}, me=a.who, sp9=TW?TW.sp:a.t==="make"||a.t==="miss"?spotOf(a,k):att[me], g9=defOf(att,me)[me]; WD=pbWd(d,plan,pi,k,Object.assign(M9,{sp:sp9,at:att[me],guard:g9?Math.hypot((g9[0]-att[me][0])*28.65,(g9[1]-att[me][1])*15.24):9})); VIO=a.t==="to"&&WD.vio?1:0 }
      if(a.t==="to"){ const sq=dn[a.st], st=surname(sq), e=hlEase(Math.min(1,ph/0.5));
        /* a ball lost over the line: he goes after it, and now and then all the way to the floor (30 December 2026) */ if(WD.dvl&&ph>0.44&&typeof M3!=="undefined"&&M3.rec&&!pbDraw.old){ const y9=att[a.who][1], z9=hlEase(Math.min(1,(ph-0.44)/0.2)); att=att.slice(); att[a.who]=[att[a.who][0]+0.02*z9,Math.max(0.03,Math.min(0.97,y9+(y9<0.5?-1:1)*0.11*z9))]; if(ph>0.47)DVL=a.who }
        const at=att[a.who]; holder=a.who; ball=[hlLerp(at[0],0.5,ph>0.4?hlEase((ph-0.4)/0.6):0),hlLerp(at[1],0.5,ph>0.4?hlEase((ph-0.4)/0.6):0)]; held=ph>0.4;
        def=dfo(att,a.who); let tg=at; if(typeof M3!=="undefined"&&M3.rec&&!pbDraw.old&&pbLane(d,pi)){ /* he is in the lane to the nearest man the ball could go to */ let bd=1e9, m=-1; att.forEach((p,i)=>{ if(i===a.who)return; const l=Math.hypot((p[0]-at[0])*28.65,(p[1]-at[1])*15.24); if(l<3.5)return; const z=l+1.5*Math.hypot((def[a.st][0]-p[0])*28.65,(def[a.st][1]-p[1])*15.24); if(z<bd){ bd=z; m=i } }); if(m>=0){ const p=att[m], l=Math.hypot((p[0]-at[0])*28.65,(p[1]-at[1])*15.24), w=Math.min(0.62,3.6/l); tg=[at[0]+(p[0]-at[0])*w,at[1]+(p[1]-at[1])*w] } } def[a.st]=[hlLerp(def[a.st][0],tg[0],e),hlLerp(def[a.st][1],tg[1],e)];
        if(a.fast){ const tS=(ph-0.42)*aSn-0.28; if(tS>0)def=def.map((p,i)=>[p[0]-(i===a.st?3.2:2.4)*tS*tS/28.65,p[1]]) }
        if(R34&&typeof M3!=="undefined"&&M3.rec&&pbScr(d,pi,k,a)){ const t9=(ph-0.42)*aSn, L=SCR=[at[0]+0.03,Math.max(0.05,Math.min(0.95,at[1]+(at[1]<0.5?0.05:-0.05)))], g=hlEase(Math.max(0,Math.min(1,(t9+0.05)/0.6))); if(t9>-0.05){ att=att.slice(); att[a.who]=[hlLerp(at[0],L[0]-0.028,g),hlLerp(at[1],L[1]-0.02,g)]; def=def.slice(); const D=def[a.st]; def[a.st]=[hlLerp(D[0],L[0]+0.03,g),hlLerp(D[1],L[1]+0.02,g)] } if(t9>0.12){ DVL=a.who; DVD=a.st } }
        if(a.jb&&R34){ /* two men with their hands on it: the whistle, thumbs up, and it is thrown up between them (the college game goes by the arrow) */
          const jd=a.who, C0=[0.81,0.5], M=0.0328*W, st=typeof M3!=="undefined"&&M3.rec&&ph>=0.3&&ph<0.5?m3Stop("jb|"+d.seg+"|"+pi,3000):-1; def=defOf(att,a.who);
          if(ph<0.34||!BB.quarters){ const e2=hlEase(Math.min(1,ph/0.2)); def[jd]=[hlLerp(def[jd][0],at[0]+0.021,e2),hlLerp(def[jd][1],at[1],e2)]; ball=[at[0]+0.0105,at[1]]; held=true; holder=a.who }
          else { const z=(ph-0.34)/0.66, R9=[[0.695,0.5],[0.78,0.27],[0.79,0.74],[0.88,0.37],[0.87,0.66]], Q9=[[0.905,0.5],[0.83,0.24],[0.735,0.72],[0.74,0.32],[0.915,0.62]]; let n=0; att=att.map((p,i)=>i===a.who?[C0[0]-0.0135,0.5]:R9[n++]); n=0; def=def.map((p,i)=>i===jd?[C0[0]+0.0135,0.5]:Q9[n++]); tip=z<0.36?1:z<0.62?2:3; tipA=a.who; tipD=jd; held=false; holder=-1;
            if(tip===1){ ball=[C0[0],0.478]; lift=1.15*M } else if(tip===2){ const q=(z-0.36)/0.26; ball=[C0[0],hlLerp(0.478,0.5,Math.min(1,q*2))]; lift=(1.15+2.05*Math.sin(Math.min(1,q)*Math.PI*0.62))*M } else { const q=(z-0.62)/0.38, w0=def[(jd+1)%5]; ball=[hlLerp(C0[0],w0[0],q),hlLerp(0.5,w0[1],q)]; lift=hlLerp(3.1,1.2,q*q)*M } }
          if(st>=0)m3Hint({cut:"ref",sig:{k:"jump",t:st,t0:0.25,t1:1.9,d2:lh?-1:1,id:"jb"+d.seg+"|"+pi,a:"Held ball",b:BB.quarters?"Jump ball":`Possession arrow: ${dT}`,ink:"#F2D24B"}}) }
        if(a.of&&R34){ /* he goes through a man who was there first: the whistle, and the ball stays where it is */ const e2=hlEase(Math.min(1,ph/0.3)); def=defOf(att,a.who); def[a.who]=[hlLerp(def[a.who][0],at[0]+0.02,e2),hlLerp(def[a.who][1],at[1],e2)]; ball=[at[0],at[1]]; held=true; holder=a.who;
          const st9=typeof M3!=="undefined"&&M3.rec&&ph>=0.38&&ph<0.6?m3Stop("of|"+d.seg+"|"+pi,4300):-1, st=st9>=0?st9-1.3:-1; if((ph>0.3&&ph<0.7||st9>=0)&&(WD.kd==="chg"||!WD.kd))OFD=a.who; if(st>=0)m3Hint({cut:"ref",sig:{k:WD.kd==="arm"?"pi":WD.kd==="scr"?"block":"chg",pre:"fist",t:st,t0:0.8,t1:2.1,d2:lh?-1:1,id:"of"+d.seg+"|"+pi,a:WD.T?WD.T.a:"Offensive foul",b:`${dT} ball`,ink:kits[home?0:1].fill}}) }
        if(VIO){ /* a violation: the whistle goes with the ball still in his hands, and the official shows what it was */ if(WD.kd==="over"){ const z=Math.min(1,ph/0.46); att=att.slice(); att[a.who]=[hlLerp(at[0],at[0]<0.5?0.535:0.465,z),at[1]] } if(WD.kd==="line"){ const z=hlEase(Math.min(1,ph/0.36)); att=att.slice(); att[a.who]=[at[0],hlLerp(at[1],at[1]<0.5?0.004:0.996,z)] } def=defOf(att,a.who); ball=[att[a.who][0]-0.012,att[a.who][1]]; held=true; holder=a.who; const st=typeof M3!=="undefined"&&M3.rec&&ph>=(WD.kd==="over"?0.56:0.4)&&ph<(WD.kd==="over"?0.8:0.62)?m3Stop("vi|"+d.seg+"|"+pi,2700):-1; if(st>=0)m3Hint({cut:"ref",sig:{k:WD.T.s,t:st,t0:0.35,t1:1.75,d2:lh?-1:1,id:"vi"+d.seg+"|"+pi,a:WD.T.a,b:`${dT} ball`,ink:kits[home?1:0].fill}}) }
        if(a.hold===2&&R34){ const st=typeof M3!=="undefined"&&M3.rec&&ph>=0.4&&ph<0.62?m3Stop("sc|"+d.seg+"|"+pi,2400):-1; if(st>=0)m3Hint({cut:"ref",sig:{k:"tap",t:st,t0:0.3,t1:1.5,d2:lh?-1:1,id:"sc"+d.seg+"|"+pi,a:"Shot clock violation",b:`${dT} ball`,ink:kits[home?1:0].fill}}) }
        top=SCR&&ph>0.44?`${clk} \u00b7 Loose ball, and they are both on the floor for it`:`${clk} · ${nm||aT}`; end=a.jb&&R34?(ph>0.8||!BB.quarters&&ph>0.4?(BB.quarters?`Jump ball: ${dT} win it`:`Held ball: the arrow gives it to ${dT}`):""):ph>(WD.kd==="over"?0.55:SCR?0.42+Math.min(1.5,0.435*aSn)/aSn:0.35)?(a.ns||a.st==null?sayAs(`${WD.e||"Turnover"}: ${dT} ball`,`Turnover: ${dT} ball`):a.sj!=null&&st?`Steal! ${st}`:`Steal! ${dT}`):""; endInk=kits[home?1:0].fill; if(a.of)end=ph>0.38?`${WD.T?WD.T.e:"Offensive foul"}: ${dT} ball`:""; if(a.hold){ end=a.hold===1?(ph>0.2?`${aT} let it run out`:""):ph>=0.38?`Shot clock violation: ${dT} ball`:"" } }   // the team: the box score shares steals out its own way
      else if(a.t==="ft"){ const sp=[0.81,0.5], tS=Math.min(0.47,0.18*aSn/a.n), tG=ph*aSn;
        /* two or three shots are for a man who was hit as he shot (28 December 2026, Ian: "I don't think I am seeing all the fouls that happen"): it is seen. He goes up, the arm comes down on him, it bounces off the rim and the whistle goes. Too far out for it, or fouled to stop the clock, and it was on the floor */
        const fs=R34&&PLAY&&typeof M3!=="undefined"&&M3.rec&&!pbDraw.old&&!a.late&&!a.a1&&a.n>1&&!(a.x9&&a.x9!=="lane"&&a.x9!=="flag")?(()=>{ const id=d.seg+"|"+pi+"|"+k, o=pbDraw._fs; if(o&&o.id===id&&o.d===d)return o; const z=(pbDraw.st&&pbDraw.st.d===d&&pbDraw.st.pos[(home?0:1)+"|"+a.who])||att[a.who], p=home||z===att[a.who]?z:[1-z[0],1-z[1]], D=Math.hypot((p[0]-RIM[0])*28.65,(p[1]-0.5)*15.24), on=a.n===3?D>6&&D<9.5:D<7.6, near=D<4.2, fall=on&&pbSeed(d,pi,"fd"+k)%100<(near?46:a.n===3?34:16); return pbDraw._fs={id,d,on,near,fall,D,T:fall?2.5:1.75} })():null;
        const f8=pbDraw._f1, dn8=!!(f8&&f8.id===d.seg+"|"+pi+"|"+k&&typeof M3!=="undefined"&&M3.rp&&(M3.rp.stop==="fl|"+f8.id||M3.rp.stop==="ft|"+f8.id&&M3.rp.el/1000>=f8.f)) /* the foul has been seen: off they go to the line */, stay=!!(!dn8&&fs&&fs.on&&ph*aSn<=tS+0.05&&tG<=tS+0.05);
        if(stay){} else if(PLAY){ /* the lane as the rules set it: the defence nearest the basket on both sides, two of his own next to them, one more of theirs, and everybody else behind the arc */
          const LA=[[0.888,0.31],[0.888,0.69],[0.655,0.3],[0.635,0.62]], LD=[[0.662,0.66],[0.69,0.36],[0.852,0.31],[0.922,0.69],[0.922,0.31]]; let z=0; const ord=[4,3,2,1,0].filter(i=>i!==a.who), pl={}; ord.forEach(i=>pl[i]=LA[z++]); att=att.map((p,i)=>i===a.who?[0.803,0.5]:pl[i]); def=att.map((p,i)=>LD[i]) }
        else { att=att.map((p,i)=>i===a.who?sp:[[0.86,0.33],[0.92,0.33],[0.86,0.67],[0.92,0.67],[0.7,0.5]][i]); def=att.map((p,i)=>i===a.who?[0.72,0.5]:[p[0]+0.03,p[1]+(p[1]<0.5?-0.04:0.04)]) }
        const n=a.n, j=Math.min(n-1,Math.floor(ph*n)), pj=ph*n-j;   // made ones first: the order isn't kept, the count is
        // he bounces it, sets himself and shoots: the ball used to float for the whole second and three quarters. The flight ends where it did
        const F0=0.3, fly=Math.max(0,Math.min(1,(pj-F0)/(0.6-F0))); if(pj<F0){ holder=a.who; ball=[att[a.who][0]-0.012,att[a.who][1]] } else { held=false; ball=[hlLerp(sp[0],RIM[0],fly),hlLerp(sp[1],RIM[1],fly)]; lift=Math.sin(fly*Math.PI)*0.05*W }
        ftOn=1+j;
        /* his own way of doing it, the same every time: one bounce or four, a breath, and up. The later shots get a moment of their own too */
        if(typeof M3!=="undefined"&&M3.rec&&!pbDraw.old){ FTR={k:d.seg+"|"+pi+"|"+k+"|"+j,n:2+(strHash("ftr|"+(nm||a.who))>>>0)%3}; if(j>0&&pj>0.03&&pj<0.2){ const h9=m3Stop("fr|"+FTR.k,2500); if(h9>=0&&h9<2.5){ /* in or not, the two nearest him on the lane step in with a hand out, and the referee has the ball till they are back (30 December 2026) */ const o=[4,3,2,1,0].filter(i=>i!==a.who).slice(0,2); HSL={t:h9,me:a.who,o}; if(h9<1.05){ att=att.map((p,i)=>i===o[0]?[0.803+0.03,0.5-0.056]:i===o[1]?[0.803+0.03,0.5+0.056]:p) } if(h9<1.75){ FTR.k+="h"; FTR.n=0 } } } }
        /* the whistle, before the first of them: the referee comes out to the table, fist up, shows what it was and points to the line; the game's clock waits */
        if(j===0&&pj<0.2&&pj*aSn/n>Math.min(0.47,0.18*aSn/n)&&typeof M3!=="undefined"&&M3.rec){ const ht=bbHeatOf(d,pi,k,fs,hs-as,Math.abs(hs-as)<=8&&d.seg>=(BB.quarters?6:6)), f0=fs&&fs.on?fs.T:0, f1=f0+(ht?ht.T:0), fx=f1+(ht&&ht.tech?BBH.sig/1000:0), rx9=!a.late&&!ht&&typeof m3Rx==="function"&&m3RxPick("ft|"+d.seg+"|"+pi+"|"+k,5)<2, s0=m3Stop("ft|"+d.seg+"|"+pi+"|"+k,3900+fx*1000-(a.a1?700:0)+(rx9?1300:0)); if(s0>=0)pbDraw._f1={id:d.seg+"|"+pi+"|"+k,f:fx}; if(FTR&&s0>=0&&s0<fx+2.5){ FTR.k+="w"; FTR.n=0 } let st=s0; if(s0>=0&&s0<f1){ FS={t:Math.min(f0,s0),me:a.who,k,fs,h:s0>=f0?s0-f0:-1,ht}; ftOn=0; st=-2 } else if(s0>=0&&s0<fx){ ftOn=0; st=-2; TEE=1; m3Hint({cut:"ref",sig:{k:"tee",t:s0-f1,t0:0.45,t1:2.7,d2:1,id:"te"+d.seg+"|"+pi+"|"+k,a:"Double technical",b:`${nm||aT} and ${dn[a.who]?dn[a.who][1]:dT}. They cancel out: no shots`,ink:"#E8E8E8"}}) } else if(s0>=0)st=s0-fx; if(st===-1&&PLAY)m3Stop("fl|"+d.seg+"|"+pi+"|"+k,1700); /* and the men take their places while he settles */ if(st>=2.5&&rx9){ ftOn=0; m3Rx(home?1:0,m3RxPick("fq|"+d.seg+"|"+pi+"|"+k,2)?"rail":"whyo",st-2.5,"Didn't see a foul there") } else if(st>=0){ ftOn=0; const z=pbSeed(d,pi,"fl"+k)%3; m3Hint({cut:"ref",sig:{k:a.x9&&BBX9[a.x9]?BBX9[a.x9].s:["hold","block","pi"][z],pre:"fist",t:st,t0:1.0,t1:2.3,d2:lh?-1:1,id:"ft"+d.seg+"|"+pi+"|"+k,a:a.late?"Foul to stop the clock":(a.x9&&BBX9[a.x9]?"The call: ":"Foul: ")+pbWd(d,plan,pi,k).call,b:`${nm||aT}, ${n===1?"one shot":n===2?"two shots":n===3?"three shots":n+" shots"}`,ink:kits[home?1:0].fill}}) } }
        if(j===0&&!a.a1&&(!(fs&&fs.on)||FS&&FS.t>0.9||tG>tS+0.06)&&typeof crMo==="function")crMo("hurt",home?0:1,"ft|"+d.seg+"|"+pi+"|"+k); const ok=j<a.m, bf=fs&&fs.on&&(tG<=tS||FS)||TEE; if(bf){ ftOn=0; const o9=dn[a.who]?dn[a.who][1]:dT; top=TEE?`${clk} \u00b7 A technical each, ${nm||aT} and ${o9}`:FS&&FS.h>=0?`${clk} \u00b7 ${FS.ht.clear&&FS.h>2?"The benches are coming on":FS.h>FS.ht.T-2.6?"They are pulled apart":`Words between ${nm||aT} and ${o9}`}`:`${clk} \u00b7 ${nm||aT} goes up${a.n===3?" for three":""}` } else top=`${clk} · ${a.late?"Fouled to stop the clock: ":pbTek(a)?"Technical: ":a.x9==="flag"?"Flagrant foul: ":"Fouled: "}${nm||aT} at the line, ${n===1?"one shot":n+" shots"}${ftLine(aT,a.j)}`; if(!bf&&nm&&W>=300)ftCard(x,W,H,String(nm).split(" ").slice(-1)[0],ftOf(aT,a.j),kits[home?0:1],[j+(pj>0.6?1:0),n]); end=pj>0.6?`${j+1} of ${n}: ${ok?"good":"no good"}`:"";
        if(a.a1&&k>0){ const m=acts[k-1].pts||0; if(home)hs+=m; else as+=m } /* the basket he was fouled on still counts while he shoots the extra one */ if(ok&&pj>0.6){ if(home)hs+=1; else as+=1 } for(let z=0;z<j;z++)if(z<a.m){ if(home)hs+=1; else as+=1 } endInk=ok?kits[home?0:1].fill:null }
      else { // a shot: made, or missed and rebounded
        const sp=TW?TW.sp:spotOf(a,k); att=att.slice(); const me=a.who, e1=hlEase(Math.min(1,ph/0.4));
        if(!TW&&!(PLAY&&k===0&&(RL||PLAY.sty||PLAY.post||ph<=0.45||isOop(a,d,pi,k,cur.trans)&&ph<0.8)))att[me]=[hlLerp(att[me][0],sp[0],e1),hlLerp(att[me][1],sp[1],e1)];
        def=dfo(att,me); if(a.bj!=null&&a.bs!==me){ /* help comes over: the man the box gives the block to and the shooter's own man change places as he goes up */ const e4=hlEase(Math.min(1,ph/0.45)), A4=def[me], B4=def[a.bs]; def=def.slice(); def[me]=[hlLerp(A4[0],B4[0],e4),hlLerp(A4[1],B4[1],e4)]; def[a.bs]=[hlLerp(B4[0],A4[0],e4),hlLerp(B4[1],A4[1],e4)] }
        const chs=isChs(a,d,pi,k,cur.trans); if(chs&&ph<0.62){ /* run down from behind: he gives him three strides and makes them up */ const e5=Math.min(1,ph/0.3), sy=sp[1]<0.5?1:-1; def=def.slice(); def[a.bs]=[att[me][0]-(0.105*(1-e5*e5)+0.012),att[me][1]+sy*(0.05*(1-e5)+0.022)] }
        /* the 3D view: somebody goes for the board on every shot, in or not, to where a miss like that one comes down */
        const C3=typeof M3!=="undefined"&&M3.rec&&R34; if(C3&&ph>0.5){ const {off3,i3,to3,own3}=brdOf(a,k), e3=hlEase(own3?Math.max(0,Math.min(1,(ph-0.6)/0.36)):Math.min(1,(ph-0.5)/0.42)); def=def.slice(); if(!(off3&&i3===me)||own3){ const A3=off3?att:def; A3[i3]=[hlLerp(A3[i3][0],to3[0],e3),hlLerp(A3[i3][1],to3[1],e3)] } }
        if(ph<0.45){ holder=me; ball=[att[me][0]-0.012,att[me][1]]; if(RL&&k===0)rBall(); if(TW&&TW.tp!=null){ const f=Math.max(0.28,Math.hypot((att[acts[k-1].rb][0]-att[me][0])*28.65,(att[acts[k-1].rb][1]-att[me][1])*15.24)/11.5+0.08), z=(s2-TW.tp)/f, o=att[acts[k-1].rb]; if(z<0){ holder=acts[k-1].rb; ball=[o[0]-0.012,o[1]] } else if(z<1){ holder=-1; held=false; ball=[hlLerp(o[0],att[me][0],z),hlLerp(o[1],att[me][1],z)] } } }
        // round 121 (Ian: "I'm not sure we have blocks"): about one missed two in eight is blocked (the NBA's blocks, about
        // five a side a game, against about forty missed twos), drawn by hash: the man guarding him gets a hand to it at the
        // release and it goes away from the rim. The box score shares blocks out its own way, so the banner names the side
        else if(ph<0.75&&R34&&isBlk(a,d,pi,k)){ const fl=(ph-0.45)/0.3; held=false; const bk=a.bj!=null?a.bs:me; def=def.slice(); if(!chs)def[bk]=[hlLerp(def[bk][0],sp[0]+0.015,Math.min(1,fl*3)),hlLerp(def[bk][1],sp[1],Math.min(1,fl*3))];
          const out=[sp[0]-0.12,sp[1]+(sp[1]<0.5?-0.14:0.14)]; ball=fl<0.15?[sp[0]+0.01,sp[1]]:[hlLerp(sp[0],out[0],hlEase((fl-0.15)/0.85)),hlLerp(sp[1],out[1],hlEase((fl-0.15)/0.85))]; lift=(fl<0.15?fl/0.15:1-(fl-0.15)/0.85)*0.04*W;
          end=fl>0.15?(chs?`Chased down! Blocked by ${surname(dnD[bk])}`:a.bj!=null?`Blocked! ${surname(dnD[bk])}`:`Blocked! ${dT} get a hand to it`):""; endInk=kits[home?1:0].fill }
        else if(ph<0.75){ const fl=(ph-0.45)/0.3; held=false; const to=a.t==="make"?RIM:[RIM[0]-0.01,RIM[1]+0.03]; ball=[hlLerp(sp[0],to[0],hlEase(fl)),hlLerp(sp[1],to[1],hlEase(fl))]; lift=Math.sin(fl*Math.PI)*(a.three?0.09:0.06)*W }
        else if(a.t==="make"){ held=false; ball=RIM.slice(); if(home)hs+=a.pts; else as+=a.pts }
        else { const rbSide=a.reb==="off", rb=rbSide?att[a.rb]:def[a.rb], e2=hlEase((ph-0.75)/0.25);
          if(C3){} else if(rbSide)att[a.rb]=[hlLerp(att[a.rb][0],RIM[0]-0.04,e2),hlLerp(att[a.rb][1],RIM[1],e2)]; else def[a.rb]=[hlLerp(def[a.rb][0],RIM[0]-0.04,e2),hlLerp(def[a.rb][1],RIM[1],e2)];
          held=false; ball=[hlLerp(RIM[0],RIM[0]-0.04,e2),hlLerp(RIM[1]+0.03,RIM[1],e2)] }
        top=`${clk} · ${nm||aT}${a.three?" for three":isOop(a,d,pi,k,cur.trans)?(ph>0.3?" goes up for the lob":" running"):ph>=0.45?" shoots":""}`;
        /* the basket and the foul (28 December 2026, Ian: "these are big moments"): his man is into him as he lets it go, and when it drops the picture stays with him */
        if(a.and1&&R34&&typeof M3!=="undefined"&&M3.rec&&!pbDraw.old){ const m=(a.three?0.75:0.55)/28.65, w=ph<0.3?0:ph<0.5?hlEase((ph-0.3)/0.2):1-hlEase(Math.min(1,(ph-0.5)/0.3)); def=def.slice(); def[me]=[hlLerp(def[me][0],att[me][0]+m,w),hlLerp(def[me][1],att[me][1],w)]; const down=!TW&&pbSeed(d,pi,"a1f"+k)%100<34; A1={me,ph,down,t:-1}; if(ph>=0.8){ const st=m3Stop("a1|"+d.seg+"|"+pi+"|"+k,down?4300:3200); if(st>=0)A1.t=st } }
        if(ph>=0.75){ if(a.t==="make"){ end=sayAs(`${nm||aT}: ${a.and1?WD.b.replace(/!$/,"")+", and one!":WD.b}`,a.and1?`${nm||aT}, and one!`:isOop(a,d,pi,k,cur.trans)?`${nm||aT}: alley-oop!`:a.three?`${nm||aT} from three!`:`${nm||aT}: two`); endInk=kits[home?0:1].fill }
          else { const oB=k===na-1&&(a.tr||a.rb==null)&&typeof M3!=="undefined"&&M3.rec; /* it went out of play, as the 3D picture shows */ end=oB?`Out of play. ${a.reb==="off"?aT:dT} ball`:a.reb==="off"?`Offensive board, ${aT}`:`${WD&&WD.air?"Air ball!":"No good."} ${dT} rebound`; endInk=a.reb==="off"?kits[home?0:1].fill:kits[home?1:0].fill } }   // the team: the box score shares boards out its own way
      }
    }
    if(!def)def=defOf(att,holder);
    /* the double team (30 December 2026, the realism audit: nobody was ever trapped). One half-court trip in seven, the man with the ball sees a second defender come at him, off the man the ball is going to next: which is why he is open. Both have their hands up till it is
       gone, and the second man runs back to his own. The passes are the play's own; only who stands where */
    let TRP=null; if(R34&&!cur.trans&&!tip&&!SO&&PLAY&&PLAY.pass&&(PLAY.pass.length||pbDb(d,plan,pi)>=0)&&typeof M3!=="undefined"&&M3.rec&&!pbDraw.old&&u>=tb){ const T9=PLAY._trp!==undefined?PLAY._trp:(PLAY._trp=(()=>{ const sj=pbDb(d,plan,pi); if(SB?SB[5]!=="trap":sj<0&&pbSeed(d,pi,"trp")%100>=TRPN)return null; const L=PLAY.pass.slice().sort((x,y)=>x[0]-y[0]); let b=null; L.forEach((q,i)=>{ const h=i?L[i-1][1]:PLAY.h0!=null?PLAY.h0:0, a=i?L[i-1][0]+0.35:-av, e=q[0]; if(h===q[1]||sj>=0&&h!==sj||e-a<(sj>=0?0.8:1.35)||a<-av)return; const z=Math.min(e-a,2.2), p=PLAY.pos(h,e-0.4); if(p[0]<0.66||p[0]>0.95)return; if(!b||e>b.e)b={h,k:q[1],a:e-z+0.25,e} }); /* late, they send two at the star because they know who it is for (the engine's: d.db). He keeps it: the second man is the nearest one, and he comes as he goes up */ if(!b&&sj>=0&&acts[0].who===sj&&!PLAY.post){ const p=PLAY.pos(sj,PLAY.dl-1); let k=-1, z=9e9; for(let i=0;i<5;i++)if(i!==sj){ const q=PLAY.pos(i,PLAY.dl-1), D9=Math.hypot((q[0]-p[0])*28.65,(q[1]-p[1])*15.24); if(D9<z){ z=D9; k=i } } b={h:sj,k,a:PLAY.dl-1.9,e:PLAY.dl+0.15,up:1} } return b })());
      if(T9&&sR>T9.a&&sR<T9.e+1.1){ const h=T9.h, k=T9.k, w=sR<T9.e?hlEase(Math.min(1,(sR-T9.a)/0.75)):1-hlEase(Math.min(1,(sR-T9.e)/1.05)), A=att[h], gx=(def[h][0]-A[0])*28.65, gy=(def[h][1]-A[1])*15.24, gl=Math.hypot(gx,gy)||1, sy=(def[k][1]-A[1])*gx-(def[k][0]-A[0])*gy*0.532>0?1:-1, c9=0.17, s9=0.985*sy, ux=(gx*c9-gy*s9)/gl, uy=(gx*s9+gy*c9)/gl; def=def.slice(); def[k]=[hlLerp(def[k][0],A[0]+ux*1.0/28.65,w),hlLerp(def[k][1],A[1]+uy*1.0/15.24,w)]; if(sR<T9.e+0.05&&w>0.5&&!(T9.up&&sR>PLAY.dl-0.7))TRP={h,k} } }
    /* the man guarding a post-up has a forearm in his back and gives ground a step at a time; the one a man steps back from is caught on his heels */
    const fW=PLAY&&(PLAY.sty||PLAY.post)&&u>=tb&&(u<tw||pbV(acts,u,tw)<1)?acts[0].who:-1, fB=fW>=0&&PLAY.post&&sR>PLAY.tC+0.35&&sR<PLAY.tE+0.12&&!SO; if(fW>=0&&!SO){ m3Hint({fn:(PLAY.post?"post ":"")+(PLAY.sty||""),fs:Math.round((sR-PLAY.dl)*100)/100}); const me=att[fW], n=PLAY.un||[0,0], sy=home?1:-1; def=def.slice();
      if(PLAY.post&&sR>PLAY.tC-0.3&&sR<PLAY.dl+0.5){ const w=hlEase(Math.min(1,(sR-PLAY.tC+0.3)/0.6))*(1-hlEase(Math.max(0,(sR-PLAY.dl)/0.5))), g=sR<PLAY.tE?0.6:0.6+0.45*hlEase(Math.min(1,(sR-PLAY.tE)/0.5)); def[fW]=[hlLerp(def[fW][0],me[0]-n[0]*g/28.65,w),hlLerp(def[fW][1],me[1]-n[1]*sy*g/15.24,w)] }
      else if(PLAY.sty==="step"){ const t=sR-PLAY.dl, w=t<-0.62||t>0.5?0:Math.sin(Math.PI*Math.min(1,(t+0.62)/1.12)); def[fW]=[def[fW][0]-n[0]*0.75*w/28.65,def[fW][1]-n[1]*sy*0.75*w/15.24] } }
    /* the move that leaves him on the floor: he stays where it left him, and gets back up after it */
    let AK=null, PST=null; if(PLAY&&R34&&!cur.trans&&u>=tb&&acts[0]&&(acts[0].t==="make"||acts[0].t==="miss")&&sR-PLAY.dl>-2.3&&sR-PLAY.dl<1.1){ const me=acts[0].who, W0=pbWd(d,plan,pi,0,{play:PLAY,sp:spotOf(acts[0],0),at:att[me],guard:PLAY.gd}); if(W0.pst&&!W0.ak&&typeof M3!=="undefined"&&M3.rec){ /* he went up with him and got the worst of it: carried back under the rim, on his feet or on the floor (30 December 2026, Ian: "posterizing someone on a dunk") */ const q=sR-PLAY.dl, dx=(def[me][0]-att[me][0])*28.65, dy=(def[me][1]-att[me][1])*15.24; if(W0.pn==null&&q>-0.75)W0.pn=Math.hypot(dx,dy)<3?1:0;
        if(W0.pn){ const w=hlEase(Math.min(1,Math.max(0,(q+1.1)/0.6)))*(1-hlEase(Math.min(1,Math.max(0,(q-(W0.pst===2?1.0:0.5))/0.95)))), b=q>-0.05?0.75*hlEase(Math.min(1,(q+0.05)/0.45)):0, s9=att[me][1]<0.5?1:-1, X=[Math.min(0.975,RIM[0]-0.55/28.65+b/28.65),0.5+s9*(0.18+0.5*b)/15.24]; def=def.slice(); def[me]=[hlLerp(def[me][0],X[0],w),hlLerp(def[me][1],X[1],w)]; PST={me,q,k:W0.pst} } }
      if(W0.ak||W0.flp&&typeof M3!=="undefined"&&M3.rec){ const q=sR-PLAY.dl, t0=W0.ak?-1.5:-0.22;
        if(q>=t0){ const S=pbDraw._ak, S0=S&&S.d===d&&S.pi===pi?S:(pbDraw._ak={d,pi,p:def[me].slice()}), t1=W0.flp?0.3:W0.ak===2?0.1:-0.55, w=1-hlEase(Math.min(1,Math.max(0,q-t1)/0.95)), nr=W0.ak||(W0.fl2!=null?W0.fl2:q>0?0:(W0.fl2=Math.hypot((def[me][0]-att[me][0])*28.65,(def[me][1]-att[me][1])*15.24)<1.8?1:0)); /* only a man who was there to be run into */ if(nr&&!W0.ak&&!W0.fl3){ W0.fl3=1; W0.txt+=`. ${W0.o.d} goes down looking for the charge, and gets nothing` } if(nr){ def=def.slice(); def[me]=[hlLerp(def[me][0],S0.p[0],w),hlLerp(def[me][1],S0.p[1],w)]; AK={me,k:W0.ak||2} } } } }
    if(cur.trans&&ST&&!tip&&!RL){ const t=u*G; def=def.map((p,i)=>{ const q=pbRun(t/(tb*G+ST.late[i]),0.18,0.1); return q>=1?p:[hlLerp(ST.S0[i][0],p[0],q),hlLerp(ST.S0[i][1],p[1],q)] }) }
    if(R34&&!pbDraw.oldLn&&!tip&&!SO&&acts[0]){ const L=bbRoom(att,def,holder); att=L.att; def=L.def }
    // round 108 (engine 22): nobody outruns his legs. Each man (by side and slot, in the court's own frame) covers at most
    // BB_VMAX courts a unit of the playback's clock (whatever the speed) from the last frame; the set for free throws, a new possession, a turnover used
    // to put men there in one frame. The ball stays in the hands of the man who has it.
    if(typeof ENGINE_V==="undefined"||ENGINE_V>=22){ const Q=pbDraw.st, ab=p=>home?p:[1-p[0],1-p[1]], sA=home?0:1, sD=1-sA;
      const cur={}; att.forEach((p,i)=>cur[sA+"|"+i]=ab(p)); def.forEach((p,i)=>cur[sD+"|"+i]=ab(p));
      const dt=Q&&Q.d===d&&Q.rk===hlRk()?el-Q.el:-1;
      let lagM=0, nCl=0; if(dt>=0&&dt<400){ const lim=(BB_RT?bbVrun()*(hlReelOn()?dt/1000:dt/Math.max(1,PB.ms)*spanOf(d)*60)/28:BB_VMAX*dt/Math.max(1,PB.ms)*plan.tot)+(FTR&&!FS&&!TEE&&M3.rp&&/^f[tlr]\|/.test(M3.rp.stop||"")&&Q.now?3.6*Math.max(0,Math.min(200,HLK.now-Q.now))/28000:0); /* the clock stands still while the referee gives it, and they walk to their places: the shooter took his free throws from wherever the foul had left him (30 December 2026) */ Object.keys(cur).forEach(k=>{ const o=Q.pos[k]; if(!o)return; const q=cur[k], dx=(q[0]-o[0])*28, dy=(q[1]-o[1])*15, m=Math.hypot(dx,dy), L2=lim*28;
        if(m>L2&&m>0){ cur[k]=[o[0]+dx*L2/m/28,o[1]+dy*L2/m/15]; nCl++; lagM+=m-L2 } });
        const back=p=>home?p:[1-p[0],1-p[1]]; att=att.map((p,i)=>back(cur[sA+"|"+i])); def=def.map((p,i)=>back(cur[sD+"|"+i]));
        if(held&&holder>=0&&att[holder])ball=[att[holder][0]-0.012,att[holder][1]] }
      pbDraw.st={now:HLK.now,rk:hlRk(),d,el,pi,pos:cur,ball:pbDraw.st&&pbDraw.st.ball}; pbDraw.sty0={dl:RL?PLAY.dl:0,parts:RL?PLAY.parts:0,A:att,D:def,B:ball,h:holder,u,tb,tw,trans:!!cur.trans,k0:acts[0].t}; pbDraw.pos={att:att.map(ab),def:def.map(ab),sA,ball:ab(ball),held,holder,nCl:typeof nCl==='number'?nCl:0,lagM:typeof lagM==='number'?lagM:0,upf:BB_RT?bbVrun()*spanOf(d)*60/Math.max(1,PB.ms)/(BB_VMAX*28):plan.tot/Math.max(1,PB.ms)} }
    /* side out (24 December 2026: the signal was given and they played on from the same spot). While the referee has the picture they walk to it: a man takes the ball out at the nearer sideline with a hand in
       his face, the rest shake loose, he finds the man who had it, and by the time the clock runs again everyone is where the play has him. The clock stands still, so the legs' limit above has no say */
    let BO=null, SVM=null, HH=null;
    if(KO){ /* the hand in, and away it goes over the line */ const {st,H,s:s9,c}=KO, _=HH=H, D=def[c], z=hlEase(Math.min(1,st/0.3)), e=Math.max(0,(st-0.3)/(KO.T-0.3)), Y=0.5+s9*(0.5+1.15/15.24), X=Math.max(0.56,Math.min(0.84,H[0]+0.02))+0.05; def=def.slice(); def[c]=[hlLerp(D[0],H[0]+0.024,z),hlLerp(D[1],H[1]+s9*-0.012,z)];
      const bk=hlEase(Math.max(0,Math.min(1,(st-KO.T)/1.3))), g=hlEase(Math.min(1,e))*(1-bk); if(st>=0.3){ att=att.slice(); att[c]=[hlLerp(H[0],X,0.4*g),hlLerp(H[1],Y,0.45*g)] } if(SO){} else if(st<0.3){ holder=c; held=true; BO={oa:c,kn:st>0.12?c+1:0} } else { holder=-1; held=false; const b=[hlLerp(H[0],X,e),hlLerp(H[1],Y,e)]; BO={p:[b[0],b[1],Math.max(0.12,e<0.4?hlLerp(1.0,0.12,e*e/0.16):0.12+0.75*Math.sin(Math.PI*(e-0.4)/0.6)+0.45*(e-0.4))],kn:st<0.4?c+1:0}; ball=b; } }
    if(SV>=0&&pbDraw._sv.lg){ /* off his feet over the line with nobody to throw it to: he throws it at the leg of the man who chased him, and it is his side's ball */
      const st=SV, c=pbDraw._sv.c, s9=att[c][1]<0.5?-1:1, H=att[c].slice(), X=Math.max(0.56,Math.min(0.88,H[0]+0.03)), Y=0.5+s9*(0.5+0.33/15.24), E=v=>hlEase(Math.max(0,Math.min(1,v))), T1=0.6+Math.min(1.5,Math.hypot((Y-H[1])*15.24,(X-H[0])*28.65)/3.9), go=0.5*E((st-0.1)/(T1-0.1))+0.5*Math.max(0,Math.min(1,(st-0.1)/(T1-0.1))), over=E((st-T1+0.1)/0.5), bk=E((st-T1-0.9)/1.4);
      const pX=[hlLerp(H[0],X,go),hlLerp(H[1],Y-s9*0.045,go)+s9*0.085*over], gx=[X-0.03,Y-s9*0.115], D=def[c], g1=E((st-0.15)/(T1-0.2)); att=att.slice(); att[c]=[hlLerp(pX[0],H[0],bk),hlLerp(pX[1],H[1],bk)]; def=def.slice(); def[c]=[hlLerp(D[0],gx[0],g1*(1-0.6*bk)),hlLerp(D[1],gx[1],g1*(1-0.6*bk))]; SVM={c,t:st-T1}; HH=H;
      const B=[X,Y,1.15], L=[gx[0]+0.003,gx[1]+s9*0.01,0.45], T2=T1+0.22, O=[X+0.05,0.5+s9*(0.5+1.15/15.24),0.12], T3=T2+0.75; let q;
      if(st<T1){ const e=st/T1, h=e<0.45?hlLerp(1,0.12,(e/0.45)*(e/0.45)):e<0.8?0.12+0.55*Math.sin(Math.PI*(e-0.45)/0.35):0.12+1.05*Math.sin(Math.PI*0.5*(e-0.8)/0.2); q=[hlLerp(H[0],B[0],e),hlLerp(H[1],B[1],1-(1-e)*(1-e*0.25)),Math.max(0.12,h)] }
      else if(st<T2){ const e=(st-T1)/0.22; q=[0,1,2].map(i=>hlLerp(B[i],L[i],e)) } else { const e=Math.min(1,(st-T2)/(T3-T2)); q=[hlLerp(L[0],O[0],e),hlLerp(L[1],O[1],e),e<1?hlLerp(L[2],0.12,e)+0.5*Math.sin(Math.PI*e):0.14] }
      if(!SO){ holder=-1; held=false; BO={p:q}; ball=[q[0],q[1]] } if(typeof crMo==="function"&&st>T2)crMo("nice",home?0:1,"sv|"+d.seg+"|"+pi,0.9) }
    if(SO){ const st=SO, c=holder>=0?holder:0, Y=att[c][1]<0.5?-0.042:1.042, X=Math.max(0.56,Math.min(0.84,(HH||att[c])[0]+0.02)); let o=-1, bd=1e9 /* the nearest man, however far: with a limit of 9 m there was sometimes none, and the 3D view stopped */; att.forEach((q,i)=>{ const m=Math.hypot((q[0]-X)*28,(q[1]-Y)*15); if(i!==c&&m<bd){ bd=m; o=i } });
      const go=hlEase(Math.min(1,(st-0.5)/1.9)), T1=4.5, fl=0.5, bk=st>T1+0.15?hlEase(Math.min(1,(st-T1-0.15)/2.2)):0, w=go*(1-bk), H=att[c].slice(), sh=Math.sin(Math.max(0,Math.min(1,(st-2.6)/3.4))*Math.PI); let dO=0; def.forEach((q,i)=>{ if(Math.hypot((q[0]-att[o][0])*28,(q[1]-att[o][1])*15)<Math.hypot((def[dO][0]-att[o][0])*28,(def[dO][1]-att[o][1])*15))dO=i });
      att=att.map((q,i)=>i===o?[hlLerp(q[0],X,w),hlLerp(q[1],Y,w)]:i===c?[q[0],q[1]+(Y-q[1])*0.12*sh]:[q[0]+0.03*sh*(i%2?1:-1),q[1]+(0.5-q[1])*0.2*sh*((i%3)-0.6)]); def=def.map((q,i)=>i===dO?[hlLerp(q[0],X+0.004,w),hlLerp(q[1],Y<0.5?0.085:0.915,w)]:[q[0]+0.024*sh*(i%2?1:-1),q[1]+(0.5-q[1])*0.12*sh]);
      const C1=att[c], LY=KO||SV>=0; if(LY&&st<2.7){ /* it went out over there: whoever sits there has it, and gives it to the man who throws it in */ const s9=Y<0.5?-1:1, p0=[X+0.05,0.5+s9*(0.5+1.15/15.24)], e=Math.max(0,(st-2.25)/0.45); holder=-1; held=false; const b=[hlLerp(p0[0],att[o][0],e),hlLerp(p0[1],att[o][1],e)]; BO={p:[b[0],b[1],hlLerp(0.14,1.2,e)+0.5*e*(1-e)]}; ball=b } else if(st<T1){ holder=o; held=true; ball=[att[o][0]-0.008,att[o][1]]; BO={oa:o,soon:st>2?o:-1} } else if(st<T1+fl){ const e=(st-T1)/fl; holder=-1; held=false; BO={p:m3Pass([X,Y],C1,e,Math.hypot((X-C1[0])*28,(Y-C1[1])*15),pbSeed(d,pi,"so")%3===0)}; ball=[hlLerp(X,C1[0],e),hlLerp(Y,C1[1],e)] } else { holder=c; held=true; ball=[C1[0]-0.012,C1[1]]; BO={oa:c} } }
    if(SV>=0&&!pbDraw._sv.lg){ const st=SV, c=pbDraw._sv.c, sd=att[c][1]<0.5?-1:1, H=att[c].slice(), X=Math.max(0.56,Math.min(0.9,H[0]+0.03)), Y=sd<0?-0.022:1.022, E=v=>hlEase(Math.max(0,Math.min(1,v))), T0=0.4+Math.min(1.5,Math.hypot((Y-H[1])*15.24,(X-H[0])*28.65)/3.9), T1=T0+0.2; let o=-1, bd=1e9; att.forEach((q,i)=>{ if(i===c)return; const m=Math.abs(Math.hypot((q[0]-X)*28.65,(q[1]-Y)*15.24)-6); if(m<bd){ bd=m; o=i } });
      const go=E((st-0.1)/(T1-0.1))*0.5+0.5*Math.max(0,Math.min(1,(st-0.1)/(T1-0.1))), over=E((st-T1+0.1)/0.5), bk=E((st-T1-0.75)/1.5), pX=[hlLerp(H[0],X,go),hlLerp(H[1],Y-sd*0.045,go)+sd*0.085*over], me=[hlLerp(pX[0],H[0],bk),hlLerp(pX[1],H[1],bk)]; att=att.map((q,i)=>i===c?me:q); { let g=0, gd=1e9; def.forEach((q,i)=>{ const m=Math.hypot((q[0]-H[0])*28.65,(q[1]-H[1])*15.24); if(m<gd){ gd=m; g=i } }); def=def.map((q,i)=>i===g?[hlLerp(q[0],X,0.55*go*(1-bk)),hlLerp(q[1],Y,0.4*go*(1-bk))]:q) }
      const M=att[o], B=[X,Y+sd*0.004,1.15], D1=Math.max(0.42,Math.hypot((M[0]-X)*28.65,(M[1]-Y)*15.24)/10.5), T2=T1+D1, T3=Math.max(T2+0.6,T1+2.1), D2=Math.max(0.35,Math.hypot((M[0]-H[0])*28.65,(M[1]-H[1])*15.24)/11.5); SVM={c,t:st-T1};
      if(st<T1){ const e=st/T1, h=e<0.45?hlLerp(1,0.12,(e/0.45)*(e/0.45)):e<0.8?0.12+0.55*Math.sin(Math.PI*(e-0.45)/0.35):0.12+1.05*Math.sin(Math.PI*0.5*(e-0.8)/0.2); holder=-1; held=false; BO={p:[hlLerp(H[0],B[0],e),hlLerp(H[1],B[1],1-(1-e)*(1-e*0.25)),Math.max(0.12,h)]} } else if(st<T2){ const e=(st-T1)/D1; holder=-1; held=false; BO={p:[hlLerp(B[0],M[0],e),hlLerp(B[1],M[1],e),hlLerp(B[2],1.35,e)+1.5*e*(1-e)]} } else if(st<T3){ holder=o; held=true; BO={oa:o,soon:T3-st<0.42?o:-1} } else if(st<T3+D2){ holder=-1; held=false; BO={p:m3Pass(M,att[c],(st-T3)/D2,Math.hypot((M[0]-H[0])*28.65,(M[1]-H[1])*15.24),false)} } else { holder=c; held=true; BO={oa:c} }
      const q=BO.p||[(holder===o?M:att[c])[0]-0.012,(holder===o?M:att[c])[1]]; ball=[q[0],q[1]]; if(typeof crMo==="function"&&st>T1+0.1)crMo("nice",home?0:1,"sv|"+d.seg+"|"+pi,0.9) }
    if(FS){ const {t,me,fs}=FS, T0=0.42, id=d.seg+"|"+pi+"|"+FS.k, h=n=>(pbSeed(d,pi,"fs"+FS.k+n)%1000)/1000, dr=fs.near?Math.min(1.3,Math.max(0,fs.D-0.8))*hlEase(Math.min(1,t/0.6)):0, S0=att[me], ux=(RIM[0]-S0[0])*28.65, uy=(0.5-S0[1])*15.24, D=Math.max(0.3,Math.hypot(ux,uy)); att=att.slice(); att[me]=[S0[0]+ux/D*dr/28.65,S0[1]+uy/D*dr/15.24]; const X=att[me], hit=hlEase(Math.max(0,Math.min(1,(t-0.12)/0.34))), g=t<0.6?0.5:0.5+0.5*Math.min(1,(t-0.6)/0.6); def=def.slice(); def[me]=[hlLerp(def[me][0],X[0]+(ux/D*g-uy/D*0.25)/28.65,hit),hlLerp(def[me][1],X[1]+(uy/D*g+ux/D*0.25)/15.24,hit)];
      if(t<T0)BO={oa:me,soon:me}; else { let z=pbDraw._fz; if(!z||z.id!==id){ const Q=[(X[0]-RIM[0])*28.65,(X[1]-0.5)*15.24]; z=pbDraw._fz={id,P:m3Shot(Q,false,[h("a"),h("b"),h("c"),h("d")]).P} } const P=z.P, q=t-T0+P[0][0], L=P[P.length-1], F=v=>[RIM[0]+v[0]/28.65,0.5+v[1]/15.24,v[2]], o=home?1:1; BO=q<0?{p:F(m3Fly(P,q)),shot:1,tr:-q,ti:P.ti}:{p:F(m3Fly([[0,L[1],L[2],L[3]],[0.62,L[1]-1.3-1.2*h("e"),L[2]*1.6+(h("f")-0.5)*2.6,0.12],[1.1,L[1]-2.4-1.6*h("e"),L[2]*2+(h("f")-0.5)*4,0.12]],Math.min(q,1.1)))} } }
    if(FS&&FS.h>=0&&FS.ht){ /* 73_heat.js */ const sg=lh?1:-1, B=[[aT,an,cur.side],[dT,dn,1-cur.side]].map(([tm,nm9,z])=>{ const on=nm9.map(q=>q&&q[0]), R=(SEA.roster&&SEA.roster[tm])||[]; return {q:hlNamed(tm,R.map((_,i)=>i).filter(i=>i<12)).filter(q=>q&&!on.includes(q[0])).slice(0,4),at:n=>[0.5+sg*(z?1:-1)*(5.2+0.8*n)/28.65,0.5-sg*8.5/15.24]} }), Z=bbHeatAt(FS.ht,FS.h,att,def,FS.me,B); att=Z.att; def=Z.def; HEAT=Z; const w=p=>lh?[(p[0]-0.5)*28.65,(p[1]-0.5)*15.24]:[(0.5-p[0])*28.65,(0.5-p[1])*15.24], sgn=lh?1:-1; m3Hint({heat:{c:[Z.c[0]*sgn,Z.c[1]*sgn],u:[Z.u[0]*sgn,Z.u[1]*sgn],a:w(Z.att[FS.me]),b:w(Z.def[FS.me]),off:Z.off,t:FS.h,big:FS.ht.clear?1:0}}); if(typeof crMo==="function"&&FS.h>0.8)crMo("fight",home?0:1,"ht|"+d.seg+"|"+pi,0.8) }
    if(A1&&A1.t>=0){ /* two of them get to him, the rest turn for the line */ const st=A1.t, me=A1.me, w=hlEase(Math.max(0,Math.min(1,(st-0.5)/1.1))), o=[0,1,2,3,4].filter(i=>i!==me).sort((x,y)=>Math.hypot((att[x][0]-att[me][0])*28.65,(att[x][1]-att[me][1])*15.24)-Math.hypot((att[y][0]-att[me][0])*28.65,(att[y][1]-att[me][1])*15.24)), a0=att; att=att.map((p,i)=>{ const n=o.indexOf(i); if(i===me||n>1)return p; const X=(p[0]-a0[me][0])*28.65, Y=(p[1]-a0[me][1])*15.24, l=Math.hypot(X,Y)||1, r=Math.min(l,1.05); return [hlLerp(p[0],a0[me][0]+X/l*r/28.65,w),hlLerp(p[1],a0[me][1]+Y/l*r/15.24,w)] }) }
    /* a change: the man coming off jogs to his bench and the one coming on runs from it to his place. The man with the ball is never made to wait for it */
    let OFF=[]; if(typeof M3!=="undefined"&&M3.rec&&R34&&typeof HLK!=="undefined"){ const now=HLK.now, o=pbDraw.sb, sg=lh?1:-1, fresh=!o||o.g!==live||now-o.t>140||now<o.t, cu={}, bench=(sd,k)=>[0.5+sg*(sd?1:-1)*(5.2+k)/28.65,0.5-sg*8.5/15.24], w=o&&!fresh?o.w:[];
      [[cur.side,an,att],[1-cur.side,dn,def]].forEach(([sd,nm,A])=>A.forEach((p,i)=>{ const q=nm[i], k=sd+"|"+i, b=fresh?null:o.cu[k]; cu[k]={n:q&&q[0],q,p:lh?p.slice():[1-p[0],1-p[1]]}; if(b&&q&&b.q&&b.n!==q[0]){ const c=bench(sd,0.6*i), z=b.p, D=Math.hypot((z[0]-0.5)*28.65-sg*(c[0]-0.5)*28.65,(z[1]-0.5)*15.24-sg*(c[1]-0.5)*15.24), f=Math.max(1.5,D/5.2); w.push({sd,i,q:b.q,n:q[0],z,t:now,f}) } }));
      for(let k=w.length-1;k>=0;k--)if((now-w[k].t)/1000>w[k].f+0.05)w.splice(k,1);
      w.forEach(z=>{ const e=hlEase(Math.min(1,(now-z.t)/1000/z.f)), c=bench(z.sd,0.6*z.i), c2=bench(z.sd,-1.4-0.3*z.i), A=z.sd===cur.side?att:def, nm=z.sd===cur.side?an:dn, f0=lh?z.z:[1-z.z[0],1-z.z[1]]; OFF.push({sd:z.sd,q:z.q,p:[hlLerp(f0[0],c[0],e),hlLerp(f0[1],c[1],e)]});
        const has=z.sd===cur.side&&(BO?BO.oa===z.i:held&&holder===z.i); if(!has&&!z.x&&nm[z.i]&&nm[z.i][0]===z.n){ if(A===att)att=att.slice(); else def=def.slice(); const B=A===att||z.sd===cur.side?att:def; B[z.i]=[hlLerp(c2[0],B[z.i][0],e),hlLerp(c2[1],B[z.i][1],e)] } else z.x=1 });
      pbDraw.sb={g:live,t:now,cu,w} }
    let B3=BO?BO:typeof M3!=="undefined"&&M3.rec&&R34&&!tip?pbBall3({d,plan,pi,cur,u,tb,tw,G,acts,na,passes,att,def,in3,brk:cur.trans&&ST?ST.Z.c:null,PT,play:PLAY,sR,vio:VIO,hs:HSL,scr:SCR,home,rt:FTR&&M3.rp&&/^f[tlr]\|/.test(M3.rp.stop||"")?1:0,two:k=>twoOf(k),sk:(k,i)=>pbSk(aT,pbFive(aT,d,cur.side,pi),k)[i],stl:i=>pbSk(dT,pbFive(dT,d,1-cur.side,pi),"stl")[i]}):null;
    /* the man on the ball has a go at it (24 December 2026, Ian: "reach-in steal attempts"): how often is his hands. He misses, and is half a step behind for his trouble; the ones that come off are the engine's steals */
    let RC=null; if(B3&&B3.oa>=0&&!(B3.soon>=0)&&!SO&&!tip&&!ftOn&&!pbDraw.old&&u>tb*0.55&&acts[0].t!=="ft"){ const h=B3.oa, sec=u*G, n=Math.floor(sec/1.15), tt=sec-n*1.15, gap=Math.hypot((def[h][0]-att[h][0])*28.65,(def[h][1]-att[h][1])*15.24), cf=PT?pbCommon(d,plan)[pi]:null, cs=cf&&cf.z===0?(tb+(tw-tb)*cf.r)*G:null, K0=pbDraw.rch;
      const fin=PLAY&&sR>-1.5, roll=(pbSeed(d,pi,"rch"+n)%1000)/1000<0.03+0.24*pbSk(dT,pbFive(dT,d,1-cur.side,pi),"stl")[h];
      if(cs!=null&&sec>cs-0.22&&sec<cs+0.1)m3RcSet("f|"+d.seg+"|"+pi,h); else if(!fin&&roll&&tt<0.3&&gap<1.9&&!(K0&&K0.d===d&&K0.pi===pi&&n-K0.n<3&&n!==K0.n))m3RcSet(d.seg+"|"+pi+"|"+n,h);
      function m3RcSet(k,h){ if(!pbDraw.rch||pbDraw.rch.k!==k)pbDraw.rch={k,h,n,d,pi,at:sec} } }
    /* the man who reads the pass steps up into the lane to get a hand to it, and drops off again */
    if(B3&&PLAY&&pbBall3.df&&pbBall3.df.i>=0&&pbBall3.df.id.indexOf(d.seg+"|"+pi+"|")===0){ const Z=pbBall3.df, t=sR-Z.T, w=t<0?hlEase(Math.max(0,(t+Z.z0)/Z.z0)):1-hlEase(Math.min(1,t/1.1)); if(w>0){ def=def.slice(); def[Z.i]=[hlLerp(def[Z.i][0],Z.p[0],w),hlLerp(def[Z.i][1],Z.p[1],w)] } }
    { const Z=pbDraw.rch; if(Z&&Z.d===d&&Z.pi===pi&&B3){ const t=u*G-Z.at; if(t>=0&&t<1.3){ RC={k:Z.k,h:Z.h,t}; if(att[Z.h]){ const a=att[Z.h], b=def[Z.h], X=(a[0]-b[0])*28.65, Y=(a[1]-b[1])*15.24, l=Math.max(0.4,Math.hypot(X,Y)), w=t<0.22?hlEase(t/0.22)*Math.min(0.45,l-0.75):-0.4*Math.sin(Math.PI*Math.min(1,(t-0.22)/1.08)); def=def.slice(); def[Z.h]=[b[0]+X/l*w/28.65,b[1]+Y/l*w/15.24] } } } }
    /* the ball never changes hands by itself: off the board the big man throws it out to the man who brings it up, and at a whistle it is tossed to the man who takes it out (24 December 2026: it was simply with the next man) */
    if(B3&&typeof HLK!=="undefined"){ const now=HLK.now, sA=home?"h":"a", sD=home?"a":"h", OL=pbDraw.ol, k=B3.oa!=null&&B3.oa>=0?sA+"|"+B3.oa:B3.od!=null?sD+"|"+B3.od:null, at=z=>{ const i=+z.split("|")[1]; return z.split("|")[0]===String(sA)?att[i]:def[i] };
      if(OL&&OL.d===d&&k&&OL.k&&OL.k!==k&&OL.k.split("|")[0]===k.split("|")[0]&&now-OL.t<140&&now>=OL.t){ const a=at(OL.k), b=at(k), m=a&&b?Math.hypot((a[0]-b[0])*28.65,(a[1]-b[1])*15.24):0; if(m>1.7&&m<22)pbDraw.op={a:OL.k,b:k,t:now,f:Math.max(0.34,m/12.5+0.1),d} }
      const o=pbDraw.op; if(o){ const e=(now-o.t)/1000/o.f, a=at(o.a), b=at(o.b); if(o.d!==d||e<0||e>=1||k!==o.b||!a||!b)pbDraw.op=null; else B3={p:m3Pass(a,b,e,Math.hypot((a[0]-b[0])*28.65,(a[1]-b[1])*15.24),false)} }
      pbDraw.ol={d,k:pbDraw.op?null:k,t:now} }
    const ink=kits[home?0:1].fill, dink=kits[home?1:0].fill;
    const scr=att.map(p=>P(W,H,c,p[0],p[1])), crowd=(px,py)=>scr.some(q=>Math.abs(q[0]-px)<r*5&&Math.abs(q[1]-py)<r*2.6);
    /* a big shot, a lob thrown down, a man run down from behind: he lets everybody know on his way back up the floor (28 December 2026, Ian: "a few more player celebrations on big shots") */
    const HY=(sd,i,px,py,ik)=>{ const Z=pbDraw._hy, t=Z&&!A1&&!FS&&!SO&&typeof HLK!=="undefined"?(HLK.now-Z.t)/1000:-1; if(t>0.25&&t<2.6&&Z.sd===sd&&Z.i===i&&Z.g===live&&typeof M3!=="undefined"&&M3.rec&&!M3.rp){ hlCheer(x,px,py,r,ik,0.5); m3Hint({joy1:1,j3:Z.j3?1:0}) } };
    if(typeof M3!=="undefined"&&M3.rec&&R34&&!pbDraw.old&&u>=tw&&typeof HLK!=="undefined"){ const v=pbV(acts,u,tw), k=Math.min(na-1,Math.floor(v)), ph=v-k, a=acts[k], id=d.seg+"|"+pi+"|"+k; if(ph>=0.77&&pbDraw._hk!==id&&(a.t==="make"&&!a.and1||isBlk(a,d,pi,k))){ pbDraw._hk=id; const T9=HLK.now/1000, z=k===0&&WD&&WD.pst?0:pbSeed(d,pi,"hy"+k)%100, mk=a.t==="make", L3=pbDraw._l3||{}, hot=mk&&a.three&&L3.g===live&&L3.n===aT+a.who, close=Math.abs(hs-as)<=6&&(d.seg>=7||d.seg===6), dk=mk&&M3.evs.some(e=>e.dk===true&&T9-e.t<1.5&&T9>=e.t-0.2);
      if(mk&&a.three)pbDraw._l3={g:live,n:aT+a.who}; else if(mk&&L3.n===aT+a.who)pbDraw._l3=null; if(mk?a.three?hot||close||z<14:isOop(a,d,pi,k,cur.trans)||dk&&z<55:isChs(a,d,pi,k,cur.trans)||z<22)pbDraw._hy={j3:mk&&a.three,g:live,t:HLK.now,sd:mk?cur.side:1-cur.side,i:mk?a.who:a.bj!=null?a.bs:a.who} } }
    def.forEach((p,i)=>{ const [px,py]=P(W,H,c,p[0],p[1]), q=dnD[i]; hlDot(x,px,py,r,dink,"rgba(0,0,0,.6)","",q?{num:q[0],sub:crowd(px,py)?"":q[1]}:null); if(HEAT&&HEAT.oD[i])m3Sty(HEAT.oD[i]); else if(TRP&&(i===TRP.k||i===TRP.h))m3Sty("trap"); else if(B3&&B3.shot&&!B3.oop&&acts[0]&&acts[0].t!=="ft"&&!cur.trans&&pbDraw.pos&&(()=>{ let m=1e9; att.forEach(a=>{ m=Math.min(m,Math.hypot((a[0]-p[0])*28.65,(a[1]-p[1])*15.24)) }); return m<2.1&&Math.hypot((p[0]-RIM[0])*28.65,(p[1]-RIM[1])*15.24)<6.2 })())m3Sty("boxo"); /* the shot is up: find a body, sit down on it and hold him off with your back (30 December 2026) */ else if(fB&&i===fW)m3Sty("pd"); if(fW===i&&PLAY.sty==="under"&&sR-PLAY.dl>-0.98&&sR-PLAY.dl<-0.86)m3Ev("contest","upf|"+d.seg+"|"+pi); if(B3&&B3.od===i)m3Own(); if(RC&&RC.h===i&&RC.t<0.5)m3Ev("reach","rch|"+RC.k); if(B3&&B3.stl===i+1)m3Ev(B3.lane?"tip":"reach","stl|"+d.seg+"|"+pi); if(B3&&B3.kn===i+1)m3Ev("reach","ko|"+d.seg+"|"+pi); if(DVD===i)m3Ev("bdive","dvd|"+d.seg+"|"+pi); if(B3&&B3.dfl===i+1&&B3.dz>-0.2&&B3.dz<0.12)m3Ev("tip","dfl|"+d.seg+"|"+pi+"|"+pbBall3.df.id); if(B3&&B3.blk===i+1)m3Ev("swat","blk|"+d.seg+"|"+pi+"|"+na); if(tip===(pbDraw.oldTip||!M3.rec?2:4)&&i===tipD)m3Ev("contest","tip|d"); if(FS&&FS.me===i&&FS.t>0.16)m3Ev("contest","fs|"+d.seg+"|"+pi+"|"+FS.k); if(A1&&A1.me===i&&A1.ph>0.36&&A1.ph<0.6)m3Ev("contest","a1|"+d.seg+"|"+pi); if(PST&&PST.me===i){ if(PST.q>-0.2&&PST.q<0.04)m3Ev("contest","psc|"+d.seg+"|"+pi); else if(PST.q>0.2&&PST.q<0.5)m3Ev(PST.k===2?"fall":"checked","pst|"+d.seg+"|"+pi) } if(AK&&AK.me===i)m3Ev(AK.k===2?"fall":"checked","ak|"+d.seg+"|"+pi); if(i===OFD&&!pbDraw.old&&pbSeed(d,pi,"ofd")%100<82)m3Ev("fall","ofd|"+d.seg+"|"+pi); HY(1-cur.side,i,px,py,dink) });
    if(HEAT)HEAT.ex.forEach(z=>{ const [px,py]=P(W,H,c,z.p[0],z.p[1]); hlDot(x,px,py,r,z.sd?dink:ink,"rgba(0,0,0,.6)","",{num:z.q[0],sub:""}); if(z.sty)m3Sty(z.sty) });
    OFF.forEach(z=>{ const [px,py]=P(W,H,c,z.p[0],z.p[1]); hlDot(x,px,py,r,z.sd===cur.side?ink:dink,"rgba(0,0,0,.6)","",{num:z.q[0],sub:""}) });
    /* late in a close one he asks for it: a hand up and a word, till the ball is on its way to him or the play has gone somewhere else. Now and then it does */
    let WN=-1; if(PLAY&&u>=tb&&u<uR&&!SO&&acts[0]){ const w=pbWant(d,plan,pi); if(w>=0&&!(B3?B3.oa===w:held&&holder===w)){ const L=PLAY.pass.find(q=>q[1]===w&&q[0]>-av), t0=-av+0.3, t1=Math.min(L?L[0]+0.1:-1.2,t0+3.2); if(sR>t0&&sR<t1){ WN=w; if(t1-t0>0.7){ const n9=surname(anD[w]); if(n9)top=`${clk} \u00b7 ${n9} wants the ball` } } } }
    if(PLAY&&PLAY.pass&&PLAY.pass.length&&typeof M3!=="undefined"&&M3.rec&&u>=tb){ const l=PLAY.pass[PLAY.pass.length-1][0]; if(sR>l-0.35&&sR<l+0.3){ if(pbNl(d,plan,pi,PLAY)>=0)m3Hint({nl:1}); else if(pbBb(d,plan,pi,PLAY)>=0)m3Hint({bbk:1}) } }
    att.forEach((p,i)=>{ const [px,py]=P(W,H,c,p[0],p[1]), q=anD[i]; hlDot(x,px,py,r,ink,"rgba(0,0,0,.6)","",q?{num:q[0],sub:q[1]}:null); if(RC&&RC.h===i&&RC.t<0.5)m3Ev("shield","rch|"+RC.k); if(HEAT){ if(HEAT.oA[i])m3Sty(HEAT.oA[i]) } else if(WN===i)m3Sty("want"); else if(i===fW)m3Sty(fB&&B3&&B3.oa===i&&B3.soon!==i?"post":sR>PLAY.dl-1&&sR<PLAY.dl+0.75?PLAY.sty:null); if(PLAY&&i===acts[0].who&&u>=tb&&!cur.trans&&sR-PLAY.dl>-1.75&&sR-PLAY.dl<-1.6&&(pbWds.get(plan)||{})[pi+"|0"]&&pbWds.get(plan)[pi+"|0"].mv==="s")m3Ev("spinm","spm|"+d.seg+"|"+pi); if(B3?B3.oa===i:held&&i===holder)m3Own(); if(B3&&B3.soon===i)m3Part("s"); if(HSL&&(HSL.me===i||HSL.o.includes(i))&&HSL.t<1.5){ const q0=att[HSL.me], sg=lh?1:-1, f=HSL.me===i?Math.atan2(0,sg):Math.atan2(sg*(q0[1]-p[1])*15.24,sg*(q0[0]-p[0])*28.65), w=hlEase(Math.max(0,Math.min(1,(HSL.t-0.45)/0.35)))*(1-hlEase(Math.max(0,Math.min(1,(HSL.t-1.05)/0.3)))); if(HSL.me===i||w>0.02)m3Pose(HSL.me===i?"palms":"palm",f,w) } if(B3&&B3.oop===2&&i===acts[0].who)m3Ev("oop","oop|"+d.seg+"|"+pi); if(B3&&B3.tipin&&acts.some(a=>a.tp&&a.who===i))m3Ev("tipin","tpi|"+d.seg+"|"+pi+"|"+(acts[Math.min(na-1,Math.floor(pbV(acts,u,tw)))].tp?Math.min(na-1,Math.floor(pbV(acts,u,tw))):Math.floor(pbV(acts,u,tw))+1)); if(ftOn&&acts[Math.min(na-1,Math.floor(pbV(acts,u,tw)))].who===i)m3CutTo(); if(tip===(pbDraw.oldTip||!M3.rec?2:4)&&i===tipA)m3Ev("contest","tip|a"); if(SVM&&SVM.c===i&&SVM.t>-0.06&&SVM.t<0.14)m3Ev("oobs","sve|"+d.seg+"|"+pi); if(DVL===i)m3Ev("bdive","dvl|"+d.seg+"|"+pi); if(FS&&FS.me===i&&FS.fs.fall&&FS.t>0.86)m3Ev("fall","fsd|"+d.seg+"|"+pi+"|"+FS.k); if(A1&&A1.me===i&&A1.down&&A1.ph>0.66)m3Ev("fall","a1d|"+d.seg+"|"+pi); if(A1&&A1.me===i&&A1.t>(A1.down?1.5:0.12)){ hlCheer(x,px,py,r,ink,0.5); m3Hint({a1:1}) } HY(cur.side,i,px,py,ink) }); if(WD&&WD.kd&&BBK[WD.kd]&&typeof M3!=="undefined"&&M3.rec)m3Hint({dk:WD.dunk?1:-1}); /* the move he makes his man bite on (pbWd): the next bounce is it */ if(PLAY&&u>=tb&&typeof M3!=="undefined"&&M3.rec&&acts[0]&&(acts[0].t==="make"||acts[0].t==="miss")&&sR-PLAY.dl>-2.3&&sR-PLAY.dl<-1.35){ const W0=pbWd(d,plan,pi,0,{play:PLAY,sp:spotOf(acts[0],0),at:att[acts[0].who],guard:PLAY.gd}); if(W0.mv&&W0.mv!=="s")m3Hint({dm:{k:W0.mv,key:d.seg+"|"+pi}}) } if(FTR)m3Hint({ftr:FTR}); m3Hint({kn:1,ft:ftOn?(lh?1:-1)*ftOn:0,shot:B3?(B3.shot?1:0):!held&&lift>0&&!tip?1:0,tip}); if(B3)m3Hint({air:B3.p?1:0,mk:B3.mk?1:0,oop:B3.oop?1:0,tr:B3.tr!=null?B3.tr:null,ti:B3.ti||0,blk:B3.blk?1:0,pf:B3.pf||0,pb:B3.p&&!B3.shot&&pbBall3.bn?(pbBall3.bn.v?1:0):null,go:B3.go||0});
    if(B3){ const q=B3.p||(B3.oa>=0?att[B3.oa]:def[B3.od]); ball=[q[0],q[1]] } if(pbDraw.st)pbDraw.st.ball=home?ball.slice():[1-ball[0],1-ball[1]]; if(B3&&pbDraw.pos)pbDraw.pos.b3={at:pbDraw.st?pbDraw.st.ball:null,p:B3.p?1:0,oa:B3.oa!=null?B3.oa:-1,od:B3.od!=null?B3.od:-1,shot:B3.shot?1:0};
    let [qx,qy]=P(W,H,c,ball[0],ball[1]); const bo=B3?(B3.p?B3.p[2]/((M3.world&&M3.world.mx)||0.03):0):held?Math.abs(Math.sin(mNow()/140))*r*1.3:lift;
    if(B3){} else if(held){ qx+=(lh?1:-1)*r*0.15; qy+=r*0.75 }
    hlBall(x,qx,qy,r*0.62,bo,null,{fill:"#E8702A",ring:"#2a1406"});
    hlBug(x,W,H,{home:g.home,away:g.away,hs:hs,as:as,hk:kits[0],ak:kits[1],clock:clk,bk:typeof M3!=="undefined"&&M3.rec&&typeof BB_GD!=="undefined"&&!hlBug.old?pbBugOf(d,plan,pi,u,f,acts,G,tw,PT):null});
    hlTicker(x,W,H,top,8.01);   // top right: the score bug has the left
    /* the crowd's answer (97_crowd.js), with the words */
    if(end&&u>=tw&&typeof crMo==="function"){ const k9=Math.min(na-1,Math.floor(pbV(acts,u,tw))), a9=acts[k9], aS=home?0:1, dS=1-aS, cm=(w,s,x)=>crMo(w,s,d.seg+"|"+pi+"|"+k9+"|"+end,x);
      if(/^(Blocked|Chased)/.test(end))cm("block",dS,/^Chased/.test(end)?1.15:1); else if(/^Steal/.test(end))cm("steal",dS); else if(a9.t==="to"&&(a9.of||a9.hold===2))cm("stop",dS); else if(a9.t==="to"&&(a9.ns||a9.st==null)&&!a9.jb&&!a9.hold)cm("stop",dS,0.6); else if(a9.t==="ft"){ if(/no good$/.test(end))cm("short",aS); else cm("two",aS,0.7) }
      else if(a9.t==="make")cm(a9.and1?"and1":a9.three?"three":isOop(a9,d,pi,k9,cur.trans)?"oop":"two",aS); else if(a9.t==="miss"){ if(isOop(a9,d,pi,k9,cur.trans))cm("rim",aS); else if(!a9.three||pbSeed(d,pi,"aw"+k9)%3===0)cm("short",aS,a9.three?1.2:0.8) } }
    if(end){ const key=pi+"|"+end; if(pbDraw._b!==key){ pbDraw._b=key; pbDraw._b0=mNow(); if(typeof hlStatNow==="function")hlStatNow() } hlBanner(x,W,H,end,endInk&&endInk!=="#fff"?{fill:endInk}:null,Math.max(0,(mNow()-pbDraw._b0)/1200)) }
    /* the 3D view: the same seconds again after a dunk, a basket and the foul, or one three in five, never two of them close together */
    if(typeof m3Cue==="function"&&M3.rec&&u>=tw){ const v=pbV(acts,u,tw), k=Math.min(na-1,Math.floor(v)), a=acts[k], ph=v-k, id=d.seg+"|"+pi+"|"+k; if(a.t==="make"){ const Z=pbDraw._cu=pbDraw._cu&&pbDraw._cu.id===id?pbDraw._cu:{id,ink:kits[home?0:1].fill,nm:surname(nj(aT,a.j,an[a.who]))};
      const T9=HLK.now/1000, big=a.and1||(a.three?pbSeed(d,pi,"rp"+k)%5===0:M3.evs.some(e=>e.dk===true&&T9-e.t<3)); m3Cue(Z,ph>=0.75,ph>=0.97&&big&&!(T9-(pbDraw._rpT||-99)<45)); if(Z._m3done&&!Z.sn){ Z.sn=1; if(M3.rp)pbDraw._rpT=T9 } } }
    { const H0=live.hold; if(H0)HL.held=Object.assign({},H0,{H:H0,h:hs,a:as,clock:clk}); hlPage(()=>{ if(live&&live.hold===H0)pbPatch(hs,as,clk) }) }   /* the page says it when the picture shows it */
    // round 111 (Ian: a play by play in every sport, synced): each trip once it's over, by name
    if(typeof hlFeedTick==="function")hlFeedTick(()=>{ const out=[]; plan.P.forEach((q2,j)=>{ if(q2.at+q2.w>T)return; const hm=q2.side===0, A=hm?NM.home:NM.away, Dn=hm?NM.away:NM.home, tm=hm?g.home:g.away, ot=hm?g.away:g.home, nm=k=>surname(A[k])||tm, dm=k=>surname(Dn[k])||ot;
      const sn=(t,j,f)=>j!=null?((hlNamed(t,[j])[0]||[])[1]||f):f, cf9=cf0[j], bits=q2.acts.map((a,k)=>{ const Z=pbWd(d,plan,j,k), r=a.reb==="off"?sn(tm,a.rj,nm(a.rb)):sn(ot,a.rj,dm(a.rb)), st=sn(ot,a.sj,dm(a.st)), w=Z.o.w;   /* round 136: the engine's men (they were the five at the newest trip's spots) */
          return a.t==="to"?(a.hold===1?`${w} dribbles out the clock`:a.hold?`Shot clock violation on ${tm}`:a.jb?`${w} and ${Z.o.d} both have hold of it: ${BB.quarters?"jump ball, and "+ot+" win it":"held ball, and the arrow gives it to "+ot}`:Z.txt?Z.txt:pbLane(d,j)?`${w}${Z.x[0]<0.5?" throws a bad pass, and "+st+" picks it off":"'s pass is stolen by "+st}`:Z.x[0]<0.5?`${st} strips ${w}`:`${w} loses it to ${st} off the dribble`):a.t==="ft"||a.t==="make"?Z.txt
        :`${Z.txt}, ${a.tr?(a.reb==="off"?"they keep it":"their ball"):a.reb==="off"?r+" offensive board":r+" rebound"}` }); if(cf9&&!cf9.of&&bits.length)bits.unshift(`Foul on ${ot}, ${pbCfNm(d,j,cf9)}`);
      if(!bits.length)return; out.push({k:d.seg+"|b"+j,m:clockAt(d.seg,(q2.at+q2.w)/plan.tot),team:tm,text:(q2.trans?"On the break: ":"")+bits.join("; "),big:q2.acts.some(a=>a.t==="make"&&a.three)?"three":null}) }); return out });
    // the crowd, once a basket: your side's three, or a basket that takes the lead
    { const L0=pbDraw._sc; pbDraw._sc={d:d,h:hs,a:as};
      if(M3.rec&&typeof M3X!=="undefined"&&L0&&L0.d===d&&(hs!==L0.h||as!==L0.a)){ const T9=HLK.now/1000, u9=hs-L0.h>as-L0.a?0:1, n9=u9?as-L0.a:hs-L0.h, dk9=M3.evs.some(e=>e.dk===true&&T9-e.t<1.6), late=d.seg>=(BB.quarters?6:6)&&Math.abs(hs-as)<=6; const h9=(strHash("bj|"+d.seg+"|"+pi+"|"+hs+"|"+as)>>>0)%100; if(dk9||late||n9>=3&&h9<45){ pbDraw._bjc=(dk9||late)&&h9%5<2?{k:"bjc|"+d.seg+"|"+pi,T:T9,s:u9,d}:null; M3X.bj={s:u9,T:T9,k:dk9?4:n9>=3?3:2,d:dk9?3:late?2.8:2.1} } }
      /* and now and then the picture goes to them */ { const B9=pbDraw._bjc, T9=typeof HLK!=="undefined"?HLK.now/1000:0; if(B9&&M3.rec&&!M3.q&&B9.d===d&&T9-B9.T>0.5&&typeof m3Stop==="function"){ if(B9.on==null&&T9-B9.T>1.6)pbDraw._bjc=null; else { const st=m3Stop(B9.k,2300); if(st>=0){ if(B9.on==null){ B9.on=1; if(M3X.bj){ M3X.bj.T=T9-0.35; M3X.bj.d=3.2 } } m3Hint({cutk:B9.k,bjc:{s:B9.s}}) } else if(B9.on)pbDraw._bjc=null } } }
      if(L0&&L0.d===d&&(hs!==L0.h||as!==L0.a)&&typeof sfx==="function"){ const meH=live.userIsHome, mineUp=meH?hs-L0.h:as-L0.a, my=meH?hs:as, th=meH?as:hs, was=meH?L0.h-L0.a:L0.a-L0.h;
        if(mineUp>=3||(mineUp>0&&my>th&&was<=0)){ if(typeof crMo==="function")crMo("good",hs>L0.h?0:1,"ld|"+hs+"-"+as); else sfx("run") } } }
  }
  function idle(x,W,H){ if(typeof live!=="undefined"&&live&&live.pb&&live.pb.d&&!live.done){ pbDraw(x,W,H); return } if(typeof hlAmbOn==="function"?hlAmbOn():typeof hlMode==="function"&&hlMode()==="full")ambient(x,W,H) }   // round 67: nothing until something happens, unless you asked for the full match
  /* round 114 (Ian: celebrations): a basket's clip runs a second longer; the play keeps its old timing (t), and in the rest
     (cu) the shooter's team-mates get to him. */
  const BB_CEL=1800; /* it was one second, and the man who dunked it had landed and got one arm up when the picture went to the next play (Ian, 28 December 2026: "you don't really get to see any celebration from the player") */
  /* the shot of a highlight in the 3D view, and how much of its true time in the air the clip has room for */
  function bbArc(c){ const w=c.W[c.W.length-1], h=q=>((strHash("k3|"+(c.nm||"")+"|"+c.base+"|"+(c.m||"")+"|"+q)>>>0)%1000)/1000, z=m3Shot([(w[0]-RIM[0])*28.65,(w[1]-0.5)*15.24],!!c.made,[h(1),h(2),h(3),h(4)]); return {z,h,f:Math.min(1,0.22*(c.base-(c.made?BB_CEL:0))/1000/-z.t0)} }
  /* the passes of a highlight in the 3D view, in its own time: all of them are over before the shooter goes up (31 December 2026: the last one was cut off when he did, and the ball crossed twelve metres of floor in one picture). tp: when the last man has it */
  function bbSwing(c){ const n=c.W.length, B0=c.base-(c.made?BB_CEL:0), sec=B0/1000, {z,f}=bbArc(c), tp=pbDraw.old?0.7:Math.max(0.3,Math.min(0.69,0.86+(z.t0*f-0.46)/sec)), L=[]; for(let k=0;k<n-1;k++)if(c.rec[k]!==c.rec[k+1])L.push([(k+0.36)/(n-1)*tp,(k+0.92)/(n-1)*tp,Math.hypot((c.W[k+1][0]-c.W[k][0])*28.65,(c.W[k+1][1]-c.W[k][1])*15.24)/11.5+0.1]); return {tp,L} }
  /* and the time it is given: the clip slows for the flight, so the ball is up as long as a real one (25 December 2026: a three had four tenths of a second to get there) */
  function bbLife(c){ c.rk=pbDraw.old?1:c.dur/c.base; /* what the clip's own second is worth once the shot is over, so that the ball falls and bounces at its true weight: it dropped through the net twice as fast as it should and bounced too slowly */ const N=60, B0=c.base-(c.made?BB_CEL:0), CF=B0/c.base, {z,f}=bbArc(c), b=0.86*CF, a=b+z.t0*f*1000/B0*CF, ms=c.dur/N, k=Math.max(1,c.base/(f*c.dur)), T=[0], S9=pbDraw.old?[]:bbSwing(c).L.map(q=>[q[0]*CF,q[1]*CF,Math.max(1,Math.min(5,q[2]*1000/((q[1]-q[0])*CF*c.dur)))]) /* and for a pass, which went at up to thirty metres a second */; for(let i=0;i<N;i++){ const o=(x,y)=>Math.max(0,Math.min(y,(i+1)/N)-Math.max(x,i/N))*N; T.push(T[i]+ms*(1+(k-1)*o(a,b)+S9.reduce((v,q)=>v+(q[2]-1)*o(q[0],q[1]),0))) } return T }
  function frame(x,W,H,c,tc){
    const B0=c.base-(c.made?BB_CEL:0), CF=c.made&&c.base>B0?B0/c.base:1, t=Math.min(1,tc/CF), cu=CF<1&&tc>0.86*CF?Math.min(1,(tc-0.86*CF)/(1-0.86*CF)):0;
    const n=c.W.length, tb=0.7, ts=0.86, D3=typeof M3!=="undefined"&&!!M3.rec&&!pbDraw.old, tp=D3?bbSwing(c).tp:tb;
    let bx,by,z=0;
    if(t<tb){ const f=Math.min(n-1,t/tp*(n-1)), k=Math.min(n-2,Math.floor(f)), s=hlEase(f-k), a=c.W[k], b=c.W[k+1]; bx=hlLerp(a[0],b[0],s); by=hlLerp(a[1],b[1],s) }
    else if(t<ts){ const s=(t-tb)/(ts-tb), a=c.W[n-1]; const to=c.made?RIM:[RIM[0]+0.02,RIM[1]+0.06]; bx=hlLerp(a[0],to[0],s); by=hlLerp(a[1],to[1],s); z=Math.sin(s*Math.PI)*0.06 }
    else{ const s=(t-ts)/(1-ts); bx=c.made?RIM[0]:RIM[0]-s*0.08; by=c.made?RIM[1]:RIM[1]+0.06+s*0.1 }
    const own3=(()=>{ if(t>=tb)return -1; const f=t/tb*(n-1), k=Math.min(n-2,Math.floor(f)), s=f-k; return c.rec[k]===c.rec[k+1]||s<0.22?c.rec[k]:s>0.86?c.rec[k+1]:-1 })();
    const att=ATT.map((p,i)=>{ let a=p[0],y=p[1]; /* round 79: a man who takes the puck twice goes to each spot in turn (it found his first only, and the pass went to
         empty ice: Ian, "invisible passers") */ let j=-1, nr=0; c.rec.forEach((ri,q)=>{ if(ri!==i)return; const v=t<tp?Math.max(0,1-Math.abs(t/tp*(n-1)-q)):q===n-1?1:0; if(j<0||v>nr){ j=q; nr=v } }); if(j>=0){ const w=c.W[j]; a=hlLerp(a,w[0],hlEase(Math.min(1,nr*1.4))); y=hlLerp(y,w[1],hlEase(Math.min(1,nr*1.4))) }
      /* the man who shoots is on his way to his spot from the start of the play and there before the ball is: he set off when it was passed to him, six metres short of the corner, and the shot went up from the corner without him (Ian, 28 December 2026: "you can't currently see the shot go off") */
      if(i===c.rec[n-1]){ if(t>=tb){ a=c.W[n-1][0]; y=c.W[n-1][1] } else if(!c.rec.slice(0,n-1).includes(i)){ const e=0.72+0.28*hlEase(Math.min(1,t/(tb*0.6))); a=hlLerp(p[0],c.W[n-1][0],e); y=hlLerp(p[1],c.W[n-1][1],e) } } return [a,y] });
    // man to man: each defender between his man and the rim, closer on the ball
    const def=att.map(([a,y])=>{ const d=Math.hypot(a-bx,y-by)<0.04?0.35:0.25; return [hlLerp(a,RIM[0],d),hlLerp(y,RIM[1],d)] });
    let cheer=-1; if(cu>0){ cheer=c.rec[n-1]; const sp=att[cheer], e=hlEase(cu);
      att.map((p,i)=>[Math.hypot(p[0]-sp[0],p[1]-sp[1]),i]).filter(([d,i])=>i!==cheer).sort((a,b2)=>a[0]-b2[0]).slice(0,2)
        .forEach(([d,i],q)=>{ const tg=[sp[0]+(q?0.03:-0.03),sp[1]+(q?0.04:-0.04)]; att[i]=[hlLerp(att[i][0],tg[0],e*0.9),hlLerp(att[i][1],tg[1],e*0.9)] }) }
    const K3=typeof M3!=="undefined"&&M3.rec?(()=>{ const MX=28.65, MY=15.24, M=p=>[(p[0]-RIM[0])*MX,(p[1]-0.5)*MY], F=v=>[RIM[0]+v[0]/MX,0.5+v[1]/MY,v[2]], sec=B0/1000, me=c.rec[n-1], {z,f,h}=bbArc(c), s=(t-ts)*sec, t0=z.t0*f, Z3=m3Fit(z.P,f);
      if(s>=0){ const rk=c.rk||1; if(c.made)return {p:F(m3Drop(pbDraw.old?s+cu*(c.base-B0)/1000:(tc-ts*CF)*c.base/1000*rk)),mk:1}; const L=z.P[z.P.length-1]; const s2=s*rk; return {p:F(s2<0.95?m3Fly([[0,L[1],L[2],L[3]],[0.95,-2.2,(h(5)-0.5)*4,0.12]],s2):[-2.2-(s2-0.95)*1.1,(h(5)-0.5)*4,0.12+0.5*Math.abs(Math.sin((s2-0.95)*4.6))*Math.exp(-(s2-0.95)*1.2)])} }
      if(s>=t0)return {p:F(m3Fly(Z3,s)),shot:1,tr:-s,ti:Z3.ti}; if(D3?t>=tp:t>=tb*0.995||s>t0-0.42)return s>t0-0.42||!D3?{oa:me,soon:me}:{oa:me};
      const w0=D3?0.36:0.42, w1=D3?0.92:0.86, f0=t/tp*(n-1), k=Math.min(n-2,Math.floor(f0)), w=f0-k, a=c.rec[k], b=c.rec[k+1]; if(a===b||w<w0)return {oa:a}; if(w>w1)return {oa:b}; return {p:m3Pass(att[a],att[b],(w-w0)/(w1-w0),Math.hypot((att[a][0]-att[b][0])*MX,(att[a][1]-att[b][1])*MY),h("b"+k)<0.2)} })():null;
    const r=Math.max(5,W/80), ink=c.inks[c.home?0:1], dink=c.inks[c.home?1:0];
    // a name under each man, except where two stand close enough for the names to collide: there, only the attacker's
    const scr=att.map(p=>P(W,H,c,p[0],p[1])), crowd=(px,py)=>scr.some(q=>Math.abs(q[0]-px)<r*5&&Math.abs(q[1]-py)<r*2.6);
    def.forEach((p,i)=>{ const [px,py]=P(W,H,c,p[0],p[1]), q=c.dn&&c.dn[i]; hlDot(x,px,py,r,dink,"rgba(0,0,0,.6)","",q?{num:q[0],sub:crowd(px,py)?"":q[1]}:null) });
    att.forEach((p,i)=>{ const [px,py]=P(W,H,c,p[0],p[1]); const q=c.an&&c.an[i]; hlDot(x,px,py,r,ink,"rgba(0,0,0,.6)",i===c.rec[n-1]&&t>=ts?c.nm:"",q?{num:q[0],sub:q[1]}:null); if(K3?K3.oa===i:i===own3)m3Own(); if(K3&&K3.soon===i)m3Part("s") }); m3Hint({kn:1,shot:K3?(K3.shot?1:0):t>=tb&&t<ts?1:0}); if(K3){ m3Hint({air:K3.p?1:0,mk:K3.mk?1:0,tr:K3.tr!=null?K3.tr:null,ti:K3.ti||0}); const q=K3.p||att[K3.oa]; bx=q[0]; by=q[1]; z=K3.p?K3.p[2]/((M3.world&&M3.world.mx)||0.03)/W:0 }
    const [qx,qy]=P(W,H,c,bx,by); hlBall(x,qx,qy,r*0.62,z*W,null,{fill:"#E8702A",ring:"#2a1406"});
    if(cheer>=0){ const [cx,cy]=P(W,H,c,att[cheer][0],att[cheer][1]); hlCheer(x,cx,cy,r,ink,cu) }
    const top=c.last?"Last shot":c.m;
    const end=t>=ts?(c.last?(c.won!=null?(c.won?`${c.nm} puts them ahead!`:`${c.nm} ties it!`):c.made?(c.kind==="three"?`${c.nm} hits it! Game over`:`${c.nm} ties it!`):"No good!"):c.kind==="three"?`${c.nm} from three!`:`${c.nm}, and one!`):null;
    if(end&&typeof crMo==="function")crMo(!c.made?"rim":c.last&&c.won?"goal":c.kind==="three"?"three":c.last?"goal":"and1",c.home?0:1,"cl|"+(c.f||"")+"|"+c.m+"|"+end);
    hlCaption(x,W,H,top,end,c.made?ink:null);
  }
  // round 72: the header's clock while a clip plays: the clip's stretch, as the court shows it
  const headClock=c=>c?(c.last?"Last shot":c.m||null):null;
  /* round 111: live player stats from the log, as far as the screen has shown: points, boards, steals, threes */
  const lsOut=(rows,key,line)=>{ const T={}; Object.values(rows).forEach(r=>{ (T[r.tm]=T[r.tm]||[]).push(r) }); Object.keys(T).forEach(tm=>{ T[tm]=T[tm].sort(key).map(r=>({nm:r.nm,r,line:line(r)})).filter(r=>r.line) }); return T };
  /* round 136 (Muse: "stats a stretch behind"; one ledger): the stretch on screen counted to the frame the court last drew
     (pbDraw keeps it, tShown), act by act at the moments the court shows them: a basket as it drops (the score moves
     then), each free throw, the board once it's taken, the steal. pbAt: the possession, the act and how far through it */
  const pbT=L=>{ const P=L.pb; if(P.tShown!=null&&P.tD===P.d)return P.tShown; const el=P.frozen!=null?P.frozen:mNow()-P.at; return Math.max(0,Math.min(0.9999,el/Math.max(1,P.ms)))*pbPlan(P.d).tot };
  function pbAt(d,T){ const plan=pbPlan(d); let pi=plan.P.findIndex(q=>T<q.at+q.w); if(pi<0)pi=plan.P.length-1; const cur=plan.P[pi]; if(!cur)return null;
    const u=(T-cur.at)/cur.w, na=cur.acts.length, G=cur.w/plan.tot*spanOf(d)*60, PT=BB_RT?pbTimes(G,cur.acts,cur.trans):null, tw=PT?PT.tw:0.42;
    if(u<tw||!na)return {pi:pi,k:-1,ph:0}; const v=pbV(cur.acts,u,tw), k=Math.min(na-1,Math.floor(v)); return {pi:pi,k:k,ph:v-k} }
  // an act as far as the court has shown it (ph 1: all of it), on pbDraw's own thresholds: the points, the free throws
  // tried and made, the shot from the floor (fg) and its end (the board, the steal)
  function actSeen(a,ph){ if(a.t==="make"){ const dn=ph>=0.75; return {pts:dn?a.pts:0,fg:dn,ft:0,ftm:0,end:dn} }
    if(a.t==="ft"){ const n=a.n, j=Math.min(n-1,Math.floor(ph*n)), sh=j+(ph*n-j>0.6?1:0), m=Math.min(a.m,sh); return {pts:m,ft:sh,ftm:m,end:sh>=n} }
    if(a.t==="miss")return {pts:0,fg:ph>=0.75,end:ph>=0.75}; return {pts:0,end:ph>0.35} }
  // the stretch on screen as far as it's shown: at (pbAt) or null when the stretch is over
  const shownAt=L=>{ const P=L.pb; if(!P||!P.d||L.done||!Array.isArray(P.d.pl)||!P.d.pl.length)return null; return {d:P.d,at:pbAt(P.d,pbT(L))} };
  /* round 136: the team lines the court has shown (the live box score's team table, sportBox): the stretches over, then
     the stretch on screen possession by possession and its last act as far as it's gone. Its points are the header's. */
  function liveLines(L){ const D=typeof liveShown==="function"?liveShown():L.drives, last=D.filter(d=>d.ln).slice(-1)[0], z=()=>({fgm2:0,fga2:0,tpm:0,tpa:0,ftm:0,fta:0,oreb:0,to:0});
    const out={home:Object.assign(z(),last?last.ln.home:{}),away:Object.assign(z(),last?last.ln.away:{})}, S0=shownAt(L), Q=liveAskPart(); if(Q){ Q.pl.forEach(p=>{ const X=out[p[0]?"away":"home"]; X.to+=p[1]; X.fta+=p[2]; X.ftm+=p[3]; X.tpa+=p[4]; X.tpm+=p[5]; X.fga2+=p[6]; X.fgm2+=p[7]; X.oreb+=p[8] }); return out } if(!S0||!S0.at||D.indexOf(S0.d)>=0)return out;
    const d=S0.d, at=S0.at, plan=pbPlan(d);
    d.pl.forEach((p,i)=>{ if(i>at.pi)return; const X=out[p[0]?"away":"home"];
      if(i<at.pi){ X.to+=p[1]; X.fta+=p[2]; X.ftm+=p[3]; X.tpa+=p[4]; X.tpm+=p[5]; X.fga2+=p[6]; X.fgm2+=p[7]; X.oreb+=p[8]; return }
      plan.P[i].acts.forEach((a,k)=>{ if(k>at.k)return; const s=actSeen(a,k<at.k?1:at.ph);
        if(s.fg){ if(a.three){ X.tpa++; if(a.t==="make")X.tpm++ } else { X.fga2++; if(a.t==="make")X.fgm2++ } if(a.t==="miss"&&a.reb==="off")X.oreb++ } if(a.kp&&s.end)X.oreb++;
        if(a.t==="to"&&s.end&&a.hold!==1)X.to++; X.fta+=s.ft||0; X.ftm+=s.ftm||0 }) });
    return out }
  /* the men's lines: engine 43 and on, the engine's own names for each possession (d.nm: the tokens the box score tallies,
     10_players bbName43) once the court has played it, and the last shot's man as the box credits him; the possession on
     screen act by act (its men, a.j and the rest, are the same tokens). Before 43 the five on the floor (pbFive) */
  function liveStats(L){ const g=L.g, rows={}, sur=n=>n?String(n).split(" ").slice(-1)[0]:"?";
    const add=(tm,sl,k,v)=>{ if(sl==null||sl<0)return; const key=tm+"|"+sl, R=(SEA.roster&&SEA.roster[tm])||[]; (rows[key]=rows[key]||{tm,nm:sur(R[sl]&&R[sl].n),sl,fgm:0,fga:0,tpa:0,to:0,pts:0,reb:0,stl:0,tpm:0,ast:0,blk:0,ftm:0,fta:0})[k]+=v };
    const KT={"3":[["pts",3],["tpm",1],["tpa",1],["fgm",1],["fga",1]],"2":[["pts",2],["fgm",1],["fga",1]],"x":[["fga",1],["tpa",1]],"y":[["fga",1]],"t":[["to",1]],"F":[["pts",1],["ftm",1],["fta",1]],"f":[["fta",1]],"r":[["reb",1]],"s":[["stl",1]],"a":[["ast",1]],"b":[["blk",1]]};
    const tok=str=>String(str||"").split(" ").forEach(t=>{ const K=t&&KT[t[1]]; if(!K)return; const tm=t[0]==="h"?g.home:g.away, j=+t.slice(2); K.forEach(x=>add(tm,j,x[0],x[1])) });
    const one=(d,at)=>{ if(!d||!Array.isArray(d.pl)||!d.pl.length)return; const plan=pbPlan(d), nm=Array.isArray(d.nm);
      plan.P.forEach((q,pi)=>{ if(at&&pi>at.pi)return; if(nm&&(!at||pi<at.pi)){ tok(d.nm[pi]); return }
        const A=q.side, tA=A?g.away:g.home, tD=A?g.home:g.away, fa=nm?null:pbFive(tA,d,A,pi), fd=nm?null:pbFive(tD,d,1-A,pi), who=(a,k,F)=>nm?a[k]:F[a[k==="j"?"who":k==="rj"?"rb":"st"]];
        q.acts.forEach((a,k)=>{ if(at&&pi===at.pi&&k>at.k)return; const s=actSeen(a,at&&pi===at.pi&&k===at.k?at.ph:1);
          if(a.t==="make"){ if(s.pts)add(tA,who(a,"j",fa),"pts",s.pts); if(s.fg){ add(tA,who(a,"j",fa),"fgm",1); add(tA,who(a,"j",fa),"fga",1); if(a.three){ add(tA,who(a,"j",fa),"tpm",1); add(tA,who(a,"j",fa),"tpa",1) } } } else if(a.t==="ft"){ if(s.pts)add(tA,who(a,"j",fa),"pts",s.pts); add(tA,who(a,"j",fa),"ftm",s.ftm||0); add(tA,who(a,"j",fa),"fta",s.ft||0); if(a.kp&&s.end&&!a.tr)add(tA,who(a,"rj",fa),"reb",1) }
          else if(a.t==="miss"){ if(s.fg){ add(tA,who(a,"j",fa),"fga",1); if(a.three)add(tA,who(a,"j",fa),"tpa",1) } if(s.end&&!a.tr){ if(a.reb==="off")add(tA,who(a,"rj",fa),"reb",1); else add(tD,who(a,"rj",fd),"reb",1) } } else if(a.t==="to"&&s.end){ if(!a.ns)add(tD,who(a,"sj",fd),"stl",1); if(a.hold!==1)add(tA,who(a,"j",fa),"to",1) } }) }) };
    const D=typeof liveShown==="function"?liveShown():L.drives, named=D.some(d=>Array.isArray(d.nm));
    D.forEach(d=>{ one(d,null);
      // the last shot (no possessions): the man the box credits (10_players: bbPlayer(team,0,7))
      if(named&&d.seg==="last"&&d.made&&typeof bbPlayer==="function"){ const tm=d.side==="home"?g.home:g.away, n=bbPlayer(tm,0,7), j=((SEA.roster&&SEA.roster[tm])||[]).findIndex(p=>p&&p.n===n); if(j>=0){ add(tm,j,"pts",d.choice==="three"?3:2); add(tm,j,"fgm",1); add(tm,j,"fga",1); if(d.choice==="three"){ add(tm,j,"tpm",1); add(tm,j,"tpa",1) } } } });
    const S0=shownAt(L), Q=liveAskPart(); if(Q)one(Q,null); else if(S0&&S0.at&&D.indexOf(S0.d)<0)one(S0.d,S0.at);
    const TT={}; [g.home,g.away].forEach(tm=>{ const R=Object.values(rows).filter(r=>r.tm===tm), s=k=>R.reduce((t,r)=>t+(r[k]||0),0); TT[tm]=[["Points",s("pts")],["Rebounds",s("reb")],["Steals",s("stl")],["Threes made",s("tpm")]] });   // round 121: team totals
    const T=lsOut(rows,(a,b)=>b.pts-a.pts||b.reb-a.reb,r=>r.pts||r.reb||r.stl||r.ast||r.blk||r.fga||r.to?`${r.pts} pts, ${r.reb} reb${r.ast?", "+r.ast+" ast":""}${r.fga?`, ${r.fgm}/${r.fga} FG`:""}${r.tpa?`, ${r.tpm}/${r.tpa} 3PT`:""}${r.fta?`, ${r.ftm}/${r.fta} FT`:""}${r.stl?", "+r.stl+" stl":""}${r.blk?", "+r.blk+" blk":""}${r.to?", "+r.to+" TO":""}`:""); T.__team=TT; T.__rows=rows; return T }
  return {pbFs:()=>pbDraw._fs, liveStats, liveLines, ftLine, pbCommon, blkOf:(d,pi)=>{ const q=pbPlan(d).P[pi]; return !!q&&q.acts.some((a,k)=>isBlk(a,d,pi,k)) }, playAt, playPts, kindOf:(d,pi)=>{ const q=pbPlan(d).P[pi], a=q&&q.acts[0]; return !q||!q.trans?"":isOop(a,d,pi,0,true)?"oop":isChs(a,d,pi,0,true)?"chase":"brk" }, now:()=>pbDraw._now||null, drawPos:()=>pbDraw.pos||null, styNow:()=>pbDraw.sty0||null, pbSpan:spanOf, sgOf:d=>{ /* for the tests: his own way of each trip as it was drawn (bb-stars.js) */ const L=pbPlan(d), M=pbWds.get(L)||{}; return L.P.map((q,i)=>{ const W=M[i+"|0"]||{}, a=q.acts[0], tm=q.side?live.g.away:live.g.home; return {t:a.t,who:a.who,three:!!a.three,trans:!!q.trans,s:pbSg(d,L,i),w:W.sg||null,kd:W.kd,mv:W.mv,nl:W.nl||0,b:W.b,x:W.txt||"",late:bbSgLate(d,L,i),want:pbWant(d,L,i),star:bbSgMan(tm,pbFive(tm,d,q.side,i)[a.who])} }) }, pbPlan, reveal:0.86, collapseIdle:true, ambient:true, whole:true, leadIn:true, fullMs:13000, playback, gameAt:el=>pbShare(live.pb.d,pbPlan(live.pb.d),el/Math.max(1,live.pb.ms))[0], namesOf, m3:"basketball", clipLife:{arc:bbLife}, aspect:0.54, clips, pitch, idle, frame, headClock, allLabel:"Every big basket", fullLabel:"Full game", goalsLabel:"Crunch time"};
})();
