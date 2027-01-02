/* ============ big moments (round 73) ============
   Instinct (Nov 12): "He had a hat-trick and the game said nothing ... hat-tricks, shut-outs, comebacks, walk-offs each
   get a banner and a staff reaction." A game you played says, on its result card, the night's big moment: each sport
   reads its own (sportMoments: a hat-trick, a walk-off, the last shot); every sport has the comeback and the shutout.
   Read from the game's own record, after it is played. Nothing here moves a game. */
const MOMENTS_ON=true;
const MOMENT_COMEBACK={football:14,basketball:15,hockey:3,soccer:2,baseball:4};   // down this many, and won
const MOMENT_SHUTOUT={football:1,hockey:1,baseball:1};                              // the sports where nil is rare
const MOMENT_ORDER=["walkoff","buzzer","winner","ot","late","hattrick","comeback","shutout","so"];
/* round 146: "in the " plus the fixture's title. Soccer's European tie is titled "Europe", so the result
   card read "Arsenal beat Bayern Munich 3-1 in the Europe." A competition can give the phrase instead
   (LEAGUE.cup.inPhrase); every other cup keeps "in the <title>" exactly as before. */
function compPhrase(g){ if(!g||!g.cup||!g.title)return "";
  const C=typeof LEAGUE!=="undefined"&&LEAGUE&&LEAGUE.cup;
  const v=(C&&C.inPhrase)?C.inPhrase(g):null;
  if(v!=null)return v?" "+esc(String(v)):"";
  return " in the "+esc(String(g.title)) }
function momentsOf(g,my){
  if(!MOMENTS_ON||!g||!g.drives||!g.drives.length||!my)return [];
  const meHome=g.home===my, sp=(typeof SPORT!=="undefined"&&SPORT.id)||"football", opp=meHome?g.away:g.home;
  let out=[]; try{ out=typeof sportMoments==="function"?sportMoments(g,my,meHome)||[]:[] }catch(e){ out=[] }
  const mine=meHome?g.hp:g.ap, theirs=meHome?g.ap:g.hp;
  if(g.winner===my){
    // the comeback: the deepest the game had you behind
    let down=0; g.drives.forEach(d=>{ const s=d.sh!==undefined?[d.sh,d.sa]:[d.h,d.a]; if(s[0]===undefined)return; const m=meHome?s[0]-s[1]:s[1]-s[0]; if(-m>down)down=-m });
    const th=MOMENT_COMEBACK[sp]||10;
    if(down>=th)out.push({k:"comeback", h:"Comeback", l:`${down} down against ${esc(opp)}, and you won ${mine}&ndash;${theirs}.`});
    if(MOMENT_SHUTOUT[sp]&&theirs===0)out.push({k:"shutout", h:"Shutout", l:`${esc(opp)} didn't score.`}) }
  return out.sort((a,b)=>MOMENT_ORDER.indexOf(a.k)-MOMENT_ORDER.indexOf(b.k));
}
/* on the result card: the biggest moment as the banner, any others as a line under it, and one of the staff on it */
function momentHTML(g,my,seed){
  const M=momentsOf(g,my); if(!M.length)return "";
  const top=M[0], more=M.slice(1);
  const s=typeof staffAside==="function"?staffAside("m_"+top.k,(seed|0)+(g.hp|0)*7+(g.ap|0)*3):null;
  return `<div class="momentcard"><div class="mhead">${esc(top.h)}</div><div class="mline">${top.l}</div>${more.map(x=>`<div class="mline more"><b>${esc(x.h)}.</b> ${x.l}</div>`).join("")}</div>`
    +(s?`<div class="say tight momentsay"><span class="facewrap ${s.who}">${staffFaceOf(s.who)}</span>
      <div class="saybody"><span class="sayname">${esc(staffNameOf(s.who))}</span><span class="saytext">${esc(staffLineOf(s.who,s.line))}</span></div></div>`:"");
}

/* ============ the box score (round 73) ============
   From the game's own record only: the team numbers the engine counted and the scorers the run of play named. Every
   number here adds up to the score (test/boxscore.js). A sport's player-by-player lines are kept out where they are
   drawn per player rather than counted in the game (they would not add up). Each sport: sportBox(g) -> HTML. */
/* round 79: the game's numbers so far, a tap away while it's on (Ian: "in-game stats"): the box score's team table from
   the stretches played. It stays open, or shut, as you left it, through the game's redraws. */
