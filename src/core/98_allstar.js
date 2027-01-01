/* ===== THE ALL-STAR GAME (1 January 2027) =====
   Ian agreed: "Bigger moments around the season: All-Star Games". The four American pro leagues, as in real life; no college game and no English one has it.
   Two sides picked on the day from the season so far (sea.as, worked out as the step before it closes, so a career opened again picks the same men), then a whole match in the same engine and the same 3D as any other: you coach your side if your club has one of the
   best records on it, anybody can watch, and a tap gives the result. It is outside the season: no record, no line, no injury and no die of the season's moves. The match runs the way The Moment does (98_moment: MOM with `as` on it), in a copy of the career
   that is thrown away at the end. What is kept: S.as (this year's result), S.asH (the years before), S.asN (who was picked, for his page).
   The form of it is the classic one, one side of the league against the other. Real names of the events themselves stay out (trademarks): "All-Star Game" is what the calendar already said. */
const AS_LG={nba:{on:()=>{ const i=LEAGUE.dates.findIndex(d=>/^Feb (1[5-9]|2\d)/.test(d)); return i<0?-1:i },open:4,sel:12,city:["Phoenix"],alone:3},
  nhl:{on:()=>{ const i=LEAGUE.dates.findIndex(d=>/^Feb 5/.test(d)); return i<0?-1:i },open:7,sel:24,city:["NY Islanders"],alone:3},
  mlb:{on:()=>Math.round(LEAGUE.dates.length*0.56),open:9,sel:26,city:["Chicago Cubs"],alone:3},
  nfl:{on:()=>-1,ph:"superbowl",open:1,sel:39,city:[],alone:4}}[LEAGUE.id]||null;
const asInk=()=>LEAGUE.id==="nba"?["#1D4F9C","#B3202C"]:LEAGUE.id==="nhl"?["#14532D","#5B2A86"]:LEAGUE.id==="mlb"?["#A3182B","#12316B"]:["#B3202C","#12408C"];
const asSides=()=>Object.keys(LEAGUE.conf.sides||{}), asName=s=>s+" All-Stars", asBase=p=>String(p||"").replace(/\d$/,"");
const asSideOf=t=>asSides().find(s=>LEAGUE.conf.sides[s].indexOf(CONF[t])>=0);
/* ---- the day it is picked ---- */
function asPick(sea,ph,st){ if(!AS_LG||sea.as)return; const K=AS_LG.on(); if(AS_LG.ph?sea.phase!==AS_LG.ph:!(ph==="week"&&K>0&&st+1>=K))return; sea.as=asMake(sea,st+1) }
function asMake(sea,at){ const SD=asSides(), n=POS.length, out={at,y:sea.year,sides:SD,men:[],pen:[],lead:[]}, busy=AS_LG.ph?NAMES.filter(t=>{ try{ return !!sea.postMatchup(t) }catch(e){ return false } }):[];
  const wp=t=>{ const r=(sea.regRec||sea.rec)[t]; return r[0]/Math.max(1,r[0]+r[1]) };
  SD.forEach((s,k)=>{ const C=NAMES.filter(t=>LEAGUE.conf.sides[s].indexOf(CONF[t])>=0), P={}, L=sea.roster[C[0]].length, used=new Set(); C.forEach(t=>{ if(busy.indexOf(t)>=0)return; const out1=new Set(sea.talent.active(t).map(e=>e.idx)); sea.roster[t].forEach((p,i)=>{ if(!p||out1.has(i))return; const b=asBase(POS[i%n].p); (P[b]=P[b]||[]).push({t,i,p,top:i<n?1:0}) }) });
    Object.keys(P).forEach(b=>{ const mx=Math.max(...P[b].map(x=>x.p.prod||0),1e-9); P[b].forEach(x=>x.v=x.p.r+22*Math.max(0,x.p.prod||0)/mx); P[b].sort((a,z)=>z.v-a.v||(a.p.n<z.p.n?-1:1)) });
    const M=[]; for(let i=0;i<L;i++){ const b=asBase(POS[i%n].p), x=(P[b]||[]).find(z=>!used.has(z.p)); if(x){ used.add(x.p); M.push([x.t,x.i]) } else M.push(null) }
    /* baseball: every club sends at least one man */
    if(LEAGUE.id==="mlb")C.forEach(t=>{ if(M.some(m=>m&&m[0]===t))return; const Q=Object.keys(P).reduce((o,b)=>o.concat(P[b].filter(x=>x.t===t).map(x=>({x,b}))),[]).sort((a,z)=>z.x.v-a.x.v); for(const q of Q)for(let i=M.length-1;i>=n;i--){ const m=M[i]; if(m&&asBase(POS[i%n].p)===q.b&&M.filter(z=>z&&z[0]===m[0]).length>1){ M[i]=[t,q.x.i]; return } } });
    out.men[k]=M; if(sea.pen){ const R=[]; C.forEach(t=>(sea.pen[t]||[]).forEach((p,i)=>p&&R.push([t,i,p.r]))); R.sort((a,b)=>b[2]-a[2]); out.pen[k]=R.slice(0,(sea.pen[C[0]]||[]).length).map(r=>[r[0],r[1]]) }
    out.lead[k]=C.slice().sort((a,b)=>wp(b)-wp(a)||(sea.elo[b]-sea.elo[a])).filter(t=>busy.indexOf(t)<0).slice(0,AS_LG.alone) });
  /* the men by name, so that a trade a week later does not change who was picked */
  out.nm=out.men.map(M=>M.map(m=>m?sea.roster[m[0]][m[1]].n:null)); out.cp=out.men.map(M=>M.map((m,i)=>m?Object.assign({},sea.roster[m[0]][m[1]],{p:POS[i%n].p}):null)); out.ppen=(out.pen||[]).map((R,k)=>{ const ro=(sea.pen[NAMES.find(t=>asSideOf(t)===SD[k])]||[]).map(p=>p.role); return R.map((r,i)=>Object.assign({},sea.pen[r[0]][r[1]],{role:ro[i]})) });
  out.ev=asEvents(sea,out); return out }
