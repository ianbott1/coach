/* Grokbot: "Live stats went backwards once." test/live-stats.js checks the panel fills and never counts past the
   header's score; nothing checked that a man's own numbers only ever go up.
   What the panel really is (measured, not assumed; the first draft of this test assumed `{nm,tm,s}` with numeric
   fields and tracked nothing at all, reporting a clean run over zero fields):
     HL_SPORT.liveStats(live) -> { "<club>":[{nm,line,full?}], __team:{ "<club>":[[label,value]] } }
   basketball keeps its men under `__rows`, and a man's numbers are inside his `line` as prose:
     "7 pts, 0 reb"   "4 saves, 0 against"   "1 for 1, HR, 1 RBI"   "P: 1.0 IP, 1 K, 3 H, 3 R"
     "11/13, 143 yds passing, 1 TD; 1 car, 2 yds"
   So the numbers are parsed out of the line and keyed by the word that follows them, and a word that appears twice
   in one line (football's "yds", once rushing and once receiving) is skipped for that sample: it cannot be told
   apart without guessing which section is which. The team totals are read the same way, from the label where the
   value is a number and from the string where it is not ("1/1, 10 yds").
   A count must never fall. Yardage and plus-minus can and do: a run or a catch for a loss takes yards off a man
   and off the team's total (5 such plays in one college game, every one a carry or a completion added while the
   yardage dropped), and plus-minus falls whenever the other side scores. Those are reported, not asserted.
   The run prints how many comparisons it made and how long it watched, because a test over no comparisons is the
   trap this one already fell into once: its first draft tracked no fields at all and said MATCH.
   The football fix of round 137 lives in the window where a drive's outcome clip is on screen, so for the two
   footballs the run also counts the samples taken in that window and the kinds of clip seen, and fails if it never
   got there.
     node test/live-mono.js [dist] [file-prefix]     last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||path.join(__dirname,'..','dist');
const ONLY=process.argv[3];
const G0=[['soccer-coach.html','Arsenal'],['basketball-coach-pro.html','Orlando'],['basketball-coach.html','Duke'],
          ['hockey-coach-pro.html','Winnipeg'],['baseball-coach-pro.html','Houston'],
          ['football-coach-pro.html','San Francisco'],['football-coach.html','Alabama']];
const G=G0.filter(x=>!ONLY||x[0].startsWith(ONLY));
/* The budget is deliberately small. The first version watched each game for up to 140 seconds and cost 1217s in
   the fast tier, which starved eight other browser tests into their timeouts (sc-watch 1146s to 2074s, hk-ot 534s
   to 1448s): a tier has two browser slots and this test held one of them for twenty minutes. It does not need
   that long. On the published build football's first fall is at sample 56, under six seconds in, and the five
   other sports had already made thousands of comparisons by 250 ticks. The footballs get longer because the
   window the round 137 fix lives in is a drive's outcome clip, and the run has to see several of those. */
/* 760, not 520: a match opens with a kickoff now (a clip marked `open`, no drive's outcome, so not counted as one) and
   a punt takes its real hang time, so the pro game's third kind of outcome, drive six's field goal, comes at 64 s */
