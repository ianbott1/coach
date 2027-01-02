/* ---- the game preview: a fixture's own page before it is played (Ian: "In schedule if I click on a matchup date I'd like
   to go to a game preview that shows teams head-vs-head team and player stats, chances of winning, match preview") ----
   Opened from the date in any club's schedule and from an unplayed card in Scores (data-preview). It uses the game page's
   own selection (gameSel, with pre:true), so everything that already gives way to a game page or returns to one does the
   same here, and a fixture that has been played since opens its result. It only reads: no dice, nothing written to the
   season or the save. The chance is the card's (planFree with winProb, or the league's win-draw-loss), never a second
   formula. The other season preview is 97_preview.js; every name here starts gpv. */

/* ---- which fixture ---- */
function gpvPlayed(g,w){ const W=SEA.weeks&&SEA.weeks[w]; return !!(W&&W.games&&W.games.some(x=>gpSame(x,{home:g.home,away:g.away,cup:g.cup}))) }
function gpvPost(){ return !!SEA&&SEA.phase!=="week"&&SEA.phase!=="done"&&typeof SEA.postMatchup==="function" }
function gpvFind(sel){ if(!sel||!sel.pre||!SEA)return null;
  if(sel.post){ if(!gpvPost()||sel.w!==SEA.step)return null; const m=SEA.postMatchup(sel.home); return m&&m.home===sel.home&&m.away===sel.away?{g:m,w:SEA.step,post:true}:null }
  const g=(SEA.sched||[]).find(x=>x.week===sel.w&&x.home===sel.home&&x.away===sel.away&&!!x.cup===!!sel.cup);
  return g&&!gpvPlayed(g,sel.w)?{g:g,w:sel.w}:null }
function gpvKey(g,w,post){ return `${w}|${esc(g.home)}|${esc(g.away)}|${g.cup?1:0}${post?"|post":""}` }
function gpvOpen(key){ const [w,h,a,c,p]=String(key).split("|");
  gameSel={pre:true,y0:pageY(),w:+w,home:h,away:a,cup:c==="1",series:null,no:null,y:null,post:p==="post"};
  try{ window.scrollTo({top:0}) }catch(e){} render() }
/* Back from a game page or a preview: to the preview it was opened from, else to the screen under it */
function gpvBack(){ const y=gameSel&&gameSel.y0; gameSel=gameSel&&gameSel.from||null; render(); backTo(y) }
/* the date in a schedule row, as a button */
function gpvDate(g,w,text,post){ return `<button class="gpvdate gplink" data-preview="${gpvKey(g,w,post)}" title="Game preview" aria-label="Game preview, ${esc(g.away)} and ${esc(g.home)}, ${esc(text)}"><span class="sall">${esc(text)}</span></button>` }
/* the playoff game a club has next, as the last row of its schedule */
function gpvPostRow(team){ if(!gpvPost())return ""; const m=SEA.postMatchup(team); if(!m||!m.home||!m.away)return "";
  return `<div class="srow up post"><span class="spos">&ndash;</span><span class="steam">${haWord(m,team)} ${TL(m.home===team?m.away:m.home)} <em class="rivmark sod">${esc(m.label||"Playoffs")}</em></span>${gpvDate(m,SEA.step,"Preview",true)}</div>` }

/* ---- the season so far, every club: scores from teamScoring's own games (league games, no cups), the rest from the players'
   game logs, each line put to the club he played it for by its day, opponent and ground. Worked out once a step. ---- */
let GPV_C=null;
function gpvSeason(){ const k=[SEA.year,SEA.step,SEA.half||0,SEA.phase,SEA.weeks.length].join("|");
  if(GPV_C&&GPV_C.sea===SEA&&GPV_C.k===k)return GPV_C;
  const T={}, at=t=>T[t]=T[t]||{g:0,pf:0,pa:0,cs:0,f:{},a:{},sp:{er:0,ip:0}}, M=new Map();
  SEA.weeks.forEach((W,w)=>(W.games||[]).forEach(x=>{ if(x.cup||x.hp===undefined)return; const H=at(x.home), A=at(x.away);
    H.g++; A.g++; H.pf+=x.hp; H.pa+=x.ap; A.pf+=x.ap; A.pa+=x.hp; if(!x.ap)H.cs++; if(!x.hp)A.cs++;
    M.set(w+"|"+x.away+"|1",x.home); M.set(w+"|"+x.home+"|0",x.away) }));
  const n=glStride();
  NAMES.forEach(t=>((SEA.roster&&SEA.roster[t])||[]).forEach(p=>{ const L=p&&p.gl; if(!L)return;
    for(let j=0;j+n<=L.length;j+=n){ if(L[j+2]&2)continue; const op=NAMES[L[j+1]], me=M.get(L[j]+"|"+op+"|"+(L[j+2]&1)); if(!me)continue;
      const P=POS[L[j+5]], K=P&&STAT_KEYS[P.p]; if(!K)continue; const F=at(me).f, A=at(op).a; let gs=0, er=0, ip=0;
      K.forEach((q,i)=>{ const v=L[j+6+i]||0; F[q]=(F[q]||0)+v; A[q]=(A[q]||0)+v; if(q==="gs")gs=v; else if(q==="er")er=v; else if(q==="ip")ip=v });
      if(gs){ at(me).sp.er+=er; at(me).sp.ip+=ip } } }));
  return GPV_C={sea:SEA,k:k,T:T,U:{}} }

