/* The live screen agrees with itself (31 December 2026, Muse: "one clock, one score, everywhere"): in soccer and hockey, on key moments, the panel's goals and the play by play's score are the header's at every fifth of a second
   of a whole match.  About a minute.   DIST=<folder> node test/live-now.js      last line: MATCH or MISMATCH.   The live build of 30 December fails it: hockey 16 seconds of a match, soccer 5. */
const {chromium}=require('playwright'), path=require('path'), fs=require('fs'), DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
const look=fs.readFileSync(path.join(__dirname,'..','tools','measure','look.js'),'utf8'), init=look.slice(look.indexOf('await p.addInitScript('),look.indexOf('await p.goto(')).replace("'coach_view','soft'","'coach_view','flat'");   /* the page on its own clock, nothing painted */
if(!/__step/.test(init)||!/'flat'/.test(init)){ console.log('MISMATCH the clock was not found in look.js'); process.exit(1) }
(async()=>{ let bad=0; const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  await Promise.all([['hockey-coach-pro','Boston'],['soccer-coach','Arsenal']].map(async([pg,team])=>{ const p=await b.newPage({viewport:{width:640,height:760}}), errs=[]; p.on('pageerror',e=>errs.push(e.message));
    await (new (Object.getPrototypeOf(async function(){}).constructor)('p',init))(p); await p.goto('file://'+path.join(DIST,pg+'.html')); await p.evaluate(()=>{ window.__nd=0; for(let i=0;i<12;i++)__step(33) });
    const R=await p.evaluate(t=>{ newDynasty(t,5,'T'); S.title=false; S.guide=false; S.watchMode='always'; S.highlights='key'; S.watchSpeed='normal'; render(); for(let k=0;k<12&&!live;k++){ doAdvance(); __step(200) } if(!live)return null;
      const T=s=>{ const e=document.querySelector(s); return e?e.innerText.replace(/\s+/g,' ').trim():'' }, N={looks:0,goals:0,panel:0,plays:0,panelOff:0,playsOff:0,eg:''}; let last='';
      for(let i=0;i<30*3000&&live&&!live.done;i++){ if(live.ask)answerLive(live.ask.dp.opts[0][0]); __step(1000/30); if(i%6)continue; const hd=[...document.querySelectorAll('.wtop .wn')].map(e=>e.innerText.trim()).join('-'); if(!hd)continue; N.looks++; if(hd!==last){ N.goals++; last=hd }
        const st=/(?:Goals) (\d+) (\d+)/.exec(T('details.livestats .lsbox')||T('details.livestats')), pl=T('.plays .pscore').replace('\u2013','-'); if(st){ N.panel++; if(st[1]+'-'+st[2]!==hd){ N.panelOff++; N.eg=N.eg||'header '+hd+', panel '+st[1]+'-'+st[2] } } if(pl){ N.plays++; if(pl!==hd){ N.playsOff++; N.eg=N.eg||'header '+hd+', plays '+pl } } }
      return N },team);
    const ok=R&&!errs.length&&R.goals>=3&&R.panel>50&&R.plays>50&&R.panelOff<=2&&R.playsOff<=2; if(!ok)bad++; console.log((ok?'ok   ':'FAIL ')+pg+' '+JSON.stringify(R)+(errs[0]||'')) }));
  await b.close(); console.log(bad?'MISMATCH '+bad:'MATCH'); process.exit(bad?1:0) })();
