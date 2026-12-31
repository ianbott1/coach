/* ============ portal night (29 December 2026; Ian's list, I22: "College has no deadline-day drama: a transfer portal night") ============ */
/* The transfer window of both college games as an evening. The men in the portal make up their minds one at a time, the dearest first, which is the order the
   market has always settled them in (pxMarket: ents by value). So the night is not a show laid over a result: it IS the window, opened a man at a time. When it is the turn of one
   you have offered for, his agent rings: stand by your offer, go up, or walk away, and then he picks a hat. Money a man turned down is yours to spend on the next one, and an agent
   whose man would start for you, and who has heard nothing from you, may ring as well.

   Every answer is a change to P.offers, the same list the summer page writes, and the market's rule is not touched: what a man does depends on nothing decided after him
   (test/portal-night.js moves every later offer and nobody before it moves). The preview and the window are the same run, so what you see here is what the summer commits.
   What the screen tells you before he chooses is what the summer page told you: the clubs in it, and likely, a battle or a long shot. It never looks at the answer.

   S.off.pnt: {t, n: about how many turns, at: the last man settled (his place in ents), cur: {k:"you"|"call", key, i, lv, done, to}, log:[...], calls, news, end} */
let PNT_AT=0, PNT_MEMO={}, PNT_SEEN=null;   // PNT_SEEN: the men whose hats you have already watched, so signing day is about the others
const PNT_SIX=18*60, PNT_END=24*60;
function pntCan(){ return !!(typeof pxOn==="function"&&pxOn()&&S&&S.off&&S.off.picks&&!isHotSeat()&&S.off.move!=="retire"&&!(S.off.act.userOpen&&S.off.move===null)&&LEAGUE.ui.offseasonBlock()===null) }
function pntOn(){ return !!(S&&S.off&&S.off.pnt&&pntCan()) }
/* does the button open it: somebody to wait for, and you have not turned it off */
function pntWanted(){ try{ return !!(pntCan()&&!S.pntOff&&!S.off.pnt&&(pntOut(-1)||pntAny())) }catch(e){ return false } }
/* offers of yours still to be answered after place i */
function pntOut(i){ const L=pntLed(), t=pxTeam(), K={}; let n=0; (S.off.picks.offers||[]).forEach(o=>K[o[0]]=1); L.rep.ents.forEach((e,j)=>{ if(j>i&&K[e.key]&&e.from!==t)n++ }); return n }
/* would his agent ring you? You have not asked, his man would start for you, you have the money, and it would be a contest at the least */
function pntRings(e,i,T){ const m=pntLeft(i); if(e.from===pxTeam()||!(e.V>0.1)||e.V>m-0.0005||pntLv(e.key))return false; const D=pntDepth(e); if(D[0]&&!(e.r>D[0].r+2)||T.n++>=60)return false; return pxChance(pxTeam(),e,e.V*1.5<=m?1.5:e.V*1.25<=m?1.25:1,S.off.picks)>=0.35 }
function pntAny(){ const L=pntLed(); if(PNT_MEMO.any==null){ const T={n:0}; PNT_MEMO.any=L.rep.ents.some((e,i)=>pntRings(e,i,T)) } return PNT_MEMO.any }
/* the money and the market as your offers stand */
function pntLed(){ const P=S.off.picks, t=pxTeam(), k=JSON.stringify([t,P.offers,P.keep,S.featured])+"|"+U.year; if(PNT_MEMO.k!==k||PNT_MEMO.u!==U)PNT_MEMO={k:k,u:U,L:pxLedger(t,P)}; return PNT_MEMO.L }
function pntLv(key){ const o=(S.off.picks.offers||[]).find(x=>x[0]===key); return o?o[1]:0 }
function pntSet(key,lv){ const P=S.off.picks, was=pntLv(key); if(was===lv)return; if(was&&lv)P.offers=P.offers.map(o=>o[0]===key?[key,lv]:o); else P.offers=(P.offers||[]).filter(o=>o[0]!==key).concat(lv?[[key,lv]]:[]) }
/* what you have when place i is reached: the window's own account at the end of the night, with the men from there on handed back. (Not the summer page's sum: that forgives the pay
   of a man you kept who then loses his place to a transfer, and the window does not) */
