/* ============ game screens: football ============ */
/* How a football game looks while you watch it: the scoreboard, the drive
   log and drive script, the call screen with the staff's advice, and the
   field view. The core runs the live game (start, tick, answer, finish);
   the sport supplies these, by these names:
     liveScoreboard, driveWord, driveScript, liveView, liveCallView,
     watchView, startWatch */

function startWatch(g){
  if(!g||!SEA.roster)return;
  const drives=(g.drives&&g.drives.length)?g.drives:null;
  watch={g:g, script:drives?driveScript(g,drives):gameScript(g,SEA.roster[g.home],SEA.roster[g.away],watchSeed(g)),
         i:-1, paused:(S.watchStep===true)};
  reveal=null;
  tickWatch();
}

/* Turn the real drives into readable lines, using the actual rosters. */
const FB_PICKER=[8,9,18,19,8,9,18,9];   // who makes an interception, by the drive's number: the corner (8), the safety (9), or their backups (18, 19: the nickel and the other safety)
/* round 79: the kicker has a name (Ian: "kicker name"). The roster has no kicker, so each club's is drawn from its name and
   the career's seed: the same man all career, and nothing the season plays out draws from it. */
function kickerName(team){ if(typeof fbSpecName==="function"){ const n=fbSpecName(team); if(n)return n }   // pro football's own kicker, where the club has one
  let h=2166136261; const k=String(team)+"|"+((typeof SEA!=="undefined"&&SEA&&SEA.seed)||0);
  for(let i=0;i<k.length;i++){ h^=k.charCodeAt(i); h=Math.imul(h,16777619)>>>0 } return playerName(new RNG(h)) }
/* round 79: one game clock for the rewatch's rows, the live header and the late calls' "about N minutes left"
   (Ian: "time left on calls"). Drives come about evenly through the game; overtime has no clock to give. The rows had
   their own: drive 7 at 12:25 in the second quarter whatever had gone before. */
/* round 113 (Ian: "the game clock is frozen through an entire drive and only updates after the drive"; Muse: it stepped
   back at a quarter's end): the clock runs on through a drive, play by play, from the drive's start to the next drive's,
   the drive's own jitter carried smoothly across, and a quarter's last drive runs down to 0:00 */
function fbClockF(q,x,total){ if(q>=5)return ""; const j=k=>((Math.floor(k)*37)%40), f=x-Math.floor(x), jit=j(x)*(1-f)+j(x+1)*f;
  const left=3600*(total-x)/total, inQ=Math.max(0,Math.min(900,Math.round(left-(4-q)*900-jit)));
  return Math.floor(inQ/60)+":"+String(inQ%60).padStart(2,"0") }
/* round 156: the recorded clock, read off the drive's own `left` (seconds remaining in the game) and shown as the
   time left in its quarter, which is what a scoreboard shows. */
const fbQn=q=>q>=5?"OT":"Q"+q;   /* the fifth period is overtime, and has no clock of its own */
function fbClockOf(q,left){ if(q>=5)return "";
  const inQ=Math.max(0,Math.min(900,Math.round(left-(4-Math.min(4,q))*900)));
  return Math.floor(inQ/60)+":"+String(inQ%60).padStart(2,"0") }
function fbClock(q,idx,total){ if(q>=5)return ""; const left=3600*(total-idx)/total, inQ=Math.max(5,Math.min(900,Math.round(left-(4-q)*900-((idx*37)%40))));
  return Math.floor(inQ/60)+":"+String(inQ%60).padStart(2,"0") }
/* round 79 (engine 7): the run of play's draw is seeded by the fixture, not the final score. Seeded by the score, a live
   game (no final score yet) drew other names than the finished one: 18 of 29 touchdowns named one scorer on the clip
   and another in the box score and the player's line (the testers' TD contradictions). The fixture is its two sides and the
   year: the recorded game keeps no week, and a rematch with the same home side only repeats the words. */
function fbScriptSeed(g){ return ENGINE_V>=7?strHash([g.home,g.away,(typeof SEA!=="undefined"&&SEA&&SEA.year)||0].join("|")):watchSeed(g) }
/* the man who played slot i on drive d (d.by names him: an injured starter's backup), for the leans */
function pOf(R,d,i,def){ if(!R)return null; const n=d.by&&d.by[(def?"d":"")+i]; return n?(R.find(p=>p&&p.n===n)||R[i]):R[i] }
/* round 151, second pass (Ian: the pitch, the feed and the box score should name the same man on the same play).
   The first pass had this line draw its own defender from its own stream, while the pitch drew a different one
   from round 114's fixed slot and the box counted a third from a seeded rate: three men, and two of them were
   not even about the same play, because a touchdown is its own clip and round 114's rule only ever fired on a
   drive's ordinary plays. Now there is ONE fact. The play carries the man who missed the tackle on it, stamped
   where the plays are built (d.pn's fifth element, a roster place in the DEFENDING club), and this reads it.
   So the feed names the man the pitch drew and the box credits, or says nothing: on a drive nobody watched there
   are no plays, and a name invented here would contradict the box score beside it. */
function fbMissedTackle(d,def){
  try{
    if(typeof ENGINE_V==="undefined"||ENGINE_V<51)return "";
    if(!d||!Array.isArray(d.pn)||!Array.isArray(def))return "";
    for(let k=d.pn.length-1;k>=0;k--){ const q=d.pn[k], t=q&&q[0];
      if(t===5||t===6){ const ri=q[4];
        if(ri==null||ri<0)return "";
        const m=def[ri]; if(!m||!m.n)return "";
        return ", "+String(m.n).split(" ").slice(-1)[0]+" missed the tackle" } }
    return "";
  }catch(e){ return "" } }
/* a game watched in the 3D view keeps a truer record of itself: penalties, the man who made the fourth down, a touchdown no longer than the field that was
   left. These move a live game's box score, so on engine 59 they wait for somebody to be watching in 3D; the next engine can have them always. */