/* the contests the night before: names and a score, no match to watch */
function asEvents(sea,A){ const h=k=>hash01("as|"+(sea._u&&sea._u.seed||0)+"|"+sea.year+"|"+k), all=[]; NAMES.forEach(t=>sea.roster[t].forEach((p,i)=>{ if(p&&i<POS.length*2&&!sea.talent.active(t).some(e=>e.idx===i))all.push({t,p,i}) }));
  const go=(id,n,key,ok,sc)=>{ const L=all.filter(x=>!ok||ok(x)).map(x=>{ let v=50; try{ const a=attrOf(x.p); v=key.reduce((s,k)=>s+(a[k]||50),0)/key.length }catch(e){} return Object.assign({v},x) }).sort((a,b)=>b.v-a.v||(a.p.n<b.p.n?-1:1)).slice(0,8).map(x=>Object.assign(x,{w:x.v*0.35+h(id+x.p.n)*22})).sort((a,b)=>b.w-a.w); return L.length>1?{id,n,a:[L[0].t,L[0].p.n],b:[L[1].t,L[1].p.n],s:sc(h(id+"s"),h(id+"z"))}:null };
  const bat=x=>!/^(SP|CL|RP)/.test(x.p.p), sk=x=>x.p.p!=="G";
  return (LEAGUE.id==="nba"?[go("3","Three-point contest",["sht"],null,(a,b)=>{ const q=22+Math.floor(a*7); return q+"-"+(q-1-Math.floor(b*5)) }),go("d","Dunk contest",["vrt","ath"],null,(a,b)=>{ const q=94+Math.floor(a*6); return q+"-"+(q-1-Math.floor(b*5)) })]
    :LEAGUE.id==="mlb"?[go("h","Home run contest",["pow"],bat,(a,b)=>{ const q=16+Math.floor(a*11); return q+"-"+(q-1-Math.floor(b*5)) })]
    :LEAGUE.id==="nhl"?[go("f","Fastest skater",["skt","agi"],sk,(a,b)=>(13.1+a*0.4).toFixed(2)+" seconds"),go("s","Hardest shot",["one","pnt"],sk,(a,b)=>(100+a*7).toFixed(1)+" mph")]:[]).filter(Boolean) }

