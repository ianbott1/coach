/* The ball is in the hands when a man catches it and leaves from them when he shoots (31 December 2026, Ian: "play test games for how realistic the physics is"). In basketball's 3D view a rebound taken at 2.4 m was at 1.2 m
   a thirtieth of a second later, and every shot and free throw leapt 0.6 to 0.9 m up as it left the hand, because a ball in the hands is recorded on the floor. A minute of a watched game in each basketball, both on the page's own clock:
     change   the ball goes from nobody's to a man's, or from his to nobody's: it does not rise or fall more than 0.5 m in that picture (a shot at 15 m/s)
     hands    and in at least nine of ten it is within 0.6 m of a wrist
     node test/bb-hands.js      DIST=dir      last line: MATCH or MISMATCH. Fails on the build before it */
const {execFile}=require('child_process'),path=require('path'),fs=require('fs'),os=require('os'); const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist')), root=path.join(__dirname,'..'); let bad=0;
const one=(pg,team,seed)=>new Promise(res=>{ const d=fs.mkdtempSync(path.join(os.tmpdir(),'bbh-')); execFile('node',[path.join(root,'tools/measure/m3-capture.js'),pg,team,d,'60',seed],{cwd:root,env:{...process.env,DIST,SOFT:'1',NOPIC:'1'},timeout:240000},(e,so)=>{
  const f=path.join(d,'frames.jsonl'), F=fs.existsSync(f)?fs.readFileSync(f,'utf8').trim().split('\n').filter(Boolean).map(l=>JSON.parse(l)):[]; fs.rmSync(d,{recursive:true,force:true}); let n=0,leap=0,far=0,most=0;
  F.forEach((b,i)=>{ const a=F[i-1]; if(!a||!a.ball||!b.ball||a.ck!==b.ck||a.key!==b.key||a.cam!==b.cam||a.rp||b.rp||a.ask||b.ask||b.T-a.T>0.05||!!a.own===!!b.own||(b.hint||{}).cut)return; const o=b.own?b:a, m=o.men[o.own]; if(!m||!m.farm)return;
    n++; const dy=Math.abs(b.ball[1]-a.ball[1]); most=Math.max(most,dy); if(dy>0.5)leap++; if(Math.min(...m.farm.map(r=>Math.hypot(r[3]-o.ball[0],r[4]-o.ball[1],r[5]-o.ball[2])))>0.6)far++ });
  const ok=n>=12&&!leap&&far<=n*0.1; if(!ok)bad++; console.log(`${ok?'ok  ':'FAIL'} ${pg} ${team} ${seed}: ${n} catches and releases, ${leap} leapt (most ${most.toFixed(2)} m), ${far} away from the hands`); res() }) });
(async()=>{ await Promise.all([one('basketball-coach','Kansas','5'),one('basketball-coach-pro','Boston','5')]); console.log(bad?'MISMATCH':'MATCH') ; process.exit(bad?1:0) })();
