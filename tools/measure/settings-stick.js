/* Round 142: do Highlights and speed stay where the player puts them? Grokbot's own test, which it named the
   highest fun-per-unit-of-work item in any of the three reports: set Full and Slow once, then play games without
   touching either, and count every time the app moves them. Reads the app's OWN state (S.highlights, S.watchSpeed)
   at three moments a game: when the game starts, after every call answered, and once the game is done. A counted
   group per sport, and a sport that never reached a live game FAILS rather than passing on nothing.
     node tools/measure/settings-stick.js [DIST=dir] [GAMES=n]                                                   */
const {chromium,devices}=require('playwright'), path=require('path');
const DIR=path.resolve(process.env.DIST||path.join(__dirname,'..','..','dist'));
const N=+(process.env.GAMES||3);
const PAGES=[['football-coach.html','Alabama'],['football-coach-pro.html','Kansas City'],['basketball-coach.html','Duke'],
  ['basketball-coach-pro.html','Boston'],['hockey-coach-pro.html','Boston'],['soccer-coach.html','Arsenal'],
  ['baseball-coach-pro.html','Seattle']];
(async()=>{ const b=await chromium.launch(); let bad=0, checks=0, empty=0;
 for(const [f,team] of PAGES){
  const ctx=await b.newContext({...devices['iPhone 13']}), p=await ctx.newPage();
  await p.goto('file://'+path.resolve(DIR,f)); await p.waitForTimeout(500);
  await p.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty(t,5,'T');
    S.title=false; S.guide=false; S.highlights='full'; S.watchSpeed='slow'; view='team'; render() },team);
  const seen=[];  /* every reading that is not full/slow, with where it was taken */
  let games=0;
  for(let g=0;g<N;g++){
   /* reach a live game: advance until one is on */
   let on=false;
   for(let k=0;k<25;k++){ await p.evaluate(()=>doAdvance()); await p.waitForTimeout(220);
     if(await p.evaluate(()=>!!live&&!live.done)){ on=true; break } }
   if(!on)continue; games++;
   seen.push(await p.evaluate(g=>({at:'game '+g+' start',h:S.highlights,s:S.watchSpeed}),g+1));
   let calls=0;
   for(let i=0;i<4000;i++){
     const st=await p.evaluate(()=>{ if(!live||live.done)return {done:1};
       if(live.ask){ answerLive(live.ask.dp.opts[0][0]); return {call:1,h:S.highlights,s:S.watchSpeed} }
       liveTick(); return {} });
     if(st.done)break;
     if(st.call&&calls<6){ calls++; await p.waitForTimeout(60);
       seen.push(await p.evaluate(c=>({at:'after call '+c,h:S.highlights,s:S.watchSpeed}),calls)) }
   }
   await p.evaluate(()=>{ if(live&&live.done&&typeof finishLive==='function')finishLive(); render() });
   await p.waitForTimeout(150);
   seen.push(await p.evaluate(g=>({at:'game '+g+' done',h:S.highlights,s:S.watchSpeed}),g+1));
  }
  const drift=seen.filter(r=>r.h!=='full'||r.s!=='slow');
  checks+=seen.length; bad+=drift.length;
  if(!games||!seen.length){ empty++; console.log('  FAIL '+f+': never reached a live game, so this sport measured nothing') }
  else console.log((drift.length?'  FAIL ':'  ok   ')+f+': '+games+' games, '+seen.length+' readings, '+drift.length+' moved'+
    (drift.length?'; first '+drift[0].at+' -> highlights '+drift[0].h+', speed '+drift[0].s:''));
  await ctx.close();
 }
 await b.close();
 console.log((bad||empty?'MISMATCH ':'MATCH ')+bad+' of '+checks+' readings moved off full/slow'+(empty?', '+empty+' sports measured nothing':''));
 process.exit(bad||empty?1:0);
})();