function fbReal(){ return ENGINE_V>=60||ENGINE_V>=59&&typeof m3Flat==="function"&&!m3Flat() }
/* the man a big game may lose (core 59_playhurt): the quarterback, the back, a receiver or the tight end, whoever is best */
function phMan(t,R,h){ let b=null; (POS.length>10?[0,1,2,3,10]:[0,1,2,3]).forEach(i=>{ const j=fbOn(R,i,h,0); if(j!=null&&(b==null||R[j].r>R[b].r))b=j }); if(b==null)return null; const k=fbOn(R,b%POS.length,new Set([...h,b]),0); return {i:b,n:R[b].n,bk:k!=null?R[k].n:null} }
function driveScript(g,drives,rosters){
  const rng=new RNG(fbScriptSeed(g));
  const RH=rosters?rosters[0]:SEA.roster[g.home], RA=rosters?rosters[1]:SEA.roster[g.away];
  const OUTTXT={PUNT:["three and out","forced to punt","stalls out, punt","goes backwards, punt"],
                DOWNS:["turned over on downs"],MISS:["the field goal is no good"],   // a field goal: "the kick" read as a missed extra point (Grokbot)
                INT:["threw an interception"],FUM:["fumble, recovered by the defense"],
                /* round 154: the overtime's own outcomes. A TWO that scored and a SAF are handled above, by name. */
                TWO:["the two-point try is no good"],SAF:["tackled in the end zone \u2014 safety"]};
  const tot=typeof DRIVES_PER_TEAM!=="undefined"?DRIVES_PER_TEAM*2:24;
  // round 100: a game being played has no d.by yet (the season credits it at the end), so the line named an injured
  // starter while the box score named his backup (Grokbot: a receiver out for 14 weeks caught a 64-yard touchdown).
  // Until it's credited, the same rule the season uses (_creditV4, teamLines): a hurt man's backup plays his slot.
  const liveBy=!rosters&&typeof SEA!=="undefined"&&SEA&&SEA.talent&&typeof BK==="function"&&!(typeof ENGINE_V!=="undefined"&&ENGINE_V<4);
  // round 136 (engine 44): from the drive after you rest your starters, your side's men are each spot's next (the clips' too)
  const restI=liveBy&&typeof ENGINE_V!=="undefined"&&ENGINE_V>=44&&typeof live!=="undefined"&&live&&live.g===g&&live.restAt!=null?live.restAt:null;
  const byFor=(d,di)=>{ if(d.by||!liveBy)return d.by; const o={};
    const v26=typeof ENGINE_V!=="undefined"&&ENGINE_V>=26;
    const side=(tm,R,keys,bks,pre)=>{ if(!R)return; const hurt=new Set(phWith(d.phx,()=>SEA.talent.active(tm)).map(x=>x.idx)), k0=restI!=null&&di>=restI&&tm===S.myTeam?1:0;
      if(fbDeep(R)){ keys.forEach(i=>{ const j=fbOn(R,i,hurt,k0)!=null?fbOn(R,i,hurt,k0):fbOn(R,i,hurt,0); if(j!=null)o[pre+i]=R[j].n }); bks.forEach(b=>{ const j=fbOn(R,b%POS.length,hurt,1+k0); if(j!=null)o[pre+b]=R[j].n }); return }   // round 119 (engine 32): four deep, the first fit man in the starter's role, the next in the backup's
      const act=new Set(POS.map((P,i)=>hurt.has(i)?R[BK(i)]:R[i]).filter(Boolean));
      keys.forEach(i=>{ const p=hurt.has(i)?R[BK(i)]:R[i]; if(p)o[pre+i]=p.n }); bks.forEach(i=>{ const p=R[i]; if(p&&!act.has(p)&&!(v26&&hurt.has(i)))o[pre+i]=p.n }) };
    side(d.home?g.home:g.away,d.home?RH:RA,POS.length>10?[0,1,2,3,10]:[0,1,2,3],v26?[BK(1),BK(2),BK(3)]:[BK(2),BK(3)],"");
    side(d.home?g.away:g.home,d.home?RA:RH,[7,8,9],[BK(8),BK(9)],"d");
    return o };
  const v26=typeof ENGINE_V!=="undefined"&&ENGINE_V>=26;
  let pick9="";   /* who has just taken it: a man who runs one back is the man who took it (57_returns.js) */
  return drives.map((d0,di)=>{
    const d=d0.by||!liveBy?d0:Object.assign({},d0,{by:byFor(d0,di)});
    const off=d.home?RH:RA, def=d.home?RA:RH;
    // round 74: the names the season credited, if it has (d.by: whoever played that day, an injured starter's backup)
    const nm=i=>d.by&&d.by[i]?d.by[i]:off&&off[i]?off[i].n:"the offense";
    const dn=i=>d.by&&d.by["d"+i]?d.by["d"+i]:def&&def[i]?def[i].n:"the defense";
    let text, who=null, miss="", miss2="";   /* round 151: the missed tackle rides BESIDE the text, never inside it (see the note on fbMissedTackle) */
    const tl=d.kind==="TD"&&Array.isArray(d.tp)&&d.tp.length?d.tp[d.tp.length-1]:null;   /* 60.5: the play that scored, as it was called */
    if(d.rt)text=fbrText(d,d.rt==="int"||d.rt==="fum"?pick9||nm(9):d.rt==="blk"?nm(6):d.by&&d.by.ret||fbrMan(off));
    else if(d.kind==="TD"){
      // round 101 (engine 19): never longer than the field the drive had (a 64-yard touchdown from their 30 read in the full match
      // as a play that began behind where the drive did); the same draw
      const yr=Math.round(rng.range(2,64)), v19=typeof ENGINE_V!=="undefined"&&ENGINE_V>=19, y0=v19&&d.start!=null&&d.start<100?Math.max(1,Math.min(yr,100-d.start)):yr, cap=Math.min(d.rv&&d.rv.at&&!fbcOver(d.rv)?100-d.rv.at:99,d.cv&&(d.cv[2]||d.rv&&fbcSl(d.rv))?100-Math.min(90,d.cv[0]+Math.max(2,d.cv[1])):99,Array.isArray(d.pf)?Math.max(1,(d.cv&&d.pfn!=null?100-Math.min(90,d.cv[0]+Math.max(2,d.cv[1])):100-(d.start||0))-fbpAutos(d.cv&&d.pfn!=null?d.pf.slice(d.pfn):d.pf)):99), y=tl?tl[2]:d.rv&&fbcSl(d.rv)&&fbcOver(d.rv)&&!d.cv?100-d.rv.los:Math.min(y0,cap);   /* (60.9: the kick passed up on fourth down, and scored from there) */   /* a fourth down made at their 14 and then a 64-yard touchdown: the full match had to lose 53 yards on a sack to get back there */
      // round 91 (engine 14): who scores leans with the attributes (Arm against the back's Speed and Strength for pass or
      // run; a receiver's Hands and Speed for which one), the same draws as before
      const v14=typeof ENGINE_V!=="undefined"&&ENGINE_V>=14, pl=i=>v14?pOf(off,d,i):null;
      const lq=v14?fbLean(pl(0),fbK("arm",["arm","dac"])):1, lr=v14?fbLean(pl(1),fbK(["spd","str"],["elu","str"])):1, pp=0.56*lq/(0.56*lq+0.44*lr);
      if(tl?tl[0]==="pass":rng.r()<pp){ const u=rng.r(), v4=!(typeof ENGINE_V!=="undefined"&&ENGINE_V<4);
        let ri; if(!v14)ri=!v4?(u<0.62?2:3):u<0.42?2:u<0.68?3:u<0.86?BK(2):fbTeI();
        else { const I=[2,3,BK(2),fbTeI()], W=(v26?[0.31,0.24,0.24,0.21]:[0.42,0.26,0.18,0.14]).map((w,j)=>w*fbLean(pl(I[j]),fbK(["hnd","spd"],["sep","rte","hnd"]))*(v26&&I[j]>=POS.length&&d.by&&!d.by[I[j]]?0:1)), T=W.reduce((a,b)=>a+b,0); let x=u*T, j=0; while(j<3&&x>=W[j]){ x-=W[j]; j++ } ri=I[j] }
        who={k:"pass",i:ri,y:y}; text=`${nm(0)} ${y}-yd TD pass to ${nm(ri)}` }   // round 74: the backups catch some (a tight end, the slot): one receiver caught 30 in a season
      else if(tl?tl[1]!=="q":rng.r()<0.8){ const ri=v26&&d.by&&d.by[BK(1)]&&(((d.n||0)*0.7548776662+(di%7)*0.5698402910)%1)<0.3?BK(1):1;   // engine 26: the second back gets some (no draw)
        who={k:"run",i:ri,y:y}; text=`${nm(ri)} ${y}-yd TD run`; miss=fbMissedTackle(d,def) }
      else { const yq=Math.round(rng.range(1,12)), yy=tl?tl[2]:Math.min(cap,v19&&d.start!=null&&d.start<100?Math.max(1,Math.min(yq,100-d.start)):yq); who=v26?{k:"run",i:0,y:yy}:{k:"run",i:0}; text=`${nm(0)} ${yy}-yd TD run`; miss=fbMissedTackle(d,def) }
    } else if(d.kind==="FG"){ const r=Math.round(rng.range(19,ENGINE_V>=54?59:52));   /* round 154: no 52-yard wall on a save with no stall to read */ text=`${kickerName(d.home?g.home:g.away)} ${d.stall?fgDistance(d.stall):r}-yd field goal`; }   // the kick's own length (it was made up: 72 on one screen, 63 on another)
    else if(d.kind==="INT"){ let di=typeof ENGINE_V!=="undefined"&&ENGINE_V<4?8:FB_PICKER[(d.n||0)%FB_PICKER.length];
      if(typeof ENGINE_V!=="undefined"&&ENGINE_V>=14){ const I=v26?[8,9,BK(8),BK(9),7]:[8,9,BK(8),BK(9)], W=(v26?[2.2,2.0,1.4,0.9,1.1]:[2,3,2,1]).map((w,j)=>w*fbLean(pOf(def,d,I[j],true),fbK("cov",["bsk","cov","zcv"]))*(v26&&I[j]>=POS.length&&d.by&&!d.by["d"+I[j]]?0:1)), T=W.reduce((a,b)=>a+b,0); let x=(((d.n||0)*0.6180339887)%1)*T, j=0; while(j<I.length-1&&x>=W[j]){ x-=W[j]; j++ } di=I[j] }   // round 91: Coverage, by the drive's number (no draw)
      who={k:"int",i:di}; text=`intercepted by ${dn(di)}`; pick9=dn(di); if(d.dbl)miss2=", who fumbles it on the return and loses it" }   // engine 26: the linebacker too (a pick in five or so is a linebacker's)   // round 74: a corner or a safety (it was always the corner)
    else if(d.kind==="FUM"){ text=`fumble, recovered by ${dn(7)}`; pick9=dn(7); if(d.dbl)miss2=", who loses it again running it back" }
    else if(d.kind==="MISS"){ const r=Math.round(rng.range(38,ENGINE_V>=54?66:56));   /* round 154 */ text=`${kickerName(d.home?g.home:g.away)}'s ${d.stall?fgDistance(d.stall):r}-yd attempt is no good`; }
    /* round 154: the overtime's own plays. The two-point try is college's from the third overtime; the safety is
       the exception that ends a pro overtime before the other side has had the ball. */
    else if(d.kind==="TWO"&&d.pts>0){ text="two-point conversion is good"; }
    else if(d.kind==="SAF"){ text=`${dn(d.ot?0:7)} brings him down in the end zone \u2014 safety`; }   // no new draw here: the rows after it must not move
    else if(d.kind==="END"){ text=d.note||"ran out of time" }
    else { text=rng.pick(OUTTXT[d.kind]||["punt"]); if(d.blk)text=`punt blocked by ${dn(6)}`; else if(d.muff)text="punt dropped, and the kicking side has it back" }
    const sec=Math.max(5,Math.round(890-((d.n-1)%6+1)*140-rng.range(0,50)));   // (still drawn: the next row's draws stay as they were)
    /* round 156, the one ledger: where the game RECORDED how long each drive took (engine 55), show the recorded
       clock. fbClock below only interpolates from the drive's position, so for a game that carries the record the
       two could disagree, and the timeout card quotes the record. */
    const ck=(d.clocked&&d.left!=null)?fbClockOf(d.q,d.left)
            :ENGINE_V>=7?(fbClock(d.q,di,tot)||"OT"):Math.floor(sec/60)+":"+String(sec%60).padStart(2,"0");
    return {n:d.n,q:d.q,clock:ck,
      team:d.home?g.home:g.away, pts:d.pts, outcome:d.kind, text:text, who:who, miss:miss+miss2+(d.ev||[]).filter(e=>e&&e.k==="hurt").map(e=>". "+phSay(e)).join(""),
      start:d.start, end:d.pts>0?100:Math.min(95,d.start+20),
      yards:d.pts>0?100-d.start:Math.max(0,20),
      ball: d.home ? 100-(d.pts>0?100:d.start+18) : (d.pts>0?100:d.start+18),
      h:d.h, a:d.a};
  });
}

