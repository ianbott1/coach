/* ============ players you care about ============ */
/* Your best players as people: how they're playing lately (form), where their
   careers are heading (the next milestone), whether this is their last year
   with you (a contract year, a senior season), and how they seem. Form and
   milestones come from the box scores; the mood is a reading of the same
   facts (playing time, form, contract, results), not a separate mechanic.
   The season notes each player's games as it plays them (noteGame), on its
   own roster copy, so a reload rebuilds the same story. */
const FORM_N=5;                                // games in the form line
function careerOf(pl,key){ return ((pl.car&&pl.car[key])||0)+((pl.st2&&pl.st2[key])||0) }
function milestoneSpec(pos){
  const M=(LEAGUE.classes&&LEAGUE.classes.length&&SPORT.milestonesCollege)||SPORT.milestones;
  return M&&M[pos]||null }
function nextMilestone(pl,pos){
  const M=milestoneSpec(pos); if(!M)return null;
  const v=careerOf(pl,M[0]), t=M[2].find(x=>x>v);
  return t?{label:M[1],at:t,v:v,left:t-v}:null;
}
/* one game for one player: form, and a milestone crossed. Called before the
   line is added to his season. */
function noteGame(sea,pl,pos,line,team){
  const one=Object.assign({g:1},line), v=statProd(pos,one);
  (pl.fm=pl.fm||[]).push(Math.round(v*10)/10); if(pl.fm.length>FORM_N)pl.fm.shift();
  const M=milestoneSpec(pos); if(!M||!line[M[0]])return;
  const before=careerOf(pl,M[0]), after=before+line[M[0]], hit=M[2].filter(x=>before<x&&after>=x).pop();
  if(hit)(sea.miles=sea.miles||[]).push({step:sea.step,n:pl.n,pos:pos,team:team,at:hit,key:M[0],label:M[1],r:pl.r});
}
/* hot, cold or neither: his last few games against his season so far */
function formOf(pl,pos){
  const s=pl.st2; if(!s||!s.g||s.g<FORM_N||!pl.fm||pl.fm.length<3)return null;
  const avg=statProd(pos,s)/s.g; if(avg<=0.5)return null;
  const recent=pl.fm.slice(-3).reduce((a,b)=>a+b,0)/3;
  return recent>=avg*1.35?"hot":recent<=avg*0.6?"cold":null;
}
function lastYear(pl){
  if(LEAGUE.classes&&LEAGUE.classes.length)return pl.c>=LEAGUE.classes.length-1?"senior":null;
  return pl.k&&pl.k.yrs<=1?"contract":null;
}
/* how he seems, from what's true of him 
   "wants to start" only for the man next in line who is rated above the starter (Instinct, 30 December 2026): within two points either way, a
   swap made the other man ask next, and round it went; and the third man at a spot is behind the backup, so there was no start to give him. */
