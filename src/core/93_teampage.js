/* round 121 (Ian, Nov 30: "a team page like Football Manager", soccer's first): the other six get one too. Your starters
   where they play (the field, the court, the rink, the diamond), each with his face, his rating and whether he's hurt;
   tap one to see him against the man behind him and hand the job over (the roster's own Start him, promote). Display
   only: it changes nothing the roster page couldn't. Soccer keeps its own (sportTacticsView, 55_squad). */
let tpPick=null;
/* round 151 (Ian, 0.2: "in football manager you can drag players to the appropriate position and click players on
   and off to make substitutes"). Two taps, not a drag: a drag is unreliable on a phone and this page is read on
   one. In Make changes, tapping a man picks him up and tapping a second exchanges the two, through swapRoles,
   which has recorded and replayed a two-slot exchange since round 82 (baseball's staff), so a reload replays every
   change at the step it was made. Tap the same man twice to put him back down. */
let tpMode="open", tpSwap=null, tpSide="off";   /* football shows one side of the ball at a time (Ian, 27 December, 37) */
const TP_HALF={off:{WR:[50,15],WR2:[77,15],OT:[50,37],QB:[50,61],RB:[50,86]},def:{S:[50,13],CB:[50,34],LB:[50,56],EDGE:[50,83],DT:[50,83]}}, TP_HGAP={S:34,CB:82,LB:27,EDGE:70,DT:23,OT:19};
function tpKind(){ const p=POS.map(x=>x.p); return p.includes("QB")?"fb":p.includes("PG")?"bb":p.includes("LW")?"hk":p.includes("SS")?"bs":null }
const TP_AT={
  fb:{S:[50,9],CB:[50,17],LB:[50,25],EDGE:[50,38],DT:[50,38],OT:[48,55],WR:[9,47],WR2:[82,55],QB:[50,67],RB:[50,82]},
  bb:{C:[50,18],PF:[24,32],SF:[80,38],SG:[20,64],PG:[56,80]},
  hk:{C:[50,36],LW:[20,28],RW:[80,28],D:[30,62],D2:[70,62],G:[50,87]},
  bs:{C:[50,91],"1B":[75,58],"2B":[63,42],SS:[37,42],"3B":[25,58],LF:[17,20],CF:[50,9],RF:[83,20],SP:[50,61]}
};
/* how far apart men who share a job stand: corners wide, the edge rushers outside the tackles */
const TP_GAP={S:24,CB:82,LB:21,EDGE:54,DT:18,OT:12};
const TP_NOTE={fb:"One side of the ball at a time. The dashed line is where the ball is snapped.",bb:"Your five, attacking the basket at the top.",hk:"The first line and the top pair, the goalie behind them.",bs:"The nine in the field, tonight's starter on the mound."};
/* Ian, 27 December (16): "How to swap with suggested bench players? Like if you click on them suggested bench players could come up with their pictures and ratings". Pick a man up in Make changes and the men who could come in for him are there above the
   field, nearest to his own job first: a picture, the rating he would play at there, how he has been playing, and his season so far. One tap and he is in. */
function tpSubCard(p,o){ const pos=o.pos||"", form=typeof formOf==="function"&&p.st2?formOf(p,pos):null, st=p.st2&&p.st2.g&&typeof statLine==="function"?(()=>{ try{ return statLine(pos,p.st2) }catch(e){ return "" } })():"", d=o.r-o.vs;
  return `<button class="tpsubc" ${o.attr}${o.off?" disabled":""}><span class="tpsubf">${typeof faceSVG==="function"?faceSVG(p.n,teamColor(S.myTeam),62,p.age):""}<b>${o.r}</b></span><strong>${esc(p.n)}</strong><i>${o.words?"":esc(pos.replace(/2$/,""))+" &middot; "}${d===0?"rated the same":d>0?`${d} better`:`${-d} behind`}${o.legs!=null?` &middot; legs ${o.legs}%`:""}</i>${o.words?`<i class="tpoopw">${esc(o.words)}</i>`:form==="hot"||form==="cold"?`<i class="${form==="hot"?"up":"dn"}">${form==="hot"?"Playing well":"Off form"}</i>`:""}${st?`<i>${esc(st)}</i>`:""}</button>` }
