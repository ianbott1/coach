/* The dugout board (25 December 2026; Instinct, round 176: "pitch count, the hitter's take pattern, who is on, who is warm").
   Beside the batting order in a match being watched: who is on the mound for each side, how many he has thrown and which time
   through the order it is, and your bullpen man by man: who is up and throwing, who has been used, who worked yesterday.
   Read off the at-bats the screen has shown, never ahead of it, but for the man getting loose, who is seen throwing before he
   comes in as he is at a ballpark. Mounted after the render, so it is no part of the page the goldens walk. */
let BDG={open:true,err:null};
function bsDugData(L){ const g=L.g, H=HL_SPORT, set=new Set(H.bsShownPA(L)), P=L.pb, D=L.drives.slice(); if(P&&P.d&&D.indexOf(P.d)<0)D.push(P.d);
  const R={home:{men:[]},away:{men:[]}}, by={}; let last=null;
  D.forEach(d=>(d.pl||[]).forEach((q,i)=>{ if(!set.has(q)||q.t!=="pa"||!q.p||q.p==="bullpen")return; const s=q.s===0?"away":"home", k=s+"|"+q.p, m=by[k]=by[k]||(R[s].men.push(by[k]={n:q.p,np:0,bf:0}),by[k]);
    m.bf++; if(!q.ibb)m.np+=H.bsPitches(q,strHash("bs|"+d.seg+"|"+i+"|"+(q.nm||""))).length; last={d,i,q} }));
  const C=P&&P.d?P.d:last&&last.d, at=last&&C===last.d?last.i+1:0; if(last)[0,1].forEach(s=>{ const side=s===0?"away":"home", now=R[side].men[R[side].men.length-1]; R[side].warm=now?H.bsWarm(C,at,s,now.n):null });
  R.rows=H.bsRows(L); return R }
function bsDugHTML(L){ const g=L.g, my=S.myTeam, R=bsDugData(L), ord=["","First","Second","Third","Fourth","Fifth"]; if(!R.home.men.length&&!R.away.men.length)return "";
  const mound=s=>{ const m=R[s].men[R[s].men.length-1], t=g[s]; if(!m)return ""; const r=R.rows[t+"|P|"+m.n], st=R[s].men.length===1, w=st?`${ord[Math.min(5,Math.floor((m.bf-1)/9)+1)]} time through the order`:`${m.bf} batter${m.bf===1?"":"s"}`;
    return `<div class="dgm"><div class="dgt">On the mound &middot; ${esc(t)}</div><div class="dgn">${esc(m.n)} <b>${m.np}</b> <span>pitches</span></div><div class="dgs">${r?`${Math.floor(r.outs/3)}.${r.outs%3} IP, ${r.k} K, ${r.h} H, ${r.r} R &middot; `:""}${w}</div>${R[s].warm&&t!==my?`<div class="dgw">Throwing in their bullpen: ${esc(R[s].warm)}</div>`:""}</div>` };
  const me=g.home===my?"home":g.away===my?"away":null, pen=me&&typeof bsPen26==="function"?bsPen26(my,SEA.step):null, used={}; if(me)R[me].men.forEach(m=>{ used[m.n]=m });
  const rows=(pen||[]).map(([n,r,l,role,py,p2])=>{ const u=used[n], now=u&&R[me].men[R[me].men.length-1]===u, w=!u&&R[me].warm===n, tired=py>0&&p2>0||py>=BS26.heavy;
    const say=now?`pitching, ${u.np} thrown`:u?`done for today, ${u.np} thrown`:w?"up and throwing":py>0&&p2>0?"worked the last two days":py>0?`${py} pitches yesterday`:p2>0?"worked the day before yesterday":"rested", c=now||w?"hot":u?"out":tired?"low":"ok";
    return `<div class="dgr ${c}"><i></i><span class="dgp">${esc(n)}</span><span class="dgj">${esc(BS26_ROLE[role]||"relief")}, ${l?"left":"right"}</span><span class="dgy">${say}</span></div>` }).join("");
  return `<div class="dug"><button class="dgh" data-dug="1" aria-expanded="${BDG.open}">The dugout<span>${BDG.open?"Hide":"Show"}</span></button>${BDG.open?`<div class="dgms">${mound("away")}${mound("home")}</div>${rows?`<div class="dgt dgb">Your bullpen</div>${rows}`:""}`:""}</div>` }
function bsDugMount(){ if(typeof live==="undefined"||!live||live.done||typeof HL_SPORT==="undefined"||!HL_SPORT.bsWarm)return; const at=document.querySelector(".watchwrap .lineup"); if(!at)return; const old=document.querySelector(".dug"); if(old)old.remove(); let h=""; try{ h=bsDugHTML(live) }catch(e){ BDG.err=String(e&&e.message||e); return } if(!h)return;
  at.insertAdjacentHTML("afterend",h); const b=document.querySelector("[data-dug]"); if(b)b.onclick=()=>{ BDG.open=!BDG.open; bsDugMount() } }
