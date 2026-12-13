/* Round 151 build 5: the biggest night is RECORDED.
   Round 150 built the elimination-night room and kept nothing, so the choice was applied
   and then invisible. This asserts it survives into the season card and the career page.

   HOW IT FAILS: on the PUBLISHED build S.nights is never written, so `kept` and `card`
   report 0 and the run exits non-zero. Run with DIST=<published dir>.

   The night is CONSTRUCTED, the way test/decider.js builds it: a real playoff elimination
   is far too rare to wait for. */
const path=require('path');
const {load}=require('./harness.js');
const DIST=process.env.DIST||'dist';
const CASES=[['hockey-coach-pro.html','Boston','nhl'],['basketball-coach-pro.html','Boston','nba']];
let G={raised:0,kept:0,words:0,card:0,quiet:0,join:0,svg:0,row:0,saved:0}, bad=[];
const say=(...a)=>console.log(...a);
for(const [file,team,lg] of CASES){
  let A;
  try{ A=load({file:path.resolve(DIST,file),
    expose:['S','SEA','U','newDynasty','doAdvance','live','liveTick','answerLive','LEAGUE','serNeed','pplNote','pplStep','talkOpts','answerTalk','seasonCardText','ENGINE_V']}) }
  catch(e){ bad.push(`${lg}: load failed ${e.message}`); continue }
  A.newDynasty(team,5,'T');
  for(let i=0;i<4;i++){ try{ A.doAdvance() }catch(e){ break }
    let g=0; while(A.live&&!A.live.done&&g<6000){ try{ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }catch(e){ break } g++ } }
  const my=A.S.myTeam, opp=Object.keys(A.SEA.roster).find(t=>t!==my);
  const starter=(A.SEA.roster[my]||[]).filter(Boolean)[0];
  const round='r1', need=A.serNeed(round);
  const stage=(ow,yw)=>{
    A.SEA.series={}; A.SEA.series[round]=[{hi:my,lo:opp,w:{[opp]:ow,[my]:yw},games:[],winner:null,side:"East"}];
    const P=A.SEA.ppl; P.pend=null; P.last=-99; P.asked={}; P.ppress=0; P.q=[];
    P.cap=P.cap||{}; if(starter)P.cap[my]=starter.n;
    A.pplNote(A.SEA,{home:my,away:opp,winner:opp,loser:my,margin:6});
    if(!P.q.length)throw new Error('nothing queued, so nothing was measured');
    P.q[P.q.length-1].po=true;
    A.pplStep(A.SEA,"post",A.SEA.step);
    return A.SEA.ppl.pend; };
  let a=null; try{ a=stage(need-1,need-2) }catch(e){ bad.push(`${lg}: ${e.message}`); continue }
  if(a&&a.k==='decider')G.raised++; else { bad.push(`${lg}: no decider at the brink, got ${a?a.k:'none'}`); continue }
  const opts=A.talkOpts(a);
  if(!opts.length){ bad.push(`${lg}: the night offered no choices`); continue }
  const [key,label]=opts[0];
  try{ A.answerTalk(key) }catch(e){ bad.push(`${lg}: answerTalk threw ${e.message}`); continue }
  const N=(A.S.nights||{})[A.SEA.year];
  if(N)G.kept++; else { bad.push(`${lg}: nothing kept in S.nights for ${A.SEA.year}`); continue }
  /* the WORDS, not the key: a key tells a player nothing */
  if(N.lab===label)G.words++; else bad.push(`${lg}: kept ${JSON.stringify(N.lab)}, chose ${JSON.stringify(label)}`);
  /* and it reaches the card */
  try{ const H={year:A.SEA.year,group:{name:'x',rec:'0-0'},honours:{},rec:'1-1',coach:{name:'T'},teams:{},bestWin:null};
    const txt=A.seasonCardText(H,my);
    if(txt.indexOf(label)>=0)G.card++; else bad.push(`${lg}: the card does not carry the night: ${txt.slice(0,120)}`);
  }catch(e){ bad.push(`${lg}: seasonCardText threw ${e.message}`) }
  /* a night that is not a night must keep nothing: two defeats from the end */
  const yr=A.SEA.year; delete (A.S.nights||{})[yr];
  let b=null; try{ b=stage(need-2,need-2) }catch(e){}
  if(!(b&&b.k==='decider')&&!((A.S.nights||{})[yr]))G.quiet++;
  else bad.push(`${lg}: a night was recorded two defeats from the end`);
  say(`  ${lg}: engine ${A.ENGINE_V}, chose "${label}", card carries it`);
}

