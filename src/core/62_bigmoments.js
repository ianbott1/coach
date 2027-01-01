/* ===== BIG MOMENTS ROUND THE SEASON, part one: head coaches fired before it is over, and fans on the field (1 January 2027) =====
   Ian agreed: "Bigger moments around the season: All-Star Games; Fans storming the field or court after a college upset; Rival coaches fired mid-season."
   Worked out as each step closes, from the season alone and from dice of its own (a hash of the club, the year and the week), so a career opened again has the same firings and no game's dice move.
   A head coach's rating is read in the summer only, so nothing here moves a result of the season being played.
   Real life, firings before the season is over: the NFL two or three a year; the NBA one or two; the NHL about four; baseball three or four; the Premier League ten in 2025-26; college football thirteen by 1 December 2026; college basketball about three.
   sea.bm: [{k:"fire",s,t,y,o: the man who went,r:[w,l,d],n: who has the job,i: 1 for an interim,tm: seasons he had}, {k:"storm",s,home,away,rk}] */
function bmV(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=60.99995 }
/* r: how ready the league is to sack a man in the season (fitted with tools/measure/big-moments.js); ev: steps between two looks; perm: the club appoints somebody for good at once more often than it waits */
const BM_LG={nfl:{r:0.015,ev:1,perm:0},nba:{r:0.0045,ev:5,perm:0.1},nhl:{r:0.019,ev:7,perm:0.5},mlb:{r:0.018,ev:7,perm:0.1},epl:{r:0.075,ev:1,perm:0.75},cfb:{r:0.03,ev:1,perm:0},ncaab:{r:0.0013,ev:1,perm:0}};
const bmWeeks=()=>LEAGUE.weeks||18, bmLast=n=>String(n||"").split(" ").slice(1).join(" ")||String(n||"");
/* how badly his season is going for a club like his: last year's failings, how far the club has fallen short of itself, and the table */
function bmHeat(u,sea,t){ const R=sea.rec[t]; if(!R)return 0; const n=R[0]+R[1], dr=sea.drw&&sea.drw[t]||0, wp=(R[0]+(LEAGUE.draws?dr*0.5:0))/Math.max(1,n+(LEAGUE.draws?dr:0)), short=Math.max(0,(u.program[t]-sea.elo[t])/(LEAGUE.seatSpread||45)), c=u.coach[t];
  return (u.bad[t]||0)*1.0+Math.min(4,short)+Math.max(0,0.5-wp)*(LEAGUE.daily?9:6)-((c.t||0)<1&&(c.since===undefined||c.since>=sea.year)?1.8:(c.t||0)<2?0.7:0)-(c.titles?0.8:0)-(c.q>=30?0.5:0) }
function bmFire(sea,ph,st){ const u=sea._u, B=BM_LG[LEAGUE.id]; if(!B||ph!=="week"||!u||!u.coach||!sea.rec||!sea.elo)return; const W=bmWeeks(), f=(st+1)/W; if(f<0.25||f>0.93||(st+1)%B.ev)return;
  const hum=new Set((sea.humans||[]).concat(sea.userTeam||[])), y=sea.year;
  NAMES.forEach(t=>{ const c=u.coach[t]; if(!c||c.you||c.interim||hum.has(t)||c.sk===y)return; const r=sea.rec[t]; if(!r)return; const top=typeof DIVS!=="undefined"&&DIVS[CONF[t]]&&DIVS[CONF[t]].tier===1, h=bmHeat(u,sea,t)-(top?1.2:2); if(h<=0||r[0]>r[1]*1.05+1)return; const p=B.r*Math.pow(h,1.4)*(f<0.4?0.6:1)*(top?2.2:1); /* the top flight is the least patient of all */ if(hash01("bmf|"+(u.seed||0)+"|"+y+"|"+st+"|"+t)>=p)return;
    const rr=[r[0],r[1],sea.drw&&sea.drw[t]||0], rng=new RNG(strHash("bmn|"+(u.seed||0)+"|"+y+"|"+t)), perm=f<0.8&&hash01("bmp|"+(u.seed||0)+"|"+y+"|"+t)<B.perm, sd=u.dc&&u.dc[t]&&(!u.oc||!u.oc[t]||u.dc[t].q>u.oc[t].q)?"dc":"oc", a=u[sd]&&u[sd][t];
    let z; if(perm||!a){ z=newCoach(rng,u.program[t]); z.hired=false; z.since=y } else z={id:COACH_ID++,n:a.n,q:Math.round(a.q*0.85),t:0,hired:false,since:y,w:0,l:0,titles:0,confs:0,fired:0,stops:[],interim:true,sd:sd};
    z.r0=rr; z.sk=y; z.af=c.n; u.coach[t]=z; if(typeof distinctStaff==="function"&&!z.interim)distinctStaff(u,t); u.bad[t]=0;
    (sea.bm=sea.bm||[]).push({k:"fire",s:st,t:t,y:y,o:c.n,r:rr,n:z.n,i:z.interim?1:0,tm:(c.t||0)+1}) }) }
