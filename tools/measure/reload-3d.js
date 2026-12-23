/* Round 174: a match being watched in 3D, the plan changed by its own buttons in the middle, the page closed, the career
   opened from the title by a click, "Back to the game" pressed: the same stretch, score and plan, a picture drawing, and the
   final score the match would have had.  node tools/measure/reload-3d.js <page.html> <team> */
const {chromium}=require('playwright');(async()=>{const [,,file,team]=process.argv;const b=await chromium.launch({args:['--use-angle=metal']}),p=await (await b.newContext({viewport:{width:1100,height:900}})).newPage();const er=[];p.on('pageerror',e=>er.push(e.message.slice(0,160)));
await p.addInitScript(()=>{try{localStorage.setItem('coach_view','3d');localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){}});await p.goto('file://'+require('path').resolve(file));await p.waitForTimeout(400);
await p.evaluate(t=>{newDynasty(t,7,'T');S.title=false;S.watchMode='always';S.watchSpeed='normal';S.highlights='full';S.guide=false;let g=0;while((!live||live.done)&&g++<20)doAdvance();render()},team);
const opt=()=>p.evaluate(()=>{if(M3.op)m3OpSkip();if(live&&live.ask)answerLive(live.ask.dp.opts[0][0])});
/* on to the third stretch, then watch it */
for(let k=0;k<400&&await p.evaluate(()=>live.drives.length<3);k++){await opt();await p.evaluate(()=>{if(!live.ask)liveTick()})}
await p.waitForTimeout(1500);await opt();
const pick=await p.evaluate(()=>{const c=livePlanNow();const x=[...document.querySelectorAll('[data-midplan]')].map(e=>e.dataset.midplan).find(k=>k!==c);return {c,x}});
await p.evaluate(k=>document.querySelector(`[data-midplan="${k}"]`).click(),pick.x);await p.waitForTimeout(500);await p.evaluate(k=>{const e=document.querySelector(`[data-midplan="${k}"]`);if(e&&livePlanNow()!==k)e.click()},pick.x);await p.waitForTimeout(2500);
const st=()=>p.evaluate(()=>live?{n:live.drives.length,sc:[live.eng.h,live.eng.a],plan:livePlanNow(),ask:!!live.ask}:null);
const finish=()=>p.evaluate(async()=>{let k=0;while(live&&!live.done&&k++<9000){if(live.timer)clearTimeout(live.timer);if(live.ask)answerLive(live.ask.dp.opts[0][0]);else{live.paused=false;live.hlStop=false;liveTick()}if(k%50===0)await new Promise(r=>setTimeout(r,0))}return live?[live.eng.h,live.eng.a]:null});
await p.waitForTimeout(700);const a=await st();await p.reload();await p.waitForTimeout(900);await p.locator('.slot,button,[role=button]').filter({hasText:/slot 1/i}).first().click();await p.waitForTimeout(900);
const lab=await p.evaluate(()=>{const e=[...document.querySelectorAll('#adv,#adv2')].find(e=>e.offsetParent);const t=e?e.innerText.replace(/\s+/g,' ').trim():null;if(e)e.click();return t});await p.waitForTimeout(2500);
const c=await st(),f0=await p.evaluate(()=>M3.fr);await p.waitForTimeout(1200);const f1=await p.evaluate(()=>M3.fr);const run=await p.evaluate(()=>({paused:!!live.paused,t:!!live.timer,ask:!!live.ask}));const end1=await finish();
/* the same match unbroken: the same career again after a reload, the plan changed at the same stretch */
await p.reload();await p.waitForTimeout(700);const end0=await p.evaluate(async([t,n,k])=>{newDynasty(t,7,'T');S.watchMode='always';S.highlights='off';S.guide=false;let g=0;while((!live||live.done)&&g++<20)doAdvance();let i=0,d=0;while(live&&!live.done&&i++<9000){if(live.timer)clearTimeout(live.timer);if(live.ask)answerLive(live.ask.dp.opts[0][0]);else{if(!d&&live.drives.length>=n){d=1;PLAN_ARM=null;const f=window.livePlanSet||null;live.pm=live.pm||[];document.querySelector(`[data-midplan="${k}"]`)&&(document.querySelector(`[data-midplan="${k}"]`).click(),PLAN_ARM&&(PLAN_ARM.at=0),livePlanNow()!==k&&document.querySelector(`[data-midplan="${k}"]`).click());if(live.timer)clearTimeout(live.timer);if(livePlanNow()!==k)return 'no plan '+livePlanNow()}liveTick()}}return [live.eng.h,live.eng.a]},[team,a.n,pick.x]);
const same=c&&c.n>=a.n&&c.n<=a.n+1&&c.plan===a.plan&&a.plan===pick.x&&f1>f0;
console.log(file.split('/').pop(),JSON.stringify({plan:pick,left:a,button:lab,back:c,frames:f1-f0,run,end:end1,unbroken:end0}),same&&!er.length?(JSON.stringify(end0)===JSON.stringify(end1)?'OK':'<<< another final score'):'<<< WRONG',er.length?er:'');await b.close()})()
