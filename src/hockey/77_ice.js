/* 25 December 2026 (Ian: "what stats are typical" in hockey): the rest of a real hockey box. Goals, assists, points, shots and ice time were there; plus/minus,
   faceoffs, hits, blocked shots, takeaways, giveaways and penalty minutes were not. They are counted off the match as the picture plays it (hpPlan: who took
   the draw, who made the hit, who stood in front of it), so what the table says is what a man watching would have counted. Nothing here is stored or decides anything. */
function hkIceTally(g,upto){ const PL=typeof HL_SPORT!=="undefined"&&HL_SPORT.planOf; if(!PL||!g||!g.drives||!g.drives.length||typeof SEA==="undefined"||!SEA)return null; const L={g,drives:g.drives,eng:null,done:true}, T=[{},{}];
  const key=(s,M)=>{ if(!M)return null; const k=M[0]+"|"+M[1]; return T[s][k]=T[s][k]||{no:M[0],sn:M[1],pm:0,fw:0,fl:0,hit:0,blk:0,tk:0,gv:0,pim:0} }, man=(s,S,i)=>S&&S.an&&S.an[i]?key(s,S.an[i]):null;
  g.drives.forEach((d,di)=>{ if(di>=(upto==null?1e9:upto)||!d||typeof d.seg!=="number"||typeof SEGS!=="undefined"&&d.seg>=SEGS)return; let P=null; try{ P=PL(L,d) }catch(e){ hkIceTally.err=String(e&&e.stack||e) } if(!P)return;
    P.moves.forEach((m,j)=>{ const s=m.side, o=1-s, t0=m.T[0], z=m.T[m.T.length-1], G=m.end==="clip"&&m.m.c&&m.m.c.kind==="goal"?m.m.c:null;
      if(t0.k==="faceoff"){ const nx=m.end==="clip"?null:m, W=man(s,m.six,3), l=man(o,m.oSix,3); if(W)W.fw++; if(l)l.fl++ }
      m.T.forEach(t=>{ if(t.hit!=null){ const h=man(o,m.oSix,t.hit); if(h)h.hit++ } });
      const by=m.m.by!=null?man(o,m.oSix,m.m.by):null, gv=z.s!=null?man(s,m.six,z.s):null;
      if(m.end==="blk"&&by)by.blk++; const hz=(strHash(g.home+"|"+d.seg+"|"+j)>>>0)%100; /* as a scorer counts them: the puck taken off a man is one or the other, and a rush that just runs out of room is neither */
      if(m.end==="killed"&&by&&hz<34)by.tk++; if(m.end==="forced"){ if(hz<66){ if(gv)gv.gv++ } else if(hz<82&&by)by.tk++ }
      if(G&&!G.pp&&!(G.e&&G.e.pp)){ (m.six.an||[]).forEach((M,i)=>{ if(i&&M){ const q=key(s,M); if(q)q.pm++ } }); (m.oSix.an||[]).forEach((M,i)=>{ if(i&&M){ const q=key(o,M); if(q)q.pm-- } }) } });
    (d.ev||[]).forEach(e=>{ if(e.k!=="pen")return; const s=e.side==="home"?0:1, tm=s?g.away:g.home; let i=-1; try{ i=HL_SPORT.offender(tm,e) }catch(er){} const R=SEA.roster[tm]; if(i>=0&&R&&R[i]){ const q=key(s,[shirtNo(tm,i),String(R[i].n).split(" ").slice(-1)[0]]); q.pim+=e.mn||2 } });
    if(P.fight)["0","1"].forEach(s=>{ const A=P.fight.A&&P.fight.A[s]; const tm=+s?g.away:g.home, R=SEA.roster[tm]; if(A&&R&&R[A.j]){ const q=key(+s,[shirtNo(tm,A.j),String(R[A.j].n).split(" ").slice(-1)[0]]); q.pim+=5 } }) });
  return T }
function hkIceHTML(g,BL){ const T=hkIceTally(g); if(!T)return ""; let h=""; ["away","home"].forEach(sd=>{ const s=sd==="home"?0:1, tm=g[sd], R=SEA.roster[tm]||[], by={}; Object.values(T[s]).forEach(q=>by[q.sn+"|"+q.no]=q);
    const men=(BL&&BL[sd]||[]).filter(x=>x.pos!=="G"), rows=men.map(x=>{ const sn=String(x.n).split(" ").slice(-1)[0], i=R.findIndex(p=>p&&p.n===x.n), q=by[sn+"|"+(i>=0?shirtNo(tm,i):"")]||{pm:0,fw:0,fl:0,hit:0,blk:0,tk:0,gv:0,pim:0}; q.used=1; return {c:[boxNm(tm,x.n),(q.pm>0?"+":q.pm<0?"&minus;":"")+Math.abs(q.pm),q.fw+q.fl?q.fw+"-"+q.fl:"",q.hit||"",q.blk||"",q.tk||"",q.gv||"",q.pim||""].map(String)} });
    if(rows.length)h+=boxSide(g,sd,["","+/-","FO","Hits","Blk","TK","GV","PIM"],rows) }); return h?`<div class="grouphead" style="padding-left:0">On the ice</div>${h}<div class="fnote" style="padding:0 0 8px">FO is draws won and lost. TK and GV are the puck taken away and given up. Power play goals do not count in plus/minus.</div>`:"" }
/* under a finished game's box, on its own page and on the result card's */
function iceMount(){ if(typeof document==="undefined"||!document.querySelector||typeof LEAGUE==="undefined"||LEAGUE.id!=="nhl"||typeof gamePageGame!=="function"||!gameSel)return; const b=document.querySelector(".gpbox"); if(!b||b.querySelector(".icebox"))return; const G=gamePageGame(); if(!G||!G.g)return; const g=G.g.drives?G.g:replayGame(G.g,G.w); if(!g)return;
  const d=document.createElement("div"); d.className="icebox"; GP_NM=1; try{ d.innerHTML=hkIceHTML(g,boxLines(g,G.w,true)) }finally{ GP_NM=0 } b.appendChild(d); d.querySelectorAll("[data-player]").forEach(x=>x.onclick=e=>{ e.stopPropagation(); const k=x.dataset.player.split("|"); openPlayer(k[0],k.slice(1).join("|")) }) }
