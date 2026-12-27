/* The 3D match: do men who meet really touch? Films football and hockey (numbers only) and reads the bodies.
   DIST=<dir> node test/touch3d.js [fb|hk]
   Fails on round 180: a hand on the man in 2 tackles of 7, an arm or leg through another man's trunk in 19.7% of pictures,
   and a hockey player's own hand inside his chest about 220 times a minute. */
const {spawn,execFileSync}=require('child_process'), fs=require('fs'), os=require('os'), path=require('path');
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist')), M=path.join(__dirname,'..','tools','measure'), tmp=fs.mkdtempSync(path.join(os.tmpdir(),'touch3d-')), only=process.argv[2];
const RUNS=[['fb','football-coach-pro','Philadelphia',50,3,60],['fb','football-coach-pro','Denver',50,5,60],['hk','hockey-coach-pro','Montreal',30,8,10]].filter(r=>!only||r[0]===only);
let bad=0; const ok=(c,m)=>{ console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++ }, read=(t,...a)=>execFileSync('node',[path.join(M,t),...a],{encoding:'utf8'});
const film=([k,pg,tm,sec,seed,skip],i)=>new Promise(res=>{ const d=path.join(tmp,String(i)); let o=''; const c=spawn('node',[path.join(M,'m3-capture.js'),pg,tm,d,sec,seed,skip].map(String),{env:{...process.env,DIST,NOPIC:'1'}}); c.stdout.on('data',b=>o+=b); c.stderr.on('data',b=>o+=b); c.on('close',()=>res({k,d,tm,line:o.trim().split('\n').pop()})) });
(async()=>{ const R=await Promise.all(RUNS.map(film)), hits=r=>{ const m=/(\d+) hits \| the two men meet in (\d+).*?hold of him in (\d+)/.exec(read('m3-hits.js',r.d))||[0,0,0,0]; return m.slice(1).map(Number) }, limb=r=>+(/a limb through a trunk ([\d.]+)%/.exec(read('m3-contact.js',r.d))||[0,99])[1];
  R.forEach(r=>{ console.log('  '+r.line); ok(/, 0 without 3D/.test(r.line)&&/page errors 0/.test(r.line),r.tm+': every picture in 3D, no page errors') });
  const F=R.filter(r=>r.k==='fb'), H=R.filter(r=>r.k==='hk');
  if(F.length){ const t=F.map(hits).reduce((a,b)=>a.map((v,i)=>v+b[i])), l=F.map(limb), avg=l.reduce((a,b)=>a+b)/l.length; ok(t[0]>=3,`tackles seen: ${t[0]} (at least 3)`); ok(t[0]&&t[1]/t[0]>=0.8,`the tackler reaches the man in ${t[1]} of ${t[0]}`); ok(t[0]&&t[2]/t[0]>=0.7,`and has a hand on him in ${t[2]}`); ok(avg<=14,`football: an arm or leg through a trunk in ${l.join(' and ')}% of pictures (at most 14 on average)`) }
  if(H.length){ const r=H[0], J=read('m3-judge.js','hockey',r.d), h=+(/a hand inside the chest\s+\(([\d.]+) a minute/.exec(J)||[0,0])[1], t=hits(r); ok(/of man-time/.test(J),'hockey: the judge read the film'); ok(h<=20,`hockey: a hand inside the chest ${h} a minute (at most 20)`); ok(t[0]>=1&&t[1]===t[0],`hockey: the hitter reaches the man in ${t[1]} of ${t[0]} checks`) }
  fs.rmSync(tmp,{recursive:true,force:true}); console.log(bad?`MISMATCH ${bad}`:'MATCH men who meet touch each other'); process.exit(bad?1:0) })();
