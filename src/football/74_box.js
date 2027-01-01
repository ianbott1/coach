/* Football's box score (round 73, core 96_moments): the scoring summary, in the drive chart's words, and each side's
   drives by how they ended. Every point is a drive's own. */
function sportBox(g){
  const D=g.drives||[]; let R=[]; try{ R=driveScript(g,D) }catch(e){ R=[] }
  const side=h=>D.filter(d=>d.home===h), cnt=(h,k)=>side(h).filter(d=>k.indexOf(d.kind)>=0).length;
  /* round 154: a safety's two points go to the side WITHOUT the ball (fbOTPlay keeps them on `saf`, not on
     `pts`), so each side's total is its own drives' points plus the safeties its defense scored. */
  const pf=h=>side(h).reduce((t,d)=>t+(d.pts||0),0)+side(!h).reduce((t,d)=>t+(d.saf||0),0);
  const rows=[["Points",pf(false),pf(true)],
    ["Drives",side(false).filter(d=>d.kind!=="ONSIDE").length,side(true).filter(d=>d.kind!=="ONSIDE").length],
    ["Touchdowns",cnt(false,["TD"]),cnt(true,["TD"])],["Field goals",`${cnt(false,["FG"])} of ${cnt(false,["FG","MISS"])}`,`${cnt(true,["FG"])} of ${cnt(true,["FG","MISS"])}`],
    ["Turnovers",cnt(false,["INT","FUM"]),cnt(true,["INT","FUM"])],["Punts",cnt(false,["PUNT"]),cnt(true,["PUNT"])],["Stopped on downs",cnt(false,["DOWNS"]),cnt(true,["DOWNS"])]].concat((T=>T?[["Penalties",T[0].join("&ndash;"),T[1].join("&ndash;")]]:[])(fbpTally(D)));
  /* round 154: the overtime's own scores. A safety is credited to the side that scored it, not the side that was
     tackled; a two-point try alone (college, from the third overtime) says what it was. */
  const word=d=>d.kind==="SAF"?"safety":d.kind==="TWO"?"two-point conversion":d.kind==="FG"?"field goal":"touchdown";
  const list=D.map((d,i)=>[d,i]).filter(([d])=>d.pts>0||d.saf>0).map(([d,i])=>({c:[d.q>=5||d.ot?"OT":"Q"+d.q,
    esc(tAb((d.saf?!d.home:d.home)?g.home:g.away)),
    esc(d.kind==="SAF"||d.kind==="TWO"?word(d):(R[i]&&R[i].text||word(d)))+(d.kind==="TD"&&d.pts!==7?` <span style="color:var(--muted)">(${d.pts===8?"two-point try good":d.pts===6?(d.two===false||/two-point|went for two/.test(d.note||"")?"two-point try failed":/extra point/.test(d.note||"")?"extra point missed":"no extra point"):d.pts+" pts"})</span>`:""),`${d.a}&ndash;${d.h}`]}));
  return boxTeams(g,rows,false)+(list.length?`<div class="boxhead">Scoring</div>`+statTable(["","","",""],list,3):"")+boxFlags(g);
}
/* whose the penalties were and what for, each club's together, the most yards first */
function boxFlags(g){ let F=[]; try{ if((g.drives||[]).some(d=>d&&d.pf!==undefined))F=HL_SPORT.flagMen(g) }catch(e){ F=[] } if(!F.length)return ""; const rows=[];
  [false,true].forEach(h=>{ const M=new Map(); F.filter(f=>f[0]===h).forEach(f=>{ const k=f[1]||"", o=M.get(k)||{n:f[1],no:f[2],k:new Map(),y:0}; o.k.set(f[3],(o.k.get(f[3])||0)+1); o.y+=f[4]; M.set(k,o) });
    [...M.values()].sort((a,b)=>b.y-a.y).forEach(o=>rows.push({c:[esc(tAb(h?g.home:g.away)),o.n?boxNm(h?g.home:g.away,o.n)+(o.no!=null?` <span style="color:var(--muted)">${o.no}</span>`:""):'<span style="color:var(--muted)">Team</span>',`<span style="white-space:normal">${[...o.k].map(([f,n],i)=>esc(i?f.charAt(0).toLowerCase()+f.slice(1):f)+(n>1?` (${n})`:"")).join(", ")}</span>`,String(o.y)]})) });
  return `<div class="boxhead">Penalties</div>`+statTable(["","","","Yds"],rows,3) }

/* round 74: each side's passer, runner, receivers (and the receivers the roster doesn't carry, the tight ends and backs:
   the rest of the catches and yards; review round: named for who they are, not a row that reads like a missing man) and the defenders who made a play */
