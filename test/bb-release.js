/* The shot of a highlight leaves from the man who shoots it (28 December 2026, Ian on the trailer: "In college basketball you don't really get to see the shot go off"). He set off for his spot when the ball was passed to him, was
   metres short of it when the shot was due, and the ball went up from the corner without him: 14 of 48 baskets, up to ten metres. In the 3D view, over every made shot of the highlights of two games in each basketball:
     jump   the ball does not move more than a metre and a half between the picture before the shot and the first one of it
     man    and the man the record names is within a metre and a half of it
     node test/bb-release.js      DIST=dir      last line: MATCH or MISMATCH. Fails on round 182 */
const {chromium}=require('playwright'),path=require('path'),fs=require('fs'); const DIR=path.resolve(process.env.DIST||path.join(__dirname,'..','dist')); let bad=0;
(async()=>{ const src=fs.readFileSync(path.join(__dirname,'..','tools/measure/pair.js'),'utf8'), init=/addInitScript\(\(\)=>\{([\s\S]*?)localStorage\.setItem\('coach_view','3d'\)\}\);/.exec(src)[1];
for(const [pg,team,seeds] of [['basketball-coach.html','Duke',[3,8]],['basketball-coach-pro.html','Dallas',[2,3]]]){ const all=[];
 for(const sd of seeds){ const b=await chromium.launch({args:['--use-angle=metal']}), p=await b.newPage({viewport:{width:640,height:480}}); p.on('pageerror',e=>{ bad++; console.log('page error',e.message.slice(0,200)) });
  await p.addInitScript(new Function(init+"localStorage.setItem('coach_view','3d')")); await p.goto('file://'+path.resolve(DIR,pg));
  await p.evaluate(([t,s])=>{ for(let i=0;i<12;i++)__step(33); newDynasty(t,+s,'T'); S.title=false; S.guide=false; S.watchMode='always'; S.highlights='key'; S.watchSpeed='normal'; for(let i=0;i<8&&!live;i++)doAdvance(); render();
   window.__rows=[]; let pb=null,ps=0; const h0=hlStart; hlStart=function(){ pb=null; return h0.apply(this,arguments) }; const f0=m3Cam; m3Cam=function(w,T,dt,men,bl){ const sh=M3.show&&M3.show.hint&&M3.show.hint.shot?1:0; if(bl&&HL.cur&&HL.cur.W){ if(sh&&!ps&&pb){ const e=M3.evs.filter(e=>e.kind==='rel'&&e.shot).sort((a,b)=>b.t-a.t)[0], m=e&&men.find(q=>q.id===e.id&&q.w); __rows.push([Math.hypot(bl[0]-pb[0],bl[2]-pb[2]),m?Math.hypot(m.w[0]-bl[0],m.w[1]-bl[2]):null]) } ps=sh; pb=bl.slice() } return f0.apply(this,arguments) } },[team,sd]);
  for(let k=0;k<400;k++)if(await p.evaluate(()=>{ for(let i=0;i<90;i++){ __step(1000/30); if(live&&live.ask)answerLive(live.ask.dp.opts[0][0]) } return !live||live.done }))break;
  all.push(...await p.evaluate(()=>__rows)); await b.close() }
 for(const [k,nm] of [[0,'jump'],[1,'man ']]){ const v=all.map(r=>r[k]).filter(x=>x!=null), f=v.filter(x=>x>1.5).length, ok=v.length>=6&&!f; if(!ok)bad++; console.log(`${pg.padEnd(26)} ${nm} ${String(v.length).padStart(3)} shots, ${f} over 1.5 m, furthest ${Math.max(0,...v).toFixed(2)} m  ${ok?'ok':'BAD'}`) } }
console.log(bad?'MISMATCH':'MATCH'); process.exit(bad?1:0) })()