const TICKS={'football-coach.html':620,'football-coach-pro.html':760};
const DEF=260;
/* yardage and plus-minus may fall for real: a play for a loss, or the other side scoring */
const SOFT=/^(yds|pm)$/i, SOFTLAB=/yards/i;
(async()=>{ const b=await chromium.launch(); let bad=0, checks=0;
  const ok=(c,m)=>{ checks++; console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++ };
  for(const [f,t] of G){
    const p=await (await b.newContext({viewport:{width:1280,height:800}})).newPage();
    const errs=[]; p.on('pageerror',e=>errs.push(e.message));
    await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(300);
    await p.evaluate(t=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; S.highlights='full'; S.watchSpeed='rapid'; render() },t);
    for(let i=0;i<6;i++){ if(await p.evaluate(()=>!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(300) }
    await p.evaluate(()=>{
      window.__m={falls:[],soft:[],ticks:0,cmp:0,men:{},keys:{},last:{},rows:0,clips:{},outcome:0};
      /* a line to {word: number}. A word seen twice in the line is dropped: "1 car, 5 yds; 1 rec, 3 yds" */
      window.__nums=(s)=>{ const out={}, dup={};
        String(s).replace(/[\d.]+ yards a run/g,'') /* a lineman's average: it falls for real */.replace(/(\d+(?:\.\d+)?)\s*\/\s*(\d+)/g,(m,a,bb)=>{ add('_made',+a); add('_att',+bb); return ' ' })
                 .replace(/(\d+)\s+for\s+(\d+)/g,(m,a,bb)=>{ add('_h',+a); add('_ab',+bb); return ' ' })
                 .replace(/(\d+(?:\.\d+)?)\s*([A-Za-z][A-Za-z.]*)/g,(m,a,w)=>{ add(w.toLowerCase(),+a); return ' ' });
        function add(k,v){ if(out[k]!==undefined){dup[k]=1} else out[k]=v }
        Object.keys(dup).forEach(k=>delete out[k]);
        return out };
      window.__sample=()=>{ let T=null; try{ T=HL_SPORT.liveStats(live) }catch(e){ return } if(!T)return;
        const M=window.__m; M.ticks++;
        /* a club's men come as an array in most sports and nested under __rows in basketball, so flatten
           whatever shape it is down to the objects that carry a `line` */
        const flat=(v,out)=>{ if(!v||typeof v!=='object')return out;
          if(typeof v.line==='string'){ out.push(v); return out }
          (Array.isArray(v)?v:Object.values(v)).forEach(x=>flat(x,out)); return out };
        const look=(club,rows)=>{ flat(rows,[]).forEach(r=>{ if(!r||!r.line)return; M.rows++;
            const id=club+'|'+(r.full||r.nm); M.men[id]=1;
            const cur=window.__nums(r.line), prev=M.last[id]||(M.last[id]={});
            Object.keys(cur).forEach(k=>{ M.keys[k]=1;
              if(prev[k]!==undefined){ M.cmp++;
                if(cur[k]<prev[k]-1e-9){ const where=/^(yds|pm)$/i.test(k)?M.soft:M.falls;
                  if(where.length<40)where.push({f:k,who:r.nm,club,from:prev[k],to:cur[k],tick:M.ticks,line:r.line}) } }
              prev[k]=cur[k] }) }) };
        Object.keys(T).forEach(k=>{ if(k==='__team')return;
          if(k==='__rows'){ Object.keys(T.__rows||{}).forEach(c=>look(c,T.__rows[c])) }
          else look(k,T[k]) });
        Object.entries(T.__team||{}).forEach(([club,pairs])=>{ (pairs||[]).forEach(([lab,val])=>{
          const id='__team|'+club+'|'+lab;
          const cur = typeof val==='number' ? {v:val} : window.__nums(val);
          const prev=M.last[id]||(M.last[id]={});
          Object.keys(cur).forEach(k=>{ M.keys['team:'+(k==='v'?lab:k)]=1;
            if(prev[k]!==undefined){ M.cmp++;
              if(cur[k]<prev[k]-1e-9){ const where=(/^(yds|pm)$/i.test(k)||/yards/i.test(lab))?M.soft:M.falls;
                if(where.length<40)where.push({f:'team '+club+' '+lab+(k==='v'?'':' '+k),who:'(team)',club,from:prev[k],to:cur[k],tick:M.ticks,line:String(val)}) } }
            prev[k]=cur[k] }) }) });
        const cl=(typeof HL!=='undefined'&&HL.cur)||null;
        if(cl&&!cl.open){ M.clips[cl.kind]=(M.clips[cl.kind]||0)+1;
          if(cl.kind!=='drive'&&cl.d&&typeof liveShown==='function'&&liveShown().indexOf(cl.d)<0)M.outcome++ }
      } });
    let n=0; const lim=TICKS[f]||DEF;
    for(let i=0;i<lim;i++){ await p.waitForTimeout(100);
      const st=await p.evaluate(()=>{ if(!live||live.done)return null;
        window.__sample();                                  /* sample first: a call is where a user sits reading it */
        if(live.ask){ /* he sits and reads: the panel is read again half a second on, when the clip behind the call has gone */ const a=live.ask; if(window.__ask!==a){ window.__ask=a; window.__at=Date.now() } if(Date.now()-window.__at<500)return {ok:1}; answerLive(a.dp.opts[0][0]) }
        return {ok:1} });
      if(!st)break; n++ }
    const M=await p.evaluate(()=>({falls:window.__m.falls,soft:window.__m.soft,ticks:window.__m.ticks,cmp:window.__m.cmp,
      men:Object.keys(window.__m.men).length,keys:Object.keys(window.__m.keys),rows:window.__m.rows,
      clips:window.__m.clips,outcome:window.__m.outcome,done:!!(window.live&&window.live.done)}));
    await p.close();
    const seen=[...new Set(M.falls.map(x=>x.f))];
    console.log(`  ${f}: ${M.ticks} samples over ${n} ticks, ${M.men} men, ${M.rows} rows read, ${M.cmp} comparisons, fields: ${M.keys.join(',')}`);
    ok(M.ticks>20&&M.men>=2&&M.cmp>=500&&!errs.length,
       `${f}: the panel was really sampled (${M.ticks} samples, ${M.men} men, ${M.cmp} comparisons)${errs.length?' errors: '+errs[0]:''}`);
    ok(!M.falls.length,`${f}: ${M.falls.length} counts fell${M.falls.length?' ['+seen.join(', ')+'; e.g. '+M.falls[0].who+' '+M.falls[0].f+' '+M.falls[0].from+'->'+M.falls[0].to+' at sample '+M.falls[0].tick+', line '+JSON.stringify(M.falls[0].line)+']':''}`);
    if(M.soft.length)console.log(`    (${M.soft.length} falls in yardage or plus-minus, which a play for a loss and a goal against really do: e.g. ${M.soft[0].who} ${M.soft[0].f} ${M.soft[0].from}->${M.soft[0].to})`);
    if(f.indexOf('football')===0){
      const kinds=Object.keys(M.clips).filter(k=>k!=='drive');
      ok(M.outcome>=20&&kinds.length>=3,
         `${f}: ${M.outcome} samples taken while a drive's outcome clip held the screen, over ${kinds.length} kinds (${kinds.join(',')}) - the window round 137's fix is in`);
    }
  }
  await b.close();
  console.log(`${bad?'MISMATCH':'MATCH'} a man's live numbers never go backwards: ${checks} checks, ${bad} failed`);
  process.exit(bad?1:0) })();