/* the summer: an interim keeps the job when his games under him were good enough; else it is open. Called by offseasonCoaching; true: open */
function bmSummer(u,rec,t,rng){ const c=u.coach[t]; if(!c||!c.interim)return null; const z=c.r0||[0,0], w=rec[t][0]-z[0], n=w+rec[t][1]-z[1], ok=n>=(LEAGUE.daily?15:3)&&w/n>=(LEAGUE.daily?0.54:0.6); delete c.r0;
  if(ok&&hash01("bmk|"+(u.seed||0)+"|"+u.year+"|"+t)<0.7){ delete c.interim; c.hired=false; const S0=u[c.sd]; if(S0)S0[t]=newCoordinator(rng,u.program[t],c.sd); delete c.sd; return false } return true }

/* ---- fans on the field ---- */
const bmCol=()=>LEAGUE.id==="cfb"||LEAGUE.id==="ncaab";
/* does this win bring them down out of the stands? A home win, over a side they were not supposed to beat: a top ten side for a club outside the top 25, or a top five side for anybody well below it. Not the big clubs, who expect it */
function bmStorm(g,hr,ar,prog){ if(!bmCol()||!g||g.neutral||g.winner!==g.home)return 0; const fb=LEAGUE.id==="cfb"; if(!ar||ar>25)return 0; const h=hr||999; if(ar<=(fb?12:10)&&h>25||ar<=5&&h>ar+8)return prog!=null&&prog>(fb?1850:1950)?0:1; return 0 }
function bmStorms(sea,ph,st){ if(!bmCol()||ph!=="week")return; const W=(sea.weeks||[])[sea.weeks.length-1]; ((W&&W.games)||[]).forEach(g=>{ if(bmStorm(g,g.hrank,g.arank,sea._u&&sea._u.program[g.home]))(sea.bm=sea.bm||[]).push({k:"storm",s:st,home:g.home,away:g.away,rk:g.arank}) }) }
function bmStep(sea,ph,st){ try{ if(bmV())bmFire(sea,ph,st); bmStorms(sea,ph,st); if(typeof asPick==="function")asPick(sea,ph,st) }catch(e){ sea.bmErr=String(e&&e.message||e) } }

/* ---- where you read about it ---- */
const bmBoss=()=>/^(epl|mlb)$/.test(LEAGUE.id)?"manager":"head coach", bmAsst=()=>/^(epl|mlb)$/.test(LEAGUE.id)?"Coach":"Assistant", bmPlace=()=>LEAGUE.id==="cfb"?"field":"court";
const bmRec=(t,r)=>{ if(LEAGUE.draws)return `${r[0]}-${r[2]}-${r[1]}`; return `${r[0]}-${r[1]}${r[2]?"-"+r[2]:""}` }, bmPick=(k,L)=>L[(strHash(k)>>>0)%L.length];
/* was he one of your rivals? */
function bmRiv(x){ try{ const M=typeof rivRead==="function"&&rivRead(); return M?M.men.find(r=>r.n===x.o&&(r.on||Math.abs(r.run)>1))||null:null }catch(e){ return null } }
function bmFireWords(x){ const k=x.t+x.y, B=bmBoss(), R=bmRiv(x), N=["","first","second","third","fourth","fifth","sixth","seventh","eighth","ninth","tenth"];
  return {h:bmPick(k,[`${x.t} fire ${B} ${x.o}`,`${x.t} part with ${B} ${x.o}`,`${x.o} is out as ${B} at ${x.t}`]),
    b:`They were ${bmRec(x.t,x.r)} in his ${N[x.tm]||x.tm+"th"} season. `+(x.i?`${bmAsst()} ${x.n} is in charge for now.`:`${x.n} takes over.`)+(R&&R.on?" He was one of your rivals.":"")} }
