/* Round 142: what the pinned plan row COSTS. plan-row-reach.js only asks whether a plan button's own centre
   reaches itself, which says nothing about how much of the window the pinned block eats, nor whether content
   scrolls through it (it has no background of its own: `.liveplan` has no rule in src/_head.html, and the bar
   itself carries `.skip{background:var(--ink)}` for exactly this reason, round 107).
   Per sport at 390px, mid-game: the block's height, the bar's, the mini bar's, and the window left between them.
   Also at 1024px, where `body{padding-bottom:0}` says the bar may not be a fixed bottom bar: report the bar's
   computed position, because planRowClear() runs at every width and was only ever measured on a phone.        */
const {chromium,devices}=require('playwright'), path=require('path');
const DIR=path.resolve(process.env.DIST||path.join(__dirname,'..','..','dist'));
const PAGES=[['cfb','football-coach.html','Alabama'],['nfl','football-coach-pro.html','Denver'],
  ['ncaab','basketball-coach.html','Duke'],['nba','basketball-coach-pro.html','Boston'],
  ['nhl','hockey-coach-pro.html','Boston'],['epl','soccer-coach.html','Arsenal'],['mlb','baseball-coach-pro.html','Seattle']];
const READ=()=>{ const r=document.querySelector(".liveplan .planpin")||document.querySelector(".liveplan"), b=document.querySelector(".actionbar"),
    m=document.querySelector(".minibar");
  if(!r||!b)return {none:1};
  const R=r.getBoundingClientRect(), B=b.getBoundingClientRect();
  const cs=getComputedStyle(r), bs=getComputedStyle(b);
  const M=m&&getComputedStyle(m).display!=="none"?m.getBoundingClientRect():null;
  return { h:Math.round(R.height), barH:Math.round(B.height), barPos:bs.position, pos:cs.position,
    bg:cs.backgroundColor, win:window.innerHeight, mini:M?Math.round(M.bottom):0,
    free:Math.round(B.top-8-R.height-(M?M.bottom:0)) } };
(async()=>{ const b=await chromium.launch(); let thin=0, clear=0;
 for(const [tag,f,team] of PAGES){
  for(const W of [0,1024]){
   const ctx=await b.newContext(W?{viewport:{width:1024,height:800}}:{...devices['iPhone 13']});
   const p=await ctx.newPage();
   await p.goto('file://'+path.resolve(DIR,f)); await p.waitForTimeout(400);
   await p.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty(t,5,'T');
     S.title=false; S.guide=false; view='team'; render() },team);
   let on=false;
   for(let k=0;k<30;k++){ await p.evaluate(()=>doAdvance()); await p.waitForTimeout(170);
     if(await p.evaluate(()=>!!live&&!live.done)){ on=true; break } }
   if(!on){ console.log('  FAIL '+tag+(W?' @1024':' @390')+': no live game reached, nothing measured'); await ctx.close(); continue }
   /* the plan row only exists in the NON-call live view (livePlanBarHTML is spliced into liveView, not
      liveCallView), so stopping at a call measures a screen that has no row: answer the calls and tick on */
   let got=false;
   for(let i=0;i<400;i++){ const st=await p.evaluate(()=>{ if(!live||live.done)return {d:1};
       if(live.ask){ answerLive(live.ask.dp.opts[0][0]); return {} } liveTick();
       return {row:!!document.querySelector(".liveplan")} });
     if(st.d)break; if(st.row){ got=true; break } }
   if(!got){ console.log('  FAIL '+tag+(W?' @1024':' @390')+': never reached a live screen with a plan row on it'); await ctx.close(); continue }
   await p.waitForTimeout(250);
   const r=await p.evaluate(READ);
   if(r.none){ console.log('  FAIL '+tag+(W?' @1024':' @390')+': no plan row drawn, nothing measured'); await ctx.close(); continue }
   const opaque=r.bg&&r.bg!=="rgba(0, 0, 0, 0)"&&r.bg!=="transparent";
   const bad=!W&&(r.free<40||!opaque);
   if(bad)thin++; else clear++;
   console.log((bad?'  COST ':'  ok   ')+tag+(W?' @1024':' @390 ')+': row '+r.h+'px, bar '+r.barH+'px ('+r.barPos+
     '), mini to '+r.mini+', window '+r.win+' -> '+r.free+'px free; row position '+r.pos+', background '+
     (opaque?r.bg:'NONE (content scrolls through it)'));
   await ctx.close();
  }
 }
 await b.close();
 console.log((thin?'COST ':'CLEAR ')+thin+' of '+(thin+clear)+' phone readings leave under 40px free or have no background');
 process.exit(0);
})();
