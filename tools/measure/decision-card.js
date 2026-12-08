/* Round 141 release, step 5 follow-up: soccer's team page draws a "NEEDS A DECISION" card that the phone shot
   shows sliced by the fixed bottom action bar. The question an eye cannot answer: is it reachable, or is the
   page's own bottom padding short of the bar? Read on BOTH builds, the published root pages and dist/site, so a
   difference would be round 141's and a match is the state the release inherits. */
const {chromium,devices}=require('playwright'), path=require('path');
const DIRS=[['published',path.resolve(process.argv[2])],['new',path.resolve(process.argv[3])]];
(async()=>{ const b=await chromium.launch();
 for(const [label,dir] of DIRS){
  const ctx=await b.newContext({...devices['iPhone 13']}), p=await ctx.newPage();
  await p.goto('file://'+path.resolve(dir,'soccer-coach.html')); await p.waitForTimeout(600);
  await p.evaluate(()=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty('Arsenal',5,'T'); S.title=false; S.guide=false; view='team'; render() });
  await p.waitForTimeout(400);
  const r=await p.evaluate(async()=>{
    const bar=document.querySelector('.actionbar');
    const find=()=>{ let best=null; document.querySelectorAll('#app *').forEach(e=>{ const t=(e.textContent||'').trim();
      if(/^NEEDS A DECISION/i.test(t)&&t.length<400&&(!best||t.length<best.t.length))best={e,t} }); return best };
    const hit=find(); if(!hit)return {found:false};
    /* the card itself: the block that follows the label */
    const card=hit.e.nextElementSibling||hit.e;
    const at=()=>{ const B=bar.getBoundingClientRect(), C=card.getBoundingClientRect();
      return {barTop:Math.round(B.top), cardTop:Math.round(C.top), cardBottom:Math.round(C.bottom),
              hidden:Math.round(Math.max(0,C.bottom-B.top)), y:Math.round(window.scrollY)} };
    const before=at();
    window.scrollTo(0,document.body.scrollHeight); await new Promise(r=>setTimeout(r,300));
    const after=at();
    return {found:true, before, after, innerH:window.innerHeight,
            maxScroll:Math.round(document.documentElement.scrollHeight-window.innerHeight),
            padBottom:getComputedStyle(document.querySelector('#app')).paddingBottom};
  });
  console.log(label, JSON.stringify(r));
  await ctx.close();
 }
 await b.close();
})();