/* ---- the team table: label, value, how it is written, and whether less is better ---- */
const gpvPer=k=>T=>T.g&&T.f[k]!==undefined?T.f[k]/T.g:null, gpvAgn=k=>T=>T.g&&T.a[k]!==undefined?T.a[k]/T.g:null;
const gpvRate=(s,a,b)=>T=>T[s][b]?(T[s][a]||0)/T[s][b]:null;
const gpv1=v=>v.toFixed(1), gpvPct=v=>(v*100).toFixed(1)+"%", gpv3=v=>v.toFixed(3).replace(/^0/,"");
const gpvFor=T=>T.g?T.pf/T.g:null, gpvOpp=T=>T.g?T.pa/T.g:null;
const GPV_ROWS={
  football:[["Points per game",gpvFor,gpv1,0,"scoring"],["Points allowed per game",gpvOpp,gpv1,1,"points allowed"],["Passing yards per game",gpvPer("pyd"),gpv1,0,"passing yards"],["Rushing yards per game",gpvPer("ryd"),gpv1,0,"rushing yards"],
    ["Passing yards allowed",gpvAgn("pyd"),gpv1,1,"passing yards allowed"],["Rushing yards allowed",gpvAgn("ryd"),gpv1,1,"rushing yards allowed"],["Sacks per game",gpvPer("sck"),gpv1,0,"sacks"],["Interceptions thrown per game",gpvPer("int"),gpv1,1]],
  basketball:[["Points per game",gpvFor,gpv1,0,"scoring"],["Points allowed per game",gpvOpp,gpv1,1,"points allowed"],["Field goal %",gpvRate("f","fgm","fga"),gpvPct,0,"field goal shooting"],["Three-point %",gpvRate("f","tpm","tpa"),gpvPct,0,"three-point shooting"],
    ["Opponents' field goal %",gpvRate("a","fgm","fga"),gpvPct,1,"opponents' shooting"],["Rebounds per game",gpvPer("reb"),gpv1,0,"rebounding"],["Assists per game",gpvPer("ast"),gpv1,0],["Steals per game",gpvPer("stl"),gpv1,0],["Blocks per game",gpvPer("blk"),gpv1,0],["Turnovers per game",gpvPer("to"),gpv1,1]],
  hockey:[["Goals per game",gpvFor,v=>v.toFixed(2),0,"scoring"],["Goals against per game",gpvOpp,v=>v.toFixed(2),1,"goals against"],["Shots per game",gpvPer("sog"),gpv1,0,"shots"],["Shots against per game",gpvAgn("sog"),gpv1,1,"shots allowed"],
    ["Save %",T=>T.f.sv+T.f.ga?T.f.sv/(T.f.sv+T.f.ga):null,gpv3,0,"save percentage"],["Shutouts",T=>T.g?T.f.so||0:null,v=>String(Math.round(v)),0]],
  soccer:[["Goals per game",gpvFor,v=>v.toFixed(2),0,"scoring"],["Conceded per game",gpvOpp,v=>v.toFixed(2),1,"goals conceded"],["Goal difference",T=>T.g?T.pf-T.pa:null,v=>(v>0?"+":v<0?"&minus;":"")+Math.abs(v),0],["Shots per game",gpvPer("shots"),gpv1,0,"shots"],
    ["Shots faced per game",gpvAgn("shots"),gpv1,1,"shots faced"],["Clean sheets",T=>T.g?T.cs:null,String,0,"clean sheets"]],
  baseball:[["Runs per game",gpvFor,v=>v.toFixed(2),0,"scoring"],["Runs allowed per game",gpvOpp,v=>v.toFixed(2),1,"runs allowed"],["Batting average",gpvRate("f","h","ab"),gpv3,0,"batting average"],["Home runs",T=>T.g?T.f.hr:null,v=>String(Math.round(v)),0,"home runs"],["Stolen bases",T=>T.g?T.f.sb:null,v=>String(Math.round(v)),0],
    ["Opponents' average",gpvRate("a","h","ab"),gpv3,1,"batting average allowed"],["Home runs allowed",T=>T.g?T.a.hr:null,v=>String(Math.round(v)),1,"home runs allowed"],["Starters' ERA",T=>T.sp.ip?T.sp.er*27/T.sp.ip:null,v=>v.toFixed(2),1,"starters' ERA"]]
};
/* the clubs a club is ranked among: soccer's own division, else the whole league */
function gpvPool(t){ return SPORT.id==="soccer"?NAMES.filter(x=>CONF[x]===CONF[t]):NAMES }
function gpvIn(t){ return typeof CONF!=="undefined"&&CONF[t]!==undefined&&!!(SEA.rec&&SEA.rec[t]) }
function gpvStats(h,a){ const T=gpvSeason().T, val=(r,t)=>{ const v=T[t]?r[1](T[t]):null; return v===null||v===undefined||!isFinite(v)?null:v };
  const rank=(r,t)=>{ const v=val(r,t), s=r[2](v); return 1+gpvPool(t).filter(x=>{ const y=val(r,x); return y!==null&&r[2](y)!==s&&(r[3]?y<v:y>v) }).length };
  return (GPV_ROWS[SPORT.id]||[]).map(r=>{ const x=val(r,h), y=val(r,a); if(x===null||y===null)return null; const sx=r[2](x), sy=r[2](y);
    return {l:r[0],h:sx,a:sy,rh:rank(r,h),ra:rank(r,a),b:sx===sy?"":(r[3]?x<y:x>y)?"h":"a",w:r[4]} }).filter(Boolean) }

