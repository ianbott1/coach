/* The pitcher panel on baseball's live card must not print a flat zero season line beside a day line that already
   has numbers in it. Ian, 17 December: "baseball's pitcher with 3 K in the game still showing 0 K on the season in
   the live text." Round 151 fixed exactly this contradiction on the BATTER (bsSeasonBat, "No at-bats before
   today") and left it standing on the man on the mound.

   The card is drawn on a canvas, so there is no markup to read: this wraps the drawing function and keeps the
   panel object it is handed, which is the same value the card paints.
     node test/bs-pitline.js        DIST=. for the published root      last line: MATCH or MISMATCH */
const {chromium,devices}=require('playwright'), path=require('path');
const DIST=process.env.DIST||'dist';
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({...devices['iPhone 13']}), p=await ctx.newPage();
 await p.goto('file://'+path.resolve(__dirname,'..',DIST,'baseball-coach-pro.html')); await p.waitForTimeout(400);
 await p.evaluate(()=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){}
   newDynasty('Seattle',5,'T'); S.title=false; S.guide=false; S.highlights='full'; S.watchSpeed='fast';
   /* bsCards is nested inside another function, so it cannot be wrapped from outside. The canvas can: every
      string the card paints goes through fillText, so this reads exactly what a player sees. */
   window.__seen=[];
   const C=CanvasRenderingContext2D.prototype, orig=C.fillText;
   C.fillText=function(t){ try{ if(typeof t==='string'&&t)window.__seen.push(t) }catch(e){} return orig.apply(this,arguments) };
   window.__wrapped=true;
   render() });

 let games=0;
 for(let gi=0; gi<2; gi++){
   for(let k=0;k<10;k++){ await p.evaluate(()=>doAdvance()); await p.waitForTimeout(140); if(await p.evaluate(()=>!!live&&!live.done))break }
   if(!await p.evaluate(()=>!!live&&!live.done))continue;
   games++;
   /* left to play at its own pace: pressed on every 4 ms, no card stays up long enough to be painted */
   const T0=Date.now(); while(Date.now()-T0<50000){ if(await p.evaluate(()=>{ if(!live||live.done)return 1; if(live.ask)answerLive(live.ask.dp.opts[0][0]); return 0 }))break; await p.waitForTimeout(60) }
   await p.evaluate(()=>{ if(typeof finishLive==='function')finishLive(); render() }); await p.waitForTimeout(250);
 }
 const seen=await p.evaluate(()=>window.__seen||[]);
 await b.close();
 if(!seen.length){ console.log('    nothing was painted on a canvas, NOTHING MEASURED'); console.log('MISMATCH nothing measured'); process.exit(1) }
 /* the contradiction Ian reported: a flat zero season line painted on the card at all. A pitcher who has pitched
    today always has innings today, so this line can only ever be wrong beside its own day line. */
 const flat=seen.filter(t=>/0\.00 ERA/.test(t)&&/0-0/.test(t));
 const kind=seen.filter(t=>/ERA/.test(t)||/No innings/.test(t)||/IP,/.test(t));
 console.log(`    ${games} games, ${seen.length} strings painted, ${kind.length} of them a pitcher's line`);
 const kinds={}; kind.forEach(t=>{ kinds[t]=(kinds[t]||0)+1 });
 Object.keys(kinds).slice(0,7).forEach(k=>console.log(`      ${kinds[k]} x  "${k}"`));
 /* a pass on no pitcher line is a pass on nothing, which is the trap this project's notes call vacuous: the
    first run of this file reported MATCH over 0 pitcher lines and 2276 painted strings. */
 if(!kind.length){ console.log('      no pitcher line was painted at all, so nothing was judged');
   console.log('MISMATCH NOTHING MEASURED: the card with the pitcher panel never came up'); process.exit(1) }
 console.log(flat.length?`MISMATCH the card paints a flat zero season line ${flat.length} times, beside a day line that has numbers`
                       :`MATCH no flat zero season line is painted (${kind.length} pitcher lines, ${games} games)`);
 process.exit(flat.length?1:0) })();
