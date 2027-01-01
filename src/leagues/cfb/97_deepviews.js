/* round 119 (engine 33): the rest of the forty on your roster page: the third and fourth men at each spot, each with his
   season and a button to move him up a place (core promote swaps a man with the one ahead of him at his spot). */
LEAGUE.reservesHTML=function(my,hurt){
  const R=SEA.roster[my]; if(!fbDeepRoster(R)||!fbDeep(R))return "";
  let h=`<div class="grouphead">Bench</div><div class="note">The third and fourth men at each spot. When the starter is out the backup starts and the third man takes the backup's snaps; with both out, the third man starts.</div>`;
  h+=(sportPosOrder()||POS.map((_,i)=>i)).map(i=>{ const P=POS[i], rows=[2,3].map(k=>{ const j=i+k*POS.length, c=R[j], up=R[j-POS.length]; if(!c)return "";
      return `<div class="prow2 bk"><div class="pmain"><div class="pname sm"><span style="font-family:var(--mono);color:var(--muted);margin-right:5px">#${shirtNo(my,j)}</span>${plLink(my,c.n)}${natTag(c.n)}${typeof cuTag==="function"?cuTag(c):""}${hurt&&hurt[j]?` <span class="outtag">OUT</span>`:""}</div>
        <div class="psub">${k===2?"Third":"Fourth"} &middot; ${classTag(c.c)} &middot; ${c.pot>c.r?"ceiling "+c.pot:"at ceiling"}${up?` &middot; ${up.r-c.r>0?(up.r-c.r)+" behind "+plSafe(S.myTeam,up.n):up.r===c.r?"even with "+plSafe(S.myTeam,up.n):"ahead of "+plSafe(S.myTeam,up.n)}`:""}</div></div>
        ${up?`<button class="promo" data-promo="${j-POS.length}">Move up</button>`:""}<span class="prate sm">${c.r}</span></div>
        ${c.st2&&c.st2.g?`<div class="sline2 bk">${esc(statLine(P.p,c.st2))}</div>`:""}` }).join("");
    return `<div class="depth"><div class="dpos">${esc(P.p)}</div><div class="dbody">${rows}</div></div>` }).join("");
  return h };