function watchView(){
  const g=watch.g, my=S.myTeam;
  const upto=watch.script.slice(0,Math.max(0,Math.min(watch.i+1,watch.script.length)));
  const cur=upto[upto.length-1]||null;
  const H=cur?cur.h:0, A=cur?cur.a:0;
  const done=watch.i>=watch.script.length;
  const kick=watch.i<0;
  const mine=(g.home===my)?H:A, theirs=(g.home===my)?A:H;
  const q=cur?cur.q:1;
  const venue=g.neutral?(g.site||"neutral site"):g.home;
  const OUT={TD:"TD",FG:"FG",SAF:"SAFETY",PUNT:"PUNT",DOWNS:"DOWNS",MISS:"NO GOOD",
             INT:"INT",FUM:"FUMBLE",HALF:"HALF",END:"END",TWO:"TWO-POINT"};   // round 154: college's third overtime on
  return `<div class="watchwrap">
    <div class="wtop ${done?(mine>theirs?'win':'loss'):''}">
      <div class="wlabel">${done?`FINAL &middot; ${watchRes(g,mine,theirs)}`
        :!done&&watch.hlClock&&typeof HL!=="undefined"&&HL.cur?`<span class="live"></span>${esc(watch.hlClock)}`:kick?`<span class="live"></span>KICKOFF &middot; ${esc(g.title||g.site||(g.home===my?"at home":"on the road"))}`
        :`<span class="live"></span>${fbQn(q)} ${esc(cur.clock)} &middot; drive ${cur.n}`}</div>
      <div class="wscore">
        <div class="wside ${A>H?'lead':''}"><span class="wt">${esc(g.away)}</span>
          <span class="wn">${A}</span></div>
        <div class="wside ${H>A?'lead':''}"><span class="wt">${esc(g.home)}</span>
          <span class="wn">${H}</span></div>
      </div>
    </div>
    ${typeof hlBox==="function"?hlBox():""}
    ${fieldSVG(g,cur,teamColor(g.home),teamColor(g.away),venue)}
    ${typeof HL!=="undefined"&&HL.cur&&HL.foot&&HL.footG===g&&!done?`<div class="fpos">${esc(HL.foot)}</div>`:cur?`<div class="fpos">${esc(cur.team)} ball &middot; started ${fbYd(cur.start)}
      &middot; ${cur.yards} yards</div>`
      :`<div class="fpos">Ready for kickoff at ${esc(venue)}</div>`}
    <div class="grouphead">Drive chart</div>
    <div class="plays">${upto.slice().reverse().map(e=>`<div class="play ${e.team===my?'mine':''}">
      <span class="pq">${fbQn(e.q)} ${e.clock}</span>
      <div class="ptxt"><b>${esc(e.team)}</b> ${esc(e.text)}${e.miss?esc(e.miss):""}
        <span class="dtag ${e.pts?'sc':''}">${OUT[e.outcome]||e.outcome}</span></div>
      <span class="pscore">${e.a}&ndash;${e.h}</span></div>`).join("")
      ||`<div class="empty">${owlMark(40)}<span>Waiting for the opening drive&hellip;</span></div>`}</div>
    <div class="actionbar">
      ${done?`<button class="wbtn" id="wrew" title="Or press the left arrow">&larr; Back into the game</button><button class="advance" id="wdone">Back to the season</button>`
      :`<div class="wspeed">${SPEEDS.map(s=>
          `<button class="spbtn" data-speed="${s[0]}"
            aria-pressed="${(S.watchSpeed||"normal")===s[0]}">${s[2]}</button>`).join("")}</div>
        <div class="wctl wctls">
          <button class="wbtn" id="wrew" title="Or press the left arrow">&larr; Back</button>
          <button class="wbtn" id="wpause">${watch.paused?"&#9654; Play":"&#10073;&#10073; Pause"}</button>
          <button class="wbtn ${watch.paused?'hot':''}" id="wstep" title="Or press the right arrow">Next drive &rarr;</button>
          <button class="wbtn" id="wskip">Skip</button>
          <input class="wscrub" id="wscrub" type="range" min="0" max="${Math.max(0,watch.script.length-1)}" value="${Math.max(0,Math.min(watch.i,watch.script.length-1))}" aria-label="Move through the game">
          <span class="wat" id="wat">${typeof watchAtLabel==="function"?watchAtLabel(watch.script[Math.max(0,Math.min(watch.i,watch.script.length-1))],watch.i):""}</span>
        </div>`}
    </div></div>`;
}