/* ---- what is on now ---- */
const asHot=()=>typeof isHotSeat==="function"&&isHotSeat();
function asNow(){ return AS_LG&&SEA&&SEA.as&&!(MOM&&!MOM.as)?SEA.as:null }
function asOpen(){ const A=asNow(); return !!A&&(AS_LG.ph?SEA.phase===AS_LG.ph:SEA.phase==="week"&&SEA.step<A.at+AS_LG.open) }
const asRes=()=>S.as&&S.as.y===SEA.year?S.as:null;
function asMine(){ return Math.max(0,asSides().indexOf(asSideOf(S.myTeam))) }
function asInvited(){ const A=asNow(); return !!A&&!asHot()&&A.lead[asMine()].indexOf(S.myTeam)>=0 }
function asYours(){ const A=asNow(), o=[]; if(A)A.men.forEach((M,k)=>M.forEach((m,i)=>{ if(m&&m[0]===S.myTeam&&i<AS_LG.sel)o.push({n:A.nm[k][i],st:i<POS.length,k,p:asBase(POS[i%POS.length].p)}) })); return o }
function asCity(){ const y=asYr(SEA.year), C=AS_LG.city; if(y===2027&&C[0])return C[0]; const L=LEAGUE.id==="nfl"?["New Orleans","Las Vegas","Miami","Arizona","Tampa Bay","LA Rams"].filter(t=>NAMES.indexOf(t)>=0):NAMES; return L[(strHash("ascity|"+y+"|"+LEAGUE.id)>>>0)%L.length] }
/* the year on the poster: a season that began in the autumn has its All-Star Game in the next one */
const asYr=y=>+y+(LEAGUE.id==="mlb"?0:1);
const asDate=()=>AS_LG.ph?"The week before the final":LEAGUE.dates[Math.min(LEAGUE.dates.length-1,asNow().at+(LEAGUE.id==="mlb"?1:0))]||"";
/* called at a save (core 99): who was picked is written down, and a game nobody opened in its week is played without you */
function asNote(){ try{ const A=asNow(); if(!A||MOM)return; const N=S.asN=S.asN||{}; if(!N[A.y])N[A.y]=A.nm.map(M=>M.slice(0,AS_LG.sel).filter(Boolean).join("|")).join("|"); if(!asOpen()&&!asRes())asSim() }catch(e){ asNote.err=String(e&&e.stack||e) } }
function asYears(n){ const N=S&&S.asN; if(!N||!n)return []; return Object.keys(N).filter(y=>("|"+N[y]+"|").indexOf("|"+n+"|")>=0).map(asYr).sort() }
function asHonour(n){ const Y=asYears(n); return Y.length?`<div class="asline" style="margin:4px 0;color:var(--vote)">&#9733; All-Star ${Y.slice(-4).join(", ")}${Y.length>4?` (${Y.length} times)`:""}</div>`:"" }

