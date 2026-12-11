/* round 146 Build 2: does a SAVE and RELOAD give the same career? euroBuildPool writes squads into U in week
   one, AFTER the season took its copy of the roster, and the season in progress is never saved: rebuild()
   replays every step from S.calls. So a reload must replay the pool build too, or the reloaded career diverges
   from the one the player was looking at.
     node tools/measure/euro-reload.js     last line: RELOAD <pass> of <n> */
const path=require('path');const {load}=require('./../../test/harness.js');
const F=path.join(process.env.DIST||path.join(__dirname,'..','..','dist'),'soccer-coach.html');
const club=process.env.CLUB||'Chelsea', N=+(process.env.N||14);
let pass=0,m=0; const ck=(w,c,g)=>{ m++; if(c)pass++; else console.log('  FAIL '+w+'  got: '+g) };
const walk=(A,n)=>{ A.newDynasty(club,5,'T');
  for(let g=0;g<n&&A.SEA.phase==='week';g++){ A.doAdvance();
    let t=0; while(A.live&&!A.live.done&&t++<9000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } }
  return A };
const snap=A=>{ const E=A.SEA.euro||{};
  return { comp:E.comp||null, english:(E.english||[]).join(','), clubs:(E.clubs||[]).join(','),
    fix:(E.fix||[]).length, res:(E.res||[]).map(r=>r.home+r.hp+'-'+r.ap+r.away).join('|'),
    table:(E.clubs||[]).slice(0,6).join(','), roster:Object.keys(A.SEA.roster||{}).length,
    myRec:(A.SEA.rec&&A.SEA.rec[A.S.myTeam]||[]).join('-') } };
/* one run straight through */
const A1=walk(load({file:F,expose:['S','SEA','U','newDynasty','doAdvance','live','liveTick','answerLive','rebuild']}),N);
const s1=snap(A1);
/* the same career, then a rebuild: the reload path, which replays from S.calls */
const A2=walk(load({file:F,expose:['S','SEA','U','newDynasty','doAdvance','live','liveTick','answerLive','rebuild']}),N);
let threw=null; try{ A2.rebuild() }catch(e){ threw=e.message }
const s2=snap(A2);
ck('the rebuild did not throw',!threw,threw||'ok');
Object.keys(s1).forEach(k=>ck('after a reload, '+k+' is the same',s1[k]===s2[k],
  'straight "'+String(s1[k]).slice(0,60)+'" vs reloaded "'+String(s2[k]).slice(0,60)+'"'));
console.log('  '+club+' after '+N+' advances: comp '+s1.comp+', '+s1.fix+' fixtures, '+s1.roster+' clubs with a roster');
console.log('RELOAD '+pass+' of '+m+(pass===m?'  MATCH':'  MISMATCH'));
process.exit(pass===m?0:1);
