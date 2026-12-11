/* round 147. The ONLY probe here that can see the claim I made in cccdf6f's message: that clearing live.ff
   BEFORE the playback and highlight decisions (99_app.js 338-340, which all test !live.ff) is what makes the
   goal SHOWN rather than merely stopped at. skip-goal.js scores the wrong placement 0 as well, and the node
   harness is blind to this entirely: hlCan() and pbOn() are both false there, so no stop of any kind sets
   live.hold and the in-harness version of this probe reported 0 of 14 while measuring nothing.

   So: a real Chromium, highlights on, and the match driven with nothing but Skip, the way Muse drove hers.
   At each stop the score rule causes, a goal clip must play or the score must be held for one (live.hold,
   round 66: "a goal was told before the ball went in"). Modelled on test/hl-suspense.js.
   Run it ALONE, not beside a tier or another browser test (CLAUDE.md).
     node tools/measure/skip-clip-br.js        last line: SKIPCLIPBR <shown> of <stops> goal-stops show the goal */
const {chromium}=require('playwright'), path=require('path');
const LG=process.env.LG||'soccer-coach', CLUB=process.env.CLUB||'Arsenal';
(async()=>{
  const b=await chromium.launch(), p=await b.newPage({viewport:{width:420,height:900}});
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+path.resolve(process.env.DIST||path.join(__dirname,'..','..','dist'),LG+'.html'));
  await p.waitForTimeout(500);
  const set=await p.evaluate(cl=>{ newDynasty(cl,3,'Clip'); S.watchMode='always'; S.watchSpeed='fast';
    S.highlights='key'; S.guide=false; for(let i=0;i<8&&!live;i++)doAdvance(); render();
    return {live:!!live, can:(typeof hlCan==='function')?!!hlCan():null} },CLUB);
  if(!set.live){ console.log('  FAIL no live match: measured nothing'); await b.close(); process.exit(1) }
  console.log('  highlights available in the browser (hlCan): '+set.can);
  let stops=0, shown=0, was=0, guard=0;
  const t0=Date.now();
  while(Date.now()-t0<220000 && guard++<400){
    const st=await p.evaluate(()=>{ if(!live)return {gone:1}; if(live.done)return {done:1};
      if(live.ask){ answerLive(live.ask.dp.opts[0][0]); return {ask:1} }
      skipLive(); if(!live)return {gone:1};
      return {ff:live.ffScore||0, done:!!live.done} });
    if(st.gone||st.done)break;
    if(st.ask)continue;
    if((st.ff||0)>was){                                  // the score rule stopped the skip here
      was=st.ff; stops++;
      let ok=false;
      for(let w=0;w<14;w++){                             // the clip starts on the page's own clock
        const s=await p.evaluate(()=>({hold:!!(live&&live.hold), cur:(typeof HL!=='undefined'&&HL.cur)?HL.cur.kind:null}));
        if(s.hold||s.cur==='goal'){ ok=true; break }
        await p.waitForTimeout(90);
      }
      if(ok)shown++;
    }
    await p.waitForTimeout(40);
  }
  console.log('  page errors: '+errs.length+(errs.length?('  first: '+errs[0]):''));
  console.log('  goal-stops: '+stops+', of which the goal is shown (held or a goal clip): '+shown);
  if(!stops)console.log('  FAIL no goal-stop happened: measured nothing');
  const ok=stops>0&&shown===stops&&!errs.length;
  console.log('SKIPCLIPBR '+shown+' of '+stops+' goal-stops show the goal'+(ok?'  ALL SHOWN':'  NOT ALL SHOWN'));
  await b.close(); process.exit(ok?0:1);
})();