let liveStatsOpen=true;   /* round 152: open while a match is on, so a break shows the team table and the men without a tap (Ian, item 3). The player's own toggle still sticks for the rest of the session. */
function liveStatsHTML(){
  if(!MOMENTS_ON||typeof live==="undefined"||!live||!live.g||!live.drives||!live.drives.length||typeof sportBox!=="function")return "";
  /* round 152: hold the score exactly as liveBoxPatch does. liveH() does NOT read live.hold (measured: in soccer
     it returned 0-1 while the hold, and the screen, said 0-0), and this panel is now open through every highlight,
     so building it from the unheld score could put a goal in the box before the ball arrived. Ian: highlights keep
     the suspense. Not while a call is up, where the hold does not apply, which is what the patch path does too. */
  const Hd=(live.hold&&!live.ask)?live.hold:null;
  const H=Hd?Hd.h:(typeof liveH==="function"?liveH():0), A=Hd?Hd.a:(typeof liveA==="function"?liveA():0);
  /* round 152: liveShown(), the drives the player has actually been shown, exactly as liveBoxPatch has always
     built its box. This line used live.drives, which in Full match holds the play being narrated, so the panel
     put a goal in the box before the board showed it: measured, 753 frames in hockey and 1338 in baseball where
     the box led the scoreboard, in a mode where the published build drew no box at all. That was mine, from
     opening this panel in every mode. */
  const DR=(typeof liveShownNow==="function")?liveShownNow():live.drives.slice();
  let b=""; try{ b=sportBox(Object.assign({},live.g,{drives:DR,h:H,a:A,hp:H,ap:A,live:true}))||"" }catch(e){ b="" }
  /* round 152 (Ian, Tier 1 item 3): "At breaks in the game (like end of quarter, half time) you should always be
     able to see not only team stats but also player stats." The men's lines existed and were drawn only inside
     hlFeedHTML, which returns nothing unless the play-by-play is on or the mode is Full match, so the two panels
     were mutually exclusive: measured on the published build at 20 of 20 (five games, four modes), the team table
     without the men in key, goals and all, and the men without the team table in full. They travel together now,
     in the panel every live render appends. */
  const men=(typeof hlStatHTML==="function")?hlStatHTML(true):"";
  /* round 152: the box can be empty with men already on the page. Baseball in Full match does exactly this,
     because liveShown() holds back the play being narrated and its line score needs something to draw: returning
     "" there dropped the men as well, and live-both caught it (baseball/full, team stats NO, player stats NO). */
  if(typeof lvBox==="function")b=lvBox(b);
  if(!b&&!men)return "";
  /* round 152: the men sit OUTSIDE the panel, which is where Full match always drew them, and the collapsible
     panel keeps the team table alone. They cannot go inside it: a closed <details> hides its children through the
     UA stylesheet, and these carry their own display (.lstats is display:grid), so they were laid out and then
     left outside the document's own scroll height. Measured: panel 26px and closed, the men's block 213px at
     y=1375 with the document 1115 tall, so it was drawn where no scroll could reach it. The earlier probe called
     that "visible" off its rect, which is the trap this repo's notes already record. */
  /* round 152: ONE panel, holding the team table and the men, and open while a match is on (liveStatsOpen starts
     true) so a break shows both without a tap, which is what Ian asked for. The men cannot sit outside it: drawn
     as a sibling they landed flush to the page's left edge, under a second heading of their own, with the last row
     behind the action bar. Inside a CLOSED panel they were worse, laid out past the document's own scroll height
     where nothing could reach them (panel 26px, the block 213px at y=1375, document 1115 tall), because .lstats
     carries display:grid and defeats the UA rule that hides a closed panel's children. Open, both are in flow. */
  return `<details class="boxscore livestats"${liveStatsOpen?" open":""}><summary>Game stats so far</summary><div class="lsbox">${b}</div>${men}</details>` }
/* round 136 (Muse: "stats a stretch behind"): the live box score patched in place as the court plays (a sport that
   counts what the court has shown: HL_SPORT.liveLines; the page drew it once a stretch, at the stretch's start) */
let liveBoxK="";
function liveBoxPatch(){ try{ /* round 152: in Full match the live screen patches in place instead of re-rendering, so the panel that core
     99 appends on a render was never there at all once play began: measured, details.livestats absent in all five
     games in that mode while liveStatsHTML() was returning 2,124 characters. Put it up if it is missing. */
  if(typeof document!=="undefined"&&typeof live!=="undefined"&&live&&!live.done&&!document.querySelector("details.livestats")){
    const A=document.getElementById("app"), h=liveStatsHTML(); if(A&&h)A.insertAdjacentHTML("beforeend",h) }
  if(typeof document==="undefined"||typeof HL_SPORT==="undefined"||typeof HL_SPORT.liveLines!=="function"||typeof live==="undefined"||!live||live.done||typeof sportBox!=="function")return;
  const d=document.querySelector("details.livestats"); if(!d||!d.querySelector)return; const Hd=live.hold&&!live.ask?live.hold:null, H=Hd?Hd.h:liveH(), A=Hd?Hd.a:liveA();
  let b=sportBox(Object.assign({},live.g,{drives:typeof liveShownNow==="function"?liveShownNow():live.drives.slice(),h:H,a:A,hp:H,ap:A,live:true}))||"";if(b&&typeof lvBox==="function")b=lvBox(b); if(!b||(b===liveBoxK&&d.querySelector("table")))return; liveBoxK=b;
  /* round 152: write ONLY the team table's own container. This used to set the whole panel's innerHTML to the
     summary plus the table, which wiped the men's lines beside it: measured in basketball's Full match, the one
     game whose court patches a box as it plays. */
  const bx=d.querySelector(".lsbox"); if(bx){ bx.innerHTML=b; return }
  const sm=d.querySelector("summary"); d.innerHTML=(sm?sm.outerHTML:"<summary>Game stats so far</summary>")+`<div class="lsbox">${b}</div>`+((typeof hlStatHTML==="function")?hlStatHTML(true):"") }catch(e){} }
