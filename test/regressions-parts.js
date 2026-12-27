/* test/regressions.js, every case in a process of its own. In one process the pages it opens are never freed, and on
   26 December 2026 a run spent an hour of its three and three quarters clearing memory without finishing.
     DIST=<dir> JOBS=6 node test/regressions-parts.js        last line: MATCH or MISMATCH, over all the cases
   The cases are cut from regressions.js itself at their numbered comments, so there is one copy of each. */
const fs=require('fs'), path=require('path'), {spawn}=require('child_process'), FILE=path.join(__dirname,'regressions.js');
const L=fs.readFileSync(FILE,'utf8').split('\n'), at=[]; L.forEach((l,i)=>{ if(/^\/\* \d+[a-z]?\. /.test(l))at.push(i) });
const end=L.findIndex(l=>/^\(async\(\)=>\{ await tabsCheck\(\); await slotCheck\(\);/.test(l)); if(end<0||at.length<80){ console.log('MISMATCH: regressions.js is not laid out as expected'); process.exit(1) }
const num=i=>L[at[i]].match(/^\/\* (\d+[a-z]?)\./)[1];
if(process.env.CASE!=null){ const i=+process.env.CASE, body=L.slice(at[i],i+1<at.length?at[i+1]:end), foot=L.slice(end); foot[0]="(async()=>{ if(typeof tabsCheck==='function')await tabsCheck(); if(typeof slotCheck==='function')await slotCheck();";
  const Module=require('module'), m=new Module(FILE,null); m.filename=FILE; m.paths=Module._nodeModulePaths(__dirname); m._compile(L.slice(0,at[0]).concat(body,foot).join('\n'),FILE) }
else{ const t0=Date.now(), J=+process.env.JOBS||6; let next=0, on=0, bad=0, checks=0, done=0; const broke=[], slow=[];
  const go=()=>{ while(on<J&&next<at.length){ const i=next++; on++; const s=Date.now(); let out=''; const c=spawn(process.execPath,['--max-old-space-size=4096',__filename],{env:Object.assign({},process.env,{CASE:String(i)})}); c.stdout.on('data',d=>out+=d); c.stderr.on('data',d=>out+=d);
      c.on('close',code=>{ on--; done++; const v=out.trim().split('\n').pop()||'', a=v.match(/^MATCH (\d+) checks/), b=v.match(/^MISMATCH (\d+) of (\d+) checks/); slow.push([Math.round((Date.now()-s)/1000),num(i)]);
        if(a)checks+=+a[1]; else if(b){ bad+=+b[1]; checks+=+b[2]; console.log(`case ${num(i)}: ${b[1]} of ${b[2]}\n`+out.split('\n').filter(l=>/^ {2}FAIL/.test(l)).join('\n')) } else { broke.push(num(i)); console.log(`case ${num(i)} gave no verdict (exit ${code}): `+out.slice(-600)) }
        if(done===at.length){ slow.sort((x,y)=>y[0]-x[0]); console.log(`  ${done} cases, ${Math.round((Date.now()-t0)/1000)} s; longest `+slow.slice(0,6).map(x=>`case ${x[1]} ${x[0]} s`).join(', ')); console.log(bad||broke.length?`MISMATCH ${bad} of ${checks} checks failed, ${broke.length} cases without a verdict`:`MATCH ${checks} checks: the reported cases hold`); process.exit(bad||broke.length?1:0) } else go() }) } }; go() }