/* ---- the units, from the ratings of the men who would start today, said in words. Each is measured against the same
   unit across the league, since a league's quarterbacks and its safeties are not rated alike. ---- */
const GPV_UNITS={
  football:[["passing game",["QB","WR","WR2","TE"],"pass defense",["CB","S"]],["running game",["RB","OT","OG","C"],"run defense",["DT","LB"]],["pass protection",["OT","OG","C"],"pass rush",["EDGE","DT"]]],
  basketball:[["guards",["PG","SG"]],["frontcourt",["SF","PF","C"]],["bench",null]],
  hockey:[["forwards",["C","LW","RW"],"defense and goalie",["D","D2","G"]]],
  soccer:[["attack",["W","ST"],"defence",["GK","CB","FB"]],["midfield",["CM"]]],
  baseball:[["lineup",["C","1B","2B","3B","SS","LF","CF","RF","DH"],"starting pitching",["SP","SP2","SP3"]]]
};
function gpvOut(t){ try{ return (SEA.talent.active(t)||[]).slice() }catch(e){ return [] } }
function gpvUnit(t,ps,out){ const R=SEA.roster&&SEA.roster[t]; if(!R)return null; let s=0, w=0;
  POS.forEach((P,i)=>{ if(ps&&ps.indexOf(P.p)<0)return; const k=ps?(out&&out[i]&&R[BK(i)]?BK(i):i):BK(i), p=R[k]; if(p){ s+=p.r*P.w; w+=P.w } });
  return w?s/w:null }
function gpvEdge(h,a,ph,pa){ const C=gpvSeason(), norm=(t,ps)=>{ const pool=gpvPool(t), k=(ps||["bench"]).join()+(SPORT.id==="soccer"?CONF[t]:"");
    const m=C.U[k]||(C.U[k]=(()=>{ const v=pool.map(x=>gpvUnit(x,ps)).filter(x=>x!==null), u=v.reduce((p,q)=>p+q,0)/Math.max(1,v.length); return {u:u,s:Math.sqrt(v.reduce((p,q)=>p+(q-u)*(q-u),0)/Math.max(1,v.length))||1} })());
    const o={}; gpvOut(t).forEach(e=>{ o[e.idx]=1 }); const x=gpvUnit(t,ps,o); return x===null?null:[x,m] };
  const x=norm(h,ph), y=norm(a,pa); if(!x||!y)return null;
  /* two divisions apart, the same unit is read on the ratings themselves */
  const z=SPORT.id==="soccer"&&CONF[h]!==CONF[a]?(x[0]-y[0])/((x[1].s+y[1].s)/2):(x[0]-x[1].u)/x[1].s-(y[0]-y[1].u)/y[1].s;
  return z }