function boxHTML(g,open,step){
  if(!MOMENTS_ON||!g||!g.drives||!g.drives.length||typeof sportBox!=="function")return "";
  let b=""; try{ b=sportBox(g)||"" }catch(e){ b="" } if(!b)return "";
  // round 74: the players' lines, where they come from the game's own record (engine 4) and so add up to it
  let p=""; try{ const L=boxLines(g,step,true); if(L&&typeof sportBoxPlayers==="function")p=(typeof sportSheetNote==="function"?sportSheetNote(g,L):"")+(sportBoxPlayers(g,L,step)||"") }catch(e){ p="" }
  return `<details class="boxscore"${open?" open":""}><summary>Box score</summary>${b}${p}</details>` }
/* each side's players' lines for one game, from their game logs (round 74): [{n, i (roster place), pos, s (the line)}] */
// all (round 81): also the men who have moved clubs since (their row for that game is in their log wherever they are
// now): for a box score drawn when opened; the Scores toggle asks only the club's own roster
/* round 137: the headline's own ranking of the night's performances, lifted out of gameHeadline unchanged so the
   paragraph under it names the same man. Returns [[weight,phrase,x]] sorted, where x is the man's box line. */
function headlineCand(sp,BL,W,g,ws,ls,mg){
  const sur=n=>String(n||"").split(" ").slice(-1)[0], wd=n=>["no","one","two","three","four","five","six"][n]||String(n), z=v=>v||0;
  const cand=[]; let cur=null; const add=(w,t)=>{ if(w>0)cand.push([w,t,cur]) };
  const sides=W?[W===g.home?"home":"away"]:["home","away"];
  sides.forEach(sd=>(BL[sd]||[]).forEach(x=>{ cur=x; const o=x.s||{}, n=sur(x.n);
    if(sp==="football"){ if(z(o.ptd)>=3)add(50+o.ptd*5,`${n} throws ${wd(o.ptd)} touchdowns`); if(z(o.ryd)>=100)add(40+o.ryd/10,`${n} runs for ${o.ryd}`);
      if(z(o.cyd)>=100)add(38+o.cyd/10,`${n} has ${o.cyd} receiving yards`); if(z(o.rtd)>=2)add(42+o.rtd*4,`${n} runs in ${wd(o.rtd)}`); if(z(o.ctd)>=2)add(41+o.ctd*4,`${n} catches ${wd(o.ctd)} touchdowns`);
      if(z(o.ints)>=2)add(45,`${n} picks off ${wd(o.ints)} passes`); if(z(o.sck)>=2)add(36+o.sck*3,`${n} has ${wd(o.sck)} sacks`); if(z(o.pyd)>=250)add(30+o.pyd/25,`${n} throws for ${o.pyd}`) }
    else if(sp==="basketball"){ if(z(o.pts)>=18)add(o.pts,`${n} scores ${o.pts}`); if(z(o.reb)>=15)add(o.reb*1.4,`${n} pulls down ${o.reb} rebounds`); if(z(o.ast)>=12)add(o.ast*1.8,`${n} hands out ${o.ast} assists`) }
    else if(sp==="hockey"){ if(z(o.goals)>=3)add(60,`${n} scores a hat trick`); else if(z(o.goals)===2)add(40,`${n} scores twice`); else if(z(o.goals)===1&&mg===1&&z(o.ast)>=1)add(25,`${n} scores and sets one up`);
      if(z(o.so)>=1&&z(o.sv)>0)add(45,`${n} stops all ${o.sv}`); else if(z(o.sv)>=38)add(30,`${n} makes ${o.sv} saves`) }
    else if(sp==="soccer"){ if(z(o.goals)>=3)add(60,`${n} scores a hat-trick`); else if(z(o.goals)===2)add(40,`${n} scores twice`); else if(z(o.goals)===1&&ws===1&&ls===0)add(35,`${n} scores the only goal`);
      if(x.pos==="GK"&&z(o.cs)>=1&&z(o.sv)>=5)add(30,`${n} keeps a clean sheet`) }
    else if(sp==="baseball"){ if(z(o.hr)>=2)add(45+o.hr*5,`${n} homers ${o.hr===2?"twice":wd(o.hr)+" times"}`); else if(z(o.hr)===1&&z(o.rbi)>=3)add(35+o.rbi,`${n} homers and drives in ${wd(o.rbi)}`);
      else if(z(o.rbi)>=4)add(30+o.rbi,`${n} drives in ${wd(o.rbi)}`); if(z(o.ip)>=27&&z(o.er)===0)add(55,`${n} throws a shutout`); if(z(o.k)>=10)add(36+o.k,`${n} strikes out ${o.k}`) } }));
  cand.sort((a,b)=>b[0]-a[0]); return cand }
/* round 114 (Ian: headlines): a newspaper line for a finished game, from its own box score: the night's best performance
   on the winning side (either side in a draw) and how it was won. Every word is the box score's or the score's. */
