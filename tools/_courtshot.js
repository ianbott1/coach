/* round 136: the one screen the phone check missed. Its college basketball live shot landed on a timeout decision
   rather than the court, and the run is deterministic, so rerunning gives the same screen. This answers every call
   and shoots only on a tick with no decision up.
     node tools/_courtshot.js <dist> <page> <team> [out.png] */
const {chromium,devices}=require('playwright'), path=require('path');
const DIR=path.resolve(process.argv[2]), F=process.argv[3], TEAM=process.argv[4];
const OUT=path.resolve(process.argv[5]||path.join(__dirname,'..','dist','phone',F.replace('.html','')+'-3-live-court.png'));
(async()=>{ const b=await chromium.launch(), ctx=await b.newContext({...devices['iPhone 13']}), p=await ctx.newPage();
 await p.goto('file://'+path.resolve(DIR,F)); await p.waitForTimeout(600);
 await p.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty(t,5,'T'); S.title=false; S.guide=false; view='team'; render() },TEAM);
 await p.evaluate(()=>{ S.highlights='full'; S.watchSpeed='fast' });
 for(let k=0;k<8;k++){ await p.evaluate(()=>doAdvance()); await p.waitForTimeout(300); if(await p.evaluate(()=>!!live&&!live.done))break }
 let shot=false;
 for(let i=0;i<60 && !shot;i++){
  const st=await p.evaluate(()=>{ if(!live||live.done)return 'over'; if(live.ask){ answerLive(live.ask.dp.opts[0][0]); return 'ask' } liveTick(); return 'tick' });
  if(st==='over')break; if(st!=='tick')continue;
  await p.waitForTimeout(250);
  const clear=await p.evaluate(()=>!!live&&!live.done&&!live.ask);
  if(clear&&i>5){ await p.waitForTimeout(350); if(await p.evaluate(()=>!!live&&!live.done&&!live.ask)){ await p.screenshot({path:OUT}); shot=true } } }
 console.log(shot?`SHOT ${OUT}`:'MISSING no clear live tick'); await b.close(); process.exit(shot?0:1) })();