function gpvUnits(h,a){ const out=[]; if(!gpvIn(h)||!gpvIn(a))return out;
  const add=(t1,n1,p1,t2,n2,p2)=>{ const z=gpvEdge(t1,t2,p1,p2); if(z!==null)out.push({t1,n1,t2,n2,z}) };
  (GPV_UNITS[SPORT.id]||[]).forEach(u=>{ if(u[2]){ add(a,u[0],u[1],h,u[2],u[3]); add(h,u[0],u[1],a,u[2],u[3]) } else add(a,u[0],u[1],h,u[0],u[1]) });
  return out }
function gpvUnitWord(e){ const z=Math.abs(e.z), t=e.z>0?e.t1:e.t2; return z<0.45?"Even":`${z<1.3?"Edge":"Clear edge"} to ${tNm(t)}` }

/* ---- the key men ---- */
const GPV_MEN={
  football:[["Quarterback",["QB"]],["Running back",["RB"]],["Receiver",["WR","WR2","TE"]],["Pass rusher",["EDGE","DT"]],["Linebacker",["LB"]],["Defensive back",["CB","S"]]],
  basketball:[["Guard",["PG","SG"]],["Forward",["SF","PF"]],["Center",["C"]]],
  hockey:[["Center",["C"]],["Wing",["LW","RW"]],["Defenseman",["D","D2"]],["Goalie",["G"]]],
  soccer:[["Goalkeeper",["GK"]],["Defender",["CB","FB"]],["Midfielder",["CM"]],["Winger",["W"]],["Striker",["ST"]]],
  baseball:[["Infield",["C","1B","2B","3B","SS"]],["Outfield",["LF","CF","RF","DH"]],["Starting pitcher",["SP","SP2","SP3"]],["Closer",["CL"]]]
};
function gpvLine(pos,s){ let x=""; try{ x=s&&s.g?statLine(pos,s)||"":"" }catch(e){} return /undefined|NaN/.test(x)?"":x }
function gpvBest(t,ps){ const R=(SEA.roster&&SEA.roster[t])||[], T=gpvSeason().T[t], need=Math.max(1,(T?T.g:0)/3), out={}; gpvOut(t).forEach(e=>{ if(e.who)out[e.who]=1; else out["#"+e.idx]=1 });
  const L=R.map((p,i)=>p&&{p:p,i:i,pos:POS[i%POS.length].p}).filter(x=>x&&ps.indexOf(x.pos)>=0&&!out[x.p.n]&&!out["#"+x.i]);
  L.forEach(x=>{ x.on=x.p.st2&&x.p.st2.g>=need?1:0; x.v=x.on?statProd(x.pos,x.p.st2)||0:0 });   /* a man who has played before one who has not */
  return L.sort((x,y)=>y.on-x.on||y.v-x.v||x.i-y.i||y.p.r-x.p.r)[0]||null }
function gpvMan(t,m){ if(!m)return `<div class="gpvman"><span class="gpvsub">Nobody fit</span></div>`; const p=m.p;
  let line=gpvLine(m.pos,p.st2), last=""; if(!line&&typeof pvStat==="function")last=pvStat(p,SEA.year-1);
  return `<div class="gpvman">${typeof faceSVG==="function"?faceSVG(p.n,teamColor(t),40,p.age):""}<div><div class="gpvnm">${plSafe(t,p.n)}</div>
    <div class="gpvsub">${esc(m.pos.replace(/([A-Z])\d$/,"$1"))}, rated ${p.r}</div><div class="gpvsub">${line?esc(line):last&&!/undefined|NaN/.test(last)?"Last season: "+esc(last):"No games yet this season"}</div></div></div>` }

/* ---- words ---- */
/* a soccer club, and a club that shares its city and goes by its nickname (NY Jets, LA Rams, Chicago Cubs), is "they" */
function gpvMany(t){ return SPORT.id==="soccer"||/^(NY|LA|New York|Los Angeles|Chicago) .+(s|Sox)$/.test(t) }
function gpvPoss(t){ return `<b>${esc(t)}</b>${/s$/.test(t)?"'":"'s"}` }
function gpvForm(t,n){ const L=[]; SEA.weeks.forEach((W,w)=>(W.games||[]).forEach(g=>{ if((g.home===t||g.away===t)&&g.hp!==undefined)L.push({g:g,w:w}) }));
  postGames().forEach(g=>{ if(g.home===t||g.away===t)L.push({g:g,w:SEA.weeks.length,po:1}) }); return n?L.slice(-n):L }