/* ---- ratings out of 10 (23 December 2026, Ian): what his line was worth; rate10 (core 96) sets it against an ordinary game for his place ---- */
function ratingRaw(x){ const s=x.s, p=x.pos, n=v=>v||0; if(p==="QB")return n(s.pyd)*0.04+n(s.ptd)*4-n(s.int)*3.5-(n(s.att)-n(s.cmp))*0.35+n(s.ryd)*0.06+n(s.rtd)*4; if(p==="RB")return n(s.ryd)*0.08-n(s.car)*0.12+n(s.rtd)*4+n(s.cyd)*0.06+n(s.rec)*0.2; if(p==="WR"||p==="WR2"||p==="TE")return n(s.cyd)*0.07+n(s.rec)*0.35+n(s.ctd)*4;
  if(fbLineP(p))return n(s.pan)*0.5-n(s.ska)*1.6; return n(s.tkl)*0.6+n(s.sck)*3+n(s.tfl)*1+n(s.pd)*1.4+n(s.ints)*5-n(s.mt)*0.7 }
function RATE_AV(p){ const C=LEAGUE.id==="cfb"; return {QB:C?[12.5,10]:[10.4,8.1],RB:C?[4.6,6.2]:[4.25,5.6],WR:C?[8,5.7]:[7,4.85],WR2:C?[7.5,5.4]:[6.7,4.8],OT:POS.length>10?(C?[1.25,1.65]:[1.8,1.4]):C?[1.6,1.8]:[0.9,1.45],OG:C?[1.1,1.6]:[1.7,1.4],C:C?[1.4,1.55]:[1.9,1.45],TE:C?[6.7,4.8]:[6.3,4.6],EDGE:[3.9,3.1],DT:[2.7,2.4],LB:[3.1,3.35],CB:[3.45,3.1],S:[3.7,3.15]}[p]||[3,3] }
function sportBoxPlayers(g,BL,step){
  let KS=null; try{ KS=ENGINE_V>=60&&g.drives&&HL_SPORT.kickStats?HL_SPORT.kickStats(g):null }catch(e){}
  return ["away","home"].map(sd=>{ const R=BL[sd], nm=x=>boxNm(g[sd],x.n), q=R.find(x=>x.pos==="QB"), out=[];
    if(ENGINE_V>=44)fbBoxOff44(R,nm,out); else {
    if(q)out.push({c:[nm(q)+' <span style="color:var(--muted)">passing</span>',`${q.s.cmp}/${q.s.att}`,q.s.pyd,q.s.ptd,q.s.int].map(String)});
    if(q&&(q.s.car||q.s.rtd))out.push({c:[nm(q)+' <span style="color:var(--muted)">rushing</span>',`${q.s.car} car`,q.s.ryd,q.s.rtd,""].map(String)});   // engine 26: his runs
    R.filter(x=>x.pos==="RB"&&(x.s.car||x.s.rtd)).forEach(x=>out.push({c:[nm(x)+' <span style="color:var(--muted)">rushing</span>',`${x.s.car} car`,x.s.ryd,x.s.rtd,""].map(String)}));
    const rc=R.filter(x=>(x.pos==="WR"||x.pos==="WR2")&&(x.s.rec||x.s.ctd));
    rc.forEach(x=>out.push({c:[nm(x)+' <span style="color:var(--muted)">receiving</span>',`${x.s.rec} rec`,x.s.cyd,x.s.ctd,""].map(String)}));
    if(q){ const r=q.s.cmp-rc.reduce((t,x)=>t+x.s.rec,0), y=q.s.pyd-rc.reduce((t,x)=>t+x.s.cyd,0); if(r>0)out.push({c:['<span style="color:var(--muted)">Tight ends and backs</span>',`${r} rec`,String(y),"",""]}) } }
    /* round 114 (Ian: defensive stats): every defender who did something, his tackles, sacks, tackles for a loss,
       passes defended and picks, most tackles first (the leading tacklers alone were listed before) */
    const DEF={EDGE:1,DT:1,LB:1,CB:1,S:1}, n0=v=>v||0, dl=R.filter(x=>DEF[x.pos]&&(n0(x.s.tkl)+n0(x.s.sck)+n0(x.s.tfl)+n0(x.s.pd)+n0(x.s.ints))>0)
      .sort((a,b)=>n0(b.s.tkl)-n0(a.s.tkl)||n0(b.s.sck)-n0(a.s.sck)||n0(b.s.ints)-n0(a.s.ints));
    const drows=dl.map(x=>({c:[nm(x)+` <span style="color:var(--muted)">${esc(x.pos)}</span>`,n0(x.s.tkl),x.s.mt==null?"":n0(x.s.mt),n0(x.s.sck),x.s.tfl==null?"":n0(x.s.tfl),x.s.pd==null?"":n0(x.s.pd),x.s.ints==null?"":n0(x.s.ints),rateCell(x,g,sd)].map(String)}));
    { /* each man's mark goes on his first line */ const seen={}; out.forEach(r=>{ const x=R.find(y=>r.c[0].indexOf(nm(y))===0); r.c.push(x&&!seen[x.n]?(seen[x.n]=1,rateCell(x,g,sd)):"") }) }
    return boxSide(g,sd,["","","Yds","TD","INT","Rating"],out)+(drows.length?`<div class="boxhead boxsub">${esc(g[sd])} defense</div>`+statTable(["","Tkl","Missed","Sck","TFL","PD","INT","Rating"],drows,1):"")+fbBoxKicks(g,sd,KS,step) }).join("");
}
/* the team page's season stats: who has brought kicks back */
function sportStatsExtra(t){ const T=SEA.ret9&&SEA.ret9.R[t]; if(!T)return ""; const N=Object.keys(T).sort((a,b)=>T[b][1]+T[b][5]-T[a][1]-T[a][5]), av=(y,n)=>n?(y/n).toFixed(1):"", row=(n,i)=>{ const o=T[n]; return {c:[plLink(t,n)].concat([o[i],o[i+1],av(o[i+1],o[i]),o[i+2],o[i+3]].map(String))} };
  return [["Kick returns",0],["Punt returns",4]].map(([l,i])=>{ const R=N.filter(n=>T[n][i]); return R.length?`<div class="grouphead">${l}</div>`+statTable(["","No","Yds","Avg","Long","TD"],R.map(n=>row(n,i)),1):"" }).join("") }