function pntLeft(i){ const L=pntLed(), t=pxTeam(); let m=L.rep.money[t].left; L.rep.ents.forEach((e,j)=>{ if(j>=i&&e.to===t)m+=Math.round(e.V*(pntLv(e.key)||1)*1000)/1000 }); return Math.round(m*1000)/1000 }
/* the men at his place who are coming back: whom he would sit behind, or start over */
function pntDepth(e){ const L=pntLed(), t=pxTeam(), F=(L.rep.fillP&&L.rep.fillP[t])||[]; return (L.rep.rosters[t]||[]).filter(p=>p&&p.p===e.p&&(p.c||0)<3&&p.n!==e.n&&F.indexOf(p)<0).sort((a,b)=>b.r-a.r) }
function pntRole(e){ const D=pntDepth(e), t=pxTeam(); return !D[0]||e.r>D[0].r+1?`He would start for you${D[0]?", over "+plSafe(t,D[0].n):""}.`:!D[1]||e.r>D[1].r?`He would be behind ${plSafe(t,D[0].n)} here.`:`You have better men than him at ${esc(e.p)}.` }
/* on to the next man who is anything to do with you */
function pntNext(){ const X=S.off.pnt, t=pxTeam(), L=pntLed(), E=L.rep.ents; X.cur=null; X.news=[]; const big=[], T={n:0}, most=Math.max(3,6-X.n), last=E.reduce((z,e,j)=>pntLv(e.key)&&e.from!==t?j:z,-1), out=i=>last>i?1:0; 
  for(let i=X.at+1;i<E.length;i++){ const e=E[i], lv=pntLv(e.key);
    if(e.from===t){ X.news.push([e.n,e.p,e.r,"you",e.to||"",e.why]); X.at=i; continue }
    if(lv){ X.cur={k:"you",key:e.key,i:i,lv:lv}; break }
    /* and an agent you have not rung, between your own men or once there are none of them left to come */
    if(X.calls<most&&(X.log.length>=1+X.calls*2||out(i)===0)&&pntRings(e,i,T)){ X.calls++; X.cur={k:"call",key:e.key,i:i,lv:0}; break }
    if(e.to)big.push([e.n,e.p,e.r,e.from,e.to,""]); X.at=i }
  big.sort((a,b)=>b[2]-a[2]); X.news=X.news.slice(0,5).concat(big.slice(0,X.cur?2:3)); if(!X.cur){ X.end=1; X.at=E.length } }
function pntOpen(){ if(!pntCan()||S.off.pnt)return false; const L=pntLed(), t=pxTeam(); S.off.pnt={t:t,n:(S.off.picks.offers||[]).filter(o=>L.ents[o[0]]&&L.ents[o[0]].from!==t).length+2,at:-1,cur:null,log:[],calls:0,news:[],door:1}; PNT_AT=Date.now(); return true }
function pntMan(c){ return pntLed().rep.ents[c.i] }
/* the offers you can afford on the night, from the one that stands up */
function pntLevels(c){ const e=pntMan(c), m=pntLeft(c.i); return PX_LV.map(x=>x[0]).filter(l=>l>=(c.lv||1)&&e.V*l<=m+1e-9) }
function pntAnswer(id){ if(!pntOn())return false; const X=S.off.pnt; PNT_AT=Date.now();
  if(X.door){ if(id==="back"){ delete S.off.pnt; return true } if(id==="never"){ S.pntOff=1; delete S.off.pnt; return true } if(id==="staff"){ X.door=0; X.end=1; X.quick=1; return true } if(id!=="open")return false; X.door=0; pntNext(); return true }
  if(X.end)return false; const c=X.cur; if(!c)return false;
  if(id==="rest"){ if(!c.done){ if(c.k==="you")X.log.push(pntRow(c)); X.at=c.i } let g=0; while(!X.end&&g++<99){ pntNext(); if(X.cur){ const d=X.cur; if(d.k==="you")X.log.push(pntRow(d)); X.at=d.i } } return true }
  if(c.done){ if(id!=="on")return false; pntNext(); return true }
  const go=l=>{ pntSet(c.key,l); c.lv=l; const r=pntRow(c); c.done=1; c.to=r.to; X.log.push(r); X.at=c.i };
  if(id==="no"){ pntSet(c.key,0); const r=pntRow(c); r.no=1; if(c.k==="you")X.log.push(r); c.done=1; c.no=1; c.to=r.to; X.at=c.i; return true }
  const l=+String(id).slice(1); if(id==="hold"&&c.k==="you"){ go(c.lv); return true } if(id.charAt(0)==="u"&&pntLevels(c).indexOf(l)>=0){ go(l); return true } return false }
