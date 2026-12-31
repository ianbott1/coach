/* round 136: basketball's one ledger (Muse: "two scoreboards disagree, stats a stretch behind"; a college box with a
   side's fouls 17 in one place and 20 in another). Both leagues, a new career (engine 44 and on).
   Node, your games: at the final whistle each man's live-panel line (HL_SPORT.liveStats: points, boards, steals, threes,
   assists, blocks) is his box line, the side's points are the score, the men's fouls are the side's, and what his season
   line gained is his box line.
   Browser, the full match at Very fast, sampled ten times a second: the court's score bug, the live panel's points and
   the live box score's ("Game stats so far") are the header's score as the court plays.
     node test/bb-ledger.js [dist] [games=12] [--node|--browser]     last line: MATCH or MISMATCH */
const path=require('path'), {load}=require('./harness.js');
const args=process.argv.slice(2), DIST=path.resolve(args.find(a=>!a.startsWith('--')&&!/^\d+$/.test(a))||path.join(__dirname,'..','dist')), NG=+(args.find(a=>/^\d+$/.test(a))||12);
const ONLY=args.includes('--node')?'node':args.includes('--browser')?'browser':null;
const CASES=[['basketball-coach-pro.html','Orlando'],['basketball-coach.html','Duke']], K=['pts','reb','stl','tpm'];   // what the panel shows
let bad=0;
function nodePart(f,team){
  const A=load({file:path.join(DIST,f),expose:['S','SEA','newDynasty','doAdvance','live','liveTick','answerLive','HL_SPORT','boxLines','ENGINE_V']});
  A.newDynasty(team,7,'T'); let guard=0, games=0; const C={men:0,manOff:0,ptsOff:0,foulOff:0,seaOff:0,sea:0}, ex=[]; const seen=new Set(), eng=A.ENGINE_V;
  const note=m=>{ if(ex.length<5)ex.push(m) };
  while(A.SEA.phase!=='done'&&guard++<300&&games<NG){
    const my=A.S.myTeam, R0=(A.SEA.roster[my]||[]).map(p=>p&&p.st2?Object.assign({},p.st2):null), stp=A.SEA.step;
    A.doAdvance(); let n=0; while(A.live&&!A.live.done&&n++<4000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }
    const L=A.live; if(!L||!L.done||seen.has(L))continue; seen.add(L); const step=A.SEA.step-1, W=A.SEA.weeks[step]; if(!W)continue;
    const g=W.games.find(x=>(x.home===my||x.away===my)&&x.drives&&x.drives.length&&x.home===L.g.home&&x.away===L.g.away); if(!g)continue; games++;
    const T=A.HL_SPORT.liveStats(L), BL=A.boxLines(g,step,true), tag=`${g.away} ${g.ap} at ${g.home} ${g.hp}`;
    const fl=g.drives.filter(d=>d.fouls).slice(-1)[0];
    [['home',g.home],['away',g.away]].forEach(([sd,tm])=>{ const lv={}, sur=n=>String(n).split(' ').slice(-1)[0];
      // the panel's lines as it shows them: "<pts> pts, <reb> reb[, <ast> ast][, <stl> stl][, <blk> blk][, <made>/<tried> FG][, <made>/<tried> 3PT]", each man by his surname
      (T[tm]||[]).forEach(r=>{ const l=String(r.line), n=re=>+((re.exec(l)||[])[1]||0); if(/^\d+ pts, \d+ reb/.test(l))lv[r.nm]={pts:n(/(\d+) pts/),reb:n(/(\d+) reb/),stl:n(/(\d+) stl/),tpm:n(/(\d+)\/\d+ 3PT/)} });
      const names=new Set(BL[sd].map(x=>sur(x.n)).concat(Object.keys(lv)));
      names.forEach(nm=>{ C.men++; const b=(BL[sd].find(x=>sur(x.n)===nm)||{s:{}}).s, l=lv[nm]||{}; const d=K.filter(k=>(b[k]||0)!==(l[k]||0));
        if(d.length){ C.manOff++; note(`${tag}: ${nm} (${tm}) box ${K.map(k=>b[k]||0).join('/')} live ${K.map(k=>l[k]||0).join('/')} (${K.join('/')})`) } });
      const pts=T.__team[tm][0][1], sc=sd==='home'?g.hp:g.ap; if(pts!==sc){ C.ptsOff++; note(`${tag}: ${tm}'s live points ${pts}, the score ${sc}`) }
      if(fl){ const tf=fl.fouls[sd]||0, pf=BL[sd].reduce((t,x)=>t+(x.s.pf||0),0); if(tf!==pf){ C.foulOff++; note(`${tag}: ${tm}'s fouls ${tf}, its men's ${pf}`) } } });
    // the season line gained the box line (your men, a step with the one game)
    const side=g.home===my?'home':'away';
    (A.SEA.roster[my]||[]).forEach((p,i)=>{ if(!p||!p.st2||!R0[i])return; const b=BL[side].find(x=>x.n===p.n); if(!b)return; C.sea++;
      const d=['pts','reb','ast','stl','blk','tpm','pf','min'].filter(k=>(p.st2[k]||0)-(R0[i][k]||0)!==(b.s[k]||0)); if(d.length){ C.seaOff++; note(`${tag}: ${p.n}'s season gained ${d.map(k=>k+' '+((p.st2[k]||0)-(R0[i][k]||0))).join(', ')}, his box ${d.map(k=>k+' '+(b.s[k]||0)).join(', ')}`) } }) }
  const ok=games>=Math.min(NG,5)&&!C.manOff&&!C.ptsOff&&!C.foulOff&&!C.seaOff&&eng>=44;
  console.log(`  ${ok?'ok  ':'FAIL'} ${f} (engine ${eng}): ${games} games, ${C.men} men's lines: live against box off ${C.manOff}; live points off the score ${C.ptsOff}; men's fouls off the side's ${C.foulOff}; season line off the box ${C.seaOff} of ${C.sea}${ex.length?'\n      '+ex.join('\n      '):''}`);
  if(!ok)bad++ }