function gameHeadline(g,step){ try{
  if(!g||g.hp===undefined||(!g.winner&&!g.draw))return "";
  const BL=boxLines(g,step); if(!BL)return "";
  const sp=typeof SPORT!=="undefined"?SPORT.id:"", W=g.winner, Ls=W?(W===g.home?g.away:g.home):null, ws=W===g.home?g.hp:g.ap, ls=W===g.home?g.ap:g.hp, mg=Math.abs(g.hp-g.ap);
  const sur=n=>String(n||"").split(" ").slice(-1)[0], wd=n=>["no","one","two","three","four","five","six"][n]||String(n), z=v=>v||0;
  const cand=headlineCand(sp,BL,W,g,ws,ls,mg);
  const star=cand.length?cand[0][1]:"";
  const ROUT={football:21,basketball:20,hockey:4,soccer:3,baseball:7}[sp]||99, CLOSE={football:3,basketball:3,hockey:1,soccer:1,baseball:1}[sp]||0;
  const how=g.pens?" on penalties":g.so?" in a shootout":g.ot?(sp==="soccer"?" after extra time":" in overtime"):"";
  const sc=W?`${ws}&ndash;${ls}`:`${g.hp}&ndash;${g.ap}`;
  const body=W?`${esc(W)} ${how?"beat":mg>=ROUT?"rout":mg<=CLOSE?"edge":"beat"} ${esc(Ls)} ${sc}${how}`:`${esc(g.home)} and ${esc(g.away)} draw ${sc}`;
  return star?`${esc(star)} as ${body}`:body.charAt(0).toUpperCase()+body.slice(1) }catch(e){ return "" } }
/* round 137 (Ian: "Game summaries are too thin. 'Fischer throws three touchdowns as Louisiana Tech edge Auburn
   48-45' should be a short paragraph with the key takeaways"). A paragraph of two to four sentences under the
   headline, built on the same rule as the headline: every figure is the box score's or the score's and nothing is
   inferred. The result, then the best line on the winning side said in full, then the other side's best man, then
   one team fact the box can carry. Nothing is said about why, because the box score does not know why. */
function storyNum(n){ return n===1?"a":String(n) }
function storyJoin(L){ L=L.filter(Boolean); return L.length<2?(L[0]||""):L.slice(0,-1).join(", ")+" and "+L[L.length-1] }
/* the outer join, over clauses that already carry an "and" of their own: "ran for 121 yards and a touchdown, and
   caught 2 passes" rather than three "and"s in a row */
function storyBits(L){ L=L.filter(Boolean); if(L.length<2)return L[0]||"";
  const deep=L.some(x=>/ and /.test(x));
  return L.slice(0,-1).join(", ")+(deep?", and ":" and ")+L[L.length-1] }
const STORY_W=["no","One","Two","Three","Four","Five","Six","Seven","Eight","Nine","Ten"];
/* a man's game in words, from his own line: the two or three figures that say the most. A key his line does not
   carry drops out, so an older engine's shorter line still reads. Numerals throughout, "a" for a single one. */
function storyMan(sp,x){
  const o=(x&&x.s)||{}, z=v=>v||0, bits=[];
  const td=n=>z(n)?` and ${storyNum(z(n))} touchdown${z(n)===1?"":"s"}`:"";
  if(sp==="football"){
    if(z(o.att))bits.push(`completed ${z(o.cmp)} of ${z(o.att)} for ${z(o.pyd)} yards${td(o.ptd)}`);
    if(z(o.car)>=5||z(o.ryd)>=20)bits.push(`ran ${z(o.car)} time${z(o.car)===1?"":"s"} for ${z(o.ryd)} yards${td(o.rtd)}`);
    if(z(o.rec))bits.push(`caught ${z(o.rec)} pass${z(o.rec)===1?"":"es"} for ${z(o.cyd)} yards${td(o.ctd)}`);
    if(!bits.length&&(z(o.tkl)||z(o.sck)||z(o.ints)))bits.push(`made ${z(o.tkl)} tackle${z(o.tkl)===1?"":"s"}`+
      (z(o.sck)||z(o.ints)?` with ${storyJoin([z(o.sck)?`${storyNum(o.sck)} sack${o.sck===1?"":"s"}`:"",z(o.ints)?`${o.ints===1?"an interception":o.ints+" interceptions"}`:""])}`:""));
    if(z(o.int)&&z(o.att))bits.push(`threw ${o.int===1?"an interception":o.int+" interceptions"}`);
  } else if(sp==="basketball"){
    const ex=[]; if(z(o.reb)>=5)ex.push(`${o.reb} rebounds`); if(z(o.ast)>=4)ex.push(`${o.ast} assists`);
    if(z(o.stl)>=3)ex.push(`${o.stl} steals`); if(z(o.blk)>=3)ex.push(`${o.blk} blocks`);
    bits.push(`scored ${z(o.pts)}${ex.length?" with "+storyJoin(ex):""}`);
  } else if(sp==="hockey"||sp==="soccer"){
    const kp=x&&(x.pos==="G"||x.pos==="GK");
    if(kp)bits.push(`made ${z(o.sv)} save${z(o.sv)===1?"":"s"}`+(z(o.so)||z(o.cs)?`${sp==="hockey"?" for the shutout":" and kept the clean sheet"}`:z(o.ga)?`, beaten ${o.ga===1?"once":o.ga===2?"twice":o.ga+" times"}`:""));
    else { if(z(o.goals))bits.push(`scored ${o.goals===1?"once":o.goals===2?"twice":o.goals+" times"}`);
      if(z(o.ast))bits.push(`set up ${o.ast===1?"another":o.ast}`);
      if(!bits.length&&z(o.shots||o.sog))bits.push(`had ${z(o.shots||o.sog)} shot${z(o.shots||o.sog)===1?"":"s"}`) }
  } else if(sp==="baseball"){
    if(z(o.ip)){ const whole=Math.floor(z(o.ip)/3), part=z(o.ip)%3;
      bits.push(`allowed ${z(o.er)} earned run${z(o.er)===1?"":"s"} over ${whole}${part?" "+part+"/3":""} inning${whole===1&&!part?"":"s"}`+(z(o.k)?` with ${o.k} strikeout${o.k===1?"":"s"}`:"")) }
    else { const ex=[]; if(z(o.hr))ex.push(`${o.hr===1?"a home run":o.hr+" home runs"}`); if(z(o.rbi))ex.push(`${o.rbi} driven in`);
      if(z(o.ab))bits.push(`went ${z(o.h)} for ${z(o.ab)}${ex.length?" with "+storyJoin(ex):""}`) }
  }
  return bits.length?storyBits(bits):"" }