function bmStormWords(x){ const k=x.home+x.away+x.s; return {h:bmPick(k,[`Fans storm the ${bmPlace()} at ${x.home}`,`${x.home} fans pour onto the ${bmPlace()}`,`The ${bmPlace()} disappears at ${x.home}`]), b:bmPick(k+"b",[`${x.home} beat No. ${x.rk} ${x.away}, and nobody stayed in a seat.`,`No. ${x.rk} ${x.away} went down and the stands emptied onto the ${bmPlace()}.`,`They had just beaten No. ${x.rk} ${x.away}.`])} }
/* the latest few, the ones nearest to you first */
function bmRecent(n,back){ if(!SEA||!SEA.bm)return []; const my=S.myTeam, lo=SEA.step-(back||(LEAGUE.daily?5:1)), C=CONF[my]; let nx=null; try{ const g=cardGame(my)||SEA.nextGame(my); nx=g&&(g.home===my?g.away:g.home) }catch(e){}
  const w=x=>(x.k==="fire"?3:x.rk<=5?2.5:1.5)+((x.t||x.home)===nx?4:0)+(x.k==="fire"&&bmRiv(x)?5:0)+(CONF[x.t||x.home]===C?2:0)+(x.home===my?-9:0)+((U.program[x.t||x.home]||0)/4000); const L=SEA.bm.filter(x=>x.s>=lo&&(x.home!==my)).sort((a,b)=>w(b)-w(a)||b.s-a.s); return L.slice(0,n) }
function bmNews(){ try{ if(!SEA||SEA.phase!=="week")return ""; const as=typeof asCard==="function"?asCard():"", L=bmRecent(3); if(!L.length)return as; return as+`<div class="grouphead">Around the ${LEAGUE.id==="cfb"||LEAGUE.id==="ncaab"?"country":"league"}</div><div class="card bmnews" style="padding:6px 12px">`+L.map(x=>{ const q=x.k==="fire"?bmFireWords(x):bmStormWords(x), t=x.t||x.home; return `<div style="margin:6px 0;border-left:3px solid ${teamInk(t)};padding-left:9px"><b>${esc(q.h)}</b><br><span style="color:var(--muted)">${esc(q.b)}</span></div>` }).join("")+`</div>` }catch(e){ return "" } }
/* on the next opponent's card: a man holding the job for now */
function bmOpp(t){ try{ const c=U.coach[t], x=SEA.bm&&SEA.bm.filter(z=>z.k==="fire"&&z.t===t).pop(); if(!c||!x||c.n!==x.n)return ""; const r=SEA.rec[t], n=r[0]+r[1]+(SEA.drw&&SEA.drw[t]||0)-x.r[0]-x.r[1]-x.r[2], g=LEAGUE.draws?"match":"game"; return `<div class="nrec bmopp">${esc(x.i?`Interim ${bmBoss()} ${x.n}`:`New ${bmBoss()} ${x.n}`)}: ${n<1?`this is the first ${g} since ${esc(x.o)} was fired`:`${n} ${n>1?g+(g==="match"?"es":"s"):g} since ${esc(x.o)} was fired`}</div>` }catch(e){ return "" } }
/* the coaches page: everybody who has gone this season */
function bmGone(){ const L=(SEA&&SEA.bm||[]).filter(x=>x.k==="fire"); if(!L.length)return ""; return `<div class="grouphead">Fired this season</div>`+L.slice().reverse().slice(0,20).map(x=>`<div class="frow cpick" data-coach="${esc(x.t)}"><span class="dot" style="background:${teamColor(x.t)}"></span><div class="fmain"><div class="fname">${esc(x.o)}</div><div class="fnote">${esc(x.t)} &middot; ${esc((LEAGUE.dates||[])[x.s]||"")} &middot; ${x.i?"interim":"now"}: ${esc(x.n)}</div></div><div class="tstat"><span class="trec">${bmRec(x.t,x.r)}</span></div></div>`).join("") }
const bmInt=c=>c&&c.interim?" (interim)":"";
/* for the week's headlines */
function bmHeads(items){ try{ bmRecent(2,1).forEach((x,i)=>{ const q=x.k==="fire"?bmFireWords(x):bmStormWords(x); items.push({p:x.k==="fire"?64-i:62-i,k:"bm"+i,tone:x.k==="fire"?"muted":"gold",h:q.h,b:q.b}) }) }catch(e){} }
/* this game's fans came on: for its line in a list of scores, and its page */
function bmChip(g){ return bmCol()&&SEA&&SEA.bm&&!g.neutral&&SEA.bm.some(x=>x.k==="storm"&&x.home===g.home&&x.away===g.away)&&g.winner===g.home&&bmStorm(g,g.hrank,g.arank,U.program[g.home])?`<span class="chip up">Fans on the ${bmPlace()}</span>`:"" }
