/* Hockey overtime is drawn three-on-three (round 107, Instinct: overtime announced three-on-three, the rink drew five a
   side). The first career (from seed 6 up) whose first game goes to overtime; every frame drawn there counts its men.
   (Round 125: seed 6's first game went to overtime until the real league's rosters came in, engine 37: it looks now.)
     node test/hk-ot.js [distDir]      last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
(async()=>{ const b=await chromium.launch(); const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+path.resolve(process.argv[2]||path.join(__dirname,'..','dist'),'hockey-coach-pro.html')); await p.waitForTimeout(300);
 const setup=()=>{ window.__dots=0; window.__frames=[]; const o=hlDot; hlDot=function(){ window.__dots++; return o.apply(this,arguments) }; const raf=window.requestAnimationFrame; window.requestAnimationFrame=function(cb){ return raf(t=>{ window.__dots=0; cb(t); const lab=((document.querySelector('.wlabel')||{}).textContent||''); if(window.__dots)window.__frames.push([/OT|overtime/i.test(lab)?1:0,window.__dots]); if(window.__frames.length>4000)window.__frames.shift() }) };
   window.__start=sd=>{ window.__frames=[]; newDynasty('Florida',sd,'T'); S.title=false; S.guide=false; S.watchSpeed='rapid'; S.highlights='full'; render(); for(let k=0;k<3&&!live;k++)doAdvance() } }; await p.evaluate(setup);
 let seed=6;
 for(;seed<26;seed++){
   // the game's result first, from its engine (no watching): only a game that goes to overtime is watched
   await p.reload(); await p.waitForTimeout(300); await p.evaluate(setup);   // a fresh page each try: one career's state carried into the next and its prediction missed
   const ot=await p.evaluate(sd=>{ __start(sd); if(!live)return false; const e=makeLiveGame(new RNG(liveSeed(live.step)),...live.args); let g=0,r; while(g++<4000){ r=e.next(); if(r.done)break; if(r.ask)e.reply(r.ask.opts[0][0]) } return !!(r&&(r.drives||[]).some(d=>d.ot||d.so)) },seed);   // answered as the watched game is (the first option)
   if(ot)break }
 await p.reload(); await p.waitForTimeout(300); await p.evaluate(setup);
 await p.evaluate(sd=>__start(sd),seed);
 for(let i=0;i<40000;i++){ await p.waitForTimeout(40); const e=await p.evaluate(()=>{ if(!live||live.done)return 1; if(live.ask)answerLive(live.ask.dp.opts[0][0]); return 0 }); if(e)break }
 console.log(`  (seed ${seed})`);
 const r=await p.evaluate(()=>{ const ot=__frames.filter(f=>f[0]).map(f=>f[1]), reg=__frames.filter(f=>!f[0]).map(f=>f[1]); const h=a=>{ const o={}; a.forEach(x=>o[x]=(o[x]||0)+1); return o }; return {ot:h(ot), reg:h(reg.slice(-500))} });
  const ks=Object.keys(r.ot).map(Number), over=ks.filter(k=>k>9).reduce((t,k)=>t+r.ot[k],0), ok=ks.length>0&&ks.some(k=>k<=9)&&over<=2&&!errs.length;   /* round 125: the label turns to OT a frame before the rink does (one frame of 350 still five a side): two allowed */ console.log(`${ok?'  ok  ':'  FAIL'} men drawn a frame in overtime: ${JSON.stringify(r.ot)}; in regulation: ${JSON.stringify(r.reg)} ${errs[0]||''}`); await b.close(); console.log(ok?'MATCH overtime is three-on-three':'MISMATCH'); process.exit(ok?0:1) })();
