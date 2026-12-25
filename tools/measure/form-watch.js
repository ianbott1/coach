/* Does watching a match give your men better marks than simming it (form shapes development from engine 59.5)? One club's season twice on one seed: every match simmed, then every match played live with
   the first answer to every call. Mean mark of the club's men, and the spread of their form (sfm is against the club's own men, so the club's mean cannot move).
     ENGINE_NOW=59.5 DIST=<build> node tools/measure/form-watch.js <page> <team> [seed] [steps] */
const path=require('path'), {load}=require('../../test/harness.js'), DIST=path.resolve(process.env.DIST||'dist'), [,,f,t,seed='5',N='12']=process.argv;
function run(watch){ const A=load({file:path.join(DIST,f+'.html'),settable:['live'],expose:['SEA','S','live','ENGINE_V','newDynasty','doAdvance','answerLive','liveTick','skipLive','endLive','formMark','formAll','POS','NAMES','render']}); A.newDynasty(t,+seed,'T'); A.S.watchMode=watch?'always':'never'; let w=0;
  for(let i=0;i<+N&&A.SEA.phase!=='done';i++){ if(!watch){ A.SEA.advance(); continue }
    A.doAdvance(); let n=0; if(A.live){ w++; while(A.live&&!A.live.done&&n++<8000){ if(A.live.ask)A.answerLive(A.live.ask.dp.opts[0][0]); else A.liveTick() } if(A.live&&A.live.done){ A.live=null; A.render() } } }
  const M=[], F=A.formAll(A.SEA), z=[]; A.SEA.roster[t].forEach(p=>{ const m=p&&A.formMark(p); if(m)M.push([m[0],m[1]]); if(p&&F.has(p))z.push(F.get(p)) }); const g=M.reduce((s,m)=>s+m[1],0), m=a=>a.reduce((x,y)=>x+y,0)/a.length;
  return {w,step:A.SEA.step,men:M.length,mark:M.reduce((s,m)=>s+m[0]*m[1],0)/g,rec:A.SEA.rec[t].join('-'),fm:z.length?m(z):NaN,fs:z.length?Math.sqrt(m(z.map(v=>v*v))):NaN} }
const a=run(false), b=run(true), q=r=>`step ${r.step}, watched ${r.w}, record ${r.rec}, mark ${r.mark.toFixed(2)} (${r.men} men), form mean ${r.fm.toFixed(2)} spread ${r.fs.toFixed(2)}`; console.log(f.padEnd(21),'simmed:',q(a),'| watched:',q(b));