function moodOf(pl,i,team){
  const R=SEA.roster[team], P=POS[i%POS.length].p, backup=i>=POS.length&&!(typeof sportStarts==="function"&&sportStarts(i));
  const st=backup?R[i-POS.length]:null, f=formOf(pl,P), ly=lastYear(pl), run=streakOf(team);
  if(backup&&st&&i<2*POS.length&&pl.r>st.r)return {t:"wants to start",tone:"no"};
  // round 111: his morale, where the season keeps one (core 93_morale): the extremes are news, the middle reads as before
  if(SEA.ppl&&pl.mo!=null&&(pl.mo<38||pl.mo>=82))return {t:moWord(pl.mo),tone:moTone(pl.mo)};
  if(f==="hot")return {t:"flying",tone:"ok"};
  if(ly==="contract"&&run.n>=RUN(3)&&!run.won)return {t:"weighing his future",tone:"no"};
  if(!backup&&run.n>=RUN(3)&&!run.won)return {t:"frustrated",tone:"no"};
  if(f==="cold")return {t:"searching for form",tone:"no"};
  if(run.n>=RUN(3)&&run.won)return {t:"enjoying it",tone:"ok"};
  return {t:"settled",tone:""};
}
/* the team page: your three best players, and anyone unhappy about his minutes */
function starsHTML(team){
  if(!SEA||!SEA.roster||!SEA.roster[team]||typeof statLine!=="function")return "";
  const R=SEA.roster[team], hurt={}; SEA.talent.active(team).forEach(e=>hurt[e.idx]=e);
  // round 67: the three best players are on the roster tab already (Ian: "redundant"); only the news stays here
  // players with something to say: form either way, a mood that isn't "settled", a last year, a milestone close
  const news=i=>{ const p=R[i], P=POS[i%POS.length].p, nm=nextMilestone(p,P);
    return formOf(p,P)||moodOf(p,i,team).t!=="settled"||lastYear(p)||(nm&&nm.left<=Math.max(3,nm.at*0.15)) };
  // round 72: one story a contract year, not four (day one listed four stars, each "final year of his contract":
  // Instinct). A player whose only news is his last year is kept once, the best of them
  const only=i=>{ const p=R[i], P=POS[i%POS.length].p, nm=nextMilestone(p,P); return !!lastYear(p)&&!formOf(p,P)&&moodOf(p,i,team).t==="settled"&&!(nm&&nm.left<=Math.max(3,nm.at*0.15)) };
  let lyOnly=0;
  // round 120 (Ian: "you should be able to take action at times or ignore"): a story you dismiss stays gone until it changes
  const sig=i=>{ const p=R[i], P=POS[i%POS.length].p, nm=nextMilestone(p,P); return p.n+"|"+(formOf(p,P)||"")+"|"+moodOf(p,i,team).t+"|"+(lastYear(p)||"")+"|"+(nm&&nm.left<=Math.max(3,nm.at*0.15)?nm.at:"") };
  const H=(S.newsHide=S.newsHide||{});
  /* Round 150 build 4, engine 50: THE CHASE OUTRANKS THE CHATTER.
     The testers reported a man who finished six short of 200 home runs with no word said,
     and a 250-point countdown that ticked 16, 12, 7, 2 and then went quiet. The cause is
     here, and it is not the milestone code: this page shows four stories (two in pro
     football) sorted by the player's RATING, so a career milestone competes with a hot
     streak and a mood and loses to any four better-rated team-mates who have anything at
     all to say. MEASURED over one baseball season, 120 steps: 470 player-steps where a man
     of yours sat inside the page's own chase window, 122 of them named, 348 crowded out,
     74 per cent. The worst was Micah Villa, ONE home run from 50, never shown once.
     So half the slots are reserved for the chase, closest first, and the rest go to form
     and mood by rating as before. A man one away can no longer be beaten to the page by a
     better player's good week, and the page keeps its variety: with fewer chasers than
     reserved slots the spare ones go back to the chatter. */
  const chase=i=>{ const p=R[i], P=POS[i%POS.length].p, nm=nextMilestone(p,P);
    return nm&&nm.left<=Math.max(3,nm.at*0.15)?nm.left:null };
  const cap=LEAGUE.id==="nfl"?2:4;
  let idx;
  if(mileV50()){
    const live=R.map((p,i)=>i).filter(i=>R[i]&&!hurt[i]&&news(i)&&H[R[i].n]!==sig(i))
      .sort((a,b)=>R[b].r-R[a].r).filter(i=>!only(i)||lyOnly++<1);
    const hunt=live.filter(i=>chase(i)!=null).sort((a,b)=>chase(a)-chase(b));
    const rest=live.filter(i=>chase(i)==null);
    const keepH=Math.min(hunt.length,Math.ceil(cap/2));
    idx=hunt.slice(0,keepH).concat(rest.slice(0,cap-keepH));
    if(idx.length<cap)idx=idx.concat(hunt.slice(keepH,keepH+(cap-idx.length)));
    idx=idx.slice(0,cap);
  }else idx=R.map((p,i)=>i).filter(i=>R[i]&&!hurt[i]&&news(i)&&H[R[i].n]!==sig(i)).sort((a,b)=>R[b].r-R[a].r).filter(i=>!only(i)||lyOnly++<1).slice(0,cap);   // round 136 (Ian): pro football's forty-man roster filled it every week: two there
  if(!idx.length)return "";
  const tag=(t,c)=>`<span class="ptag ${c||""}">${esc(t)}</span>`;
  return `<div class="grouphead">Squad news</div>`+idx.map(i=>{
    const p=R[i], P=POS[i%POS.length].p, f=formOf(p,P), ly=lastYear(p), m=moodOf(p,i,team), nm=nextMilestone(p,P);
    const line=statLine(P,p.st2);
    const tags=[f==="hot"?tag("in form","ok"):f==="cold"?tag("out of form","no"):"",
      ly==="contract"?tag("final year of his contract"):ly==="senior"?tag("senior"):"",
      hurt[i]?tag("injured","no"):""].join("");
    const mine=team===S.myTeam, up=mine&&m.t==="wants to start"&&i>=POS.length&&R[i-POS.length];
    const acts=mine?`<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${up?`<button class="skip small" data-promo="${i-POS.length}">Start him over ${esc(R[i-POS.length].n)} (${R[i-POS.length].r})</button>`:""}${f==="hot"&&i<POS.length&&S.featured!==i?`<button class="skip small" data-feat="${i}">Feature him</button>`:""}<button class="skip small" data-newsx="${esc(p.n)}" data-newssig="${esc(sig(i))}">Dismiss</button></div>`:"";
    return `<div class="prow2 feat" style="display:flex;gap:10px;align-items:flex-start">${typeof faceSVG==="function"?faceSVG(p.n,teamColor(team),40,p.age):""}<div class="pmain"><div class="pname">${plSafe(team,p.n)} <span class="dpos">${esc(P)}</span> <span class="pr">${p.r}</span></div>
      <div class="fnote">${line?esc(line)+" &middot; ":""}${esc(m.t)}${m.t==="wants to start"&&i>=POS.length&&R[i-POS.length]?` (${p.r}, behind ${plSafe(team,R[i-POS.length].n)} at ${R[i-POS.length].r})`:""}${nm&&nm.left<=Math.max(3,nm.at*0.15)?` &middot; ${nm.left} from ${nm.at} career ${esc(nm.label)}`:""}</div>${tags?`<div class="ptags">${tags}</div>`:""}${acts}</div></div>`;
  }).join("");
}
/* the news desk: milestones this week, yours first */
function mileV50(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=50 }
/* Round 150. Every milestone IS recorded, by noteGame, into SEA.miles. This desk then
   showed only x.step===SEA.step-1, the single step just played, so a sim-ahead over five
   steps threw four steps of them away: the 50th home run, the 1,000th strikeout and the
   500th career point all "passed with no announcement" exactly as the testers reported.
   Measured on baseball over 120 stops before the fix: 168 recorded, and one of the coach's
   OWN four never shown at all (Jordan Fitzpatrick's 100th home run, step 52, lost to a
   five-step jump).
   The first fix tried to read the range off the digest flash that simAhead sets, and
   MEASUREMENT KILLED IT: the jumps are not sim-aheads at all. A plain advance covers
   several steps whenever the league has off days, and it leaves flash.type="week" with
   no range on it. The diagnostic printed the exact loss: JUMP 5 from 52 to 57,
   flash.type=week, from=undefined, while the milestone sat at step 52. Baseball is the
   sport the testers complained about and the sport most full of off days.
   So there is no window to read, and each milestone carries whether it has been shown.
   Tagging with the STEP it was shown at, rather than a boolean, is what makes it safe to
   call from a render: the news desk runs on every render, so a plain "seen" flag would
   be set by the first draw and the second draw would show nothing. Tagged with the step,
   every draw at the same stop shows the same set, and the next stop drops them. It also
   survives a reload, because SEA.miles is saved. */
