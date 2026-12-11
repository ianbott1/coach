/* round 146: does the Carabao Cup's SCREEN come up, and does it carry what it claims? A screen that throws or
   draws blank is worse than none. Asserts the tab button exists, the heading, your road, the bracket and the
   winner line, and that the render did not throw.
     node tools/measure/lcup-screen.js      last line: SCREEN <pass> of <n> */
const path=require('path');const {load}=require('./../../test/harness.js');
const F=path.join(process.env.DIST||path.join(__dirname,'..','..','dist'),'soccer-coach.html');
const club=process.env.CLUB||'Everton';
const A=load({file:F,expose:['S','SEA','U','newDynasty','doAdvance','live','liveTick','answerLive','NAMES',
  'eplRankingView','lcupView','LCUP_ROUNDS','lcupFate']});
let pass=0,n=0; const ck=(w,c,g)=>{ n++; if(c)pass++; else console.log('  FAIL '+w+'  got: '+String(g).slice(0,110)) };
A.newDynasty(club,5,'T');
for(let g=0;g<400&&A.SEA.phase==='week';g++){ A.doAdvance();
  let t=0; while(A.live&&!A.live.done&&t++<9000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } }
const C=A.SEA.lcup||{};
/* the tab the player clicks has to be on the ranking screen */
let tabs='';
try{ A.S.myTeam&&(tabs=A.eplRankingView()) }catch(e){ tabs='THREW '+e.message }
ck('the ranking screen still renders',tabs.indexOf('THREW')<0,tabs);
ck('the Carabao Cup tab is offered',tabs.indexOf('data-et="LCUP"')>=0,'no LCUP button in the subtabs');
/* the screen itself */
let h='';
try{ h=A.lcupView() }catch(e){ h='THREW '+e.message+' | '+(e.stack||'').split('\n')[1] }
ck('the screen renders without throwing',h.indexOf('THREW')<0,h);
ck('it is not blank',h.length>400,h.length+' chars');
ck('it names the competition in words',/Carabao Cup/.test(h),'no name');
ck('it shows your road',/Your road/.test(h),'no road section');
ck('your road has rows',(h.match(/frow mine/g)||[]).length>0,(h.match(/frow mine/g)||[]).length+' rows');
ck('it draws the bracket',/class="bracket"/.test(h),'no bracket');
ck('the bracket has games',(h.match(/class="bgame"/g)||[]).length>=7,(h.match(/class="bgame"/g)||[]).length+' bgame blocks');
ck('it names the winner',C.winner?h.indexOf(C.winner)>=0:true,'winner '+C.winner+' not on the screen');
ck('it shows the last round in full',/grouphead/.test(h)&&(h.match(/grouphead/g)||[]).length>=2,'sections');
ck('nothing is left "to be decided" after the final',!(C.winner&&/to be decided/.test(h.split('The bracket')[1]||'')),'tbd in a finished bracket');
ck('no undefined leaked into the markup',h.indexOf('undefined')<0,'undefined present');
ck('no NaN leaked into the markup',h.indexOf('NaN')<0,'NaN present');
console.log('  '+club+': winner '+(C.winner||'none')+', fate '+(A.lcupFate(A.SEA,A.S.myTeam)||'none')
  +', screen '+h.length+' chars, '+(h.match(/class="bgame"/g)||[]).length+' bracket games');
console.log('SCREEN '+pass+' of '+n+(pass===n?'  MATCH':'  MISMATCH'));
process.exit(pass===n?0:1);