function tpSubs(i,on){ const my=S.myTeam, R=(SEA.roster&&SEA.roster[my])||[], me=R[i]; if(!me||!on.has(i))return ""; const hurt=new Set(); try{ SEA.talent.active(my).forEach(e=>hurt.add(e.idx)) }catch(e){} const his=POS[i%POS.length].p, hf=POS[i%POS.length].fam, L=[];
  R.forEach((m,j)=>{ if(!m||on.has(j)||hurt.has(j))return; const p=typeof oopAsFrom==="function"?oopAsFrom(m,j):m, nat=typeof oopNat==="function"?oopNat(p,j):null, pos=POS[(nat==null?j:nat)%POS.length], same=pos.p.replace(/2$/,"")===his.replace(/2$/,""), t=typeof oopTier==="function"?oopTier(p,i):0; L.push({j,p:m,pos:pos.p,k:same?0:hf&&pos.fam===hf?1:2+t,r:typeof oopR==="function"?Math.round(oopR(p,i)):m.r,words:!same?`${pos.p.replace(/2$/,"")} by trade`:""}) });
  L.sort((a,b)=>a.k-b.k||b.r-a.r); const near=L.filter(x=>x.k<2), use=(near.length>=2?near:L.slice(0,4)).slice(0,6), vs=typeof oopR==="function"?Math.round(oopR(me,i)):me.r; if(!use.length)return "";
  return `<div class="tpsubs"><div class="tpsubrow">${use.map(x=>tpSubCard(x.p,{pos:x.pos,r:x.r,vs,words:x.words,attr:`data-tpin="${x.j}"`})).join("")}</div></div>` }