/* settled after full time, as the schedule writes it */
function gpvTail(g){ return g.pens?" p":g.ot?(g.so?" SO":" OT"):"" }
function gpvRes(g,t){ return g.draw?"D":g.winner===t?"W":!g.winner&&g.hp===g.ap?"D":"L" }
function gpvRun(t){ const L=gpvForm(t).map(x=>gpvRes(x.g,t)); let n=0; while(n<L.length&&L[L.length-1-n]===L[L.length-1])n++; return {n:n,r:L[L.length-1]} }
function gpvChance(P){ const g=P.g, my=S.myTeam, mine=g.home===my||g.away===my, me=mine?my:g.home, opp=me===g.home?g.away:g.home, neu=!!g.neutral;
  /* yours is worked out from your side, as the card before the game does it, so the two never differ by a rounding */
  const run=fn=>planFree(fn), atH=me===g.home, R=x=>Math.max(x>0?1:0,Math.min(99,Math.round(x*100)));
  if(LEAGUE.wdl){ const [w,,l]=run(()=>LEAGUE.wdl(me,opp,atH,neu)), W=R(w), L=R(l), D=Math.max(0,100-W-L); return atH?{h:W,d:D,a:L}:{h:L,d:D,a:W} }
  const p=pctShown(run(()=>winProb(me,opp,atH,neu))); return atH?{h:p,a:100-p}:{h:100-p,a:p} }
function gpvWords(P,C,stats,units){ const g=P.g, h=g.home, a=g.away, sc=SPORT.id==="soccer", b=t=>`<b>${esc(t)}</b>`, has=t=>gpvMany(t)?"have":"has", is=t=>gpvMany(t)?"are":"is", out=[];
  const hi=C.h>=C.a?h:a, gap=Math.abs(C.h-C.a);
  out.push(g.neutral?`${b(a)} and ${b(h)} meet at a neutral site.`:`${b(a)} ${gpvMany(a)?"travel":"travels"} to ${b(h)}.`);
  const lk=gpvMany(hi)?["slightly the more likely winners","the likelier winners",sc?"strong favourites":"strong favorites",sc?"heavy favourites":"heavy favorites"]:["slightly the more likely winner","the likelier winner","a strong favorite","a heavy favorite"];
  out[0]+=gap<7?" There is almost nothing between them.":` ${b(hi)} ${is(hi)} ${lk[gap<20?0:gap<45?1:gap<70?2:3]}${g.neutral?"":hi===h?" at home":", even away from home"}.`;
  const rv=LEAGUE.rivals.name(h,a); if(rv)out.push(`It is a rivalry game: ${esc(rv)}.`);
  const runs=[h,a].map(t=>({t:t,x:gpvRun(t)})).filter(o=>o.x.n>=3&&o.x.r!=="D");
  runs.forEach(o=>out.push(`${b(o.t)} ${has(o.t)} ${o.x.r==="W"?"won":"lost"} ${o.x.n} in a row.`));
  if(stats.length){ const best=stats.filter(r=>r.w).map(r=>({r:r,d:Math.abs(r.rh-r.ra),t:r.rh<r.ra?h:a})).sort((x,y)=>y.d-x.d)[0];
    if(best&&best.d>=Math.max(4,gpvPool(h).length*0.25)){ const r=best.r, H=best.t===h, o=H?a:h; out.push(`The widest gap is in ${esc(r.w)}: ${b(best.t)} ${gpvMany(best.t)?"rank":"ranks"} ${ordinal(H?r.rh:r.ra)}, ${b(o)} ${ordinal(H?r.ra:r.rh)}.`) } }
  const u=units.slice().sort((x,y)=>Math.abs(y.z)-Math.abs(x.z))[0];
  if(u&&Math.abs(u.z)>=0.8){ const w=u.z>0; out.push(u.n1===u.n2?`On the ratings, the biggest mismatch is the ${u.n1}, where ${b(w?u.t1:u.t2)} ${has(w?u.t1:u.t2)} the edge.`:`On the ratings, the biggest mismatch is ${gpvPoss(w?u.t1:u.t2)} ${w?u.n1:u.n2} against ${gpvPoss(w?u.t2:u.t1)} ${w?u.n2:u.n1}.`) }
  [h,a].forEach(t=>{ const e=gpvOut(t).filter(x=>x.who).map(x=>({n:x.who,r:x.rating||((findPl(t,x.who)||{p:{}}).p.r)||0,s:x.susp,o:x.par,i:x.idx})).filter(x=>x.i==null||x.i<POS.length).sort((x,y)=>y.r-x.r)[0];
    if(e)out.push(`${b(t)} ${is(t)} without ${plSafe(t,e.n)} as things stand${e.o?`, who is on loan from them`.replace("them",esc(e.o)):e.s?", suspended":""}.`) });
  return `<div class="gstory">${out.join(" ")}</div>` }

