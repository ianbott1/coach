/* round 116 (engine 29): the end of the bench on your roster page (college's fifteen): each with his class, his season
   and a button to move him up a place (core promote swaps him with the backup at his spot). */
LEAGUE.reservesHTML=function(my,hurt){
  const R=SEA.roster[my]; if(!R||R.length<3*POS.length||!bbDeep(R))return "";
  const CL=LEAGUE.classes||["Fr","So","Jr","Sr"];
  let h=`<div class="grouphead">Bench</div><div class="note">A few minutes a night, more when the game's decided, and the backup's minutes when a man ahead of him is hurt. Move one up and he joins the rotation.</div>`;
  h+=POS.map((P,i)=>{ const j=i+2*POS.length, c=R[j], b=R[BK(i)]; if(!c)return "";
    return `<div class="depth"><div class="dpos">${esc(P.p)}</div><div class="dbody"><div class="prow2 bk">
      <div class="pmain"><div class="pname sm">${plLink(my,c.n)}${natTag(c.n)}${typeof cuTag==="function"?cuTag(c):""}${hurt&&hurt[j]?` <span class="outtag">OUT</span>`:""}</div>
        <div class="psub">${esc(CL[c.c]||"")} &middot; ${c.pot>c.r?"ceiling "+c.pot:"at ceiling"}${b?` &middot; ${b.r-c.r>0?(b.r-c.r)+" behind "+plSafe(S.myTeam,b.n):b.r===c.r?"even with "+plSafe(S.myTeam,b.n):"ahead of "+plSafe(S.myTeam,b.n)}`:""}</div></div>
      ${b?`<button class="promo" data-promo="${BK(i)}">Move up</button>`:""}<span class="prate sm">${c.r}</span></div>
      ${c.st2&&c.st2.g?`<div class="sline2 bk">${esc(statLine(P.p,c.st2))}</div>`:""}</div></div>` }).join("");
  return h };