/* one fact about the sides, summed off the same box lines. Said only where the box carries it. */
function storyTeamFact(sp,g,BL,told){   /* told: the interceptions the paragraph has already given to a man */
  const z=v=>v||0, sum=(sd,k)=>(BL[sd]||[]).reduce((t,x)=>t+z((x.s||{})[k]),0);
  const H=g.home, A=g.away, two=(k,w,n)=>{ const h=sum("home",k), a=sum("away",k); if(h===a&&h)return `The ${n} were level at ${h} apiece`;
    return h+a>0?`${esc(h>=a?H:A)} ${w}, ${Math.max(h,a)} to ${Math.min(h,a)}`:"" };
  if(sp==="football"){ const ti=sum("home","ints")+sum("away","ints");
    if(ti>(told||0))return `${ti===1?"One pass was":(STORY_W[ti]||ti)+" passes were"} picked off between them`;
    const hy=sum("home","pyd")+sum("home","ryd"), ay=sum("away","pyd")+sum("away","ryd");
    if(hy+ay>0)return `${esc(hy>=ay?H:A)} made the yards, ${Math.max(hy,ay)} to ${Math.min(hy,ay)}` }
  if(sp==="basketball")return two("reb","took the boards","rebounds");
  if(sp==="hockey")return two("sog","had the shots","shots on goal");
  if(sp==="soccer")return two("shots","had the shots","shots");
  if(sp==="baseball")return two("h","out-hit them","hits");
  return "" }
