/* Soccer's box score (round 73, core 96_moments): goals with their scorers, shots and shots on target, saves, cards.
   Shots come from the engine's count through ninety minutes; extra time adds goals only (engine 44: its shots and saves
   too, as the men's lines and the live panel count them). */
function sportBox(g){
  const D=g.drives||[], goals=[], cards={home:[0,0],away:[0,0]};
  D.forEach(d=>(d.ev||[]).forEach(e=>{ if(e.k==="goal")goals.push(e); else if(e.k==="yellow")cards[e.side][0]++; else if(e.k==="red")cards[e.side][1]++ }));
  const reg=D.filter(d=>d.st).slice(-1)[0], st=reg?reg.st:{home:[0,0],away:[0,0]};
  const regGoals=sd=>goals.filter(e=>e.side===sd&&e.m<=90).length;
  // engine 44: extra time's shots and saves are on its stretch now, so a keeper's saves are all he faced on target less all he let in
  const saves=sd=>{ const o=sd==="home"?"away":"home"; return Math.max(0,st[o][1]-(typeof scV44==="function"&&scV44()?goals.filter(e=>e.side===o).length:regGoals(o))) };
  const tot=sd=>goals.filter(e=>e.side===sd).length;
  const rows=[["Goals",tot("away"),tot("home")],["Shots",st.away[0],st.home[0]],["On target",st.away[1],st.home[1]],["Saves",saves("away"),saves("home")],
    ["Yellow cards",cards.away[0],cards.home[0]],cards.away[1]||cards.home[1]?["Red cards",cards.away[1],cards.home[1]]:null];
  const list=goals.slice().sort((a,b)=>a.m-b.m).map(e=>{ const tm=e.side==="home"?g.home:g.away; return {c:[e.m+"'",esc(tAb(tm)),esc(e.og?e.og+" (o.g.)":scGoalBy(tm,e).n)]} });
  return boxTeams(g,rows,true)+(list.length?`<div class="boxhead">Goals</div>`+statTable(["","",""],list,3):"")
    +(g.pens?`<div class="fnote">Level after ${D.some(d=>d.ot)?"extra time":"ninety minutes" /* a tie that goes straight to penalties has no extra time (engine 60.96) */}: ${esc(g.pens==="home"?g.home:g.pens==="away"?g.away:g.pens)} won ${scKickScore(g,g.pens,g.hp,g.ap)} on penalties.</div>`:"");
}

/* round 74: each side's men who scored, set one up or had a shot, and the keeper */
/* ---- ratings out of 10 (23 December 2026, Ian): what he did, and for a defender what got past him; rate10 (core 96) sets it against an ordinary match for his place ---- */
function ratingRaw(x,f,a){ const s=x.s, p=x.pos, d=/^(CB|FB|LB|RB|WB|DEF)/.test(p); if(p==="GK")return (s.sv||0)*0.3-(a||0)*0.75+((a||0)===0?0.5:0); return (s.goals||0)*1.3+(s.ast||0)*0.9+(s.shots||0)*0.12+(d?((a||0)===0?0.8:-0.35*a):-0.1*(a||0))+0.18*((f||0)-(a||0)) }
function RATE_AV(p){ return {GK:[0.1,1.07],CB:[-0.18,0.95],FB:[-0.18,0.93],CM:[0.13,0.66],W:[0.32,0.75],ST:[0.51,1.06]}[p]||[0.1,0.9] }
function sportBoxPlayers(g,BL){
  return ["away","home"].map(sd=>{ const R=BL[sd], out=R.filter(x=>x.pos!=="GK"), gk=R.filter(x=>x.pos==="GK");
    const rows=out.map(x=>({c:[boxNm(g[sd],x.n)+` <span style="color:var(--muted)">${esc(x.pos)}</span>`,x.s.goals,x.s.ast,x.s.shots,rateCell(x,g,sd)].map(String)}))
      .concat(gk.map(x=>({c:[boxNm(g[sd],x.n)+' <span style="color:var(--muted)">GK</span>',`${x.s.sv} saves`,`${x.s.ga} conceded`,"",rateCell(x,g,sd)]})));
    return boxSide(g,sd,["","Goals","Assists","Shots","Rating"],rows) }).join("");
}