/* round 107: a yard line in words, from the side with the ball: own 45, midfield, their 45 ("own 55": Muse) */
function fbYd(n){ n=Math.round(n); return n<50?"own "+n:n===50?"midfield":"their "+(100-n) }
function fbVenueTag(){ const g=live.g, my=S.myTeam; return g.label?" &middot; "+esc(g.label):(g.neutral?" &middot; neutral site"+(g.site?", "+esc(g.site):""):(g.home===my?" &middot; at home":" &middot; on the road")) }
function liveScoreboard(){
  const g=live.g, my=S.myTeam;
  const H=liveH(), A=liveA();
  const last=live.drives[live.drives.length-1];
  // during a call it's the drive being played, not the last one finished (Grokbot: "KICKOFF" with a
  // fourth-and-3 call up, "drive 1" after the other side had scored)
  const ask=live.ask&&!live.ask.post;
  const q=ask&&live.ask.q?live.ask.q:last?last.q:1;
  const kick=!live.drives.length&&!ask;
  return `<div class="wtop">
    <div class="wlabel"><span class="live"></span>${live.hold&&!ask&&live.hold.clock?esc(live.hold.clock):kick&&!ask&&typeof HL!=="undefined"&&HL.cur&&hlHeadClock(HL.cur)?esc(hlHeadClock(HL.cur)):kick?"KICKOFF":(q>=5?"OT":"Q"+q)+(ENGINE_V>=7&&q<5?" "+((ask&&live.ask.dp&&live.ask.dp.sec!=null)?(fbFinV()?fbClockOf(q,live.ask.dp.sec):fbSecSay(live.ask.dp.sec)):(ask&&live.ask.dp&&live.ask.dp.clk)?live.ask.dp.clk:(ask?fbClock(q,Math.max(0,live.drives.length)+(live.ask.dp&&(live.ask.dp.k==="fourth"||live.ask.dp.k==="two")?0.7:0),DRIVES_PER_TEAM*2):last&&last.left!=null&&(fbFinV()||typeof m3On==="function"&&m3On())?fbClockOf(q,last.left):fbClockF(q,live.drives.length,DRIVES_PER_TEAM*2))):"")+" &middot; drive "+(live.drives.length+(ask?1:0))}
      ${fbVenueTag()}</div>
    <div class="wscore">
      <div class="wside ${A>H?'lead':''}"><span class="wt">${esc(g.away)}</span>
        <span class="wn">${A}</span></div>
      <div class="wside ${H>A?'lead':''}"><span class="wt">${esc(g.home)}</span>
        <span class="wn">${H}</span></div>
    </div></div>`;
}

