const path=require('path'); const {load}=require(require('path').join(__dirname,'..','..','test','harness.js'));
const DIST=path.resolve(process.env.DIST||require('path').join(__dirname,'..','..','dist'));
const A=load({file:path.join(DIST,'football-coach.html'),settable:['flash','live','view','gameSel'],
  expose:['S','SEA','NAMES','newDynasty','doAdvance','live','liveTick','answerLive','flash','scoresView','LEAGUE']});
A.newDynasty('Alabama',5,'T');
const cards=h=>String(h||'').split('<article').slice(1).map(x=>'<article'+x.split('</article>')[0]);
for(let k=0;k<400&&A.SEA.phase!=='done';k++){
  A.doAdvance(); let m=0; while(A.live&&!A.live.done&&m++<6000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[A.live.ask.dp.opts.length-1][0]):A.liveTick() }
  if(A.SEA.phase==='week'||A.SEA.phase==='done')continue;
  for(const tb of ['field','bowls','bracket']){
    let ok=false; try{ ok=A.LEAGUE.ui.subtab({dataset:{p:tb}}) }catch(e){}
    let h=''; try{ h=A.scoresView() }catch(e){ console.log(`${A.SEA.phase} [${tb}] THREW ${e.message}`); continue }
    const cs=cards(h), lk=cs.filter(c=>c.indexOf('data-gamepage')>=0);
    console.log(`${A.SEA.phase} [${tb}] subtab=${ok} cards ${cs.length} linked ${lk.length}`) } }
