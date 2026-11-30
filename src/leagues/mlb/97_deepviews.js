/* round 120 (testers: the six behind the closer were missing from Two deep): the bullpen's six on your roster page, by role,
   each with his contract, this season's line and a link to his page */
LEAGUE.reservesHTML=function(my,hurt){
  const L=bsPenOf(my); if(!L||!L.length)return "";
  const role=r=>(typeof BS26_ROLE!=="undefined"&&BS26_ROLE[r])||r, ord={su2:0,lefty:1,mid:2,mop:3};
  let h=`<div class="grouphead">The bullpen</div><div class="note">The six behind your closer and set-up man. They pitch by role and rest; the bullpen card in a game offers the ones fresh enough. Keep or let go the ones whose deals end in the offseason.</div>`;
  h+=L.filter(Boolean).slice().sort((a,b)=>(ord[a.role]||0)-(ord[b.role]||0)||b.r-a.r).map(p=>{ const v=bsPenView(my,p), s=v.st2;
    return `<div class="prow2"><div class="pmain"><div class="pname sm">${plLink(my,p.n)}${typeof natTag==="function"?natTag(p.n):""}</div>
      <div class="psub">${esc(role(p.role))} &middot; ${bsThrows(p.n)==="L"?"left-handed":"right-handed"} &middot; age ${p.age} &middot; ${p.k?`${p.k.yrs} year${p.k.yrs===1?"":"s"} left at $${(+p.k.sal).toFixed(2)}M`:""}</div></div><span class="prate sm">${p.r}</span></div>
      ${s.g?`<div class="sline2">${esc(statLine("RP",s))}</div>`:""}` }).join("");
  return h };