function milestoneNews(my){
  const all=SEA.miles||[];
  const M=mileV50()?all.filter(x=>x.sh==null||x.sh===SEA.step):all.filter(x=>x.step===SEA.step-1);
  if(mileV50())M.forEach(x=>{ x.sh=SEA.step });
  if(!M.length)return [];
  const mine=M.filter(x=>x.team===my), other=M.filter(x=>x.team!==my).sort((a,b)=>b.at-a.at||b.r-a.r);
  const out=[];
  mine.forEach(x=>out.push({p:87,k:"mile",tone:"gold",h:`${x.n} reaches ${x.at} career ${x.label}`,
    b:vary([`Your ${x.pos}. A number to remember.`,`A milestone for your ${x.pos}, and for the ${clubWord()}.`,`${x.at}. Your ${x.pos} gets the game ball.`],"mi"+x.n)}));
  if(other.length&&other[0].at>=(milestoneSpec(other[0].pos)||[0,0,[0]])[2][1])out.push({p:44,k:"mile",tone:"muted",
    h:`${other[0].n} of ${other[0].team} reaches ${other[0].at} career ${other[0].label}`,b:""});
  return out;
}

/* ---- shirt numbers (round 67: Ian, "not easy to identify the players"; Football Manager numbers its dots) ----
   Each player's number is fixed by his name and team and kept unique on the roster: starters choose first, in roster
   order, from the numbers their position wears (a keeper 1, a lineman in the 50s-70s); the rest by a hash of the name
   in that range. Nothing is drawn from the game's dice. Round 107: the number is kept with the man (p.sh). */
