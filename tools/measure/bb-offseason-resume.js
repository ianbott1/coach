/* Grokbot's first game-breaker: college basketball's offseason recruit page. The tabs are absent there by design
   (99_app.js: `${inOff?"":...}` draws no tab bar in the offseason), so "the tabs did nothing" is the screen having
   none. The serious half of his report is the rest: browser Back dropped him to the title screen and the Slot 1
   card then opened the NEW-CAREER intro instead of resuming, which is how a career is lost.
   So the question that matters: while the career sits in the offseason, is it SAVED in a state that loads back? */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const A=load({file:path.resolve(process.env.DIST||'dist','basketball-coach.html'),
  expose:['newDynasty','SEA','S','U','doAdvance','save','load','slots','render','view','inOff','LEAGUE','ENGINE_V'],
  keepNodes:true});
A.newDynasty('Duke',5,'T');
let steps=0, reached=false;
while(steps++<600){
  A.doAdvance();
  const off=(typeof A.inOff!=='undefined')?A.inOff:(A.SEA&&A.SEA.phase==='off');
  if(off||(A.SEA&&/off/i.test(String(A.SEA.phase||'')))){ reached=true; break }
  if(A.SEA&&A.SEA.done&&steps>400)break;
}
console.log('    engine '+A.ENGINE_V+', offseason reached after '+steps+' advances: '+reached);
console.log('    SEA.phase = '+JSON.stringify(A.SEA&&A.SEA.phase)+'   U.year = '+(A.U&&A.U.year));
/* is anything on disk? the game saves to localStorage through save() */
let keys=[];
try{ keys=Object.keys(global.localStorage||{}) }catch(e){}
console.log('    localStorage keys after the offseason was reached: '+(keys.length?keys.join(', ').slice(0,120):'NONE'));
try{ if(A.save){ A.save(); console.log('    save() called explicitly, keys now: '+Object.keys(global.localStorage||{}).length) } }
catch(e){ console.log('    save() threw: '+e.message.slice(0,70)) }
