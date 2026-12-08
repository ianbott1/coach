/* Round 140: the pre-kickoff scouting call, billed for what round 139 measured it to be, and the player's own
   record under it. Round 139 priced this one call at 6.5 to 15.6 win-probability points in the seven sports
   against 0 to 6.6 for every other kind, and following the report beats leaving it to your assistant by +1.4
   (college basketball) to +10.6 (baseball) points a game; nothing on screen said any of it. The card now carries,
   from the third graded prep of a season, the player's record under each of the three things he can do with
   the report (.prec), and nothing at all that states how big the call is: Ian, 8 December, "I don't think that
   you should see what the biggest call is during the game, that's not realistic. You have to infer it." So a
   line of that kind (.pbill) is a failure here, and the record is the material the coach infers from.
   The record is checked WITHOUT asking the game what it thinks: this test takes the same option every time, the
   one labelled "wait and see / leave it to your assistant", counts the results itself, and reads the sentence off
   the screen. A split report has no favourite to follow, so the card says so and neither side counts it; the test
   skips those by the card's own words, not by a flag.
     node test/prep-card.js [distDir]        last line: MATCH or MISMATCH                                       */
const {chromium}=require('playwright'); const path=require('path');
const DIST=path.resolve(process.argv[2]||path.join(__dirname,'..','dist'));
const G=[['football-coach.html','Alabama'],['football-coach-pro.html','Kansas City'],['basketball-coach.html','Duke'],
  ['basketball-coach-pro.html','Boston'],['hockey-coach-pro.html','Boston'],['soccer-coach.html','Arsenal'],['baseball-coach-pro.html','Seattle']];
let bad=0,checks=0,reached=0,recShown=0;
const ok=(c,m)=>{checks++; if(!c){bad++; console.log('  FAIL '+m)}};
(async()=>{ const b=await chromium.launch();
 for(const [f,team] of G){
  const ctx=await b.newContext({viewport:{width:1265,height:900}}); const p=await ctx.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.dismiss());
  await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(500);
  await p.evaluate(t=>{ newDynasty(t,5,'T'); S.title=false; S.guide=false; view='team'; render() },team);
  let preps=0, counted=0, w=0, l=0, d=0, lastRec=null, noWait=0, billMissing=0;
  for(let g=0; g<8 && counted<6; g++){
    await p.evaluate(()=>{try{doAdvance()}catch(e){}}); await p.waitForTimeout(200);
    let thisGame=null;
    for(let i=0;i<6000;i++){
      const st=await p.evaluate(()=>{
        if(typeof live==='undefined'||!live||live.done)return {done:1};
        if(live.ask&&live.ask.dp&&live.ask.dp.k==='prep'){
          const ev=document.querySelector('.evid');
          const card=ev?(ev.textContent||'').replace(/\s+/g,' ').trim():'';
          const opts=live.ask.dp.opts.map(o=>Array.isArray(o)?o:[o,String(o)]);
          const wi=opts.findIndex(o=>/wait and see|leave it to your assistant/i.test(String(o[1]||o[0])));
          return {prep:1, bill:!!document.querySelector('.pbill'), card,
            rec:(document.querySelector('.prec')||{textContent:''}).textContent.replace(/\s+/g,' ').trim(),
            split:/split report/i.test(card), wi, pick:wi>=0?opts[wi][0]:null};
        }
        if(live.ask)answerLive(live.ask.dp.opts[0][0]); else liveTick(); return {};
      });
      if(st.done)break;
      if(st.prep){
        preps++; if(st.bill)billMissing++;   /* Ian, 8 December: no line on the card may state the call's importance ("that's not realistic. You have to infer it"), so a billing line here is now a failure, not a pass */
        /* the card shows the record BEFORE tonight, so it is checked against what this test had done before
           tonight: a first run of this test compared it with the whole season and was off by one everywhere */
        if(counted>=3){ recShown++;
          const want=`left it to your assistant ${counted} time${counted===1?'':'s'} (${w}–${l}${d?'–'+d:''})`;
          ok(st.rec.indexOf(want)>=0,`${f}: before game ${g+1} the card says "${st.rec}", and this test had left it to the assistant ${counted} times going ${w}-${l}${d?'-'+d:''} (wanted "${want}")`);
          ok(/^This season you have /.test(st.rec),`${f}: the record line reads "${st.rec}"`) }
        else ok(st.rec==='',`${f}: a record line showed at ${counted} countable games, under the three it needs: "${st.rec}"`);
        lastRec=st.rec;
        if(st.wi<0){ noWait++; await p.evaluate(()=>answerLive(live.ask.dp.opts[0][0])) }
        else { thisGame=st.split?'split':'asst'; await p.evaluate(v=>answerLive(v),st.pick) }
      }
    }
    const res=await p.evaluate(()=>{ if(typeof live==='undefined'||!live)return null;
      const me=live.g.home===S.myTeam, m=me?live.eng.h:live.eng.a, o=me?live.eng.a:live.eng.h;
      if(live.done&&typeof finishLive==='function')finishLive(); render(); return {m,o} });
    if(thisGame==='asst'&&res){ counted++; if(res.m>res.o)w++; else if(res.m===res.o)d++; else l++ }
    await p.waitForTimeout(120);
  }
  if(!preps){ ok(false,`${f}: no prep call was ever asked, so nothing here ran`); await ctx.close(); continue }
  reached++;
  ok(billMissing===0,`${f}: ${billMissing} of ${preps} prep cards told the player how big the call is (.pbill), which he has to infer`);
  ok(noWait===0,`${f}: ${noWait} of ${preps} prep cards offered no "leave it to your assistant" option`);
  ok(counted>=4,`${f}: only ${counted} countable prep games in 8 advances, so the record was checked at most once`);
  ok(!errs.length,`${f}: page errors: ${errs[0]}`);
  await ctx.close();
 }
 await b.close();
 ok(reached===7,`only ${reached} of the 7 sports asked a prep call`);
 ok(recShown>=7,`the record line was checked only ${recShown} times over the seven sports`);
 console.log(`${bad?'MISMATCH':'MATCH'} ${checks} checks over ${reached} sports: the prep card's billing and your record under it`);
 process.exit(bad?1:0);
})().catch(e=>{console.error('ERR',e.message);process.exit(1)});
