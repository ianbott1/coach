/* the title screen's build stamp, which the phone shots cannot capture (it sits below the fold at 390px) */
const {chromium}=require('playwright'), path=require('path'), fs=require('fs');
const DIR=path.resolve(process.argv[2]||'dist/site');
const V=JSON.parse(fs.readFileSync(path.join(DIR,'version.json'),'utf8'));
(async()=>{ const b=await chromium.launch(); let bad=0;
 for(const f of Object.keys(V).filter(k=>/\.html$/.test(k))){ const p=await b.newPage({viewport:{width:1280,height:900}});
  await p.goto('file://'+path.resolve(DIR,f)); await p.waitForTimeout(500);
  const txt=await p.evaluate(()=>document.body.innerText);
  const shown=txt.toLowerCase().includes(V[f].toLowerCase());  /* the screen uppercases it */
  console.log(`${shown?'  ok  ':'  MISS'} ${f}: ${V[f]} ${shown?'on the title screen':'NOT shown; title text tail: '+JSON.stringify(txt.slice(-160))}`);
  if(!shown)bad++; await p.close() }
 await b.close(); console.log(bad?`MISMATCH ${bad}`:'MATCH every title screen shows its own build stamp'); process.exit(bad?1:0) })();
