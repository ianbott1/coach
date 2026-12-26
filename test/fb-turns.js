/* Footballers turn and run, and the 3D picture keeps one pace (26 December 2026). Two films of a pro match on their own clock, a stretch of drives and a run of punts:
   - men moving faster than 4 m/s with their bodies more than 70 degrees off the way they go, for a fifth of a second or longer. A man used to back up until he was too fast for it, and only then turned round;
   - the picture's own clock against real time, from one picture to the next. After every cut it ran at three quarters for 2.2 seconds and then jumped to full speed, with every man on the field;
   - two men who take hold of each other are not dragged together: no man gains more than 5 m/s in the quarter second after he takes hold.
     node test/fb-turns.js [dist folder]     needs a real graphics card; last line: MATCH or MISMATCH */
const {execFile}=require('child_process'), fs=require('fs'), os=require('os'), path=require('path');
const dist=path.resolve(process.argv[2]||process.env.DIST||path.join(__dirname,'..','dist')), cap=path.join(__dirname,'..','tools','measure','m3-capture.js'), w=a=>Math.atan2(Math.sin(a),Math.cos(a));
(async()=>{ let bad=0; const ok=(c,s)=>{ console.log((c?'  ok   ':'  FAIL ')+s); if(!c)bad++ };
  for(const [name,only,secs] of [['drives','',80],['punts','punt',40]]){ const d=fs.mkdtempSync(path.join(os.tmpdir(),'turn-'));
    const o=await new Promise(r=>execFile(process.execPath,[cap,'football-coach-pro','Denver',d,String(secs),'11','20'],{env:Object.assign({},process.env,{DIST:dist,ONLY:only}),maxBuffer:1e8},(x,a,b)=>r((x?'ERR ':'')+a+b)));
    let F=[]; try{ F=fs.readFileSync(path.join(d,'frames.jsonl'),'utf8').trim().split('\n').map(s=>JSON.parse(s)) }catch(e){} fs.rmSync(d,{recursive:true,force:true}); if(F.length<600){ ok(false,name+': not filmed '+o.slice(-200)); continue }
    const run={}, hist={}, L=[]; let men=0, live=0, jump=0, at=0, rate=null, n=0, slow=1, drag=0, who='';
    for(let i=1;i<F.length;i++){ const f=F[i], p=F[i-1], dT=f.T-p.T, same=f.cam!=='replay'&&f.cam!=='party'&&dT>0.001&&dT<0.06; if(!same){ rate=null; for(const k in run)run[k]=0; for(const k in hist)delete hist[k]; continue } live+=dT; const r=dT/f.dt; if(f.dt<0.03){ rate=null; continue } if(rate!=null){ n++; slow=Math.min(slow,r); if(r-rate>jump){ jump=r-rate; at=i } } rate=r;
      for(const k in f.men){ const m=f.men[k], q=p.men[k]; if(!q||m.ex)continue; men++; const vx=(m.x-q.x)/dT, vz=(m.z-q.z)/dT, v=Math.hypot(vx,vz); const H=hist[k]=hist[k]||{v:[],on:-99,was:0,lc:''}, on=m.lc&&m.lc[0]==='b'; if(on&&H.lc!==m.lc){ H.on=i; H.was=Math.max(0,...H.v) } H.lc=on?m.lc:''; if(on&&i-H.on<8&&v-H.was>drag){ drag=v-H.was; who=k+' picture '+i } H.v.push(v); if(H.v.length>6)H.v.shift(); if(v>4&&v<14&&Math.abs(w(Math.atan2(vz,vx)-m.a))>1.22){ run[k]=(run[k]||0)+1; if(run[k]===6)L.push(k+' '+i) } else run[k]=0 } }
    const pm=L.length/(live/60); ok(men>5000&&n>500,`${name}: ${n} pictures and ${men} men looked at`);
    ok(pm<=(9),`${name}: ${L.length} runs sideways or backwards at speed, ${pm.toFixed(1)} a minute of play (at most 9)`);
    ok(jump<=0.1,`${name}: the clock never jumps: most ${(jump*100).toFixed(0)}% from one picture to the next (at picture ${at}); slowest ${(slow*100).toFixed(0)}%`);
    ok(drag<=5,`${name}: nobody is dragged into a block: the most a man speeds up as he takes hold is ${drag.toFixed(1)} m/s (${who})`) }
  console.log(bad?'MISMATCH '+bad:'MATCH footballers turn and run, and the picture keeps its pace'); process.exit(bad?1:0) })();