function gameStory(g,step){ try{
  if(!g||g.hp===undefined||(!g.winner&&!g.draw))return "";
  const BL=boxLines(g,step); if(!BL)return "";
  const sp=typeof SPORT!=="undefined"?SPORT.id:"", W=g.winner, Ls=W?(W===g.home?g.away:g.home):null;
  const ws=W===g.home?g.hp:g.ap, ls=W===g.home?g.ap:g.hp, mg=Math.abs(g.hp-g.ap);
  const sur=n=>String(n||"").split(" ").slice(-1)[0];
  const ROUT={football:21,basketball:20,hockey:4,soccer:3,baseball:7}[sp]||99, CLOSE={football:3,basketball:3,hockey:1,soccer:1,baseball:1}[sp]||0;
  const how=g.pens?" on penalties":g.so?" in a shootout":g.ot?(sp==="soccer"?" after extra time":" in overtime"):"";
  /* the best line on a side, by the same weights the headline ranks on: its own stat, not a judgement */
  const wSide=W?(W===g.home?"home":"away"):(g.hp>=g.ap?"home":"away"), lSide=wSide==="home"?"away":"home";
  /* the man the headline named, where it named one, so the two never disagree. The headline's thresholds are high
     (a hat trick, 38 saves, 100 yards), so most games give it nobody: then the best line on each side by its own
     figures, which is what a reader wants from a paragraph even on a quiet night. */
  const worth=x=>{ const o=(x.s||{}), z=v=>v||0;
    if(sp==="football")return z(o.ptd)*22+z(o.pyd)*0.08+z(o.rtd)*20+z(o.ryd)*0.14+z(o.ctd)*20+z(o.cyd)*0.12+z(o.ints)*18+z(o.sck)*9+z(o.tkl)*1.2;
    if(sp==="basketball")return z(o.pts)+z(o.reb)*1.1+z(o.ast)*1.4+z(o.stl)*2+z(o.blk)*2;
    if(sp==="hockey")return z(o.goals)*12+z(o.ast)*6+z(o.sv)*0.8+z(o.so)*10+z(o.sog)*0.5;
    if(sp==="soccer")return z(o.goals)*14+z(o.ast)*7+z(o.sv)*1.2+z(o.cs)*5+z(o.shots)*0.6;
    if(sp==="baseball")return z(o.hr)*12+z(o.rbi)*5+z(o.h)*3+z(o.k)*1.6+(z(o.ip)?z(o.ip)*0.7-z(o.er)*3:0);
    return 0 };
  const bestBy=sd=>{ const L=(BL[sd]||[]).slice().sort((a,b)=>worth(b)-worth(a)); return L.length&&worth(L[0])>0?L[0]:null };
  const cand=headlineCand(sp,BL,W,g,ws,ls,mg);
  const headMan=cand.length&&cand[0][2]&&(BL[wSide]||[]).indexOf(cand[0][2])>=0?cand[0][2]:null;

  const S1=W?`${esc(W)} ${how?"beat":mg>=ROUT?"routed":mg<=CLOSE?"edged":"beat"} ${esc(Ls)} ${ws}&ndash;${ls}${how}${compPhrase(g)}.`
            :`${esc(g.home)} and ${esc(g.away)} drew ${g.hp}&ndash;${g.ap}${how}.`;
  /* settled after time: the headline has said the result, so the paragraph opens with how (27 December 2026: the same words stood twice, and a man beaten in overtime was never told who did it) */
  const LD=W&&how&&typeof sportStoryLead==="function"?sportStoryLead(g,W,Ls,`${ws}&ndash;${ls}`):null;
  const bw=headMan||bestBy(wSide), bl=bestBy(lSide), out=[LD?LD.s:S1];
  /* two men of one surname, one on each side, read as a contradiction in a paragraph: both get their full name
     (Grokbot: "Same surnames on both teams"). */
  /* and so does anybody the paragraph names who has a namesake on the other side (Instinct, 29 December: "Pike also scored for Winnipeg", under a hat trick by Boston's Pike) */
  const tw=(()=>{ const a=new Set((BL.home||[]).map(x=>sur(x.n))), t=new Set(); (BL.away||[]).forEach(x=>{ if(a.has(sur(x.n)))t.add(sur(x.n)) }); return t })(), nm=x=>esc(tw.has(sur(x.n))?x.n:sur(x.n));
  if(bw){ const ph=storyMan(sp,bw); if(ph)out.push(`${nm(bw)} ${ph}.`) }
  if(bl&&(!bw||bl!==bw)){ const ph=storyMan(sp,bl); if(ph)out.push(`For ${esc(W?Ls:g.away)}, ${nm(bl)} ${ph}.`) }
  /* round 147 (Instinct, 10 Dec 2026): "the recap forgot the match-winner. Won 2-1 at Slavia; the recap says
     'Perez scored once' and never names Hewitt, who scored the 79th-minute winner. A game whose identity is
     remembering what happened can't drop the decisive goal." The paragraph names ONE man a side, the best by
     `worth` above, and in a goal sport a man who scored once with four shots outranks the man who scored the
     winner. So in soccer and hockey every other scorer is named too: no goal in a game goes unattributed. */
  /* round 147. The other scorers, because the recap named one man a side and a 3-2 could leave three goals
       unmentioned. ONE sentence at most, and only when there is room: this paragraph is two to four sentences
       by design and test/game-story.js:60 enforces it. The first version pushed one sentence PER SIDE, before
       the out.length<4 guard below, so a four-sentence recap became five and the tier caught it. */
    if(sp==="soccer"||sp==="hockey"){
      const named=[bw,bl].filter(Boolean), parts=[];
      ["home","away"].forEach(sd=>{
        const others=(BL[sd]||[]).filter(x=>((x.s||{}).goals||0)>0&&named.indexOf(x)<0&&!(LD&&LD.who===x.n&&g[sd]===W&&x.s.goals===1));
        if(!others.length)return;
        parts.push([storyJoin(others.map(x=>nm(x)+(((x.s||{}).goals||0)>1?` (${(x.s||{}).goals})`:""))),esc(g[sd])]);
      });
      const al=named.some(x=>((x.s||{}).goals||0)>0)||LD&&LD.who?" also":""; /* "also" only when somebody has been said to score (1 January 2027: two goalies were named, and then "Nowak also scored") */
      if(parts.length&&out.length<4)out.push(parts.length===1
        ? `${parts[0][0]}${al} scored for ${parts[0][1]}.`
        : `${parts[0][0]}${al} scored for ${parts[0][1]}, and ${parts[1][0]} for ${parts[1][1]}.`);
    }
    const told=sp==="football"?[bw,bl].filter(Boolean).reduce((t,x)=>{ const ph=storyMan(sp,x), o=x.s||{}; return t+(/interception/.test(ph)?(o.att?o.int||0:o.ints||0):0) },0):0, tf=storyTeamFact(sp,g,BL,told); if(tf&&out.length<4)out.push(tf.charAt(0).toUpperCase()+tf.slice(1)+".");
  return out.length>1?out.join(" "):"" }catch(e){ return "" } }