/* round 120 (Ian: "in actual football it says who got the touchdown, the interception, the field goal"): a scoring drive
   or a turnover names the man, from the same script the box score and the watched game use (driveScript over the drives
   so far: its draws run in order, so a drive's line never changes as later drives come in) */
function fbChartLine(g,d){ if(!/^(TD|FG|MISS|INT|FUM)$/.test(d.kind))return driveWord(d);   /* round 154: TWO and SAF fall to driveWord, which names them */
  try{ const D=live&&live.drives&&live.drives.indexOf(d)>=0?live.drives:null; if(!D)return driveWord(d); const k=D.indexOf(d);
    const c=fbChartLine.c&&fbChartLine.c.g===g&&fbChartLine.c.n>=k+1?fbChartLine.c:(fbChartLine.c={g:g,n:D.length,R:driveScript(g,D)}); const t=c.R[k]&&c.R[k].text;
    return t?t:driveWord(d) }catch(e){ return driveWord(d) } }
/* round 137 (Ian: "move the stats below, not above. Ian does not read them where they are"): the play by play and
   the stats panel sit under the run of play, right above the action bar. The note is here and not in the markup
   because an HTML comment inside the template changes every golden's screens hash without changing a word a
   reader sees, which is exactly what it did. */
function liveView(){
  const g=live.g, my=S.myTeam;
  const shown=liveShown(), last=shown[shown.length-1]||null;   // round 111: the drives the screen has shown
  const venue=g.neutral?(g.site||"neutral site"):g.home;
  const OUT={TD:"TD",FG:"FG",PUNT:"PUNT",DOWNS:"DOWNS",MISS:"NO GOOD",INT:"INT",FUM:"FUMBLE",END:"END"};
  const ballOf=d=>{const end=d.pts>0?100:Math.min(95,d.start+18);
    return d.home?100-end:end};
  return `<div class="watchwrap">
    ${liveScoreboard()}
    ${typeof hlBox==="function"?hlBox():""}
    ${fieldSVG(g,last?{ball:ballOf(last)}:null,teamColor(g.home),teamColor(g.away),venue)}
    ${typeof HL!=="undefined"&&HL.foot&&HL.footG===g&&!live.done&&shown.length<=HL.footN?`<div class="fpos">${esc(HL.foot)}</div>`:last?`<div class="fpos">${esc(last.home?g.home:g.away)} ball &middot; started ${fbYd(last.start)}</div>`
          :`<div class="fpos">Ready for kickoff at ${esc(venue)}</div>`}
    ${[last,live.drives[shown.length],live.cutD].some(d=>d&&d.ot)?`<div class="fnote" style="margin:4px 0 8px">${live.eng&&live.eng.evAll?"Overtime. You call the plays you have asked for.":"Overtime. Your assistant makes the calls from here."}</div>`:""}<div class="grouphead">Drive chart</div>
    <div class="plays">${shown.slice().reverse().map(d=>{
      const tm=d.home?g.home:g.away;
      return `<div class="play ${tm===my?'mine':''}">
        <span class="pq">${fbQn(d.q)} &middot; ${d.n}</span>
        <div class="ptxt"><b>${esc(tm)}</b> ${esc(fbChartLine(g,d))}
          <span class="dtag ${d.pts?'sc':''}">${OUT[d.kind]||d.kind}</span></div>
        <span class="pscore">${d.a}&ndash;${d.h}</span></div>`}).join("")
      ||`<div class="empty">${owlMark(40)}<span>Waiting for the opening drive&hellip;</span></div>`}</div>
    ${typeof hlFeedHTML==="function"?hlFeedHTML():""}<div class="actionbar">
      <div class="wspeed">${SPEEDS.map(s=>`<button class="spbtn" data-speed="${s[0]}"
        aria-pressed="${(S.watchSpeed||"normal")===s[0]}">${s[2]}</button>`).join("")}</div>
      <div class="wctl">
        <button class="wbtn" id="wpause">${live.paused?"&#9654; Play":"&#10073;&#10073; Pause"}</button>
        <button class="wbtn ${live.paused?'hot':''}" id="wstep" title="Or press the right arrow">Next drive &rarr;</button>
        <button class="wbtn" id="wskip" title="Plays on at once and stops at your next call (or press Enter)">Skip to next call</button>
      </div>
    </div></div>`;
}