/* how it ended for him: read off the window, after your answer is in it */
function pntRow(c){ const e=pntMan(c); return {n:e.n,p:e.p,r:e.r,from:e.from,to:e.to||"",o:Math.round(e.V*(c.lv||0)*1000)/1000,call:c.k==="call"?1:0} }

/* ---- the screen ---- */
function pntTime(X){ if(X.end)return PNT_END-1; const k=X.log.length+(X.cur&&X.cur.done?-0.4:0.1); return Math.min(PNT_END-8,Math.round((PNT_SIX+(PNT_END-PNT_SIX)*k/Math.max(3,X.n+X.calls))/5)*5) }
function pntHat(t,on,cls){ const c=teamColor(t), a=esc(tvAbb(t)), w=a.length>3?11:14; return `<div class="pnthat ${cls||""}"><svg viewBox="0 0 80 52" aria-hidden="true"><path d="M12 36 C10 12 28 5 42 6 C58 7 66 18 65 35 Z" fill="${c}" stroke="#F2EFE6" stroke-opacity=".28"/><path d="M63 33 C73 34 79 38 78 41 C68 43 55 41 45 38 Z" fill="${c}" stroke="#F2EFE6" stroke-opacity=".45"/><path d="M12 36 C28 41 48 41 65 35" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="2"/><circle cx="42" cy="6" r="2.4" fill="#F2EFE6"/><text x="38" y="28" text-anchor="middle" font-size="${w}" font-weight="800" font-family="Arial,sans-serif" fill="${pntOver(c)}">${a}</text></svg><span>${esc(t)}</span>${on?`<i>${on}</i>`:""}</div>` }
function pntOver(c){ const m=/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(c||""); if(!m)return "#fff"; const L=0.3*parseInt(m[1],16)+0.59*parseInt(m[2],16)+0.11*parseInt(m[3],16); return L>150?"#14181F":"#fff" }
/* who is on the table: you, and up to three of the others, in no order that says anything */
function pntTable(c){ const e=pntMan(c), t=pxTeam(), B=(e.bb||[]).filter(b=>b.t!==t).sort((a,b)=>b.base-a.base).slice(0,6).map(b=>b.t); const L=B.slice(0,3), late=c.done&&c.to&&c.to!==t&&L.indexOf(c.to)<0?c.to:""; return {late:late,L:L.concat(c.no||(!c.lv&&c.k==="call"&&c.done)?[]:[t]).sort((a,b)=>strHash(c.key+a)-strHash(c.key+b)),more:Math.max(0,(e.bb||[]).filter(b=>b.t!==t).length-L.length)} }
const PNT_WHY={"wants to start":["He's tired of watching. He wants to play.","He will go where he starts."],"new head coach":["The man who recruited him has gone, and so has he.","He gave his word to a coach who isn't there any more."],"moving up":["He thinks he can play anywhere. So do they.","He wants to see how good he is."],
  "tired of losing":["He wants to win before he's done.","He is done with losing."],"unhappy":["He wasn't happy there. He'd like to be.","He wants somewhere that feels right."],"wants a bigger deal":["Let's not pretend. It's about the money.","He knows what he's worth, and so do I."],"wants a change":["He just wants something new.","He's packed. He doesn't know where yet."]};
function pntSay(c){ const e=pntMan(c), h=strHash(c.key+"|"+U.year), W=PNT_WHY[e.why]||PNT_WHY["wants a change"]; return c.k==="call"?`${["You never rang.","I'm surprised we haven't talked.","I'll be straight with you: I'm ringing round."][h%3]} ${W[h%W.length]}`:`${["He's sitting down with it now.","It's time. He wants it done tonight.","He's got the hats out."][h%3]} ${W[(h>>>3)%W.length]}` }
function pntNewsHTML(X){ if(!X.news||!X.news.length)return ""; return `<div class="pntnews"><div class="bkick">${X.log.length||X.end?"While you were on the phone":"Already tonight"}</div>${X.news.map(w=>w[3]==="you"?`<div class="planrow pntgone"><b>${plSafe("",w[0])}</b>, your ${esc(w[1])}, ${w[4]?`has signed with ${esc(w[4])}`:"has not found a new club yet"}.</div>`:`<div class="planrow">${plSafe(w[4],w[0])} (${esc(w[1])}, ${w[2]}) leaves ${esc(w[3])} for <b>${esc(w[4])}</b>.</div>`).join("")}</div>` }
function pntCard(e){ const yr=(LEAGUE.classes&&LEAGUE.classes[Math.min(3,(e.c||0)+1)])||""; return `<div class="dlman"><div class="dlface">${typeof faceSVG==="function"?faceSVG(e.n,teamColor(e.from),72,20):""}</div><div class="mtwho"><div class="dlnm">${plSafe(e.from,e.n)}${typeof natTag==="function"?natTag(e.n):""}</div>
    <div class="fnote"><span class="dpos">${esc(e.p)}</span> <span>rated ${e.r}</span> &middot; <span>${esc(yr)} next season</span> &middot; <span>from ${esc(e.from)}</span></div><div class="fnote">Worth ${pxMoney(e.V)}. ${pntRole(e)}</div></div></div>` }
