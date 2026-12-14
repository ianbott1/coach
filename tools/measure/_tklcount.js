/* Round 153, Tier 0.1. Ian: "Only six players are making tackles in a game which seems wrong". The box score has no
   player defence, so the tackles he saw are the live player stats. Count the DISTINCT men credited with a tackle,
   per side, with every player shown, over several finished matches. Print the rows before counting.
     node tools/measure/_tklcount.js [dist] [games] */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||'dist', N=+(process.argv[3]||4);
(async()=>{ const b=await chromium.launch();
 const p=await (await b.newContext({viewport:{width:1280,height:1400}})).newPage();
 await p.goto('file://'+path.resolve(DIST,'football-coach.html')); await p.waitForTimeout(400);
 await p.evaluate(()=>{ newDynasty('Alabama',7,'T'); S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='rapid'; S.lsAll=true; render() });
 const per=[]; let printed=false;
 for(let n=0;n<N;n++){
   for(let i=0;i<10;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
   if(!await p.evaluate(()=>!!live))break;
   for(let i=0;i<1500;i++){ await p.waitForTimeout(50);
     const st=await p.evaluate(()=>!live?{gone:1}:live.done?{done:1}:{ask:!!live.ask});
     if(st.gone)break; if(st.done)break;
     if(st.ask)await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }) }
   const r=await p.evaluate(()=>{ S.lsAll=true; try{ render() }catch(e){}
     /* the panel is gone once the match ends, so read the data the rows are built from. Print its shape. */
     let T=null; try{ T=HL_SPORT.liveStats(live) }catch(e){ return {threw:String(e.message).slice(0,60)} }
     /* measured shape: {team:[{nm,full,line,dfn}], __team:{}}. Skip __team, which is an object, not men. */
     const sides=Object.keys(T||{}).filter(k=>k!=='__team'&&Array.isArray(T[k]));
     const out={};
     sides.forEach(k=>{ const men=T[k]||[];
       /* "1 missed tackle" is NOT a tackle made: count the two apart, which the first run of this probe did not. */
       out[k]={ men:men.length, defenders:men.filter(m=>m.dfn).length,
                made:men.filter(m=>/(^|[^d] )(\d+) tackles?\b/i.test((m.line||'').replace(/missed tackles?/ig,'MISS'))).length,
                missed:men.filter(m=>/missed tackles?/i.test(m.line||'')).length } });
     return { sides, out, sample:(T[sides[0]]||[]).filter(m=>m.dfn).map(m=>m.line) } });
   if(!printed){ console.log('  every defender line in match 1:'); (r.sample||[]).forEach(l=>console.log('     '+l)); printed=true }
   per.push(r.out);
   await p.evaluate(()=>{ try{ leaveLive() }catch(e){} try{ doAdvance() }catch(e){} }); await p.waitForTimeout(400) }
 per.forEach((o,i)=>{ Object.keys(o).forEach(k=>console.log('  match '+(i+1)+'  '+k.padEnd(16)
   +'men with a line '+String(o[k].men).padStart(3)+'   of them defenders '+String(o[k].defenders).padStart(3)
   +'   tackles made '+String(o[k].made).padStart(3)+'   missed '+String(o[k].missed).padStart(3))) });
 await b.close(); })();