function teamPageView(){ const my=S.myTeam, R=(SEA.roster&&SEA.roster[my])||[], kind=tpKind(), back=`<button class="skip small" data-tpback="1">&larr; Back</button>`;
  if(!kind||!R.length)return back+`<p class="fnote">No team page for this game.</p>`;
  const hurt={}; try{ SEA.talent.active(my).forEach(e=>hurt[e.idx]=e) }catch(e){}
  const ink=teamColor(my), sn=n=>esc(String(n||"").split(" ").slice(-1)[0]), half=kind==="fb"?TP_HALF[tpSide]:null, AT=half||TP_AT[kind], GP=half?TP_HGAP:TP_GAP, jb=p=>kind!=="fb"?p:p==="OG"||p==="C"?"OT":p==="TE"?"WR2":p /* football's line stands in one row, its tight end where he always has */, other=q=>!!half&&!AT[jb((POS[q]||{}).p)]&&!!TP_AT.fb[jb((POS[q]||{}).p)], playing=typeof live!=="undefined"&&live&&!live.done;
  /* lab: round 151. A man is drawn at his ROSTER place now, not at a POS index, because the eleven holds the
     second receiver and the third backer (places 13, 27 and the like), and POS[13] does not exist: the page threw
     "Cannot read properties of undefined (reading 'p')" on both football games and drew nothing at all. The
     sport's own label for the job is passed in, and POS is only the fallback. */
  const man=(i,x,y,lab)=>{ const p=R[i]; if(!p)return ""; const h=hurt[i], L0=lab||((POS[i%POS.length]||{}).p)||"";
    /* round 172: THIS is the screen where a player actually moves men, and it swaps ANY two slots (30 of them in
       pro football, 22 in baseball, 12 in hockey, 10 in basketball) straight through `swapRoles`, so the
       out-of-position cost has been live here from the moment it shipped. It said NOTHING: a back seated at
       quarterback read "QB &middot; 75", his slot's job and his RAW rating, with no hint he was a back or that the
       seat cost him 33. It says so now, and carries the sport's own words in the tooltip. */
    const oopC=(typeof oopCostAt==="function")?oopCostAt(p,i):0;
    const oopW=oopC&&typeof oopWords==="function"?oopWords(p,i):"";
    return `<button class="tacman${tpPick===i?" sel":""}${h?" tpout":""}${oopC?" tpoop":""}" data-tpon="${i}"${oopW?` title="${esc(oopW)}"`:""} style="left:${x}%;top:${y}%">${typeof faceSVG==="function"?faceSVG(p.n,ink,40,p.age):""}<span class="tpcmp" data-tpcmp="${i}" title="Compare with the man behind him">&rsaquo;</span><span class="tacnm">${sn(p.n)}</span><span class="tacsub">${esc(String(L0).replace(/2$/,""))} &middot; ${p.r}${oopC?` &middot; <span class="tpoopw">not his spot</span>`:""}${h?` &middot; OUT`:""}</span></button>` };
    /* a man the sport names who has no roster place: he carries no rating, and the page says so by not offering him */
    const specMan=(m,x,y)=>{ const nm=(m.spec&&m.spec.n)||""; if(!nm)return "";
      return `<button class="tacman tpspec" style="left:${x}%;top:${y}%" disabled>${typeof faceSVG==="function"?faceSVG(nm,ink,40,24):""}<span class="tacnm">${sn(nm)}<i>${esc(m.lab||"")}</i></span></button>` };
    /* round 151 (Ian, 0.1: "I only count 10 total players starting but shouldn't it be 11 starters on offense and
       11 on defense?"). He counted them HERE, and he was right: this drew one man per POS entry, which is ten for
       football however many the side really fields. It now draws the sport's own starting eleven (sportXISlots,
       the same contract the roster screen's header counts), and men who share a spot are spread across it so two
       receivers or four linemen do not sit on one dot. The POS loop stays as the fallback for a sport with no
       starters contract. */
    const on=[], off=[];
    let XI=null; try{ XI=typeof sportXISlots==="function"?sportXISlots(my):null }catch(e){ XI=null }
    if(XI&&XI.men&&XI.men.length){
      const at={}, spread=11;
      XI.men.forEach(m=>{ const lab=m.lab||((POS[m.u]||{}).p)||"", a=AT[lab]||AT[jb((POS[m.u]||{}).p)]; if(!a)return;
        const lb=AT[lab]?lab:jb((POS[m.u]||{}).p), key=kind==="fb"?lb:a[0]+","+a[1]; (at[key]=at[key]||{a:a,gap:kind==="fb"&&GP[lb]||spread,men:[]}).men.push(m) });
      Object.keys(at).forEach(k=>{ const g=at[k], n=g.men.length; if(kind==="fb"&&n===5){ const c=g.men.findIndex(m=>m.lab==="C"||m.j==null); if(c>=0)g.men.splice(2,0,g.men.splice(c,1)[0]); const w=["OT","OG","C","OG","OT"]; if(g.men.some(m=>m.lab==="OG"))g.men=w.map(l=>g.men.splice(g.men.findIndex(m=>m.lab===l),1)[0]) } /* the center in the middle of the line */
        g.men.forEach((m,q)=>{ const dx=n>1?(q-(n-1)/2)*(n>3&&g.gap>spread+1?Math.min(g.gap,(half?76:60)/(n-1)):g.gap):0, wide=kind==="fb"&&g.a===AT.WR&&n>1, x=wide?(q===1?93:q===0?7:half?23:18):Math.max(3,Math.min(97,g.a[0]+dx)); /* receivers line up on both sides of the field, the third one in the slot */
          on.push(m.j==null?specMan(m,x,g.a[1]):man(m.j,x,g.a[1],m.lab)) }) });
      const used=new Set(XI.men.map(m=>m.j).filter(j=>j!=null));
      POS.forEach((P,q)=>{ if(!used.has(q)&&!AT[jb(P.p)]&&!other(q))off.push(q) });
    }
    else POS.forEach((P,q)=>{ const a=AT[P.p]; if(a)on.push(man(q,a[0],a[1])); else if(!other(q))off.push(q) });
  /* the bench: each starter's own backup, so there is somebody to bring on. BK is the roster's own backup slot. */
  const benchOf=[]; try{ if(typeof BK==="function"){ const seen={}; const onIt=new Set(XI&&XI.men?XI.men.map(m=>m.j).filter(j=>j!=null):[]);
    (XI&&XI.men?XI.men.map(m=>m.j):POS.map((P,q)=>AT[P.p]?q:null)).forEach(j=>{ if(j==null||other(j%POS.length))return; let k=BK(j); while(R[k]&&onIt.has(k))k=BK(k); /* a man already in the eleven is not on the bench too (football's linemen, second receiver and third backer were drawn twice): the next one behind him is */
      if(k!=null&&R[k]&&!seen[k]){ seen[k]=1; benchOf.push({j:k,fr:j}) } }) } }catch(e){}
  const benchRow=benchOf.length?`<div class="grouphead">On the bench</div>`
    +`<div class="fnote">${tpMode==="swap"?"Tap a man here to send him on for whoever you picked up.":"Tap a man to open his page."}</div>`
    +`<div class="setrow">${benchOf.map(e=>{ const p=R[e.j], lb=((POS[e.fr%POS.length]||{}).p)||"";
        return `<button class="skip small${tpSwap===e.j?" on":""}" data-tpon="${e.j}">${esc(lb)} ${sn(p.n)} <i>${p.r}</i></button>` }).join("")}</div>`:"";
  const modeRow=`<div class="setrow"><button class="skip small${tpMode==="open"?" on":""}" data-tpmode="open">Open a man</button>`
    +`<button class="skip small${tpMode==="swap"?" on":""}" data-tpmode="swap">Make changes</button></div>`
    +(tpMode==="swap"?`<div class="fnote">${playing?"Changes wait until your game is over."
      :tpSwap!=null&&R[tpSwap]?`You have ${esc(R[tpSwap].n)}, ${R[tpSwap].r}. Tap a man below and he starts instead, or tap another on the field and the two change places.`
      :"Tap a man to pick him up, then tap the man he swaps with."}</div>`:"")+(tpMode==="swap"&&!playing&&tpSwap!=null?tpSubs(tpSwap,new Set(XI&&XI.men?XI.men.map(m=>m.j).filter(j=>j!=null).concat(off):POS.map((P,q)=>q))):"");
  const offRow=off.length?`<div class="grouphead">${kind==="bs"?"Also in the lineup, the rotation and the closer":"Also starting"}</div><div class="setrow">${off.map(i=>{ const p=R[i]; return p?`<button class="setbtn" data-tpon="${i}" aria-pressed="${tpPick===i}">${typeof faceSVG==="function"?faceSVG(p.n,ink,24,p.age):""} ${esc(POS[i].p)} ${sn(p.n)} ${p.r}${hurt[i]?" OUT":""}</button>`:"" }).join("")}</div>`:"";
    /* round 151 (Ian, 0.2: "so you can set your default team and tactics going into each game"). The plans are
       the sport's own (PLANS), in its own words, and the page never says which is best (CLAUDE.md). */
    const cur=typeof planDef==="function"?planDef():null;
    const plans=typeof PLANS!=="undefined"?Object.keys(PLANS).filter(k=>PLANS[k]&&PLANS[k].l):[];
    const tac=plans.length?`<div class="grouphead">Your standing order</div>`
      +`<div class="fnote">The plan every game starts on, until you change it or call something else for one game.</div>`
      +`<div class="setrow">${plans.map(k=>`<button class="skip small${cur===k?" on":""}" data-tacdef="${k}">${esc(PLANS[k].l)}</button>`).join("")}`
      +`<button class="skip small${cur?"":" on"}" data-tacdef="">Leave it to your assistant</button></div>`
      +(cur&&PLANS[cur]&&PLANS[cur].d?`<div class="fnote">${esc(PLANS[cur].d)}</div>`:"")
      :"";
    /* round 151: the sport's own tactical axes, each described in its own words with what it asks of your men,
       and never which one is best (CLAUDE.md). A sport whose engine does not read them defines no table and this
       draws nothing. */
    let axes="";
    try{
      const TT=typeof sportTacTable==="function"?sportTacTable():null, TN=typeof sportTacNow==="function"?sportTacNow():null;
      /* round 152: hockey's system and basketball's pace only reach a match in progress from engine 52 on
         (src/hockey/50_game.js, src/basketball/50_game.js). Every tester is on 51 until their summer, so for
         them a change to these two at a break does nothing to the game they are watching, while football's lean,
         baseball's plate and basketball's shot and def always did. Say so rather than let it look broken. */
      const NEW52={sys:1,pace:1};
      const old52=(typeof live!=="undefined"&&live&&!live.done&&typeof liveAway!=="undefined"&&liveAway
        &&typeof ENGINE_V!=="undefined"&&ENGINE_V<52);
      if(TT&&TN)axes=Object.keys(TT).sort((x,y)=>(TT[x].idx||0)-(TT[y].idx||0)).map(k=>{ const A=TT[k], cur=TN[k];
        return `<div class="grouphead">${esc(A.l)}</div><div class="fnote">${esc(A.q||"")}</div>`
          +`<div class="setrow">${Object.keys(A.opts).map(o=>`<button class="skip small${cur===o?" on":""}" data-tacax="${k}" data-tacopt="${o}">${esc(A.opts[o].l)}</button>`).join("")}</div>`
          +(A.opts[cur]&&A.opts[cur].d?`<div class="fnote">${esc(A.opts[cur].d)}`+(typeof sportTacFit==="function"&&sportTacFit(k,cur)?` ${esc(sportTacFit(k,cur))}`:"")+`</div>`:"")
          +((old52&&NEW52[k])?`<div class="fnote">From your next game: this career plays its matches on an older engine, so a change here does not reach the game in progress.</div>`:"") }).join("");
    }catch(e){ axes="" }
    let det=`<div class="fnote">Tap a man to open his player page. The chevron compares him with the man behind him.</div>`;
  if(tpPick!=null&&R[tpPick]){ const i=tpPick, s=R[i], b=typeof BK==="function"?R[BK(i)]:null, line=(p)=>p&&p.st2&&p.st2.g&&typeof statLine==="function"?`<div class="sline2">${esc(statLine(POS[i].p,p.st2))}</div>`:"";
    const row=(p,lab,bi)=>p?`<div class="prow2">${typeof faceSVG==="function"?faceSVG(p.n,ink,34,p.age):""}<div class="pmain"><div class="pname">${plLink(my,p.n)}${hurt[bi]?` <span class="outtag">OUT ${typeof outFor==="function"?outFor(hurt[bi].w,my):""}</span>`:` <span class="${lab==="STARTER"?"startag":"psub"}">${lab}</span>`}</div><div class="psub">${p.age} &middot; ${p.pot>p.r?"ceiling "+p.pot:"at ceiling"}</div></div><span class="prate">${p.r}</span></div>${line(p)}`:"";
    det=`<div class="depth"><div class="dpos">${esc(((POS[i%POS.length]||{}).p)||"")}</div><div class="dbody">${row(s,"STARTER",i)}${row(b,b&&s?(typeof sportStarts==="function"&&sportStarts(BK(i))?"STARTER":s.r-b.r>0?(s.r-b.r)+" behind":"even"):"",typeof BK==="function"?BK(i):-1)}
      ${b?(playing?`<div class="fnote">Changes wait until your game is over.</div>`:`<button class="promo" data-promo="${i}">Start ${esc(b.n)} over ${esc(s.n)}</button>`):""}</div></div>` }
  return `<div class="tppage">${back}<div class="dateline"><h2>Team page</h2><span>${esc(my)}</span></div><div class="fnote">${TP_NOTE[kind]}</div>
    ${half?`<div class="setrow tpside" role="group" aria-label="Side of the ball">${[["off","Offense"],["def","Defense"]].map(([k,l])=>`<button class="skip small${tpSide===k?" on":""}" data-tpside="${k}" aria-pressed="${tpSide===k}">${l}</button>`).join("")}</div>`:""}${modeRow}<div class="tppitch tp-${kind}${half?" tp-"+tpSide:""}">${on.join("")}</div>${benchRow}${tpMode==="swap"?"":det}${offRow}${tac}${typeof fbeRow==="function"?fbeRow():""}${axes}${typeof sportTacMore==="function"?sportTacMore(half?tpSide:null):""}</div>` }