/* ---- the copy of the career it is played in ---- */
let AS_K=null;
const AS_OWN=new Set(["myTeam","calls","callAuto","planMid","plans","played","open","liveAt","asW","featured","deploy","tac","watchStep","coaches","turn"]);
function asIn(coach){ if(AS_K)asOut(); const A=SEA.as, SD=A.sides, T=SD.map(asName), me=T[asMine()], k0=S, sea=SEA, u=U; AS_K={S:k0,SEA:sea,U:u,T,plan};
  const cl=x=>x===undefined?undefined:JSON.parse(JSON.stringify(x)), one=(o,f)=>{ const q=Object.assign({},o); T.forEach((t,k)=>q[t]=f(t,k)); return q };
  const R=one(sea.roster,(t,k)=>A.cp[k].map(p=>p?Object.assign({},p):p)), V=T.map(t=>{ try{ return rosterElo(R[t]) }catch(e){ return 1500 } }), mid=NAMES.reduce((a,t)=>a+sea.talent.base[t],0)/NAMES.length, d=Math.max(-40,Math.min(40,(V[0]-V[1])/2)), E=(t,k)=>mid+60+(k?-d:d);
  const tal=Object.assign(Object.create(Object.getPrototypeOf(sea.talent)),sea.talent,{base:one(sea.talent.base,E),slope:one(sea.talent.slope,()=>0),ar:one(sea.talent.ar,()=>0),inj:one(sea.talent.inj,()=>[]),log:one(sea.talent.log,()=>[]),roster:R,rng:new RNG(1)});
  const boss=k=>{ const L=A.lead[k][0]||NAMES[0]; return coach&&k===asMine()?S.myTeam:L===S.myTeam&&A.lead[k][1]?A.lead[k][1]:L };
  LEAGUE.colors=Object.assign({},LEAGUE.colors); AS_K.col=1; T.forEach((t,k)=>{ LEAGUE.colors[t]=asInk()[k]; CONF[t]=LEAGUE.conf.sides[SD[k]][0] });
  U=Object.assign({},u,{roster:R,coach:one(u.coach,(t,k)=>Object.assign({},u.coach[boss(k)],{you:undefined})),oc:one(u.oc||{},(t,k)=>u.oc&&u.oc[boss(k)]),dc:one(u.dc||{},(t,k)=>u.dc&&u.dc[boss(k)]),program:one(u.program,E),perceived:one(u.perceived||{},E),trueBase:one(u.trueBase||{},E)});
  const N=Object.create(sea); Object.assign(N,{_u:U,roster:R,talent:tal,elo:one(sea.elo,E),preseason:one(sea.preseason||{},E),rec:one(sea.rec,()=>[0,0]),confrec:one(sea.confrec||{},()=>[0,0]),hfa:sea.hfa?one(sea.hfa,()=>LEAGUE.tuning.hfa):sea.hfa,staffAdj:one(sea.staffAdj||{},()=>0),oc:U.oc,dc:U.dc,userTeam:me,humans:[me],featured:null,deploy:null,tac:null,ppl:null,phHurt:null,cu:null,restAt:null,forcedList:[],prevRank:sea.prevRank||{}});
  if(sea.pen){ N.pen=one(sea.pen,(t,k)=>A.ppen[k].map(p=>Object.assign({},p))); U.pen=N.pen } SEA=N;
  S=Object.assign({},k0,{myTeam:me,calls:{},callAuto:{},planMid:{},plans:{},played:{},open:null,liveAt:null,asW:!coach,featured:null,deploy:null,tac:null,coaches:undefined,turn:0,career:cl(k0.career),readTally:cl(k0.readTally),callLedger:cl(k0.callLedger),watchStep:false}); plan="balanced" }
