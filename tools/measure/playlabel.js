/* round 146: what does the main action button SAY before a European night? The label lowercases any fixture
   title that is not the word "Europe", so naming fixtures by competition broke it.
     node tools/measure/playlabel.js    last line: LABELS <n> seen */
const path=require('path');const {load}=require('./../../test/harness.js');
const F=path.join(process.env.DIST||path.join(__dirname,'..','..','dist'),'soccer-coach.html');
const seen=new Set();
for(const club of (process.env.CLUBS||'Arsenal,Chelsea,Tottenham Hotspur').split(',')){
  const A=load({file:F,expose:['S','SEA','newDynasty','doAdvance','live','liveTick','answerLive','NAMES','LEAGUE']});
  A.newDynasty(club,5,'T');
  for(let g=0;g<44&&A.SEA.phase==='week';g++){
    /* the European label is on buttonLabel(), and only when sea.half is set: soccer plays TWO games on a cup
       step (the league match, then the tie), and half is the state between them. Calling the wrong name with
       no half is why the first run of this probe reported 0 labels and cleared nothing. */
    A.doAdvance();
    let t=0; while(A.live&&!A.live.done&&t++<8000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }
    if(A.SEA.half){
      const mine=(A.SEA.sched||[]).filter(x=>x.week===A.SEA.step&&x.cup&&(x.home===A.S.myTeam||x.away===A.S.myTeam));
      const e=mine.find(x=>x.euro!==undefined);
      let lab=''; try{ lab=A.SEA.buttonLabel?A.SEA.buttonLabel():'(no buttonLabel)' }catch(err){ lab='THREW '+err.message }
      const key=lab+'|'+(e?e.title:'-');
      if(e&&!seen.has(key)){ seen.add(key);
        console.log('  week '+A.SEA.step+'  comp '+(A.SEA.euro&&A.SEA.euro.comp)+'  title "'+e.title+'"  ->  BUTTON: "'+lab+'"') } }
  }
}
console.log('LABELS '+seen.size+' distinct');