const SHIRT_RANGE={
  soccer:{GK:{l:[1,13,31]},CB:{l:[5,4,6,15,23]},FB:{l:[2,3,12,22,24]},CM:{l:[8,14,16,25,26]},W:{l:[7,11,17,19,21]},ST:{l:[9,10,18,20,27]}},
  football:{QB:[1,19],RB:[20,49],WR:[10,19,80,89],WR2:[10,19,80,89],OT:[50,79],TE:[80,89,40,49],OG:[60,79],C:[50,79],EDGE:[90,99,50,59],DT:[90,99,60,79],LB:[40,59],CB:[20,49],S:[20,49]},
  hockey:{G:{l:[30,31,35,1,29,40,33]}}
};
const _SHIRT={};
function shirtNo(team,idx){
  const R=SEA&&SEA.roster&&SEA.roster[team]; if(!R||!R[idx])return null;
  const key=team+"|"+R.map(p=>p?p.n:"").join(","); let M=_SHIRT[team];
  if(!M||M.key!==key){ M=_SHIRT[team]={key:key,no:{}}; const used={}, sp=(typeof SPORT!=="undefined"&&SHIRT_RANGE[SPORT.id])||{};
    // round 107 (engine 21): who chooses first goes by position and name, not by the depth chart, so the numbers come out
    // the same whoever is starting, and after a reload (the roster is rebuilt from the season's start, p.sh with it)
    const v21=typeof ENGINE_V==="undefined"||ENGINE_V>=21, P0=POS.length;
    const order=R.map((p,i)=>i).filter(i=>R[i]).sort(v21?((a,b)=>(a%P0)-(b%P0)||strHash(team+"|"+R[a].n)-strHash(team+"|"+R[b].n)||a-b):((a,b)=>(a<POS.length?0:1)-(b<POS.length?0:1)||a-b));
    // round 107: a man keeps the number he was given (the numbers reshuffled when the depth chart changed: starters chose
    // first, so a swap changed who got which: Grokbot, three games). Numbers already worn are kept first; a man without
    // one, or whose number another now wears, chooses as before, and keeps what he gets (p.sh, saved with him)
    order.forEach(i=>{ const v=R[i].sh; if(v!=null&&!used[v]){ used[v]=1; M.no[i]=v } });
    order.forEach(i=>{ if(M.no[i]!=null)return; const pos=POS[i%POS.length].p, rg=sp[pos], h=strHash(team+"|"+R[i].n); let n=null;
      if(rg&&rg.l){ n=rg.l.find(v=>!used[v]); if(n===undefined)n=null }   // a list of numbers: the first free
      if(n==null&&!(rg&&rg.l)){ const lo=rg?rg[0]:(SPORT.id==="basketball"?0:1), hi=rg?rg[1]:(SPORT.id==="hockey"?98:99), span=hi-lo+1;
        for(let k=0;k<100&&n==null;k++){ const v=lo+((h+k*7)%span); if(!used[v])n=v }
        if(n==null&&rg&&rg.length>=4){ const lo2=rg[2], sp2=rg[3]-rg[2]+1; for(let k=0;k<100&&n==null;k++){ const v=lo2+((h+k*7)%sp2); if(!used[v])n=v } }
        }
      for(let v=1;n==null&&v<100;v++)if(!used[v])n=v;
      used[n]=1; M.no[i]=n; if(typeof ENGINE_V==='undefined'||ENGINE_V>=21)R[i].sh=n }) }
  return M.no[idx] }

/* ---- the player's page and the leaders (round 69: Ian, "when you click on a player you can see all of their
   history and game-by-game stats", "league leaders across the league in categories") ----
   Any player on any roster: who he is, this season, season by season (the seasons since round 69 one by one, any
   before as one line), his career, and this season's games one by one. Tap a name to open it. */
let playerSel=null, standTab="table", leadCat=-1;
/* round 137 (Grokbot: "the player page opens and then jumps to the top"). The scroll ran after the draw, so the only
   mechanism that can show the page at the old offset is the frame between them. It goes to the top first, again
   after, and once more on the next frame, where a scroll the browser still had in flight would land. Not
   reproduced in Chromium at 390px (the draw and the scroll are one task, so nothing paints between them): this
   removes the mechanism and the report needs his screen to confirm. */
function atTopNext(){ try{ if(typeof requestAnimationFrame==="function")requestAnimationFrame(()=>{ try{ if(window.scrollY&&playerSel)window.scrollTo(0,0) }catch(e){} }) }catch(e){} }
/* round 174 (Grokbot, all seven: "BACK returns to the top of the list"): a page opened over another remembers what was under
   it and how far down it was; Back puts both back. A game page outranks a player's in the draw, so it steps aside. */
function pageY(){ try{ return window.scrollY||0 }catch(e){ return 0 } }
function backTo(y){ if(!y)return; const go=()=>{ try{ window.scrollTo(0,y) }catch(e){} }; go(); try{ if(typeof requestAnimationFrame==="function")requestAnimationFrame(go) }catch(e){} }
function openPlayer(team,name){ const F=playerSel&&playerSel.from||{y:pageY(),g:gameSel,a:archSel,tac:tacticsOpen}; gameSel=null; archSel=null; tacticsOpen=false;
  try{ window.scrollTo(0,0) }catch(e){} playerSel={team:team,name:name,from:F}; render(); try{ window.scrollTo(0,0) }catch(e){} atTopNext() }
function plLink(team,name,label){ return `<span class="plink" data-player="${esc(team)}|${esc(name)}" style="cursor:pointer;text-decoration:underline dotted rgba(255,255,255,.35);text-underline-offset:3px">${esc(label==null?name:label)}</span>` }
/* round 137 (Grokbot's goal "0 dead names", Ian's "make teams and players clickable"): a name is a link only when
   the page it opens can show the man. One the game can no longer place (retired, released into nothing, a man in a
   record book from twelve seasons ago) stays plain text rather than opening "X isn't on a roster now."
   Pass the team where the screen knows it: two men can share a name, and findPl falls through to a scan. */
