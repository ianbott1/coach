/* round 173: a highlight's batter card must not know how the at-bat ends. The cards were filled as the clip was made, when
   the whole inning was already in the log, so a man stepping in read "1 for 1, HR" and then hit it. Every home run clip
   of several games: read from the clips the page itself queues: the home runs on the card against the ones he had hit before it, counted here from the log by the
   score the clip says it made (the clip's own rule isn't used). Fails on the published build.
     node test/bs-cards.js [dist]      last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||path.join(__dirname,'..','dist');
(async()=>{ const b=await chromium.launch(), p=await b.newPage(), errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+path.resolve(DIST,'baseball-coach-pro.html')); await p.waitForTimeout(300); let n=0, bad=0, second=0; const ex=[];
  for(const [team,seed] of [['Seattle',11],['Houston',7],['Boston',21],['LA Dodgers',5]]){
    const r=await p.evaluate(([t,sd])=>{ newDynasty(t,sd,'T'); S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='rapid'; const out=[];
      for(let g=0;g<6;g++){ for(let i=0;i<8&&!live;i++)doAdvance(); let k=0;
        while(live&&!live.done&&k++<400){ if(live.ask){ answerLive(live.ask.dp.opts[0][0]); continue } if(live.timer){ clearTimeout(live.timer); live.timer=null } const n0=live.drives.length; HL.cur=null; HL.clips=[]; liveTick(); const made=[HL.cur].concat(HL.clips||[]).filter(Boolean); if(live&&live.timer){ clearTimeout(live.timer); live.timer=null }
          if(!live||live.drives.length===n0)continue; const d=live.drives[live.drives.length-1], before=[]; live.drives.forEach(x=>(x.pl||[]).forEach(q=>before.push(q)));
          made.forEach(c=>{ if(c.kind!=='hr'||!c.after||!c.panels)return; const nm=c.e.nm, i=before.findIndex(q=>q.o==='hr'&&q.nm===nm&&q.h===c.after[0]&&q.a===c.after[1]); if(i<0)return;
            const had=before.slice(0,i).filter(q=>q.nm===nm&&q.o==='hr'&&q.s===before[i].s).length, m=/(?:(\d+) )?HR/.exec(c.panels.bat.day); out.push([nm,had,m?+(m[1]||1):0,c.panels.bat.day]) }) }
        live=null; doAdvance() }
      return out },[team,seed]);
    r.forEach(([nm,had,card,day])=>{ n++; if(had)second++; if(had!==card){ bad++; if(ex.length<4)ex.push(`${nm} had ${had}, card "${day}"`) } }) }
  await b.close(); const ok=(c,m)=>{ console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++ };
  ok(n>=20,`${n} home run clips read, ${second} of them by a man who already had one that day`); ok(!ex.length,`the card never counts the home run it's about to show${ex.length?': '+ex.join('; '):''}`); ok(!errs.length,'no page errors'+(errs[0]?': '+errs[0]:''));
  console.log(bad?'MISMATCH a highlight card gives the at-bat away':'MATCH a highlight card knows only what came before'); process.exit(bad?1:0) })();