function driveWord(d){
  // read after the team's name, so each says what the team did ("Florida State the kick is no good",
  // "Denver overtime": Grokbot); an overtime drive is told by how it ended
  if(d.note&&d.note!=="overtime")return d.note;
  if(d.kind==="TD")return "touchdown";
  if(d.kind==="TWO")return d.pts>0?"two-point conversion":"missed the two-point try";   // round 154: college, from the third overtime
  if(d.kind==="SAF")return "tackled in the end zone, safety";                            // round 154: a pro overtime's one exception
  if(d.kind==="FG")return "field goal";
  if(d.kind==="INT")return "threw an interception";   // after the team's name ("TCU intercepted" read as TCU's catch: Grokbot)
  if(d.kind==="FUM")return "fumbled, recovered by the defense";
  if(d.kind==="MISS")return "missed the field goal";
  if(d.kind==="DOWNS")return "turned over on downs";
  if(d.kind==="END")return "ran out of time";
  return "forced to punt";
}

/* their defense, in numbers: the scouting report before kickoff; per drive of yours after (round 35) */
function fbEvidenceHTML(g,my,dp){
  const opp=g.home===my?g.away:g.home;
  if(dp.k==="prep"){ const R=dp.report, n=dp.n||6;
    return `<div class="evid"><div class="evh">${(function(){ var P=(typeof scoutPrior==="function")?scoutPrior(dp.gp):{full:true}; return P.full?esc(opp)+": their last "+n+" games on defense" : P.none?esc(opp)+": how this defense is built" : esc(opp)+": how this defense is built, with only "+P.few+" game"+(P.few>1?"s":"")+" on them"; })()}</div>${styleRosterLine(opp)}
      ${SCHEME_KEYS.map(k=>`<div class="evr"><span class="evk">${esc(SCHEMES[k].l)}</span><span class="evv">${scoutRow(R[k],n,dp.gp)}</span></div>`).join("")}
      <div class="evn">Most defenses have a way they like to play, but not every week. Get it right and the week's work shows; get it wrong and your offense plays into their hands until you change it.</div>${typeof pbKnown==="function"&&ENGINE_V>=51?`<div class="evn">${esc(pbKnown(opp))}</div>`:""}${splitNote(R)}${prepExtraHTML()}</div>` }
  if(dp.k!=="read"||!dp.tell)return "";
  const T=dp.tell, D=dp.tell2, n=Math.max(1,T.n), per=x=>(x/n).toFixed(1);
  const rows=[["Blitzes","bl"],["Safeties sitting deep","sh"],["Extra men in the box","bx"]];
  return `<div class="evid"><div class="evh">How ${esc(opp)} are defending you <span>${D?`per drive | last ${D.n} drives`:"per drive of yours"}</span></div>
    ${rows.map(r=>`<div class="evr ${T[r[1]]/n>=1.5?'hi':''}"><span class="evk">${r[0]}</span><span class="evv">${per(T[r[1]])}${D?` | ${D[r[1]]}`:""}</span></div>`).join("")}
    <div class="evn">${D?"Left: the whole game, per drive. Right: counts since half-time. ":""}Against a defense not built around it, about ${FB_READ.base.toFixed(1)} of each a drive; the one they're built around runs well above. A few drives is a small sample.</div></div>`;
}
function liveCallView(){
  const dp=live.ask.dp, g=live.g, my=live.ask.team||S.myTeam;
  const mine=live.ask.mine, theirs=live.ask.theirs;
  const whose=!live.h2h?"Your call"
    :esc((my===S.myTeam?S.career.name:S.coaches[live.h2h.coach].career.name)+"'s call \u00b7 "+my);
  return `<div class="watchwrap">
    ${liveScoreboard()}
    <div class="callbox">
      <div class="wlabel">${whose}</div>
      <div class="calltitle">${esc(dp.h)}</div>
      <div class="callscore">${esc(my)} ${mine} &middot; ${esc(g.home===my?g.away:g.home)} ${theirs}</div>
      <div class="callsub">${esc(dp.b)}</div>
    </div>
    ${dp.k==="atk"?fbaTop(g,my,dp):tnTop(g,my,dp)}${fbEvidenceHTML(g,my,dp)}
    ${(dp.k==="snap"||dp.k==="snapd")&&!dp.first?"":`<div class="grouphead staffhead">The staff room</div>
    <div class="staffroom">${staffAdvice(dp,{mine:mine,theirs:theirs,q:live.drives.length}).map(s=>
      `<div class="say"><span class="facewrap ${s.who}">${staffFaceOf(s.who)}</span>
        <div class="saybody"><span class="sayname">${esc(staffNameOf(s.who))}</span>
        <span class="saytext">${esc(staffLineOf(s.who,s.line))}</span></div></div>`).join("")}</div>`}
    ${dp.v97?fbkCards(dp,my,g):`<div class="callopts">${dp.opts.map(o=>
      `<button class="advance callbtn" data-call="${esc(o[0])}">${esc(o[1])}${(dp.k==="prep"||dp.k==="read")&&FB_ANSWERS[o[0]]?`<small>${esc(FB_ANSWERS[o[0]].d)}</small>`:dp.k==="atk"&&fbaDesc(o[0])?`<small>${esc(fbaDesc(o[0]))}</small>`:(dp.k==="hurt"||dp.k==="rule")&&tnDesc(dp,o[0])?`<small>${esc(tnDesc(dp,o[0]))}</small>`:""}</button>`).join("")}</div>`}
    ${dp.k==="fourth"?`<div class="callnote">The percentages are the chance this play works. After the game, the call is graded on what wins the game: a likely conversion can still be the wrong choice, and a long kick the right one.</div>`:""}
    <div class="grouphead">Drive chart</div>
    <div class="plays">${dp.k==="two"?(()=>{ const H=liveH(), A=liveA();   // the touchdown is on the board: on the chart too (it read 6-12 under 12-12)
      return `<div class="play mine"><span class="pq">${fbQn((live.drives[live.drives.length-1]||{q:1}).q)} &middot; ${live.drives.length+1}</span>
        <div class="ptxt"><b>${esc(my)}</b> touchdown, the try to come <span class="dtag sc">TD</span></div>
        <span class="pscore">${A}&ndash;${H}</span></div>` })():""}${live.drives.slice().reverse().slice(0,6).map(d=>{
      const tm=d.home?g.home:g.away;
      return `<div class="play ${tm===my?'mine':''}">
        <span class="pq">${fbQn(d.q)} &middot; ${d.n}</span>
        <div class="ptxt"><b>${esc(tm)}</b> ${esc(fbChartLine(g,d))}</div>
        <span class="pscore">${d.a}&ndash;${d.h}</span></div>`}).join("")}</div>
  </div>`;
}


