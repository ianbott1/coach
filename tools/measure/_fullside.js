/* Round 153, Tier 0.1. Ian: "In my starters I only see six players - this should be 11 players who are
   starters" (soccer); "In college football rosters I am not seeing enough players listed as rosters. There
   should be 11 starters on offense and 11 on defense no? Only six players are making tackles in a game which
   seems wrong". Measure all three before building anything.
     node tools/measure/_fullside.js [dist] */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||'dist';
const G=[['soccer-coach.html','Arsenal'],['football-coach.html','Alabama'],['football-coach-pro.html','Green Bay']];
(async()=>{ const b=await chromium.launch();
 for(const [f,team] of G){ const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
  await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(400);
  await p.evaluate(t=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='rapid'; render() },team);
  /* the squad as the player sees it */
  const squad=await p.evaluate(()=>{ view='roster'; gameSel=null; playerSel=null; tacticsOpen=false; render();
    const A=document.getElementById('app');
    const names=[...A.querySelectorAll('[data-pl],[data-plr],[data-lsp],[data-tacon]')].length;
    const rows=[...A.querySelectorAll('tr')].length;
    const roster=(S.myTeam&&SEA.roster&&SEA.roster[S.myTeam])?SEA.roster[S.myTeam].length:null;
    return {clickable:names, rows, rosterSize:roster} });
  /* the team sheet: how many men does the page show as STARTING */
  const sheet=await p.evaluate(()=>{ tacticsOpen=true; render();
    const A=document.getElementById('app');
    return { onPitch:[...A.querySelectorAll('[data-tacon]')].length,
             bench:[...A.querySelectorAll('[data-tacin]')].length,
             starters:[...A.querySelectorAll('.tacman,.startrow,[data-start]')].length } });
  /* and how many different men actually appear in a game */
  for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>{ tacticsOpen=false; doAdvance() }); await p.waitForTimeout(350) }
  for(let i=0;i<1200;i++){ await p.waitForTimeout(60);
    const st=await p.evaluate(()=>!live?{gone:1}:live.done?{done:1}:{ask:!!live.ask});
    if(st.gone||st.done)break;
    if(st.ask)await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }) }
  const played=await p.evaluate(()=>{ try{ const T=HL_SPORT.liveStats(live), g=live.g, my=S.myTeam;
      const mine=(T[my]||[]).length, them=(T[my===g.home?g.away:g.home]||[]).length;
      return {mine, them} }catch(e){ return {threw:String(e.message).slice(0,40)} } });
  console.log('  '+f.replace('-coach','').replace('.html','').padEnd(13)
    +'roster '+squad.rosterSize+'   on the sheet: '+sheet.onPitch+' on, '+sheet.bench+' bench'
    +'   men with a line after the match: mine '+played.mine+', theirs '+played.them);
  await p.close() }
 await b.close(); })();
