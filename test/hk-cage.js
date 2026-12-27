/* The goal is a thing of steel (27 December 2026): nobody skates through the cage, a puck that is no goal goes round it, and a goal still ends in the
   net and moves it. Two watched games, read off what the 3D view draws (tools/measure/m3-capture.js, no pictures).
     DIST=<dir> node test/hk-cage.js */
const {spawn}=require('child_process'), fs=require('fs'), os=require('os'), path=require('path');
const cap=path.join(__dirname,'..','tools','measure','m3-capture.js'), dir=fs.mkdtempSync(path.join(os.tmpdir(),'cage-')), GL=0.41*60.96, HW=0.036*25.9;
const run=(team,seed,secs,speed)=>new Promise(r=>{ const out=path.join(dir,team); spawn(process.execPath,[cap,'hockey-coach-pro',team,out,String(secs),String(seed)],{env:Object.assign({},process.env,{NOPIC:'1',SPEED:speed,DBG:'M3.net?1:0'}),stdio:['ignore','ignore','inherit']}).on('close',()=>r(fs.readFileSync(path.join(out,'frames.jsonl'),'utf8').trim().split('\n').map(l=>JSON.parse(l)))) });
let bad=0; const ok=(c,m)=>{ console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++ };
(async()=>{ const [A,B]=await Promise.all([run('Edmonton',7,60,'normal'),run('Colorado',9,46,'fast')]);
  const inn=(x,z,a,b,w)=>{ const o=Math.abs(x)-GL; return o>a&&o<b&&Math.abs(z)<w };
  ok(A.length>1500&&B.length>1200,`the games were watched (${A.length} and ${B.length} pictures)`);
  let men=0, behind=0; [A,B].forEach(R=>R.forEach(r=>{ let n=0; Object.entries(r.men).forEach(([k,m])=>{ if(!/^#/.test(k))return; if(inn(m.x,m.z,0.12,0.95,HW-0.05))n=1; if(inn(m.x,m.z,1,3,3))behind++ }); men+=n }));
  ok(behind>50,`men were about behind the net (${behind} man-pictures)`); ok(men<=1,`pictures with a skater inside a cage: ${men}`);
  /* a goal: the lamp comes on. What is inside a net within two seconds of one is that goal */
  const goals=[]; [A,B].forEach(R=>{ let on=0; R.forEach((r,i)=>{ const l=r.hint&&r.hint.lamp; if(l&&!on)goals.push([R,i]); on=l }) });
  ok(goals.length>=3,`goals watched: ${goals.length}`);
  goals.forEach(([R,i],n)=>{ const W=R.slice(Math.max(0,i-20),i+30), d=Math.max(...W.filter(r=>r.ball&&Math.abs(r.ball[2])<1.1).map(r=>Math.abs(r.ball[0])-GL)); ok(d>0.55&&d<1.1,`goal ${n+1}: the puck ends ${d.toFixed(2)} m over the line`); ok(W.some(r=>r.dbg===1),`goal ${n+1}: the net moves`) });
  let puck=0; [A,B].forEach(R=>R.forEach((r,i)=>{ if(!r.ball||r.ball[1]>1.2||!inn(r.ball[0],r.ball[2],0.1,0.9,HW))return; if(goals.some(([Q,j])=>Q===R&&i>j-60&&i<j+400))return; puck++ }));
  ok(puck<=3,`pictures with a puck in a cage and no goal: ${puck}`);
  console.log(bad?`MISMATCH ${bad}`:'MATCH the goal is solid, and goals go in'); process.exit(bad?1:0) })();