/* ---- after the game: were your calls the better percentage play? ----
   Each call (fourth down, two-point try, the late and half-time calls) is
   replayed from the moment you made it, with every answer, over the same
   stretch of luck many times, every later call left to the usual choice.
   The verdict: whether your answer won as often as the best one. */
let VERDICT_RUNS=1200;          // replays per answer
const VERDICT_SLACK=0.03;        // within this of the best answer: a good call (it's close)
const VERDICT_BASE={chase:"normal",protect:"keep",half:"normal",two:"kick",onside:"normal",defend:"normal"};
// the tally is reads, as in every game; calls are priced in wins in the ledger line (round 37)
function verdictDefault(dp){ const o=dp.opts.map(x=>x[0]);
  if(dp.k==="fourth")return dp.rolled&&o.indexOf(dp.rolled)>=0?dp.rolled:o.indexOf("punt")>=0?"punt":"kick";   // what the computer would have done (round 43)
  return o.indexOf(VERDICT_BASE[dp.k])>=0?VERDICT_BASE[dp.k]:o[o.length-1] }
function callVerdicts(args,seed,answers,meHome){
  const KINDS={fourth:1,two:1,chase:1,protect:1,half:1,onside:1,defend:1};
  // the game as played: which asks were which
  const asks=gradeOnce("va"+seed,()=>{ const asks=[], e=makeLiveGame(new RNG(seed),...args); let i=0,g=0;
    while(g++<2000){ const r=e.next(); if(r.done)break;
      if(r.ask){ asks.push({dp:r.ask,mine:r.mine,theirs:r.theirs}); e.reply(answers[i]!==undefined?answers[i]:verdictDefault(r.ask)); i++ } } return asks });
  const out=[]; let judged=0;
  asks.forEach((A,j)=>{
    if(!KINDS[A.dp.k]||answers[j]===undefined)return;
    judged++;
    const opts=A.dp.opts.map(x=>x[0]), rate={};
    opts.forEach(o=>{ rate[o]=gradeOnce("vr"+seed+"|"+j+"|"+o,()=>{ let w=0;
      for(let m=0;m<VERDICT_RUNS;m++)w+=gradeOnce("v"+seed+"|"+j+"|"+o+"|"+m,()=>{
        const rng=new RNG(seed), e=makeLiveGame(rng,...args); let i=0,g=0,r;
        while(g++<2000){ r=e.next(); if(r.done)break;
          if(r.ask){ let v;
            if(i<j)v=answers[i];
            else if(i===j){ rng.f=mulberry32((seed^Math.imul(m+1,0x9E3779B1))>>>0); rng.sp=null; v=o }
            else v=verdictDefault(r.ask);
            e.reply(v); i++ } }
        return resultVal(r,meHome) });
      return w/VERDICT_RUNS }) });
    const pick=answers[j], best=opts.reduce((a,o)=>rate[o]>rate[a]?o:a,opts[0]);
    const lab=o=>(A.dp.opts.find(x=>x[0]===o)||[o,o])[1].split(" · ")[0];
    const spread=rate[best]-Math.min(...opts.map(o=>rate[o]));
    // within 3 points the replays can't separate the options: listed, not graded, so a coin flip is never a
    // tick (Grokbot: "6 of 7 right" with coin flips counted; it was 2 points)
    const pct=o=>Math.round(rate[o]*100), shown=pct(best)-Math.min(...opts.map(pct));   // round 71: the gap the card shows, not the rounded raw gap (15.5 vs 11.5 showed as 15 v 12 and was graded)
    if(shown<=Math.round(VERDICT_SLACK*100)){
      const cl={h:A.dp.h,spread:spread,pick:lab(pick),opts:opts.map(o=>[lab(o),Math.round(rate[o]*100)])};
      (out.closes=out.closes||[]).push(Object.assign({},cl)); delete out.closes[out.closes.length-1].spread;
      if(!out.close||spread>out.close.spread)out.close=cl;
      return }
    // the runner-up, so a right call still shows what it beat
    const alt=opts.filter(o=>o!==pick).reduce((a,o)=>a===null||rate[o]>rate[a]?o:a,null);
    out.push({k:"call",pick:pick,truth:best,right:rate[pick]>=rate[best]-VERDICT_SLACK,
      other:alt!==null?lab(alt):undefined, or:alt!==null?Math.round(rate[alt]*100):undefined,
      h:A.dp.h, mine:lab(pick), best:lab(best), pr:Math.round(rate[pick]*100), br:Math.round(rate[best]*100),
      rk:Object.fromEntries(opts.map(o=>[o,Math.round(rate[o]*100)])),     // every option's rate, for the post-game line
      pk:pick, keys:Object.fromEntries(opts.map(o=>[o,lab(o)])),
      odds:Object.fromEntries(opts.map(o=>[o,((A.dp.opts.find(x=>x[0]===o)||[o,""])[1].split(" · ").slice(1).join(", "))]))});
  });
  out.judged=judged;
  if(out.close)delete out.close.spread;                       // calls you made that could be graded, whether or not any were
  return out;
}
/* one scale for every verdict, the graded call and the post-game line alike (they disagreed: "about as
   often" above "wins clearly more often", 3 points "better call" and 7 "a little": Grokbot, Muse) */