/* every man who has had a line, with his: one who came up for a few games and went back, or passed through waivers and away, is on no roster, and his games' box scores had a hole where he was (2 January 2027) */
const SEA_MEN=new Set();
function boxGone(T){ const on=new Set(), o=new Map(); T.forEach(t=>(SEA.roster[t]||[]).concat(SEA.pen&&SEA.pen[t]||[]).forEach(p=>p&&on.add(p.n))); SEA_MEN.forEach(p=>{ if(!on.has(p.n)&&!p.rp)o.set(p.n,p) }); return [...o.values()].map(p=>[p,-1]) }
function boxLines(g,step,all){
  if(typeof ENGINE_V==="undefined"||ENGINE_V<4||step===undefined||step===null||typeof SEA==="undefined"||!SEA||!SEA.roster)return null;
  const out={home:[],away:[]}, w=glStride();
  ["home","away"].forEach(sd=>{ const tm=g[sd], oi=NAMES.indexOf(sd==="home"?g.away:g.home), hf=sd==="home"?1:0;
    // every roster, the opponent's too (round 85: a man traded to the club he'd played against left the box score of that
    // game); his row's opponent and ground already say which side he was on
    /* round 146: the `all` pool was NAMES, the LEAGUE's own clubs, so a club outside it (a continental club in
       a European tie) was never scanned and its side of the box score came out empty while boxLines(g,step)
       with no flag returned its 15 men. Measured on the build before the fix: boxLines(g,step,true) gave 0 men
       for RB Leipzig, Villarreal, Roma and PSV Eindhoven, and the games that still passed the test only did so
       because a scorer's name appears elsewhere in the markup. Add this game's own clubs when NAMES lacks them;
       for the six other sports every club is in NAMES, so `extra` is empty and nothing changes. */
    const extra=[g.home,g.away].filter(t=>t&&NAMES.indexOf(t)<0);
    const scan=all?(extra.length?NAMES.concat(extra):NAMES):null;
    const pool=all?scan.flatMap(t=>(SEA.roster[t]||[]).map((p,i)=>[p,t===tm?i:-1])).concat(boxGone(scan)):(SEA.roster[tm]||[]).map((p,i)=>[p,i]);
    pool.forEach(([p,i])=>{ if(!p||!p.gl)return;
      for(let j=p.gl.length-w;j>=0;j-=w){ if(p.gl[j]<step)break;
        // (round 82: and the score: a cup week can hold a league game and a cup tie with the same club at the same ground,
        // and the box score showed the other game's lines)
        if(p.gl[j]===step&&p.gl[j+1]===oi&&(p.gl[j+2]&1)===hf&&((p.gl[j+2]&2)>0)===!!g.cup&&(p.gl[j+3]===undefined||p.gl[j+3]===(sd==="home"?g.hp:g.ap))&&(p.gl[j+4]===undefined||p.gl[j+4]===(sd==="home"?g.ap:g.hp))){ const P=POS[p.gl[j+5]]; if(!P)break; const o={}; (STAT_KEYS[P.p]||[]).forEach((k,q)=>o[k]=p.gl[j+6+q]); if(typeof logMore==="function"){ const n0=(STAT_KEYS[P.p]||[]).length; logMore(P.p).forEach((k,q)=>{ if(p.gl[j+6+n0+q])o[k]=p.gl[j+6+n0+q] }) }
          out[sd].push({n:p.n,i:i,pos:P.p,s:o}); break } } }) });
  return out.home.length||out.away.length?out:null;
}
/* ---- ratings out of 10 (23 December 2026, Ian) ----
   What a man's line was worth (the sport's ratingRaw) against the usual for his place (RATE_AV: the mean and the spread, measured over a few hundred games), with a little for the result. An ordinary game
   is about 6.4, a good one 7.5, one in fifty is a 9, and nobody is ever given his number for who he is: the same line earns the same mark */
function rate10(x,g,sd){ if(!x||!x.s||typeof ratingRaw!=="function")return null; const f=sd==="home"?g.hp:g.ap, a=sd==="home"?g.ap:g.hp, M=RATE_AV(x.pos), v=ratingRaw(x,f,a); if(!M||!isFinite(v))return null; const z=(v-M[0])/M[1]+(f>a?0.12:f<a?-0.12:0); return Math.max(1,Math.min(10,6.4+(z>=0?3.85*(1-Math.exp(-z/2.3)):-3.6*(1-Math.exp(z/2))))) }
function rateCell(x,g,sd){ const k=x&&g&&typeof lvKept==="function"&&SEA?lvKept(lvKey(SEA.year,g.home,g.away,g.hp,g.ap),sd,x.n):null, r=k!=null?k:rate10(x,g,sd); return r==null?"":`<b style="color:${r>=8?"#7CF2A0":r>=6?"var(--bone)":r>=5?"#F4C95D":"#FF7A6B"}">${r.toFixed(1)}</b>` }
/* "J. Smith": a name short enough for a box score's column */
function boxName(n){ const w=String(n||"").split(" "); return w.length>1?w[0][0]+". "+w.slice(1).join(" "):String(n||"") }
/* one side's table under its name */
/* round 136 (Ian): box scores in the teams' colours: each side's heading carries its colour, its players' names its ink */
function boxHead(g,sd,cls){ const t=g[sd]; return `<div class="boxhead${cls?" "+cls:""}" style="color:${teamInk(t)};border-left:3px solid ${teamColor(t)};padding-left:6px">${esc(t)}</div>` }
function boxInk(g,sd,rows){ const k=teamInk(g[sd]); return rows.map(r=>Object.assign({},r,{c:r.c.map((c,i)=>i?c:`<span style="color:${k}">${c}</span>`)})) }
function boxSide(g,sd,head,rows){ return rows.length?boxHead(g,sd)+statTable(head,boxInk(g,sd,rows),1):"" }
/* a team table: first column the label, then a column per side */
/* round 136 (Ian: "team stats layout even"): the label and the two sides in even columns, each side's under its colour */
function boxTeams(g,rows,homeFirst){ const L=homeFirst?["home","away"]:["away","home"], hd=sd=>`<th style="width:28%;text-align:center;padding:4px 6px;color:${teamInk(g[sd])};font-weight:700;border-bottom:2px solid ${teamColor(g[sd])}">${esc(tAb(g[sd]))}</th>`;
  const R=rows.filter(Boolean).map(r=>`<tr style="border-bottom:1px solid rgba(255,255,255,.05)"><td style="text-align:left;padding:4px 6px">${esc(r[0])}</td>${(homeFirst?[r[2],r[1]]:[r[1],r[2]]).map(v=>`<td style="text-align:center;padding:4px 6px">${String(v)}</td>`).join("")}</tr>`).join("");
  return `<div style="overflow-x:auto;margin:4px 0 12px"><table style="border-collapse:collapse;font:12px/1.3 var(--mono);width:100%;table-layout:fixed"><tr><th style="width:44%"></th>${L.map(hd).join("")}</tr>${R}</table></div>` }