/* ---- the page ---- */
function gpvHead(P){ const g=P.g, w=P.w, F=LEAGUE.homeFirst?[g.home,g.away]:[g.away,g.home], rk=SEA.poll.rankMap(), C=LEAGUE.conf&&LEAGUE.conf.names;
  const side=t=>`<div class="gpvteam" style="--tc:${teamInk(t)};--bg:${teamColor(t)}"><span class="gpvbar"></span><div class="gpvclub">${gpvIn(t)?rkTag(rk[t]):""}${TL(t)}</div><div class="gpvrec">${oppLine(t)}</div><div class="gpvrec">${g.neutral?"Neutral site":t===g.home?"Home":"Away"}</div></div>`;
  const when=g.cup&&LEAGUE.cup?LEAGUE.cup.date(w):(LEAGUE.dates&&LEAGUE.dates[w])||"";
  const comp=P.post?g.label:g.title?g.title:gpvIn(g.home)&&gpvIn(g.away)&&CONF[g.home]===CONF[g.away]&&C&&C[CONF[g.home]]&&CONF[g.home]!=="IND"?C[CONF[g.home]]+(SPORT.id==="soccer"?"":" game"):"";
  let wx=""; try{ if(typeof wxFor==="function"&&!P.post){ const x=wxFor(g.neutral&&g.site?g.site:g.home,g.away,SEA.year,w); wx=x?wxWords(x):"" } }catch(e){}
  return `<div class="gpvhead">${side(F[0])}<div class="gpvmid"><b>${g.neutral||LEAGUE.homeFirst?"v":"at"}</b></div>${side(F[1])}</div>
    <div class="gpvmeta">${[when,comp,g.site,wx].filter(Boolean).map(esc).join(" &middot; ")}</div>` }
function gpvOdds(P,C){ const g=P.g, HF=LEAGUE.homeFirst, L=HF?[g.home,C.h]:[g.away,C.a], R=HF?[g.away,C.a]:[g.home,C.h];
  const pc=(t,v,r)=>`<div class="gpvpc${r?" r":""}" style="--tc:${teamInk(t)}"><b>${v}%</b><span>${esc(t)}</span></div>`;
  return `<div class="grouphead">Chance of winning</div><div class="gpvodds"><div class="gpvpcs">${pc(L[0],L[1])}${C.d!==undefined?`<div class="gpvpc m"><b>${C.d}%</b><span>Draw</span></div>`:""}${pc(R[0],R[1],1)}</div>
    <div class="gpvline" aria-hidden="true"><i style="width:${L[1]}%;background:${teamInk(L[0])}"></i>${C.d!==undefined?`<i class="d" style="width:${C.d}%"></i>`:""}<i style="width:${R[1]}%;background:${teamInk(R[0])}"></i></div>
    <div class="gpvsub">${P.post||P.w===SEA.step?"Before the game, with the players fit today.":"If it were played today, with the players fit today."}</div></div>` }
function gpvTwo(F,fn){ return `<div class="gpvtwo">${F.map(t=>`<div><div class="gpvth" style="--tc:${teamInk(t)}">${esc(t)}</div>${fn(t)}</div>`).join("")}</div>` }
function gpvFormHTML(F){ const any=F.some(t=>gpvForm(t,1).length); if(!any)return "";
  return `<div class="grouphead">Last five</div>`+gpvTwo(F,t=>{ const L=gpvForm(t,5).reverse(); return L.length?L.map(x=>{ const g=x.g, r=gpvRes(g,t), H=g.home===t, o=H?g.away:g.home;
    return `<div class="gpvrow"><span class="spos ${r==="W"?"wl-w":r==="D"?"wl-o":"wl-l"}">${r}</span><span class="gpvopp">${haWord(g,t)} ${esc(tAb(o))}</span><button class="gplink gpvsc" data-gamepage="${gpKey(g,x.w)}" title="Box score">${H?g.hp:g.ap}-${H?g.ap:g.hp}${gpvTail(g)}</button></div>` }).join(""):`<div class="gpvsub">${gpvIn(t)?"No games yet":"No results kept for this club"}</div>` }) }