const GAP_SAME=3, GAP_CLEAR=7;
function gapWord(d){ const a=Math.abs(d); return a<=GAP_SAME?"same":a<=GAP_CLEAR?"little":"clear" }
function readPickLabel(e){ if(e.k==="hurt"||e.k==="rule")return e.lab; if(e.waited)return "Wait and see"; if(e.k==="atk")return fbaLabel(e.pick); return e.k==="call"||e.k==="rest"?"":(FB_ANSWERS[e.pick]?FB_ANSWERS[e.pick].l:"") }
function readText(e){ if(e.k==="hurt"||e.k==="rule")return tnRead(e);
  if(e.k==="rest")return e.pick==="rest"?"You rested your starters: the backups ran the clock out, and the snaps they sat can't hurt them (half the chance of a knock this week).":"You kept your starters in until it was safe.";
  if(e.k==="atk")return fbaRead(e); if(e.k==="every")return fbeText(e); if(e.v97)return fbkRead(e); if(e.k==="snap")return fblRead(e);
  if(e.waited){ const t=SCHEMES[e.truth];
    return e.unclear?`You waited and saw: the report was split, so there was nothing to set up for. They were ${t.l}.`
      :e.right?`You waited, and it paid: the report pointed to ${SCHEMES[e.fav].l}, and they were ${t.l}.`:`You waited, and it cost you: the report was right, they were ${t.l}.` }
  if(e.k==="read"||e.k==="prep"){ const t=SCHEMES[e.truth], a=FB_ANSWERS[t.counter].l;
    if(e.k==="prep"&&e.unclear)return `The report was split, a coin flip, so it isn't graded either way. They were ${t.l}.`;
    return e.right?(e.k==="prep"?`Your game plan was right: they were ${t.l}.`:`Your read was right: they were ${t.l}.`)
      :`They were ${t.l}: the answer was "${a}".`+(sigOff(e)?sigNote(e):e.k==="read"&&e.evid&&e.evid!==e.truth&&SCHEMES[e.evid]?` The numbers at the time pointed to ${SCHEMES[e.evid].l}: a few drives can mislead.`:"") }
  if(e.k!=="call")return "";
  // every option's share of replays, so what was compared is on the screen
  if(e.rk&&e.keys){
    const ks=Object.keys(e.rk), lab=k=>e.keys[k]||k, mine=e.rk[e.pk], top=Math.max(...ks.map(k=>e.rk[k]));
    // the play's own odds beside the game's: "53% to convert" live and "won 71%" after are different numbers
    // (Grokbot read them as the live odds changing)
    const list=ks.slice().sort((a,b)=>e.rk[b]-e.rk[a]).map(k=>`"${lab(k)}"${e.odds&&e.odds[k]?` (${e.odds[k]})`:""} ${e.rk[k]}%`).join(", ");
    const gone=top<15, safe=Math.min(...ks.map(k=>e.rk[k]))>85;   // "mostly gone" at 30% and 26% in a 0-0 first quarter told the player nothing (Instinct)
    const d=mine-top, w=gapWord(d), best=ks.filter(k=>e.rk[k]===top&&k!==e.pk).map(lab)[0];
    // "mostly gone/won either way" only when the options were within the margin: with a real gap it said
    // that above a footer saying one "wins a little more often"
    const say=w!=="same"?(w==="little"?` "${best}" was a little better.`:` "${best}" was clearly better.`)
      :gone?" Neither saved it: the game was mostly gone whichever you chose."
      :safe?" The game was mostly won whichever you chose."
      :ks.every(k=>gapWord(e.rk[k]-top)==="same")?" Any of them was a good call.":" As good as any.";
    // each figure is that option's own win rate, replayed on its own: they don't add up to 100 (Muse: pairs summing
    // to 159% and 252% read as a mistake)
    return `${e.h}: replaying the rest of the game from that moment with each option, ${list} of the replays were won (each option's own rate). You chose "${lab(e.pk)}".${say}`;
  }
  // inside the margin the replays can't separate, both ways read the same:
  // a point either side isn't "the better call"
  const slack=Math.round(VERDICT_SLACK*100);
  if(e.right){ const o=e.pick===e.truth?e.other:e.best, or=e.pick===e.truth?e.or:e.br;
    if(o!==undefined&&Math.abs(e.pr-or)<=slack)
      return `${e.h}: "${e.mine}" and "${o}" won about as often (${e.pr}% and ${or}% of replays from that moment): ${Math.max(e.pr,or)<35?"neither saved it: the game was mostly gone either way.":Math.min(e.pr,or)>65?"the game was mostly won either way.":"either was a good call."}`;
    return `${e.h}: "${e.mine}" was the better call: ${e.pr}% of replays from that moment won, against ${or!==undefined?or:"?"}% for "${o||"the other"}".` }
  return `${e.h}: "${e.best}" was the better call, ${e.br}% of replays from that moment against your ${e.pr}%.`;
}
