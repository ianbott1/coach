/* round 137 (Ian: "Baseball's version of this screen: always show both the batter's and the pitcher's stats, today's
   and the season's. 'In relief' alone is not enough. Show the full lineup in batting order so on-deck and in-the-hole
   are readable"). Three claims, measured on the live page in Full match, in a browser:
     order  the page draws nine rows numbered 1 to 9, with exactly one man marked at the plate, one on deck and one in
            the hole, those three in consecutive slots; and no slot ever names a man the log bats in another slot
     plate  the man marked at the plate is the man who bats next. The claims are collected as the game plays and then
            walked against the game's own at-bat log: each new claim must be the next at-bat that side actually took,
            in order, never one that never happened. Nothing here recomputes the screen's own rule.
     card   the batter's card and the pitcher's card both carry today's line, and it is a string the stats panel shows
            for the same man at some moment of the game (one formatter, so the two cannot disagree)
   Fails on the published build: it draws no batting order and no day line on either card.
     node test/bs-order.js [dist]      last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||path.join(__dirname,'..','dist');
const G={}; let bad=0;
const ok=(g,c,m)=>{ G[g]=G[g]||[0,0]; G[g][0]++; if(!c){ G[g][1]++; bad++ } console.log(`  ${c?'ok  ':'FAIL'} [${g}] ${m}`) };
const TEAMS=[['Houston',7],['Boston',21]];
(async()=>{ const b=await chromium.launch();
 for(const [team,seed] of TEAMS){
  const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+path.resolve(DIST,'baseball-coach-pro.html')); await p.waitForTimeout(300);
  await p.evaluate(([t,sd])=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){}
    newDynasty(t,sd,'T'); S.title=false; S.guide=false; S.highlights='full'; S.lsAll=true; S.watchSpeed='rapid'; render() },[team,seed]);
  for(let i=0;i<8;i++){ if(await p.evaluate(()=>!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(250) }
  const have=await p.evaluate(()=>!!live); if(!have){ ok('reach',false,`${team}: no live game started`); await p.close(); continue }
  // as the game plays: the rows as drawn, the claim about who bats next, and the two cards against the panel
  const S0={held:0,rows:0,nine:0,badnum:0,tags:0,badtag:0,claims:[],cards:0,badbat:0,badpit:0,noday:0,ex:[],samples:0};
  for(let i=0;i<260;i++){
    const r=await p.evaluate(()=>{ if(!live)return {stop:1}; if(live.done)return {stop:1};
      if(live.ask){ answerLive(live.ask.dp.opts[0][0]); return {skip:1} }
      const o={};
      const rows=[...document.querySelectorAll('.lineup .lurow')].map(e=>({
        n:+(e.querySelector('.lun')||{}).textContent, nm:((e.querySelector('.luman')||{}).textContent||''),
        tag:((e.querySelector('.lutag')||{}).textContent||''), at:e.classList.contains('at')}));
      o.rows=rows;
      // the claim: the slot and the man marked at the plate, and which side is batting (the heading names the club)
      const hd=[...document.querySelectorAll('.grouphead')].map(e=>e.textContent).find(t=>/Batting order/.test(t))||'';
      o.club=hd.replace(/.*·\s*/,'').trim();
      const a=rows.find(x=>x.at); o.claim=a?{slot:a.n-1,nm:a.nm,club:o.club}:null;
      // the cards: a clip's own panels, against the panel's lines for the same men
      try{ const d=live.pb&&live.pb.d, T=HL_SPORT.liveStats(live);
        const cl=d?(HL_SPORT.clips(live,d,'all')||[]):[];
        o.cards=cl.filter(c=>c&&c.panels).map(c=>{ const P=c.panels, find=(tm,nm)=>{ const L=(T[tm]||[]).find(r=>r.nm===nm); return L?L.line:null };
          return {bd:P.bat.day,bl:find(P.bat.team,P.bat.nm),bn:P.bat.nm,pd:P.pit.day,pl:find(P.pit.team,P.pit.nm),pn:P.pit.nm} }) }catch(e){ o.cerr=String(e) }
      return o });
    if(r.stop)break; if(r.skip){ await p.waitForTimeout(60); continue }
    S0.samples++;
    if(r.rows&&r.rows.length){ S0.rows++;
      if(r.rows.length===9)S0.nine++;
      if(!r.rows.every((x,k)=>x.n===k+1))S0.badnum++;
      const tg=r.rows.map(x=>x.tag).filter(Boolean), at=r.rows.findIndex(x=>x.at);
      const want=['At the plate','On deck','In the hole'];
      const got=want.map(w=>r.rows.findIndex(x=>x.tag===w));
      if(tg.length===3&&got.every(i=>i>=0)&&got[0]===at&&got[1]===(at+1)%9&&got[2]===(at+2)%9)S0.tags++;
      else { S0.badtag++; if(S0.ex.length<3)S0.ex.push(`tags ${JSON.stringify(tg)} at ${at}`) }
      if(r.claim&&(!S0.claims.length||JSON.stringify(S0.claims[S0.claims.length-1])!==JSON.stringify(r.claim)))S0.claims.push(r.claim) }
    (r.cards||[]).forEach(c=>{ S0.cards++; if(!c.bd||!c.pd){ S0.noday++; if(S0.ex.length<3)S0.ex.push(`no day: ${c.bn}/${c.pn}`) } });
    await p.waitForTimeout(90) }
  // the whole game to its end, then the log the claims are walked against
  await p.evaluate(()=>{ let n=0; while(live&&!live.done&&n++<8000){ if(live.ask){ answerLive(live.ask.dp.opts[0][0]); continue } if(live.timer){clearTimeout(live.timer);live.timer=null} live.pb=null; liveTick() } });
  /* round 173: a card says what he had done BEFORE the at-bat it opens (it used to hold the whole inning and give the hit
     away: test/bs-cards.js). So every card of the whole game is held against the panel as it stood at every at-bat: the
     card must be a line the panel shows for that man at some moment, or say he hasn't been up (pitched) yet */
  const H=await p.evaluate(()=>{ const D=live.drives, seen=new Set(), real=liveShown, out={held:0,bat:0,pit:0,ex:[]}; live.pb=null;
    const cards=[]; D.forEach(d=>(HL_SPORT.clips(live,d,'all')||[]).forEach(c=>{ if(c&&c.panels)cards.push(c.panels) }));
    liveShown=()=>window.__cut; D.forEach((d,k)=>{ for(let i=0;i<=(d.pl||[]).length;i++){ window.__cut=D.slice(0,k).concat([Object.assign({},d,{pl:d.pl.slice(0,i)})]); const T=HL_SPORT.liveStats(live); Object.keys(T).forEach(t=>{ if(Array.isArray(T[t]))T[t].forEach(x=>seen.add(t+'|'+x.nm+'|'+x.line)) }) } }); liveShown=real;
    cards.forEach(P=>{ out.held++; if(P.bat.day!=='first time up'&&!seen.has(P.bat.team+'|'+P.bat.nm+'|'+P.bat.day)){ out.bat++; out.ex.push(P.bat.nm+': card "'+P.bat.day+'" never on the panel') }
      if(P.pit.nm&&P.pit.day!=='just in'&&!seen.has(P.pit.team+'|'+P.pit.nm+'|P: '+P.pit.day)){ out.pit++; out.ex.push(P.pit.nm+': card "'+P.pit.day+'" never on the panel') } }); out.lines=seen.size; out.ex=out.ex.slice(0,3); return out });
  S0.held=H.held; S0.badbat=H.bat; S0.badpit=H.pit; H.ex.forEach(x=>S0.ex.push(x));
  const L=await p.evaluate(()=>{ const g=live.g, out={home:[],away:[]};
    live.drives.forEach(d=>(d.pl||[]).forEach(q=>{ if(q&&q.t==='pa'&&q.slot!=null)out[q.s===0?'home':'away'].push({slot:((q.slot%9)+9)%9,nm:surname(q.nm),ph:!!q.ph}) }));
    return {home:out.home,away:out.away,hn:g.home,an:g.away} });
  const sur=n=>n||'';   // the log is collected through the page's own surname(), the same one the rows are drawn with
                        // (two men of a name are drawn "M. Cruz", so splitting on spaces here reported a man who never batted)
  const log={}; log[L.hn]=L.home; log[L.an]=L.away;
  // order: no slot ever named a man the log bats in another slot
  let wrongSlot=0; const seenBy={};
  Object.keys(log).forEach(tm=>{ seenBy[tm]={}; log[tm].forEach(q=>{ (seenBy[tm][sur(q.nm)]=seenBy[tm][sur(q.nm)]||new Set()).add(q.slot) }) });
  S0.claims.forEach(c=>{ const S1=seenBy[c.club]&&seenBy[c.club][c.nm]; if(S1&&!S1.has(c.slot))wrongSlot++ });
  ok('order',S0.rows>0&&S0.rows===S0.nine&&!S0.badnum,`${team}: the batting order drawn in ${S0.rows} of ${S0.samples} looks, nine rows every time (${S0.nine}), numbered 1 to 9 (${S0.badnum} wrong)`);
  ok('order',S0.rows>0&&S0.badtag===0,`${team}: at the plate, on deck and in the hole in consecutive slots in all ${S0.tags} of ${S0.rows}${S0.badtag?' ('+S0.badtag+' wrong)':''}`);
  ok('order',S0.claims.length>0&&wrongSlot===0,`${team}: ${S0.claims.length} men marked at the plate, none of them a man the log bats in another slot (${wrongSlot})`);
  // plate: the claims walked against the log
  const ptr={}; let unmatched=0, exact=0, back=0;
  Object.keys(log).forEach(tm=>ptr[tm]=0);
  S0.claims.forEach(c=>{ const A=log[c.club]; if(!A){ unmatched++; return }
    let j=-1; for(let k=ptr[c.club];k<A.length;k++){ if(A[k].slot===c.slot&&(sur(A[k].nm)===c.nm||A[k].ph)){ j=k; break } }
    if(j<0){ // it may be behind the pointer: a claim that goes backwards
      for(let k=0;k<ptr[c.club];k++)if(A[k].slot===c.slot&&sur(A[k].nm)===c.nm){ back++; return }
      unmatched++; if(S0.ex.length<6)S0.ex.push(`claim ${c.club} slot ${c.slot+1} ${c.nm} never batted next`); return }
    if(j===ptr[c.club])exact++; ptr[c.club]=j+1 });
  ok('plate',S0.claims.length>=4&&unmatched===0&&back===0,`${team}: ${S0.claims.length} claims about who bats next, ${exact} of them the very next at-bat that side took, ${unmatched} that never happened, ${back} out of order`);
  ok('card',S0.cards>0&&S0.noday===0,`${team}: ${S0.cards} cards drawn, both men carrying today's line every time (${S0.noday} without)`);
  ok('card',S0.held>=5&&S0.badbat===0&&S0.badpit===0,`${team}: every card is a line the panel shows for that man, ${S0.held} cards against ${H.lines} lines (batter ${S0.badbat} apart, pitcher ${S0.badpit} apart)`);
  ok('reach',!errs.length,`${team}: no page errors${errs.length?' | '+errs[0]:''}`);
  if(S0.ex.length)console.log('       '+S0.ex.join(' | '));
  await p.close() }
 Object.keys(G).forEach(g=>{ if(!G[g][0]){ console.log(`  FAIL [${g}] no checks ran`); bad++ } });
 console.log('groups: '+Object.keys(G).map(g=>`${g} ${G[g][0]-G[g][1]}/${G[g][0]}`).join(', '));
 console.log(bad?`MISMATCH ${bad}`:'MATCH the batting order and both cards');
 await b.close(); process.exit(bad?1:0) })();
