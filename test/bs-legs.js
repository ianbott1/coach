/* Baseball's men have legs, a foul ball is gone, and a pitch never stands still (26 December 2026). Two films of a pro match on their own clock:
   - nobody starts or stops harder than a man can (a runner going back to his base went from a stroll to a sprint, and from a sprint to nothing, in one picture);
   - and still everybody is where the play needs him: within a stride of his place whenever a throw or a hit is caught;
   - the ball never crosses the park in one picture (after a foul it went from the seats to the pitcher's hand), and on its way to the plate it moves in every picture.
     node test/bs-legs.js [dist folder]     last line: MATCH or MISMATCH */
const {execFile}=require('child_process'), fs=require('fs'), os=require('os'), path=require('path');
const dist=path.resolve(process.argv[2]||process.env.DIST||path.join(__dirname,'..','dist')), cap=path.join(__dirname,'..','tools','measure','m3-capture.js');
(async()=>{ let bad=0; const ok=(c,s)=>{ console.log((c?'  ok   ':'  FAIL ')+s); if(!c)bad++ }; let hard=[], jump=[], still=0, fly=0, fouls=0, men=0, live=0, off=[], far=[], gets=0;
  await Promise.all([['Boston','11'],['Seattle','5']].map(async([team,seed])=>{ const d=fs.mkdtempSync(path.join(os.tmpdir(),'legs-'));
    const o=await new Promise(r=>execFile(process.execPath,[cap,'baseball-coach-pro',team,d,'90',seed,'20'],{env:Object.assign({},process.env,{DIST:dist,NOPIC:'1'}),maxBuffer:1e8},(x,a,b)=>r((x?'ERR ':'')+a+b)));
    let F=[]; try{ F=fs.readFileSync(path.join(d,'frames.jsonl'),'utf8').trim().split('\n').map(s=>JSON.parse(s)) }catch(e){} fs.rmSync(d,{recursive:true,force:true}); if(F.length<1500){ ok(false,team+': not filmed '+o.slice(-200)); return }
    const V={}, P={}; /* P: when he was last in a set pose. The pitcher's and the batter's own spot is moved under them as they finish; their bodies do not jump */ for(let i=1;i<F.length;i++){ const f=F[i], p=F[i-1], dT=f.T-p.T; if(f.cam==='replay'||p.cam==='replay'||f.cam!==p.cam||!(dT>0.005&&dT<0.06)){ for(const k in V)delete V[k]; continue } live+=dT; for(const k in f.men)if(f.men[k].po)P[k]=f.T;
      if(f.ball&&p.ball){ const D=Math.hypot(f.ball[0]-p.ball[0],f.ball[2]-p.ball[2]); if(D>6)jump.push(`${team} ${i} ${D.toFixed(0)} m`); const a=p.hint.fly, b=f.hint.fly; if(a&&b&&a[0]>0.05&&b[0]<0.95&&b[0]>=a[0]){ fly++; if(D<0.3)still++ } if(f.hint.pitch&&Math.hypot(f.ball[0],f.ball[2])>25&&Math.hypot(p.ball[0],p.ball[2])<=25)fouls++ }
      for(const k in f.men){ const m=f.men[k], q=p.men[k]; if(!q||m.ex||f.T-(P[k]||0)<2.5){ delete V[k]; continue } men++; const v=[(m.x-q.x)/dT,(m.z-q.z)/dT], h=V[k]=V[k]||[]; h.push(v); if(h.length>7)h.shift(); if(h.length===7&&F[i+1]&&F[i+1].men[k]){ /* the last picture before a cut is not a stop */ const c=Math.hypot(h[6][0]-h[0][0],h[6][1]-h[0][1])/(dT*6); if(c>16&&!hard.some(z=>z.k===team+k&&i-z.i<30))hard.push({k:team+k,i,c}) } }
      f.ev.forEach(e=>{ if(e[0]==='get'&&!f.hint.pitch){ const m=f.men[e[1]]; if(m&&m.of!=null){ gets++; Object.keys(f.men).forEach(k=>{ const n=f.men[k]; if(n.of!=null&&!n.ex&&!f.ev.some(z=>z[0]==='slide'&&z[1]===k)&&f.T-(P[k]||0)>=2.5){ off.push(n.of); if(n.of>1)far.push(`${team} ${i} ${k} ${n.of}`) } }) } } }) } }));
  off.sort((a,b)=>a-b); const q=x=>off.length?off[Math.floor((off.length-1)*x)]:9;
  ok(men>20000&&fly>150&&fouls>=4&&gets>=8,`looked at ${men} men, ${fly} pictures of pitches on their way, ${fouls} fouls and ${gets} catches in the field`);
  ok(hard.length<=6,`starts and stops harder than a man can: ${hard.length} in ${(live/60).toFixed(1)} minutes (at most 6)`+(hard.length?' '+hard.slice(0,4).map(z=>z.k+' '+z.i+' '+z.c.toFixed(0)).join(', '):''));
  ok(q(0.95)<0.6&&q(1)<2,`when a ball is caught in the field, men are ${q(0.5).toFixed(2)} m from their places in the middle, ${q(0.95).toFixed(2)} at 95 in 100, ${q(1).toFixed(2)} at the most (0.6, 2) ${far.slice(0,4).join(', ')}`);
  ok(!jump.length,`the ball never crosses the park in one picture: ${jump.length} ${jump.slice(0,3).join(', ')}`); ok(still<=fly*0.01,`a pitch never stands still: ${still} of ${fly}`);
  console.log(bad?'MISMATCH '+bad:"MATCH baseball's men have legs"); process.exit(bad?1:0) })();