/* back to the career, with what you changed on the way (the speed, the sound, how much you see) */
function asOut(){ const K=AS_K; if(!K)return; AS_K=null; const q=S; Object.keys(q).forEach(k=>{ const v=q[k]; if(!AS_OWN.has(k)&&(v===null||/^(string|number|boolean)$/.test(typeof v))&&K.S[k]!==v)K.S[k]=v }); S=K.S; SEA=K.SEA; U=K.U; plan=K.plan; LEAGUE.colors=Object.assign({},LEAGUE.colors); K.T.forEach(t=>{ delete LEAGUE.colors[t]; delete CONF[t] }) }
function asGame(){ const A=SEA.as, T=A.sides.map(asName); return {home:T[A.y%2],away:T[1-A.y%2],neutral:true,site:asCity(),week:SEA.step,title:"All-Star Game",label:"All-Star Game",allstar:1} }
const asSeed=()=>strHash("asg|"+S.seasonSeed+"|"+SEA.year)>>>0;
/* how it is told: the score, the man of the match, and the best of each side */
function asTell(g,h,a,L,coach){ const r={y:SEA.year,h:g.home,a:g.away,hp:h,ap:a,site:g.site,c:coach?1:0,me:S.myTeam}; try{ const T=HL_SPORT.liveStats(L), mk=q=>(q.r&&q.r.mk||0)-(SPORT.id==="football"&&!/yds|FG/.test(q.line||"")?1.2:0), /* (a defender has to have been far and away the best, as in life) */ top=t=>((T&&T[t])||[]).filter(q=>q&&(q.full||q.nm)).sort((x,y)=>mk(y)-mk(x)).slice(0,3).map(q=>{ const nm=q.full||q.nm, p=(SEA.roster[t]||[]).concat(SEA.pen&&SEA.pen[t]||[]).find(x=>x&&(x.n===nm||String(x.n).split(" ").slice(-1)[0]===nm)); return [p?p.n:nm,String(q.line||"").replace(/^P: /,"")] }); r.best=[top(g.home),top(g.away)]; const w=h>a?0:1; r.mvp=r.best[w][0]||r.best[1-w][0]||null }catch(e){ r.err=String(e&&e.message||e) } return r }
function asPut(r){ const A=SEA.as; r.me=S.myTeam; r.w=r.hp>r.ap?r.h:r.ap>r.hp?r.a:null; if(r.mvp){ A.nm.concat((A.ppen||[]).map(R=>R.map(p=>p.n))).forEach((M,j)=>{ const i=M.indexOf(r.mvp[0]); if(i>=0)r.mt=j<2?A.men[j][i][0]:A.pen[j-2][i][0] }) } S.as=r; const H=S.asH=(S.asH||[]).filter(x=>x[0]!==r.y); H.push([r.y,r.h,r.a,r.hp,r.ap,r.mvp?r.mvp[0]:"",r.mt||"",r.c]); while(H.length>25)H.shift() }
/* nobody is watching: the same match engine, at once */
function asSim(){ const m0=MOM; let r=null; asIn(false); MOM={as:1,sim:1,scr:"live",calls:[],m:{seed:asSeed(),at:0}}; const l0=live; try{ startLive(asGame(),SEA.step,0); let k=0; while(k++<4000){ const q=live.eng.next(); if(q.done){ syncTail(q); break } if(q.ask)live.eng.reply(q.ask.opts[q.ask.opts.length-1][0]); else if(q.drive)live.drives.push(q.drive) } live.done=true; live.engDone=true; r=asTell(live.g,live.eng.h,live.eng.a,live,false) }finally{ if(live&&live.timer)clearTimeout(live.timer); live=l0; MOM=m0; asOut() } if(r)asPut(r); return r }

/* ---- the match ---- */
function asGo(coach){ if(!asOpen()||asHot()||live&&!live.done)return; const back=view; asIn(coach); MOM={as:1,scr:"live",calls:[],coach:!!coach,back,m:{seed:asSeed(),at:0}}; live=null; try{ startLive(asGame(),SEA.step,0) }catch(e){ MOM=null; live=null; asOut(); AS_PG=1; render(); throw e } try{ window.scrollTo(0,0) }catch(e){} }
const asWatch=()=>!!(typeof MOM!=="undefined"&&MOM&&MOM.as&&!MOM.coach);
function asEnd(P){ const g=live.g, L=live, r=asTell(g,live.eng.h,live.eng.a,L,MOM.coach), b=MOM.back; momDrop(); MOM=null; asOut(); asPut(r); AS_PG=1; view=b||"team"; flash=null; save(); render(); try{ window.scrollTo(0,0) }catch(e){} }
function asLeave(){ const b=MOM.back; momDrop(); MOM=null; asOut(); AS_PG=1; view=b||"team"; render() }
function asSkip(){ try{ if(typeof hlSkip==="function"&&HL.cur)hlSkip() }catch(e){} endLive() }
/* watched, not coached: nothing on the screen asks you for anything */
function asTidy(h){ return asWatch()?h.replace("Skip to next call","Skip to the end").replace("stops at your next call (or press Enter)","shows the result (or press Enter)"):h }

