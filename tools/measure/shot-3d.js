// usage: node w3.js page team [shots] [w] [h]  -> screenshots of the live canvas in 3D, with stats and errors
const {chromium}=require('/Users/ianbott/football-coach-new/node_modules/playwright');
const [,,pg,team,N='3',W='1280',H='860']=process.argv, OUT=process.env.OUT||'/private/tmp/claude-501/s/085514742691/scratchpad/m3', tag=process.env.TAG||'a';
(async()=>{const b=await chromium.launch({args:['--use-angle=metal']});const p=await b.newPage({viewport:{width:+W,height:+H},deviceScaleFactor:+W<600?2:1});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(/error|warn/.test(m.type()))errs.push(m.text().slice(0,300))});
 await p.addInitScript(()=>{ try{ localStorage.getItem('coach_view')||localStorage.setItem('coach_view','3d') }catch(e){} }); await p.goto('file:///Users/ianbott/football-coach-new/.claude/worktrees/match-3d/dist/'+pg+'.html');await p.waitForTimeout(700);
 await p.evaluate(t=>newDynasty(t,11,'T'),team);await p.waitForTimeout(400);
 for(let k=0;k<8;k++){await p.evaluate(()=>doAdvance());await p.waitForTimeout(300);if(await p.evaluate(()=>!!live&&!live.done))break}
 let n=0,seen=0;for(let i=0;i<160&&n<+N;i++){const r=await p.evaluate(()=>{if(!live||live.done)return 'done';if(live.ask){answerLive(live.ask.dp.opts[0][0]);return 'ask'}return HL&&HL.cv&&HL.cv.isConnected&&M3.stat.men?'draw':'none'});
  if(r==='done')break;
  if(r==='draw'&&++seen>4){await p.evaluate(()=>HL.cv.scrollIntoView({block:'center'}));await p.waitForTimeout(150);
   const el=await p.evaluateHandle(()=>HL.cv);await el.asElement().screenshot({path:`${OUT}/${tag}-${pg}-${n}.png`});n++;await p.waitForTimeout(+(process.env.GAP||1400))}
  await p.waitForTimeout(200)}
 const st=await p.evaluate(()=>{let ms=null;try{const g=M3.gl,px=new Uint8Array(4);const t0=performance.now();let k=0;while(performance.now()-t0<600){hlDraw(HL.cur||null,HL.t||0.5);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px);k++}ms=(performance.now()-t0)/k}catch(e){ms=String(e)}return{ok:M3.ok,err:M3.err,stat:M3.stat,ms,gl:M3.gl&&M3.gl.getError(),cv:M3.cv&&M3.cv.width+'x'+M3.cv.height}});
 console.log(pg,'shots',n,JSON.stringify(st),'errors',errs.length,errs[0]||'');await b.close()})();