/* the kicking game (31 December 2026, Ian: returners' and punters' numbers) */
function fbBoxKicks(g,sd,KS,step){ const k=KS&&KS[sd], tm=g[sd], R=SEA.roster&&SEA.roster[tm]; if(!k||!R||!(k.p+k.kr+k.pr))return ""; const ret=boxNm(tm,(SEA.ret9&&step!=null&&SEA.ret9.W[step+"|"+tm])||fbrMan(R,tm)), pn=typeof fbSpecP==="function"&&fbSpecP(tm), av=(y,n)=>(y/n).toFixed(1), sub=t=>` <span style="color:var(--muted)">${t}</span>`, rows=[];
  if(k.kr)rows.push([ret+sub("kick returns"),k.kr,k.kry,av(k.kry,k.kr),k.krl]); if(k.pr)rows.push([ret+sub("punt returns"),k.pr,k.pry,av(k.pry,k.pr),k.prl]); if(k.p)rows.push([(pn?esc(pn):"Punter")+sub("punts"+(k.p20?`, ${k.p20} inside the 20`:"")),k.p,k.py,av(k.py,k.p),k.pl]);
  return `<div class="boxhead boxsub">${esc(tm)} kicking game</div>`+statTable(["","No","Yds","Avg","Long"],rows.map(c=>({c:c.map(String)})),1) }
/* round 136 (engine 44): every man who threw, ran or caught has his own line (a backup who came in his own; the back's
   catches his): no bucket, every catch is a named man's */
function fbBoxOff44(R,nm,out){ const sub=t=>` <span style="color:var(--muted)">${t}</span>`, z=v=>v||0, Q=R.filter(x=>x.pos==="QB"&&(z(x.s.att)||z(x.s.car))), q0=R.find(x=>x.pos==="QB");
  (Q.length?Q:q0?[q0]:[]).forEach(q=>{ if(z(q.s.att)||!Q.length)out.push({c:[nm(q)+sub("passing"),`${z(q.s.cmp)}/${z(q.s.att)}`,z(q.s.pyd),z(q.s.ptd),z(q.s.int)].map(String)}) });
  Q.concat(R.filter(x=>x.pos==="RB"),R.filter(x=>fbCatcher(x.pos))).filter(x=>z(x.s.car)||z(x.s.rtd)).forEach(x=>out.push({c:[nm(x)+sub("rushing"),`${z(x.s.car)} car`,z(x.s.ryd),z(x.s.rtd),""].map(String)}));
  R.filter(x=>(x.pos==="WR"||x.pos==="WR2"||x.pos==="TE"||x.pos==="RB")&&(z(x.s.rec)||z(x.s.ctd))).sort((a,b)=>z(b.s.cyd)-z(a.s.cyd)).forEach(x=>out.push({c:[nm(x)+sub("receiving"),`${z(x.s.rec)} rec`,z(x.s.cyd),z(x.s.ctd),""].map(String)})) }

/* round 151 (Ian: "In top performers on the game page, it shows my quarterback in a game even when he had a weak
   performance. Probably this should show the top quarterback, top running back, top wide receiver, and defensive
   player combined from both teams"). The old selection took the best TWO of EACH SIDE on its own, so your man was
   there for leading his own club however the other side's played, which is exactly what Ian saw. Best at each role
   across both sides instead. That is also the sounder comparison, not just the one asked for: statProd is a total
   and is not comparable ACROSS positions (the note at 93_morale.js:689), and this only ever ranks a man against
   men of his own role. Core keeps its own two-a-side selection for the other six sports; this is football only.
   `gs` is passed in so the score is the page's own, not a second definition of it. */
function sportTopPerformers(g,BL,gs){
  const ROLE=[p=>p==="QB", p=>p==="RB", p=>p==="WR"||p==="WR2"||p==="TE",
              p=>p==="EDGE"||p==="DT"||p==="LB"||p==="CB"||p==="S"];
  const all=[];
  ["away","home"].forEach(sd=>(BL[sd]||[]).forEach(r=>{ if(r)all.push({sd:sd,r:r,v:gs(r)}) }));
  const out=[];
  ROLE.forEach(is=>{ let best=null;
    all.forEach(x=>{ if(!is(String(x.r.pos)))return; if(!(x.v>0))return; if(!best||x.v>best.v)best=x });
    if(best)out.push(best) });
  return out;
}
