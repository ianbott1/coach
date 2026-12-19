/* round 172: Grokbot, pro basketball, his most specific report: "the elimination-night scene never appeared across
   two play-in losses, and PLAY THE PLAY-IN went dead after the first loss".
   Read first, then measured here: the play-in is NOT a series (85_postseason.js:14, phases pi1/pi2 run by _playIn,
   while series games run by _seriesGame), and simSeries() at nba/97_views.js:108 asks SEA.mySeries(my) and breaks
   at once when it finds nothing. This drives a career into the play-in and presses what the screen offers.
     node tools/measure/playin-button.js [seasons]   */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','..','dist');
const MAX=Number(process.argv[2]||6);
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve(DIST,'basketball-coach-pro.html')); await pg.waitForTimeout(300);
 const r=await pg.evaluate((MAX)=>{
   newDynasty('Boston',5,'T'); S.title=false; S.guide=false; S.highlights='none'; render();
   const out={seasons:[],reached:false};
   for(let yr=0;yr<MAX&&!out.reached;yr++){
     let g=0;
     while(g++<400){
       /* Reaching phase pi1 is NOT reaching the play-in: a club seeded sixth or better watches it, and the button
          saying "sim to your next game" is then CORRECT. The first two runs of this tool stopped here with Boston
          at 45-37 and not in the field, and I read a right answer as the reported bug. The state Grokbot's report
          lives in is MY CLUB IN THE PLAY-IN, so that is what this waits for. */
       if(SEA.phase==='pi1'||SEA.phase==='pi2'){
         let mine=null; try{ mine=SEA.postMatchup(S.myTeam) }catch(e){}
         if(mine){ out.reached=true; out.myMatchup=JSON.stringify(mine).slice(0,120); break }
         out.watchedPlayIn=(out.watchedPlayIn||0)+1;
       }
       if(SEA.phase==='done')break;
       doAdvance();
       let n=0; while(live&&!live.done&&n++<6000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() }
     }
     if(out.reached)break;
     out.seasons.push({y:SEA.year,phase:SEA.phase});
     if(SEA.phase==='done'){ try{ openOffseason(); if(S.off&&S.off.act&&S.off.act.userOpen&&S.off.move===null)S.off.move=S.myTeam; commitOffseason(); render() }catch(e){ out.commitErr=e.message; break }
       let gd=0; while(typeof signingOn==='function'&&signingOn()&&gd++<40){ doAdvance(); render() }
       try{ if(typeof live!=='undefined'&&live&&!live.done&&typeof leaveLive==='function'){ leaveLive(); render() } }catch(e){}
     }
   }
   if(!out.reached)return Object.assign(out,{err:'never reached the play-in in '+MAX+' seasons'});
   /* Look at the HUB, not whatever view the career was left on. The first run of this tool read the Dynasty view
      and found no play-in button, which proves nothing: that is the roster mistake of earlier tonight again. */
   view='team'; playerSel=null; gameSel=null; try{ if(typeof archSel!=='undefined')archSel=null }catch(e){}
   render();
   const txt=()=>((document.getElementById('view')||document.body).innerText||'');
   out.atPlayIn={ phase:SEA.phase, year:SEA.year,
     mySeries:(()=>{ try{ const x=SEA.mySeries(S.myTeam); return x?JSON.stringify(x).slice(0,90):String(x) }catch(e){ return 'threw '+e.message } })(),
     buttons:Array.from(document.querySelectorAll('button')).map(x=>(x.innerText||'').trim()).filter(Boolean).slice(0,14),
     simseries:document.querySelectorAll('[data-simseries]').length,
     view:view,
     advLabel:(()=>{ const a=document.getElementById('adv'); return a?(a.innerText||'').trim():'(no #adv button)' })(),
     phaseLabel:(()=>{ try{ return (LEAGUE.phaseLabel?LEAGUE.phaseLabel(SEA.phase):'(no phaseLabel)') }catch(e){ return 'threw '+e.message } })(),
     head:txt().slice(0,170).replace(/\n/g,' / ') };
   /* Grokbot's report is about AFTER THE FIRST LOSS: "PLAY THE PLAY-IN went dead after the first loss", and the
      elimination scene never appearing. Boston is the 10 seed in a 9 v 10 game, so losing it ends the season.
      Play it, lose or win, and report what the screen then offers. */
   const before={phase:SEA.phase, label:out.atPlayIn.advLabel};
   let played=null;
   try{
     doAdvance();
     let n=0; while(live&&!live.done&&n++<8000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() }
     if(live&&live.g)played={home:live.g.home,away:live.g.away,hp:live.g.hp,ap:live.g.ap};
     try{ if(live&&!live.done&&typeof leaveLive==='function')leaveLive() }catch(e){}
     render();
   }catch(e){ out.playErr=e.message }
   view='team'; playerSel=null; gameSel=null; render();
   const txt2=((document.getElementById('view')||document.body).innerText||'');
   out.afterGame={ wasPhase:before.phase, nowPhase:SEA.phase, year:SEA.year, played:played,
     advLabel:(()=>{ const a=document.getElementById('adv'); return a?(a.innerText||'').trim().replace(/\n/g,' | '):'(no #adv button)' })(),
     advDisabled:(()=>{ const a=document.getElementById('adv'); return a?!!a.disabled:null })(),
     myMatchupNow:(()=>{ try{ const x=SEA.postMatchup(S.myTeam); return x?JSON.stringify(x).slice(0,100):String(x) } catch(e){ return 'threw '+e.message } })(),
     spectatingNow:(()=>{ try{ return spectating() }catch(e){ return 'threw '+e.message } })(),
     signingOnNow:(typeof signingOn==='function')?!!signingOn():null,
     mentionsEliminated:/eliminat|season is over|out of the playoffs/i.test(txt2),
     head:txt2.slice(0,190).replace(/\n/g,' / ') };
   return out; }, MAX);
 if(r.err){ console.log('    FAIL '+r.err+'  (seasons: '+JSON.stringify(r.seasons)+')'); await b.close(); return }
 console.log(`    reached ${r.atPlayIn.phase} in ${r.atPlayIn.year}, MY CLUB IN THE FIELD`);
 console.log(`    my matchup              ${r.myMatchup}`);
 console.log(`    play-ins only watched   ${r.watchedPlayIn||0} (correctly not my club)`);
 console.log(`    SEA.mySeries(my)        ${r.atPlayIn.mySeries}`);
 console.log(`    a simseries button?     ${r.atPlayIn.simseries}`);
 console.log(`    view rendered           ${r.atPlayIn.view}`);
 console.log(`    the ADVANCE button says "${r.atPlayIn.advLabel}"`);
 console.log(`    LEAGUE.phaseLabel says  "${r.atPlayIn.phaseLabel}"`);
 console.log(`    buttons on screen       ${JSON.stringify(r.atPlayIn.buttons)}`);
 console.log(`    the screen begins       "${r.atPlayIn.head}"`);
 const A=r.afterGame;
 if(A){
   console.log(`    --- after playing that game (${A.wasPhase} -> ${A.nowPhase}) ---`);
   console.log(`    the game played         ${JSON.stringify(A.played)}`);
   console.log(`    my matchup now          ${A.myMatchupNow}`);
   console.log(`    spectating() now        ${A.spectatingNow}`);
   console.log(`    the ADVANCE button says "${A.advLabel}"   disabled: ${A.advDisabled}`);
   console.log(`    a scene owns the screen ${A.signingOnNow}`);
   console.log(`    screen says eliminated  ${A.mentionsEliminated}`);
   console.log(`    the screen begins       "${A.head}"`);
 }
 if(r.playErr)console.log('    playing threw: '+r.playErr);
 if(errs.length)console.log('    page error: '+errs[0]);
 await b.close(); })();