function gpvMeet(g){ const h=g.home, a=g.away, my=S.myTeam, mine=h===my||a===my, opp=h===my?a:h; let x="";
  const row=(lab,m,w,y)=>`<div class="gpvrow"><span class="gpvopp"><span class="gpvsub">${esc(lab)}</span> ${esc(tAb(m.away))} ${m.ap}, ${esc(tAb(m.home))} ${m.hp}${gpvTail(m)}</span><button class="gplink gpvsc" data-gamepage="${y==null?gpKey(m,w):gpKeyFor(m,w,s=>{ const r=archGame(Object.assign(s,{y:y})); return r&&r.g },S.arch[y].games)}"${y==null?"":` data-gpyear="${y}"`}>Game page</button></div>`;
  const now=gpvForm(h).filter(m=>m.g.home===a||m.g.away===a).reverse();
  x+=now.map(m=>row(!m.po?(m.g.cup&&LEAGUE.cup?LEAGUE.cup.date(m.w):LEAGUE.dates[m.w])||"This season":"Playoffs",m.g,m.w)).join("");
  if(!now.length)x+=`<div class="gpvsub">They have not met this season.</div>`;
  if(mine){ const H=h2hWith(opp); if(H)x+=`<div class="gpvnote">Your record against ${esc(opp)}: <b>${H.w}-${LEAGUE.draws?H.d+"-":""}${H.l}${!LEAGUE.draws&&H.d?"-"+H.d:""}</b>${LEAGUE.draws?" (won, drawn, lost)":""}.</div>`;
    const old=[]; Object.keys(S.arch||{}).map(Number).filter(y=>y!==SEA.year&&S.arch[y]&&S.arch[y].games).sort((p,q)=>q-p).forEach(y=>S.arch[y].games.slice().sort((p,q)=>(q._w==null?1e9:q._w)-(p._w==null?1e9:p._w)).forEach(m=>{ if((m.home===h&&m.away===a)||(m.home===a&&m.away===h))old.push([y,m]) }));
    x+=old.slice(0,4).map(o=>row(String(o[0]),o[1],o[1]._w,o[0])).join("") }
  let s=null; try{ s=LEAGUE.rivals.series(U,h,a) }catch(e){}
  if(s&&s.w+s.l+(s.d||0)){ x+=`<div class="gpvnote">${s.name?esc(s.name)+": ":"The series: "}${s.w===s.l?`level at ${s.w} wins each`:`${esc(s.w>s.l?h:a)} ${gpvMany(s.w>s.l?h:a)?"lead":"leads"} ${Math.max(s.w,s.l)} to ${Math.min(s.w,s.l)}`}${s.d?`, ${s.d} drawn`:""}${s.streak&&s.streak.n>1?`; ${esc(s.streak.team)} won the last ${s.streak.n}`:""}.</div>` }
  return `<div class="grouphead">Earlier meetings</div><div class="gpvblock">${x}</div>` }