/* ---- the page ---- */
let AS_PG=0;
function asOn(){ return !!AS_PG&&!!asNow()&&!playerSel&&!live }
const asDot=t=>`<span class="dot" style="background:${teamColor(t)};flex:none"></span>`;
function asRoster(A,k){ const n=POS.length, M=A.men[k], row=(m,i)=>m?`<div class="asman${m[0]===S.myTeam?" mine":""}"><span class="asp">${esc(asBase(POS[i%n].p))}</span>${asDot(m[0])}<span class="asn">${plLink(m[0],A.nm[k][i])}</span><span class="ast">${esc(m[0])}</span></div>`:"";
  const first=LEAGUE.id==="mlb"?M.slice(0,10):LEAGUE.id==="nhl"?M.slice(0,6):M.slice(0,n), rest=M.slice(first.length,AS_LG.sel); return `<div class="asside"><div class="ashead" style="border-color:${asInk()[k]}">${esc(A.sides[k])}</div><div class="asman asfirst">Starters</div>${first.map(row).join("")}<details${rest.some(m=>m&&m[0]===S.myTeam)?" open":""}><summary>The rest of the squad</summary>${rest.map((m,i)=>row(m,i+first.length)).join("")}</details></div>` }
function asHTML(){ const A=asNow(), r=asRes(), op=asOpen(), inv=asInvited(), me=A.sides[asMine()], Y=asYours(), lead=k=>{ const t=k===asMine()&&inv&&(!r||r.c)?S.myTeam:A.lead[k].filter(x=>x!==S.myTeam)[0]||A.lead[k][0]; return t===S.myTeam&&inv&&(!r||r.c)?"you":(U.coach[t]||{}).n+" ("+t+")" };
  const head=`<div class="kicker">${esc(asDate())} &middot; ${LEAGUE.id==="nfl"?"in":"hosted by"} ${esc(asCity())}</div><h2 class="introh">All-Star Game ${asYr(SEA.year)}</h2>`;
  const res=r?(()=>{ const ho=[r.h,r.hp], aw=[r.a,r.ap]; return `<div class="mboard">${[aw,ho].map(q=>`<span style="color:${teamInkOf(asInk()[A.sides.map(asName).indexOf(q[0])])}">${esc(q[0])}<b>${q[1]}</b></span>`).join("")}</div>${r.mvp?`<div class="msit">&#9733; MVP: ${r.mt?plLink(r.mt,r.mvp[0]):esc(r.mvp[0])}${r.mt?", "+esc(r.mt):""}<br><small style="color:var(--muted)">${esc(r.mvp[1])}</small></div>`:""}${r.c?`<p>${r.w&&r.w.indexOf(me)===0?"You coached the winning side.":r.w?"You coached the losing side. Nobody will hold it against you.":"You coached your side to a draw."}</p>`:""}${(r.best||[]).map((B,i)=>{ const L=B.filter(x=>!r.mvp||x[0]!==r.mvp[0]).slice(0,2); return L.length?`<div class="mk">${esc(i?r.a:r.h)}</div>`+L.map(x=>`<div class="asbest"><b>${esc(x[0])}</b> <span>${esc(x[1])}</span></div>`).join(""):"" }).join("")}` })():"";
  const btn=r?"":!op?"":(inv?`<p>${esc(S.myTeam)} ${LEAGUE.id==="nfl"?"had":"have"} one of the best records in the ${esc(me)}, so you have been asked to coach its side.</p><button class="advance" id="ascoach">Coach the ${esc(me)}</button>`:"")+(asHot()?"":`<button class="${inv?"introskip wide":"advance"}" id="aswatch">Watch the game</button>`)+`<button class="introskip wide" id="assim">Just the result</button>`;
  const yours=Y.length?`<p><b>${Y.length===1?"One of your men was picked":nOf(Y.length,"of your men","of your men").replace(/^(\d+) .*/,"$1 of your men were picked")}:</b> ${Y.map(y=>plLink(S.myTeam,y.n)+(y.st?" (starting)":"")).join(", ")}.</p>`:`<p>None of your men was picked this year.</p>`;
  const ev=A.ev&&A.ev.length?`<div class="grouphead" style="padding-left:0">The night before</div>${A.ev.map(e=>`<div class="asbest"><b>${esc(e.n)}</b> <span>${plLink(e.a[0],e.a[1])} (${esc(e.a[0])}) beat ${esc(e.b[1])} (${esc(e.b[0])}), ${esc(e.s)}</span></div>`).join("")}`:"";
  const H=(S.asH||[]).filter(x=>x[0]!==SEA.year).slice().reverse().slice(0,8), past=H.length?`<div class="grouphead" style="padding-left:0">Past games</div>${H.map(x=>`<div class="asbest"><b>${asYr(x[0])}</b> <span>${esc(x[3]>=x[4]?x[1]:x[2])} ${Math.max(x[3],x[4])}-${Math.min(x[3],x[4])}${x[5]?` &middot; MVP ${esc(x[5])}`:""}${x[7]?" &middot; you coached":""}</span></div>`).join("")}`:"";
  return `<div class="momwrap aswrap"><button class="skip small" id="asback">&larr; ${esc(S.myTeam)}</button>${head}${res}${btn}${yours}<p class="asco">Coaching: ${A.sides.map((s,k)=>`${esc(s)}, ${esc(lead(k))}`).join("; ")}</p><div class="ascols">${asRoster(A,0)}${asRoster(A,1)}</div>${ev}${past}</div>` }
function teamInkOf(hex){ try{ return hlLum(hex)<0.28?"#E9EDF5":hex }catch(e){ return "#E9EDF5" } }
function asBind(){ const b=(i,f)=>{ const e=el(i); if(e)e.onclick=f }; b("asback",()=>{ AS_PG=0; render() }); b("ascoach",()=>asGo(true)); b("aswatch",()=>asGo(false)); b("assim",()=>{ asSim(); save(); render(); try{ window.scrollTo(0,0) }catch(e){} }); bindPl() }
function bindPl(){ document.querySelectorAll("[data-player]").forEach(x=>{ if(!x.onclick)x.onclick=()=>{ const i=x.dataset.player.indexOf("|"); playerSel={team:x.dataset.player.slice(0,i),name:x.dataset.player.slice(i+1)}; render() } }) }
/* on your home screen, from the day the sides are named until the week is over */
function asCard(){ const A=asNow(); if(!A||MOM)return ""; const op=asOpen(), r=asRes(); if(!op&&!(r&&SEA.phase==="week"&&SEA.step<A.at+AS_LG.open+4))return ""; const Y=asYours(), inv=asInvited();
  return `<button class="momcard ascard" data-aspage="1"><span class="mk">All-Star Game &middot; ${esc(asDate())}</span><span class="mt">${r?`${esc(r.hp>=r.ap?r.h:r.a)} win ${Math.max(r.hp,r.ap)}-${Math.min(r.hp,r.ap)}`:inv?`You are asked to coach the ${esc(A.sides[asMine()])}`:`${esc(A.sides[0])} against ${esc(A.sides[1])}`}</span><span class="ms">${r?(r.mvp?`MVP: ${esc(r.mvp[0])}${r.mt?", "+esc(r.mt):""}. `:"")+"The sides and the contests.":Y.length?`${Y.slice(0,3).map(y=>esc(y.n)).join(", ")}${Y.length>3?` and ${Y.length-3} more`:""} picked from your club. Watch it, or see the sides.`:"Watch it in full, or see who was picked."}</span></button>` }
if(typeof document!=="undefined"&&document.addEventListener)document.addEventListener("click",e=>{ const x=e.target&&e.target.closest?e.target.closest("[data-aspage]"):null; if(x&&asNow()){ AS_PG=1; render(); try{ window.scrollTo(0,0) }catch(q){} } });