function plSafe(team,name,label){ return name&&findPl(team||"",name)?plLink(team||"",name,label):esc(label==null?(name||""):label) }
/* round 183: the names inside a sentence (a headline, a line under it) as links. A name that two men share is linked only when the sentence names the club of one of them; otherwise it stays text */
let PLT=null;
function plText(str,more){ const s=String(str==null?"":str), all=s+" "+(more||""); if(!SEA||!SEA.roster)return esc(s);
  try{ const k=[SEA.year,SEA.step,SEA.phase].join("|"); if(!PLT||PLT.sea!==SEA||PLT.k!==k){ const m=new Map(); NAMES.forEach(t=>(SEA.roster[t]||[]).forEach(p=>{ if(p&&p.n){ const a=m.get(p.n); if(a)a.push(t); else m.set(p.n,[t]) } })); PLT={sea:SEA,k:k,m:m} }
    let out="", at=0; const re=/\p{Lu}[\p{L}'’.-]*(?: (?:\p{Lu}|de |van |von |da |dos |di |la |el )[\p{L}'’.-]*)+/gu; let g;
    while((g=re.exec(s))){ const W=g[0].split(" "); let hit=null, off=0;
      for(let i=0;i<W.length-1&&!hit;i++){ for(let n=Math.min(4,W.length-i);n>=2&&!hit;n--){ const raw=W.slice(i,i+n).join(" "); for(const c of [raw,raw.replace(/['’]s$/,""),raw.replace(/['’.]+$/,"")]){ const T=PLT.m.get(c); if(!T)continue; const L=T.length===1?T:T.filter(t=>all.indexOf(t)>=0); if(L.length===1){ hit=[L[0],c]; break } } }
        if(!hit)off+=W[i].length+1 }
      if(!hit)continue; const a=g.index+off; out+=esc(s.slice(at,a))+plSafe(hit[0],hit[1]); at=a+hit[1].length; re.lastIndex=at }
    return out+esc(s.slice(at)) }catch(e){ return esc(s) } }
/* round 137: a man who is not on any roster, named by the pool he is in rather than by a club, because a recruit
   and a rostered man can carry the same name and be different men. The key rides in the link's team slot:
   "#draft:<pid>" or "#rec:<i>:<j>" (the recruiting key's own | would split the link).
   Read-only on purpose: the class and the board are only read, never built, so opening a page cannot create or
   move a draw. A screen that shows a pool man has already built his pool, so there is nothing to build here. */
function findPool(key,name){
  const m=/^#(draft|rec):(.*)$/.exec(String(key||"")); if(!m)return null;
  try{
    if(m[1]==="draft"){ const C=typeof U!=="undefined"&&U&&U.draftClass;
      if(!C||C.year!==U.year)return null; const p=C.list[+m[2]];
      return p&&p.n===name?{p:p,team:null,i:-1,pool:"draft"}:null }
    if(typeof rbPool!=="function")return null;
    const x=rbPool(S.myTeam,(S.off&&S.off.picks)||{}).find(y=>y&&y.key===m[2].replace(":","|"));
    return x&&x.n===name?{p:x,team:null,i:-1,pool:"rec"}:null
  }catch(e){ return null }
}
function findPl(team,name){
  if(String(team||"").charAt(0)==="#")return findPool(team,name);
  const at=t=>{ const R=SEA.roster&&SEA.roster[t]; const i=R?R.findIndex(p=>p&&p.n===name):-1; return i>=0?{p:R[i],team:t,i:i}:null };
  return at(team)||NAMES.map(at).find(Boolean)||(typeof sportFindPl==="function"?sportFindPl(team,name):null) }   // round 120: baseball's bullpen six
/* what the call's screen said for the read the log keeps (31 December 2026): its own mark was lit, only others were, or none was. The card after the game says "the numbers pointed to" only of a mark the player could see */
function readSig(dp){ try{ const f=readFlags(dp); return f.includes(dp.best)?"own":f.length?"mixed":"flat" }catch(e){ return "own" } }
function sigNote(e){ return e.sig==="flat"?(e.right?" Nothing on the screen stood out at the time; you read it anyway.":" Nothing on the screen stood out at the time: a short stretch can mislead."):e.right?" The numbers on the screen were mixed; your read was better than they were.":" The numbers on the screen were mixed: a short stretch can mislead." }
function sigOff(e){ return e.k==="read"&&(e.sig==="flat"||e.sig==="mixed")&&e.evid!==e.truth }
function tAb(t){ return (LEAGUE.abbr&&LEAGUE.abbr[t])||String(t) }
function statCols(pos){ const keys=STAT_KEYS[pos]||[], ab=typeof STAT_ABBR!=="undefined"?STAT_ABBR:{}, fm=typeof STAT_FMT!=="undefined"?STAT_FMT:{};
  return keys.map(k=>[ab[k]||k.toUpperCase(),s=>fm[k]?fm[k](s[k]||0):String(Math.round((s[k]||0)*10)/10)]).concat(typeof STAT_EXTRA==="function"?STAT_EXTRA(pos):[]) }
function statTable(head,rows,left){ left=left||1;
  const th=`style="text-align:right;padding:4px 6px;color:var(--muted);font-weight:600;white-space:nowrap"`, td=`style="text-align:right;padding:4px 6px;white-space:nowrap"`, tl=`style="text-align:left;padding:4px 6px;white-space:nowrap"`;
  return `<div style="overflow-x:auto;margin:4px 0 12px"><table style="border-collapse:collapse;font:12px/1.3 var(--mono);width:100%">
    <tr style="border-bottom:1px solid var(--line)">${head.map((h,i)=>`<th ${i>=left?th:tl.replace("white-space","color:var(--muted);font-weight:600;white-space")}>${esc(h)}</th>`).join("")}</tr>
    ${rows.map(r=>`<tr style="border-bottom:1px solid rgba(255,255,255,.05)${r.you?";background:rgba(244,201,93,.08)":""}">${r.c.map((c,i)=>`<td ${i>=left?td:r.w===i?tl.replace("nowrap","normal"):tl}>${c}</td>`).join("")}</tr>`).join("")}</table></div>` }