function pntHTML(){ const X=S.off.pnt, t=pxTeam(), L=pntLed(), m=pntTime(X);
  const head=(k,c)=>`<div class="mtg dlg pnt"><div class="dateline"><h2>Portal night</h2><span>${k}</span></div><div class="dltop">${dlClock(c==null?m:c,PNT_END)}<div><div class="dlhr">${dlHour(c==null?m:c)}</div><div class="fnote">${X.end?"The window has shut.":"The window shuts at midnight."}</div></div></div>`;
  if(X.door){ const O=(S.off.picks.offers||[]).map(o=>[L.ents[o[0]],o[1]]).filter(x=>x[0]&&x[0].from!==t), f=O.slice().sort((a,b)=>b[0].r-a[0].r)[0];
    return head("Before it opens",PNT_SIX)+`<div class="mtline">${nOf(L.rep.n,"player")} ${L.rep.n===1?"is":"are"} in the portal, and tonight they choose. ${O.length?`You have ${nOf(O.length,"offer")} out`:"You have no offers out, but there are agents who may ring you"}${f?`, the biggest name of them ${plSafe(f[0].from,f[0].n)} (${esc(f[0].p)}) from ${esc(f[0].from)}`:""}. You have ${pxMoney(pntLeft(0))} to spend, and an offer costs nothing unless he says yes.</div>
      <div class="mtline">They ring you one at a time. You can stand by your offer, go up, or walk away. Once the window opens, the rest of the summer is settled as it stands.</div>
      <div class="mtopts"><button class="mtopt" data-pnt="open"><b>Open the window</b><span>Sit by the phone</span></button><button class="mtopt" data-pnt="staff"><b>Leave it to your staff</b><span>${O.length?"Your offers stand as they are, and you hear in the morning":"Nobody picks up tonight"}</span></button></div>
      <div class="mtskips"><button class="skip" data-pnt="back">Back to the summer</button><button class="skip" data-pnt="never">Don't ask again</button></div></div>` }
  if(X.end){ const T=(L.rep.targets[t]||[]).filter(x=>x.got), spent=T.reduce((s,x)=>s+x.o,0), left=pntLeft(1e9), best=T.length?L.rep.ents.filter(e=>e.to===t).sort((a,b)=>b.r-a.r)[0]:null, no=X.log.filter(r=>r.to!==t);
    return head(X.quick?"In the morning":"Midnight")+(X.quick?"":pntNewsHTML(X))+`<div class="mtline">${T.length?`${T.length===1?`One man said yes: ${plSafe(t,T[0].n)}`:`${T.length} men said yes${best?`, and ${plSafe(t,best.n)} (${esc(best.p)}, ${best.r}) is the pick of them`:""}`}.`:"Nobody said yes tonight."} You spent ${spent>0?pxMoney(spent):"none"} of the ${pxMoney(pntLeft(0))} you had${left>0.05?", and what is left does not carry over":""}.</div>
      ${T.length?`<div class="plancard dllog"><div class="bkick">Coming to ${esc(t)}</div>${T.map(x=>{ const e=L.rep.ents.find(y=>y.n===x.n&&y.to===t)||x; return `<div class="planrow"><b>${plSafe(t,x.n)}</b> (${esc(x.p)}, ${e.r}) from ${esc(e.from||"")}, ${pxMoney(x.o)}${x.start?". He starts":""}.</div>` }).join("")}</div>`:""}
      ${no.length?`<div class="plancard dllog"><div class="bkick">The ones who got away</div>${no.map(r=>`<div class="planrow"><b>${plSafe("",r.n)}</b> (${esc(r.p)}, ${r.r}) ${r.no?"You walked away. ":""}${r.to?`${r.no?"He went to":"went to"} ${esc(r.to)}`:r.no?"He signed nowhere":"turned everyone down"}.</div>`).join("")}</div>`:""}
      <div class="mtskips"><button class="advance" data-pnt="go">Begin ${SEA.year+1} season</button></div></div>` }
  const c=X.cur, e=pntMan(c), T=pntTable(c), left=pntLeft(c.i), P=S.off.picks, me=c.lv?e.V*c.lv:0;
  if(c.done){ const got=c.to===t; return head("The hats are on the table")+`<div class="pnthats done">${T.L.map(x=>pntHat(x,"",x===c.to?"pntyes":"pntno")).join("")}${T.late?pntHat(T.late,"","pntyes pntlate"):""}</div>
      <div class="pntsaid ${got?"ok":""}"><b>${plSafe(got?t:"",e.n)} ${got?`is coming to ${esc(t)}`:c.to?`picks ${esc(c.to)}${T.late?", out of nowhere":""}`:"turned everyone down"}.</b> ${got?`It cost ${pxMoney(me)}. ${pntRole(e)}`:c.no?"You were already out of it.":(L.rep.targets[t].find(x=>x.n===e.n)||{}).why==="your budget had run out by then"?"Your money had gone by then.":`You keep your ${pxMoney(me)}.`} <span>You have ${pxMoney(pntLeft(c.i+1))} left tonight.</span></div>
      <div class="mtskips"><button class="advance" data-pnt="on">The next call</button></div><div class="mtskips"><button class="skip" data-pnt="rest">See how the night ends</button></div></div>` }
  const V=pntLevels(c), word=l=>`Your staff call it ${esc(pxChanceWord(pxChance(t,e,l,P)))}`, can=c.k==="you"&&V.indexOf(c.lv)>=0, ups=V.filter(l=>c.k==="call"||l>c.lv).slice(0,2);
  return head(c.k==="call"?"An agent on the line":"One of your targets is choosing")+pntNewsHTML(X)+pntCard(e)+`<div class="dlsaid">&ldquo;${pntSay(c)}&rdquo;</div>
    ${T.L.length?`<div class="pnthats">${T.L.map(x=>pntHat(x,x===t&&me?pxMoney(me):"")).join("")}</div>${T.more?`<div class="fnote pntmore">and ${T.more>5?"plenty of others":nOf(T.more,"other")}</div>`:""}`:""}
    <div class="mtline mtnum">You have ${pxMoney(left)} left tonight.${c.k==="you"&&!can?` Your offer was ${pxMoney(me)}, and you no longer have it.`:""}</div>
    <div class="mtopts">${can?`<button class="mtopt" data-pnt="hold"><b>Stand by ${pxMoney(me)}</b><span>${word(c.lv)}</span></button>`:""}${ups.map(l=>`<button class="mtopt" data-pnt="u${l}"><b>${c.k==="call"?"Offer":"Go up to"} ${pxMoney(e.V*l)}</b><span>${word(l)}</span></button>`).join("")}<button class="mtopt" data-pnt="no"><b>${c.k==="call"?"Thank him, and say no":"Walk away"}</b><span>${c.k==="call"?"Keep the money for somebody else":"He chooses from the others, and you keep the money"}</span></button></div>
    <div class="mtskips"><button class="skip" data-pnt="rest">See how the night ends</button></div></div>` }
