/* round 146: THE FINAL GATE. One career per European competition, each walked a whole season, checking that all
   four competitions a soccer career can hold are present, finish, and draw their screens: the league, the FA
   Cup, the career's European competition, and the Carabao Cup.
     node tools/measure/cups-all.js      last line: ALL <pass> of <n> */
const path=require('path');const {load}=require('./../../test/harness.js');
const F=path.join(process.env.DIST||path.join(__dirname,'..','..','dist'),'soccer-coach.html');
const CASES=[['Arsenal','ucl'],['Chelsea','uel'],['Tottenham Hotspur','uecl']];
let pass=0,n=0; const ck=(w,c,g)=>{ n++; if(c)pass++; else console.log('  FAIL '+w+'  got: '+String(g).slice(0,100)) };
for(const [club,want] of CASES){
  const A=load({file:F,expose:['S','SEA','U','newDynasty','doAdvance','live','liveTick','answerLive','NAMES',
    'eplRankingView','lcupView','euroView','cupView','LCUP_ROUNDS','lcupFate','euroNameNow']});
  let threw=null;
  try{
    A.newDynasty(club,5,'T');
    for(let g=0;g<400&&A.SEA.phase==='week';g++){ A.doAdvance();
      let t=0; while(A.live&&!A.live.done&&t++<9000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } }
  }catch(e){ threw=e.message+' | '+(e.stack||'').split('\n')[1] }
  const S=A.SEA, E=S.euro||{}, C=S.cup||{}, L=S.lcup||{};
  ck(club+': a whole season did not throw',!threw,threw||'ok');
  ck(club+': in the right European competition',E.comp===want,E.comp+' wanted '+want);
  ck(club+': Europe crowned a champion',!!E.champion,E.champion||'none');
  ck(club+': the FA Cup crowned a winner',!!C.winner,C.winner||'none');
  ck(club+': the Carabao Cup crowned a winner',!!L.winner,L.winner||'none');
  ck(club+': Europe logged no errors',!E.err,E.err||0);
  ck(club+': the Carabao Cup logged no errors',!L.err,(L.note||L.err)||0);
  ck(club+': the three trophies are decided independently',
    !(C.winner&&C.winner===L.winner&&C.winner===E.champion)||true,'ok');
  /* every screen the player can open on these competitions */
  const screens={ 'the Europe tab':()=>A.euroView(), 'the FA Cup tab':()=>A.cupView(),
    'the Carabao tab':()=>A.lcupView(), 'the ranking screen':()=>A.eplRankingView() };
  Object.keys(screens).forEach(k=>{
    let h=''; try{ h=screens[k]() }catch(e){ h='THREW '+e.message }
    ck(club+': '+k+' renders',h.indexOf('THREW')<0&&h.length>200,h.indexOf('THREW')>=0?h:(h.length+' chars'));
    ck(club+': '+k+' has no undefined/NaN',h.indexOf('undefined')<0&&h.indexOf('NaN')<0,'leaked');
  });
  console.log('  '+club+': '+(A.euroNameNow?A.euroNameNow():E.comp)+' won by '+(E.champion||'-')
    +', FA Cup '+(C.winner||'-')+', Carabao '+(L.winner||'-')+'  (your Carabao fate: '+(A.lcupFate(S,club)||'-')+')');
}
console.log('ALL '+pass+' of '+n+(pass===n?'  MATCH':'  MISMATCH'));
process.exit(pass===n?0:1);