/* a prospect's or a recruit's page. It says only what his own row says: a draft prospect shows his scouts' read
   (~rating, ~ceiling), never the true rating the draft hides, and no attribute grid for the same reason; a recruit
   shows the board's figures, which are public there (stars, rated, ceiling, how likely he is). He has no seasons in
   this league, and the page says so rather than drawing empty tables. */
function poolPlayerHTML(F){
  const p=F.p, draft=F.pool==="draft";
  const where=draft?`Draft class ${SEA.year}`:`Recruiting board, ${SEA.year}`;
  const face=typeof faceSVG==="function"?faceSVG(p.n,"#888",76,p.age):"";
  const read=draft
    ?`${p.from?esc(p.from)+" &middot; ":""}age ${p.age}${p.sr!=null?` &middot; scouts say ~${p.sr}, ceiling ~${p.spot}`:""}`
    :`${p.c>=1?"a transfer":"a freshman"}${typeof rbStarsHTML==="function"?" &middot; "+rbStarsHTML(p.stars):""} &middot; rated ${p.r}${p.pot>p.r?", ceiling "+p.pot:""}${typeof rbChanceWord==="function"?" &middot; "+esc(rbChanceWord(p)):""}`;
  return `${face?`<div style="display:flex;align-items:center;gap:14px;margin:4px 0">${face}<div style="flex:1">`:""}
    <div class="dateline"><h2>${esc(p.n)}${typeof natTag==="function"?" "+natTag(p.n):""}</h2><span>${where}</span></div>
    <div class="fnote" style="margin-bottom:10px">${esc(p.p||"")} &middot; ${read}</div>${face?"</div></div>":""}
    <div class="fnote">${draft?"He has not played in this league yet: his page fills out once he is drafted and on a roster. The numbers above are your scouts' read, not his true rating."
      :"He has not played in this league yet: his page fills out once he signs and is on your roster."}</div>`;
}
function playerView(){
  const back=`<button class="skip" data-plback="1" style="margin-bottom:8px">&larr; Back</button>`;
  const F=playerSel&&findPl(playerSel.team,playerSel.name);
  if(!F)return back+`<div class="fnote">${esc(playerSel?playerSel.name:"")} isn't on a roster now.</div>`;
  if(F.pool)return back+poolPlayerHTML(F);
  const p=F.p, pos=p.p||POS[F.i%POS.length].p, no=shirtNo(F.team,F.i), cols=statCols(pos), heads=["","GP"].concat(cols.map(c=>c[0]));   /* round 137 (Grokbot: "Hockey's GP column is headed G"): hockey heads its goals column "G" too, so the games column had the same letter beside it in every row */
  const line=(lab,st,you)=>({you:you,c:[lab,String(st.g||0)].concat(cols.map(c=>esc(c[1](st))))});
  let h=back+(typeof m3HudOK==="function"&&F.i<(SEA&&SEA.roster&&SEA.roster[F.team]||[]).length&&m3HudOK()?`<div class="plstage" data-m3one="${esc(F.team)}|${F.i}"></div>`:"")+`${typeof faceSVG==="function"?`<div style="display:flex;align-items:center;gap:14px;margin:4px 0">${faceSVG(p.n,teamColor(F.team),76,p.age)}<div style="flex:1">`:""}<div class="dateline"><h2>${no!=null?"#"+no+" ":""}${esc(p.n)}${typeof natTag==="function"?" "+natTag(p.n):""}</h2><span>${esc(F.team)}</span></div>
    <div class="fnote" style="margin-bottom:10px">${esc(pos)}${p.c!=null&&typeof classTag==="function"&&classTag(p.c)?" &middot; "+esc(classTag(p.c)):""} &middot; rating ${p.r}${p.pot>p.r?", ceiling "+p.pot:""}${p.k&&p.k.yrs?` &middot; ${p.k.yrs} year${p.k.yrs===1?"":"s"} left${p.k.sal?" at "+(LEAGUE.draws?"\u00a3":"$")+(Math.round(p.k.sal*10)/10)+"M":""}`:""}${F.i>=POS.length&&!(typeof sportStarts==="function"&&sportStarts(F.i))?" &middot; backup":""}</div>${typeof faceSVG==="function"?"</div></div>":""}`;
  /* round 172 (Grokbot's item 5, "one injury truth, identical on hub, roster and player page": "All four pro games
     show nothing on the player page"). MEASURED before building, pro football, tools/measure/inj-surfaces.js: Kobe
     Romano was out 5 weeks, outFor said "OUT 5w", and his own page printed his rating, contract, role and hometown
     with no mention of it. This file held exactly one "inj" before this, a comment about playoffs.
     It draws the SAME outFor() badge off the SAME SEA.talent.active entry as the five screens unified in round 143,
     keyed by his roster slot, so it cannot drift from them: there is no second rule here to go stale. */
  if(SEA&&SEA.talent&&typeof SEA.talent.active==="function"&&typeof outFor==="function"){
    try{
      const ie=SEA.talent.active(F.team).find(x=>x&&x.idx===F.i);
      if(ie)h+=`<div class="fnote" style="margin:-6px 0 10px"><span class="outtag">OUT ${outFor(ie.w,F.team)}</span>${typeof cuWhy==="function"&&cuWhy(ie)?" "+esc(cuWhy(ie))+".":""}</div>`;
    }catch(e){}
  }
  /* round 142 (Grokbot and Ian: "No hometown anywhere, in any sport"): where he is from, read from his own name
     by hash inside his known country and never stored, so a replay of an old season shows the same town */
  if(typeof asHonour==="function")h+=asHonour(p.n);   // 1 January 2027: the years he was an All-Star (98_allstar)
  if(typeof homeOf==="function"){ const tn=homeOf(p.n);
    if(tn)h+=`<div class="fnote homeline" style="margin:-6px 0 10px">From ${esc(tn)}</div>` }
  if(typeof personHTML==="function")h+=personHTML(p,F.team);   // round 111: his character and morale
  if(typeof memHTML==="function")h+=memHTML(p,F.team);   /* what has happened between you and him (core 94_memory) */
  if(typeof attrGridHTML==="function")h+=attrGridHTML(p,F.team);   // round 87: his attributes
  // this season, and per game where a sport counts that way
  const st=p.st2||blankStats(pos);
  h+=`<div class="grouphead">${SEA.year}</div>`+(st.g?`<div class="fnote" style="margin:2px 0 4px">${esc(statLine(pos,st))}</div>`:(X9=>X9?"":`<div class="fnote">No games yet this season.</div>`)(typeof sportLineExtra==="function"&&sportLineExtra(F.team,p.n)))+(X9=>X9?`<div class="fnote" style="margin:2px 0 4px">${esc(X9)}</div>`:"")(typeof sportLineExtra==="function"?sportLineExtra(F.team,p.n):"");
  // season by season
  const rows=[], H=p.hist||[], car=p.car;
  if(car&&car.yrs>H.length){ const e=Object.assign({},car); H.forEach(x=>Object.keys(x.s).forEach(k=>{ if(typeof e[k]==="number")e[k]-=x.s[k]||0 })); rows.push(line(`Before ${H.length?H[0].y:SEA.year}`,e)) }
  H.forEach(x=>rows.push(line(`${x.y} ${tAb(x.ln||x.t)}${x.ln?" (loan)":""}`,x.s)));
  // round 136: where a sport banks the regular season only (sportBankStats), this season's row is its regular season, and
  // the playoffs a row of their own, out of the career line
  const SR=st.g&&typeof sportBankStats==="function"&&sportBankStats(p)||null, cs=SR||st;
  if(cs.g)rows.push(line(`${SEA.year} ${tAb(F.team)}`,cs,true));
  if(SR&&st.g>SR.g){ const po={}; Object.keys(st).forEach(k=>{ if(typeof st[k]==="number")po[k]=st[k]-(SR[k]||0) }); rows.push(line(`${SEA.year} playoffs`,po,true)) }
  if(rows.length){ const tot=Object.assign({},car||blankStats(pos)); if(cs.g)Object.keys(cs).forEach(k=>{ if(typeof cs[k]==="number")tot[k]=(tot[k]||0)+cs[k] }); if(typeof sportCareerTot==="function")sportCareerTot(tot,H.map(x=>x.s).concat(cs.g?[cs]:[])); rows.push({c:["<b>Career</b>"].concat(line("",tot).c.slice(1).map(v=>"<b>"+v+"</b>"))});
    h+=`<div class="grouphead">Season by season</div>`+statTable(heads,rows) }
  // this season's games, the latest first
  const gl=[], G0=p.gl||[], w=typeof glStride==="function"?glStride():0;
  for(let j=G0.length-w;j>=0&&w;j-=w){ const P0=POS[G0[j+5]]; gl.push([G0[j],NAMES[G0[j+1]],G0[j+2]&1,G0[j+3],G0[j+4],P0?P0.p:pos].concat(G0.slice(j+6,j+w))) }
  if(gl.length){ const keys=STAT_KEYS[pos]||[];
    /* his mark out of ten for each of them (24 December 2026, Ian: "rating out of 10 on player profiles"): the box score's own (rate10), and the season's average */
    const mk=r=>{ const o={}; (STAT_KEYS[r[5]]||keys).forEach((k,j)=>o[k]=r[6+j]); const kp=typeof lvKept==="function"&&r[1]?lvKept(lvKey(SEA.year,r[2]?F.team:r[1],r[2]?r[1]:F.team,r[2]?r[3]:r[4],r[2]?r[4]:r[3]),r[2]?"home":"away",p.n):null; return kp!=null?kp:typeof rate10==="function"?rate10({pos:r[5],s:o},{hp:r[3],ap:r[4]},"home"):null }, MK=gl.map(mk), ok=MK.filter(v=>v!=null), col=v=>v==null?"-":`<b style="color:${v>=8?"#7CF2A0":v>=6?"var(--bone)":v>=5?"#F4C95D":"#FF7A6B"}">${v.toFixed(1)}</b>`;
    if(ok.length){ const av=ok.reduce((a,b)=>a+b,0)/ok.length, b=MK.indexOf(Math.max(...ok)), l5=ok.slice(0,5), f=l5.reduce((x,y)=>x+y,0)/l5.length; h+=`<div class="fnote" style="margin:6px 0 2px">Match rating ${col(av)} over ${ok.length} game${ok.length===1?"":"s"}${ok.length>5?`, last five ${col(f)}`:""}. Best: ${col(MK[b])}${gl[b][1]?` ${gl[b][2]?"against":"at"} ${esc(gl[b][1])}`:" in Europe"}.${typeof formLine==="function"?formLine(p):""}</div>` }
    h+=`<div class="grouphead">Game by game, ${SEA.year}</div>`+statTable(["","Opp","Result",ok.length?"Rating":"G"].concat(cols.map(c=>c[0])).filter((x,i)=>i!==3||ok.length),gl.slice(0,60).map((r,ri)=>{
      const o={g:1}; (STAT_KEYS[r[5]]||keys).forEach((k,j)=>o[k]=r[6+j]); const W=SEA.weeks[r[0]], res=r[3]>r[4]?"W":r[3]<r[4]?"L":"D";
      return {c:[esc(W&&W.label?String(W.label).split(" \u00b7 ")[0].replace(/^Matchday /,"MD ").replace(/^Week /,"Wk "):String(r[0]+1)),(r[2]?"":"@ ")+esc(r[1]?tAb(r[1]):"Europe"),`${res} ${r[3]}-${r[4]}`].concat(ok.length?[col(MK[ri])]:[]).concat(cols.map(c=>esc(c[1](o))))} }),3)
    + (gl.length>60?`<div class="fnote">The latest 60 of ${gl.length}.</div>`:"") }
  return `<div style="padding:0 12px">${h}</div>` }
