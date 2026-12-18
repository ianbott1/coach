/* The advisor's correction: the earlier probe read SEA.euro, the CONTAINER, not the SCREEN Grokbot saw. Carlisle
   is the whole report and "promoted over several seasons" was a guess.
   So: render the European screens after every advance through a season, pull every club NAME out of the markup, and
   check each against SEA.euro.clubs and against its tier. Soccer plays two games on one step (a league match and a
   cup tie), and his own report says the FA Cup label contradicts itself, so this also checks whether a DOMESTIC tie
   is drawn under a European heading, which would put Carlisle on a Champions League screen without it ever being
   enrolled. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const A=load({file:path.resolve(process.env.DIST||'dist','soccer-coach.html'), keepNodes:true,
  expose:['newDynasty','SEA','S','U','doAdvance','render','NAMES','CONF','DIVS','live','answerLive','liveTick',
          'gameSel','playerSel','tacticsOpen','flash','view','ENGINE_V','LEAGUE']});
A.newDynasty('Aston Villa',+(process.argv[2]||5),'T'); A.S.watchMode='never';
const tierOf=t=>{ const d=A.DIVS[A.CONF[t]]; return d?d.tier:'E' };   /* E: not in the English pyramid */
const pane=()=>{ try{ A.gameSel=null; A.playerSel=null; A.tacticsOpen=null; A.render() }catch(e){}
  const n=global.__nodes&&global.__nodes['app']; return n?String(n.innerHTML||''):'' };
const clubsIn=h=>{ const out=new Set();
  A.NAMES.forEach(t=>{ if(h.indexOf('>'+t+'<')>=0||h.indexOf(t+'</')>=0)out.add(t) });
  Object.keys((A.SEA.roster)||{}).forEach(t=>{ if(A.NAMES.indexOf(t)<0&&(h.indexOf('>'+t+'<')>=0||h.indexOf(t+'</')>=0))out.add(t) });
  return [...out] };
const heads=h=>{ const out=[]; const re=/class="(?:grouphead|secthead|cuphead)"[^>]*>([\s\S]*?)</g; let m;
  while((m=re.exec(h)))out.push(m[1].replace(/<[^>]*>/g,'').trim().slice(0,40)); return out };
console.log('    engine '+A.ENGINE_V+', Aston Villa, seed '+(process.argv[2]||5));
const enrolled=new Set(((A.SEA.euro&&A.SEA.euro.clubs)||[]).map(c=>typeof c==='string'?c:(c&&c.t)||''));
console.log('    SEA.euro.clubs enrolled: '+enrolled.size+'   '+[...enrolled].slice(0,5).join(', '));
const VIEWS=['euro','europe','cup','scores','post'];
let worst=[], steps=0, drawn=0;
for(let n=0;n<400;n++){
  A.doAdvance(); steps++;
  if(A.live&&!A.live.done){ let t=0; while(A.live&&!A.live.done&&t++<6000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } }
  for(const v of VIEWS){
    try{ A.view=v }catch(e){ continue }
    const h=pane(); if(!h||h.length<400)continue;
    const hd=heads(h).join(' / ').toLowerCase();
    const euroHead=/champions|europa|conference|european|ucl|uel|uecl/.test(hd);
    if(!euroHead)continue;
    drawn++;
    const cs=clubsIn(h);
    const low=cs.filter(t=>{ const v2=tierOf(t); return v2!=='E'&&v2>1 });
    if(low.length)worst.push({v,step:A.SEA.step,hd:hd.slice(0,60),low:low.map(t=>t+' (t'+tierOf(t)+(enrolled.has(t)?', enrolled':', NOT enrolled')+')')});
  }
  if(A.SEA.phase==='done')break;
}
console.log('    walked '+steps+' steps; drew a European-headed screen '+drawn+' times');
if(worst.length){
  console.log('    >>> LOWER-LEAGUE CLUBS UNDER A EUROPEAN HEADING, '+worst.length+' screens:');
  worst.slice(0,6).forEach(w=>console.log('        view '+w.v+' step '+w.step+'  heading "'+w.hd+'"   '+w.low.slice(0,4).join('; ')));
}else{
  console.log('    >>> no club below tier 1 appeared under any European heading in '+drawn+' screens');
  if(!drawn)console.log('    >>> BUT drew 0 European-headed screens, so this measured NOTHING and must be fixed before it is quoted');
}