async function browserPart(){ const {chromium}=require('playwright'); const b=await chromium.launch();
  for(const [f,team] of CASES){ const p=await (await b.newContext({viewport:{width:1280,height:800}})).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
    await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(300);
    await p.evaluate(t=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; S.highlights='full'; S.watchSpeed='rapid'; render();
      const ob=window.hlBug; window.__bug=null; window.hlBug=function(x,W,H,o){ window.__bug=[o.as,o.hs,Date.now()]; return ob.apply(this,arguments) } },team);
    for(let k=0;k<6;k++){ if(await p.evaluate(()=>!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(300) }
    const C={n:0,bug:0,panel:0,box:0,calc:0}, ex=[], seen=new Set();
    for(let i=0;i<500;i++){ await p.waitForTimeout(100);
      const r=await p.evaluate(()=>{ if(!live||live.done)return null; if(live.ask){ answerLive(live.ask.dp.opts[0][0]); return {skip:1} }
        const wn=[...document.querySelectorAll('.wtop .wn')].map(e=>+e.textContent); if(wn.length!==2||!live.pb)return {skip:1};
        const pts=el=>{ if(!el)return null; const tr=[...el.querySelectorAll('tr')].find(t=>/^\s*Points/.test(t.textContent)); if(!tr)return null; const td=tr.querySelectorAll('td'); return [+td[1].textContent,+td[2].textContent] };
        let calc=null; try{ const T=HL_SPORT.liveStats(live), g=live.g; calc=[T.__team[g.away][0][1],T.__team[g.home][0][1]] }catch(e){}
        return {hdr:wn,bug:window.__bug&&Date.now()-window.__bug[2]<250?window.__bug.slice(0,2):null,panel:pts(document.querySelector('#lstats .lsteam table')),box:pts(document.querySelector('details.livestats')),calc} });
      if(i%25===24)await p.evaluate(()=>{ if(live&&live.pb&&!live.ask&&!live.done){ if(live.timer){clearTimeout(live.timer);live.timer=null} live.pb=null; liveTick() } });   /* on to the next stretch every so often, so the samples cover the game */
      if(!r)break; if(r.skip)continue; C.n++; seen.add(r.hdr.join('-'));
      [['bug','score bug'],['panel','live panel'],['box','live box score'],['calc','live stats']].forEach(([k,w])=>{ const v=r[k]; if(v&&(v[0]!==r.hdr[0]||v[1]!==r.hdr[1])){ C[k]++; if(ex.length<4)ex.push(`${w} ${v.join('-')}, header ${r.hdr.join('-')}`) } }) }
    // a sample can fall between the court's frame and the panel's patch (a few ms): allow 2%
    const lim=Math.max(1,C.n*0.02), ok=C.n>100&&seen.size>5&&C.bug<=lim&&C.panel<=lim&&C.box<=lim&&C.calc<=lim&&!errs.length;
    console.log(`  ${ok?'ok  ':'FAIL'} ${f} in a browser: ${C.n} samples, ${seen.size} scores; off the header: score bug ${C.bug}, live panel ${C.panel}, live box score ${C.box}, live stats ${C.calc}${ex.length?' ('+ex.join('; ')+')':''}${errs.length?' page error: '+errs[0]:''}`);
    if(!ok)bad++; await p.close() }
  await b.close() }
(async()=>{ const sT=global.setTimeout, cT=global.clearTimeout; if(ONLY!=='browser')CASES.forEach(([f,t])=>nodePart(f,t)); global.setTimeout=sT; global.clearTimeout=cT;   /* the harness stubs the timers (the browser's waits never ended) */ if(ONLY!=='node')await browserPart();
  console.log(bad?`MISMATCH ${bad}`:'MATCH basketball keeps one ledger: the live panel, the box score and the season line, and every score on the page'); process.exit(bad?1:0) })();