/* The night has to SURVIVE into the record, which is the half build 5 claimed and did not
   measure. Decomposed: the decider's write is proven above, so this writes the night the
   way the decider does and plays a real season out.
   Two measurements shaped this: staging a fake playoff series mid-season breaks the
   postseason (120 advances, 0 history), and a history entry is written when the OFFSEASON
   IS COMMITTED, not when the season ends (60 cfb advances, 0 history). College football is
   the cheap case: 18 advances to a committed season. */
{
  const LAB="Keep it simple";
  let A;
  try{ A=load({file:path.resolve(DIST,'football-coach.html'),
    expose:['S','SEA','U','newDynasty','doAdvance','live','liveTick','answerLive','LEAGUE',
            'seasonCardText','seasonCardSVG','seasonRowsFor','save','signingOn','signingClose','signingPlay','commitOffseason']}) }
  catch(e){ bad.push(`record: load failed ${e.message}`) }
  if(A){
    A.newDynasty('Alabama',5,'T');
    const yr=A.SEA.year;
    A.S.nights={}; A.S.nights[yr]={a:"calm",lab:LAB,n:"Owen Pike",opp:"Auburn",yw:2,ow:3};
    let n=0;
    for(let i=0;i<60;i++){
      try{ A.doAdvance() }catch(e){ break }
      let g=0; while(A.live&&!A.live.done&&g<6000){ try{ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }catch(e){ break } g++ }
      if(A.signingOn&&A.signingOn())A.signingPlay();
      if(A.S.off){ try{ A.commitOffseason() }catch(e){}
        if(A.signingOn&&A.signingOn())A.signingClose() }
      n++; if((A.S.history||[]).length)break;
    }
    const H=A.S.history||[], my=A.S.myTeam;
    if(!H.length)bad.push(`record: ${n} advances and no history entry, so nothing below was measured`);
    else{
      const h=H[H.length-1];
      if(h.year===yr)G.join++; else bad.push(`record: history year ${h.year} does not meet the night's ${yr}`);
      /* the card the player SEES, not the clipboard copy */
      const svg=A.seasonCardSVG(h,my);
      if(svg.indexOf(LAB)>=0)G.svg++; else bad.push(`record: seasonCardSVG does not carry the night`);
      if(A.seasonCardText(h,my).indexOf(LAB)>=0)G.card++; else bad.push(`record: the share text does not carry it`);
      const row=(A.seasonRowsFor(my)||[]).find(r=>r.year===h.year);
      if(row&&row.night&&row.night.lab===LAB)G.row++; else bad.push(`record: the career row has no night (${row?JSON.stringify(row.night):'no row'})`);
      try{ A.save(); const back=JSON.parse(JSON.stringify(A.S));
        if(back.nights&&back.nights[yr]&&back.nights[yr].lab===LAB)G.saved++;
        else bad.push(`record: a save round trip loses the night`) }
      catch(e){ bad.push(`record: save threw ${e.message}`) }
      say(`  record: ${n} advances to a committed season, card ${svg.length} chars, night kept`);
    }
  }
}
say(`  groups: raised ${G.raised}, kept ${G.kept}, words ${G.words}, card ${G.card}, quiet ${G.quiet}, join ${G.join}, svg ${G.svg}, row ${G.row}, saved ${G.saved}`);
const empty=Object.keys(G).filter(k=>!G[k]);
if(empty.length){ say(`MISMATCH: ${empty.join(', ')} never ran`); process.exit(1) }
if(bad.length){ say('MISMATCH'); bad.slice(0,6).forEach(x=>say('  FAIL '+x)); process.exit(1) }
say('MATCH');