function pntBind(){ document.querySelectorAll("[data-pnt]").forEach(b=>b.onclick=e=>{ if(strayTap(e)||Date.now()-PNT_AT<350)return; const id=b.dataset.pnt; if(id==="go"){ PNT_SEEN=S.off.pnt.quick?null:(pntLed().rep.targets[pxTeam()]||[]).filter(x=>x.got).map(x=>x.n); commitOffseason(); PNT_SEEN=null; try{ window.scrollTo({top:0}) }catch(x){} return } if(!pntAnswer(id))return; save(); render(); try{ window.scrollTo({top:0}) }catch(x){} });
  document.querySelectorAll(".pnt [data-player]").forEach(x=>x.onclick=e=>{ e.stopPropagation(); const k=x.dataset.player.split("|"); openPlayer(k[0],k.slice(1).join("|")) }) }
/* on the summer page: what the button will do, and the way to turn it back on */
function pntNoteHTML(){ if(isHotSeat())return ""; return `<div class="note pntnote">${S.pntOff?"Portal night is off: your offers are answered when you begin the season.":"On portal night they answer one at a time, and agents may ring you. It comes before the new season begins."} <button class="skip small" data-pntoff="1">${S.pntOff?"Turn it on":"Turn it off"}</button></div>` }
function pntNoteBind(){ document.querySelectorAll("[data-pntoff]").forEach(b=>b.onclick=()=>{ if(S.pntOff)delete S.pntOff; else S.pntOff=1; save(); render() }) }
