/* round 117 (engine 30): the rest of the squad on your roster page: the third and fourth men in each unit (the call-up
   keepers among them), each with his season and a button to move him up a place (core promote swaps a man with the one
   ahead of him in his unit). */
const SC30_PLACE=(u,k)=>{ const n=SC30_NREF[u]; return POS[u].p==="GK"?(k>=2?"Call-up":k?"Backup":"First choice"):k<n?"Starts (4-2-3-1)":k===n?"First on the bench":"Squad" };
LEAGUE.reservesHTML=function(my,hurt){
  const R=SEA.roster[my]; if(!scDeepRoster(R)||!scDeep(R))return "";
  let h=`<div class="grouphead">Bench</div><div class="note">The formation on the team sheet starts so many from each unit, best first: two or three centre-backs, three midfielders in a 4-2-3-1, two strikers in a 4-4-2. The rest are the bench and the changes. The call-up keepers play only when both ahead of them are hurt.</div>`;
  h+=POS.map((P,i)=>{ const rows=[2,3].map(k=>{ const j=i+k*POS.length, c=R[j], up=R[j-POS.length]; if(!c)return "";
      return `<div class="prow2 bk"><div class="pmain"><div class="pname sm"><span style="font-family:var(--mono);color:var(--muted);margin-right:5px">#${shirtNo(my,j)}</span>${plLink(my,c.n)}${natTag(c.n)}${typeof cuTag==="function"?cuTag(c):""}${hurt&&hurt[j]?` <span class="outtag">OUT</span>`:""}</div>
        <div class="psub">${esc(SC30_PLACE(i,k))} &middot; age ${c.age} &middot; ${c.pot>c.r?"ceiling "+c.pot:"at ceiling"}${up?` &middot; ${up.r-c.r>0?(up.r-c.r)+" behind "+plSafe(S.myTeam,up.n):up.r===c.r?"even with "+plSafe(S.myTeam,up.n):"ahead of "+plSafe(S.myTeam,up.n)}`:""}</div></div>
        ${up?`<button class="promo" data-promo="${j-POS.length}">Move up</button>`:""}<span class="prate sm">${c.r}</span></div>
        ${c.st2&&c.st2.g?`<div class="sline2 bk">${esc(statLine(P.p,c.st2))}</div>`:""}` }).join("");
    return `<div class="depth"><div class="dpos">${esc(P.p)}</div><div class="dbody">${rows}</div></div>` }).join("");
  return h };