function gpvHurt(F){ return `<div class="grouphead">Out injured or suspended</div>`+gpvTwo(F,t=>{ const L=gpvOut(t); return L.length?L.map(e=>{ const u=outUnit(e.w,t);
    return `<div class="gpvrow top"><div><div class="gpvnm">${plSafe(t,e.who||e.k)}</div><div class="gpvsub">${esc(String(e.k||"").replace(/([A-Z])\d$/,"$1"))}${e.rating?", rated "+e.rating:""}</div><div class="gpvsub">${e.par?`On loan from ${esc(e.par)}: he can't play against them`:e.susp?`Suspended for ${u.n} more ${u.w}${e.yb?`, for ${e.yb} bookings`:""}`:u.season?"Out for the season":`Out ${u.n} more ${u.w}`}</div></div></div>` }).join(""):`<div class="gpvsub">${gpvIn(t)?"Nobody out":"Not known"}</div>` }) }
function gpvExtra(P,F){ const out=[];
  if(typeof spCtx==="function"&&typeof bsSeasonLine==="function"){ const m=F.map(t=>spCtx(t,P.w)); if(m[0]&&m[1])out.push(`<div class="grouphead">Probable starters</div>`+gpvTwo(F,t=>{ const p=m[F.indexOf(t)], f=findPl(t,p.n);
      return `<div class="gpvman">${typeof faceSVG==="function"?faceSVG(p.n,teamColor(t),40,f&&f.p.age):""}<div><div class="gpvnm">${plSafe(t,p.n)}</div><div class="gpvsub">${f?"rated "+f.p.r:""}</div><div class="gpvsub">${esc(bsSeasonLine(t,p.n))}</div></div></div>` })) }
  if(typeof bsParkCard==="function"&&!P.g.neutral)out.push(bsParkCard(P.g.home));
  if(typeof gkCtx==="function"&&!P.post){ const B=F.filter(t=>{ const G=gkCtx(t,P.w); return G&&G.b2b&&G.b }); B.forEach(t=>{ const G=gkCtx(t,P.w); out.push(`<div class="gpvnote">${esc(t)} ${G.rest?`may give ${plSafe(t,G.s.n)} the night off, so`:`played the night before, so`} ${plSafe(t,G.b.n)} may start in goal instead of ${plSafe(t,G.s.n)}.</div>`) }) }
  return out.join("") }
function gpvHTML(P){ const g=P.g, F=LEAGUE.homeFirst?[g.home,g.away]:[g.away,g.home], T=gpvSeason().T, both=gpvIn(g.home)&&gpvIn(g.away), C=gpvChance(P);
  const zero=F.filter(t=>gpvIn(t)&&!(T[t]&&T[t].g)), stats=both&&!zero.length?gpvStats(g.home,g.away):[], units=gpvUnits(g.home,g.away), ex=gpvExtra(P,F);
  const cell=(r,t)=>{ const H=t===g.home, me=H?"h":"a"; return `<td class="${r.b===me?"best":""}" style="--tc:${teamInk(t)}">${r.b===me?`<span class="gpvdot" aria-label="better"></span>`:""}${H?r.h:r.a} <small>${ordinal(H?r.rh:r.ra)}</small></td>` };
  const table=stats.length?`<div class="grouphead">Team stats this season</div><table class="gpvtab"><tr><th></th>${F.map(t=>`<th style="--tc:${teamInk(t)}">${esc(tAb(t))}</th>`).join("")}</tr>${stats.map(r=>`<tr data-gpvrow="${esc(r.l)}"><td>${esc(r.l)}</td>${F.map(t=>cell(r,t)).join("")}</tr>`).join("")}</table>
      <div class="gpvsub">${SPORT.id==="soccer"?"League games only":"Regular season only"}. The small number is the rank ${SPORT.id==="soccer"?"in the club's own division":"in the league"}; the dot marks the better side.</div>`
    :`<div class="gpvnote gpvnone">${both?(zero.length===2?`No stats yet: neither side has played ${SPORT.id==="soccer"?"a league game":"a game"} this season. The match-ups below come from the players' ratings.`:`No team stats to compare yet: ${esc(zero[0]||"")} ${gpvMany(zero[0]||"")?"have":"has"} not played ${SPORT.id==="soccer"?"a league game":"a game"} this season.`):`Team stats are not kept for clubs outside this league.`}</div>`;
  const rows=e=>{ const like=e.n1===e.n2; return `<div class="gpvrow unit"><span>${like?`${e.n1[0].toUpperCase()+e.n1.slice(1)}`:`${esc(e.t1)} ${esc(e.n1)} <span class="gpvv">v</span> ${esc(e.t2)} ${esc(e.n2)}`}</span><b>${gpvUnitWord(e)}</b></div>` };
  const men=both?`<div class="grouphead">Key players</div><div class="gpvth2">${F.map(t=>`<span style="--tc:${teamInk(t)}">${esc(t)}</span>`).join("")}</div>`+(GPV_MEN[SPORT.id]||[]).map(m=>`<div class="gpvpos">${esc(m[0])}</div><div class="gpvtwo men">${F.map(t=>gpvMan(t,gpvBest(t,m[1]))).join("")}</div>`).join(""):"";
  return `<div class="gpage gpv"><button class="skip small" data-gameback>&larr; Back</button>
    <h2 class="gpvtitle">Game preview</h2>${gpvHead(P)}${gpvOdds(P,C)}${gpvWords(P,C,stats,units)}${ex}${table}${units.length?`<div class="grouphead">Where the strengths lie</div><div class="gpvblock">${units.map(rows).join("")}</div>`:""}${men}${gpvFormHTML(F)}${gpvMeet(g)}${gpvHurt(F)}</div>` }