/* the league's leaders: each category's top five, or one category's top 25 */
function leadersView(){
  if(typeof LEADERS==="undefined")return `<div class="fnote">No leaders for this sport yet.</div>`;
  const teams=LEAGUE.groupFilter&&typeof CONF!=="undefined"?NAMES.filter(t=>CONF[t]===CONF[S.myTeam]):NAMES;   // soccer: your division
  let G=0; teams.forEach(t=>(SEA.roster[t]||[]).forEach(p=>{ if(p&&p.st2&&p.st2.g>G)G=p.st2.g }));
  if(!G)return `<div class="fnote">The leaders appear once the season starts.</div>`;
  const board=(L,n)=>{ const E=[]; teams.forEach(t=>(SEA.roster[t]||[]).forEach((p,i)=>{ if(!p)return; if(L.vp){ /* what is kept beside the lines: a man who only brings kicks back has none */ const v=L.vp(t,p); if(v)E.push({p:p,t:t,v}); return } if(!p.st2||!p.st2.g)return; const pos=p.p||POS[i%POS.length].p;
      if(L.pos&&L.pos.indexOf(pos)<0)return; if(L.min&&!L.min(p.st2,G))return; E.push({p:p,t:t,v:L.v(p.st2)}) }));
    E.sort((a,b)=>L.low?a.v-b.v:b.v-a.v); const f=L.f||(v=>String(Math.round(v*10)/10));
    return E.slice(0,n).map((e,k)=>({you:e.t===S.myTeam,c:[String(k+1),plLink(e.t,e.p.n),(typeof tNm==="function"?tNm(e.t,tAb(e.t)):esc(tAb(e.t))),"<b>"+esc(f(e.v))+"</b>"]})) };
  let h=`<div class="subtabs" style="flex-wrap:wrap">${[[-1,"All"]].concat(LEADERS.map((L,i)=>[i,L.l])).map(([i,l])=>`<button class="subtab" data-lead="${i}" aria-pressed="${leadCat===i}">${esc(l)}</button>`).join("")}</div>`;
  if(leadCat>=0&&LEADERS[leadCat]){ const L=LEADERS[leadCat]; return `<div style="padding:0 12px">`+h+`<div class="grouphead">${esc(L.l)}</div>`+statTable(["","Player","Team",""],board(L,25),3)+`</div>` }
  LEADERS.forEach(L=>{ h+=`<div class="grouphead">${esc(L.l)}</div>`+statTable(["","Player","Team",""],board(L,5),3) });
  if(typeof sportLeadersExtra==="function")h=sportLeadersExtra()+h;   // round 81: soccer's monthly awards
  h=(typeof rkHTML==="function"?rkHTML():"")+h;
  return `<div style="padding:0 12px">${h}${LEAGUE.groupFilter?`<div class="fnote">Your division.</div>`:""}</div>` }
