/* Soccer's highlights (round 51, core 97_highlights): a goal, a save or a miss from the engine's event, played out on
   a pitch by twenty-two dots. The event says who attacked, when, and how it ended; its draw (e.u) picks the move
   (a cross from the wing, a ball through the middle, a shot from distance, a corner) and the man the commentary names
   takes the shot. The home side attacks to the right all match, as the pitch on the scoreboard has it. */
const HL_SPORT=(function(){
  const PAD=0.035;
  // a 4-4-2, in the attacking side's frame: 0 its own goal line, 1 the goal it attacks; y across the pitch
  const SLOT_N={GK:0,FB:1,CB:2,CM:6,W:5,ST:9};   // a line's man in the eleven's slots (the clips' SLOT)
  const BASE=[[0.04,0.5],[0.2,0.14],[0.18,0.38],[0.18,0.62],[0.2,0.86],[0.44,0.12],[0.42,0.38],[0.42,0.62],[0.44,0.88],[0.64,0.4],[0.64,0.6]];
  const UNIT_IDX={ST:[9,10],W:[5,8],CM:[6,7],CB:[2,3],FB:[1,4]};
  const goalW=0.108, post=[0.5-goalW/2,0.5+goalW/2];
  const HL_CM=(typeof window!=="undefined"&&window.HLCM)||1;
  function clips(L,d,mode){
    if(mode==="pb")return pbClips(L,d);
    const ev=(d.ev||[]).filter(e=>e.k==="goal"||e.k==="save"||e.k==="miss"||e.k==="red").sort((a,b)=>a.m-b.m);
    const out=[]; let chance=null;
    const sh0=d.sh-(d.h||0), sa0=d.sa-(d.a||0); let sh=sh0, sa=sa0;
    ev.forEach(e=>{
      if(e.k==="goal"){ const c=mk(L,e,"goal",sh,sa); if(e.side==="home")sh++; else sa++; c.after=[sh,sa]; out.push(c); return }
      if(e.k==="red"){ if(mode!=="goals")out.push(mk(L,e,"red",sh,sa)); return }   // round 66: a sending-off is a moment too
      // a big chance: one a stretch at most, in a game still within a goal, when asked for
      if(e.cp){ out.push(mk(L,e,e.k,sh,sa)); return }   /* the one you called: always seen */
      if(mode==="key"&&!chance&&Math.abs(sh-sa)<=2&&((e.u||0)%HL_CM===0)){ chance=mk(L,e,e.k,sh,sa); out.push(chance) }
      else if((mode==="all"||mode==="full")&&out.filter(c=>c.kind!=="goal").length<3)out.push(mk(L,e,e.k,sh,sa)) });   // round 68: every chance
    const R9=hlTrim(out,mode==="all"||mode==="full"?5:3); if(d.so)scKicks(L.g,d.pens,d.sh,d.sa).forEach((a,i,A)=>{ const P=scTaker(L,a.side,a.n), c=mk(L,{k:a.k,side:a.side,m:120,u:a.u,nm:P.nm,un:P.un,so:true,hw:a.how,last:i===A.length-1},a.k,d.sh,d.sa);
      c.so=1; c.sk=1; c.skl=i===A.length-1; c.soI=i; c.sq=A; c.base=2600; c.f=0.99; R9.push(c) }); return R9;
  }
  /* 31 December 2026 (Ian: "should be able to see the shootout"): a shoot-out was one line, "won on penalties". The engine settles only who wins it, so the kicks are made from the tie itself, the same every time, and end as it did: five each, then one each.
     About three in four go in, as in real ones */
  function scTaker(L,sd,n){ const tm=sd==="home"?L.g.home:L.g.away, R=(SEA.roster&&SEA.roster[tm])||[], X=spXI(L,tm), A=[]; for(let k=1;k<11;k++){ const p=R[X.idx[k]]; if(!p||!p.n)continue; let a=null; try{ a=attrOf(p) }catch(e){} A.push([a?(a.fin||50)+(a.cmp||50)+0.5*(a.set||50):100,p,k]) }
    A.sort((a,b)=>b[0]-a[0]); const q=A[(n-1)%Math.max(1,A.length)]; return q?{nm:q[1].n,un:POS[X.idx[q[2]]%POS.length]?.p}:{nm:"",un:"ST"} }
  /* round 101: the full match shows every shot the engine counted. Goals and the big chance keep their minutes; the
     other shots (the stretch's count, on target and off) get a minute from their own hash, saved or off target as the
     count has them. Short clips for those. */
  function pbClips(L,d){
    const ev=(d.ev||[]).filter(e=>e.k==="goal"||e.k==="save"||e.k==="miss"||e.k==="red").map(e=>Object.assign({},e));
    const di=(L.drives||[]).indexOf(d), pv=di>0?L.drives[di-1]:null, t0=d.seg*5;
    ["home","away"].forEach(sd=>{ const c1=d.st&&d.st[sd], c0=pv&&pv.st&&pv.st[sd]||[0,0]; if(!c1)return;
      const shots=c1[0]-c0[0], sot=c1[1]-c0[1], g=ev.filter(e=>e.k==="goal"&&e.side===sd).length, sv=ev.filter(e=>e.k==="save"&&e.side===sd).length, ms=ev.filter(e=>e.k==="miss"&&e.side===sd).length;
      const xs=Math.max(0,sot-g-sv), xm=Math.max(0,shots-sot-ms);
      // engine 42: the shots the feed didn't read out are the chains' own, each with its shooter (the box counts the same men)
      const CC=Array.isArray(d.ch)&&d.ch.length?d.ch:(d.cz&&typeof sc42Unpack==="function"?sc42Unpack(d.cz):null);
      if(CC){ const R=(SEA.roster&&SEA.roster[sd==="home"?L.g.home:L.g.away])||[], nmOf=c=>{ const z=c.a.find(q=>q[2]==="s"), p=z?R[z[1]]:null; return p&&p.n?[p.n,POS[z[0]].p]:null };   // by roster index: a kept game's packed chains carry no names
        const left=CC.filter(c=>c.sd===sd&&(c.o==="v"||c.o==="x"));
        ev.filter(e=>e.side===sd&&(e.k==="save"||e.k==="miss")&&e.nm).forEach(e=>{ const o=e.k==="save"?"v":"x", i=left.findIndex(c=>{ const q=nmOf(c); return c.o===o&&c.m===e.m&&q&&q[0]===e.nm }); if(i>=0)left.splice(i,1) });
        left.forEach((c,j)=>{ const h=strHash((L.step||0)+"|"+d.seg+"|"+sd+"|"+j), q=nmOf(c); ev.push({m:c.m,side:sd,k:c.o==="v"?"save":"miss",u:(h>>>8)%100,pbx:1,nm:q?q[0]:undefined,un:q?q[1]:undefined,x9:c.x9}) }); return }
      for(let j=0;j<xs+xm;j++){ const h=strHash((L.step||0)+"|"+d.seg+"|"+sd+"|"+j); ev.push({m:t0+1+h%5,side:sd,k:j<xs?"save":"miss",u:(h>>>8)%100,pbx:1}) } });
    ev.sort((a,b)=>a.m-b.m||(a.u||0)-(b.u||0));
    const out=[]; let sh=d.sh-(d.h||0), sa=d.sa-(d.a||0);
    ev.forEach(e=>{ if(e.k==="goal"){ const c=mk(L,e,"goal",sh,sa); if(e.side==="home")sh++; else sa++; c.after=[sh,sa]; out.push(c); return }
      const c=mk(L,e,e.k,sh,sa); if(e.pbx||e.k!=="red")c.base=Math.min(c.base,e.pbx?2300:c.base); out.push(c) });
    out.forEach(c=>Object.defineProperty(c,"pbFrom",{value:L,writable:true,configurable:true,enumerable:false}));   // round 103: grows out of the touch-by-touch play
    return out }
  function mk(L,e,kind,sh,sa){
    const g=L.g, red=kind==="red", sk=!!e.so, aside=red?(e.side==="home"?"away":"home"):e.side, tm=aside==="home"?g.home:g.away, opp=aside==="home"?g.away:g.home, u=e.u||((e.m||0)*37)%100;
    const r=mulberry32(((e.m||0)*7919+u*131+(e.side==="home"?17:29))>>>0);
    const onA=typeof scOnAt==="function"?scOnAt(L.drives,aside,e.m):null, shooter=kind==="goal"?scGoalBy(tm,e,onA):e.nm&&(kind==="save"||kind==="miss")?{n:e.nm,unit:e.un}:scScorer(tm,u,onA);   // engine 42: a chain's shot is its own shooter's   // engine 26: the men on the pitch then
    let text=""; try{ text=sk?scKickText(e):scEventTextIn(g,L.drives,e).text }catch(er){}
    // the move follows the commentary's words where they say how ("heads in at the near post", "from the penalty spot",
    // "blazes over"), else the event's draw
    const T=text.toLowerCase();
    let plan=red?"through":sk?"pen":e.cp?(/far|near|edge/.test(e.cp)?"corner":e.cp):e.lc==="d"?"through":e.lc?"corner":/penalty/.test(T)?"pen":/free kick/.test(T)?"fk":kind==="goal"&&e.og?(/cross|across/.test(T)?"wing":"distance"):/corner|set piece/.test(T)?"corner":/distance|deflected/.test(T)?"distance":/head|back post|tip/.test(T)?"wing"
      :/rounds|first time|slots|cuts inside|drills|overlaps/.test(T)?"through":["wing","through","distance"][Math.floor(r()*3)];
    const how=sk&&kind==="miss"?e.hw||"wide":kind==="miss"?(/offside/.test(T)?"dis":/into the wall|off the wall/.test(T)?"wall":/post/.test(T)?"post":/over/.test(T)?"over":/line/.test(T)?"blocked":"wide"):kind;
    const side=r()<0.5?0:1;   // which flank
    // the move: waypoints for the ball in the attacking frame, and which attacker receives each
    let W=[];
    const start=[0.28+r()*0.12, 0.3+r()*0.4];
    if(plan==="wing"){ const wy=side?0.9:0.1; W=[start,[0.5+r()*0.08,0.5+(side?0.15:-0.15)],[0.74+r()*0.06,wy],[0.86+r()*0.04,0.42+r()*0.16]]; if(kind==="goal"&&e.og)W[3]=[0.885+r()*0.02,side?0.74:0.26] /* turned in from a cross: it is struck from out there */ }
    else if(plan==="through"){ W=[start,[0.52+r()*0.06,0.35+r()*0.3],[0.68+r()*0.05,0.4+r()*0.2],[0.84+r()*0.04,0.44+r()*0.12]] }
    else if(plan==="distance"){ W=[start,[0.5+r()*0.08,0.25+r()*0.5],[0.66+r()*0.06,0.38+r()*0.24],[0.72+r()*0.04,0.4+r()*0.2]] }
    // a penalty: the move that won it, ending with the foul in the box (round 66: Ian, the build-up, not just the kick)
    else if(plan==="fk"){ /* a free kick in range: the run that won it, then the wall, the wait and the kick */ W=[start,[0.58+r()*0.05,0.3+r()*0.4],[0.765+r()*0.062,0.3+r()*0.4]] }
    else if(plan==="pen"){ W=[start,[0.6+r()*0.06,0.3+r()*0.4],[0.88+r()*0.03,0.36+r()*0.28]] }
    else { const cy=side?0.995:0.005; W=[[0.995,cy],[0.9+r()*0.04,0.42+r()*0.16]]; /* the corner you called goes where you sent it */ if(e.cp==="near")W[1]=[0.945+r()*0.015,side?0.58:0.42]; else if(e.cp==="far")W[1]=[0.925+r()*0.02,side?0.4:0.6]; else if(e.cp==="edge")W[1]=[0.835+r()*0.015,0.44+r()*0.12] }
    /* clean through (24 December 2026, Ian: "only the keeper to beat" said of a shot from 30 yards with defenders in front): the words pick the move, he is inside the box when he hits it and the defenders are behind him.
       Goals and saves have it too, so it never gives away how the shot ends */
    const solo=SP34()&&!red&&!(kind==="goal"&&e.og)&&(/keeper to beat/.test(T)||plan==="through"&&(/rounds|slots|spreads/.test(T)||(strHash("solo|"+(e.m||0)+"|"+u+"|"+e.side)>>>0)%4===0)); if(solo){ const hz=strHash("so2|"+(e.m||0)+"|"+u+"|"+e.side)>>>0, y=0.42+(hz%100)/100*0.16; plan="through"; W=[start,[0.54+(hz>>>8)%60/1000,0.36+(hz>>>14)%28/100],[0.72,hlLerp(y,0.5,0.3)],[0.878+(hz>>>20)%22/1000,y]] }
    // the receivers: the nearest attacker to each spot (the last is the man who shoots: the named one when we know him)
    const before=x=>{ let f=null; (L.drives||[]).forEach(d=>(d.ev||[]).forEach(q=>{ if(!f&&q!==e&&q.k==="red"&&q.side===x&&(q.m||0)<(e.m||0))f=q })); return f };
    const redA=before(aside), redD=before(aside==="home"?"away":"home"), XA0=spXI(L,tm), offA=redA?spSlotOf(XA0.nm,spRedMan(L,redA)):-1;
    let sIdx=(UNIT_IDX[shooter.unit]||[9,10])[Math.floor(r()*2)]; if(offA>=0&&sIdx===offA)sIdx=UNIT_IDX[shooter.unit]?UNIT_IDX[shooter.unit].find(k=>k!==offA)||sIdx:sIdx;
    if(XA0.v30&&shooter.n){ const sn=String(shooter.n).split(" ").slice(-1)[0], k=XA0.nm.findIndex((n,i)=>i>0&&n===sn); if(k>0&&k!==offA)sIdx=k }   // engine 30: the dot is the man named
    const rec=W.map((w,i)=>{ if(i===W.length-1)return sIdx; let b=1,bd=9; for(let k=1;k<11;k++){ if(k===offA)continue; const p=BASE[k], dd=Math.hypot(p[0]+0.18-w[0],p[1]-w[1])*(SP_NAMED.has(k)?0.7:1); if(dd<bd&&k!==sIdx){bd=dd;b=k} } return b });   // round 103: the squad's man of a pair a little more often (the full match credits the last pass)
    // round 103: a goal's last leg: about 72 in 100 from a team-mate's pass (the engine's assisted share), the rest the
    // scorer carries it himself (the full match credits the pass it shows, so a watched season comes out as an unwatched one)
    if(kind==="goal"&&plan!=="pen"&&plan!=="fk"&&plan!=="corner"&&W.length>=3&&((e.m||0)*31+u)%100>=72)rec[W.length-2]=sIdx;
    // round 104: the man who makes it is picked as the engine picks an assist (by line: midfield and wings most, full
    // backs, the strikers, a centre back now and then; the line's first man about three times in four), and the pass
    // comes from his side of the pitch (it went to the nearest dot: wingers 46%, full backs never)
    else if(kind==="goal"&&plan==="corner"&&W.length>=2){ const hz=strHash("crn|"+(e.m||0)+"|"+u+"|"+e.side), x=hz%100, un=x<45?"W":x<80?"CM":"FB", pair=UNIT_IDX[un], first=SP_NAMED.has(pair[0])?pair[0]:pair[1], second=pair[0]===first?pair[1]:pair[0];
      let k=((hz>>>8)%100)<74?first:second; if(k===sIdx||k===offA)k=k===first?second:first; if(k!==sIdx&&k>0)rec[0]=k }   // round 104: who takes the corner (a winger, a midfielder, a full back), not always the nearest winger
    else if(kind==="goal"&&plan!=="pen"&&plan!=="fk"&&plan!=="corner"&&W.length>=3){ const AW={CB:0.04,FB:0.14,CM:0.24,W:0.24,ST:0.12}, us=Object.keys(AW).filter(x=>x!==shooter.unit||true), tot=us.reduce((s,x)=>s+AW[x],0);
      const hz=strHash("ast|"+(e.m||0)+"|"+u+"|"+e.side); let h=(hz%1000)/1000*tot, un=us[0]; for(const x of us){ if(h<AW[x]){ un=x; break } h-=AW[x] }
      const pair=UNIT_IDX[un]||[9,10], first=SP_NAMED.has(pair[0])?pair[0]:pair[1], second=pair[0]===first?pair[1]:pair[0];
      let k=((hz>>>10)%100)<74?first:second; if(k===sIdx)k=k===first?second:first; if(k===offA)k=k===first?second:first;
      if(k!==sIdx&&k>0){ rec[W.length-2]=k; const b=BASE[k], w=W[W.length-2]; W[W.length-2]=[Math.max(w[0],Math.min(0.86,b[0]+0.36)),hlLerp(w[1],b[1],0.6)] } }
    // the end of the shot
    let end, kept=false, postHit=false;
    if(kind==="goal")end=[1.012,0.5+(r()-0.5)*goalW*0.8];
    else if(kind==="save"){ end=[0.975,0.5+(r()-0.5)*goalW*0.7]; kept=true }
    else if(how==="post"){ postHit=true; end=[1.0,r()<0.5?post[0]:post[1]] }
    else if(how==="dis")end=[1.012,0.5+(r()-0.5)*goalW*0.8];
    else if(how==="blocked"){ end=[0.99,0.5+(r()-0.5)*goalW*0.6]; kept=true }
    else if(how==="wall")end=[1,0.5+(W[W.length-1][1]<0.5?-1:1)*1.9/68];
    else if(how==="over"){ end=[1.03,0.5+(r()-0.5)*goalW*0.9] }
    else end=[1.03,r()<0.5?post[0]-0.03-r()*0.06:post[1]+0.03+r()*0.06];
    const nm=shooter.n?String(shooter.n).split(" ").slice(-1)[0]:"";
    const inks=hlInks(g.home,g.away), kits=hlKits(g.home,g.away);
    // keepers in a colour neither side wears
    const gks=hlFar(["#E8F56B","#C9A0FF","#F2F2F2","#FF9F43","#7CF2D0","#111318"],[kits[0].fill,kits[1].fill]);
    if(red){ W=[start,[0.5+r()*0.06,0.3+r()*0.4],[0.64+r()*0.08,0.3+r()*0.4]]; for(let i=0;i<W.length;i++){ let b=1,bd=9; for(let k=1;k<11;k++){ const p=BASE[k], dd=Math.hypot(p[0]+0.18-W[i][0],p[1]-W[i][1]); if(dd<bd){bd=dd;b=k} } rec[i]=b } rec.length=W.length }
    let off=""; if(red){ const m2=/^(.*?) sees/.exec(text); off=m2?String(m2[1]).split(" ").slice(-1)[0]:"" }
    const from=plan==="pen"?[0.895,0.5]:W[W.length-1], pre=plan==="pen"||plan==="fk"?0.42:red?0.6:0;
    // round 67: shirt numbers. Each unit's named player wears his own on one dot (the scorer's dot carries the scorer);
    // the other dots take free numbers. A key under the pitch says who's who.
    const SLOT={GK:0,FB:1,CB:2,CM:6,W:5,ST:9};
    // round 103: the numbers are the full match's eleven (spXI: the squad's men by name in their slots, the partners by a
    // number of their own), so a man wears the same number in the move before the shot and in the shot. The scorer
    // takes the slot the move gives him; the man who stood there takes his.
    const sideNums=(team,isAtt)=>{ const X=spXI(L,team), nums=X.nums.slice(), idx=X.idx.slice(), list=[];
      if(isAtt&&!red&&shooter&&shooter.n){ const R=(SEA.roster&&SEA.roster[team])||[], j=R.findIndex(p=>p&&p.n===shooter.n), home=SLOT[shooter.unit];
        if(j>=0){ const at=idx.indexOf(j); if(at>=0&&at!==sIdx){ [nums[at],nums[sIdx]]=[nums[sIdx],nums[at]]; [idx[at],idx[sIdx]]=[idx[sIdx],idx[at]] }
          else if(at<0){ idx[sIdx]=j; nums[sIdx]=shirtNo(team,j); const k=nums.findIndex((v,q)=>q!==sIdx&&v===nums[sIdx]); if(k>=0)nums[k]=nums[k]+20 } } }
      const R=(SEA.roster&&SEA.roster[team])||[]; idx.forEach((i,k)=>{ if(i>=0&&R[i])list.push([nums[k],String(R[i].n).split(" ").slice(-1)[0]]) });
      return {nums,list,idx} };
    const SA=sideNums(tm,true), SD=sideNums(opp,false);
    // engine 42: the last ball is the chain's (e.as), or the scorer's own when the chain had none
    if(kind==="goal"&&e&&("as" in e)&&plan!=="pen"&&plan!=="fk"&&!red&&W.length>=2){ const R=(SEA.roster&&SEA.roster[tm])||[], j=e.as?R.findIndex(p=>p&&p.n===e.as):-1; let k=j>=0?SA.idx.indexOf(j):-1;
      // engine 43: the assist from a man the eleven at the end doesn't carry (taken off later): he plays the last pass
      // from the slot the move gives it, in his own number
      if(j>=0&&k<0){ let k0=rec[W.length-2]; if(!(k0>0&&k0!==sIdx&&k0!==offA))for(let q=1;q<11;q++)if(q!==sIdx&&q!==offA){ k0=q; break }
        SA.idx[k0]=j; SA.nums[k0]=shirtNo(tm,j); const d=SA.nums.findIndex((v,q)=>q!==k0&&v===SA.nums[k0]); if(d>=0)SA.nums[d]=SA.nums[d]+20;
        SA.list.length=0; SA.idx.forEach((i,q)=>{ if(i>=0&&R[i])SA.list.push([SA.nums[q],String(R[i].n).split(" ").slice(-1)[0]]) }); k=k0 }
      if(k>0&&k!==sIdx){ rec[W.length-2]=k; if(W.length>=3){ const b=BASE[k], w=W[W.length-2]; W[W.length-2]=[Math.max(w[0],Math.min(0.86,b[0]+0.36)),hlLerp(w[1],b[1],0.6)] } }
      else if(!e.as&&plan!=="corner")rec[W.length-2]=sIdx /* (2 January 2027: from a corner nobody was credited with, the scorer took his own corner) */ }
    // each shot its own flight (round 70, Ian: "all of the shots have a curve"): a low drive, a rising strike, a chip,
    // or one bent in from the side
    const shot=r(), lift=how==="over"?0.05:shot<0.35?0.003:shot<0.65?0.012:shot<0.82?0.028:0.008, bend=shot>=0.82?(r()<0.5?-1:1)*(0.03+r()*0.03):0;
    const gno=sk?1:kind==="goal"&&!e.og?hlGoalNo(L,e,x=>x.og?null:scGoalBy(x.side==="home"?g.home:g.away,x).n):0;
    const cl={gno,rnm:kind==="goal"&&e.og?"Own goal":undefined,solo:solo?1:0,lift,bend,lr:sk?true:(aside==="home")!==((e.m||0)>45),numsA:SA.nums,numsD:SD.nums,idxA:SA.idx,idxD:SD.idx,subA:SA.idx.map(i=>i>=0&&SEA.roster[tm][i]?String(SEA.roster[tm][i].n).split(" ").slice(-1)[0]:""),subD:SD.idx.map(i=>i>=0&&SEA.roster[opp][i]?String(SEA.roster[opp][i].n).split(" ").slice(-1)[0]:""),legend:[{team:tm,kit:kits[aside==="home"?0:1],list:SA.list},{team:opp,kit:kits[aside==="home"?1:0],list:SD.list}],kind,how:red?"red":how,e,tm,opp,home:aside==="home",W,rec,end,kept,postHit,nm:red?off:nm,text,plan,sh,sa,m:e.m,base:red?3000:3600,red,from,pre,inks,kits,gk:aside==="home"?[gks[0],gks[1]]:[gks[1],gks[0]],home0:g.home,away0:g.away};
    cl.open=Object.assign({},cl,{plan:"through",pre:0,red:false,from:W[W.length-1]});
    cl.who=shooter&&typeof shooter==="object"?shooter.n:shooter;   // round 101: the box score credits a shot the full match showed
    // round 103: down to ten: the man sent off isn't drawn (round 104: the man the commentary sent off, wherever he stands)
    const slotByName=(S,team,who)=>{ if(!who)return 2; const R=(SEA.roster&&SEA.roster[team])||[]; for(let k=1;k<11;k++){ const i=S.idx[k]; if(i>=0&&R[i]&&who.indexOf(String(R[i].n).split(" ").slice(-1)[0])>=0)return k } return 2 };
    cl.offA=redA?slotByName(SA,tm,spRedMan(L,redA)):-1; cl.offD=redD?slotByName(SD,opp,spRedMan(L,redD)):-1; cl.sentSlot=red?slotByName(SD,opp,text?(/^(.*?) sees/.exec(text)||[])[1]:""):2;
    return cl;
  }
  // pitch coordinates (attack frame -> screen)
  // round 70: the sides change ends at half-time (Ian): lr, the attacking side going left to right
  const P=(W,H,c,a,y)=>{ const lr=c.lr!=null?c.lr:c.home, X=lr?a:1-a, Y=lr?y:1-y; return [W*PAD+X*W*(1-2*PAD), H*PAD+Y*H*(1-2*PAD)] };
  function pitch(x,W,H){
    x.fillStyle="#1E5E2A"; x.fillRect(0,0,W,H);
    const L=W*PAD, T=H*PAD, R=W*(1-PAD), B=H*(1-PAD), w=R-L, h=B-T;
    hlGrass(x,0,0,W,H,{bands:14,base:"#2C7A37",alt:"#33873F",seed:11});
    const lw=Math.max(1.2,W/520), pa=w*0.157, ga=w*0.052, cr=h*0.135;
    hlLines(x,lw,()=>{
      x.strokeRect(L,T,w,h);
      x.beginPath(); x.moveTo(L+w/2,T); x.lineTo(L+w/2,B); x.stroke();
      x.beginPath(); x.arc(L+w/2,T+h/2,cr,0,Math.PI*2); x.stroke();
      [[L,1],[R,-1]].forEach(([gx,sd])=>{
        x.strokeRect(sd>0?gx:gx-pa,T+h*0.2,pa,h*0.6); x.strokeRect(sd>0?gx:gx-ga,T+h*0.37,ga,h*0.26);
        // the penalty arc ("the D"): the part of a 9.15m circle round the spot outside the box
        const spx=gx+sd*w*0.105, a=Math.acos(Math.min(1,(pa-w*0.105)/cr)); x.beginPath();
        x.arc(spx,T+h/2,cr,sd>0?-a:Math.PI-a,sd>0?a:Math.PI+a); x.stroke() });
      // corner arcs
      [[L,T,0],[R,T,Math.PI/2],[R,B,Math.PI],[L,B,Math.PI*1.5]].forEach(([cx,cy,a0])=>{ x.beginPath(); x.arc(cx,cy,w*0.009,a0,a0+Math.PI/2); x.stroke() });
    });
    x.fillStyle="rgba(246,250,242,.92)";
    [[L+w/2,T+h/2],[L+w*0.105,T+h/2],[R-w*0.105,T+h/2]].forEach(([px,py])=>{ x.beginPath(); x.arc(px,py,lw*(typeof M3!=="undefined"&&M3.paint?0.62:1.4),0,Math.PI*2); x.fill() });
    [[L,-1],[R,1]].forEach(([gx,sd])=>hlNet(x,gx,T+h*post[0],T+h*post[1],w*0.022,sd));
    // corner flags
    [[L,T],[R,T],[R,B],[L,B]].forEach(([cx,cy])=>{ x.fillStyle="#F2C14E"; x.beginPath(); x.moveTo(cx,cy); x.lineTo(cx+(cx<W/2?-1:1)*5,cy-3); x.lineTo(cx,cy-6); x.closePath(); x.fill() });
  }
  /* ---- the full match (round 68) ----
     Between the moments the pitch keeps playing: possession passed about in midfield, never a shot, the ball shared
     between the sides as the engine's balance of play for the stretch has it (its drive's mom, the home side's share).
     Every real moment still plays as its own clip. Drawn from the clock, not stored: a frame is the same however it's
     reached. */
  function ambient(x,W,H){
    if(typeof live==="undefined"||!live||live.done||!live.g)return;
    const g=live.g, last=live.drives[live.drives.length-1], mom=last&&typeof last.mom==="number"?last.mom:0.5;
    const DT=1150, now=Date.now(), seedB=((live.step||0)*7919+live.drives.length*131)>>>0;
    const spot=k=>{ const h=strHash(seedB+"|"+k), r1=(h%1000)/1000, r2=((h>>>10)%1000)/1000, r3=((h>>>20)%1000)/1000, home=r1<mom;
      return {home,a:0.28+r2*0.48,y:0.12+r3*0.76} };      // in the side's own frame: never beyond 0.76 of the way to goal
    const at=T=>{ const k=Math.floor(T/DT), f=(T-k*DT)/DT, A=spot(k), B=spot(k+1);
      const ax=A.home?A.a:1-A.a, bx=B.home?B.a:1-B.a, ay=A.home?A.y:1-A.y, by=B.home?B.y:1-B.y, e=hlEase(Math.min(1,f/0.55));
      return {x:hlLerp(ax,bx,e),y:hlLerp(ay,by,e),home:f<0.55?A.home:B.home} };   // pitch frame: 0 the home goal, 1 the away goal
    const kits=hlKits(g.home,g.away), r=Math.max(5,W/80);
    // each side keeps its shape around the ball: the side on it pushed on, the other in a block behind it
    const shape=(T,home)=>{ const b=at(T), bx=home?b.x:1-b.x, by=home?b.y:1-b.y, has=b.home===home;
      return BASE.map((p,i)=>{ if(i===0)return [0.04+0.05*bx,0.5+(by-0.5)*0.12];
        const push=has?Math.max(0,bx-0.3)*0.7:Math.max(0,bx-0.45)*0.45, depth=i<5?0.6:i<9?0.85:1;
        return [Math.min(0.92,p[0]+push*depth+(has?0.05:-0.02)),0.5+(p[1]-0.5)*(has?1:0.82)+(by-0.5)*(i<5?0.15:0.25)] }) };
    const lagged=home=>{ const S0=[0,120,240,360], o=BASE.map(()=>[0,0]); S0.forEach((dt,q)=>{ const w=4-q; shape(now-dt,home).forEach((p,i)=>{ o[i][0]+=p[0]*w; o[i][1]+=p[1]*w }) }); return o.map(p=>[p[0]/10,p[1]/10]) };
    const h2=live.drives.length*5>45, toS=(home,p)=>{ const lr=home!==h2, X=lr?p[0]:1-p[0], Y=lr?p[1]:1-p[1]; return [W*PAD+X*W*(1-2*PAD), H*PAD+Y*H*(1-2*PAD)] };
    const b=at(now), [qx,qy]=toS(true,[b.x,b.y]);   // the ball in the home side's frame
    // round 104: the full match's eleven (spXI): every man by number and name, the same shirts as in the clips
    const XIs=[spXI(live,g.away),spXI(live,g.home)];
    [false,true].forEach(home=>{ const k=kits[home?0:1], gk=hlKit("",home?"#E8F56B":"#C9A0FF"), P2=lagged(home), X=XIs[home?1:0];
      // the man nearest the ball, on the side that has it, is on it
      let ni=-1,nd=1e9; if(b.home===home)P2.forEach((p,i)=>{ if(!i)return; const [sx,sy]=toS(home,p), dd=Math.hypot(sx-qx,sy-qy); if(dd<nd){nd=dd;ni=i} });
      P2.forEach((p,i)=>{ let [sx,sy]=toS(home,p); if(i===ni){ sx=hlLerp(sx,qx,0.8); sy=hlLerp(sy,qy,0.8) } hlPlayer(x,sx,sy,r,i?k:gk,Object.assign({num:X.nums[i],dir:Math.atan2(qy-sy,qx-sx)},X.nm[i]&&(W>=520||i===ni)?{sub:X.nm[i]}:{})) }) });
    hlBall(x,qx,qy,r*0.55,0,null);
    const Hd=hlHeld(), hs=Hd?Hd.h:live.eng.h, as=Hd?Hd.a:live.eng.a;
    hlBug(x,W,H,{home:g.home,away:g.away,hs:hs,as:as,hk:kits[0],ak:kits[1],clock:(Hd&&Hd.clock)||(function(){ /* round 154: added time. The clock stopped dead at 90 while play went on, so the minutes the fourth official put up were invisible. The added stretch carries add:<minutes>, so the board reads 92 rather than sitting at 90. */ const L=live.drives, D=L&&L[L.length-1]; const m0=(D&&D.add)?90+D.add:Math.min(90,(L?L.length:0)*5); return typeof M3!=="undefined"&&M3.rec&&!hlBug.old?spMS(m0*60):m0+"'" })()});
  }
  function idle(x,W,H){ if(typeof live!=="undefined"&&live&&live.pb&&live.pb.d&&!live.done&&typeof hlEvDraw==="function"){ hlEvDraw(x,W,H); return }
    if(typeof hlAmbOn==="function"?hlAmbOn():typeof hlMode==="function"&&hlMode()==="full")ambient(x,W,H) }
  /* ---- round 103: the full match, touch by touch (Ian: "as realistic as possible ... in Football Manager I would do
     this all the time"). Between the shots, the stretch's own numbers are played: each side's crosses, long balls and
     the balls it won high up the pitch are the engine's (d.TA, the whole match's tally, less the stretch before: the
     read screen's numbers are what you saw), each booking at its minute, possession shared as the read has it (50 plus
     each side's lean). Fouls, corners and offsides at the league's rates, from the stretch's own hash. Every move is
     passed between the men on the pitch: the six the squad has a line for by name, their partners by position. Each
     move picks up where the last ended (a free kick where the foul was, a corner from the flag, a goal kick, a
     kick-off after a goal) and the one before a shot ends where the shot's own move begins, its man on the ball.
     Drawn from the stretch and how far through it the clock is (d, f): the same frame however it's reached, paused
     or not. No game dice. */
  const SP_RATE={foul:0.58,corner:0.28,off:0.1};
  /* round 108: the match engine's football (more passes, shorter, timed as they take); engine 22 seasons */
  const SP2=()=>typeof ENGINE_V==='undefined'||ENGINE_V>=22;
  const SP34=()=>typeof ENGINE_V==='undefined'||ENGINE_V>=34;
  const SP_PART={FB:4,CB:3,W:8,CM:7,ST:10};   // each line's second man in the eleven   // a side's fouls, corners and offsides in five minutes (EPL: about 10.5, 5, 1.8 a match)
  const SP_POS=["the keeper","the full back","the centre back","the centre back","the full back","the winger","the midfielder","the midfielder","the winger","the striker","the striker"];
  const SP_UNIT=["GK","FB","CB","CB","FB","W","CM","CM","W","ST","ST"];
  // round 104: the man a red card sends off, as the commentary names him (cardName), and his slot in an eleven's numbering
  function spRedMan(L,e){ let txt=""; try{ txt=scEventTextIn(L.g,L.drives,e).text }catch(er){} const m=/^(.*?) sees/.exec(txt); return m?m[1]:"" }
  const spSlotOf=(names,who)=>{ if(!who)return 2; for(let k=1;k<11;k++)if(names[k]&&who.indexOf(names[k])>=0)return k; return 2 };
  function spXI(L,team){ const key=team+"|"+(L.drives?L.drives.length:0); spXI.c=spXI.c||{}; if(spXI.c[key]&&spXI.c[key].L===L)return spXI.c[key];
    const R=(SEA.roster&&SEA.roster[team])||[], idx=Array(11).fill(-1), nm=Array(11).fill(null), nums=NUM.slice(), used={};
    // engine 26 (stats, follow-up): with a team sheet, each line's man is the one it has on now, and the partners are
    // the men the roster doesn't carry (the man behind is on the bench, or on for the first choice)
    const g0=L.g, sd0=g0?(g0.home===team?"home":g0.away===team?"away":null):null, ON=sd0&&typeof scOnAt==="function"?scOnAt(L.drives,sd0,null):null;
    // engine 30 (round 117): all eleven are the squad's men. The pitch keeps its one shape (a back four, four across the
    // middle, two up), so each unit's men stand in its places and a shape's extra men in the places it leaves empty:
    // 4-2-3-1's third midfielder plays off the striker, 3-5-2's wing-backs take the wide places, its third centre-back the
    // left-back's and its third midfielder the right-back's
    if(ON&&Array.isArray(ON[0])){ const name=i=>String(R[i].n).split(" ").slice(-1)[0], put=(s,i)=>{ idx[s]=i; nm[s]=name(i); nums[s]=shirtNo(team,i); used[nums[s]]=s };
      const wb=!ON[4].length, place={GK:[0],CB:wb?[2,3,1]:[2,3],FB:wb?[5,8]:[1,4],CM:wb?[6,7,4]:[6,7],W:[5,8],ST:[9,10]}, extra=[];
      ["GK","CB","FB","CM","W","ST"].forEach(un=>{ const J=ON[SC_UNIT[un]].filter(i=>R[i]), S=place[un]; J.forEach((i,k)=>{ if(k<S.length&&idx[S[k]]<0)put(S[k],i); else extra.push(i) }) });
      extra.forEach(i=>{ const s=[10,9,7,6,4,1,8,5,3,2].find(k=>idx[k]<0); if(s!=null)put(s,i) });
      let f=2; nums.forEach((v,k)=>{ if(idx[k]>=0)return; if(used[v]!==undefined){ while(used[f]!==undefined||nums.some((w,j)=>j!==k&&idx[j]>=0&&w===f))f++; nums[k]=f } used[nums[k]]=k });
      return spXI.c[key]={L:L,idx,nm,nums,v30:true} }
    Object.keys(SLOT_N).forEach(u=>{ const s=SLOT_N[u], i=typeof SC_UNIT!=="undefined"?(ON?(ON[SC_UNIT[u]]?BK(SC_UNIT[u]):SC_UNIT[u]):hlFit(team,SC_UNIT[u])):-1; if(i<0||!R[i])return; idx[s]=i; nm[s]=String(R[i].n).split(" ").slice(-1)[0]; nums[s]=shirtNo(team,i); used[nums[s]]=s });
    // the partner in each pair is the line's second man (the engine shares the line's shots, goals and assists between
    // the two all match); none if he's hurt or already standing in for the first
    const hurt=new Set(SEA.talent&&SEA.talent.inj&&SEA.talent.inj[team]&&SEA.talent.active?SEA.talent.active(team).map(q=>q.idx):[]);
    if(!ON)Object.keys(SP_PART).forEach(u=>{ const s=SP_PART[u], b=typeof SC_UNIT!=="undefined"?SC_UNIT[u]+6:-1; if(b<0||!R[b]||hurt.has(b)||idx.indexOf(b)>=0)return; idx[s]=b; nm[s]=String(R[b].n).split(" ").slice(-1)[0]; nums[s]=shirtNo(team,b); used[nums[s]]=s });
    let f=2; nums.forEach((v,k)=>{ if(idx[k]>=0)return; if(used[v]!==undefined){ while(used[f]!==undefined||nums.some((w,j)=>j!==k&&idx[j]>=0&&w===f))f++; nums[k]=f } used[nums[k]]=k });
    return spXI.c[key]={L:L,idx,nm,nums} }
  const spWho=(X,s)=>X.nm[s]||SP_POS[s];
  // where each side stands for a ball at (bx,by) in the home frame (0 the home goal line), the side on it pushed on
  /* round 108 (engine 22): a team's shape as a team plays it. On the ball: the back line set off the ball, full backs
     pushing on, a midfield three lines up and wingers wide, strikers on the last man. Off it: two banks, compact and
     shifted to the ball's side, between the ball and goal. How each side plays moves it: a press holds a high line and
     its front men go to the ball; a low block sits deep and narrow; overloading the flanks pushes the full backs and
     wingers wide; going direct keeps a striker on the shoulder. Your plan too: Take the game to them pushes everyone
     up, Sit deep and counter drops them. spCtx: the stretch's approaches and plans, set by spPlan and spDraw. */
  let spCtx=null;
  // round 108: the mode a side played the stretch in, as the pitch draws it (the computer's late push or sit, your late call)
  const SP_MODE={upush:"push",usit:"sit",win:"safe",uwin:"safe",point:"aggressive",upoint:"aggressive",upress:"safe",uprobe:"balanced",urgent:"balanced"};
  const spMode=m=>SP_MODE[m]||m||"balanced";
  // how tired a unit looks, 0 fresh to 1 gone (the engine's legs: about 85 at the start, 50 at worst, a change back to 100)
  const spTired=(C,s,u)=>{ const E=C&&C.E&&C.E[s]; return E?Math.max(0,Math.min(1,(88-E[u])/38)):0 };
  const SP_BASE_Y=[0.5,0.12,0.36,0.64,0.88,0.12,0.4,0.6,0.88,0.43,0.57];
  function spShape2(bx,by,has){ const C=spCtx||{ap:["",""],pl:["balanced","balanced"]}, cl=(v,a,b)=>Math.max(a,Math.min(b,v));
    return [0,1].map(s=>{ const home=s===0, a=home?bx:1-bx, y=home?by:1-by, on=has===home, ap=C.ap[s]||"", pl=C.pl[s]||"balanced";
      const up=(pl==="safe"?0.05:pl==="aggressive"?-0.06:pl==="push"?0.1:pl==="sit"?-0.1:0)+(ap==="press"?0.05:ap==="block"?-0.07:0), wide=ap==="wing"?1.12:ap==="block"?0.82:1;
      // round 108: tired legs. A tired back line drops off and the gap to the midfield opens; a tired front line doesn't get up
      const tD=spTired(C,s,0), tM=spTired(C,s,1), tA=spTired(C,s,2);
      let P;
      if(on){ const z=typeof ENGINE_V!=="undefined"&&ENGINE_V>=34&&!spDraw.old, dl=cl(a-0.32+up-0.05*tD,0.13,0.5), fb=dl+0.07+0.12*(z?cl((a-0.38)/0.24,0,1):+(a>0.5))+(ap==="wing"?0.06:0)-0.04*tD, cm=dl+0.19+0.04*tD, wg=Math.min(0.9,dl+0.37+0.03*tD-0.03*tA), st=Math.min(0.93,dl+0.44+(ap==="direct"?0.04:0)+0.03*tD-0.04*tA), deep=a<0.3, dp=z?1-cl((a-0.22)/0.16,0,1):+deep;
        const Y=(i,w)=>cl(0.5+(SP_BASE_Y[i]-0.5)*w+(y-0.5)*(i>=2&&i<=3||i>=6?0.14:0.06),0.03,0.97);
        const hi=z?cl((a-0.38)/0.24,0,1):+(a>0.5), fy=0.95+0.25*hi, wy=1.02-0.4*hi;   // a full back high on the overlap takes the touchline; his winger comes inside
        P=[[0.04+0.06*a,0.5+(y-0.5)*0.1],[fb,Y(1,fy*wide)],[dl,Y(2,1.1+0.3*dp)],[dl,Y(3,1.1+0.3*dp)],[fb,Y(4,fy*wide)],[wg,Y(5,wy*wide)],[cm+(dl+0.11-cm)*dp,Y(6,1)],[cm+0.04,Y(7,1)],[wg,Y(8,wy*wide)],[st+(ap==="direct"?0.03:0),Y(9,1)],[st-0.04,Y(10,1)]] }
      else { const b=a, dl=cl(b-0.24+up-0.05*tD,0.12,0.46), ml=dl+(ap==="block"||pl==="aggressive"?0.11:0.14)+0.06*tD+0.03*tM, fl=dl+0.29+0.06*tD+0.04*tM-0.03*tA;
        const Y=(i,w)=>cl(0.5+(SP_BASE_Y[i]-0.5)*0.7*w+(y-0.5)*0.34,0.04,0.96);
        P=[[0.03+0.03*b,0.5+(y-0.5)*0.12],[dl+0.01,Y(1,wide)],[dl,Y(2,wide)],[dl,Y(3,wide)],[dl+0.01,Y(4,wide)],[ml+0.01,Y(5,wide)],[ml,Y(6,wide)],[ml,Y(7,wide)],[ml+0.01,Y(8,wide)],
           [ap==="press"||pl==="safe"?Math.min(fl+0.06,b-0.04):fl,Y(9,wide)],[fl,Y(10,wide)]] }
      return P.map(p=>home?[p[0],p[1]]:[1-p[0],1-p[1]]) }) }
  function spShape(bx,by,has){ if(SP2())return spShape2(bx,by,has); return [true,false].map(home=>{ const a=home?bx:1-bx, y=home?by:1-by, on=has===home;
    const P=BASE.map((p,i)=>{ if(i===0)return [0.04+0.05*a,0.5+(y-0.5)*0.12];
      const v2=SP2(), push=on?Math.max(0,a-0.3)*(v2?0.55:0.75):Math.max(0,a-0.42)*0.5-(on?0:Math.max(0,0.55-a)*0.25), depth=i<5?0.62:i<9?(v2?0.75:0.88):1;
      return [Math.max(0.06,Math.min(0.95,p[0]+push*depth+(on?0.05:-0.03))),0.5+(p[1]-0.5)*(on?1:0.8)+(y-0.5)*(i<5?0.18:0.3)] });
    return P.map(p=>home?p:[1-p[0],1-p[1]]) }) }
  // the man nearest, the named one of a pair a little more often (the squad's man for the line is its first choice)
  const SP_NAMED=new Set(Object.values(SLOT_N));
  const spNear=(P,x,y,skip,off)=>{ let b=1,bd=9; for(let k=1;k<11;k++){ if(k===skip||k===off)continue; const dd=Math.hypot(P[k][0]-x,P[k][1]-y)*(SP_NAMED.has(k)?0.7:1); if(dd<bd){bd=dd;b=k} } return b };
  // after a move: who has the ball and how it restarts (no dice: a clip's own draw decides a save's corner)
  function spAfter(m){ const s=m.side, o=1-s, c=m.c;
    if(m.end==="clip")return c.kind==="goal"?{side:o,kind:"kickoff"}:c.kind==="red"?{side:s,kind:"free"}:c.how==="dis"?{side:o,kind:"free"}:c.how==="wall"?((c.e.u||0)%5<2?{side:s,kind:"corner"}:{side:o,kind:"won"}):c.kind==="save"&&((c.e.u||0)%5)<2?{side:s,kind:"corner"}:c.how==="post"&&!spDraw.old&&(strHash("pst|"+(c.e.m||0)+"|"+(c.e.u||0)+"|"+c.tm)>>>0)%4?{side:o,kind:"won"} /* off the post it is still in play, and three times in four it comes back to somebody: every one was a goal kick (31 December 2026, Ian: "they should play on not just cut") */:{side:o,kind:"gk"};
    if(m.end==="card"||m.end==="foul")return {side:s,kind:"free"}; if(m.end==="corner")return {side:s,kind:"corner"};
    if(m.end==="off")return {side:o,kind:"free"}; if(m.end==="out")return {side:o,kind:m.cr?"gk":"throw"}; return {side:o,kind:"won"} }
  const SP42_MEN=+((typeof process!=="undefined"&&process.env&&process.env.SP42_MEN)||4);
  const SP42_MAXP=+((typeof process!=="undefined"&&process.env&&process.env.SP42_MAXP)||18);
  function spPlan(L,d){
    const nD=(L.drives||[]).length; if(d._sp&&d._sp.L===L&&d._sp.n===nD)return d._sp;
    const g=L.g, EP=typeof hlEvPlan==="function"?hlEvPlan(L,d):{clips:[]}, di=(L.drives||[]).indexOf(d), pv=di>0?L.drives[di-1]:null;
    const r=mulberry32(strHash("sp|"+g.home+"|"+g.away+"|"+d.seg+"|"+d.sh+"|"+d.sa)), ri=n=>Math.floor(r()*n), cl=v=>Math.max(0.02,Math.min(0.98,v));
    const pois=lam=>{ const Lx=Math.exp(-lam); let k=0,p=1; do{ k++; p*=r() }while(p>Lx&&k<9); return k-1 };
    const XI=[spXI(L,g.home),spXI(L,g.away)];
    const planAt=sd=>{ let v=L.args?L.args[sd==="home"?2:3]:"balanced"; (L.pm||[]).forEach(x=>{ if(x[1]===sd&&x[0]<=Math.max(0,di)&&String(x[2]).indexOf("sub:")!==0)v=x[2] }); return v||"balanced" };
    const ctx={ap:[d.ap?d.ap.home:"",d.ap?d.ap.away:""],pl:d.md?[spMode(d.md.home),spMode(d.md.away)]:[planAt("home"),planAt("away")],E:d.E?[d.E.home,d.E.away]:null}, ctx0=spCtx; spCtx=ctx;
    /* 27 December 2026 (Ian, 28 and 49: a team manages the clock as it does in real life). From the eightieth minute the side a goal or two up takes its time over a dead ball and the side that is behind has it back in play at once.
       The score at that moment, the goals of this stretch in it as they come; the picture's own, no counted event moves: 1 slow, -1 quick, 0 as ever */
    const h9=(L.drives||[]).slice(0,di<0?nD:di).reduce((q,x)=>[q[0]+(x&&x.h||0),q[1]+(x&&x.a||0)],[0,0]);
    const twAt=(s,f)=>{ if(!SP34()||spDraw.old||d.ot||d.so||!(d.seg>=16))return 0; const q=h9.slice(); (EP.clips||[]).forEach(c=>{ if(c.kind==="goal"&&c.f<f)q[c.home?0:1]++ }); const v=q[s]-q[1-s]; return v>=1&&v<=2?1:v<0&&v>=-3?-1:0 };
    // the stretch's numbers
    const dl=(sd,k)=>{ const a=d.TA&&d.TA[sd], b=pv&&pv.TA&&pv.TA[sd]; return a?Math.max(0,Math.round((a[k]||0)-(b?b[k]||0:0))):null };
    const N={}; ["home","away"].forEach(sd=>{ const a=d.TA&&d.TA[sd], b=pv&&pv.TA&&pv.TA[sd], posL=a?((a.pos||0)-(b?b.pos||0:0))/Math.max(1,(a.n||0)-(b?b.n||0:0)):0;
      const yel=(d.ev||[]).filter(e=>e.k==="yellow"&&e.side===(sd==="home"?"away":"home")).length;   // a booking for them: a foul on us
      N[sd]={cr:dl(sd,"cr"),lb:dl(sd,"lb"),to:dl(sd,"to"),pos:Math.max(20,Math.min(80,50+posL)),fouled:Math.max(yel,pois(SP_RATE.foul)),corner:pois(SP_RATE.corner),off:pois(SP_RATE.off)};
      ["cr","lb","to"].forEach(k=>{ if(N[sd][k]==null)N[sd][k]=pois(0.7) }) });
    const pH=N.home.pos/(N.home.pos+N.away.pos);
    // a man sent off (the centre back the clip sends off: slot 2) is gone for the rest of the match
    const offPrev=[0,1].map(s=>(L.drives||[]).slice(0,Math.max(0,di)).some(x=>(x.ev||[]).some(e=>e.k==="red"&&e.side===(s?"away":"home"))));
    const redF=[0,1].map(s=>{ const c=EP.clips.find(c=>c.kind==="red"&&(c.home?1:0)===s); return c?c.f:2 });
    const offAt=(s,f)=>offPrev[s]||f>redF[s];
    const offSlot=[0,1].map(s=>{ const side=s?"away":"home"; let e=null; (L.drives||[]).slice(0,Math.max(0,di)+1).forEach(x=>(x.ev||[]).forEach(q=>{ if(q.k==="red"&&q.side===side&&!e)e=q })); return e?spSlotOf(XI[s].nm,spRedMan(L,e)):2 });
    const offK=(s,f)=>offAt(s,f)?offSlot[s]:-1;
    // the anchors: each shot's move at its clip's minute (it ends where the clip's own move begins), each booking at its own
    const anchors=[]; EP.clips.forEach(c=>{ const s=c.home?0:1, w0=c.W[0];
      anchors.push({f:c.f,side:s,end:"clip",c:c,ex:cl(s?1-w0[0]:w0[0]),ey:cl(s?1-w0[1]:w0[1]),slot:c.rec[0]}) });
    (d.ev||[]).filter(e=>e.k==="yellow").forEach(e=>{ const f=Math.max(0.03,Math.min(0.97,(e.m-d.seg*5-0.5)/5)); let text=""; try{ text=scEventTextIn(g,L.drives,e).text }catch(er){}
      const bs=e.side==="home"?0:1, X=XI[bs]; let by=-1; X.nm.forEach((n,k)=>{ if(by<0&&n&&k&&text.indexOf(n)>=0)by=k });
      anchors.push({f:f,side:1-bs,end:"card",e:e,text:text,byFixed:by>0?by:null}) });
    /* a booking in the same minute as a shot had no time of its own: the shot went out, and with no goal kick and no foul the referee stood there with a card up (Ian, 31 December 2026; 8 of 21 bookings in six matches). It gets its own fifteen seconds, after the shot if there is room, else before it */
    if(SP34()&&!spDraw.oldYc)anchors.filter(a=>a.end==="card").forEach(a=>{ const R=0.06, ok=f=>f>=0.05&&f<=0.97&&anchors.every(b=>b===a||Math.abs(b.f-f)>=R-1e-6); if(ok(a.f))return; for(let k=1;k<=40;k++){ const u=a.f+k*0.02, v=a.f-k*0.02; if(ok(u)){ a.f=u; return } if(ok(v)){ a.f=v; return } } });
    anchors.sort((a,b)=>a.f-b.f);
    // the rest float: what each side's moves end in
    // engine 43 (round 129): with the engine's chains (d.ch: the game just played, or replayed) the open-play moves are
    // the chains themselves, in their order: each pass to the man the chain names, the ball lost to the man who won it.
    // The set pieces (fouls, corners, offsides) still come from the stretch's numbers. The shots the clips show are
    // the chains that end in them (one chain taken out for each clip)
    const CH0=Array.isArray(d.ch)&&d.ch.length?d.ch:(d.cz&&typeof sc42Unpack==="function"?sc42Unpack(d.cz):null);   // a kept game: its packed chains
    const CHN=SP2()&&CH0&&CH0.length?CH0.slice():null, slotOf=(X,j)=>j==null||j<0?-1:X.idx.indexOf(j);
    if(CHN)EP.clips.forEach(c=>{ const sd=c.home?"home":"away", want=c.kind==="goal"?["g"]:["v","x"]; let bi=-1, bd=1e9;
      CHN.forEach((h,i)=>{ if(!h||h.sd!==sd||want.indexOf(h.o)<0)return; const dd=Math.abs((h.m-d.seg*5-0.5)/5-c.f); if(dd<bd){ bd=dd; bi=i } }); if(bi>=0)CHN[bi]=null });
    const SP43=CHN&&CH0.some(h=>h.fo||h.co||h.of||h.bk)||(CHN&&typeof scV43==="function"&&scV43());   // engine 43: the set pieces are the chains' own
    const flcPre=[]; if(CHN)CHN.forEach((h,i)=>{ if(!h||SP43&&h.bk)return; const s=h.sd==="home"?0:1, men=h.a.filter(z=>z[2]==="p"||z[2]==="a"||z[2]==="s").map(z=>z[1]), w=h.a.find(z=>z[2]==="w");   // (a booking's foul is its card's anchor)
      const end=h.o==="t"?(h.hi?"high":"lost"):"out";   // a shot the clips don't show goes wide
      const m={side:s,end:end,men:men,fq:(i+0.5)/CHN.length,ch:1}; if(h.cr)m.cr=1; if(h.lb)m.lb=1; if(w){ const b=slotOf(XI[1-s],w[1]); if(b>0&&b!==offK(1-s,m.fq))m.byFixed=b }
      if(SP43){ const fz=h.a.find(z=>z[2]==="f"); if(h.fo){ m.end="foul"; m.sp=1; delete m.byFixed; const b=fz?slotOf(XI[1-s],fz[1]):-1; if(b>0&&b!==offK(1-s,m.fq))m.byFixed=b } else if(h.of){ m.end="off"; m.sp=1; delete m.byFixed } else if(h.co){ m.end="corner"; m.sp=1 } }
      flcPre.push(m) });
    const fl=[]; [0,1].forEach(s=>{ const n=N[s?"away":"home"], o=N[s?"home":"away"];
      // engine 42: a set piece ends one of the side's own chains where it can (a chain lost becomes the foul won or the
      // offside, one out the corner), so the stretch keeps the chains' count of moves and the play its pace
      if(SP43)return;   // engine 43: none drawn here
      const take=(end,pref)=>{ if(!CHN)return false; const c=flcPre.find(m=>m.side===s&&!m.sp&&pref.indexOf(m.end)>=0); if(!c)return false; c.end=end; c.sp=1; delete c.byFixed; return true };
      for(let k=anchors.filter(a=>a.end==="card"&&a.side===s).length;k<n.fouled;k++)if(!take("foul",["lost"]))fl.push({side:s,end:"foul"});
      for(let k=0;k<n.corner;k++)if(!take("corner",["out"]))fl.push({side:s,end:"corner"});
      for(let k=0;k<n.off;k++)if(!take("off",["lost"]))fl.push({side:s,end:"off"});
      if(!CHN)for(let k=0;k<o.to;k++)fl.push({side:s,end:"high"});   // they won it high: our move ends in our own third
    });
   // (never the man sent off)
    // engine 43: the chains join the floats before the crosses and long balls are shared (they carry them as before)
    if(CHN)flcPre.forEach(m=>fl.push(m));
    // the crosses and long balls each side plays, one of each at most to a move: a cross on a move that ends in their
    // half (cleared, a corner, out), a long ball on any but one lost in our own third
    [0,1].forEach(s=>{ const n=N[s?"away":"home"]; let c=n.cr, l=n.lb;
      if(!CHN){ fl.filter(m=>m.side===s&&(m.end==="corner"||m.end==="foul")).forEach(m=>{ if(c>0){ m.cr=1; c-- } });
      fl.filter(m=>m.side===s&&m.end!=="high").forEach(m=>{ if(l>0){ m.lb=1; l-- } }) }
      while(!CHN&&(c>0||l>0)){ const m={side:s,end:r()<0.75?"lost":"out"}; if(c>0){ m.cr=1; c-- } if(l>0){ m.lb=1; l-- } fl.push(m) }
      // (engine 43: the chains carry their own crosses and long balls)
      // enough moves to share the ball as the read has it: about seven a side in an even five minutes
      const mine=fl.filter(m=>m.side===s).length+anchors.filter(a=>a.side===s).length, tgt=Math.round((SP2()?11:6)*(s?1-pH:pH));
      if(!CHN)for(let k=mine;k<tgt;k++)fl.push({side:s,end:r()<0.65?"lost":"out"}) });
    for(let i=fl.length-1;i>0;i--){ const j=ri(i+1); [fl[i],fl[j]]=[fl[j],fl[i]] }
    // the floats share out between the anchors by the room each gap has
    const gaps=[]; let f0=0; anchors.forEach(a=>{ gaps.push({f0:f0,f1:a.f,a:a,m:[]}); f0=a.f }); gaps.push({f0:f0,f1:1,a:null,m:[]});
    const room=gaps.map(q=>Math.max(0.0001,q.f1-q.f0)), tot=room.reduce((s,x)=>s+x,0);
    fl.forEach(m=>{ if(m.ch){ let j=gaps.findIndex(q=>m.fq<q.f1); if(j<0)j=gaps.length-1; gaps[j].m.push(m); return }   // engine 43: a chain in its place in the stretch
      let x=r()*tot, j=0; while(j<gaps.length-1&&x>room[j]){ x-=room[j]; j++ } gaps[j].m.push(m) });
    if(CHN)gaps.forEach(q=>q.m.sort((a,b)=>(a.ch?a.fq:2)-(b.ch?b.fq:2)));
    // a gap holds the moves it has room for (about a fortieth of the stretch each); the rest go on to the next with room
    for(let j=0;j<gaps.length;j++){ const q=gaps[j], cap=Math.max(0,Math.floor(room[j]/(SP2()?0.02:0.026))-(q.a?1:0));
      while(q.m.length>cap){ const m=q.m.pop(); let k=-1; for(let z=1;z<gaps.length&&k<0;z++){ for(const jj of [j+z,j-z]){ if(jj>=0&&jj<gaps.length&&gaps[jj].m.length<Math.max(0,Math.floor(room[jj]/(SP2()?0.02:0.026))-(gaps[jj].a?1:0))){ k=jj; break } } } if(k<0){ q.m.push(m); break } gaps[k].m.push(m) } }
    // where the stretch starts: a kick-off to begin each half, else where the stretch before left it
    let ball=d.seg===0?{side:0,kind:"kickoff",x:0.5,y:0.5}:d.seg===9?{side:1,kind:"kickoff",x:0.5,y:0.5}:null;
    if(!ball){ let q=null; try{ q=pv&&pv.seg===d.seg-1?spPlan(L,pv).last:null }catch(e){} ball=q?Object.assign({},q):{side:r()<pH?0:1,kind:"won",x:0.5,y:0.5} }
    // each gap: its moves in order, a ball lost in midfield wherever the next move is the other side's
    const seqs=gaps.map(q=>{ const list=q.m.concat(q.a?[q.a]:[]), seq=[]; return {q,list,seq} });
    let side=ball.side;
    seqs.forEach(G=>{ const pool=G.q.m.slice();   // the side on the ball plays its next move if it has one (fewer balls lost just to hand it over)
      while(pool.length){ let j=pool.findIndex(m=>m.side===side); if(j<0){ j=0; G.seq.push({side:side,end:"lost"}); side=1-side } const m=pool.splice(j,1)[0]; G.seq.push(m); side=spAfter(m).side }
      if(G.q.a){ if(G.q.a.side!==side){ G.seq.push({side:side,end:"lost"}); side=1-side } G.seq.push(G.q.a); side=spAfter(G.q.a).side }
      G.seq.forEach(m=>{ if(m.men&&m.men.length>SP42_MEN)m.men=m.men.slice(-SP42_MEN);   // the chain's last few touches (a long chain at full length outran the men)
        m.nT=m.men?Math.max(2,Math.min(16,m.men.length+1+(m.cr?1:0)+(m.lb?1:0))):m.end==="clip"?2+ri(2):SP2()?Math.min(16,2+Math.floor(-Math.log(1-r()*0.999)*(m.end==="lost"||m.end==="high"?2.3:3.4))+(m.cr?1:0)+(m.lb?1:0)):2+(m.cr?1:0)+(m.lb?1:0)+(r()<0.45?1:0);
        m.wt=SP2()?6+m.nT*2:m.nT }) });
    /* 23 December: with nothing left to play after the stretch's last chance, the ball lay by the corner flag for up to thirteen seconds. The side that has it
       plays on (own length, no dice drawn, so the moves before it stay as they were) */
    { const G=seqs[seqs.length-1]; if(SP34()&&!spDraw.old&&G&&!G.seq.length&&G.q.f1-G.q.f0>0.015){ const n=2+Math.min(4,Math.floor((G.q.f1-G.q.f0)*300/5)); G.seq.push({side:side,end:"lost",nT:n,wt:n}) } }
    const moves=[];
    const push=(m,fA,fB)=>{ const s=m.side, A=x=>s?1-x:x;   // A: our attacking frame <-> the home frame (y too: x and y both flip)
      const st=[A(ball.x),A(ball.y)];
      let sp;
      if(m.end==="clip"){ sp=[A(m.ex),A(m.ey)]; const c=m.c, want=c.numsA?c.numsA[c.rec[0]]:null, j=want!=null?XI[s].nums.indexOf(want):-1; if(j>0)m.slot=j }   // the shot's first man by his shirt (the scorer's move can swap two slots)
      else if(m.end==="high")sp=[0.14+r()*0.16,0.15+r()*0.7];
      else if(m.end==="corner")sp=[0.985,r()<0.5?0.03:0.97];
      else if(m.end==="off")sp=[0.76+r()*0.1,0.3+r()*0.4];
      else if(m.end==="foul"||m.end==="card")sp=m.cr?[0.82+r()*0.06,0.2+r()*0.6]:[0.3+r()*0.45,0.12+r()*0.76];
      else if(m.end==="out")sp=m.cr?[0.995,0.3+r()*0.4]:[0.25+r()*0.55,r()<0.5?0.005:0.995];
      else sp=m.cr?[0.86+r()*0.06,0.32+r()*0.36]:[0.35+r()*0.35,0.2+r()*0.6];
      // the path: a long ball from our half, a cross from wide in their third, passes between
      const pts=[{x:st[0],y:st[1],k:ball.kind==="play"?"pass":ball.kind}], koff=SP2()&&ball.kind==="kickoff"&&m.end!=="clip"; if(koff&&m.nT<3)m.nT=3;   /* a kick-off goes back to a team-mate first (a move soon lost went straight to the other side) */
      const mid=m.nT-1-(m.cr?2:0); let cur=st; if(koff){ cur=[0.37,(strHash("ko|"+d.seg+"|"+Math.round(fA*1e4))>>>0)%2?0.39:0.61]; pts.push({x:cur[0],y:cur[1],k:"pass"}) }
      if(m.lb){ const lx=Math.min(cur[0],0.45), ly=0.2+r()*0.6; if(cur[0]>0.45||Math.hypot(lx-cur[0],ly-cur[1])>0.05)pts.push({x:lx,y:ly,k:"long"}); else pts[0].lk=1; cur=[Math.min(0.85,lx+0.3+r()*0.15),0.15+r()*0.7]; pts.push({x:cur[0],y:cur[1],k:"pass"}) }
      const tgt=m.cr?[0.74+r()*0.08,r()<0.5?0.07+r()*0.06:0.87+r()*0.06]:sp;
      /* one corner in six is played short, to a man who has come towards the flag, and crossed from there */
      if(SP34()&&!spDraw.old&&ball.kind==="corner"&&m.end!=="clip"&&pts.length===1&&(strHash("shc|"+d.seg+"|"+Math.round(fA*1e4))>>>0)%100<SP_SHC){ const y9=cur[1]<0.5?0.12:0.88; pts[0].shc=1; if(m.nT<4)m.nT=4; cur=[0.925,y9]; pts.push({x:cur[0],y:cur[1],k:"cross"}) }
      if(SP2()){ // round 108: each pass to a team-mate where the shape has him (in our attacking frame), mostly 8-25 m, drifting on toward the move's end
        let c0=cur.slice(), prev=-1; const n0=pts.length;
        for(let k=n0;k<mid;k++){ const t=(k-n0+1)/(mid-n0+1), H=s?[1-c0[0],1-c0[1]]:c0, Sh=spShape(H[0],H[1],s===0)[s].map(q=>s?[1-q[0],1-q[1]]:q);
          let best=null, bs=-1e9; const wj=m.men?slotOf(XI[s],m.men[Math.min(m.men.length-1,k)]):-1;
          if(wj>0&&wj!==prev&&wj!==offK(s,hlLerp(fA,fB,(k+1)/(m.nT+1)))){ const q=Sh[wj], dm=Math.hypot((q[0]-c0[0])*105,(q[1]-c0[1])*68); if(dm>=5&&dm<=SP42_MAXP){ best=[q[0],q[1],wj]; bs=1e9 } }   // engine 42: the man the chain passes to, where he stands (within a pass's reach; else the nearest as before)
          if(bs<1e9)for(let j=1;j<11;j++){ if(j===prev)continue; const q=Sh[j], dm=Math.hypot((q[0]-c0[0])*105,(q[1]-c0[1])*68); if(dm<5||dm>40)continue;
            const rec=((k*31+j*7+n0*13)%100)<34, want=rec?[c0[0]-0.06,c0[1]+(c0[1]<0.5?0.18:-0.18)]:[hlLerp(c0[0],tgt[0],1/Math.max(1,mid-k)),hlLerp(c0[1],tgt[1],1/Math.max(1,mid-k))], dw=Math.hypot((q[0]-want[0])*105,(q[1]-want[1])*68);
            const sc=-Math.abs(dm-15)*0.12-dw*0.06+(r()-0.5)*2.2; if(sc>bs){ bs=sc; best=[q[0],q[1],j] } }
          if(!best)best=[cl(hlLerp(c0[0],tgt[0],t)+(r()-0.5)*0.05),cl(hlLerp(c0[1],tgt[1],t)+(r()-0.5)*0.2),-1];
          const nx=[cl(best[0]+(r()-0.5)*0.03),cl(best[1]+(r()-0.5)*0.04)]; pts.push({x:nx[0],y:nx[1],k:"pass",s:bs>=1e9?best[2]:undefined}); prev=best[2]; c0=nx;
          // round 121 (Ian: dribbles): now and then the man it reaches takes his man on, running at him with it 10-18 m
          // toward the move's end before he passes (own dice, so the counted touches don't move; about 9 a side a match, near the Premier League's completed take-ons)
          if(SP34()&&k<mid-1&&c0[0]>0.3&&c0[0]<0.8){ const rd=mulberry32(strHash("drib|"+s+"|"+fA+"|"+k)>>>0); if(rd()<0.085){ const dm=(10+rd()*8)/105, ang=Math.atan2((tgt[1]-c0[1])*68,(tgt[0]-c0[0])*105)*0.5;
            const q=[cl(c0[0]+Math.cos(ang)*dm),cl(c0[1]+Math.sin(ang)*dm*105/68)]; pts[pts.length-1].k="drib"; pts.push({x:q[0],y:q[1],k:"pass",same:1}); c0=q } } }
        cur=c0 }
      else for(let k=pts.length;k<mid;k++){ const t=(k-pts.length+1)/(mid-pts.length+1); pts.push({x:cl(hlLerp(cur[0],tgt[0],t)+(r()-0.5)*0.06),y:cl(hlLerp(cur[1],tgt[1],t)+(r()-0.5)*0.24),k:"pass"}) }
      if(m.cr){ pts.push({x:tgt[0],y:tgt[1],k:"cross"}) }
      if(SP2()&&(m.end==="lost"||m.end==="out")&&!m.cr){ const c1=pts[pts.length-1]; sp=m.end==="out"?[cl(c1.x+0.03+r()*0.08),c1.y<0.5?0.005:0.995]:[cl(c1.x+0.02+r()*0.1),cl(c1.y+(r()-0.5)*0.25)] }
      if(SP34()&&!spDraw.old&&(m.end==="lost"||m.end==="high"))sp[0]=Math.max(sp[0],(spDraw.oldGl||Math.abs(sp[1]-0.5)>0.3?0.215:0.315)+((m.nT*7)%5)*0.012);   /* a ball lost in front of his own goal is a shot for the other side, not a pass back up the pitch */
      pts.push({x:sp[0],y:sp[1],k:"end"});
      // timing by touch; who: the man nearest each spot in the shape we hold there (the clip's own first receiver at its end)
      let fr=pts.map((p,k)=>k/(pts.length-1));
      if(SP2()&&pts.length>1){ const DEAD={throw:6,gk:9,free:12,corner:cutB()?24:15,kickoff:20}, dt=[DEAD[pts[0].k]||0.5]; for(let k=1;k<pts.length;k++){ const a=pts[k-1], b=pts[k], dm=Math.hypot((b.x-a.x)*105,(b.y-a.y)*68); dt.push(dm/15+0.9+((k*7+pts.length*13)%10)/10*1.2+(a.k==="long"||a.k==="cross"?0.8:0)) }
        const tot=dt.reduce((x,y)=>x+y,0); let acc=0; fr=dt.map((v,k)=>{ acc+=v; return k===0?(dt[0]/tot):acc/tot }); fr[pts.length-1]=1 }
      const T=pts.map((p,k)=>({x:A(p.x),y:A(p.y),f:hlLerp(fA,fB,fr[k]),k:p.lk&&(p.k==="pass"||p.k==="won")?"long":p.k,lk:p.lk?1:0})); if(pts[0].shc)T[0].shc=1;
      T.forEach((t,k)=>{ if(k===0&&t.k==="gk"){ t.s=0; return } if(k>0&&pts[k].same&&T[k-1].s!=null){ t.s=T[k-1].s; return } if(k===0&&ball.by!=null){ t.s=ball.by; return } if(pts[k].s!=null&&pts[k].s!==(k>0?T[k-1].s:-1)){ t.s=pts[k].s; return } const S=spShape(t.x,t.y,s===0)[s]; t.s=k===T.length-1&&m.slot!=null?m.slot:spNear(S,t.x,t.y,k>0?T[k-1].s:-1,offK(s,t.f)) });
      /* a shot from a corner: the ball was passed forty metres into the corner, to a man who could not be there, and lay alone till it was kicked. Now the
         cross that wins it goes behind, and the man who takes it walks over, puts it down and takes it */
      if(SP34()&&!spDraw.old&&m.end==="clip"&&m.c.plan==="corner"&&T.length>1&&(fB-fA)*300>=10){ const E=T[T.length-1], av=(fB-fA)*300, hi=E.y<0.5, wx=A(0.92), wy=hi?0.13:0.87, pv=T[T.length-2], far=spDist(pv,{x:wx,y:wy}), dead=Math.max(4.5,Math.min(cutB()?12:8,Math.max(6,av*0.5),av-2.4-far/7.5)), /* a break the length of the pitch needs its time: the wait at the flag gives it up */ wf=fB-(dead+2.4)/300, k0=(wf-fA)/(fB-fA);
        T.forEach((t,k)=>{ if(k<T.length-1)t.f=fA+(t.f-fA)*k0 }); const ws=spNear(spShape(wx,wy,s===0)[s],wx,wy,pv.s,E.s); T.splice(T.length-1,0,{x:wx,y:wy,s:ws===E.s?pv.s:ws,k:"cross",nc:1,lk:0,f:wf}   /* nc: turned behind for the corner, so the engine counts no cross */,{x:A(0.985),y:hi?0.07:0.93,s:E.s,k:"cdead",lk:0,f:fB-dead/300}); if(far>32){ /* and it goes there by way of somebody: it was one kick of eighty metres */ const mx=hlLerp(pv.x,wx,0.5), my=hlLerp(pv.y,wy,0.55), ms=spNear(spShape(mx,my,s===0)[s],mx,my,pv.s,ws); T.splice(T.length-3,0,{x:mx,y:my,s:ms,k:"pass",lk:0,f:hlLerp(pv.f,wf,0.5)}) } }
      const tw=T.length>1&&/^(throw|gk|free|corner)$/.test(T[0].k)?twAt(s,fA):0;
      if(tw>0&&(fB-fA)*300>9){ /* he is in no hurry: the wait is as long as the referee will have it, and the play after it gives up the time */ const w=Math.max(T[0].f,fA+Math.min({throw:9,gk:14,free:12,corner:15}[T[0].k]/300,(fB-fA)*0.5)), o=T[0].f, k=(fB-w)/Math.max(1e-9,fB-o); if(w>o)T.forEach(t=>{ t.f=w+(t.f-o)*k }) }
      if(tw)Object.defineProperty(T,"_tw",{value:tw,writable:true,configurable:true,enumerable:false});
      if(SP34()&&!spDraw.old){ const fl=()=>spFill(T,s,fA,fB,cl,k=>offK(s,k),d.seg,tw); spGoal(T,s); fl(); spGoal(T,s); fl(); spGoal(T,s,1) }
      /* a touch moved in time, or given to the nearest man, can fall to one who has been sent off: the next nearest has it (the man who starts a shot is the shot's own) */
      T.forEach((t,k)=>{ const x=offK(s,t.f); if(x>0&&t.s===x&&!(k===T.length-1&&m.end==="clip"))t.s=spNear(spShape(t.x,t.y,s===0)[s],t.x,t.y,x,k?T[k-1].s:-1) });
      /* a ball that is to be headed on is gone the moment it reaches him: he has no time on it (its own dice, and only the time of the touch moves) */
      /* a pass waits for the man who is running on to it: it was struck at once and lay there four seconds with nobody by it (23 December). Only as long as he would have stood on it */
      if(SP34()&&!spDraw.old)for(let k=1;k<T.length;k++){ const a=T[k-1], t=T[k], f0=k>1?T[k-2].f:fA; if(t.k==="cdead"||a.k==="cdead"||t.nc||a.nc||t.s==null||a.s===t.s)continue; const leg=spDist(a,t)/16+0.2, q=spShape(a.x,a.y,s===0)[s][t.s], need=spDist({x:q[0],y:q[1]},t)/6.5-leg-(a.f-f0)*300, room=(t.f-a.f)*300-leg-0.6; if(need>0&&room>0)a.f+=Math.min(need,room)/300 }
      if(SP34()&&!spDraw.old)for(let k=0;k<T.length-2;k++){ const a=T[k], b=T[k+1], n=T[k+2], dm=spDist(a,b); if(b.k!=="pass"||b.lk||a.k==="gk"&&dm<24||!(a.k==="cross"||a.k==="corner"||a.k==="long"||a.lk||a.k==="gk"||dm>27)||dm<13||spDist(b,n)>22||b.s===n.s)continue; if((strHash("shd|"+Math.round(a.x*1e4)+"|"+Math.round(b.y*1e4))>>>0)%100<48){ b.f=Math.min(b.f,a.f+(spFly(dm)+0.12)/300); k++ } }
      /* nobody plays a restart or a pass to himself */
      if(SP34()&&!spDraw.old)for(let k=1;k<T.length;k++){ const a=T[k-1], t=T[k]; if(a.s==null||a.s!==t.s||a.nc||t.nc||!/^(corner|throw|free|gk|kickoff|pass|won)$/.test(a.k)||a.k==="gk")continue; if(k===T.length-1&&m.end!=="clip"&&!/^(corner|throw|free|kickoff)$/.test(a.k))continue;
        const q=k===T.length-1&&m.end==="clip"?a:t, nb=q===a&&k>1?T[k-2].s:-1; let S1=spShape(q.x,q.y,s===0)[s].map((z,i)=>i===nb||i===a.s||i===0?[9,9]:z); q.s=spNear(S1,q.x,q.y,a.s,offK(s,q.f)) }
      // the man who won it or fouled
      const e=T[T.length-1], o=1-s; if(m.end!=="clip"&&m.end!=="out"&&m.end!=="off"){ const S=spShape(e.x,e.y,s===0)[o]; let bf=m.byFixed;
        // engine 43: the man the chain has fouling, when he's near enough to have made it (22 m, as a pass's man), else the nearest
        if(bf!=null&&(m.end==="foul"||(m.end==="lost"||m.end==="high")&&SP34()&&!spDraw.old)&&S[bf]&&Math.hypot((S[bf][0]-e.x)*105,(S[bf][1]-cl(e.y))*68)>(m.end==="foul"?22:26))bf=null;
        /* deep in his own end the ball is won by a man who is there. One in six clearances from under the bar was a striker's, and the picture took the ball to him where he stood: a cross into the box flew back to the centre circle (30 December 2026) */
        if(SP34()&&!spDraw.old&&bf==null){ const xo=o===0?e.x:1-e.x; if(xo<0.3)S[9]=S[10]=[9,9] }
        m.by=bf!=null?bf:spNear(S,e.x,cl(e.y),-1,offK(o,e.f)) }
      /* 24 December 2026 (Ian's notes, tools/measure/sc-notes.js): a ball that goes out goes out (68 of 68 stopped short of the line); a foul is a free kick only outside the box
         (5 of 21 were given in it), and one in front of goal within range is a shot, which is the engine's to give, so it is made wider or further out */
      if(SP34()&&!spDraw.old&&T.length>1){ const hq=((strHash("spe|"+Math.round(fA*1e5)+"|"+d.seg)>>>0)%100)/100, X=s?1-e.x:e.x, D=Math.hypot((1-X)*105,(e.y-0.5)*68);
        if(m.end==="out"){ if(m.cr)e.x=A(1.014); else e.y=e.y<0.5?-0.016:1.016 } else if(m.end==="corner"){ e.x=A(1.014); if(Math.abs(e.y-0.5)>0.4)e.y=e.y<0.5?0.1+hq*0.12:0.9-hq*0.12 }
        else if((m.end==="foul"||m.end==="card")&&X>0.7&&(X>0.835&&Math.abs(e.y-0.5)*68<21||D<30)){ if(m.cr||hq<0.4){ e.y=e.y<0.5?0.07+hq*0.1:0.93-hq*0.1; e.x=A(Math.min(0.93,X)) } else e.x=A(0.695+hq*0.02) } }
      if(SP34()&&!spDraw.old)T.forEach((t,k)=>{ if(t.k==="cdead"){ t.x=t.x<0.5?0.005:0.995; t.y=t.y<0.5?0.005:0.995; const n=T[k+1]; t.f=Math.min(t.f+0.6/300,(t.f+(n?n.f:fB))/2) /* and the time to walk the two metres more */ } });   /* in the arc, where the kick is taken from: it lay two metres in and rolled there by itself */
      if(SP34()&&(m.end==="out"||m.end==="corner"))Object.defineProperty(T,"_out",{value:1,writable:true,configurable:true,enumerable:false}); moves.push({side:s,end:m.end,m:m,T:T,f0:fA,f1:fB}); if(SP34()&&!spDraw.old&&T.length>1){ const L0=moves[moves.length-2], q=L0&&L0.T, z=q&&q[q.length-2], w=q&&q[q.length-1]; if(z&&T[0].k==="won"&&(L0.end==="lost"||L0.end==="high")&&(z.k==="cross"||z.k==="corner"||z.k==="long"||z.lk||z.k==="gk"||spDist(z,w)>27)&&spDist(z,w)>14){ [[q,"_duel",1],[T,"_hz",fA]].forEach(([o,n,v])=>Object.defineProperty(o,n,{value:v,writable:true,configurable:true,enumerable:false})) } }
      const nx=spAfter(m); ball={side:nx.side,kind:nx.kind,x:e.x,y:e.y,by:nx.kind==="won"?m.by:null};
      if(SP34()&&!spDraw.old){ if(nx.kind==="throw"){ ball.y=e.y<0.5?0.001:0.999; ball.x=cl(e.x) } else if(nx.kind==="corner"){ ball.x=s?0.004:0.996; ball.y=e.y<0.5?0.006:0.994 } }
      if(nx.kind==="kickoff"){ ball.x=0.5; ball.y=0.5 } else if(nx.kind==="gk"){ /* on the edge of the goal area, on the side it went out: it lay in front of the middle of the goal, most of a metre too far out (31 December 2026) */ const old=!SP34()||spDraw.oldGk, x=old?0.06:0.0495; ball.x=nx.side?1-x:x; ball.y=old?0.5:0.5+(e.y<0.5?-1:1)*0.068 } else if(nx.kind==="corner"&&m.end==="clip"){ ball.x=s?0.015:0.985; ball.y=((m.c.e.u||0)%2)?0.03:0.97 } };
    seqs.forEach(G=>{ const q=G.q, n=G.seq.length; if(!n)return; const W2=G.seq.reduce((t,m)=>t+(m.wt||m.nT),0); let at=q.f0;
      G.seq.forEach((m,k)=>{ const fB=k===n-1?q.f1:at+(q.f1-q.f0)*(m.wt||m.nT)/W2; push(m,at,fB); at=fB }) });
    const out={L:L,seg:d.seg,n:nD,moves,N,pH,XI,ctx,last:Object.assign({},ball),offAt,offSlot}; spCtx=ctx0;
    Object.defineProperty(d,"_sp",{value:out,writable:true,configurable:true,enumerable:false});   // never saved with the game (it holds the live game)
    return out }
  /* 22 December 2026: a stretch with few moves in it left each touch to fill what time there was, and a man stood on the ball for twelve seconds. A dead ball takes
     half its real time and no more (television covers the wait with replays; a whole game had fifty waits of three seconds or longer); the rest of a long wait is what teams do with it: passes, back and across and on, to the men who are there, one every three seconds or so.
     Its own dice, and no counted event moves */
  /* 23 December 2026 (Ian: "a player with a 1 on 1 in the opponents box pass the ball backwards down the field. That should never happen", "players sometimes dawdle without urgency ...
     when they are close to opponents goal"): six in ten touches in the box went backwards, four in ten by over twelve metres (tools/measure/sc-box.js). Nobody is given it in the box, or
     near it, unless it goes on from there: a move that is to come back out comes back from in front of the box. And in the last quarter it is moved on at once; the time is spent further back */
  function spGoal(T,s,last){ const S=300, A1=x=>s?1-x:x, set=/^(throw|gk|free|corner|kickoff|cross|cdead|long|drib)$/;
    /* 31 December 2026 (Ian: "my striker basically has no one to beat and a clean shot on goal but just passes backward", "teams will pass back into their own box in dangerous situations"): and in the middle of the pitch nobody is given it within thirty-odd metres unless it goes on from there; nor is it played back into a side's own box, but to the goalkeeper */
    const old9=!!spDraw.oldGl; if(!old9)for(let k=1;k<T.length;k++){ const a=T[k-1], t=T[k], x=A1(t.x); if(t.s===0||x>=0.19||A1(a.x)<0.13||Math.abs(t.y-0.5)>0.33||/^(cross|corner|gk|cdead)$/.test(t.k)||k===T.length-1&&t.k==="end"&&x>0.17)continue; t.x=A1(0.2+((k*5)%3)*0.012); if(Math.abs(t.y-0.5)<0.16)t.y=t.y<0.5?0.3:0.7 }
    for(let k=T.length-2;k>0;k--){ const t=T[k], n=T[k+1], x=A1(t.x), top=Math.max(old9||Math.abs(t.y-0.5)>0.3?0.72:0.675,A1(n.x)+(old9?0.03:0.01)); if(x<=top||t.k==="cross"||t.k==="cdead"||t.k==="corner"||t.lk&&t.k!=="pass"||t.nc)continue; t.x=A1(top-0.012*((k*7)%3)); if(Math.abs(t.y-0.5)>0.42)t.y=t.y<0.5?0.1:0.9 }
    for(let k=T.length-2;k>0;k--){ const a=T[k-1], t=T[k], n=T[k+1]; if(t.k!=="pass"||t.lk||a.k==="drib"||a.k==="cross"||a.k==="cdead"||a.k==="corner"||a.s===n.s||A1(t.x)<0.7||T.length<4)continue; if(Math.hypot((t.x-a.x)*105,(t.y-a.y)*68)<6)T.splice(k,1) }
    if(last)return; for(let k=T.length-2;k>0;k--){ const t=T[k], n=T[k+1]; if(A1(t.x)<0.71||set.test(t.k))continue; const box=A1(t.x)>0.84, cap=(Math.hypot((n.x-t.x)*105,(n.y-t.y)*68)/15+(box?0.75:1.15)+((k*5)%4)*0.12)/S; if(n.f-t.f>cap)t.f=n.f-cap } }
  function spFill(T,s,fA,fB,cl,off,seg,tw){ const S=300, D=tw>0?{throw:9,gk:14,free:12,corner:15,kickoff:6}:tw<0?{throw:2.4,gk:3.6,free:3.6,corner:cutB()?12:8 /* no quicker: the big men have the length of the pitch to come */,kickoff:4}:{throw:4,gk:cutB()?7:5.5,free:6,corner:cutB()?12:8,kickoff:6} /* 26 December 2026: twelve seconds for a corner, or the big men have fifty metres to sprint */, r=mulberry32(strHash("spf|"+seg+"|"+s+"|"+Math.round(fA*1e5))>>>0), A1=x=>s?1-x:x; if(D[T[0].k]&&(T[0].f-fA)*S>D[T[0].k])T[0].f=fA+D[T[0].k]/S;
    /* and the other way about (23 December 2026): a short stretch with too many touches in it had the ball at 35 to 50 metres a second, with nobody near it. Touches go
       until what is left can be played at a pass's pace, and a dead ball gives up its wait first */
    { const leg=(a,b)=>Math.hypot((b.x-a.x)*105,(b.y-a.y)*68)/15+(a.k==="cdead"?5.5:a.k==="drib"?1.4:0.7), need=U=>U.reduce((t,q,k)=>k?t+leg(U[k-1],q):t,0), av=(fB-fA)*S, nt=[], fix=q=>q===0||q>=T.length-1||/^(cross|corner|drib|long|cdead)$/.test(T[q].k)||T[q].lk||T[q-1].k==="drib"; let cut=0;
      while(T.length>2&&need(T)>av-Math.min(1.5,av*0.2)){ let bi=-1, bv=0.05; const n0=need(T); for(let k=1;k<T.length-1;k++){ if(fix(k)||T[k-1].s===T[k+1].s)continue; const v=n0-need(T.slice(0,k).concat(T.slice(k+1))); if(v>bv){ bv=v; bi=k } } if(bi<0)break; T.splice(bi,1); cut++ }
      const n1=need(T); if(cut||n1>(fB-T[0].f)*S+0.01){ const d0=Math.max(Math.min(T[0].f-fA,Math.max(0,av-n1)/S),Math.min(T[0].f-fA,0.12*(fB-fA))), g=fB-fA-d0; let at=fA+d0; const L=T.map((q,k)=>k?leg(T[k-1],q):0); T.forEach((q,k)=>{ at+=n1>0?L[k]/n1*g:0; q.f=k===T.length-1?fB:at }) } }
    /* a cross, a corner and a run are over when they are over (23 December: each lasted until the next touch, up to thirty seconds, with the ball lying where it came
       down). The next man has it as it lands, or, where that is the end of the move, it goes over later; the passes below take up the rest */
    if(T.length===2&&/^(corner|throw|free|gk|kickoff)$/.test(T[0].k)&&(T[1].f-T[0].f)*S>7){ const a=T[0], b=T[1], x=a.k==="corner"?A1(0.88):cl(hlLerp(a.x,b.x,0.5)), y=a.k==="corner"?0.5:cl(hlLerp(a.y,b.y,0.5)); T.splice(1,0,{x,y,s:spNear(spShape(x,y,s===0)[s],x,y,a.s,b.s),k:"pass",lk:0,f:a.f+3/S}) }
    for(let k=0;k<T.length-1;k++){ const a=T[k], b=T[k+1]; if(!/^(cross|corner|drib|long)$/.test(a.k))continue; const dm=Math.hypot((b.x-a.x)*105,(b.y-a.y)*68), w=(a.k==="drib"?dm/5.5+0.8:dm/17+1.3)/S; if(b.f-a.f<=w)continue;
      if(k+1<T.length-1&&b.k!=="cdead")b.f=a.f+w; else if(k>0&&a.k!=="corner")a.f=b.f-w }
    for(let k=T.length-2;k>=0;k--){ const a=T[k], b=T[k+1]; if(a.k==="cross"||a.k==="corner"||a.k==="cdead"||a.k==="drib"||a.lk&&k>0)continue; const dm=Math.hypot((b.x-a.x)*105,(b.y-a.y)*68), Ls=(b.f-a.f)*S-dm/15*0.5; let n=Math.min(9,Math.floor((Ls-1.2)/3.1)); if(n<1)continue;
      let c=[a.x,a.y], prv=a.s; const add=[], long=a.k==="gk"&&(r()<0.35||!!a.lk); for(let j=1;j<=n;j++){ const t=j/(n+1), sh=spShape(c[0],c[1],s===0)[s], of=off(hlLerp(a.f,b.f,t)), lead=(1-t)*0.05, wx=hlLerp(a.x,b.x,t)-(s?-lead:lead), wy=hlLerp(a.y,b.y,t)+(r()-0.5)*0.45; let bi=-1, bs=-1e9;
          for(let i=j===1&&a.k!=="gk"&&A1(c[0])<0.45?0:1;i<11;i++){ if(i===prv||i===of||j===n&&i===b.s||of&&of.has&&of.has(i))continue; const q=sh[i], m=Math.hypot((q[0]-c[0])*105,(q[1]-c[1])*68), h=j===1&&long?48:24; if(m<5||m>h+8)continue; const sc=-Math.hypot((q[0]-wx)*105,(q[1]-wy)*68)*0.07-Math.abs(m-(j===1&&long?42:14))*0.1-(i?0:2.5)+(r()-0.5)*2.6; if(sc>bs){ bs=sc; bi=i } }
          if(bi<0)break; const q=sh[bi], x=cl(q[0]+(r()-0.5)*0.03), y=cl(q[1]+(r()-0.5)*0.04); add.push({x,y,s:bi,k:"pass",lk:0}); c=[x,y]; prv=bi }
      if(!add.length)continue; if(prv===b.s&&add.length>1)add.pop();
      /* and one of them takes his man on in place of a pass (24 December 2026, Ian: skill moves; two a side a match took anybody on, where a real side tries it nine or ten times). Its own dice */
      if(add.length>1&&!spDraw.old){ const r2=mulberry32(strHash("tko|"+seg+"|"+s+"|"+Math.round(a.f*1e5))>>>0), dst=(p,q)=>Math.hypot((p.x-q.x)*105,(p.y-q.y)*68); for(let j=0;j<add.length-1;j++){ const q=add[j], z=add[j+2]||b, X=A1(q.x); if(r2()>0.3||!q.s||X<0.33||X>0.8||z.s===q.s)continue; const dm=9+r2()*5, an=Math.atan2((0.5-q.y)*68*0.5,(0.97-X)*105)+(r2()-0.5)*0.7, e={x:cl(A1(X+Math.cos(an)*dm/105)),y:cl(q.y+Math.sin(an)*dm/68),s:q.s,k:"pass",lk:0}; if(dst(e,z)>30||dst(e,z)<5)continue; q.k="drib"; add[j+1]=e; j+=2 } }
      const P=[a].concat(add,[b]), w=[]; for(let i=1;i<P.length;i++)w.push(P[i-1].k==="drib"?Math.hypot((P[i].x-P[i-1].x)*105,(P[i].y-P[i-1].y)*68)/5.5+0.8:Math.hypot((P[i].x-P[i-1].x)*105,(P[i].y-P[i-1].y)*68)/15+1+r()*1.7); const tot=w.reduce((x,y)=>x+y,0); let at=0; add.forEach((q,i)=>{ at+=w[i]; q.f=a.f+(b.f-a.f)*at/tot }); T.splice(k+1,0,...add) } }
  // the counts the screen shows for the stretch (test/sc-pb.js checks them against the engine's)
  function spCounts(L,d){ const P=spPlan(L,d), o=[{cr:0,lb:0,to:0,foul:0,corner:0,off:0,card:0},{cr:0,lb:0,to:0,foul:0,corner:0,off:0,card:0}];
    P.moves.forEach(m=>{ m.T.forEach((t,i)=>{ if(t.k==="cross"&&!t.nc&&!(m.T[0].shc&&m.T[i-1]&&m.T[i-1].shc) /* from a corner played short: the engine has a corner there, not a cross */)o[m.side].cr++; if(t.k==="long"||t.lk)o[m.side].lb++ });
      if(m.end==="high")o[1-m.side].to++; if(m.end==="foul"||m.end==="card"||m.end==="clip"&&m.m.c.kind==="red")o[1-m.side].foul++; if(m.end==="card")o[1-m.side].card++; if(m.end==="corner"||m.end==="clip"&&spAfter(m.m).kind==="corner")o[m.side].corner++; if(m.end==="off")o[m.side].off++ });
    return o }
  // round 103: the match's numbers so far, as the screen has shown them: every stretch before this one whole, this one up
  // to the clock (possession from the engine's lean, the read's own figure)
  function spTally(L,upto,d,f){ if(!(upto>=0))upto=(L.drives||[]).length;   /* round 107: a stretch still being played (a partial, not yet among the drives) counts every stretch before it: it read 0-0 for that stretch (measured, 37 times in two soccer matches) */
    const o=[{sh:0,sot:0,corner:0,foul:0,off:0},{sh:0,sot:0,corner:0,foul:0,off:0}], D=(L.drives||[]).filter(x=>x&&typeof x.seg==="number"&&!x.ot&&!x.so);
    let last=null; const shown=[]; D.forEach((x,k)=>{ const di=L.drives.indexOf(x); if(di>=upto)return; last=x; shown.push(x); let c=null; try{ c=spCounts(L,x) }catch(e){} if(c)[0,1].forEach(s=>{ o[s].corner+=c[s].corner; o[s].foul+=c[s].foul; o[s].off+=c[s].off }) });
    if(last&&last.st)[["home",0],["away",1]].forEach(([sd,s])=>{ o[s].sh=last.st[sd][0]; o[s].sot=last.st[sd][1] });
    // engine 44: extra time played keeps its shots on its stretch (d.st), so the strip counts them as the box does
    if(typeof scV44==="function"&&scV44()){ const E=(L.drives||[]).find((x,di)=>x&&x.ot&&x.st&&di<upto); if(E)[["home",0],["away",1]].forEach(([sd,s])=>{ o[s].sh=E.st[sd][0]; o[s].sot=E.st[sd][1] }) }
    if(d&&f!=null){ let P=null; try{ P=spPlan(L,d) }catch(e){}
      if(P){ P.moves.forEach(m=>{ const z=m.T[m.T.length-1]; if(z.f>f)return; const s=m.side;
          if(m.end==="corner"||m.end==="clip"&&spAfter(m.m).kind==="corner"&&(!d._ev||d._ev.clips.indexOf(m.m.c)<0||m.m.c.f<f))o[s].corner++; if(m.end==="off")o[s].off++; if(m.end==="foul"||m.end==="card"||m.end==="clip"&&m.m.c.kind==="red")o[1-s].foul++;
          if(m.end==="clip"&&m.m.c.kind!=="red"){ /* the shot itself: counted once its clip has played */ } }) }
      const EP=d._ev; if(EP)EP.clips.forEach(c=>{ if(c.kind==="red"||c.f>=f)return; const s=c.home?0:1; o[s].sh++; if(c.kind==="goal"||c.kind==="save")o[s].sot++ }) }
    const ta=last&&last.TA, pH=ta&&ta.home&&ta.away?(50+ta.home.pos/Math.max(1,ta.home.n))/((50+ta.home.pos/Math.max(1,ta.home.n))+(50+ta.away.pos/Math.max(1,ta.away.n))):null;
    /* round 137 (Ian: "Football Manager's, which rises and falls through the match"): the share over the last three
       stretches as well as the match's. TA is cumulative (50_game tellAll), so a window is the difference between
       this stretch's figures and those three back, which is fifteen minutes of play. The same shape as pH above, so
       the two numbers are comparable; null until there are three stretches to look back over. */
    const prev=shown.length>3?shown[shown.length-4]:null, tb=prev&&prev.TA;
    const win=(a,b)=>{ if(!a||!a.home||!a.away)return null; const f=sd=>{ const n=a[sd].n-(b?b[sd].n:0); return n>0?50+(a[sd].pos-(b?b[sd].pos:0))/n:null };
      const H=f("home"), A=f("away"); return H!=null&&A!=null&&H+A>0?H/(H+A):null };
    const pW=tb?win(ta,tb):null;
    let kits=null; try{ kits=hlKits(L.g.home,L.g.away).map(k=>k.fill) }catch(e){}
    return {o,pH,pW,kits} }
  function spTallyHTML(T){ const o=T.o, row=(l,a,b)=>`<span class="sct"><b>${a}</b><i>${l}</i><b>${b}</b></span>`;
    /* round 114 (Ian: a possession bar): the share drawn as a bar in the two clubs' colours, home on the left */
    const ph=T.pH!=null?Math.round(T.pH*100):null, K=T.kits||["var(--bone)","var(--muted)"];
    // round 137: and the last fifteen minutes under it, which is what makes the bar move through a match
    const pw=T.pW!=null?Math.round(T.pW*100):null;
    const wbar=pw!=null?`<span class="posbar win"><span style="width:${pw}%;background:${K[0]}"></span><span style="width:${100-pw}%;background:${K[1]}"></span></span><span class="poswin">Last 15' ${pw}&ndash;${100-pw}</span>`:"";
    const pbar=ph!=null?`<span class="sct sctpos"><b>${ph}%</b><i>Possession<span class="posbar"><span style="width:${ph}%;background:${K[0]}"></span><span style="width:${100-ph}%;background:${K[1]}"></span></span>${wbar}</i><b>${100-ph}%</b></span>`:"";
    /* round 151 (Ian, 13 Dec: "it's better to have them below than above for soccer stats. They should only be
       shown once"). The possession bar stays here, where he asked for it in round 114. Shots, On target, Corners,
       Fouls and Offsides move down to the team stats panel, which showed Saves alone until now. Shown ONCE, as he
       has now said twice, so they are removed here rather than repeated. */
    return pbar }
  /* 30 December 2026: does the man who goes in for it go to ground (the picture's own number), and what is the foul */
  const spSl=(P,mv)=>(strHash("stk2|"+P.seg+"|"+Math.round(mv.f0*1e5))>>>0)%100<(mv.end==="foul"||mv.end==="card"?72:34), spKy=(P,mv)=>P.seg+"|"+Math.round(mv.f0*1e5)+"|"+mv.side;
  /* the penalty appeal (30 December 2026): won cleanly inside the area by a man who went to ground, and he goes over it with his arms out. Nothing is given, and play goes on: what the engine had is a ball won */
  const spApp=(P,mv)=>{ if(mv._ap!=null)return mv._ap; const T=mv.T, w=T[T.length-1], x=mv.side?1-w.x:w.x; const ok=mv.end==="lost"&&!T._duel&&T.length>1&&w.s>0&&mv.m.by>0&&spSl(P,mv), bx9=x>0.865&&x<0.985&&Math.abs(w.y-0.5)<0.27;
    /* 31 December 2026 (Ian: "Players should appeal for fouls if they think they've been fouled even if the whistle wasn't blown"): it was only for a penalty, and so about once in two matches. One in three of the men who are tackled to the ground anywhere on the pitch, and over half of them in the box */
    return mv._ap=!ok?0:SCU("app",spKy(P,mv))<(spDraw.oldAp?(bx9?0.45:0):bx9?0.6:0.34)?1:0 };
  const spFoul=(P,mv)=>mv._fo||(mv._fo=scFoulOf(spSl(P,mv),spKy(P,mv),mv.end==="foul"));
  const spOwX=(P,mv)=>mv.side?1-mv.T[mv.T.length-1].x:mv.T[mv.T.length-1].x;
  function spEndSay(P,mv,a,by){ const T=mv.T, n=T.length, z=T[n-2], w=T[n-1], u=SCU("e",spKy(P,mv)), m={a:a===by?"his man":a,o:by}, say=(A,c)=>sayAs(scSay(scOf(A,u),m),c);
    if(mv.end==="card"){ const f=spFoul(P,mv), t=mv.m.text||`Booked: ${by}`; return sayAs(t.replace(/ \(centre-back\)$/,"")+" "+(SCU("cx",spKy(P,mv))<0.72?SC_CARDW[f[0]]||SC_CARDX[0]:SCU("cy",spKy(P,mv))<0.42?scOf(SC_CARDY,u):scOf(SC_CARDX,u)),t) }
    if(mv.end==="foul"){ const f=spFoul(P,mv); return sayAs(scSay(f[1],m)+". Free kick",`Foul by ${by} on ${a}. Free kick`) }
    if(mv.end==="corner")return say(SC_CORNW,`${a} forces a corner off ${by}`); if(mv.end==="off")return say(SC_OFFW,`Flag up. ${a} is offside`);
    if(mv.end==="out")return say(mv.m.cr?SC_OUTX:SC_OUTW,`Out of play off ${a}. Throw-in`); if(mv.end==="high")return say(SC_HIGHW,`Won back high up the pitch by ${by}`);
    if(spApp(P,mv))return say(SC_APPW,`${by} wins it off ${a}`);
    const hi=z&&(z.k==="cross"||z.k==="corner"), lg=z&&(z.k==="long"||z.lk||z.k==="gk"), far=z&&spDist(z,w)>22; return say(SC_LOSTW[T._duel||lg&&u<0.8?"air":hi?"cross":spSl(P,mv)?"slide":far?"far":"stab"],`${by} wins it off ${a}`) }
  /* a touch on the way: what kind of pass it was, from where he is and where it goes */
  function spPassSay(P,mv,k,a,b,o){ const T=mv.T, t=T[k], n=T[k+1], s=mv.side, X=q=>s?1-q.x:q.x, Y=q=>s?1-q.y:q.y, u=SCU("p",spKy(P,mv),k), m={a,b,o}, dx=(X(n)-X(t))*105, dy=Math.abs(Y(n)-Y(t))*68, d=Math.hypot(dx,dy), wd=q=>Math.abs(Y(q)-0.5);
    if(t.k==="cross"&&!t.nc)return sayAs(scSay(scOf(SC_CROSSW[X(t)>0.93?"cut":X(t)<0.78?"early":Math.sign(Y(t)-0.5)!==Math.sign(Y(n)-0.5)&&Math.abs(Y(n)-0.5)>0.06?"deep":u<0.25?"low":"mid"],u),m),`${a} crosses`);
    if(t.k==="long"||t.lk)return sayAs(scSay(scOf(SC_LONGW[dy>32?"swi":X(n)>0.72?"over":"up"],u),m),`${a} goes long for ${b}`);
    if(t.k==="free")return sayAs(scSay(scOf(SC_FREEW.slice(0,d>24?4:2),u),m),`${a} takes the free kick`); if(t.k==="throw")return sayAs(scSay(scOf(X(t)>0.8&&d>17?SC_LONGT:SC_THROWW,u),m),`${a} takes the throw`);
    if(t.k!=="pass"&&t.k!=="won"||a===b)return ""; const q=k>0&&T[k-1].s===n.s&&k>1&&d<18?"one":t.s===0?"gk":dx>11&&X(n)>0.7&&wd(n)<0.28?"thr":dx<-9?"back":wd(n)>0.36&&wd(t)<0.25&&d>14?"wide":""; return q&&(q!=="back"||u<0.6)?sayAs(scSay(scOf(SC_PASSW[q],u),m),`${a} to ${b}`):"" }
  function spText(P,mv,k){ const X=P.XI[mv.side], Xo=P.XI[1-mv.side], t=mv.T[k], a=spWho(X,t.s), nx=mv.T[k+1], b=nx?spWho(X,nx.s):"";
    if(k===mv.T.length-1){ const by=mv.m.by!=null?spWho(Xo,mv.m.by):"";
      if(mv.end==="clip")return ""; return spEndSay(P,mv,a,by) }
    if(nx&&!(k===0&&mv.T._tw>0)){ const z=spPassSay(P,mv,k,a,b); if(z)return z }
    if(t.k==="kickoff")return `${a} kicks off`; const slow=k===0&&t.k!=="corner"&&mv.T._tw>0; if(t.k==="gk")return `Goal kick, ${a}${slow?". No hurry at all":""}`; if(t.k==="corner")return t.shc&&b?sayAs(`${a} plays the corner short to ${b}`,`${a} swings in the corner`):`${a} swings in the corner`;
    if(t.k==="free")return `${a} takes the free kick${slow?", eventually":""}`; if(t.k==="throw")return `${a} takes the throw${slow?" in his own time":""}`;
    if(t.k==="cross")return t.nc?`${a} looks for the middle`:`${a} crosses`; if(t.k==="cdead")return `Corner. ${b} goes over to take it`; if(t.k==="drib"){ const G=spDraw.bo; if(G&&G.mv===mv&&G.k===k&&!spDraw.old&&G.sk!==undefined)if(G.sk){ const o9=spWho(P.XI[1-mv.side],G.sk.j); return G.sk.lft<0?sayAs(scSay(scOf(SC_SKILLW[G.sk.t]||SC_SKILLW.matt,SCU("sk",spKy(P,mv),k)),{a,o:o9}),`${a} takes on ${o9} and goes past him`):`${a} takes on ${o9}` } else return `${a} runs with it`; const Xo2=P.XI[1-mv.side], o=1-mv.side, S2=spShape(t.x,t.y,o===0)[o], j=spNear(S2,t.x,t.y,-1,0); return `${a} takes on ${spWho(Xo2,j)} and goes past him` } if(t.k==="long")return `${a} goes long for ${b}`; if(t.k==="won")return `${a} on the ball`;
    return a===b?`${a} on the ball`:`${a} to ${b}` }
  /* round 108: the play by play. Every move of the stretch as a line once it has been played: who moved it, the touch
     that mattered (a cross, a ball over the top, a set piece), how it ended. A shot or goal is the clip's own line. */
  function spLine(P,mv,g){
    const X=P.XI[mv.side], T=mv.T, who=s=>{ const n=spWho(X,s); return String(n).split(" ").slice(-1)[0] };
    if(mv.end==="clip"){ const c=mv.m.c; if(!c||c.kind==="red")return null; let t=""; try{ t=c.e?scTold(scEventText(g,c.e,{}).text,c.e,spHow(c)):"" }catch(e){}
      return {text:t||(c.kind==="goal"?"Goal":"A chance"), big:c.kind==="goal"?"goal":"shot"} }
    const nm=k=>who(T[k].s), ded=a=>a.filter((x,q)=>q===0||x!==a[q-1]), cap=x=>x.replace(/^(\w)/,c=>c.toUpperCase());
    let ki=-1; for(let k=T.length-2;k>=0;k--){ const t=T[k]; if(t.k==="cross"||t.k==="long"||t.k==="corner"||t.k==="free"||t.lk){ ki=k; break } }
    const vu=SCU("v",spKy(P,mv)), VERB={cross:scOf(["crosses","whips in a cross","puts one into the box","swings a cross in"],vu),long:scOf(["goes long","looks long","hits it long","clips it forward"],vu),corner:scOf(["swings in the corner","takes the corner","whips the corner in"],vu),free:scOf(["takes the free kick","plays the free kick in"],vu)};
    let lead;
    if(ki>=0){ const pre=ded(T.slice(0,ki+1).map((t,k)=>nm(k))), kn=pre.pop(), v=VERB[T[ki].k]||"goes long"; lead=pre.length?pre.slice(-2).join(" to ")+" to "+kn+", who "+v:kn+" "+v }
    else { const ch=ded(T.slice(0,-1).map((t,k)=>nm(k))); lead=ch.length>1?ch.slice(-3).join(" to "):ch.length?ch[0]+" on the ball":""; if(ch.length>2){ const S1=ch.slice(-3); if(S1[0]===S1[2])lead=S1[0]+" and "+S1[1]+" play a one-two"; else if(T.length>8)lead=scOf(["A long spell of passing, through ","Kept patiently: ","Worked across the pitch, "],vu)+S1.join(" to ") } const Dk=T.findIndex((t,q)=>q<T.length-1&&t.k==="drib"); if(Dk>=0&&ch.length)lead=(Dk<T.length-2?nm(Dk)+scOf([" carries it forward and moves it on to "," runs at them and finds "],vu)+nm(T.length-2):nm(Dk)+" runs at them"); if(Dk>=0&&nm(Dk)===nm(T.length-2))lead=nm(Dk)+" runs at them" }
    const end=spText(P,mv,T.length-1)||"";
    const big=mv.end==="card"?"card":ki>=0&&(T[ki].k==="cross"||T[ki].k==="corner")||mv.end==="corner"?"att":"";
    return {text:[lead,end].filter(Boolean).map(cap).join(". "),big} }
  /* a change waits for the ball to be dead (31 December 2026, Ian: "Substitution occurred in the middle of a play, the ball had not gone off, should wait until the ball goes off or play stops"): the match changes its men as a stretch of five minutes begins, and the picture did too, whatever was going on.
     The board goes up at the stretch's first throw, goal kick, corner or free kick, and until then the man who is going off is still the one out there. {mi: that move, f0, XI: the elevens before it} */
  function spSubAt(P,d){ if(P._sb!==undefined)return P._sb; const sb=SP34()&&!spDraw.oldSb?(d.ev||[]).filter(e=>e.k==="sub"&&e.pin&&e.pout):[]; let v=null; if(sb.length){ let mi=-1; for(let i=0;i<P.moves.length;i++){ if(/^(throw|gk|free|corner|kickoff)$/.test(P.moves[i].T[0].k)){ mi=i; break } if(P.moves[i].end==="clip")break }
      if(mi>0){ const last=n=>String(n||"").split(" ").slice(-1)[0], XI=P.XI.map((X,si)=>{ const nm=X.nm.slice(), nums=X.nums.slice(), idx=X.idx.slice(), tm=si?live.g.away:live.g.home, R=(SEA.roster&&SEA.roster[tm])||[]; sb.forEach(e=>{ if((e.side==="away"?1:0)!==si)return; const j=nm.findIndex(n=>n&&n===last(e.pin)), o=R.findIndex(p=>p&&p.n===e.pout); if(j>=0&&o>=0){ nm[j]=last(e.pout); nums[j]=shirtNo(tm,o); idx[j]=o } }); return Object.assign({},X,{nm,nums,idx}) }); v={mi,f0:P.moves[mi].f0,XI} } }
    Object.defineProperty(P,"_sb",{value:v,writable:true,configurable:true,enumerable:false}); return v }
  const spBefore=P=>{ const B=P._sb; return B.P||(B.P=Object.assign({},P,{XI:B.XI})) };
  function spFeed(L,d,f){ const P0=spPlan(L,d), SB=typeof live!=="undefined"&&live&&live.g?spSubAt(P0,d):null, g=L.g, out=[];
    P0.moves.forEach((mv,i)=>{ const z=mv.T[mv.T.length-1]; if(z.f>f)return; const P=SB&&i<SB.mi?spBefore(P0):P0; const ln=spLine(P,mv,g); if(!ln||!ln.text)return;
      out.push({k:d.seg+"|"+i, m:Math.min(90,Math.floor(d.seg*5+z.f*5)+1), team:mv.side?g.away:g.home, text:ln.text, big:ln.big}) });
    return out }
  const SP_UNITW=["at the back","in midfield","up front"];
  const SP_SAYS={push:"%s throw men forward",sit:"%s drop deep to hold on",safe:"%s go for it",aggressive:"%s sit deep"};
  function spBench(g,pv,d){ const teams=[g.home,g.away], up=s=>String(teams[s]).toUpperCase(), sur=n=>String(n||"").split(" ").slice(-1)[0].toUpperCase();
    // round 121 (Ian: substitutions shown on the pitch): the change by name, who comes on and who goes off
    if(d&&(typeof ENGINE_V==="undefined"||ENGINE_V>=34)){ const sb=(d.ev||[]).filter(e=>e.k==="sub"&&e.pin&&e.pout); if(sb.length){ const e=sb[0], s=e.side==="away"?1:0, more=sb.filter(x=>x.side===e.side).length-1;
      return {t:`SUBSTITUTION, ${up(s)}: ${sur(e.pin)} ON, ${sur(e.pout)} OFF${more>0?` (+${more})`:""}`,side:s} } }
    if(!pv||!d||pv===d||pv.seg!==d.seg-1||!pv.E||!d.E)return null;
    for(let s=0;s<2;s++){ const sd=s?"away":"home"; for(let u=0;u<3;u++)if(d.sub?d.sub[sd].indexOf(u)>=0:d.E[sd][u]-pv.E[sd][u]>12)return {t:"CHANGE: "+up(s)+", FRESH LEGS "+SP_UNITW[u].toUpperCase(),side:s} }
    if(pv.md&&d.md)for(let s=0;s<2;s++){ const sd=s?"away":"home", a=spMode(pv.md[sd]), b=spMode(d.md[sd]); if(a!==b&&SP_SAYS[b])return {t:SP_SAYS[b].replace("%s",up(s)).toUpperCase(),side:s} }
    return null }
  const SP_VRUN=6.5;   // round 111: on real time, game time: an off-ball man shifts at up to 6.5 m a second (a team slides at a jog or a run, not at the ball's speed); the ball's men 1.55 times it (10 m/s), the keeper 0.7
  const SP_VMAX=1500;   // metres a stretch at most: 3 m a 500th of it (about a tenth of a second at Normal); it holds a man back only on a jump (5% of man-frames, 0.26 m behind on average; test/sc-motion.js)
  /* round 111 (Ian: "jankiness in how the players move at times (stop and stutters) which makes it pretty unwatchable";
     "Players should be able to dribble"): the ball moves at a pass's real speed and the man it reaches carries it on
     toward his next pass in the time left (a dribble, up to 45% of the way, at running pace), so no touch eases the ball
     and the shapes that follow it to a stop (they did at every touch: 18-28 stutters a man-minute measured). Speeds in
     metres a second against the time the full match gives each touch (evPB.rt: a share of real time). */
  const SP_V={pass:15,long:21,cross:18,corner:18,gk:22}, SP_DRIB=4.6;
  function spMsF(d){ return evPB.span(d)*60000 }   // game time, a stretch's minutes: the speed setting only compresses the playback
  function spDist(a,b){ return Math.hypot((b.x-a.x)*105,(b.y-a.y)*68) }
  function spTravel(a,b,segMs){ if(a.k==="drib"||b.x<0||b.x>1||b.y<0||b.y>1)return Math.max(150,0.92*segMs); const v=SP_V[a.k]||(a.lk?SP_V.long:SP_V.pass); return Math.max(150,Math.min(0.8*segMs,spDist(a,b)/v*1000+120)) }
  // where the man who took touch i has carried it to when he plays it on (touch i's own spot for a move's first and last)
  function spCarry(T,i,msF){ if(i<=0||i>=T.length-1)return {x:T[i].x,y:T[i].y}; const P=T[i], N=T[i+1], A=T[i-1], dd=spDist(P,N); if(dd<1)return {x:P.x,y:P.y};
    const rem=Math.max(0,(P.f-A.f)*msF-spTravel(A,P,(P.f-A.f)*msF)), cd=Math.min(0.45*dd,SP_DRIB*rem/1000*0.8), w=cd/dd, X=hlLerp(P.x,N.x,w), Y=hlLerp(P.y,N.y,w);
    /* 28 December 2026 (Ian, 73: "just standing still with the ball for a bit too long"): with three seconds on it and his man five metres away he went two metres in all, a man creeping. He works it into space across the line of his
       pass, away from the touchline or toward it by his own dice, and plays it from there: at a walk over the time he has, six metres at most. The plan's touches, men and times stay */
    const sl=rem/1000; if(!cutB()||sl<0.7||cd/sl>=1.25||!/^(pass|long|won|drib)$/.test(P.k))return {x:X,y:Y};
    const h=(strHash("spc|"+Math.round(P.x*1e4)+"|"+Math.round(P.y*1e4)+"|"+i)>>>0)%1000/1000, go=Math.min(6,(1.25+0.7*h)*sl), sd=Math.sqrt(Math.max(0,go*go-cd*cd)), ux=(N.x-P.x)*105/dd, uy=(N.y-P.y)*68/dd, wide=Math.abs(P.y-0.5)>0.3, k0=h>0.5?1:-1, k1=wide&&Math.abs(ux)>0.25?((P.y>0.5?-1:1)*ux>0?1:-1):k0;
    const at=k=>[X-uy*k*sd/105,Y+ux*k*sd/68], in1=q=>q[0]>0.03&&q[0]<0.97&&q[1]>0.04&&q[1]<0.96, q=in1(at(k1))?at(k1):in1(at(-k1))?at(-k1):null; return q?{x:q[0],y:q[1]}:{x:X,y:Y} }
  /* 23 December 2026 (Ian: "Ball does not follow physics fully sometimes doesn't bounce sometimes take a weird turn in direction", "I haven't really seen players header the ball"):
     how a pass travels is settled when it is struck. Its height is gravity's from the foot (or the head, or the hands) to where it comes down, it bounces at 0.55 of the speed it fell with, a ball in the air
     keeps its pace and one on the grass loses it. A ball in the air is met by what is at that height: headed on, taken on the chest or the thigh, or let bounce. The touches, the men and the times are the plan's own */
  function spZ(z0,v,t){ let z=z0; for(let i=0;i<6;i++){ const tl=(v+Math.sqrt(Math.max(0,v*v+19.6*z)))/9.8; if(t<=tl)return Math.max(0,z+v*t-4.9*t*t); t-=tl; z=0; v=(9.8*tl-v)*0.55; if(v<0.9)return 0 } return 0 }
  const SP_MET={head:2.2,chest:1.5,thigh:1.08,foot:0.35};   /* where on him he meets it, in the 3D view's metres (its men are drawn a fifth larger than life) */
  const spFly=dm=>dm/Math.min(29,15+dm*0.22);   /* seconds in the air: the longer the ball the harder it is hit (twenty metres in a second, sixty in just over two) */
  function spLeg(T,k,msF){ const c=T._lg&&T._lg.m===msF?T._lg:(Object.defineProperty(T,"_lg",{value:{m:msF,a:[]},writable:true,configurable:true,enumerable:false}),T._lg); if(c.a[k])return c.a[k];
    const a=T[k], b=T[Math.min(T.length-1,k+1)], seg=Math.max(1,(b.f-a.f)*msF), A=spCarry(T,k,msF), dm=spDist(A,b), pv=k>0?spLeg(T,k-1,msF):null, end=k>=T.length-2, h=(strHash("sbl|"+Math.round(a.x*1e4)+"|"+Math.round(b.y*1e4)+"|"+k)>>>0), h1=(h%1000)/1000, h2=((h>>>10)%1000)/1000, th=a.k==="throw";
    let ms=b===a?seg:spTravel({x:A.x,y:A.y,k:a.k,lk:a.lk},b,seg), z0=th?2.05:pv?pv.zE:T._hz&&!k?spZ(SP_MET.head,0.6,(a.f-T._hz)*msF/1000):0, on=null, v0=0;
    const loft=dm>13&&(a.k==="cross"||a.k==="corner"||a.k==="long"||a.lk)||a.k==="gk"&&dm>24||/^(pass|won|free)$/.test(a.k)&&(dm>27||dm>15&&h1<0.12);
    if(loft&&!th&&b!==a)ms=Math.min(0.9*seg,Math.max(250,spFly(dm)*1000)); if(b!==a&&a.k!=="drib"&&(loft||th)){ const n=T[k+2], rem=(seg-ms)/1000, nd=n?spDist(b,n):99, t0=ms/1000; let way=end&&T._duel&&t0>0.6?"head":"bounce";
      if(!end){ if(rem<0.7&&nd<24&&t0+rem<2.6&&b.k==="pass"&&!b.lk&&(th?h2<0.3:h2<0.75))way="head"; else way=h2<0.16?"chest":h2<0.3?"thigh":h2<0.62&&rem>0.3?"foot":"bounce" }
      if(way==="head"&&!end)ms=seg; const t=ms/1000, hA=SP_MET[way]; if(way==="bounce"&&t>0.7){ const t1=t*(end?0.7:0.74); v0=4.9*t1-z0/t1; on={k:"bounce",t1} } else{ const y=hA||0; v0=(y-z0)/t+4.9*t; on={k:way==="bounce"?"":way,t1:t} } }
    const t=ms/1000, zA=spZ(z0,v0,t), rem=Math.max(0,(seg-ms)/1000), L={tf:ms/seg,ms,seg,A,air:on&&loft?1:0,on:on?on.k:"",t1:on?on.t1:t,z0,v0,zA,zE:0};
    /* taken down: it drops off him to the grass, dead; played before it is down it is a volley */
    L.drop=u=>zA>0.12?spZ(zA,on&&on.k==="foot"?0:0.5,u):0; L.zE=end?0:rem<0.02?zA:Math.min(zA,L.drop(rem)); return c.a[k]=L }
  const SP_BRD=[7.7,3.7];   /* how far the boards stand behind the goal line and the touchline, metres */
  function spOutRun(A,b,L,t){ const S0=Math.max(0.05,L.ms/1000), g=L.air?(L.on==="bounce"?0.72/(L.t1+0.72*(S0-L.t1)):0.94/S0):0.74/S0, tau=0.75, run=[(b.x-A.x)*105*g*tau,(b.y-A.y)*68*g*tau], e=1-Math.exp(-t/tau);
    return [[b.x*105,run[0],105,SP_BRD[0]],[b.y*68,run[1],68,SP_BRD[1]]].map(([p0,r,Z,m])=>{ let p=p0+r*e; if(p<-m)p=-m+(-m-p)*0.35; else if(p>Z+m)p=Z+m-(p-Z-m)*0.35; return p/Z }) }
  // the ball at f within a move: from the release point to the next touch at pass speed, then carried on
  const SC_DMY=30;
  function spBall(T,k,f,msF){ const a=T[k], b=T[Math.min(T.length-1,k+1)], segMs=Math.max(1,(b.f-a.f)*msF), u=b.f>a.f?Math.max(0,Math.min(1,(f-a.f)/(b.f-a.f))):1;
    if(SP34()&&!spDraw.old){ const L=spLeg(T,k,msF), A=L.A, tf=b===a?1:L.tf; if(f<a.f)return {x:A.x,y:A.y,z:!k&&T._hz?spZ(SP_MET.head,0.6,Math.max(0,f-T._hz)*msF/1000):0,tr:0,e:0,A,tl:L.ms,L};
      if(u<tf){ const q=u/tf, t=q*L.ms/1000; let e; if(L.on==="bounce"&&L.air){ const T1=L.t1, T2=L.ms/1000-T1, v=1/(T1+0.72*T2); e=t<T1?v*t:v*(T1+0.72*(t-T1)) } else e=a.k==="drib"?q:L.air?q*(1.06-0.06*q):q*(1.26-0.26*q); return {x:hlLerp(A.x,b.x,e),y:hlLerp(A.y,b.y,e),z:spZ(L.z0,L.v0,t),tr:q,e,A,tl:(tf-u)*segMs,L} }
      /* out of play it runs on (24 December 2026: it stopped dead a metre and a half past the line, a cross with it still in the air): on the pace it had, slowing on the grass, and back off the boards */
      if(T._out&&k===T.length-2&&b!==a){ const p=spOutRun(A,b,L,(u-tf)*segMs/1000); return {x:p[0],y:p[1],z:L.drop((u-tf)*segMs/1000),tr:1,e:1,A,carry:0,L} }
      const R=k+1<=T.length-1?spCarry(T,k+1,msF):{x:b.x,y:b.y}, w=(u-tf)/Math.max(1e-6,1-tf), y=spDraw.oldM?w*w*(1.6-0.6*w):w*(0.4+0.6*w); /* he takes it on in his stride: it lay there, and he stopped for it */ return {x:hlLerp(b.x,R.x,y),y:hlLerp(b.y,R.y,y),z:L.drop((u-tf)*segMs/1000),tr:1,e:1,A,carry:y,L} }
    const A=spCarry(T,k,msF), tf=b===a?1:spTravel({x:A.x,y:A.y,k:a.k,lk:a.lk},b,segMs)/segMs;
    if(u<tf){ const q=u/tf, e=1-Math.pow(1-q,1.6); return {x:hlLerp(A.x,b.x,e),y:hlLerp(A.y,b.y,e),tr:q,A,tl:(tf-u)*segMs} }
    const R=k+1<=T.length-1?spCarry(T,k+1,msF):{x:b.x,y:b.y}, y=Math.pow((u-tf)/Math.max(1e-6,1-tf),1.2); return {x:hlLerp(b.x,R.x,y),y:hlLerp(b.y,R.y,y),tr:1,A,carry:y} }
  /* how fast each man is, by his own pace: the quickest cover about an eighth more ground at a sprint than the usual man, the slowest about an eighth less */
  const SP_CBK=16000;   /* the walk back from a corner */
  function spPace(P,g,si,i){ const K=P._pc||(P._pc=[[],[]]); if(K[si][i]!=null)return K[si][i]; let v=1; try{ const id=P.XI[si].idx&&P.XI[si].idx[i], R=SEA.roster[si?g.away:g.home], o=id>=0&&R&&R[id]?attrOf(R[id]):null; if(o&&o.pac!=null)v=Math.max(0.87,Math.min(1.13,1+(o.pac-56)*0.0045)) }catch(e){} return K[si][i]=v }
  const cutB=()=>SP34()&&!spDraw.old;
  /* 25 December 2026: the men where real ones are (71_real.js), worked out for the whole stretch the first time it is drawn */
  /* the drawing's own copy of the plan, its free touches moved to where the men who take them really are (at(side,slot,t), metres from the centre). The plan put each pass where an old formula had its man, a median ten metres from
     where a real one stands, and the man was then hauled across the pitch to it. Restarts, crosses, shots, fouls and balls out stay where they were; who touches it and when does not change, and the words still read the plan */
  function spWarp(P,sec,at){ const M=P.moves.map(m=>{ const T=m.T.map(t=>Object.assign({},t)); ["_out","_duel","_hz","_tw"].forEach(k=>{ if(m.T[k]!==undefined)Object.defineProperty(T,k,{value:m.T[k],writable:true,configurable:true,enumerable:false}) }); return Object.assign({},m,{T}) });
    const lim=v=>Math.max(0.03,Math.min(0.97,v)), W=0.92;
    M.forEach((m,i)=>{ const T=m.T, n=T.length, nx=M[i+1], pv=M[i-1]; let dx=0, dy=0;
      T.forEach((t,k)=>{ const a=k?T[k-1]:null, end=k===n-1; if(k===0){ return }   /* the first is where the move before ended: moved with it */
        if(a.k==="drib"&&a.s===t.s&&!end){ t.x=lim(t.x+dx); t.y=lim(t.y+dy); return } dx=dy=0;
        let who=t.s, side=m.side; if(end){ if(!(m.end==="lost"||m.end==="high")||!nx||nx.T[0].k!=="won"||nx.T[0].s==null||nx.T.length<2)return; who=nx.T[0].s; side=nx.side } else if(!/^(pass|drib|long)$/.test(t.k)||t.nc||a.k==="cdead"||T[k+1].k==="cdead")return;
        if(who==null||who<1)return; const q=at(side,who,t.f*sec), X=q[0]/105+0.5, Y=q[1]/68+0.5, leg=(t.f-a.f)*sec, nxt=end?nx.T[1]:T[k+1], leg2=nxt?(nxt.f-t.f)*sec:9; let w=W;
        for(let z=0;z<5;z++,w*=0.62){ const p={x:lim(t.x+(X-t.x)*w),y:lim(t.y+(Y-t.y)*w)}, own=m.side?1-p.x:p.x, own0=m.side?1-t.x:t.x; if(spDist(a,p)>Math.max(spDist(a,t),leg*15)||spDist(a,p)<5&&spDist(a,t)>5||own<0.2&&own<own0)continue; if(!spDraw.oldGl){ /* nor is he moved to where he has a clean sight of goal and then turns away from it, nor back into his own box (31 December 2026) */ const O9=q=>m.side?1-q.x:q.x, C9=q=>Math.abs(q.y-0.5)<0.3; if(!end&&own>0.685&&own>own0&&C9(p)&&nxt&&O9(nxt)<own-0.005)continue; if(O9(a)>0.685&&C9(a)&&own<O9(a)-0.01&&own<own0)continue; if(!end&&own<0.175&&own0>=0.175&&C9(p))continue; if(end&&own<0.315&&own<own0&&C9(p))continue } if(nxt&&!/^(pass|drib|long)$/.test(nxt.k)&&spDist(p,nxt)>Math.max(spDist(t,nxt),leg2*12))continue; dx=p.x-t.x; dy=p.y-t.y; t.x=p.x; t.y=p.y; break }
        if(end){ nx.T[0].x=t.x; nx.T[0].y=t.y; if(nx.T[0].k==="drib"&&nx.T[1]){ nx.T[1].x=lim(nx.T[1].x+dx); nx.T[1].y=lim(nx.T[1].y+dy) } } }) });
    spRunOn(M,sec); return Object.assign({},P,{moves:M}) }
  /* 28 December 2026 (Ian, 73: "players are still sometimes just standing still with the ball for a bit too long"). Two waits, measured: the last man of a move took the ball and stood up to four seconds for the man who takes it off him, and the
     man who won it stood one to two and a half before his first pass. The first now takes it farther back and runs with it to where he loses it; the second brings it away and passes from there. The touches that count, their men and their times stay */
  function spRunOn(M,sec){ if(spDraw.noRun)return; const ok=q=>q[0]>0.05&&q[0]<0.95&&q[1]>0.05&&q[1]<0.95, dir=(m,h)=>{ const a=((h%1000)/1000-0.5)*1.9; return [(m.side?-1:1)*Math.cos(a)/105,Math.sin(a)/68] };
    M.forEach((m,i)=>{ const T=m.T, h=strHash("run|"+m.side+"|"+Math.round(m.f0*1e5))>>>0, v=4.4+0.9*((h>>>10)%100)/100;
      { const n=T.length, a=T[n-2], b=T[n-1]; if(n>1&&/^(lost|foul|clip)$/.test(m.end)&&!T._out&&!T._duel&&b.s>0&&b.s!==a.s&&/^(pass|won|long|gk|free|throw)$/.test(a.k)){ const seg=(b.f-a.f)*sec, dm=spDist(a,b);
          for(const [q,z] of [[h,1],[h>>>7,1],[h>>>13,1],[h,0.55],[h>>>7,0.55],[h>>>13,0.55]]){ const u=dir(m,q); let go=z*Math.min(13,v*Math.max(0,seg-dm/15-0.4)); if(go<1.5)break; const p={x:b.x-u[0]*go,y:b.y-u[1]*go}, d1=spDist(a,p), tp=Math.max(0.35,d1/(a.lk||a.k==="long"||a.k==="gk"?19:15)+0.15); if(!ok([p.x,p.y])||d1<4||seg-tp<0.8||go/(seg-tp)>5.8)continue; { const O=q=>m.side?1-q.x:q.x; if(!spDraw.oldGl&&O(a)>0.685&&Math.abs(a.y-0.5)<0.3&&O(p)<O(a)-0.01)continue } T.splice(n-1,0,{x:p.x,y:p.y,s:b.s,k:"drib",ro:1,lk:0,f:a.f+tp/sec}); T._lg=null; break } } }
      { const a=T[0], b=T[1], w=(a.f-m.f0)*sec; if(a.k==="won"&&a.s>0&&b&&w>0.9){ for(const q of [h>>>3,h>>>9,h>>>15]){ const u=dir(m,q), go=Math.min(11,v*1.08*(w-0.3)), p={x:a.x+u[0]*go,y:a.y+u[1]*go}; if(!ok([p.x,p.y])||spDist(p,b)<4)continue; { const o=m.side?1-p.x:p.x; if(!spDraw.oldGl&&o>0.685&&Math.abs(p.y-0.5)<0.3&&(m.side?1-b.x:b.x)<o)continue } const n0=Object.assign({},a,{x:p.x,y:p.y,k:a.lk?"long":"pass"}); a.k="drib"; a.ro=1; a.lk=0; a.f=m.f0+0.3/sec; T.splice(1,0,n0); T._lg=null; break } } } }) }
  function spReal(P0,L,d,msF,alone){ if(P0._scr)return P0._scr;
    let from=null; if(!alone){ const D=L.drives||[], d0=D[D.indexOf(d)-1], P1=d0&&d.seg!==9&&P0.moves[0].T[0].k!=="kickoff"?spPlan(L,d0):null, e=P1&&P1.moves[P1.moves.length-1]; if(e&&e.end!=="clip")from=scrEnd(spReal(P1,L,d0,spMsF(d0),true)) } const sec=msF/1000, C=P0.ctx||{ap:["",""],pl:["",""]}; let mi=0, P=P0;
    const at=t=>{ const f=Math.min(1,t/sec); while(mi<P.moves.length-1&&f>=P.moves[mi+1].f0)mi++; const m=P.moves[mi], T=m.T; let k=0; while(k<T.length-2&&f>T[k+1].f)k++; const a=T[k], b=T[Math.min(T.length-1,k+1)], q=spBall(T,k,f,msF), wait=k===0&&f<T[0].f, gone=k===T.length-2&&/^(lost|high|out|corner)$/.test(m.end), on=wait?a.s:a.k==="drib"&&!gone||q.tr>=1&&!gone?b.s:null;   /* a ball they lose, or that goes out, has nobody of theirs to be on it */
      return [(q.x-0.5)*105,(q.y-0.5)*68,m.side===0?1:0,on==null?-1:on,wait||/^(corner|cdead|kickoff)$/.test(a.k)?1:0] };
    const sty=s=>{ const ap=C.ap[s]||"", pl=C.pl[s]||"balanced"; return {up:0.95*((pl==="safe"?0.03:pl==="aggressive"?-0.05:pl==="push"?0.06:pl==="sit"?-0.08:0)+(ap==="press"?0.02:ap==="block"?-0.118:0)),wide:ap==="wing"?1.06:ap==="block"?0.84:1,dir:ap==="direct"?7.5:0,tD:spTired(C,s,0),tM:spTired(C,s,1),tA:spTired(C,s,2),cap:i=>SCR.cap*spPace(P0,L.g,s,i)} };
    const Q=scrTrack(sec,at,sty,p=>{ P=spWarp(P0,sec,p); mi=0; return at },from); Q.plan=P; P0.rl=P; return P0._scr=Q }
  function spDraw(x,W,H,d,f){
    const L=live, PP=spPlan(L,d), rl=SP2()&&evPB.rt&&cutB()&&!spDraw.form&&PP.moves.length>0?spReal(PP,L,d,spMsF(d)):null, P9=rl?rl.plan:PP, SB=spSubAt(P9,d); let P=P9; spCtx=P.ctx||null; let mv=P.moves.find(m=>f>=m.f0&&f<=m.f1)||P.moves.filter(m=>m.f0<=f).pop()||P.moves[0]; if(!mv){ ambient(x,W,H); return } if(SB&&P.moves.indexOf(mv)<SB.mi)P=spBefore(P); const fS=SB?f-SB.f0:f, sbN=SB?P.moves.indexOf(mv)===SB.mi:f<0.1;
    const T=mv.T; let k=0; while(k<T.length-2&&f>T[k+1].f)k++;
    const a=T[k], b=T[Math.min(T.length-1,k+1)], u=b.f>a.f?Math.max(0,Math.min(1,(f-a.f)/(b.f-a.f))):1, rt=SP2()&&evPB.rt, msF=spMsF(d);
    // the ball travels in the first part of the interval, then the man it reached carries it a little
    const LOFT={long:0.05,cross:0.035,corner:0.035,gk:0.06}, lf=LOFT[a.k]||(a.lk?0.05:0), B0=rt?spBall(T,k,f,msF):null, tr=rt?B0.tr:Math.min(1,u/0.62), e=lf?tr:hlEase(tr), bx=rt?B0.x:hlLerp(a.x,b.x,e), by=rt?B0.y:hlLerp(a.y,b.y,e);
    const ph=!!(B0&&B0.L), z=ph?B0.z*(1-2*PAD)/105:lf&&tr<1?Math.sin(Math.PI*tr)*lf:0;
    const g=L.g, h2=d.seg>=9, toS=(X,Y)=>{ const sx=h2?1-X:X, sy=h2?1-Y:Y; return [W*PAD+sx*W*(1-2*PAD), H*PAD+sy*H*(1-2*PAD)] };
    // each side's shape, a moment behind the ball (players take a moment to react); the man on it, and the man it's going to
    const lagS=(fq)=>{ let mm=P.moves.find(m=>fq>=m.f0&&fq<=m.f1)||mv, TT=mm.T, kk=0; while(kk<TT.length-2&&fq>TT[kk+1].f)kk++;
      if(rt){ const q=spBall(TT,kk,fq,msF); return spShape(q.x,q.y,mm.side===0) }   // round 111: the shape follows the ball as it really moves
      const A=TT[kk], B=TT[Math.min(TT.length-1,kk+1)], uu=B.f>A.f?Math.max(0,Math.min(1,(fq-A.f)/(B.f-A.f))):1, tt=hlEase(Math.min(1,uu/0.62));
      return spShape(hlLerp(A.x,B.x,tt),hlLerp(A.y,B.y,tt),mm.side===0) };
    // round 111: on real time, the shape a moment behind the ball by time (the last second; two seconds read 0.61 m behind on average but 8.3 stutters a man-minute against 5.9), not by a share of the stretch
    // round 131: on real time the side in possession is felt over the last four seconds, not the last one: a turnover
    // (eleven a stretch with engine 42's chains) swings every man from one shape to the other, and in one second the full
    // backs and wide men would have to run 10-20 m (the cap held men back in 13-17% of frames); the ball's place still
    // over the last second, the two shapes blended by how much of the four seconds each side had it
    const sh=[[],[]], real=!!rl; let pos;
    if(real){ pos=scrAt(rl,f*msF/1000); pos.forEach((A,s)=>A.forEach((q,i)=>{ sh[s][i]=[q[0],q[1],1] })) }
    else if(rt&&SP2()){ const ballAt=fq=>{ const mm=P.moves.find(m=>fq>=m.f0&&fq<=m.f1)||mv, TT=mm.T; let kk=0; while(kk<TT.length-2&&fq>TT[kk+1].f)kk++; const q=spBall(TT,kk,fq,msF); return [q.x,q.y,mm.side] };
      let bx2=0, by2=0, hn=0; const ld=SP34()&&!spDraw.old?1100:0; /* they read the play, three seconds either side of the ball: on one second every man off the ball sprinted at each pass (12% of the time over 7 m/s; real men 1 to 2%) */ for(let q=0;q<10;q++){ const B=ballAt(Math.max(0,Math.min(1,f+(ld?3500-q*720:-q*110)/msF))); bx2+=B[0]; by2+=B[1] } bx2/=10; by2/=10;
      for(let q=0;q<40;q++){ if(ballAt(Math.max(0,Math.min(1,f+(ld?2000-q*300:-q*100)/msF)))[2]===0)hn++ } const h=hn/40, A1=spShape(bx2,by2,true), A0=spShape(bx2,by2,false);
      [0,1].forEach(s=>A1[s].forEach((p,i)=>{ const p0=A0[s][i]; sh[s][i]=[h*p[0]+(1-h)*p0[0],h*p[1]+(1-h)*p0[1],1] })) }
    else { const dq=rt?[0,1,2,3,4,5,6,7,8,9].map(q=>q*110/msF):SP2()?[0,0.003,0.006,0.009,0.012,0.015,0.018,0.021,0.024,0.027]:[0,0.006,0.012,0.018]; dq.forEach((dt,q)=>{ const w=SP2()?1:4-q, S=lagS(Math.max(0,f-dt)); [0,1].forEach(s=>S[s].forEach((p,i)=>{ if(!sh[s][i])sh[s][i]=[0,0,0]; sh[s][i][0]+=p[0]*w; sh[s][i][1]+=p[1]*w; sh[s][i][2]+=w })) }) }
    if(!real)pos=[0,1].map(s=>sh[s].map(o=>[o[0]/o[2],o[1]/o[2]]));
    // round 111: in real time nobody stands still: each outfield man drifts round his place on the game's clock (about 1 m/s; a frozen frame is still)
    // round 121 (Ian: "hovering around in circles ... motion should not be predictable"): engine 34 and on, no loop. Each man
    // moves between points of his own round his place, a new one every few seconds at his own rhythm (seeded by the man and
    // the moment, eased from one to the next): he checks back, drifts wide, steps up, never the same figure twice. Wider
    // than the old drift; the legs and the shape still hold him. Older seasons keep the drift they had.
    if(real){} else if(rt&&typeof ENGINE_V!=="undefined"&&ENGINE_V>=34){ const gs=(d.seg*5+f*5)*60, hz=(k,a,b)=>((strHash("scw|"+a+"|"+b+"|"+k)>>>0)%2001)/1000-1;
      const wan=(s,i)=>{ const per=3.2+((strHash("scp|"+s+"|"+i)>>>0)%2800)/1000, t=gs/per+(i*0.37+s*0.61), k=Math.floor(t), e=t-k, sm=e*e*(3-2*e);
        return [hlLerp(hz(k,s,i),hz(k+1,s,i),sm)*0.032,hlLerp(hz(k+7919,s,i),hz(k+7920,s,i),sm)*0.05] };
      pos=pos.map((A,s)=>A.map((q,i)=>{ if(i===0)return q; const w=wan(s,i); return [q[0]+w[0],q[1]+w[1]] })) }
    else if(rt){ const gs=(d.seg*5+f*5)*60; pos=pos.map((A,s)=>A.map((q,i)=>i===0?q:[q[0]+Math.sin(gs*0.5+i*2.3+s*1.1)*0.016,q[1]+Math.sin(gs*0.65+i*1.9+s*0.6)*0.026])) }
    // round 108: tired legs are slow to get back into shape: a tired unit's men follow the play from further behind
    if(!real&&SP2()&&P.ctx&&P.ctx.E){ const tq=[0,1].map(s=>[0,1,2].map(u=>spTired(P.ctx,s,u)));
      if(tq.some(a=>a.some(v=>v>0.05))){ const sl=[[],[]]; [0.02,0.026,0.032,0.038,0.044,0.05,0.056].forEach((dt,q)=>{ const w=1, S=lagS(Math.max(0,f-dt)); [0,1].forEach(s=>S[s].forEach((p,i)=>{ if(!sl[s][i])sl[s][i]=[0,0,0]; sl[s][i][0]+=p[0]*w; sl[s][i][1]+=p[1]*w; sl[s][i][2]+=w })) });
        pos=pos.map((A,s)=>A.map((p,i)=>{ const u=SP_UNIT[i]==="GK"?-1:SP_UNIT[i]==="ST"?2:SP_UNIT[i]==="W"||SP_UNIT[i]==="CM"?1:0, t=u<0?0:tq[s][u]*0.85, o=sl[s][i]; return t?[hlLerp(p[0],o[0]/o[2],t),hlLerp(p[1],o[1]/o[2],t)]:p })) } }
    /* a corner fills the box (24 December 2026: three or four men a side stood in it, where a real one has six attackers and nine defenders). The big men come up, two wait at the edge for what drops out,
       two stay back; the other side marks man for man with two men holding the near post and the six-yard line, and leaves one up. They walk there while the ball is placed and go back to their shape once it is played */
    if(rt&&SP34()&&!spDraw.old){ const cm=P.moves.find(m=>m.T[0]&&m.T[0].k==="corner"&&m.T[1]&&f>=m.f0&&f<m.T[1].f+SP_CBK/msF); if(cm){ const T0=cm.T[0], c=cm.side, up=hlEase(Math.min(1,(f-cm.f0)*msF/Math.max(4500,(T0.f-cm.f0)*msF*0.85))) /* they have as long as the ball takes to be placed: in four and a half seconds one man in four sprinted to his mark */, w=f>cm.T[1].f?1-hlEase(Math.min(1,(f-cm.T[1].f)*msF/SP_CBK)):up, lo=(c?1-T0.y:T0.y)<0.5?-1:1, hk=strHash("crb|"+Math.round(T0.f*1e5)+"|"+d.seg)>>>0, j=k=>((hk>>>(k%24))%21-10)/10,
        put=(si,i,out,lat,q=1)=>{ const X=1-out/105, Y=0.5+lo*lat/68, t=c?[1-X,1-Y]:[X,Y], o=pos[si][i], b0=[sh[si][i][0]/sh[si][i][2],sh[si][i][1]/sh[si][i][2]]; if(!P.offAt(si,f)||P.offSlot[si]!==i)pos[si][i]=[hlLerp(o[0],t[0]+(o[0]-b0[0])*0.3,w*q),hlLerp(o[1],t[1]+(o[1]-b0[1])*0.3,w*q)] };
        const AT=[[6,3.6],[8.6,0.4],[7.6,-3.8],[11,-6.4],[12,4.4],[18.5,1.5],[20.5,-9],[46,5],[50,-9]].map(([o,l],k)=>[o+j(k)*0.9,l+j(k+5)*0.9]), men=[9,2,3,10,6,7,c?5:8,1,4,5,8,7].filter((v,k,L)=>v!==T0.s&&L.indexOf(v)===k), used=[]; men.slice(0,9).forEach((i,k)=>{ put(c,i,AT[k][0],AT[k][1]); used.push(AT[k]) });
        const D=[[2,used[1]],[3,used[2]],[6,used[0]],[7,used[3]],[5,used[4]],[8,used[5]]]; D.forEach(([i,q])=>put(1-c,i,Math.max(1.5,q[0]-1.3),q[1]*0.93)); put(1-c,1,1.2,3.3); put(1-c,4,5.2,1.8); put(1-c,10,15.5,8); put(1-c,9,44,-3); put(1-c,0,1.6,-0.4) } }
    const s=mv.side;
    /* where this ball is really going, settled as it is struck: to the spot, or as near it as the man it is for can be when it arrives. He goes to it; it does not follow him */
    let ox=0, oy=0; if(ph){ let G=spDraw.bo; const di=(L.drives||[]).indexOf(d), mk=di+"|"+mv.side+"|"+Math.round(mv.f0*1e4)+"|"+Math.round(T[k].f*1e4), cont=G&&G.rk===hlRk()&&(G.d===d&&f>=G.f&&(f-G.f)*msF<1500||G.di===di-1&&G.f>0.97&&f<0.03), P0=cont&&spDraw.st&&spDraw.st.pos;
      if(!cont||G.mk!==mk||G.k!==k){ const lb=cont?G.at:null; let o0=[0,0]; if(lb){ const r0=[lb[0]-B0.A.x,lb[1]-B0.A.y], m=Math.hypot(r0[0]*105,r0[1]*68); if(m<(!spDraw.oldLp&&!(k===0&&/^(kickoff|throw|gk|free|corner|pen)$/.test(a.k))?18:G.d===d&&G.f0m===mv.f0?12:7))o0=r0; /* a ball in play goes on from where it is (31 December 2026): it is played up to sixteen metres off its spot to reach its man, and past twelve (seven at a change of sides) the next touch leapt back to the spot, a dozen times or more a match */ else if(k===0&&a.k==="gk"&&f<T[0].f&&!spDraw.oldGk){ /* a new ball, rolled in from behind the goal: the old one leapt from behind the net to the spot */ o0=[(B0.A.x<0.5?-1:1)*7.6/105,(B0.A.y<0.5?-1:1)*3.4/68] } }
        let gl=[0,0]; if(b.s!=null&&a.k!=="drib"&&!(k===T.length-2&&(mv.end==="clip"||mv.end==="out"||mv.end==="corner"))){ const q=(P0||pos)[s][b.s], vq=P0&&spDraw.st.vel?spDraw.st.vel[s][b.s]:[0,0], /* and he is on his way somewhere already */ gx=(q[0]-b.x)*105+vq[0]*0.35, gy=(q[1]-b.y)*68+vq[1]*0.35, m=Math.hypot(gx,gy), reach=6.8*Math.max(0,((B0.tl||0)+Math.max(0,a.f-f)*msF)/1000-0.4)+0.3, w=m>reach?Math.min(16,m-reach)/m:0; /* a ball won with its man thirty metres off: eight metres of this left him three short, and it rolled on alone */ gl=[Math.max(0.006,Math.min(0.994,b.x+gx*w/105))-b.x,Math.max(0.006,Math.min(0.994,b.y+gy*w/68))-b.y] }
        /* nobody hits a pass at forty metres a second: if it has farther to go than its time allows it comes up short, and he comes to it */
        if(a.k!=="drib"&&!(k===T.length-2&&/^(clip|out|corner)$/.test(mv.end))&&B0.L.ms){ const sx=B0.A.x+o0[0], sy=B0.A.y+o0[1], px=(b.x+gl[0]-sx)*105, py=(b.y+gl[1]-sy)*68, m=Math.hypot(px,py), mx=Math.max(3,(B0.L.air?30:19)*B0.L.ms/1000); if(m>mx)gl=[sx+px*mx/m/105-b.x,sy+py*mx/m/68-b.y] }
        /* he runs with it no faster than a man can: what he has not made up by the end of the run the next touch goes on from */
        if(!spDraw.oldLp&&a.k==="drib"&&b!==a&&!(k===T.length-2&&/^(clip|out|corner)$/.test(mv.end))){ const vx=(b.x-B0.A.x)*105, vy=(b.y-B0.A.y)*68, ax=o0[0]*105, ay=o0[1]*68, mx=Math.max(Math.hypot(vx,vy),7.2*(B0.L.ms||0)/1000); if(Math.hypot(vx-ax,vy-ay)>mx){ let w=1; while(w>0&&Math.hypot(vx-ax*w,vy-ay*w)>mx)w-=0.05; w=1-Math.max(0,w); gl=[Math.max(0.006,Math.min(0.994,b.x+o0[0]*w))-b.x,Math.max(0.006,Math.min(0.994,b.y+o0[1]*w))-b.y] } }
        /* kept in (30 December 2026, Ian): a pass running out by the touchline, and he slides in and hooks it back off the paint. One in three of those that come within three metres of it */
        let ki=0; if(SP2()&&!spDraw.oldK&&b.s>0&&/^(pass|long|won)$/.test(a.k)&&!a.nc&&k<T.length-2&&T[k+1].k!=="cdead"&&B0.L&&B0.L.ms>500&&B0.L.seg-B0.L.ms>800){ const y9=b.y+gl[1], e9=Math.min(y9,1-y9)*68; if(e9<4.2&&(strHash("kin|"+mk)>>>0)%100<38){ ki=y9<0.5?-1:1; gl[1]=(ki<0?0.0035:0.9965)-b.y } }
        G=spDraw.bo={mv,mk,k,o0,gl,ki,f0:f,f0m:mv.f0} }
      let u0=B0.e; if(k===0&&f<T[0].f&&/^(kickoff|throw|gk|free|corner)$/.test(T[0].k)){ const w=1-hlEase(Math.min(1,(f-G.f0)/Math.max(1e-6,(T[0].f-G.f0)*0.8))); ox=G.o0[0]*w; oy=G.o0[1]*w; G.o1=[ox,oy] } else{ const o=G.o1||G.o0; if(a.k==="drib"&&spDraw.oldLp){ ox=o[0]*(1-u0); oy=o[1]*(1-u0) } else{ ox=hlLerp(o[0],G.gl[0],u0); oy=hlLerp(o[1],G.gl[1],u0) } }
      /* he takes his man on (24 December 2026, Ian: skill moves). The move and the side he goes are settled as he sets off, by his own dribbling; the ball and the man on it go round the defender,
         who is there to be beaten: he shows him one way, sticks a foot in as the move is made, and is left */
      if(a.k==="drib"&&rt&&b!==a&&!spDraw.old){ if(G.sk===undefined&&f>=a.f&&tr<0.3){ const o=1-s, A0=B0.A, dx=(b.x-A0.x)*105, dy=(b.y-A0.y)*68, m=Math.hypot(dx,dy)||1, ux=dx/m, uy=dy/m, um=0.46, tl=(B0.tl||0)/1000, tm=tl*(um-tr)/Math.max(0.1,1-tr), Mx=A0.x+dx*um/105, My=A0.y+dy*um/68, h=strHash("skl|"+d.seg+"|"+Math.round(a.f*1e5))>>>0;
          let j=-1, bd=1e9; (P0||pos)[o].forEach((q,i)=>{ if(!i||P.offSlot[o]===i&&P.offAt(o,f))return; const e=Math.hypot((q[0]-Mx)*105,(q[1]-My)*68); if(e<bd){ bd=e; j=i } });
          let dr=0.45, pc=0.4; try{ const id=P.XI[s].idx&&P.XI[s].idx[a.s], R=SEA.roster[s?g.away:g.home], z=id>=0&&R&&R[id]?attrOf(R[id]):null; if(z&&z.dri!=null)dr=Math.max(0,Math.min(1,(z.dri-35)/55)); if(z&&z.pac!=null)pc=Math.max(0,Math.min(1,(z.pac-45)/45)) }catch(e){}
          const v=(h%1000)/1000, W=[["cut",1.1-0.6*dr],["matt",0.5],["step",0.15+0.75*dr],["sciss",0.1+0.7*dr],["cruyff",0.05+0.5*dr],["spin",dr*0.6],["elas",dr>0.45?0.75*(dr-0.3):0],["croq",0.12+0.5*dr],["meg",0.05+0.3*dr],["knock",0.15+0.8*pc]], tot=W.reduce((q,z)=>q+z[1],0); let c=v*tot, t=W[0][0]; for(const z of W){ if(c<z[1]){ t=z[0]; break } c-=z[1] }
          const wide=((My<0.5?1:-1)*ux)>0?1:-1, sd=My<0.16||My>0.84?wide:(h>>>12)%2?1:-1;   /* never into touch */
          G.skw=[+tm.toFixed(2),+bd.toFixed(1)]; G.sk=j>=0&&!a.ro /* running on, not taking a man on */&&tm>0.7&&m>2.5&&bd<6.6*tm+1.5?{j,t,sd,um,ux,uy,tl0:tl/Math.max(0.1,1-tr),m,Mx,My}:null }
        const K=G.sk; if(K){ const q=B0.e, bp=(x,a0,a1,b0,b1)=>x<=a0||x>=b1?0:x<a1?hlEase((x-a0)/(a1-a0)):x>b0?1-hlEase((x-b0)/(b1-b0)):1, L={cut:1.35,matt:1.3,step:1.2,sciss:1.2,cruyff:1.8,spin:1.1,elas:1.25,croq:1.15,meg:0.06,knock:1.05}[K.t], um=K.um, h=0.36/K.tl0, fe=K.t==="matt"||K.t==="step"||K.t==="sciss"?0.3:K.t==="cruyff"?0.2:K.t==="elas"?0.62:0,   /* he goes round him in seven tenths of a second, whatever the run */
            lat=K.sd*(L*bp(q,um-h,um+h,Math.min(0.75,um+h*1.4),1)-fe*bp(q,um-h*2.2,um-h,um-h,um+h)), al=-Math.min(1.1,0.08*K.m)*bp(q,0.05,um-0.02,um,1)*(K.t==="cruyff"?1.35:1)+(K.t==="meg"?1.5:K.t==="knock"?3.4:0)*bp(q,um-h*0.7,um+h*1.5,um+h*1.6,Math.min(1,um+h*4.8));   /* he slows to him, and is away */
          /* through his legs, or knocked past one side of him while the man goes round the other: the ball goes ahead and he runs on to it */ if(K.t==="meg"||K.t==="knock"){ K.ml=(K.t==="meg"?1.15:-2.1)*K.sd*bp(q,um-h,um+h*0.4,um+h*0.7,Math.min(1,um+h*3)); K.mb=-(K.t==="meg"?1.5:3.4)*bp(q,um-h*0.7,um+h*1.5,um+h*1.6,Math.min(1,um+h*4.8)) }
          ox+=(-K.uy*lat+K.ux*al)/105; oy+=(K.ux*lat+K.uy*al)/68; K.q=q; K.lft=(um-q)*K.tl0 } } else if(G.sk)G.sk=null;
      G.st0=cont?((f>=G.f?f-G.f:f+1-G.f)*msF/1000):0; if(!G.st0&&spDraw.st&&spDraw.st.d===d)G.st0=Math.max(0,f-spDraw.st.f)*msF/1000; { const n=T[k+1]; G.nx=n&&n.k==="drib"?(n.f-f)*msF/1000:null } G.f=f; G.d=d; G.di=di; G.rk=hlRk(); G.at=[bx+ox,by+oy] }
    const oA=ph&&tr<1?spDraw.bo.o1||spDraw.bo.o0:[0,0], oB=ph&&a.k!=="drib"?spDraw.bo.gl:[0,0];
    /* he is behind the ball on the way he is running, not always goalwards of it (25 December 2026, Grokbot: across the field it ran along half a metre to the side of him). He turns to it over a fifth of a second */
    let hd=[s===0?1:-1,0]; if(ph&&!spDraw.old){ let t=hd; if(a.k==="drib"&&b!==a){ const x=(b.x-B0.A.x)*105, y=(b.y-B0.A.y)*68, m=Math.hypot(x,y); if(m>1.5)t=[x/m,y/m] } const H=spDraw.hd, ds=H&&H.d===d&&H.s===s?(f-H.f)*msF/1000:-1;
      if(ds>=0&&ds<0.6){ const w=1-Math.exp(-ds/0.12); let c=Math.atan2(H.v[1],H.v[0]), g=Math.atan2(t[1],t[0])-c; while(g>Math.PI)g-=2*Math.PI; while(g<-Math.PI)g+=2*Math.PI; c+=g*w; hd=[Math.cos(c),Math.sin(c)] } else hd=t; spDraw.hd={d,s,f,v:hd} }
    if(rt){ // round 111: the passer at the spot he played it from, the man it reaches running onto it, then on it as he carries it
      const A=B0.A; let mx0=0, my0=0; if(ph&&tr<1&&k>0&&a.k!=="drib"&&f>=a.f&&!spDraw.oldM&&!/^(corner|cdead|kickoff|throw|free|gk)$/.test(a.k)){ /* he does not stop where he kicked it (26 December 2026: from 5 metres a second to nothing in a tenth of one, feet sliding, at nearly every pass): he goes on the way he was carrying it and eases off */
        const e0=0.05*1000/msF, q0=spBall(T,k-1,a.f-e0*2,msF), q1=spBall(T,k-1,a.f-e0,msF); if(q1.tr>=1||T[k-1].k==="drib"){ let vx=(q1.x-q0.x)*105/0.05, vy=(q1.y-q0.y)*68/0.05; const v=Math.hypot(vx,vy), c=v>6?6/v:1, g=0.6*(1-Math.exp(-(f-a.f)*msF/600)); mx0=vx*c*g/105; my0=vy*c*g/68 } }
      if(tr<1){ const wa=SP34()&&!spDraw.old?hlEase(1-tr):0.85*(1-tr);   /* he stands over it to play it (at 85% a man 18 m out of his place kicked it from 2.7 m away) */ pos[s][a.s]=[hlLerp(pos[s][a.s][0],A.x+oA[0]+mx0-(ph?hd[0]*0.42/105:0),wa),hlLerp(pos[s][a.s][1],A.y+oA[1]+my0-(ph?hd[1]*0.42/68:0),wa)] }
      const dr=ph&&a.k==="drib", ld=ph?0.0045:0.006, wb=dr?1:tr<1?(ph?hlEase(Math.min(1,tr*1.12)):0.95*hlEase(tr)):1, sK=dr&&spDraw.bo.sk&&spDraw.bo.sk.ml!=null?spDraw.bo.sk:null, tx=dr?bx+ox-hd[0]*0.47/105+(sK?(-sK.uy*sK.ml+sK.ux*sK.mb)/105:0):tr<1?b.x+oB[0]-(ph?hd[0]*0.47/105:0):bx+oB[0]-(b.s!=null&&s===0?ld:-ld), ty=dr?by+oy-hd[1]*0.47/68+(sK?(sK.ux*sK.ml+sK.uy*sK.mb)/68:0):tr<1?b.y+oB[1]-(ph?hd[1]*0.47/68:0):by+oB[1]; pos[s][b.s]=[hlLerp(pos[s][b.s][0],tx,wb),hlLerp(pos[s][b.s][1],ty,wb)] }
    else { if(u<0.62){ pos[s][a.s]=[hlLerp(pos[s][a.s][0],a.x,0.85*(1-tr)),hlLerp(pos[s][a.s][1],a.y,0.85*(1-tr))] }
    { const wb=SP2()?0.95*hlEase(Math.min(1,u/0.62)):0.4+0.55*tr; pos[s][b.s]=[hlLerp(pos[s][b.s][0],b.x,wb),hlLerp(pos[s][b.s][1],b.y,wb)] } }   // round 108: he moves to meet it from where he was (he jumped 40% of the way at each pass)
    /* a corner is won: both sides go to where the kick will find them while the taker walks over (the box stood empty till he was ready) */
    if(rt&&SP34()&&!spDraw.old&&a.k==="cdead"&&mv.m.c){ const c=mv.m.c, gone=(f-a.f)*msF/1000, w=hlEase(Math.min(1,gone/Math.max(4.5,(b.f-a.f)*msF/1000*0.85))); let Z=null; try{ Z=frame(null,1,1,c,0.16) }catch(e){} if(Z&&Z.att&&w>0){ const fr=q=>s?[1-q[0],1-q[1]]:q; [[s,Z.att,c.numsA],[1-s,Z.def,c.numsD]].forEach(([si,A,N])=>pos[si].forEach((q,i)=>{ if(si===s&&i===b.s)return; const j=N?N.indexOf(P.XI[si].nums[i]):i; if(j>=0&&A[j]){ const t=fr(A[j]); pos[si][i]=[hlLerp(q[0],t[0],w),hlLerp(q[1],t[1],w)] } })) } }
    // the kick-off as the laws have it: each side in its own half, the other side outside the circle, two men at the ball
    const kom=!rt||(typeof ENGINE_V!=="undefined"&&ENGINE_V<34)?null:cutB()?P.moves.find(m=>m.T[0]&&m.T[0].k==="kickoff"&&f>=m.f0&&f<m.T[0].f+8500/msF):T[0].k==="kickoff"&&k===0?mv:null; if(kom){ const K0=kom.T[0], ks=kom.side, st0=kom===mv&&k===0, w=f<=K0.f?1:1-hlEase(Math.min(1,(f-K0.f)*msF/(cutB()?8500:3200))); /* they spread out over eight seconds, as sides do (26 December 2026: in three, two men in three sprinted from the whistle) */ if(w>0){ const mate=[9,10,8,7].find(i=>i!==K0.s);
      pos=pos.map((A,si)=>A.map((q,i)=>{ if(!st0&&si===s&&(i===a.s||i===b.s))return q; if(st0&&f>K0.f&&si===s&&i===b.s&&!spDraw.oldKo){ /* the man the kick-off goes to stays with the ball: he was walked back to his kick-off place with everybody else, and it rolled on by itself for two seconds till the next man was near it (31 December 2026) */ const w1=w*(1-hlEase(Math.min(1,tr*1.8))); if(w1<0.01)return q; let X=Math.min(0.475,0.16+Math.max(0,(si===0?q[0]:1-q[0])-0.12)*0.52), Y=q[1]; if(i===mate){ X=0.488; Y=0.565 } if(si!==0)X=1-X; return [hlLerp(q[0],X,w1),hlLerp(q[1],Y,w1)] } if(si===ks&&i===K0.s)return [hlLerp(q[0],si===0?0.4945:0.5055,w),hlLerp(q[1],0.5,w)]; let X=si===0?q[0]:1-q[0], Y=q[1]; if(i===0)X=Math.min(X,0.05); else X=Math.min(0.475,0.16+Math.max(0,X-0.12)*0.52); if(si===ks&&i===mate){ X=0.488; Y=0.565 }
        else if(si!==ks&&i){ const dx=(0.5-X)*105, dy=(Y-0.5)*68, R=10.2; if(Math.hypot(dx,dy)<R)X=0.5-Math.sqrt(Math.max(0,R*R-dy*dy))/105 } if(si===0?false:true)X=1-X; return [hlLerp(q[0],X,w),hlLerp(q[1],Y,w)] })) } }
    if(rt&&SP34()&&!spDraw.old&&!real&&k+2<T.length&&T[k].k!=="kickoff"){ const n2=T[k+2]; if(n2.s!==b.s&&n2.s!==a.s&&n2.s){ const left=Math.max(0,(b.f-f)*msF/1000), w=0.7*(1-Math.min(1,left/2.8)); pos[s][n2.s]=[hlLerp(pos[s][n2.s][0],n2.x,w),hlLerp(pos[s][n2.s][1],n2.y,w)] } }   /* the next man but one is on his way */
    /* and across a change of hands: the man who has it next is already going to it (he was 18 m off when his own move began, and the ball sat alone) */
    if(rt&&SP34()&&!spDraw.old&&!real&&mv.end!=="clip"){ const nm=P.moves[P.moves.indexOf(mv)+1], n0=nm&&nm.T[0]; if(n0&&n0.s!=null&&n0.k!=="kickoff"&&!(nm.side===s&&(n0.s===a.s||n0.s===b.s))){ const left=Math.max(0,(n0.f-f)*msF/1000), q=pos[nm.side][n0.s], need=Math.max(1.2,Math.hypot((q[0]-n0.x)*105,(q[1]-n0.y)*68)/5.5), w=hlEase(1-Math.min(1,Math.max(0,left-0.25)/need)); pos[nm.side][n0.s]=[hlLerp(q[0],n0.x,w),hlLerp(q[1],n0.y,w)] } }
    if(k===T.length-2&&mv.m.by!=null&&mv.end!=="clip"&&tr>0.5&&!(real&&/^(lost|high)$/.test(mv.end))){ const o=1-s; pos[o][mv.m.by]=[hlLerp(pos[o][mv.m.by][0],b.x+oB[0],(tr-0.5)*1.6),hlLerp(pos[o][mv.m.by][1],b.y+oB[1],(tr-0.5)*1.6)] }
    // round 108: off the ball the nearest man closes the ball down (two on a press), the next covers; on it a striker
    // runs in behind when the ball's in the middle third, a full back overlaps when it's wide in theirs
    const ramp=(v,a0,a1)=>Math.max(0,Math.min(1,(v-a0)/(a1-a0)));
    if(SP2()){ const o=1-s, C=P.ctx||{ap:["",""],pl:["",""]}, near=pos[o].map((q,i)=>[i?Math.hypot((q[0]-bx)*105,(q[1]-by)*68):1e9,i]).sort((x,y)=>x[0]-y[0]);
      const press=C.ap[o]==="press"||C.pl[o]==="safe"||C.pl[o]==="push", n=press?2:1;
      const cz=ph&&!(k===0&&f<T[0].f)&&a.k!=="cdead"?ramp(s?1-bx:bx,0.76,0.88)*ramp(Math.abs(by-0.5),0.2,0.3):0;   /* 24 December 2026 (Ian: "nobody closing down at the corner flag"): out there the nearest man was 8 m off him, over 5 m seven times in ten */
      /* one man goes to it and stays with it: the job went to whoever was nearest at each picture, and two men took turns to start and stop (26 December 2026) */ if(real){ const c=spDraw.cl0, z=c&&c.d===d&&c.o===o&&Math.abs(f-c.f)*msF<600?near.find(q=>q[1]===c.i):null; if(z&&z[0]<near[0][0]+3){ near.splice(near.indexOf(z),1); near.unshift(z) } spDraw.cl0={d,o,i:near[0][1],f} }
      near.slice(0,n).forEach(([dd,i],q)=>{ const R0=Math.max(press?28:18,cz*40); if(dd>R0)return; let w=(real?(press?(q===0?0.12:0.06):0):q===0?0.62:0.36)*(1-Math.min(1,dd/40))*Math.min(1,(R0-dd)/6); const q0=pos[o][i]; let tx=bx+(q0[0]-bx)*0.12, ty=by+(q0[1]-by)*0.12;
        /* nobody is left alone on it near our goal: the nearest man gets to within a stride and a half of him, on the goal's side */ if(q===0&&ph&&!(k===0&&f<T[0].f)){ const dg=real?ramp(s?1-bx:bx,0.76,0.88):ramp(s?1-bx:bx,0.55,0.75), gx=((s?0:1)-bx)*105, gy=(0.5-by)*68, m=Math.hypot(gx,gy)||1; w=Math.max(w,(real?0.92*Math.max(dg,cz):0.55+0.42*Math.max(dg,cz))*Math.min(1,(R0-dd)/6)); tx=bx+ox+gx/m*1.6/105; ty=by+oy+gy/m*1.6/68 } pos[o][i]=[hlLerp(q0[0],tx,w),hlLerp(q0[1],ty,w)] });
      const ax=s?1-bx:bx, ay=s?1-by:by, fr=q=>s?[1-q[0],1-q[1]]:q, dir=s?-1:1, t2=(d.seg*5+f*5)*60;
      // round 108: each run fades in and out (they snapped on and off, 5-8 m in a frame)
      if(!real){ const zone=ramp(ax,0.35,0.43)*(1-ramp(ax,0.72,0.8)); [9,10].forEach(k=>{ const q=pos[s][k], ph=k===9?Math.max(0,Math.sin(t2/7)):Math.max(0,-Math.sin(t2/7)); if(q&&k!==a.s&&k!==b.s&&zone*ph>0)pos[s][k]=[q[0]+dir*0.05*(0.6+0.4*Math.sin(t2/3))*zone*ph,q[1]] }) }
      if(!real){ const wide=Math.max(ramp(0.3-ay,0,0.06),ramp(ay-0.7,0,0.06)), zone=ramp(ax,0.6,0.68)*wide, k=ay<0.5?(s?4:1):(s?1:4), q=pos[s][k]; if(q&&k!==a.s&&k!==b.s&&zone>0)pos[s][k]=[q[0]+dir*0.08*zone,q[1]] } }
    const thr=ph&&k===0&&a.k==="throw"&&tr<0.5, ty0=thr?(a.y<0.5?-0.0125:1.0125):0, thW=thr?hlEase(Math.min(1,Math.max(0,1-(T[0].f-f)*msF/1800))):0;
    pos=pos.map((A,si)=>A.map((q,i)=>thr&&si===s&&i===a.s?[q[0],hlLerp(q[1],ty0,f<T[0].f?thW:1-tr)]:[Math.max(0.01,Math.min(0.99,q[0])),Math.max(0.01,Math.min(0.99,q[1]))]));
    /* the men it is going to set off in time: this pass's man, the next one's, and whoever has it when the move is over. Each leaves when he has to, at a run, and gets there as it does (they waited for the kick and were late to one pass in seven) */
    if(ph&&spDraw.st&&spDraw.bo.st0!==undefined){ const Q=spDraw.st, gone=spDraw.bo.st0; if(gone>0&&gone<0.5&&Q.pos){ const run=(si,i,X,Y,left,cap)=>{ if(i==null||i<0||P.offSlot[si]===i&&P.offAt(si,f))return; const o=Q.pos[si][i], dx=(X-o[0])*105, dy=(Y-o[1])*68, m=Math.hypot(dx,dy); if(m<0.05){ pos[si][i]=[X,Y]; return } if(left>(cutB()?m/3.7+0.7:m/5.2+0.5))return; /* he leaves in time to run there, not to sprint */ const st=Math.min(m,cap*gone,m*gone/Math.max(gone,left)); pos[si][i]=[o[0]+dx/m*st/105,o[1]+dy/m*st/68] };
      const lead=s===0?-0.0045:0.0045; if(tr<1&&a.k!=="drib")run(s,b.s,b.x+oB[0]+lead,b.y+oB[1],(Math.max(0,a.f-f)*msF+(f<a.f?B0.L.ms:B0.tl))/1000,8.6);
      if(k+2<T.length){ const n=T[k+2], L2=spLeg(T,k+1,msF); if(n.s!==b.s&&(n.s!==a.s||tr>0.3))run(s,n.s,n.x+lead,n.y,((b.f-f)*msF+L2.ms)/1000,7.3) } else if(mv.end!=="clip"){ const nm=P.moves[P.moves.indexOf(mv)+1], n0=nm&&nm.T[0]; if(n0&&n0.s!=null&&n0.k!=="kickoff"&&!(nm.side===s&&(n0.s===a.s||n0.s===b.s)))run(nm.side,n0.s,n0.x+(n0.k==="won"?oB[0]:0),n0.y+(n0.k==="won"?oB[1]:0),Math.max(0,(n0.f-f)*msF/1000-(n0.k==="won"?0.45:0)),7.3) }
      /* and out by the corner flag the nearest of them sets off as the ball does, or as the one before it does: he gets there with it */
      { const wide=t=>{ const X=s?1-t.x:t.x; return X>0.84&&Math.abs(t.y-0.5)>0.27 }, n=T[k+2], c=b.s!=null&&wide(b)?b:n&&n.s!=null&&wide(n)?n:null; if(c&&!(k===0&&f<T[0].f)&&a.k!=="corner"&&a.k!=="cdead"&&!(mv.end==="clip"&&k>=T.length-3)){ const o=1-s, on=c===b, X=Math.max(0.01,Math.min(0.99,on?(tr>=1||a.k==="drib"?bx+ox:b.x+oB[0]):c.x)), Y=Math.max(0.01,Math.min(0.99,on?(tr>=1||a.k==="drib"?by+oy:b.y+oB[1]):c.y)), ck=mv.f0+"|"+Math.round(c.x*1e4)+"|"+Math.round(c.y*1e4); let j=spDraw.cj&&spDraw.cj[0]===ck?spDraw.cj[1]:-1; if(j<0){ let bd=1e9; Q.pos[o].forEach((q,i)=>{ if(!i||P.offSlot[o]===i&&P.offAt(o,f))return; const e=Math.hypot((q[0]-X)*105,(q[1]-Y)*68); if(e<bd){ bd=e; j=i } }); spDraw.cj=[ck,j] }
        const gx=((s?0:1)-X)*105, gy=(0.5-Y)*68, m=Math.hypot(gx,gy)||1; if(j>0)run(o,j,X+gx/m*1.35/105,Y+gy/m*1.35/68,0.05,8.2*spPace(P,g,o,j)) } }
      /* and the man who will foul him, take it off him or put it behind is there when it happens (one foul in three had nobody near) */
      if(mv.m.by!=null&&mv.end!=="clip"&&T.length>1){ const kz=T.length-2, e=T[kz+1], Lz=spLeg(T,kz,msF), left=(k===kz&&f>=a.f?B0.tl||0:Math.max(0,T[kz].f-f)*msF+Lz.ms)/1000, on=k===kz, w=e.s===b.s&&on, ex=Math.max(0.01,Math.min(0.99,e.x+(on?oB[0]:0))), ey=Math.max(0.01,Math.min(0.99,e.y+(on?oB[1]:0))), q=Q.pos[1-s][mv.m.by], vx=(q[0]-ex)*105, vy=(q[1]-ey)*68, vm=Math.hypot(vx,vy)||1; run(1-s,mv.m.by,ex+vx/vm*0.7/105,ey+vy/vm*0.7/68,left,8.4) } } }
    if(ph&&!(k===0&&f<T[0].f&&T[0].k==="corner")&&!/^(corner|cdead|throw)$/.test(a.k)&&!(k>0&&T[k-1].k==="corner")){ const X=q=>s?1-q:q, o=1-s, D=(spDraw.st&&spDraw.st.d===d&&spDraw.st.pos||pos)[o].map(q=>X(q[0])).sort((m,n)=>n-m), line=Math.max(0.5,D[1],X(bx)), fl=mv.end==="off"&&k>=T.length-2; if(fl){ const O=spDraw.ofl; if(!O||O.m!==mv||tr<=0){ const me=spDraw.st&&spDraw.st.d===d&&spDraw.st.pos?spDraw.st.pos[s][b.s]:null; spDraw.ofl={m:mv,x:X(line),g:me?(X(me[0])-line)*105:-9} } }   /* where the last man was when the ball was played: the line that is drawn once the flag is up */
      pos[s]=pos[s].map((q,i)=>{ if(!i||i===a.s||i===b.s&&(tr>0||a.k==="drib")||P.offSlot[s]===i&&P.offAt(s,f))return q; if(fl){ return i===b.s?[X(Math.max(X(q[0]),line+1.1/105)),q[1]]:q } return X(q[0])>line-0.5/105?[X(line-0.5/105),q[1]]:q });
      /* the man who will be flagged has gone too soon: over the moves before it he drifts in behind, and the back line steps up on him */
      if(mv.end==="off"&&k>=T.length-5&&k<T.length-1){ const z=T[T.length-1], j=z.s, F0=T[Math.max(0,T.length-5)].f, F1=T[T.length-2].f, w=hlEase(Math.max(0,Math.min(1,(f-F0)/Math.max(1e-6,(F1-F0)*0.8)))); if(j!=null&&j!==a.s&&w>0&&pos[s][j]){ const me=X(pos[s][j][0]), gx=hlLerp(me,Math.max(X(bx)+1.4/105,Math.min(0.93,X(z.x))),w); pos[s][j]=[X(gx),pos[s][j][1]]; const mx=Math.max(X(bx)+0.2/105,gx-1.2/105); pos[o]=pos[o].map((q,i)=>{ if(!i||P.offSlot[o]===i&&P.offAt(o,f))return q; const v=X(q[0]); return v>mx?[X(hlLerp(v,Math.max(mx,v-16/105),w)),q[1]]:q }) } } }
    if(ph&&spDraw.bo.sk&&!spDraw.old){ const K=spDraw.bo.sk, o=1-s, B=[bx+ox,by+oy], q=pos[o][K.j], g1=K.lft>0?0.3+Math.min(2.2,K.lft*2.4):0, w=K.lft>0?1:Math.max(0,1+K.lft/0.9);
      /* in front of him on the way he is going, then where he was beaten, then after him */
      const fx=K.lft>0?B[0]+(K.ux*(g1+0.5)-K.uy*-K.sd*0.45)/105:K.at?K.at[0]:B[0], fy=K.lft>0?B[1]+(K.uy*(g1+0.5)+K.ux*-K.sd*0.45)/68:K.at?K.at[1]:B[1]; if(K.lft>0)K.at=[fx,fy]; const cx=B[0]-K.ux*2.4/105, cy=B[1]-K.uy*2.4/68; pos[o][K.j]=[hlLerp(cx,fx,w),hlLerp(cy,fy,w)] }
    /* 24 December 2026 (Ian: shoulder barges): a man running with it and the one who has caught him go shoulder to shoulder for a second: the chaser is brought alongside, and which of them is moved off his line is their strength.
       One chase in three, and the ball stays where the play has it */
    if(ph&&cutB()&&!spDraw.bo.sk&&spDraw.st&&spDraw.st.d===d&&spDraw.st.vel&&spDraw.bo.br===undefined&&(tr>=1||a.k==="drib")&&!(k===0&&f<T[0].f)&&b.s!=null){ const o=1-s, me=spDraw.st.pos[s][b.s], mv0=spDraw.st.vel[s][b.s], sp=Math.hypot(mv0[0],mv0[1]), left=(b.f>f?(b.f-f):0)*msF/1000;
      if(sp>2.6&&left>1.1){ let j=-1, bd=2.6; spDraw.st.pos[o].forEach((q,i)=>{ if(!i||P.offSlot[o]===i&&P.offAt(o,f))return; const v=spDraw.st.vel[o][i], e=Math.hypot((q[0]-me[0])*105,(q[1]-me[1])*68); if(e<bd&&(v[0]*mv0[0]+v[1]*mv0[1])>0.35*sp*Math.hypot(v[0],v[1])&&Math.hypot(v[0],v[1])>1.8){ bd=e; j=i } });
        if(j>0){ const key="brg|"+d.seg+"|"+Math.round(a.f*1e5)+"|"+k; if((strHash(key)>>>0)%100<22){ const q=spDraw.st.pos[o][j], c=mv0[0]*(q[1]-me[1])*68-mv0[1]*(q[0]-me[0])*105; let ds=0; try{ const st=(si,i)=>{ const id=P.XI[si].idx&&P.XI[si].idx[i], R=SEA.roster[si?g.away:g.home], z=id>=0&&R&&R[id]?attrOf(R[id]):null; return z&&z.str!=null?z.str:55 }; ds=st(s,b.s)-st(o,j) }catch(e){} spDraw.bo.br={key,j,i:b.s,sd:c>=0?1:-1,f0:f,ds:Math.max(-1,Math.min(1,ds/25))} } else spDraw.bo.br=null } } }
    { const Z=ph&&spDraw.bo.br; if(Z){ const t=(f-Z.f0)*msF/1000, o=1-s, V=spDraw.st&&spDraw.st.vel&&spDraw.st.vel[s][Z.i], sp=V?Math.hypot(V[0],V[1]):0; Z.t=t; if(t>=0&&t<1.35&&sp>1.4&&b.s===Z.i){ const w=t<0.4?hlEase(t/0.4):t>1?1-hlEase((t-1)/0.35):1, ux=V[0]/sp, uy=V[1]/sp, me=pos[s][Z.i], gap=0.8+0.5*Math.max(0,Z.ds)*Math.max(0,Math.min(1,(t-0.6)/0.4)), q=pos[o][Z.j]; pos[o][Z.j]=[hlLerp(q[0],me[0]+(-uy*Z.sd*gap-ux*0.12)/105,w),hlLerp(q[1],me[1]+(ux*Z.sd*gap-uy*0.12)/68,w)] } else if(t>1.35)Z.dn=1 } }
    // round 108: nobody outruns his legs. Frame to frame each man covers at most what a sprint allows on this clock
    // (a man the shape wanted 40 m away jumped there in a frame: 551 steps over 8 m in a match, 0.3% of them); the man
    // the ball is going to gets a little more. Seeking (a rewatch, a reload) starts afresh.
    if(SP2()){ const Q=spDraw.st, di=(L.drives||[]).indexOf(d); let df=-1;
      if(Q&&Q.rk!==hlRk())df=-1; else if(Q&&Q.d===d&&f>=Q.f)df=f-Q.f; else if(Q&&Q.di===di-1&&Q.f>0.97&&f<0.03&&d.seg!==9)df=f+1-Q.f;
      let nCl=0, lagM=0; const want=pos.map(A=>A.map(q=>q.slice())), /* after a goal the picture has been to the net, the replay and the celebration: when it is back they are in their places for the kick-off, not running to them (26 December 2026) */ nko=ph&&cutB()&&T[0].k==="kickoff"&&k===0&&f<T[0].f&&Q&&Q.kod!==mv&&P.moves.indexOf(mv)>0&&P.moves[P.moves.indexOf(mv)-1].end==="clip"&&(f-mv.f0)*msF>900, kept=df>=0&&df<0.02&&!nko; if(kept){ const lim=rt?(SP34()&&!spDraw.old?7.3:SP_VRUN)*df*msF/1000:SP_VMAX*df; pos=pos.map((A,si)=>A.map((q,i)=>{ const o=Q.pos[si][i], dx=(q[0]-o[0])*105, dy=(q[1]-o[1])*68, m=Math.hypot(dx,dy), L2=lim*(ph?Math.min(si===s&&(i===b.s||i===a.s)?1:2,spPace(P,g,si,i)):1)*(si===s&&(i===b.s||i===a.s)?(ph&&i===a.s&&a.s!==b.s&&f>a.f&&!(T[k+2]&&T[k+2].s===a.s)?0.72:rt?SP34()&&!spDraw.old?1.2:1.55:2.2):1)*(i===0?0.7:1);
        const far=m>L2&&m>0; if(far){ nCl++; lagM+=m-L2 } const dt=df*msF/1000, VV=Q.vel, rc=si===s&&i===b.s&&a.s!==b.s&&tr<1&&f>=a.f&&B0&&B0.tl!=null, on=si===s&&(i===b.s&&!rc||i===a.s&&(tr<0.1||a.s===b.s))||i===0;
        if(!VV||!ph||on){ const r=far?[o[0]+dx*L2/m/105,o[1]+dy*L2/m/68]:q; if(VV&&dt>0){ const vx=(r[0]-o[0])*105/dt, vy=(r[1]-o[1])*68/dt, vm=Math.max(1,Math.hypot(vx,vy)/8); VV[si][i]=[vx/vm,vy/vm,0,0] } return r }
        const O=[o[0]*105,o[1]*68]; if(rc){ const r=hlArrive(O,VV[si][i],[(b.x+oB[0]+(s===0?-0.0045:0.0045))*105,(b.y+oB[1])*68],B0.tl/1000,dt,8.8,14); return [r[0]/105,r[1]/68] }
        const w0=Q.want&&Q.want[si][i], r=hlFollow(O,VV[si][i],[q[0]*105,q[1]*68],w0?[w0[0]*105,w0[1]*68]:null,dt,(!cutB()?7.3:Math.min(7.3,Math.max(5.4+Math.max(0,Math.min(1.4,(m-18)/8)),w0?Math.hypot(q[0]-w0[0],(q[1]-w0[1])*68/105)*105/Math.max(dt,0.001)+0.6:0)))*spPace(P,g,si,i) /* a man out of his place gets back to it at a run, not a sprint, unless it is the length of the pitch or his place is moving that fast itself */,7); return [r[0]/105,r[1]/68] })) }
      pos=pos.map((A,si)=>A.map((q,i)=>[Math.max(0.005,Math.min(0.995,q[0])),thr&&si===s&&i===a.s?Math.max(-0.014,Math.min(1.014,q[1])):Math.max(0.005,Math.min(0.995,q[1]))]));
      spDraw.st={rk:hlRk(),d,di,f,kod:nko?mv:Q&&Q.kod,at:mNow(),pos:pos.map(A=>A.map(q=>q.slice())),want,vel:kept&&Q.vel||pos.map(A=>A.map(()=>[0,0,0,0]))}; spDraw.cl={nCl,lagM} }
    spDraw.pos=pos; spDraw.dbg={mi:P.moves.indexOf(mv),k,as:a.s,bs:b.s,s:mv.side,tr,u,bx,by,cl:spDraw.cl,ball:[bx+ox,by+oy],gl:ph?spDraw.bo.gl:null,br:ph&&spDraw.bo.br&&!spDraw.bo.br.dn?spDraw.bo.br:null,nx:ph?spDraw.bo.nx:null,sk:ph&&spDraw.bo.sk||null,skw:ph&&spDraw.bo.skw||null};   // for test/sc-motion.js
    const kits=hlKits(g.home,g.away), r=Math.max(5,W/80), gks=hlFar(["#E8F56B","#C9A0FF","#F2F2F2","#FF9F43","#7CF2D0","#111318"],[kits[0].fill,kits[1].fill]);
    const [qx,qy]=toS(bx+ox,by+oy);
    /* the ball is dead and the restart is seconds away (they are known): the picture goes to the man who will take it, the
       keeper or a manager, and is back on the pitch well before he does. By the move's hash; the 3D view alone */
    const sur9=n=>String(n||"").split(" ").slice(-1)[0]; let star=null;
    /* a goal that is looked at and given (30 December 2026): the video room had only ever ruled one out, so a finger to the ear said the goal was gone. One in eight is checked before the restart, and stands */
    let VS=-1; if(rt&&M3.rec&&k===0&&f<T[0].f&&T[0].k==="kickoff"&&!spDraw.old){ const mi=P.moves.indexOf(mv), pv=P.moves[mi-1], c9=pv&&pv.end==="clip"&&pv.m&&pv.m.c; if(c9&&c9.kind==="goal"&&c9.how!=="dis"&&!c9.pen&&m3RxPick("vok|"+g.home+"|"+(c9.m||0)+"|"+(c9.nm||""),8)===0){ VS=m3Stop("vok|"+d.seg+"|"+mi,6400); if(VS>=0){ const y=m3RxPick("vwy|"+(c9.m||0)+"|"+(c9.nm||""),3); const sg={k:VS<4.1?"ear":"pt",t:VS<4.1?VS:VS-4.1,t0:0.2,t1:VS<4.1?3.7:1.9,id:"vok"+d.seg+"|"+mi}; m3Hint({cut:"ref",rsg:sg,rpu:Math.PI/2,sig:{k:sg.k,t:VS<4.1?VS:VS-4.1,t0:0.2,t1:VS<4.1?3.7:1.7,d2:(s===0)===!h2?1:-1,id:"vok"+d.seg+"|"+mi,a:VS<4.1?"Checking the goal":"Goal stands",b:VS<4.1?["Possible offside","Possible foul in the build-up","Possible handball"][y]:"Check complete",ink:"#F2D24B"}}) } } }
    if(VS<0&&!(SB&&sbN)&&rt&&k===0&&f<T[0].f&&/^(kickoff|throw|gk|free|corner)$/.test(T[0].k)){ const A=hlEvSec(d), gone=(f-mv.f0)*A, rem=(T[0].f-f)*A, mi=P.moves.indexOf(mv), h=(strHash("scut|"+g.home+"|"+d.seg+"|"+mi)>>>0)%6, pv=P.moves[mi-1];
      const nm9=pv&&pv.end==="clip"&&pv.m&&pv.m.c&&/^(miss|save)$/.test(pv.m.c.kind); if(mi>0&&(nm9?gone>0.08&&rem>0.75:gone>(T[0].k==="kickoff"&&pv&&pv.end==="clip"&&cutB()?0.02:0.7)&&rem>1.5)&&gone<(pv&&pv.end==="card"&&pv.m&&pv.m.by>0?4.7:3.4)){ const ko=T[0].k==="kickoff", bk=pv&&pv.end==="card"&&pv.m&&pv.m.by>0, bs=!bk&&(h===5||ko); m3Hint({cut:bk?"ref":bs?"boss":"man",side:ko?1-s:h===4?s:1-s}); const fl=!bk&&!ko&&pv&&pv.end==="foul"&&pv.m&&pv.m.by>0, ms=!bk&&!ko&&pv&&pv.end==="clip"&&pv.m&&pv.m.c&&(pv.m.c.kind==="miss"||pv.m.c.kind==="save")&&!pv.m.c.so;
        /* 24 December 2026 (Ian): the man who gave the foul away and what he makes of it, and the man who missed, with his head in his hands */
        if(fl||ms){ const c9=ms?pv.m.c:null, q=fl?pv.m.by:Math.max(1,P.XI[pv.side].nm.findIndex((v,i)=>i&&v&&c9.nm&&sur9(v)===c9.nm)); star=[fl?1-s:pv.side,q,fl?((strHash("flr|"+d.seg+"|"+mi)>>>0)%3?1:2):3]; m3Hint({cut:"man",side:star[0],why:fl?`Foul on ${spWho(P.XI[pv.side],pv.T[pv.T.length-1].s)}`:c9.kind==="save"?"Denied by the keeper":c9.how==="post"?"Off the woodwork":c9.how==="blocked"?"Blocked on the line":c9.how==="over"?"Over the bar":c9.how==="dis"?"Offside, no goal":"Wide of the post"}) }
        else if(bk)star=[1-s,pv.m.by,1]; else if(!bs)star=[s,a.s];
        /* a side seeing it out: the picture is on the man who is taking his time, or on the manager who is waiting for him to get on with it */
        if(T._tw>0&&!bk&&!ko){ const m9=(strHash("tw|"+d.seg+"|"+mi)>>>0)%3===0; star=m9?null:[s,a.s,2]; if(m9)m3Rx(1-s,"watch",gone-0.7,"Wants them to get on with it"); else m3Hint({cut:"man",side:s,why:"In no hurry"}) }
        /* 28 December 2026 (Ian, 78): or on the manager, and what he makes of what has just happened */
        else if(pv&&typeof m3Rx==="function"&&!spDraw.old){ const k9=g.home+"|"+d.seg+"|"+mi, z=n=>m3RxPick(k9,n), on=(si,k,at,why)=>{ if(m3Rx(si,k,gone-at,why))star=null };
          if(ko&&pv.end==="clip"){ const n=z(5); if(n<3)on(1-s,n===2?"clap":"fist",0.02); else on(s,n===3?"head":"turn",0.02) }
          else if(bk){ if(gone>2.2&&z(2)===0)on(1-s,"rail",2.2,"Not happy with the card"); else if(gone>=3.4){ star=null; if(M3.hint)delete M3.hint.cut } }
          else if(fl){ const n=z(5); if(n===0)on(1-s,"whyo",0.7,"Can't believe that was given"); else if(n===1)on(s,"rail",0.7,"Wants a card for it") }
          else if(ms){ if(z(3)===0)on(pv.side,z(7)%2?"head":"turn",0.08,M3.hint.why) }
          else if(pv.end==="off"){ if(z(3)===0)on(pv.side,"whyo",0.7,"Sure he was onside") }
          else if(bs)on(1-s,"shout",0.7) } } }
    /* a restart as the laws have it, for the 3D view alone (the play's own places don't move): ten yards for a free kick or a
       corner, a wall when it's near enough to shoot, the throw from behind the head, and the man who made the foul told so */
    const cut3=typeof M3!=="undefined"&&M3.rec&&rt, A3=cut3?hlEvSec(d):0, cd3=cut3&&!spDraw.oldTk&&a.k==="cdead"&&b!==a&&!(k===0&&f<T[0].f) /* the wait at the flag before a corner the highlight shows: nobody kept his distance there (29 December 2026: a defender 4.1 m from the taker) */, to3=cut3&&!spDraw.oldTk&&b.k==="cdead", D3=cd3?a:to3?b:T[0], dead=cd3||to3?"corner":cut3&&k===0&&/^(throw|free|corner)$/.test(T[0].k)?T[0].k:null, rem3=cd3?(Math.max(b.f,mv.f1)-f)*A3:to3?9:dead?(T[0].f-f)*A3:0, wall3={}; let pos3=pos;
    if(dead&&rem3>-1.4){ const o=1-s, w=hlEase(Math.min(1,Math.max(0,cd3?1:to3?tr:(f-mv.f0)*A3/2.4)))*(rem3>-0.35?1:1-hlEase(Math.min(1,(-rem3-0.35)/1))), X0=D3.x, Y0=D3.y, gx=s?0:1, dx=(gx-X0)*105, dy=(0.5-Y0)*68, D=Math.hypot(dx,dy)||1, R=dead==="throw"?2.4:dead==="corner"?9.9:9.3; pos3=[pos[0].slice(),pos[1].slice()];
      if(dead==="free"&&D<33&&Math.abs(dx)>7){ const n=D<21?5:D<27?4:3, ux=dx/D, uy=dy/D; pos[o].map((q,i)=>[i?Math.hypot((q[0]-X0)*105-ux*R,(q[1]-Y0)*68-uy*R):1e9,i]).sort((a,b)=>a[0]-b[0]).slice(0,n).map(q=>q[1]).sort((a,b)=>-uy*(pos[o][a][0]-pos[o][b][0])*105+ux*(pos[o][a][1]-pos[o][b][1])*68).forEach((i,j)=>{ const l=(j-(n-1)/2)*0.82, q=pos[o][i]; wall3[i]=1; pos3[o][i]=[hlLerp(q[0],X0+(ux*R-uy*l)/105,w),hlLerp(q[1],Y0+(uy*R+ux*l)/68,w)] }) }
      pos3[o]=pos3[o].map((q,i)=>{ if(!i||wall3[i])return q; const ax=(q[0]-X0)*105, ay=(q[1]-Y0)*68, m=Math.hypot(ax,ay); if(m>=R)return q; const nx=m>0.3?ax/m:dx/D, ny=m>0.3?ay/m:dy/D; return [Math.max(0.01,Math.min(0.99,hlLerp(q[0],X0+nx*R/105,w))),Math.max(0.01,Math.min(0.99,hlLerp(q[1],Y0+ny*R/68,w)))] }) }
    /* the man who takes it stands behind the ball and looks at the pitch (Ian, 27 December 2026: "a totally weird position for a corner with his back to everyone and facing the fans"). He stood on the pitch side of it and looked at the ball: measured in three
       matches, every corner taker was 100 to 179 degrees off facing the pitch, for up to 13 seconds. Two steps back, then up to it as he takes it */
    if(cut3&&!spDraw.oldTk){ const wt=k===0&&f<T[0].f+0.9/A3&&/^(free|corner|gk)$/.test(T[0].k)?T[0]:a.k==="cdead"&&b!==a?a:null; if(wt){ const left=(wt===a&&a.k==="cdead"?Math.max(b.f,mv.f1)-f:T[0].f-f)*A3, X=wt.x, Y=wt.y; let i=-1, bd=4.5; pos3[s].forEach((q,j)=>{ if(P.offSlot[s]===j&&P.offAt(s,f))return; const e=Math.hypot((q[0]-X)*105,(q[1]-Y)*68); if(e<bd){ bd=e; i=j } });
      if(i>=0){ const up=s?-1:1, gX=s?0:1, D0=Math.hypot((gX-X)*105,(0.5-Y)*68), to=wt.k==="corner"||wt.k==="cdead"?[gX-up*7/105,0.5]:wt.k==="free"&&D0<33?[gX,0.5]:T[1]?[T[1].x,T[1].y]:[X+up*0.2,0.5]; let dx=(to[0]-X)*105, dy=(to[1]-Y)*68; if(wt.k==="gk"&&dx*up<4)dx=4*up; const m=Math.hypot(dx,dy)||1, w=(1-hlEase(Math.max(0,Math.min(1,(bd-1.2)/3.3))))*(left<0?1-hlEase(Math.min(1,-left/0.9)):1), r=hlLerp(0.45,2.1,hlEase(Math.max(0,Math.min(1,(left-0.1)/1.1)))), q=pos3[s][i]; if(pos3===pos)pos3=[pos[0].slice(),pos[1].slice()];
        pos3[s][i]=[hlLerp(q[0],X-dx/m*r/105,w),hlLerp(q[1],Y-dy/m*r/68,w)] } } }
    /* the ball is about to be headed: the nearest man on the other side goes up with him */
    /* 31 December 2026 (Ian: "Not seeing players challenge for headers in midfield enough with long balls ... they both jump and go up for a header"): he only went up if he happened to be within two metres. He sees where it is coming down, gets there, and they both go for it */
    if(cut3&&ph&&!spDraw.oldAr){ const now=HLK.now/1000, key=d.seg+"|"+Math.round(mv.f0*1e5)+"|"+k; let Q=spDraw.cth; if(b.s>0&&b!==a&&B0.L.on==="head"&&tr<1&&f>=a.f&&!(Q&&Q.key===key)&&!(Q&&Q.rel==null&&now-Q.t<3)){ const fl=B0.L.ms/1000; let bd=Math.min(9,5.2*fl*0.75+1), j=-1; pos[1-s].forEach((q,i)=>{ if(!i||P.offAt(1-s,f)&&P.offSlot[1-s]===i)return; const e=Math.hypot((q[0]-b.x)*105,(q[1]-b.y)*68); if(e<bd){ bd=e; j=i } }); const up=s?1:-1; Q=spDraw.cth=j>0?{key,t:now,s:1-s,j,x:b.x-up*0.55/105,y:b.y+(pos[1-s][j][1]<b.y?-0.6:0.6)/68,rel:null}:Q }
      if(Q&&Q.key&&Q.t<=now){ if(Q.rel==null&&(Q.key!==key||tr>=1))Q.rel=now; const w=Q.rel==null?hlEase(m3ck((tr-0.12)/0.78,0,1)):1-hlEase(m3ck((now-Q.rel-0.25)/1.2,0,1)); if(w>0&&(Q.rel!=null||Q.key===key)){ if(pos3===pos)pos3=[pos[0].slice(),pos[1].slice()]; const q=pos3[Q.s][Q.j]; pos3[Q.s][Q.j]=[hlLerp(q[0],Q.x,w),hlLerp(q[1],Q.y,w)] } } }
    let air3=null; if(cut3&&ph&&b.s!=null&&tr>(spDraw.oldAr?0.9:0.98)&&tr<1.01){ const L=B0.L, up=L.on==="head"||T._duel&&k===T.length-2; if(up){ let bd=2.1, j=-1; pos3[1-s].forEach((q,i)=>{ if(!i)return; const e=Math.hypot((q[0]-bx-ox)*105,(q[1]-by-oy)*68); if(e<bd){ bd=e; j=i } }); if(j>0)air3={j,key:d.seg+"|"+Math.round(mv.f0*1e5)+"|"+k} } }
    /* the moment after a near miss: he and the men who were waiting for it have their heads in their hands */
    let rue3=null; if(cut3&&k===0&&f<T[0].f){ const pv=P.moves[P.moves.indexOf(mv)-1], c=pv&&pv.end==="clip"&&pv.m&&pv.m.c; if(c&&/^(miss|save)$/.test(c.kind)&&!c.so&&(f-mv.f0)*A3<2.8)rue3={s:pv.side,i:Math.max(1,P.XI[pv.side].nm.findIndex((v,i)=>i&&v&&c.nm&&sur9(v)===c.nm))} }
    /* the dummy (30 December 2026): a ball along the ground that passes a team-mate on its way. He comes across as if it were his, steps over it, and lets it run to the man behind him */
    const KG=ph&&!spDraw.old?spDraw.bo:null, KIN=KG&&KG.ki&&KG.k===k?{key:KG.mk,t:tr<1?-(B0.tl||0)/1000:(f-a.f)*msF/1000-B0.L.ms/1000}:null;
    let DMY=null; if(cut3&&ph&&!spDraw.old){ let Q=spDraw.dmy; const key=d.seg+"|"+Math.round(mv.f0*1e5)+"|"+k; if(a.k==="pass"&&a.s!==b.s&&b.s>0&&f>=a.f&&tr<0.22&&!(Q&&Q.key===key)&&!(Q&&Q.mv===mv&&(f-Q.f)*msF/1000<Q.t+1.4)){ const L=B0.L, dx=(b.x-B0.A.x)*105, dy=(b.y-B0.A.y)*68, D=Math.hypot(dx,dy), T0=L.ms/1000; Q=spDraw.dmy={key,mv,i:-1,f:a.f,t:0}; if(!L.air&&D>13&&(s?-dx:dx)>-3&&(s?1-b.x:b.x)>0.52&&(strHash("dmy|"+key)>>>0)%100<SC_DMY){ let bd=9; pos[s].forEach((q,i)=>{ if(!i||i===a.s||i===b.s||P.offAt(s,f)&&P.offSlot[s]===i)return; const x9=(q[0]-B0.A.x)*105, y9=(q[1]-B0.A.y)*68, p=(x9*dx+y9*dy)/(D*D), e=Math.abs(x9*dy-y9*dx)/D; if(p>0.38&&p<0.8&&e<Math.min(bd,4.6*0.84*p*T0)){ bd=e; Object.assign(Q,{i,p,t:0.84*p*T0,X:B0.A.x+dx*p/105+0.3*dy/D/105,Y:B0.A.y+dy*p/68-0.3*dx/D/68,sd:(strHash("dms|"+key)>>>0)%2?1:-1}) } }) } }
      Q=spDraw.dmy; if(Q&&Q.mv===mv&&Q.i>=0){ const e=(f-Q.f)*msF/1000; if(e>=0&&e<Q.t+1.5){ const w=e<Q.t?hlEase(Math.min(1,e/Math.max(0.3,Q.t*0.92))):1-hlEase((e-Q.t)/1.5), q=pos3[s][Q.i]; if(pos3===pos)pos3=[pos[0].slice(),pos[1].slice()]; pos3[s][Q.i]=[hlLerp(q[0],Q.X,w),hlLerp(q[1],Q.Y,w)]; DMY={i:Q.i,e:e-Q.t,sd:Q.sd,key:Q.key} } } }
    /* a change, seen where it happens (30 December 2026: it was a line of text). The fourth official's board goes up on the halfway line, the man coming off jogs over, a slap of the hands, and the other one runs on */
    let SBS=null; if(cut3&&!spDraw.old&&sbN&&SP34()){ const sb=(d.ev||[]).filter(e=>e.k==="sub"&&e.pin&&e.pout), e=sb.find(e=>P.XI[e.side==="away"?1:0].nm.some(n=>n&&sur9(n)===sur9(e.pin))); if(e){ const si=e.side==="away"?1:0, R=(SEA.roster&&SEA.roster[si?g.away:g.home])||[], tm9=si?g.away:g.home, no=n=>{ const i=R.findIndex(p=>p&&p.n===n); return i>=0?shirtNo(tm9,i):null }, a9=no(e.pout), b9=no(e.pin), more=sb.filter(z=>z!==e&&z.side===e.side).length, st=a9!=null&&b9!=null?m3Stop("sub|"+d.seg+"|"+(d.f0||0),4700):-1;
      if(st>=0){ const w=M3.world, Z=w.C.wid/2, u=Math.min(1,st/2.75), ex=v=>1-Math.pow(1-v,1.35), go=Math.max(0,st-3.15), PX=(X,Y)=>[X/w.mx+w.W/2,(Y+w.oz)/w.my]; SBS={si,e,st,a9,b9,O:st<3.15?[-8.2+8.55*ex(u),-Z+5.4-4.95*ex(u)]:[0.35+0.5*Math.min(1,go*1.6),-Z+0.45-Math.min(1.9,go*2.1)],I:st<3.15?[0.95,-Z-0.55*(1-hlEase(Math.min(1,Math.max(0,(st-2.2)/0.6))))+0.05]:[0.95+go*go*1.1,-Z+0.05+2.3*go*Math.min(1.7,0.5+go)],PX};
        m3Hint({cut:"sub",sb:{t:st,o:a9,i:b9,s:si,on:`${e.pin} on`,off:`for ${e.pout}${more?`, and ${more} more change${more>1?"s":""}`:""}`,ink:kits[si].fill},cutk:"sb"+d.seg}) } } }
    [0,1].forEach(si=>{ const X=P.XI[si], kt=kits[si], gk=hlKit("",gks[si]);
      // round 121 (Ian: substitutions shown on the pitch): as the stretch opens, the man coming on walks from the halfway
      // touchline to his place and the man he replaces walks off at the nearest touchline (drawn only: the play's own positions don't move)
      const SW=SP34()&&fS>=0&&fS<0.14?(d.ev||[]).filter(e=>e.k==="sub"&&e.pin&&(e.side==="away"?1:0)===si):[], sur=n=>String(n||"").split(" ").slice(-1)[0], wk=hlEase(Math.min(1,fS/0.14)), [tx,ty]=toS(0.5,h2?-0.02:1.02);
      pos[si].forEach((p,i)=>{ if(i===P.offSlot[si]&&P.offAt(si,f))return; let [px,py]=toS(pos3[si][i][0],pos3[si][i][1]); const on=si===s&&(i===b.s&&tr>=1||i===a.s&&tr<1);
        const sw=SW.find(e=>X.nm[i]&&sur(X.nm[i])===sur(e.pin)); if(sw&&SBS&&SBS.e===sw){ const q=SBS, sl=q.st>2.72&&q.st<3.3?hlEase(Math.min(1,(q.st-2.72)/0.2,(3.3-q.st)/0.18)):0, A=q.PX(q.O[0],q.O[1]), B=q.PX(q.I[0],q.I[1]); hlPlayer(x,A[0],A[1],r,kt,{num:q.a9,dir:0}); if(sl)m3Pose("palm",Math.atan2(q.I[1]-q.O[1],q.I[0]-q.O[0]),sl); hlPlayer(x,B[0],B[1],r,kt,{num:q.b9,dir:Math.PI/2}); if(sl)m3Pose("palm",Math.atan2(q.O[1]-q.I[1],q.O[0]-q.I[0]),sl); return } if(sw){ const [gx,gy]=toS(p[0],p[1]<0.5?-0.02:1.02); hlPlayer(x,hlLerp(px,gx,wk),hlLerp(py,gy,wk),r,kt,{alpha:0.55*(1-wk*0.6),sub:sur(sw.pout)}); px=hlLerp(tx,px,wk); py=hlLerp(ty,py,wk) }
        /* 30 December 2026: the man the picture stops on (booked, or off after a foul or a miss) stands where he is: the play was already taking him to his next place, so he ran twenty metres with his arms out
           and the referee slid along beside him. He is at his place again when the picture goes back to the pitch */
        if(M3.rec&&star&&star[2]&&star[0]===si&&star[1]===i&&!spDraw.oldSt){ const k9=d.seg+"|"+mv.f0+"|"+si+"|"+i; if(!spDraw.st9||spDraw.st9.k!==k9)spDraw.st9={k:k9,x:px/W,y:py/H}; px=spDraw.st9.x*W; py=spDraw.st9.y*H }
        hlPlayer(x,px,py,r,i?kt:gk,Object.assign({num:X.nums[i],dir:Math.atan2(qy-py,qx-px)},X.nm[i]&&(W>=520||on)?{sub:X.nm[i]}:{},on?{hot:true}:{}));
        if(star&&star[0]===si&&star[1]===i){ m3CutTo(); if(star[2])m3Pose(star[2]===1?"plead":star[2]===2?"hips":"rue",1) }
        if(cut3&&ph&&si===s&&i===b.s&&tr>=1&&/^(chest|thigh)$/.test(B0.L.on))m3Ev(B0.L.on,"stk|"+d.seg+"|"+mv.f0+"|"+k);
        if(cut3&&ph&&si===s&&i===a.s&&f>=a.f&&(f-a.f)*msF<400&&(k?T._lg.a[k-1]&&T._lg.a[k-1].on==="head":0))m3Ev("head","stk|"+d.seg+"|"+mv.f0+"|"+(k-1));
        if(KIN&&si===s&&i===b.s&&KIN.t>-0.34&&KIN.t<0.1)m3Ev("slide","kin|"+KIN.key);
        if(DMY&&si===s&&i===DMY.i&&DMY.e>-0.3&&DMY.e<0.3)m3Ev("skill","dmy|step|"+DMY.sd+"|"+DMY.key);
        if(cut3&&air3&&si!==s&&i===air3.j)m3Ev("leap","shc|"+air3.key);
        if(cut3&&ph&&spDraw.bo.br&&!spDraw.bo.br.dn){ const Z=spDraw.bo.br; if(Z.t>0.26&&Z.t<0.6&&(si===s&&i===Z.i||si!==s&&i===Z.j))m3Ev("barge",Z.key+"|"+((si===s?1:-1)*Z.ds).toFixed(2)) }
        if(cut3&&rue3&&i&&!(star&&star[0]===si&&star[1]===i)&&!dead){ const hq=(strHash("ru|"+d.seg+"|"+mv.f0+"|"+si+"|"+i)>>>0)%10, ax=si?1-p[0]:p[0]; if(si===rue3.s&&(i===rue3.i||ax>0.72&&hq<5))m3Pose(hq%2||i===rue3.i?"rue":"hips",1); else if(si!==rue3.s&&ax<0.25&&hq<2)m3Pose("hips",1) }
        if(cut3&&ph&&si===s&&i===a.s&&k===0&&T._hz&&f<a.f)m3Ev("head","shz|"+d.seg+"|"+mv.f0); if(cut3&&ph&&T._duel&&k===T.length-2&&si===s&&i===b.s&&tr>(spDraw.oldAr?0.93:0.985))m3Ev("leap","shd|"+d.seg+"|"+mv.f0);
        if(cut3){ if(dead==="throw"&&si===s&&i===a.s&&rem3>-0.6)m3Pose("throwin",rem3); else if(wall3[i]&&si!==s&&rem3<2.6&&rem3>-0.7)m3Pose("wall",rem3);
          if(k===T.length-2&&(mv.end==="foul"||mv.end==="card")&&tr>=0.97){ if(si===s&&i===b.s&&spFoul(P,mv)[0]!=="hand")m3Ev("fall","sfl|"+d.seg+"|"+mv.f0) }
          { const Q=spDraw.ap9, now=HLK.now/1000; if(k===T.length-2&&tr>=0.97&&si===s&&i===b.s&&spApp(P,mv)&&!(Q&&Q.mv===mv))spDraw.ap9={mv,t:now+0.4,s,i,key:d.seg+"|"+mv.f0}; const q9=spDraw.ap9; if(q9&&si===q9.s&&i===q9.i&&now>=q9.t&&now-q9.t<3.6){ if(now-q9.t<1.5)m3Ev("fall","sap|"+q9.key); else m3Pose("plead",1) } else if(q9&&!spDraw.oldAp&&si===q9.s&&i&&now>=q9.t+0.5&&now-q9.t<2.9&&(strHash("apm|"+q9.key+"|"+i)>>>0)%3===0){ const st=pos3[si][q9.i]; if(st&&Math.hypot((st[0]-pos3[si][i][0])*105,(st[1]-pos3[si][i][1])*68)<16)m3Pose("plead",1) } }
          { const K=ph&&a.k==="drib"&&spDraw.bo&&spDraw.bo.sk; if(K&&K.lft<0.56&&K.lft>-0.5){ if(si===s&&i===b.s)m3Ev("skill","skl|"+K.t+"|"+K.sd+"|"+d.seg+"|"+Math.round(a.f*1e5)); else if(si!==s&&i===K.j&&K.lft<0.12&&(strHash("skd|"+Math.round(a.f*1e5))>>>0)%3)m3Ev("stab","skd|"+d.seg+"|"+Math.round(a.f*1e5)) } }
          /* the challenge: he goes to ground for it on most fouls and on one ball won in three, and stabs a foot at it on the rest */
          if(k===T.length-2&&si!==s&&i===mv.m.by&&/^(foul|card|lost|high|corner)$/.test(mv.end)&&f>=a.f&&(B0.tl||0)<260&&tr<1&&!T._duel){ const h=(strHash("stk2|"+d.seg+"|"+Math.round(mv.f0*1e5))>>>0)%100, st=spDraw.pos[si][i], near=Math.hypot((st[0]-bx-ox)*105,(st[1]-by-oy)*68)<4.5; if(near){ const fk=mv.end==="foul"||mv.end==="card"?spFoul(P,mv)[0]:"", sl9=h<(fk?72:34); m3Ev(fk==="hand"?"gst":!sl9&&fk==="pull"?"tug":!sl9&&/push|arm/.test(fk)?"shv":sl9?"slide":"stab","ssl|"+d.seg+"|"+mv.f0+(fk==="hand"?"|hb":"")) } } }
        // round 108: legs you can see. Under each of your men a bar of his unit's legs once they start to go (amber, then red)
        if(SP2()&&i&&P.ctx&&P.ctx.E&&W>=420&&si===(L.userIsHome?0:1)){ const u=SP_UNIT[i]==="ST"?2:SP_UNIT[i]==="W"||SP_UNIT[i]==="CM"?1:0, v=P.ctx.E[si][u];
          if(v<78&&M3.rec)M3.men[M3.men.length-1].o.legs=v; else if(v<78){ const bw=r*1.8, bh=Math.max(2,r*0.28), bx0=px-bw/2, by0=py-r*1.25-bh-1; x.save(); x.fillStyle="rgba(0,0,0,.55)"; x.fillRect(bx0-1,by0-1,bw+2,bh+2); x.fillStyle=v<60?"#FF6B5B":"#F4C95D"; x.fillRect(bx0,by0,bw*Math.max(0.05,v/100),bh); x.restore() } } }) });   // a phone's pitch names the man on the ball (twenty-two names piled up)
    // the ball's last moments
    const trail=[]; if(a.k!=="pass"||tr<1)for(let q=6;q>=1;q--){ const tq=Math.max(0,tr-q*0.04), eq=lf?tq:hlEase(tq), zq=lf&&tq<1?Math.sin(Math.PI*tq)*lf:0, pp=toS(hlLerp(a.x,b.x,eq)+ox,hlLerp(a.y,b.y,eq)+oy); trail.push([pp[0],pp[1]-zq*W]) } if(ph){ trail.length=0; if(tr<1&&f>a.f)for(let q=6;q>=1;q--){ const Bq=spBall(T,k,Math.max(a.f,f-q*0.04*B0.L.ms/msF),msF), G=spDraw.bo, o=G.o1||G.o0, pp=toS(Bq.x+hlLerp(o[0],G.gl[0],Bq.e),Bq.y+hlLerp(o[1],G.gl[1],Bq.e)); trail.push([pp[0],pp[1]-Bq.z*(1-2*PAD)/105*W]) } }
    hlBall(x,qx,qy,r*0.55,z*W,trail.length>1?trail:null);
    const Hd=hlHeld(), hs=Hd?Hd.h:live.eng.h, as=Hd?Hd.a:live.eng.a;
    hlBug(x,W,H,{home:g.home,away:g.away,hs:hs,as:as,hk:kits[0],ak:kits[1],clock:M3.rec&&!hlBug.old?spClk(d,f):(Hd&&Hd.clock)||evPB.clock(d,f)});
    const txt=rt&&tr>=1&&k<T.length-2&&P.XI[s].nm[b.s]?String(P.XI[s].nm[b.s]).split(" ").slice(-1)[0]+" on the ball":spText(P,mv,k===T.length-2&&u>0.62?T.length-1:k);   // once it has reached him it is his: the line said the passer's name until the next pass
    const dmT=DMY&&DMY.e>0&&P.XI[s].nm[DMY.i]?String(P.XI[s].nm[DMY.i]).split(" ").slice(-1)[0]+" dummies it, and lets it run":"";
    const kiT=KIN&&KIN.t>0.1&&KIN.t<2.6&&P.XI[s].nm[b.s]?scSay(scOf(["{n} slides in and keeps it in","Going out, and {n} hooks it back","{n} gets there on the line, and it stays in play"],SCU("ki",KIN.key)),{n:String(P.XI[s].nm[b.s]).split(" ").slice(-1)[0]}):"";
    if(kiT)hlTicker(x,W,H,kiT,8+Math.max(10,Math.round(W/44))*1.7+6); else if(dmT)hlTicker(x,W,H,dmT,8+Math.max(10,Math.round(W/44))*1.7+6); else if(txt)hlTicker(x,W,H,txt.charAt(0).toUpperCase()+txt.slice(1),8+Math.max(10,Math.round(W/44))*1.7+6);
    if(mv.end==="off"&&u>0.72&&spDraw.ofl&&spDraw.ofl.m===mv&&spDraw.ofl.g>0.15&&typeof m3Hint==="function")m3Hint({ofl:[spDraw.ofl.x,(u-0.72)/0.28,s]});
    if(typeof crMo==="function"&&k===T.length-2&&u>0.7){ const kk=d.f0+"|"+(d.seg||0)+"|"+(live.drives||[]).indexOf(d)+"|"+P.moves.indexOf(mv); if(mv.end==="card")crMo("card",s,kk); else if(mv.end==="foul")crMo("hurt",s,kk); else if(mv.end==="off")crMo("offs",1-s,kk); else if(mv.end==="corner")crMo("nice",s,kk) }
    if(M3.rec&&mv.end==="off")m3Hint({offm:1});
    /* the whistle, as the man goes down or as the flag goes up (31 December 2026, Ian: "THe referees whistle should blow for fouls") */
    if(M3.rec&&k===T.length-2&&tr>=0.985&&/^(foul|card|off)$/.test(mv.end))m3Hint({whs:"sw|"+d.seg+"|"+mv.f0+(mv.end==="card"?"|lg":"")});
    if(M3.rec&&k===T.length-2&&u>0.7&&(mv.end==="off"||mv.end==="foul")){ /* the referee gives it: an arm out the way it goes, or straight up for a free kick nobody may score from */ const now=HLK.now/1000, g9=spDraw.rs&&spDraw.rs.m===mv?spDraw.rs:spDraw.rs={m:mv,t:now}; m3Hint({rsg:{k:mv.end==="off"?"ind":"pt",t:Math.max(0,now-g9.t),t0:0.15,t1:3,id:"sf|"+d.seg+"|"+mv.f0},rpu:((s===0)!==h2)?0:Math.PI}) }
    /* an offside, seen (31 December 2026): play is dead for as long as it takes the linesman to stop, turn and put his flag up, and the picture goes to him. It was a caption for most of a second, and he had no flag */
    if(rt&&M3.rec&&mv.end==="off"&&k===T.length-2&&tr>=0.985&&!spDraw.oldAp){ const K9="ofs|"+d.seg+"|"+Math.round(mv.f0*1e5), o=m3Stop(K9,3000), nm=P.XI[s].nm[b.s]; if(o>=0){ const dr=((s===0)!==h2)?0:Math.PI, sg={k:"ind",t:o,t0:0.15,t1:3.4,id:"sf|"+K9}; m3Hint(Object.assign({rsg:sg,rpu:dr,whs:"sw|"+d.seg+"|"+mv.f0},o>0.8?{cut:"ref",lino:1,cutk:K9,sig:Object.assign({},sg,{a:"Offside",b:nm?String(nm).split(" ").slice(-1)[0]+" had gone too soon":"The flag is up",ink:"#F2D24B"})}:{})) } }
    if(rt&&M3.rec&&spDraw.ap9&&P.moves.indexOf(spDraw.ap9.mv)>=0){ const q=spDraw.ap9, t9=HLK.now/1000-q.t; if(t9>0.25&&t9<3.4&&!M3.hint?.rsg)m3Hint({rsg:{k:"ply",t:t9-0.25,t0:0.25,t1:2.6,id:"ap|"+q.key}}) }
    if(mv.end==="card"&&k===T.length-2&&u>0.7)hlBanner(x,W,H,"YELLOW CARD",{fill:"#F2C14E"},(u-0.7)/0.3);
    // round 121 (Ian: "not really seeing fouls or free kicks ... offsides"): they were in the play by play (about twenty fouls
    // and three or four offsides a match, the Premier League's); now the whistle is on the pitch too
    else if(typeof ENGINE_V!=="undefined"&&ENGINE_V>=34&&(mv.end==="foul"||mv.end==="off")&&k===T.length-2&&u>0.7)hlBanner(x,W,H,mv.end==="foul"?"FOUL: FREE KICK":"OFFSIDE",null,(u-0.7)/0.3);
    // round 108: the benches and the touchline. A change (a unit's legs back up) and a side changing how it plays (the
    // computer chasing or sitting on it late, your assistant's late call) show as the stretch begins
    else if(SP2()&&fS>=0&&fS<0.16){ const di=(L.drives||[]).indexOf(d), pv=di>0?L.drives[di-1]:(L.hold&&L.drives.length?L.drives[L.drives.length-1]:null), msg=spBench(g,pv,d);
      if(msg)hlBanner(x,W,H,msg.t,msg.side?kits[1]:kits[0],Math.min(1,fS/0.04)*(fS>0.13?(0.16-fS)/0.03:1)) }
    // the numbers on the scoreboard, as far as the clock
    if(typeof hlFeedTick==="function")hlFeedTick(()=>spFeed(L,d,f));
    if(Date.now()-(spDraw.t||0)>500){ spDraw.t=Date.now(); try{ const els=document.querySelectorAll(".scstats"); if(els.length){ const di=(L.drives||[]).indexOf(d), h=spTallyHTML(spTally(L,di,d,f)); els.forEach(el=>el.innerHTML=h) } }catch(e){} }
  }
  /* round 101: the full match on a running clock (core hlEvPlan): five minutes a stretch, about twelve seconds of play */
  /* what is worth watching in a stretch (hlReel): the move that leads to a moment always; then how near the goal it got, how
     it ended, and a little of chance, so a move shown is not always one that comes to something */
  const beats=(L,d,q)=>{ const B=spPlan(L,d).moves.map((m,i)=>({a:m.f0*300,b:m.f1*300,w:m.end==="clip"&&Math.abs(m.f1-q.f1)<0.012?9:i===0&&d.seg===0?5:Math.max.apply(null,m.T.map(t=>(m.side===0?t.x:1-t.x)))+(/^(corner|blk|wide|pen|card|off|foul)$/.test(m.end)?0.25:0)+((strHash("beat|"+d.seg+"|"+i)>>>0)%100)/250}));
    /* a kick-off is seen: the start of a half, and after a goal, as television has it (the picture came back in the middle of a move). The move that
       leads to the moment gives up a few seconds of its beginning for it, where the stretch is long enough to hold both */
    const bud=Math.min((q.f1-q.f0)*300*fullRT(),q.ms/1000), KA=Math.min(1.7,bud*0.2), KB=Math.min(2.7,bud*0.33), ko=spPlan(L,d).moves.map(m=>m.T[0]&&m.T[0].k==="kickoff"?m.T[0].f*300:-1).filter(t=>t>q.f0*300&&t<q.f1*300)[0], cl=B.find(z=>z.w===9);
    if(ko==null||bud<4)return B; if(cl){ const n=bud-KA-KB-0.05; if(cl.b-(ko-KA)>bud)cl.a=Math.max(cl.a,cl.b-n,Math.min(cl.b-n,ko+KB+3.01)) } const Z=B.concat([{a:ko-KA,b:ko+KB,w:8}]); Z.least=2; return Z };
  /* television's clock: minutes and seconds, running on through a chance at a second a second from where the play left it, never back */
  const spMS=s=>String(Math.floor(s/60)).padStart(2,"0")+":"+String(Math.floor(s%60)).padStart(2,"0"), spK={};
  const spClk=(d,f)=>{ const g=live.g, k=g.home+"|"+g.away+"|"+(d.seg<9?1:d.seg<18?2:3), s=Math.min(d.seg>=18?7200:5400,(d.seg+f)*300); const ds=Math.max(0,Math.min(0.5,s-(spK.r==null?s:spK.r))); spK.r=s; if(spK.k!==k||s<spK.s-240){ spK.k=k; spK.s=s } else spK.s=Math.max(s,Math.min(spK.s+ds,s+80)); spK.c=null; return spMS(spK.s) };   /* where a chance's clock has run past the play's it runs on from there; it used to stand still until the play caught up, twenty seconds after a goal in the first minute */
  const spClkC=c=>{ const now=HLK.now/1000, lo=(c.m-1)*60, ok=spK.k&&typeof live!=="undefined"&&live&&live.g&&spK.k.indexOf(live.g.home+"|"+live.g.away+"|")===0&&Math.abs(spK.s-lo)<300; if(spK.c!==c){ spK.c=c; spK.t=now; spK.b=ok?Math.max(spK.s,Math.min(lo,spK.s+90)):lo+20 } const s=Math.max(ok?spK.s:0,Math.min(c.m*60-1,spK.b+Math.max(0,Math.min(75,now-spK.t)))); if(ok)spK.s=Math.max(spK.s,s); return spMS(s) };
  const evPB={beats, mode:"pb", rt:true, t0:d=>d.seg*5, span:d=>5, ms:d=>(SP2()?40000:20000),   /* round 108: forty seconds a stretch at the base (Normal plays about 65s: a match in about twenty minutes, every pass at a pace you can follow; Ian: "I would watch full 90 minute matches in Football Manager") */   /* round 103: twenty seconds a stretch at Normal (was twelve), room for the touches */ clock:(d,f)=>Math.min(d.seg>=18?120:90,Math.max(1,Math.floor(d.seg*5+f*5)+1))+"'", skip:d=>!!d.ot||!!d.so};
  const NUM=[1,2,5,6,3,7,4,8,11,9,10];
  /* penalties and red cards: an open-play move first, played in the first part of the clip (pre), then the set piece */
  const setK=c=>c.plan==="pen"||c.plan==="fk";   /* a penalty or a free kick at goal: the ball is dead before the shot */
  const openT=(c,t)=>Math.min(0.699,Math.max(0,t)*0.7/c.pre);
  function ballAt(c,t){
    if(c.pre&&c.red){ if(t<c.pre)return ballAt0(c.open,openT(c,t)); const f=c.W[c.W.length-1]; return {bx:f[0]+Math.min(0.01,(t-c.pre)*0.05),by:f[1],z:0,carrier:-1,k:0} }
    if(c.pre&&setK(c)){ if(t<c.pre)return ballAt0(c.open,openT(c,t)); const f=c.W[c.W.length-1];
      if(t<0.5)return {bx:f[0],by:f[1],z:0,carrier:-1,k:0};
      if(t<0.66){ const s=hlEase((t-0.5)/0.16); return {bx:hlLerp(f[0],c.from[0],s),by:hlLerp(f[1],c.from[1],s),z:0,carrier:-1,k:0} } }
    return ballAt0(c,t) }
  function ballAt0(c,t){
    const n=c.W.length, tb=0.7, ts=0.85; let bx,by,z=0, carrier=-1, k=0;
    if(t<tb&&!(setK(c)&&c.pre)){ const f=Math.max(0,t)/tb*(n-1); k=Math.min(n-2,Math.floor(f)); const s=hlEase(f-k); const a=c.W[k], b=c.W[k+1];
      bx=hlLerp(a[0],b[0],s); by=hlLerp(a[1],b[1],s); z=Math.sin(s*Math.PI)*(c.plan==="wing"&&k===n-2?0.05:c.plan==="corner"?0.06:0.012); carrier=s<0.15?c.rec[k]:s>0.85?c.rec[k+1]:-1 }
    else if(t<tb&&setK(c)){ bx=c.from[0]; by=c.from[1] }
    else if(t<ts){ const s=(t-tb)/(ts-tb), a=c.from||c.W[n-1]; const e=c.end;
      bx=hlLerp(a[0],e[0],s); by=hlLerp(a[1],e[1],s)+Math.sin(s*Math.PI)*(c.bend||0); z=Math.sin(s*Math.PI)*(c.lift!=null?c.lift:0.02) }
    else{ const s=(t-ts)/(1-ts); bx=c.end[0]; by=c.end[1];
      if(c.postHit){ bx=1-s*0.12; by=c.end[1]+(c.end[1]<0.5?-1:1)*s*0.08 }
      if(c.kind==="goal"){ bx=Math.min(1.02,c.end[0]+s*0.006) }
      if(c.kept&&c.kind==="save"){ bx=c.end[0]-s*0.01 } }
    return {bx,by,z,carrier,k} }
  /* ---- how they move (round 65) ----
     Attack: the side keeps its 4-4-2 shape, pushed up the pitch with the ball and shifted toward its side. The man who
     takes each pass starts his run before it's played and curves into space; on a move down the wing the full back
     overlaps outside the winger; as the cross or shot comes, the forwards attack the near post, the far post and the
     penalty spot, a midfielder arrives late at the edge of the box. After a goal the scorer wheels away to the corner
     and the nearest team-mates chase him. Defence: a flat back four that holds a line and slides across with the
     ball, a midfield four a step in front, two strikers loitering; the nearest man presses the ball, the next covers;
     in the box each defender picks up the nearest attacker, goal side. The keeper narrows the angle off his line and
     dives at the shot. */
  const BOX=[[0.94,0.43],[0.93,0.6],[0.89,0.5],[0.83,0.46],[0.81,0.32]];   // near post, far post, spot, edge, late
  function attAt(c,t){
    if(c.pre&&t<c.pre+0.08)return attAt0(c.open,openT(c,t));
    if(c.pre&&setK(c)&&t<0.66){ const a=attAt0(c.open,0.699), b=attAt0(c,0.66), e=hlEase((t-c.pre-0.08)/(0.66-c.pre-0.08)); return a.map((p,i)=>[hlLerp(p[0],b[i][0],e),hlLerp(p[1],b[i][1],e)]) }
    if(c.red){ const a=attAt0(c.open,0.699); return a }   // play stops for the card
    return attAt0(c,t) }
  function attAt0(c,t){
    const n=c.W.length, tb=0.7, ts=0.85, b=ballAt(c,t), bx=b.bx, by=b.by, prog=c.plan==="corner"?1:Math.min(1,t/tb), fin=c.plan==="corner"?1:Math.max(0,Math.min(1,(t-tb*0.75)/(tb*0.3)));
    const wingSide=c.plan==="wing"?(c.W[2]&&c.W[2][1]>0.5?1:0):-1;
    const push=Math.min(0.42,Math.max(0,bx-0.35))*0.9+0.1*prog;
    const pos=BASE.map((p,i)=>{ if(i===0)return [0.05+0.1*prog,0.5+(by-0.5)*0.1];
      const depth=i<5?0.55:i<9?0.8:0.9, a=p[0]+push*depth+0.04*prog, y=0.5+(p[1]-0.5)*(i<5?0.9:1.0)+(by-0.5)*(i<5?0.12:0.22);
      return [a,y] });
    // the full back's overlap down the wing being used
    if(wingSide>=0){ const fb=wingSide?4:1, wg=wingSide?8:5, o=Math.max(0,Math.min(1,(prog-0.2)/0.6));
      pos[fb]=[hlLerp(pos[fb][0],Math.min(0.86,bx+0.12),hlEase(o)),hlLerp(pos[fb][1],wingSide?0.93:0.07,hlEase(o))];
      pos[wg]=[pos[wg][0],hlLerp(pos[wg][1],wingSide?0.78:0.22,hlEase(o))] }
    // the box: forwards and a late midfielder attack it as the final ball comes
    if(c.plan==="corner"){ [2,3].forEach((i,q)=>{ pos[i]=[0.52,0.38+q*0.24] }); [1,4].forEach((i,q)=>{ pos[i]=[0.7,0.2+q*0.6] });
      if(SP34()&&!spDraw.old){ const lo=c.W[0][1]<0.5?-1:1; [1,4].forEach((i,q)=>{ pos[i]=[0.54-q*0.04,0.42+q*0.16] }); [9,2,3,10,6,7,8,5].filter(i=>i!==c.rec[0]).forEach((i,q)=>{ const z=[[6,3.6],[8.8,0.6],[7.6,-3.8],[11,-6.4],[12.4,4.4],[18.5,1.5],[20.5,-9]][q]; if(z)pos[i]=[1-z[0]/105,0.5+lo*z[1]/68] }); if(c.e&&c.e.kp&&c.rec[1])pos[0]=[1-9.6/105,0.5-lo*1.6/68] /* the last corner: he has come up for it (56_lastcorner.js) */ } }
    if(c.plan==="corner"&&SP34()&&!spDraw.old){} else if(c.plan==="fk"){ const lo=c.W[n-1][1]<0.5?-1:1; [[0.06,0.5],[0.5,0.4],[0.5,0.6],[0.62,0.3],[0.62,0.7]].forEach((q,i)=>{ if(i&&i!==c.rec[n-1])pos[i]=q }); let q=0; [2,9,10,3,6,8,7,5].forEach(i=>{ if(i===c.rec[n-1])return; const z=[[15.6,-6],[15.2,-2.5],[15.9,1.5],[16.4,-9.5],[20,6]][q++]; if(z)pos[i]=[1-z[0]/105,0.5+lo*z[1]/68]; else pos[i]=[0.66,0.5+(i%2?0.14:-0.14)] }) }   /* the big men on the edge of the box, one back for the loose ball, two stay */
    else if(c.plan!=="pen"){ const crash=[9,10,6,7,c.plan==="wing"?(wingSide?5:8):5].filter(i=>i!==c.rec[n-1]);
      crash.forEach((i,q)=>{ const tg=BOX[q%BOX.length]; const y=c.plan==="wing"&&wingSide===0?1-tg[1]:tg[1]; pos[i]=[hlLerp(pos[i][0],tg[0],hlEase(fin)*(q<3?1:0.7)),hlLerp(pos[i][1],y,hlEase(fin)*(q<3?1:0.7))] }) }
    else pos.forEach((p,i)=>{ if(i&&i!==c.rec[n-1])pos[i]=i<5?[0.55+((i*7)%3)*0.03,0.25+((i*3)%4)*0.17]:[0.79-((i*7)%3)*0.012,0.2+((i*7)%10)*0.064] });   // a penalty: everyone back outside the box
    // each receiver: starts his run a beat before the pass, curving into the space it's played to
    c.rec.forEach((ri,j)=>{ if(!ri)return; const w=c.W[j], f=t<tb?t/tb*(n-1):n-1, lead=j-f;
      // round 79: the corner's taker stays at the flag until he's struck it, then trots in (he ran into the box before the
      // kick, leaving the ball by the flag with nobody there: Ian)
      if(c.plan==="corner"&&j===0){ const u=Math.max(0,Math.min(1,(t-0.22)/0.78))*0.55; pos[ri]=[hlLerp(w[0],0.88,u),hlLerp(w[1],w[1]>0.5?0.8:0.2,u)]; return }
      if(lead<=-0.15&&j<n-1){ return }
      const s=Math.max(0,Math.min(1,1-(lead-0.05)/1.1)), e=hlEase(s), from=pos[ri], bend=(j%2?1:-1)*0.05*Math.sin(e*Math.PI);
      pos[ri]=[hlLerp(from[0],w[0],e)+bend*0.3,hlLerp(from[1],w[1],e)+bend] });
    if(t>=tb||setK(c)&&c.pre&&t>=0.66){ const w=setK(c)&&c.pre?[c.from[0]-0.02,c.from[1]]:c.W[n-1]; pos[c.rec[n-1]]=[w[0],w[1]] }
    // the celebration: the scorer to the corner flag, team-mates after him
    if(c.kind==="goal"&&t>ts){ const s=hlEase((t-ts)/(1-ts)), cy=by<0.5?0.03:0.97, sc=c.rec[n-1];
      pos[sc]=[hlLerp((c.from||c.W[n-1])[0],0.96,s),hlLerp((c.from||c.W[n-1])[1],cy,s)];
      pos.map((p,i)=>[Math.hypot(p[0]-pos[sc][0],p[1]-pos[sc][1]),i]).filter(([d,i])=>i&&i!==sc).sort((a,b2)=>a[0]-b2[0]).slice(0,3)
        .forEach(([d,i],q)=>{ pos[i]=[hlLerp(pos[i][0],0.93-q*0.02,s*0.8),hlLerp(pos[i][1],cy+(cy<0.5?1:-1)*(0.04+q*0.03),s*0.8)] }) }
    return pos.map(p=>[Math.max(0.02,Math.min(0.97,p[0])),Math.max(0.02,Math.min(0.98,p[1]))]) }
  function defAt(c,t,att){
    // a red card: the booked centre-back (no. 5) closes the man on the ball and chops him; then walks off
    if(c.red){ const base=defAt0(c.open,openT(c,Math.min(t,c.pre)),att), f=c.W[c.W.length-1];
      const k=hlEase(Math.min(1,t/c.pre)); base[2]=[hlLerp(base[2][0],f[0]+0.015,k),hlLerp(base[2][1],f[1],k)];
      if(t>c.pre+0.1){ const w=hlEase((t-c.pre-0.1)/(1-c.pre-0.1)); base[2]=[hlLerp(f[0]+0.015,0.75,w),hlLerp(f[1],f[1]<0.5?-0.01:1.01,w)] }
      return base }
    if(c.pre&&t<c.pre+0.08)return defAt0(c.open,openT(c,t),att);
    if(c.pre&&setK(c)&&t<0.66){ const a=defAt0(c.open,0.699,att), b=defAt0(c,0.66,att), e=hlEase((t-c.pre-0.08)/(0.66-c.pre-0.08)); return a.map((p,i)=>p&&[hlLerp(p[0],b[i][0],e),hlLerp(p[1],b[i][1],e)]) }
    return defAt0(c,t,att) }
  const SP_OTHER=[0,4,3,2,1,8,7,6,5,10,9];
  function defAt0(c,t,att){
    const n=c.W.length, tb=0.7, ts=0.85, b=ballAt(c,t), bx=b.bx, by=b.by, fin=c.plan==="corner"?1:Math.max(0,Math.min(1,(t-tb*0.75)/(tb*0.3)));
    const line=Math.min(0.9,Math.max(0.62,bx+0.12)), mid=line-0.15, top=line-0.3, sy=0.5+(by-0.5)*0.42, wid=0.36;
    const pos=[null,
      [line,sy-wid*0.82],[line+0.005,sy-wid*0.27],[line+0.005,sy+wid*0.27],[line,sy+wid*0.82],
      [mid,sy-wid*0.9],[mid-0.01,sy-wid*0.3],[mid-0.01,sy+wid*0.3],[mid,sy+wid*0.9],
      [top,sy-0.12],[top,sy+0.12]];
    // in the box at the end: each defender goes goal side of the nearest attacker in it
    if(c.plan==="corner"&&SP34()&&!spDraw.old&&att){ const lo=c.W[0][1]<0.5?-1:1; [[2,2],[3,3],[6,9],[7,10],[1,6],[4,7],[5,8]].forEach(([d,a])=>{ const m=att[a]||att[5]; if(m)pos[d]=a===c.rec[0]?[0.9,0.5+lo*0.2]:[Math.min(0.985,m[0]+0.012),hlLerp(m[1],0.5,0.07)] }); pos[8]=[0.988,0.5+lo*0.047]; pos[9]=[0.85,0.5+lo*0.1]; pos[10]=[0.58,0.46] }   /* a corner is marked man for man, one on the near post, one left up the pitch */
    else if(fin>0){ const inBox=(att||[]).map((p,i)=>p&&i&&p[0]>0.8?i:-1).filter(i=>i>=0), used={};
      [2,3,1,4,6,7].forEach(d=>{ let best=-1,bd=9; inBox.forEach(a=>{ if(used[a])return; const dd=Math.hypot(att[a][0]-pos[d][0],att[a][1]-pos[d][1]); if(dd<bd){bd=dd;best=a} });
        if(best<0)return; used[best]=1; const m=att[best]; pos[d]=[hlLerp(pos[d][0],Math.min(0.97,m[0]+0.025),hlEase(fin)),hlLerp(pos[d][1],hlLerp(m[1],0.5,0.2),hlEase(fin))] }) }
    if(c.plan==="fk"){ /* the wall: ten yards off, three men from straight on up to five close in, on the line between the ball and the near post; the rest pick up a man on the edge of the box, and one waits up the pitch */
      const f=c.W[n-1], G=[1,0.5+(f[1]<0.5?-1:1)*1.9/68], dx=(G[0]-f[0])*105, dy=(G[1]-f[1])*68, dl=Math.hypot(dx,dy)||1, ux=dx/dl, uy=dy/dl, nw=dl<21?5:dl<25?4:3, out=f[1]<0.5?-1:1, WL=c._wl=[9,6,7,3,8].slice(0,nw), at=(att||[]).map((p,i)=>p&&i&&i!==c.rec[n-1]&&p[0]>0.82?i:-1).filter(i=>i>0);
      WL.forEach((i,q)=>{ const o=(q-(nw-1)/2)*0.52; pos[i]=[f[0]+(ux*9.15-uy*o)/105,f[1]+(uy*9.15+ux*o)/68] }); let q=0; [2,1,4,5,8,3].forEach(i=>{ if(WL.indexOf(i)>=0)return; const a=att&&att[at[q++]]; pos[i]=a?[a[0]+0.011,hlLerp(a[1],0.5,0.05)]:[0.84,0.5+out*(-0.1-0.05*q)] }); pos[10]=[0.6,0.5]; pos[0]=[0.988,0.5-out*1.1/68]; const dv=keeperDive(c,t); if(dv)pos[0]=[0.99,hlLerp(pos[0][1],dv.y,dv.k)];
      return pos.map(p=>p&&[Math.max(0.03,Math.min(0.99,p[0])),Math.max(0.02,Math.min(0.98,p[1]))]) }
    if(c.plan==="pen"){ for(let i=1;i<11;i++)pos[i]=i<9?[0.805+((i*5)%3)*0.01,0.23+((i*3)%10)*0.064]:[0.6,0.4+(i-9)*0.2]; pos[0]=[0.99,0.5]; const dv=keeperDive(c,t); if(dv)pos[0]=[0.99,hlLerp(0.5,dv.y,dv.k)];
      return pos.map(p=>p&&[Math.max(0.03,Math.min(0.99,p[0])),Math.max(0.02,Math.min(0.98,p[1]))]) }
    // the press: the nearest outfield man to the ball closes it, the next drops in behind him
    const nr=pos.map((p,i)=>p&&i?[Math.hypot(p[0]-bx,p[1]-by),i]:null).filter(Boolean).sort((a,b2)=>a[0]-b2[0]);
    if(nr[0]){ const i=nr[0][1]; pos[i]=[hlLerp(pos[i][0],bx+0.02,0.7),hlLerp(pos[i][1],by,0.7)] }
    if(nr[1]){ const i=nr[1][1]; pos[i]=[hlLerp(pos[i][0],Math.min(0.95,bx+0.07),0.4),hlLerp(pos[i][1],hlLerp(by,0.5,0.4),0.4)] }
    // the keeper: off his line on the angle between ball and goal
    const ang=Math.atan2(by-0.5,1-bx), off=Math.min(0.03,Math.max(0.008,0.03*(1-Math.hypot(1-bx,by-0.5)/0.6)));
    let gx=0.99-off*Math.cos(ang), gy=0.5+Math.max(-0.045,Math.min(0.045,(by-0.5)*0.25));
    const dv=keeperDive(c,t); if(dv){ gy=hlLerp(gy,dv.y,dv.k); gx=Math.min(0.99,gx+0.004*dv.k) }
    pos[0]=[gx,gy];
    /* 24 December 2026: this block is laid out in the attack's own frame, where the defence's left is on the other hand; the eleven is numbered in its side's own. Every chance turned the defending
       side inside out, the left back running across the pitch to be the right back. Each place goes to the man whose side of the pitch it is */
    return (defAt0.old?pos:SP_OTHER.map(i=>pos[i])).map(p=>p&&[Math.max(0.03,Math.min(0.99,p[0])),Math.max(0.02,Math.min(0.98,p[1]))]) }
  /* ---- the shot and the goalkeeper in the 3D view ----
     The flat view's shot takes as long as the men around it need to run to their places (up to three seconds from sixteen metres) and its
     keeper is a dot that slides across. Here the last leg is played out in seconds and metres: the ball leaves at the pace of the man who
     strikes it, and the keeper is a body with a reaction time, a push-off and a reach, all his own ratings. What happens is the event's (a goal
     is a goal); how it looks follows from the two men. out: metres off the goal line, lat: metres from the middle, h: the ball's centre.
     fl, tail: how long the flight and what comes after it last (hlLife); ball(t), body(t): t in seconds from the strike */
  const SP_SHC=17, spVar=c=>c.how==="dis"&&(strHash("var|"+(c.m||0)+"|"+(c.nm||""))>>>0)%100<45;   /* not the flag but the video: he waits with a finger to his ear, draws the screen in the air, and it is off */
  function spShot3(c){ if(!c||c.red||c.so&&!c.sk)return null; if(c._k3===undefined){ let K=null; try{ K=spShotPlan(c) }catch(e){ HL_SPORT.k3err=e } Object.defineProperty(c,"_k3",{value:K,writable:true,configurable:true,enumerable:false}) } return c._k3 }
  const spHow=c=>{ if(!c||c.kind!=="goal"||c.e&&c.e.og||!c.nm)return null; let K=null; try{ K=spShot3(c) }catch(e){} if(!K)return null; const w=c.who&&String(c.who).trim()||c.nm; return K.chip?{ow:w+scOf([" chips the keeper"," lifts it over the keeper and in"," dinks it over him, as cool as you like"],SCU("ch",c.m,w))}:K.pank?{ow:w+" chips the penalty straight down the middle, and the keeper has gone"}:K.knu&&!(c.e&&/hat/.test(c.text||""))?{ow:w+scOf([" hits a knuckleball free kick, and the keeper has no idea where it is going"," strikes the free kick flat, and it swerves and dips past the keeper"],SCU("kn",c.m,w))}:K.und&&!(c.e&&/hat/.test(c.text||""))?{ow:w+scOf([" rolls the free kick under the wall as it jumps, and in"," waits for the wall to jump and slides the free kick underneath it"],SCU("uw",c.m,w))}:K.vk==="bic"?{ow:w+" scores with an overhead kick"}:K.vk==="scis"?{ow:w+scOf([" scores with a scissors kick"," throws himself sideways and scissors it into the net"],SCU("sk",c.m,w))}:K.dvh?{ow:w+scOf([" throws himself at it and scores with a diving header"," gets down to it with a diving header"],SCU("dh",c.m,w))}:K.vk==="vol"?{ow:w+scOf([" meets it on the volley and buries it"," volleys it home"],SCU("vl",c.m,w))}:null };
  function spShotPlan(c){
    const cl=(v,a,b)=>Math.max(a,Math.min(b,v)), ez=v=>hlEase(cl(v,0,1)), u0=(c.e&&c.e.u)||0, rr=q=>((strHash("k3|"+((c.e&&c.e.m)||0)+"|"+u0+"|"+c.tm+"|"+q)>>>0)%1000)/1000, tx=(c.text||"").toLowerCase(), R=t=>(SEA.roster&&SEA.roster[t])||[];
    const n=c.W.length, f=c.from||c.W[n-1], d=Math.max(5,(1-f[0])*105), L=(f[1]-0.5)*68, sv=c.kind==="save", how=c.how==="dis"?"goal":c.how, pen=c.plan==="pen", fk=c.plan==="fk", gm=R(c.opp)[c.idxD?c.idxD[0]:0], sm=R(c.tm)[c.idxA?c.idxA[c.rec[n-1]]:-1], at100=p=>{ let o=null; try{ o=p&&attrOf(p) }catch(e){} return (k,z)=>o&&o[k]!=null?cl((o[k]-30)/70,0,1):z }, G=at100(gm), Q=at100(sm);   /* 30 to 100: the game's usual scale is full by 75, and a top division's keepers would all be one man */
    const hd=!pen&&!fk&&/head/.test(tx), tip=sv&&/tips over/.test(tx), low=/own goal|own net|gets down|low past|bottom corner|slots|rolls it|tap in|bundles/.test(tx), spread=sv&&/spreads/.test(tx), corner=sv&&u0%5<2;
    const lk=gm&&typeof m3Look==="function"?m3Look(gm.n,gm.age||null,"GK"):null, k=1.82/1.85*1.22*((lk&&lk.tall)||1), vk=hd||pen||fk||d>19||how==="goal"&&c.e&&c.e.og||/slots|rolls|rounds|cuts inside|drills|beats his man|side-foots|bundles|tap in|turns and/.test(tx)||n<2||c.rec[n-1]===c.rec[n-2]||rr(20)>=(c.plan==="wing"?0.42:c.plan==="corner"?0.5:0.14)?"":d<14.5&&rr(21)<0.05+0.25*Q("agi",0.5)*Q("fin",0.5)?"bic":d<17&&rr(76)<0.08+0.22*Q("agi",0.5)?"scis":"vol", ogm=how==="goal"&&!pen&&c.e&&c.e.og||null, dvh=how==="goal"&&hd&&!ogm&&rr(41)<0.24, chip=how==="goal"&&!pen&&!fk&&!hd&&!vk&&!ogm&&d>8.5&&d<19&&!/rounds|curls|bottom|drills|deflected|own|tap|distance/.test(tx)&&rr(40)<(c.solo?0.16:0.03)+0.22*Q("fin",0.5)*(c.solo?1:0.3), pank=pen&&how==="goal"&&rr(42)<0.05, h0=dvh?1.15:hd?2.25:vk==="bic"?1.95:vk==="scis"?1.35:vk?0.95:0.15, HB=2.6;   /* met in the air: a volley, and once in a long while over his own head */
    /* a knuckleball: struck flat through the middle, no spin and no bend, and it wobbles on the way (30 December 2026). A man with a big shot, from range */
    const knu=fk&&how!=="wall"&&d>20&&!/curl|bend/.test(tx)&&rr(71)<0.12+0.4*Math.max(0,Q("lsh",0.5)-0.35);
    /* 30 December 2026 (Ian: "all kinds of free kicks (over wall, around wall, under wall, curling different directions etc)"): every one went the same way over a wall that never moved. A left foot curls it the other way from a right one, once in a while it is
       hit with the outside of the boot; one goes along the grass under the wall as it jumps, one round the end of it, and one over it has to clear their heads and come down again */
    const ft=typeof scLeft==="function"&&scLeft(sm)?-1:1, und=fk&&!knu&&/^(goal|save|post)$/.test(how)&&d>17&&!/flies|post|holds/.test(tx)&&rr(73)<0.09, cs0=fk&&!knu&&rr(74)<0.1?-ft:ft; let cs=cs0;
    const v=chip?Math.max(7,d/1.32):pank?11:knu?24+2*rr(1)+3*Q("lsh",0.5):und?23+2*rr(1):fk?19.5+1.5*rr(1)+2.5*Q("set",0.5):pen?22+5*rr(1)+3*Q("cmp",0.5):hd?13.5+3*rr(1)+4*Q("hed",0.5):c.plan==="distance"?22+4*rr(1)+7*Q("lsh",0.5):18+5*rr(1)+6*Q("fin",0.5);
    let lt=pank?(rr(43)-0.5)*0.6:(c.end[1]-0.5)*68, hG=how==="wall"?0.75+0.35*rr(2):und?0.16+0.2*rr(2):fk&&how!=="over"?(/round the wall/.test(tx)?0.8:1.55)+0.7*rr(2):chip?1.6:pank?1.1:how==="over"?HB+0.3+1.3*rr(2):how==="wide"?0.2+1.5*rr(2):tip?2.5:low?0.18+0.3*rr(2):spread?0.25+0.5*rr(2):how==="blocked"?0.2+0.35*rr(2):(c.lift||0)<0.005?0.2+0.35*rr(2):(c.lift||0)>0.02?1.5+0.75*rr(2):0.35+1.5*rr(2);
    /* where he waits: on the line between the ball and the middle of his goal, further off it the closer the man; better placed, the better his positioning */
    /* and nothing he does before the ball is struck may depend on how it ends: only on the move, the range and his ratings */
    const pos=G("pos",0.5), o0=pen?0.25:hd||c.plan==="corner"||c.plan==="wing"?0.9+0.3*pos:c.plan==="distance"?1.3+0.7*pos:cl(0.26*d,1.6,3.6), l0=pen?0:L*o0/d*0.95+(rr(3)-0.5)*(1.1-0.9*pos), oc=o0+0.3*k;
    const bend=knu||und?0.1*cs:fk?(how==="wall"?0.12:1)*cs*(0.7+1.1*Q("set",0.5)*rr(33)):(c.bend||0)*68*0.3, ogw=ogm&&Math.abs(lt-L)>d /* from out wide: hit low across them, and turned in off the man at the near side of the far post */, vo=(ogw?0.85:1)*v*d/Math.hypot(d,L-lt), TG=d/vo, tAt=o=>(d-o)/vo, OB=ogm?(()=>{ const o=cl((ogw?0.3:0.4)*d,Math.min(oc+1.1,d*0.7),7.5), u=(d-o)/d; return {o,u,k:ogw?(lt-L)*(o/d)*(0.5+0.15*rr(31)):(rr(30)<0.5?-1:1)*Math.min(4,Math.max(0.9+0.9*rr(31),(d-o)*(0.12+0.08*rr(31))))} })():null /* an own goal: struck or crossed one way, and off a defender's leg the other: how far from the goal he is, and how far off the ball's last line it was coming */, WU=fk?(()=>{ const gy=(L<0?-1:1)*1.9, l=Math.hypot(d,gy-L)||1, nw=l<21?5:l<25?4:3, uw=Math.min(0.8,9.15/l); return {uw,y:L+(gy-L)*uw,h:nw*0.26+0.55} })():null, rnB=()=>{ const B=(WU.y+cs*WU.h-(L+(lt-L)*WU.uw))/Math.sin(Math.PI*WU.uw); return B*cs<3.6?cs*Math.max(0.8,B*cs):null }, rnd=fk&&!knu&&!und&&how!=="wall"&&how!=="over"&&(/round the wall/.test(tx)||!/over the wall/.test(tx)&&rr(75)<0.3)&&(rnB()!=null||/round the wall/.test(tx)&&(cs=-cs,rnB()!=null||(cs=-cs,false))),
      path=t=>{ const o=d-vo*t, u=(d-o)/d, U=Math.min(1,u), bend9=rnd?rnB()||bend:bend; const hh=und?h0+(hG-h0)*U:fk&&!rnd&&!knu&&how!=="wall"&&u<1?h0+(hG-h0)*u+Math.max(4.9*TG*TG,(2.75-h0-(hG-h0)*WU.uw)/(WU.uw*(1-WU.uw)))*u*(1-u):hG<0.62&&!hd?h0+(hG-h0)*Math.min(1,u)+(d>13?0.3:0.12)*Math.sin(Math.PI*Math.min(1,u)):h0+((hG-h0+4.9*TG*TG)/TG)*t-4.9*t*t; return [o,L+(lt-L)*u+bend9*Math.sin(Math.PI*Math.min(1,u))+(knu&&u>0&&u<1?0.95*Math.sin(u*11+rr(72)*6)*Math.sin(Math.PI*u)*u:0)+(OB?OB.k*(u<OB.u?u/OB.u:cl((1-u)/(1-OB.u),0,1)):0),Math.max(0.15,hh)] };
    const tc=tAt(oc), rt=pen?-0.06-0.06*G("ant",0.5):0.34-0.13*G("ref",0.5)-0.03*G("ant",0.5), vd=2.9+1.7*G("agi",0.5)+1.4*G("div",0.5), jm=0.16+0.36*G("div",0.5);
    /* the body that gets a pair of hands nearest to a point (dy to the side, h up) in the time he has: how far he tips over, steps, jumps and
       crouches; short: how far the hands still are from it */
    const best=(dy,h,a)=>{ const em=1.5*cl(a/0.48,0,1), sx=cl(vd*(a-0.17),0,2.3), jx=jm*cl((a-0.18)/0.2,0,1); let B=null; for(let ei=0;ei<=14;ei++){ const e=em*ei/14; for(let si=0;si<=8;si++){ const x=sx*si/8; for(let ji=0;ji<=4;ji++){ const j=jx*ji/4; for(let ci=0;ci<=4;ci++){ const cr=0.1+0.95*ci/4, ln=0.12+0.75*cr*(1-e/1.5), us=(0.968-0.36*cr+0.46*Math.cos(ln))*k, px=x+us*Math.sin(e), py=j+0.17*k*Math.sin(e)+us*Math.cos(e), q=Math.hypot(dy-px,h-py,0.18*k), sh=Math.max(0,q-0.55*k), w=30*sh*sh+3*sh+1.5*Math.max(0,0.24*k-q)+0.42*x+0.4*e+0.9*j+0.22*cr; if(!B||w<B.w)B={w,e,x,j,cr,ln,sh} } } } } return B };
    let at=path(tc), a=tc-rt, dir=1, Z, late=0, wrong=false, watch=false, tcz=tc;
    const aim=()=>{ at=path(tc); const dy=at[1]-l0; dir=dy<0?-1:1; return Z=best(Math.abs(dy),at[2],Math.max(0.05,tc-rt-late)) };
    if(sv){ if(!spread)lt*=0.72+0.4*G("div",0.5); if(!spread&&!tip&&!low){ const y=lt-l0, m=1.2+(0.5+1.1*G("div",0.5))*rr(10); if(Math.abs(y)<m)lt=l0+(y<0?-1:1)*m }   /* "saves well" is a save worth the words */ lt=cl(lt,-3.2,3.2); if(tip&&Math.abs(lt)>1.8)lt*=0.6; for(let i=0;i<24&&aim().sh>0.03;i++){ lt+=((l0)-lt)*0.1; hG+=((tip?2.3:0.9)-hG)*0.08 } }
    else if(how==="goal"||how==="blocked"||how==="post"){ const want=0.3+0.35*(1-G("ref",0.5))+0.35*rr(4)*0.9; wrong=pen&&how==="goal"&&(pank||rr(5)<0.55);
      if(how==="goal"||how==="blocked"){ const sd=Math.abs(lt-l0)<0.5?(rr(6)<0.5?-1:1):Math.sign(lt-l0); for(let i=0;i<16&&aim().sh<want;i++){ const nx=lt+sd*0.24; if(Math.abs(nx)>3.32)break; lt=nx; if(hG>1&&hG<2.15)hG+=0.05 } }
      aim(); if(!wrong)for(let i=0;i<20&&Z.sh<want&&late<0.6;i++){ late+=0.03; aim() }   /* it beat him all the same: he saw it late */
      if(wrong){ dir=-dir; Z=best(1.9+rr(7),0.4+rr(8),tc-rt) } else if(Z.sh<want)Z.x=Math.max(0,Z.x-(want-Z.sh)) }
    else { aim(); const by=how==="over"?hG-HB:Math.abs(lt)-3.67; watch=how==="wall"||by>(how==="over"?0.75:1.25); if(watch)Z=Object.assign({},Z,{e:0,x:how==="wide"?Math.min(0.9,Z.x):0,j:0,cr:0.3,ln:0.15}) }
    if(spread)Z=Object.assign({},Z,{e:Math.min(Z.e,0.75)});
    const S0=rt+late, goes=how==="goal"&&!wrong&&d>6&&Math.abs(lt-l0)>1.2 /* beaten, and he goes for it all the same: he used to lean, and watch it from his feet, on nearly half the goals to his side (27 December 2026) */, dive=!watch&&(Z.e>0.45||Z.j>0.1||goes), T0=Math.max(S0+(sv?0.05:0.22),tc), tl=(dive?Math.max(0.15,0.46*(1.5-Z.e)):0.15)+0.5*Math.sqrt(Math.max(0,Z.j)), ty=sv?(tip?"over":corner?"wide":spread?"gather":rr(9)<0.4+0.55*G("han",0.5)-0.12*cl(Z.x,0,2)?"hold":"gather"):how;
    /* where the ball goes from there: off his hands, the post, a defender's shin, the net or past them all */
    const hitT=sv?tc:how==="goal"?(()=>{ let t=tAt(0); const e=tAt(-1.2); while(t<e&&Math.abs(path(t)[1])<3.42)t+=0.004; return Math.min(t,e) })():how==="post"?tAt(0.1):how==="blocked"?tAt(0.4):how==="wall"?8.75/v:tAt(-7), hp=path(hitT), sg=Math.sign(hp[1])||dir, slide=goes?0.75:Z.x>0.25?0.5:0.2, us=(0.968-0.36*Z.cr+0.46)*k, rest=[oc+0.12,l0+dir*(Z.x+slide+(dive?us+0.4*k:0.35)),0.15];
    const vel=ty==="over"?[-(2.4+oc*2.2),dir*0.8,4.6]:ty==="wide"?(()=>{ const need=Math.max(0.6,4.15-Math.abs(hp[1])), tt=Math.max(0.3,need/8.5); return [-(oc+0.5)/tt,(hp[1]<0?-1:1)*need/tt,1.6] })():how==="goal"?[-1.4,0,0.2]:how==="post"?[7.5,sg*-3.2,1.2]:how==="blocked"?[9,sg*5,3.2]:how==="wall"?[5.5+4*rr(35),(rr(36)-0.5)*13,2.4+2.6*rr(37)]:[-0.6,0,0];
    const fly=z=>{ let p=hp.slice(), q=vel.slice(), left=Math.min(4.2,z); while(left>1e-6){ const D=Math.min(1/120,left); left-=D; q[2]-=9.8*D; for(let j=0;j<3;j++)p[j]+=q[j]*D; if(p[2]<0.15){ p[2]=0.15; if(q[2]<0)q[2]=q[2]<-1.1?-q[2]*0.5:0; const g=Math.exp(-(q[2]?6:0.7)*D); q[0]*=g; q[1]*=g } if(how==="goal"){ if(p[0]<-1.75){ p[0]=-1.75; q[0]=0.25 } if(Math.abs(p[1])>Math.max(3.45,Math.abs(hp[1]))){ p[1]=Math.max(3.45,Math.abs(hp[1]))*Math.sign(p[1]); q[1]=0 } } else if(p[0]<-7.2){ p[0]=-7.2; q[0]=0.8 } } return p };
    const tg=ty==="gather"?tl+0.42:0.03, ball=t=>{ if(t<=0)return [d,L,h0]; if(t<hitT)return path(t); const z=t-hitT; if(ty==="gather"){ const w=1-Math.pow(1-cl(z/tg,0,1),2); return [hlLerp(hp[0],rest[0],w),hlLerp(hp[1],rest[1],w),Math.max(0.15,hlLerp(hp[2],0.15,cl(z/(tg*0.55),0,1))+(z<tg?0.35*Math.abs(Math.sin(cl(z/tg,0,1)*Math.PI*1.5))*(1-z/tg):0))] } if(ty==="hold")return [hp[0],hp[1],hp[2]]; return fly(z) };
    /* now and then a defender drops onto the line, a third of the moves from the side and a fifth of the rest; a shot cleared off it needs him there */
    const side=how==="blocked"?1:-1, cov=!pen&&!fk&&!OB&&(how==="blocked"||!c.solo&&rr(12)<(c.plan==="corner"||c.plan==="wing"?0.35:0.2))?[0.5,side*(Math.sign(how==="blocked"?hp[1]:lt)||1)*1.9]:OB?(p=>[OB.o-0.12,p[1]])(path(tAt(OB.o))):null;
    const up0=tl+(ty==="hold"||ty==="gather"?0.75+(ty==="gather"?0.35:0):how==="goal"?1.5:0.55), up1=up0+1.05, cat=ty==="hold"||ty==="gather";
    const body=t=>{ const w=ez((t+0.95)/0.55), g=cl((t-S0)/(T0-S0),0,1), z=t-T0, S={e:0,j:0.07*k*m3Bump(t,-0.26,-0.12,-0.1,0.02)*(pen?0:1),cr:0.18+0.32*w,ln:0.2+0.14*w,wd:0.05+0.11*w,rd:w,aw:0,hold:0,x:0,dir,dv:0,tgt:null,top:0,sp:spread?ez((t-rt)/0.16)*(1-ez((z-0.35)/0.4)):0};
      if(pen&&t<S0){ S.cr+=0.05*Math.sin(t*6); S.x=0 }
      if(g>0){ const m=Math.pow(g,1.3); S.e=Z.e*m; S.x=Z.x*Math.pow(g,1.15); S.j=Z.j*Math.sin(Math.PI/2*cl((g-0.35)/0.65,0,1)); S.cr=hlLerp(S.cr,Z.cr,ez(g*1.3))+(dive?0.22*m3Bump(g,0,0.22,0.3,0.62):0); S.ln=hlLerp(S.ln,Z.ln,g); S.aw=watch?0:ez((g-0.1)/0.6); S.dv=dive?ez((g-0.3)/0.6):0; S.top=S.dv }
      if(z>0){ if(dive){ const q=cl(z/tl,0,1); S.e=hlLerp(Z.e,1.5,ez(q)); S.j=Math.max(0,Z.j*(1-q*q)); S.x=Z.x+slide*(1-Math.exp(-z*4)); S.cr=hlLerp(Z.cr,0.35,ez(q)); S.top=1-0.4*ez((z-tl)/0.4); S.lie=typeof M3!=="undefined"&&M3.oldFm?0:ez((z-tl*0.55)/0.4)*(1-ez((z-up0)/0.45)); /* down, his legs run out long behind him and the top knee comes up by and by: they stayed as folded as they were in the air, and he lay there in a ball (2 January 2027) */ S.kn=ez((z-tl-0.3)/0.7)*S.lie;
          const y=ez((z-up0)/(up1-up0)); if(z>up0){ S.e=1.5*(1-y); S.x+=0.95*k*ez((z-up0)/(up1-up0)); S.cr=0.35+0.75*m3Bump(z,up0,up0+0.45,up0+0.55,up1+0.25); S.cr-=0.25*S.lie; S.dv=1-ez((z-up0)/0.55); S.ln=0.15+0.4*m3Bump(z,up0,up0+0.45,up0+0.6,up1+0.2) } else S.cr-=0.25*S.lie }
        else { const y=ez((z-(ty==="gather"?tg:0.12))/0.5); S.cr=hlLerp(Z.cr,0.08,y); S.ln=hlLerp(Z.ln,cat?0.12:0.05,y); S.j=Z.j*(1-ez(z/0.25)); S.e=Z.e*(1-y); S.wd=0.16*(1-y); S.rd=1-y }
        if(cat)S.hold=ez((z-tg)/0.34); else S.aw*=1-ez((z-(dive?tl:0.12))/0.45) }
      S.tgt=t<tc?at:cat?ball(Math.min(t,hitT+tg)):at; if(wrong)S.tgt=[oc,l0+dir*3.4,0.5]; S.out=o0; S.lat=l0+dir*S.x; return S };
    return {vk,dvh,chip,pank,knu,und,rnd,cs,ft,h0,ref:G("ref",0.5), dv:G("div",0.5), han:G("han",0.5), fl:hitT*1000, tail:(sv?Math.max(cat?up1+0.3:dive?up1+0.1:1.7,1.7):c.how==="dis"?(spVar(c)?8.3:4.2):how==="goal"&&!c.sk?0.75:c.skl?3.4:1.7)*1000, ball, body, ty, how, d, L, v, vo, k, hd, o0, l0, dir, tc, rt, late, wrong, watch, dive, sh:Z.sh, e:Z.e, x:Z.x, lt, hG, at, cov, hitT, blk:how==="blocked"?[0.25,hp[1]]:null, lr:c.lr!=null?c.lr:c.home} }
  /* the moment of the clip the men are at: the shot goes at its own pace, they carry on at theirs */
  function spMenT(c,t){ const M=c.lifeM; if(!M||t<=0.7)return t; const n=M.length-1, m=M[42]+hlClipMs(c,0.7,t); let i=43; while(i<n&&M[i]<m)i++; return Math.min(1,(i-1+Math.min(1,(m-M[i-1])/Math.max(1e-6,M[i]-M[i-1])))/n) }
  /* the dive: from the moment the shot is struck. Saves are reached; goals are dived at a beat late, or the wrong way
     when it goes in the other half of the goal from where he started */
  function keeperDive(c,t){
    const tb=0.7, ts=0.85; if(c.red||t<tb+0.04||setK(c)&&t<tb)return null;
    if(c.how==="over"||c.how==="wide")return null;
    const s=Math.min(1,(t-tb-0.04)/(ts-tb)), k=hlEase(s);
    let y=c.end[1]; if(c.kind==="goal"){ const wrong=((c.e&&c.e.u)||0)%3===0; y=wrong?0.5-(c.end[1]-0.5)*0.9:hlLerp(0.5,c.end[1],0.7) }
    const dir=y>0.5?1:-1; return {y:Math.max(0.44,Math.min(0.56,y)),k:k*(c.kind==="goal"?0.9:1),dir:dir} }
  /* the passes before a shot, at a pass's pace (23 December 2026). The move takes as long as the men's runs do, and the ball was spread over all of it: passes at
     6 to 9 metres a second, corners floating in at 5. In the 3D view the man on the ball keeps it, going forward with it, and plays it so that it gets there
     when the man it is for does: along the ground, or up and over for a cross, a long one and a corner. {bx,by,z in metres, the man on it, how long since he let go} */
  function spPass3(c,t,hd,tb){ tb=tb||0.7; const n=c.W.length, q=t/tb*(n-1), k=Math.min(n-2,Math.floor(q)), a=c.W[k], b=c.W[k+1], tk=tb*k/(n-1), seg=hlClipMs(c,tk,tb*(k+1)/(n-1))/1000, el=hlClipMs(c,tk,t)/1000, dx=(b[0]-a[0])*105, dy=(b[1]-a[1])*68, m=Math.hypot(dx,dy);
    if(!(seg>0)||m<0.5)return null; const cor=c.plan==="corner"&&k===0, up=cor||c.plan==="wing"&&k===n-2||m>29||k===n-2&&hd>0, v=cor?20:up?17.5:13.5, own=c.rec[k]===c.rec[k+1];
    const cd=cor?0:own?m:Math.min(m*0.3,Math.max(0,seg-m*0.7/v)*2.6), fl=Math.min(seg*0.95,own?0:(m-cd)/v), hold=seg-fl, last=k===n-2&&hd;
    if(el<hold||own){ const g=hold>0?cd/m*Math.min(1,el/(own?seg:hold)):0;
      /* a man with seconds on it shifts it to one side and comes back to play it (28 December 2026: he crept a metre and a half in four seconds); he lets it go from where he did before */
      let sx=0, sy=0; if(!own&&!cor&&!spDraw.noRun&&hold>0.9){ const A=Math.min(3,(2.2*hold-cd)/2); if(A>0.4){ const s=((strHash("sh3|"+Math.round(a[0]*1e4)+"|"+k)>>>0)%2?1:-1), w=Math.sin(Math.PI*Math.min(1,el/hold)), q=A*w*w; let S1=s; if(a[1]+S1*dx/m*A/68<0.04||a[1]+S1*dx/m*A/68>0.96)S1=-s; sx=-dy/m*S1*q/105; sy=dx/m*S1*q/68 } }
      return {bx:a[0]+(b[0]-a[0])*g+sx,by:a[1]+(b[1]-a[1])*g+sy,z:0,on:c.rec[k],ux:dx/m,uy:dy/m,off:0} }
    const u=Math.min(1,(el-hold)/fl), e=up?u:1-Math.pow(1-u,1.3), g=cd/m+(1-cd/m)*e, h=up?Math.min(5.5,0.6+1.25*fl*fl):0; return {bx:a[0]+(b[0]-a[0])*g,by:a[1]+(b[1]-a[1])*g,z:4*u*(1-u)*h+(last?hd*u:0),on:c.rec[k],ux:dx/m,uy:dy/m,off:el-hold,v:hold>0.05?Math.min(6,cd/hold):0,px:a[0]+(b[0]-a[0])*cd/m,py:a[1]+(b[1]-a[1])*cd/m} }
  /* a pass on the way to the chance is played where the man it is for can be (26 December 2026, from a film): the move had its own places for it, and a man the play had left 21 metres off was given 1.7 seconds. The ball
     lay there without him. The place comes toward him by what he cannot run; the last one, where the shot is hit, stays */
  function spReachW(c){ const n=c.W.length, tb=!spDraw.oldFb&&c.pre||0.7; if(n<3||spDraw.oldFb&&(c.pre||setK(c))||setK(c)&&!c.pre||c.plan==="corner"||!c.numsA)return; const s0=c.home?0:1, XA=spXI(c.pbFrom,c.tm), W=c.W.map(q=>q.slice()), at=k=>hlClipMs(c,0,tb*k/(n-1))/1000;
    for(let k=1;k<n-1;k++){ const i=c.rec[k]; if(i===c.rec[k-1]||c.plan==="wing"&&k===2)continue; /* the wing it goes down stays that wing */ let o=null, t0=0; for(let z=k-1;z>=0;z--)if(c.rec[z]===i){ o=W[z]; t0=at(z); break }
      if(!o){ const j=XA.nums.indexOf(c.numsA[i]), q=c._from[s0][j>=0?j:i]; if(!q)continue; o=s0?[1-q[0],1-q[1]]:q }
      const dx=(o[0]-W[k][0])*105, dy=(o[1]-W[k][1])*68, d=Math.hypot(dx,dy), r=5.6*Math.max(0,at(k)-t0-0.35)+0.5; if(d<=r)continue; let g=(d-r)/d;
      for(let z=0;z<4;z++,g*=0.7){ const X=W[k][0]+dx*g/105, Y=W[k][1]+dy*g/68; if(Math.hypot((X-W[k-1][0])*105,(Y-W[k-1][1])*68)<5)continue; W[k]=[X,Y].concat(W[k].slice(2)); break } }
    c.W=W; if(c.open)c.open.W=W }
  /* 31 December 2026 (Ian: "Just watched a goal where my player (not the striker but his teammate) was clearly in an offside position blocking the keeper"): the men who go into the box had their places and no line to keep. In 91 of 114 chances somebody was past the
     last defender but one as the shot was struck, and in 28 he stood between the ball and the goal (tools/measure/sc-offside.js). Where each has to be instead: level with the line, and out of the way of the shot */
  function spOns(c){ if(c._on)return c._on; const put=v=>Object.defineProperty(c,"_on",{value:v,writable:true,configurable:true,enumerable:false}); put([]); const O=[]; try{ const F=frame(null,900,560,c,0.699), D=F.def.filter(Boolean).map(q=>q[0]).sort((a,b)=>b-a), bx=F.b[0], by=F.b[1], line=Math.max(D[1]||0,bx), me=c.rec[c.rec.length-1], g=(1-bx)*105, yl=(0.5-by)*68;
      F.att.forEach((q,i)=>{ if(!q||!i||i===me)return; const back=Math.max(0,q[0]-(line-(0.35+0.25*(i%3))/105)), X=q[0]-back, a=(X-bx)*105, y=(q[1]-by)*68; let side=0; if(a>0.3&&a<g){ const u=a/g, lo=Math.min(0,(yl-3.66)*u)-1.1, hi=Math.max(0,(yl+3.66)*u)+1.1; if(y>lo&&y<hi)side=y-lo<hi-y?lo-y:hi-y } if(back>0||side)O[i]=[back,side/68] }) }catch(e){} return put(O),O }
  function frame(x,W,H,c,t){
    const n=c.W.length, tb=0.7, ts=0.85;
    let {bx,by,z}=ballAt(c,t); const K3=x&&M3.rec&&c.lifeM?spShot3(c):null, tau=K3?hlClipMs(c,tb,t)/1000:0, tm=K3?spMenT(c,t):t;
    if(K3){ if(t>=tb){ const q=K3.ball(tau); bx=1-q[0]/105; by=0.5+q[1]/68; z=(q[2]-0.15)*(1-2*PAD)/105 } else if(K3.hd&&t>tb*(n-2)/(n-1)&&!setK(c)){ const s=hlEase(t/tb*(n-1)-(n-2)); z=Math.max(z,2.1*(1-2*PAD)/105*s)+(c.plan==="corner"?0.03:0.02)*Math.sin(s*Math.PI)*s } }
    /* 31 December 2026 (Ian: "Ball seems to float around at times, again physics should be accurate"): the move that wins a penalty or a free kick, or ends in a red card, was still drawn the old way, the ball easing from man to man a metre and a half up at the pace of a jog: four and a half seconds in the air over 28 metres. It is passed like any other */
    const tP=!spDraw.oldFb&&c.pre||tb, PS=n<2||frame.oldP?null:c.pre?(!spDraw.oldFb&&x&&M3.rec&&t<c.pre?spPass3(c,t,0,c.pre):null):K3&&t<tb&&!setK(c)?spPass3(c,t,K3.hd?2.1:K3.vk?K3.h0-0.15:0):null; if(PS){ bx=PS.bx; by=PS.by; z=PS.z*(1-2*PAD)/105 }
    if(c.e&&c.e.pk&&c.pre&&t<c.pre&&x&&M3.rec&&M3.hud&&typeof m3StrapBox==="function")M3.hud.push(y=>{ const f1=Math.max(13,Math.round(W/46)), s="HOW IT WAS WON"; y.save(); y.font=`italic 700 ${f1}px 'Barlow Condensed',Impact,sans-serif`; const tw=y.measureText(s).width, y0=10+f1*2.6; y.textBaseline="middle"; y.fillStyle="#F2D24B"; y.fillRect(10,y0,tw+f1,f1*1.7); y.fillStyle="#10141c"; y.fillText(s,10+f1*0.5,y0+f1*0.9); y.restore() });   /* the card asked who takes it before the foul was seen (1 January 2027): now the foul comes straight after it, as a replay does on television */
    const prog=Math.min(1,t/tb);   // how far the attack has come
    const kA=c.kits[c.home?0:1], kD=c.kits[c.home?1:0];
    // positions are where each player is heading, averaged over the last moments: players accelerate and settle
    // rather than snap (a stateless lag, so a frame is the same however it's reached)
    const lag=(fn)=>{ const S=[0,0.02,0.04,0.06], out=[]; S.forEach((dt,q)=>{ const P2=fn(Math.max(0,tm-dt)); P2.forEach((p,i)=>{ if(!out[i])out[i]=[0,0,0]; if(!p)return; const wgt=4-q; out[i][0]+=p[0]*wgt; out[i][1]+=p[1]*wgt; out[i][2]+=wgt }) });
      return out.map(o=>o[2]?[o[0]/o[2],o[1]/o[2]]:null) };
    const att=lag(tt=>attAt(c,tt)), def=lag(tt=>defAt(c,tt,att));
    // round 103: in the full match the shot's move grows out of the play before it: each man starts from where the
    // touch-by-touch play had him (found by his shirt) and runs into the move's shape over its first moments
    // round 108: from where the pitch last drew them, when it just did (the shape's spot was a jump of its own)
    if(x&&c.pbFrom&&t<0.05&&!c._from){ const Q=spDraw.st; if(Q&&mNow()-Q.at<800&&Math.abs(Q.f-c.f)<0.06)Object.defineProperty(c,"_from",{value:Q.pos.map(A=>A.map(q=>q.slice())),writable:true,configurable:true,enumerable:false}); if(c._from&&!frame.oldR)spReachW(c) }
    const JN=c.join||0.16, far=c.plan==="corner"&&SP34()&&!spDraw.old; if(c.pbFrom&&t<(far?JN*3:JN)){ const wAt=(q,z)=>1-hlEase(Math.min(1,t/(far?JN*Math.max(1,Math.min(3,Math.hypot((q[0]-z[0])*105,(q[1]-z[1])*68)/14)):JN))) /* the farther he has to come, the longer he takes */, s0=c.home?0:1, w0=c.W[0], hx=s0?1-w0[0]:w0[0], hy=s0?1-w0[1]:w0[1], S=SP2()&&c._from?c._from:spShape(hx,hy,s0===0), fr=q=>s0?[1-q[0],1-q[1]]:q;
      const XA=spXI(c.pbFrom,c.tm), XD=spXI(c.pbFrom,c.opp);
      att.forEach((q,i)=>{ if(!q)return; const j=c.numsA?XA.nums.indexOf(c.numsA[i]):i, src=fr(S[s0][j>=0?j:i]), w=wAt(q,src); att[i]=[hlLerp(q[0],src[0],w),hlLerp(q[1],src[1],w)] });
      def.forEach((q,i)=>{ if(!q)return; const j=c.numsD?XD.nums.indexOf(c.numsD[i]):i, src=fr(S[1-s0][j>=0?j:i]), w=wAt(q,src); def[i]=[hlLerp(q[0],src[0],w),hlLerp(q[1],src[1],w)] }) }
    /* whoever is next on the ball sets off in time to be there when it is: the farther he has to come, the sooner. He was put on it as it arrived, from wherever he was: ten metres in half a second, or the ball lay there
       and rolled on without him (26 December 2026, from a film) */
    if(PS&&!frame.oldR){ const done={[PS.on]:1}, q0=t/tP*(n-1), at=m=>tP*m/(n-1); for(let m=Math.floor(q0)+1;m<n;m++){ const i=c.rec[m]; if(done[i]||!att[i])continue; done[i]=1; let p=0; for(let z=m-1;z>0;z--)if(c.rec[z]===i){ p=at(z+1); break }
      const w0=c.W[m-1], b=c.W[m], dx=(b[0]-w0[0])*105, dy=(b[1]-w0[1])*68, l=Math.hypot(dx,dy)||1, X=b[0]-dx/l*0.42/105, Y=b[1]-dy/l*0.42/68, R=hlClipMs(c,t,at(m))/1000, all=hlClipMs(c,Math.min(p,t),at(m))/1000, d=Math.hypot((X-att[i][0])*105,(Y-att[i][1])*68), need=Math.min(all,Math.max(0.5,d*1.5/5.6)), w=need>0.02?1-Math.min(1,R/need):1; if(w>0){ const e=w*w*(3-2*w); att[i]=[hlLerp(att[i][0],X,e),hlLerp(att[i][1],Y,e)] } } }
    if(PS&&att[PS.on]){ const w=PS.off>0?1-hlEase(PS.off/1.3):1, go=spDraw.oldM?0:(PS.v||0)*0.8*(1-Math.exp(-PS.off/0.8)), X=PS.off>0?PS.px+PS.ux*go/105:bx, Y=PS.off>0?PS.py+PS.uy*go/68:by, q=att[PS.on]; if(w>0)att[PS.on]=[hlLerp(q[0],X-PS.ux*0.42/105,w),hlLerp(q[1],Y-PS.uy*0.42/68,w)] }
    /* a penalty in the 3D view (Ian, 27 December 2026: "a penalty appear out of nowhere, no one was near the ball"): the sign came up over men milling about, the ball lay by itself and then slid to the spot.
       He is brought down, the ball runs loose, the referee points; he gets up, takes the ball to the spot, walks back and runs up. All in seconds from the foul, squeezed if the clip is short */
    const FKP=c.plan==="fk", PN=x&&M3.rec&&setK(c)&&c.pre&&!spDraw.oldPn&&t>c.pre-0.14?(()=>{ const F=c.W[n-1], Q=c.from, tot=hlClipMs(c,c.pre,tb)/1000, el=t>=c.pre?hlClipMs(c,c.pre,t)/1000:-hlClipMs(c,t,c.pre)/1000, up=F[1]<0.5?1:-1, L=[F[0]+0.9/105,F[1]+up*1.9/68], GD=FKP?(()=>{ const a=(1-Q[0])*105, b=(0.5-Q[1])*68, l=Math.hypot(a,b)||1; return [a/l,b/l] })():[1,0], M=FKP?[Q[0]-(GD[0]*3-GD[1]*1.6*up)/105,Q[1]-(GD[1]*3+GD[0]*1.6*up)/68]:[Q[0]-3.5/105,Q[1]-0.9/68], K=[Q[0]-0.45*GD[0]/105,Q[1]-0.45*GD[1]/68];
      const mt=(a,b)=>Math.hypot((b[0]-a[0])*105,(b[1]-a[1])*68), t1=2.7, t2=t1+1.1, t3=t2+mt(L,Q)/2+0.5, t4=t3+0.9, t5=t4+2, sc=Math.min(1,(tot-1.35)/t5), e=el/sc, mix=(a,b,u)=>{ const w=hlEase(m3ck(u,0,1)); return [hlLerp(a[0],b[0],w),hlLerp(a[1],b[1],w)] }, bk=(p,m)=>[p[0]-m/105,p[1]];
      const man=t>=tb?K:tot-el<1.15?mix(M,K,1-(tot-el)/1.15):e<t1?F:e<t2?mix(F,bk(L,0.4),(e-t1)/(t2-t1)):e<t3?mix(bk(L,0.4),bk(Q,0.4),(e-t2)/(t3-t2)):e<t4?bk(Q,0.4):mix(bk(Q,0.4),M,(e-t4)/(t5-t4)); if(c._fd==null){ let bd=99; c._fd=2; def.forEach((p,i)=>{ if(!p||!i||i===c.offD)return; const d=mt(p,F); if(d<bd){ bd=d; c._fd=i } }) }
      return {el,e,man,ball:t>=tb?null:el<0?null:e<t2?mix(F,L,e/0.9):e<t3?[man[0]+0.4/105,man[1]]:Q,F,near:e>t4+0.5&&tot-el>2.1,wait:e>=t4-0.1&&t<tb&&!spDraw.oldPf} })():null;
    if(PN){ if(t>=c.pre)att[c.rec[n-1]]=PN.man.slice(); if(PN.ball){ bx=PN.ball[0]; by=PN.ball[1]; z=0 } const i=c._fd, p=def[i], w=t<tb?hlEase(m3ck((PN.el+0.95)/0.9,0,1))*(1-hlEase(m3ck((PN.e-2.4)/2.6,0,1))):0; if(p&&w>0)def[i]=[hlLerp(p[0],PN.F[0]+0.75/105,w),hlLerp(p[1],PN.F[1]+0.45/68,w)];
      if(!FKP&&PN.el>0.15&&PN.e<5.5){ const [ax,ay]=P(W,H,c,c.from[0],c.from[1]), [vx,vy]=P(W,H,c,PN.F[0],PN.F[1]); m3Hint({spot:[ax,ay,vx,vy]}) } if(PN.near)m3Hint({cut:"man",side:c.home?0:1,why:FKP?"Free kick":"Penalty"}) }
    if(K3){ const S=K3.body(tau), w=hlEase((tau+1.3)/0.9), g=[1-S.out/105,0.5+S.lat/68]; if(def[0]&&w>0)def[0]=w<1?[hlLerp(def[0][0],g[0],w),hlLerp(def[0][1],g[1],w)]:g; const V=K3.cov; if(V&&tau>-3.2){ if(c._bk==null){ let bd=99; const own=c.e&&c.e.og&&c.idxD?c.idxD.findIndex((q,j)=>j>0&&q>=0&&((SEA.roster&&SEA.roster[c.opp])||[])[q]&&SEA.roster[c.opp][q].n===c.e.og):-1; (own>0?[own]:[1,2,3,4]).forEach(j=>{ const e=def[j]&&Math.hypot((def[j][1]-0.5)*68-V[1],(1-def[j][0])*105-V[0]); if(def[j]&&j!==c.offD&&e<bd){ bd=e; c._bk=j } }); c._bn=Math.max(1.2,Math.min(3.2,bd/5)) } const i=c._bk; if(def[i]&&tau>-c._bn){ const y=hlEase((tau+c._bn)/(c._bn-0.1)), z=K3.blk?hlEase(tau/(K3.hitT*0.85)):0, vo=hlLerp(V[0],K3.blk?K3.blk[0]:V[0],z), vl=hlLerp(V[1],K3.blk?K3.blk[1]:V[1],z); def[i]=[hlLerp(def[i][0],1-vo/105,y),hlLerp(def[i][1],0.5+vl/68,y)] } }
      if(tau>-1.3)m3Hint({gk:{P:K3,t:tau}}) }
    /* a shoot-out: the two sides wait on the halfway line, arm in arm, and the other goalkeeper stands off to one side */
    if(c.sk){ const sI=c.rec[n-1]; att.forEach((q,i)=>{ if(q&&i!==sI)att[i]=i?[0.505,0.5-(3+(i-1)*0.95)/68]:[0.845,0.13] }); def.forEach((q,i)=>{ if(q&&i)def[i]=[0.505,0.5+(3+(i-1)*0.95)/68] }); if(PN&&!PN.ball){ bx=c.from[0]; by=c.from[1] } }
    /* room for the man it is for: a team-mate leaves it to him, a defender is at his shoulder and not inside him */
    if(K3&&!c.red){ const S=att[c.rec[n-1]]; if(S)[[att,1.9],[def,0.85]].forEach(([A,R],q)=>A.forEach((p,i)=>{ if(!p||!i||!q&&i===c.rec[n-1])return; const dx=(p[0]-S[0])*105, dy=(p[1]-S[1])*68, m=Math.hypot(dx,dy); if(m>=R*1.6)return; const w=R+(m/(R*1.6))*(R*0.6), ux=m>0.05?dx/m:-0.6, uy=m>0.05?dy/m:(i%2?0.8:-0.8); A[i]=[S[0]+ux*w/105,S[1]+uy*w/68] })) }
    if(K3&&c.solo){ const S=att[c.rec[n-1]], w=hlEase((tau+3.6)/3.3); if(S&&w>0)def.forEach((p,i)=>{ if(!p||!i)return; const ah=(p[0]-S[0])*105, lat=(p[1]-S[1])*68; if(ah<-1.6||Math.abs(lat)>13)return; def[i]=[hlLerp(p[0],S[0]-(1.7+(i%3)*1.1)/105,w),hlLerp(p[1],S[1]+(lat<0?-1:1)*Math.max(1.1,Math.min(6,Math.abs(lat)))/68,w)] }) }
    if(!spDraw.oldOs&&SP34()&&!c.red&&!setK(c)&&t>0.25){ const O=spOns(c), w=hlEase(m3ck((t-0.25)/0.37,0,1))*(t>tb?1-hlEase(m3ck((hlClipMs(c,tb,t)/1000-0.8)/1.8,0,1)):1); if(w>0)O.forEach((o,i)=>{ const p=o&&att[i]; if(p)att[i]=[p[0]-o[0]*w,Math.max(0.01,Math.min(0.99,p[1]+o[1]*w))] }) }
    if(!x)return {att,def,b:[bx,by]};   // only asked where they are (hlLife)
    frame.dbg={att,def,home:c.home,numsA:c.numsA,numsD:c.numsD};   // for test/sc-clipjoin.js
    // round 108: the play after the clip starts where the clip leaves them (it cut back to the shape, up to 80 m a man)
    if(SP2()&&c.pbFrom&&spDraw.st&&typeof live!=="undefined"&&live&&live.pb&&live.pb.d===spDraw.st.d){ const Q=spDraw.st, sA=c.home?0:1, hm=q=>c.home?q:[1-q[0],1-q[1]];
      const XA=spXI(c.pbFrom,c.tm), XD=spXI(c.pbFrom,c.opp), put=(s,X,arr,nums)=>X.nums.forEach((nn,j)=>{ const i=nums?nums.indexOf(nn):-1; if(i>=0&&arr[i])Q.pos[s][j]=hm(arr[i]) });
      put(sA,XA,att,c.numsA); put(1-sA,XD,def,c.numsD); Q.f=Math.max(Q.f,c.f); Q.at=mNow() }
    const kick=t>=tb&&t<ts+0.02, sIdx=c.rec[n-1];
    const r=Math.max(5,W/80), [qx,qy]=P(W,H,c,Math.min(1.03,bx),by);
    // the move so far, faint, and the shot once it's struck
    const bEnd=c.pre||tb, pg=Math.min(1,t/bEnd);
    const done=[]; for(let q=0;q<=Math.min(n-1,Math.floor(pg*(n-1)));q++)done.push(P(W,H,c,c.W[q][0],c.W[q][1]));
    if(done.length){ done.push(t<bEnd?[qx,qy]:P(W,H,c,c.W[n-1][0],c.W[n-1][1])); hlPath(x,done,"rgba(255,255,255,.35)",[4,5],1.3) }
    if(t>=tb&&!c.red){ const a=P(W,H,c,c.from[0],c.from[1]); hlPath(x,[a,[qx,qy]],c.kind==="goal"&&t>=ts?"rgba(255,226,92,.85)":"rgba(255,255,255,.6)",null,1.8) }   // gold only once it's in
    const face=(px,py)=>Math.atan2(qy-py,qx-px);
    /* the one that will not count: off he goes, and a second and a half later he sees the flag */
    const DZ=c.how==="dis"&&t>=ts?hlClipMs(c,ts,t)/1000:-1; const vr=spVar(c), VT=vr?5.4:1.4; c.dg=DZ>VT?1:0;
    // the 3D view's celebration: he makes for the corner flag and the nearest four go after him
    if(M3.rec&&M3.rp&&!M3.rp.stop)M3.celC=c; else if(M3.rec&&M3.celC===c&&t<ts)M3.celC=null;
    if(M3.rec&&(c.kind==="goal"&&(!c.sk||c.skl)||DZ>=0)&&t>=ts+0.02&&att[sIdx]){ const sec=DZ>=0?Math.min(1.7,hlClipMs(c,ts+0.02,t)/1000):hlClipMs(c,ts+0.02,t)/1000+(M3.celC===c&&M3.cel||0), go=(p,q,m)=>{ const dx=(q[0]-p[0])*105, dy=(q[1]-p[1])*68, d=Math.hypot(dx,dy)||1, k=Math.min(1,m/d); return [p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k] };
      const s0=att[sIdx], s1=go(s0,[0.955,s0[1]<0.5?0.07:0.93],Math.max(0,sec-0.15)*5.6); att.map((p,i)=>[p?Math.hypot((p[0]-s0[0])*105,(p[1]-s0[1])*68):99,i]).filter(([d,i])=>i&&i!==sIdx&&att[i]).sort((a,b)=>a[0]-b[0]).slice(0,4).forEach(([d,i],q)=>{ const a=q*1.4+2.4; att[i]=go(att[i],[s1[0]+Math.cos(a)*0.018,s1[1]+Math.sin(a)*0.028],Math.max(0,sec-0.3)*7) });
      att[sIdx]=s1; const [cx,cy]=P(W,H,c,s1[0],s1[1]); if(!c.dg)hlCheer(x,cx,cy,r,null,0.5) }
    const dv=K3?null:keeperDive(c,t);
    /* an own goal: the picture goes to the man who put it in before it goes to them: hands on his head */
    const ogs=M3.rec&&K3&&c.e&&c.e.og&&c.kind==="goal"&&t>=ts&&c._bk!=null?hlClipMs(c,ts,t)/1000+(M3.celC===c&&M3.cel||0):-1; if(ogs>0.9&&ogs<3.6)m3Hint({cut:"man",side:c.home?1:0,why:"Own goal",og:1});
    def.forEach((p,i)=>{ if(i===c.offD&&!c.red)return; const [px,py]=P(W,H,c,p[0],p[1]);
      if(i===0&&dv){ const ang=((c.lr!=null?c.lr:c.home)?1:-1)*(dv.dir>0?Math.PI/2:-Math.PI/2); hlPlayer(x,px,py,r,hlKit("",c.gk[1]),Object.assign({dive:{ang:ang,k:dv.k}},typeof M3!=="undefined"&&M3.rec?{num:c.numsD?c.numsD[i]:NUM[i]}:{})); return }
      const sent=c.red&&i===(c.sentSlot!=null?c.sentSlot:2)&&t>=c.pre, fade=sent&&t>c.pre+0.1?Math.max(0.25,1-(t-c.pre-0.1)*1.8):null;
      hlPlayer(x,px,py,r,i?kD:hlKit("",c.gk[1]),{num:c.numsD?c.numsD[i]:NUM[i],sub:c.subD&&!sent&&W>=520?c.subD[i]:"",dir:face(px,py),alpha:fade,label:sent?c.nm:"",hot:sent}); if(i===0&&K3&&tau>-1.3)m3Pose("gk",0); if(ogs>0.5&&i===c._bk){ m3Pose("rue",1); if(ogs>0.9&&ogs<3.6)m3CutTo() } if(FKP&&K3&&M3.rec&&tau>0.3&&tau<0.5&&c._wl&&c._wl.indexOf(i)>=0&&(strHash("wlj|"+c.m+"|"+i)>>>0)%100<(K3.und?94:80))m3Ev("wjmp","wl|"+c.m+"|"+((c.e&&c.e.u)||0));
      if(PN&&i===c._fd&&PN.el>-0.3&&PN.el<0.3)m3Ev("slide","pnl|"+c.m+"|"+((c.e&&c.e.u)||0));
      if(sent&&M3.rec)M3.men[M3.men.length-1].o.card="#E3262F"; else if(sent){ x.save(); x.translate(px+r*1.3,py-r*1.6); x.rotate(0.2); x.fillStyle="#E3262F"; x.fillRect(-r*0.45,-r*0.65,r*0.9,r*1.3); x.strokeStyle="rgba(0,0,0,.5)"; x.lineWidth=0.8; x.strokeRect(-r*0.45,-r*0.65,r*0.9,r*1.3); x.restore() } });
    att.forEach((p,i)=>{ if(i===c.offA)return; const [px,py]=P(W,H,c,p[0],p[1]); const hot=!c.red&&i===sIdx&&t>=ts; hlPlayer(x,px,py,r,i?kA:hlKit("",c.gk[0]),{num:c.numsA?c.numsA[i]:NUM[i],sub:c.subA&&!hot&&(W>=520||i===c.rec[0])?c.subA[i]:"",dir:face(px,py),hot:hot,label:hot?c.nm:""}); if(K3&&i===sIdx&&t>=tb&&t<ts&&(K3.hd||K3.vk))m3Ev(K3.dvh?"dhead":K3.hd?"head":K3.vk,"ssh|"+c.m+"|"+((c.e&&c.e.u)||0)); if(c.dg&&i===sIdx&&M3.rec){ m3Ev("gst","dg|"+c.f+"|"+c.m+"|"+(((c.e&&c.e.u)||0)%2?"head":"hands")); if(DZ<VT+2.2&&(!vr||DZ>VT+1))m3CutTo() } if(PN&&i===sIdx){ if(PN.wait){ /* he goes back from the ball with his eyes on the goal: he turned round and walked away from it (31 December 2026, Ian: "lines up with back facing the keeper which is messed up") */ const g9=P(W,H,c,1,0.5); m3Pose("watch",Math.atan2(g9[1]-py,g9[0]-px)) } if(PN.near)m3CutTo(); if(PN.el>=0&&PN.el<0.3)m3Ev("fall","pnf|"+c.m+"|"+((c.e&&c.e.u)||0)) } });
    // the ball and the last few moments of its path
    const tr=[]; for(let q=PN&&PN.ball?0:8;q>=1;q--){ const b=ballAt(c,t-q*0.012); const pp=P(W,H,c,Math.min(1.03,b.bx),b.by); tr.push([pp[0],pp[1]-b.z*W]) }
    hlBall(x,qx,qy,r*0.55,z*W,t>0.1?tr:null);
    // the score bug, the commentary, and what happened
    const scored=c.kind==="goal"&&t>=ts, hs=c.sh+(scored&&c.home?1:0), as=c.sa+(scored&&!c.home?1:0);
    if(c.sk)spKickBox(x,W,H,c,t>=ts); hlBug(x,W,H,{home:c.home0,away:c.away0,hs:c.sh+(scored&&c.home&&!c.sk?1:0),as:c.sa+(scored&&!c.home&&!c.sk?1:0),hk:c.kits[0],ak:c.kits[1],clock:c.sk?"PENS":typeof M3!=="undefined"&&M3.rec&&!hlBug.old?spClkC(c):c.m+"'"});
    if(K3&&M3.rec)HL_SPORT.how3=t>=tb?K3.vk:"";   /* for the man with the microphone */
    const said=c.red?t>=c.pre+0.04:t>=ts&&(c.how!=="dis"||c.dg);
    if(K3&&M3.rec)HL_SPORT.how3=t>=tb?K3.vk:"";   /* for the man with the microphone */
    if(said&&c.text)hlTicker(x,W,H,c.red||c.sk?c.text:sayAs(scTold(c.text,c.e,spHow(c)),c.text),8+Math.max(10,Math.round(W/44))*1.7+6);
    if(typeof crMo==="function"){ const aS=c.home?0:1, kk=(c.f||"")+"|"+c.m+"|"+c.sh+"-"+c.sa+(c.so?"|so"+(c.soI||0):""); if(c.red){ if(said)crMo("red",aS,kk) } else { if(c.plan!=="fk"&&(PN?PN.el>0.9&&PN.el<4.4:c.plan==="pen"&&c.pre&&t>=c.pre+0.03&&t<tb))crMo("pen",aS,kk); if(t>=ts)crMo({goal:"goal",save:"save",post:"post",over:"wide",blocked:"line",wall:"line",wide:"wide",dis:c.dg?"offs":"goal"}[c.how]||"wide",c.how==="save"||c.how==="blocked"||c.dg?1-aS:aS,kk+(c.dg?"|d":"")) } }
    if(c.red){ if(said)hlBanner(x,W,H,`RED CARD! ${c.nm||""}`.trim(),{fill:"#E3262F"},(t-c.pre-0.04)/(1-c.pre)); return }
    if(c.plan!=="fk"&&(PN?PN.el>0.9&&PN.el<4.4:c.plan==="pen"&&c.pre&&t>=c.pre+0.03&&t<tb))hlBanner(x,W,H,"PENALTY!",null,PN?(PN.el-0.9)/3.5:(t-c.pre-0.03)/(tb-c.pre));
    if(c.how==="dis"&&t>=ts&&typeof m3Hint==="function"&&M3.rec){ if(c.dg)m3Hint({rsg:{k:vr&&DZ<VT+1?"tv":"ind",t:Math.max(0,vr?DZ-VT-(DZ<VT+1?0:1):DZ-1.4),t0:0.15,t1:3,id:"dg|"+c.f}}); else if(vr&&DZ>1.9)m3Hint({rsg:{k:"ear",t:DZ-1.9,t0:0.2,t1:4,id:"vr|"+c.f}}); if(vr&&DZ>3.5&&DZ<VT+1.25)m3Hint({cut:"ref"}) }
    const end=t>=ts?c.skl&&t>ts+0.06?`${c.sq[c.sq.length-1].win==="home"?c.home0:c.away0} win the shoot-out!`:({goal:c.sk?`${c.nm} scores!`:c.e&&c.e.og?`OWN GOAL! ${String(c.e.og).split(" ").slice(-1)[0]}`:hlGoalWord(c.gno||1,c.nm),save:"Saved!",post:"Off the post!",over:"Over the bar!",blocked:"Cleared off the line!",wall:"Into the wall!",wide:"Wide!",dis:c.dg?"NO GOAL! OFFSIDE":vr&&DZ>1.9?"VAR CHECK: POSSIBLE OFFSIDE":"IN THE NET..."})[c.how]||"":null;
    if(end)hlBanner(x,W,H,end,c.kind==="goal"?kA:null,(t-ts)/(1-ts));
  }
  /* the shoot-out's own score: a spot for every kick, filled as it goes in */
  function spKickBox(x,W,H,c,done){ const A=c.sq, n=c.soI+(done?1:0), draw=x=>{ const s=Math.max(11,Math.round(W/46)), h=s*1.45, y0=8+Math.max(10,Math.round(W/44))*1.7+8+(W<520?Math.max(10,Math.round(W/44))*1.9:0), rows=["home","away"].map((sd,i)=>({nm:i?c.away0:c.home0,K:A.filter((a,j)=>a.side===sd&&j<n).slice(-7),g:A.filter((a,j)=>a.side===sd&&j<n&&a.k==="goal").length,tot:A.filter((a,j)=>a.side===sd&&j<n).length,kit:c.kits[i]}));
      x.save(); x.font=`700 ${s}px system-ui,sans-serif`; x.textBaseline="middle"; const nw=Math.min(W*0.34,Math.max(...rows.map(r=>x.measureText(r.nm).width))), pn=Math.max(5,...rows.map(r=>r.K.length)), w=nw+pn*s*0.95+s*3.4, x0=8; x.fillStyle="rgba(8,14,20,.86)"; x.fillRect(x0,y0,w,h*2);
      rows.forEach((r,i)=>{ const y=y0+h*(i+0.5); x.fillStyle=r.kit.fill; x.fillRect(x0,y0+h*i,s*0.35,h); x.fillStyle="#F4F7F2"; x.textAlign="left"; x.fillText(r.nm,x0+s*0.8,y,nw); for(let k=0;k<pn;k++){ const a=r.K[k], px=x0+s*1.5+nw+k*s*0.95; x.beginPath(); x.arc(px,y,s*0.32,0,Math.PI*2); if(a){ x.fillStyle=a.k==="goal"?"#54D06A":"#E5484D"; x.fill() } else { x.strokeStyle="rgba(255,255,255,.45)"; x.lineWidth=1.2; x.stroke() } } x.fillStyle="#F2D24B"; x.textAlign="right"; x.fillText(String(r.g),x0+w-s*0.5,y) }); x.restore() };
    if(typeof M3!=="undefined"&&M3.rec)M3.hud.push(draw); else draw(x) }
  // round 72: the header's clock while a clip plays: the clip's minute
  const headClock=c=>c&&!c.so&&c.m!=null?c.m+"'":null;
  /* round 111: live player stats from the log, as far as the screen has shown: goals and shots */
  const lsOut=(rows,key,line)=>{ const T={}; Object.values(rows).forEach(r=>{ (T[r.tm]=T[r.tm]||[]).push(r) }); Object.keys(T).forEach(tm=>{ T[tm]=T[tm].sort(key).map(r=>({nm:r.nm,r,line:line(r)})).filter(r=>r.line) }); return T };
  function liveStats(L){ const rows={}, sur=n=>n?String(n).split(" ").slice(-1)[0]:"?";
    // round 136 (Muse: a keeper's saves read as every shot he faced): his saves are the shots on target he faced that didn't
    // go in (each side's saved shots counted here), extra time's too (a tie settled on penalties dropped its extra time from
    // the panel), and the keeper is the one the sheet had on, as in the box. Display only, so every engine (engine 43's box
    // counts regulation's saves, and its extra time shows none)
    const V44=true, SV={}, OW={};   /* OW: own goals put in for a side: nobody's goal, and the keeper has still let it in */
    const one=(d,fl)=>{ if(!d||typeof d.seg!=="number"||d.so&&!V44)return; let E=null; try{ E=hlEvPlan(L,d) }catch(e){ return } (E.clips||[]).forEach(c=>{ if(c.f>=fl||!c.tm||c.kind==="red"||c.so)return; if(V44&&c.kind==="save")SV[c.tm]=(SV[c.tm]||0)+1; if(!c.who)return; const key=c.tm+"|"+c.who, r=rows[key]=rows[key]||{tm:c.tm,nm:sur(c.who),full:c.who,g:0,s:0,on:0}; r.s++; if(c.kind==="goal"||c.kind==="save")r.on++; if(c.kind==="goal"){ if(c.e&&c.e.og)OW[c.tm]=(OW[c.tm]||0)+1; else r.g++ } }) };
    (typeof liveShownNow==="function"?liveShownNow():L.drives).forEach(d=>one(d.part||d,d.part?(L.pb&&L.pb.d===d.part?0:hlPartF(L,d)):9));
    const P=L.pb; if(P&&P.d&&!L.done)one(P.d,hlEvCurF(P.d));
    // round 121 (Ian: team stats; goalies' saves): each side's goals and shots from the same clips, and its goalie's saves
    let TLY=null; try{ if(typeof spTally==="function")TLY=spTally(L) }catch(e){ TLY=null }   /* round 151: the strip's own numbers, for the panel */
    const TT={}, tms=[L.g.home,L.g.away], tot=tm=>{ const R=Object.values(rows).filter(r=>r.tm===tm); return {g:R.reduce((t,r)=>t+r.g,0)+(OW[tm]||0),s:R.reduce((t,r)=>t+r.s,0)} };
    tms.forEach((tm,i)=>{ const me=tot(tm), op=tot(tms[1-i]), sv=V44?SV[tms[1-i]]||0:Math.max(0,op.s-op.g), R=(SEA.roster&&SEA.roster[tm])||[], gi=POS.findIndex(P=>/^(G|GK)$/.test(P.p)),
        ON=V44&&typeof scOnAt==="function"?scOnAt(L.drives,i?"away":"home",null):null, kj=ON&&Array.isArray(ON[0])&&ON[0].length?ON[0][0]:gi, gk=kj>=0&&R[kj]?sur(R[kj].n):null;
      TT[tm]=(TLY&&TLY.o&&TLY.o[i])?[["Shots",TLY.o[i].sh],["On target",TLY.o[i].sot],["Corners",TLY.o[i].corner],["Fouls",TLY.o[i].foul],["Offsides",TLY.o[i].off],["Saves",sv]]:[["Saves",sv]];   /* round 136 (Ian: shots and on target shown once): the strip above shows the shots and the score bug the goals, so the panel's team line is the saves */ if(gk)rows[tm+"|GK|"+gk]={tm,nm:gk,g:0,s:0,gk:1,sv,ga:op.g} });
    const T=lsOut(rows,(a,b)=>(a.gk||0)-(b.gk||0)||b.g-a.g||b.s-a.s,r=>r.gk?`${r.sv} saves, ${r.ga} against`:`${r.g?(r.g>1?r.g+" goals, ":"goal, "):""}${r.s} shot${r.s>1?"s":""}`); T.__team=TT; return T }
  /* where everybody stands with the ball at a place, for the playbook on the team page: the match's own table */
  const shapeAt=(bx,by,has,ap)=>{ const c0=spCtx; spCtx={ap:ap||["",""],pl:["balanced","balanced"]}; try{ return spShape2(bx,by,has) }finally{ spCtx=c0 } };
  return {shapeAt, liveStats, planOf:spPlan, spText, reveal:0.85, ambient:true, whole:true, m3:"soccer", spHow, clipLife:{L:105,W:68,v:7.6,b:27,join:0.5,shot:spShot3,least:(c,u,du)=>(c.plan==='pen'||c.plan==='fk')&&c.pre&&u+du>c.pre&&u<0.7?(u<0.655?800:640):0}, k3log:c=>{ const K=spShot3(c); return K&&Object.assign({},K,{ball:null,body:null}) }, aspect:0.62, clips, pitch, idle, frame, headClock, evPB, amb:(x,W,H,d,f)=>d&&f!=null&&d.seg!=null&&!d.ot&&!d.so?spDraw(x,W,H,d,f):ambient(x,W,H), playback:(L,d)=>hlEvPlayback(L,d), gameAt:hlEvAt, spPlan, spCounts, spShape, spCtxSet:c=>{ spCtx=c }, spDrawPos:()=>spDraw.pos||null, frameDbg:()=>frame.dbg||null, spDrawDbg:()=>spDraw.dbg, spXI, spTally, spTallyHTML};
})();
