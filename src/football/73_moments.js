/* Football's big moments (round 73, core 96_moments): the drive that won it late, from behind or level. From the
   game's own drives; the words are the drive chart's, so the card and the chart name the same man. */
function sportMoments(g,my,meHome){
  const out=[], D=g.drives||[];
  if(g.winner!==my)return out;
  /* round 154: a pro overtime can end on a safety, whose two points belong to the side WITHOUT the ball, so the
     last scoring play is not always the last drive with points on it. */
  let k=-1; D.forEach((d,i)=>{ if(d.pts>0||d.saf>0)k=i });
  const d=D[k]; if(!d)return out;
  const scored=d.saf?!d.home:d.home, got=d.saf||d.pts;
  if(scored!==meHome||d.q<4)return out;
  const before=meHome?(d.h-got)-d.a:(d.a-got)-d.h;
  if(before>0)return out;
  let txt=""; try{ const R=driveScript(g,D); txt=R[k]&&R[k].text||"" }catch(e){}
  const ot=d.q>=5||d.ot, what=d.kind==="SAF"?"a safety":d.kind==="TWO"?"a two-point conversion":txt?(d.kind==="FG"?txt.replace(/^(.*?) (\d+)-yd field goal$/,"a $2-yard field goal by $1"):txt):(d.kind==="FG"?"a field goal":"a touchdown");
  out.push({k:"winner", h:ot?"Overtime winner":"Game-winning drive",
    l:`${before<0?`Down ${-before}`:"Level"} ${ot?"in overtime":"in the fourth quarter"}: ${esc(what)}. That won it.`});
  return out;
}
