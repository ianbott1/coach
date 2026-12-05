/* Which played games on the Scores screen can be opened? gameLine makes the card itself the button, but only when it
   is handed a step, so a screen that draws a played card without one gives the user a row that does nothing. Counted
   per sport: the cards the Scores screen draws, how many of them are played, and how many carry a game-page key, in
   the regular season and at every postseason step. Run on both builds to tell a round-137 change from the live game.
     node tools/measure/scores-links.js [page prefix]        DIST=. for the published build */
const path=require('path'); const {load}=require(path.join(__dirname,'..','..','test','harness.js'));
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','..','dist'));
const ROWS=[['football-coach.html','Alabama'],['football-coach-pro.html','Denver'],['basketball-coach.html','Duke'],
  ['basketball-coach-pro.html','Orlando'],['hockey-coach-pro.html','Vegas'],['soccer-coach.html','Arsenal'],
  ['baseball-coach-pro.html','Seattle']];
const only=process.argv[2];
/* a card is one <article>; it is played if it carries a final score (the side spans hold the numbers), and linked if
   the article itself carries data-gamepage, which is what the click handler binds */
const cards=h=>String(h||'').split('<article').slice(1).map(x=>'<article'+x.split('</article>')[0]);
for(const [f,t] of ROWS){ if(only&&!f.startsWith(only))continue;
  /* the postseason screen has sub-tabs and the harness never presses one, so each is set in turn: college
     football's field/bowls/bracket, college basketball's ct/field/bracket, and the conference tabs of the four
     that draw a bracket. A tab nobody rendered is a tab nobody measured. */
  const A=load({file:path.join(DIST,f),settable:['flash','live','view','gameSel','scoresTab','postTab','nbaPostTab'],
    expose:['S','SEA','NAMES','newDynasty','doAdvance','live','liveTick','answerLive','flash','scoresView','gameSel','view','postTab','nbaPostTab']});
  A.newDynasty(t,5,'T');
  const rows=[]; let threw=null;
  const TABS=['field','bowls','bracket','ct','East','West','Final','AL','NL','Finals'];
  const look1=(where,h)=>{
    const cs=cards(h); const played=cs.filter(c=>/class="sc[^"]*"|wl-w|wl-l|<span class="pts"|gscore/.test(c)||/\d+<\/b>/.test(c));
    const linked=cs.filter(c=>c.indexOf('data-gamepage')>=0);
    rows.push([where,cs.length,played.length,linked.length]) };
  const look=where=>{
    const tabs=/^week /.test(where)?[null]:[null].concat(TABS);
    for(const tb of tabs){
      if(tb!==null){ try{ if(A.postTab!==undefined)A.postTab=tb }catch(e){} try{ if(A.nbaPostTab!==undefined)A.nbaPostTab=tb }catch(e){} }
      let h=null; try{ h=A.scoresView() }catch(e){ threw=threw||`${where}${tb?' ['+tb+']':''}: ${e.message}`; continue }
      look1(where+(tb?' ['+tb+']':''),h) } };
  let seenWeek=0;
  for(let k=0;k<400&&A.SEA.phase!=='done';k++){
    A.doAdvance(); let m=0; while(A.live&&!A.live.done&&m++<6000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[A.live.ask.dp.opts.length-1][0]):A.liveTick() }
    if(A.SEA.phase==='week'){ if(seenWeek++<2)look('week '+A.SEA.step) }
    else if(A.SEA.phase!=='done')look(A.SEA.phase) }
  const post=rows.filter(r=>!/^week /.test(r[0]));
  const sum=a=>a.reduce((x,y)=>x+y,0);
  console.log(`${f}: regular season cards ${sum(rows.filter(r=>/^week /.test(r[0])).map(r=>r[1]))}`+
    ` played ${sum(rows.filter(r=>/^week /.test(r[0])).map(r=>r[2]))} linked ${sum(rows.filter(r=>/^week /.test(r[0])).map(r=>r[3]))}`+
    ` | postseason over ${post.length} steps: cards ${sum(post.map(r=>r[1]))} played ${sum(post.map(r=>r[2]))} linked ${sum(post.map(r=>r[3]))}`+
    (threw?` | THREW ${threw}`:''));
  (process.env.ALL?post:post.filter(r=>r[2]>r[3])).slice(0,20).forEach(r=>console.log(`   ${r[0]}: ${r[1]} cards, ${r[2]} played, ${r[3]} open a page`));
}