/* ---- round 79: any game's sheet, from the players' game logs (Ian: "When you go to scores ... you should be able to
   click on a game to see the box scores and team and player stats"). The computer's games keep no play-by-play, but
   every player's line is logged, so any game this season has its box: each side's players by position group, with
   the columns their player pages use, and the sport's own note (baseball's decisions). Engine 4 seasons on. */
function gameSheet(g,step){
  const BL=boxLines(g,step,true); if(!BL)return "";
  const side=sd=>{ const groups=[]; BL[sd].forEach(x=>{ const cols=(typeof statCols==="function"?statCols(x.pos):[]).concat(typeof logMoreCols==="function"?logMoreCols(x.pos,BL[sd]):[]), key=cols.map(c=>c[0]).join("|");
      const o=Object.assign({g:1},x.s); if(!Object.keys(x.s).some(k=>x.s[k]))return;
      let G=groups.find(y=>y.key===key); if(!G){ G={key:key,cols:cols,rows:[]}; groups.push(G) }
      G.rows.push({c:[esc(boxName(x.n))+` <span style="color:var(--muted)">${esc(x.pos)}</span>`].concat(cols.map(c=>esc(String(c[1](o)))))}) });
    return groups.length?boxHead(g,sd)+groups.map(G=>statTable([""].concat(G.cols.map(c=>c[0])),boxInk(g,sd,G.rows),1)).join(""):"" };   // round 136: in the team's colours
  const note=typeof sportSheetNote==="function"?sportSheetNote(g,BL):"";
  return note+side("away")+side("home");
}

/* round 81: watch a computer game. Played again from the dice it was played on (Season._rp), with what it was played
   with; shown only when it ends exactly as recorded. Nothing is stored: the drives live as long as the watch. */
function replayGame(g,step){
  try{ if(!SEA||!SEA._rp||g.drives)return g.drives?g:null;
    const k=[step,g.home,g.away,g.cup?1:0].join("|"), E=SEA._rp.get(k); if(!E)return null;
    const r=new RNG(0); r.a=E.ra; r.sp=E.rs;
    const gs=playGame(r,E.eh,E.ea,E.ph||"balanced",E.pa||"balanced",E.go?JSON.parse(E.go):null);
    const h=gs.h, a=gs.a, hp=g.hp!==undefined?g.hp:g.h, ap=g.ap!==undefined?g.ap:g.a;
    if(h!==hp||a!==ap)return null;
    if(E.st){ const st=JSON.parse(E.st); (gs.drives||[]).forEach((d,i)=>{ const x=st[i]; if(!x)return; if(x[0])d.by=x[0]; (d.ev||[]).forEach((e,j)=>{ const y=x[1]&&x[1][j]; if(!y)return; if(y[0])e.nm=y[0]; if(y[1])e.an=y[1]; if(y[2])e.dp=y[2]; if(y[3])e.un=y[3]; if(y[4])e.og=y[4] }) }) }
    const out=Object.assign({},g,{drives:gs.drives,replayed:true});
    /* round 155: a sport may need one more pass before its box can be drawn. Hockey's ice time is worked out in
       the LINES pass (hockey 10_players.js, engine 34 and up), which writes it onto drives[0], and that pass
       runs only inside Season._creditV4 when the game is first played. A finished game keeps no drives, so the
       minutes went with them: a finished game's box score had no ice-time column while the season totals and the
       player page carried the same numbers all along. Measured on a replayed game: with the pass re-run over the
       replayed drives the box goes from 1103 to 1321 characters and the column appears, 36 men filled.
       The hook gets the REPLAYED game, never the stored one, and must credit nothing: crediting is _creditV4's
       own loop over what teamLines RETURNS, and this throws that return value away. */
    if(typeof sportReplayFill==="function")try{ sportReplayFill(out,step) }catch(e){}
    return out }catch(e){ return null } }