function teamPageBind(){ if(typeof document==="undefined")return; if(typeof sportTacMoreBind==="function")sportTacMoreBind();
  /* round 152 (Ian, item 3: "easy to access that page or leave the game and come back"). Back used to clear the
     page and render, leaving a parked match parked: you landed on the team page and had to find "Back to the game"
     there, measured at 4 of 4 sports with this page. With a match waiting, Back now goes straight back to it. */
  document.querySelectorAll("[data-tpback]").forEach(b=>b.onclick=()=>{ tacticsOpen=false; tpPick=null;
    if(typeof liveAway!=="undefined"&&liveAway&&typeof live!=="undefined"&&live&&!live.done){ backToLive(); return }
    render() });
  /* round 151: an axis is a coach's own choice, kept with the step it was made at and replayed, exactly as the ice
     time is (noteChoice), so a reload replays every game under the axes it was played on. */
  document.querySelectorAll("[data-tacax]").forEach(b=>b.onclick=()=>{ const k=b.dataset.tacax, v=b.dataset.tacopt;
    const was=S.tac?JSON.parse(JSON.stringify(S.tac)):null;
    S.tac=Object.assign({},S.tac||{}); S.tac[k]=v;
    if(typeof SEA!=="undefined"&&SEA)SEA.tac=S.tac;
    try{ if(typeof noteChoice==="function")noteChoice("t",was,S.tac) }catch(e){}
    if(typeof save==="function")save(); render() });
  document.querySelectorAll("[data-snaps]").forEach(b=>b.onclick=()=>{ S.snapPref=b.dataset.snaps; if(typeof save==="function")save(); render() });   /* football: whose plays you call (59_every.js) */
  document.querySelectorAll("[data-tacdef]").forEach(b=>b.onclick=()=>{ S.planDef=b.dataset.tacdef||null;
    /* round 151: the live game reads the module variable `plan`, so a standing order set between games has to move
       it as well, or the order is stored and shown and then ignored at kickoff. Never while a game is on: that
       game keeps the plan it was played under. */
    try{ if(!(typeof live!=="undefined"&&live&&!live.done))plan=S.planDef||"balanced" }catch(e){}
    if(typeof save==="function")save(); render() });
  /* round 151 (Ian, 0.2: "When you click on a player it should go to their player page so i can see more
     details about their attributes"). His face opens his player page, which already carries his attributes AND
     the promote action (93_people), so nothing the compare panel did is lost. The panel stays on the chevron,
     for handing the job over without leaving the field. tacticsOpen must be cleared or the team page outranks
     the player page in the render chain (99_app's <main>). */
  document.querySelectorAll("[data-tpside]").forEach(b=>b.onclick=()=>{ tpSide=b.dataset.tpside==="def"?"def":"off"; tpPick=null; render(); const n=document.querySelector(`[data-tpside="${tpSide}"]`); if(n)n.focus({preventScroll:true}) });
  document.querySelectorAll("[data-tpmode]").forEach(b=>b.onclick=()=>{ tpMode=b.dataset.tpmode==="swap"?"swap":"open"; tpSwap=null; tpPick=null; render() });
  document.querySelectorAll("[data-tpon]").forEach(b=>b.onclick=()=>{ const i=+b.dataset.tpon, R=(SEA.roster&&SEA.roster[S.myTeam])||[], p=R[i];
    /* making changes: pick a man up, then tap the man he swaps with. Never while a game is on, which is the rule
       the compare panel's Start him has carried since round 121. */
    if(tpMode==="swap"&&p){
      if(typeof live!=="undefined"&&live&&!live.done)return;
      if(tpSwap===null){ tpSwap=i; render(); return }
      if(tpSwap===i){ tpSwap=null; render(); return }
      const a=tpSwap; tpSwap=null;
      if(typeof swapRoles==="function")swapRoles(a,i); else render();
      return }
    if(!p){ tpPick=tpPick===i?null:i; render(); return }
    tacticsOpen=false; tpPick=null; playerSel={team:S.myTeam,name:p.n};
    render(); try{ window.scrollTo(0,0) }catch(e){} if(typeof atTopNext==="function")atTopNext() });
  document.querySelectorAll("[data-tpin]").forEach(b=>b.onclick=()=>{ const j=+b.dataset.tpin, a=tpSwap; if(a===null||typeof live!=="undefined"&&live&&!live.done)return; tpSwap=null; swapRoles(a,j) });
  document.querySelectorAll("[data-tpcmp]").forEach(b=>b.onclick=e=>{ e.stopPropagation(); const i=+b.dataset.tpcmp; tpPick=tpPick===i?null:i; render() }) }
