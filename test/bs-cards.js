/* round 173: a highlight's batter card must not know how the at-bat ends. The cards were filled as the clip was made, when
   the whole inning was already in the log, so a man stepping in read "1 for 1, HR" and then hit it. Every home run
   and run-scoring hit clip of several games, batter and pitcher: read from the clips the page itself queues: the home runs on the card against the ones he had hit before it, counted here from the log by the
   score the clip says it made (the clip's own rule isn't used). Fails on the published build.
     node test/bs-cards.js [dist]      last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||path.join(__dirname,'..','dist');
(async()=>{ const b=await chromium.launch(), p=await b.newPage(), errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+path.resolve(DIST,'baseball-coach-pro.html')); await p.waitForTimeout(300); let n=0, bad=0, second=0, hits=0, pits=0; const ex=[], exB=[], exP=[];
  for(const [team,seed] of [['Seattle',11],['Houston',7],['Boston',21],['LA Dodgers',5]]){
    const r=await p.evaluate(([t,sd])=>{ newDynasty(t,sd,'T'); S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='rapid'; const out=[];
      for(let g=0;g<6;g++){ for(let i=0;i<8&&!live;i++)doAdvance(); let k=0;
        while(live&&!live.done&&k++<400){ if(live.ask){ answerLive(live.ask.dp.opts[0][0]); continue } if(live.timer){ clearTimeout(live.timer); live.timer=null } const n0=live.drives.length; HL.cur=null; HL.clips=[]; liveTick(); const made=[HL.cur].concat(HL.clips||[]).filter(Boolean); if(live&&live.timer){ clearTimeout(live.timer); live.timer=null }
          if(!live||live.drives.length===n0)continue; const d=live.drives[live.drives.length-1], before=[]; live.drives.forEach(x=>(x.pl||[]).forEach(q=>before.push(q)));
          made.forEach(c=>{ if((c.kind!=='hr'&&c.kind!=='hit')||!c.after||!c.panels||!c.e.nm)return; const nm=c.e.nm, i=before.findIndex(q=>(q.o==='hr')===(c.kind==='hr')&&(q.runs||0)>0&&q.nm===nm&&q.h===c.after[0]&&q.a===c.after[1]); if(i<0)return;
            const Q=before[i], B4=before.slice(0,i).filter(q=>q.t==='pa'&&q.s===Q.s), had=B4.filter(q=>q.nm===nm&&q.o==='hr').length, HIT=/^(s1|s2|s3|hr)$/, mine=B4.filter(q=>q.nm===nm), ab=mine.filter(q=>q.o!=='bb'&&q.o!=='hbp'&&!q.sf).length, h=mine.filter(q=>HIT.test(q.o)).length,
              his=B4.filter(q=>q.p===Q.p), want=his.length?`${his.filter(q=>q.o==='k').length} K, ${his.filter(q=>HIT.test(q.o)).length} H, ${his.reduce((t,q)=>t+(q.runs||0),0)} R`:'just in', wantB=mine.length?`${h} for ${ab}`:'first time up', m=/(?:(\d+) )?HR/.exec(c.panels.bat.day); out.push([nm,had,m?+(m[1]||1):0,c.panels.bat.day,c.kind,wantB,Q.p&&Q.p!=='bullpen'?want:null,c.panels.pit.day]) }) }
        live=null; doAdvance() }
      return out },[team,seed]);
    r.forEach(([nm,had,card,day,kind,wantB,want,pd])=>{ if(kind==='hr')n++; else hits++;
      if(!String(day).startsWith(wantB)){ bad++; if(exB.length<4)exB.push(`${nm} was ${wantB}, card "${day}"`) } if(want){ pits++; if(!String(pd).includes(want)){ bad++; if(exP.length<4)exP.push(`had ${want}, card "${pd}"`) } } if(had)second++; if(had!==card){ bad++; if(ex.length<4)ex.push(`${nm} had ${had}, card "${day}"`) } }) }
  await b.close(); const ok=(c,m)=>{ console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++ };
  ok(n>=20,`${n} home run clips read, ${second} of them by a man who already had one that day`); ok(!ex.length,`the card never counts the home run it's about to show${ex.length?': '+ex.join('; '):''}`); ok(hits>=20&&!exB.length,`${hits} run-scoring hits read as well: every batter's hits and at-bats are the ones before this one${exB.length?': '+exB.join('; '):''}`); ok(pits>=20&&!exP.length,`${pits} pitchers' cards: strikeouts, hits and runs from before this at-bat${exP.length?': '+exP.join('; '):''}`); ok(!errs.length,'no page errors'+(errs[0]?': '+errs[0]:''));
  console.log(bad?'MISMATCH a highlight card gives the at-bat away':'MATCH a highlight card knows only what came before'); process.exit(bad?1:0) })();
