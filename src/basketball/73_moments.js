/* Basketball's big moments (round 73, core 96_moments): the last shot, made to win it. From the game's own last
   possession, the one the highlights play. */
function sportMoments(g,my,meHome){
  const out=[], side=meHome?"home":"away", D=g.drives||[], last=D[D.length-1];
  if(g.winner===my&&last&&last.seg==="last"&&last.side===side&&last.made&&last.choice==="three")
    out.push({k:"buzzer", h:"At the buzzer", l:`Down two with the last possession, you went for the three, and it went in.`});
  /* on the clock (engine 60.5): the basket that won it, in the last seconds */
  else if(g.winner===my&&last&&last.last&&last.last.won&&last.last.made&&last.last.side===side)
    out.push({k:"buzzer", h:last.last.sec<1?"At the buzzer":"In the last seconds", l:`Behind or level with the last possession, and a ${last.last.choice} won it${last.last.sec>=1?` with ${Math.ceil(last.last.sec)===1?"a second":Math.ceil(last.last.sec)+" seconds"} left`:""}.`});
  // round 74: won in overtime; or behind going into the last stretch of regulation and won by a possession (college
  // basketball had no moment in a season: the buzzer-beater needs you to take the three, down two)
  else if(g.winner===my){ const segs=D.filter(d=>typeof d.seg==="number"), mine=meHome?g.hp:g.ap, theirs=meHome?g.ap:g.hp;
    const tied=last&&last.seg==="last"&&last.side===side&&last.made&&last.choice!=="three"||segs.some(d=>d.seg===SEGS-1&&d.last&&d.last.made&&!d.last.won&&d.last.side===side);
    if(segs.some(d=>d.seg>=SEGS))out.push({k:"ot", h:"Overtime win", l:tied?`You tied it with the last shot of regulation, and won it in overtime, ${mine}&ndash;${theirs}.`:`Level after regulation, and you won it in overtime, ${mine}&ndash;${theirs}.`});
    else { const pre=segs.filter(d=>d.seg===SEGS-2)[0];
      if(pre&&mine-theirs<=3){ const was=meHome?pre.sh-pre.sa:pre.sa-pre.sh;
        if(was<=0)out.push({k:"late", h:"Won it late", l:was<0?`${-was} down going into the last stretch, and you won by ${mine-theirs}.`:`Level going into the last stretch, and you won by ${mine-theirs}.`}) } } }
  return out;
}
