/* round 115 (engine 28): the rest of the squad on your roster page: the third and fourth lines, the third pair and the
   spares, the call-up goalies, each with his season and a button to move him up a place (core promote swaps a man with
   the one ahead of him at his spot). */
const HK28_PLACE=(i,k)=>{ const s=i%POS.length; return s===5?(k>=2?"Call-up":k?"Backup":"Starter"):s>=3?["First pair","Second pair","Third pair","Spare"][k]:["First line","Second line","Third line","Fourth line"][k] };
LEAGUE.reservesHTML=function(my,hurt){
  const R=SEA.roster[my]; if(!hkDeepRoster(R)||!hkDeep(R))return "";
  let h=`<div class="grouphead">Bench</div><div class="note">The third and fourth lines and the third pair play their share of every game (the lines and ice time above set how much). A spare defenceman and the call-up goalies play when a man ahead of them is hurt.</div>`;
  h+=POS.map((P,i)=>{ const rows=[2,3].map(k=>{ const j=i+k*POS.length, c=R[j], up=R[j-POS.length]; if(!c)return "";
      return `<div class="prow2 bk"><div class="pmain"><div class="pname sm"><span style="font-family:var(--mono);color:var(--muted);margin-right:5px">#${shirtNo(my,j)}</span>${plLink(my,c.n)}${natTag(c.n)}${typeof cuTag==="function"?cuTag(c):""}${hurt&&hurt[j]?` <span class="outtag">OUT ${outFor(hurt[j].w,my)}</span>${sportFillInNote(my,j,hurt)}`:""}</div>
        <div class="psub">${esc(HK28_PLACE(i,k))} &middot; age ${c.age} &middot; ${c.pot>c.r?"ceiling "+c.pot:"at ceiling"}${up?` &middot; ${up.r-c.r>0?(up.r-c.r)+" behind "+plSafe(S.myTeam,up.n):up.r===c.r?"even with "+plSafe(S.myTeam,up.n):"ahead of "+plSafe(S.myTeam,up.n)}`:""}</div></div>
        ${up?`<button class="promo" data-promo="${j-POS.length}">Move up</button>`:""}<span class="prate sm">${c.r}</span></div>
        ${c.st2&&c.st2.g?`<div class="sline2 bk">${esc(statLine(P.p,c.st2))}</div>`:""}` }).join("");
    return `<div class="depth"><div class="dpos">${esc(P.p)}</div><div class="dbody">${rows}</div></div>` }).join("");
  return h };
