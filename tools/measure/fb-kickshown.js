/* HOW LONG IS THE LONGEST FIELD GOAL A PLAYER EVER SEES? (round 154)
   The engine's own ceiling is one thing; what the screens print is another. A simmed game kept no stall before
   round 154, so the drive chart and the box score INVENTED the length (19 to 52 yards) and every highlight clip
   drew a 42-yarder. This replays a whole season and reads the lengths out of the chart's own text.
     node tools/measure/fb-kickshown.js <cfb|nfl> [dist]                                                         */
const {chromium}=require('playwright'), path=require('path');
const LG=process.argv[2]||'nfl', DIST=path.resolve(process.argv[3]||'dist');
const F={cfb:['football-coach.html','Alabama'],nfl:['football-coach-pro.html','Chicago']}[LG];
(async()=>{ const b=await chromium.launch(); const p=await (await b.newContext({viewport:{width:1100,height:800}})).newPage();
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+path.resolve(DIST,F[0])); await p.waitForTimeout(400);
 const r=await p.evaluate(async club=>{
   newDynasty(club,7,'T'); S.title=false; S.guide=false; S.watchSpeed='instant'; S.highlights='off'; render();
   let g=0; while(g++<600){ if(live){ let n=0; while(live&&!live.done&&n++<4000){ if(live.ask){answerLive(live.ask.dp.opts[0][0]);continue} liveTick() } if(live)skipLive() }
     if(SEA.champion||SEA.phase==='done')break; try{ doAdvance() }catch(e){ return {err:String(e.message)} } }
   const made=[], miss=[], clip=[]; let games=0, stalls=0, nostall=0;
   (SEA.weeks||[]).forEach((w,wi)=>(w.games||[]).forEach(x=>{ games++;
     let gg=x.drives?x:null; if(!gg){ try{ gg=replayGame(x,wi) }catch(e){ return } }
     if(!gg||!gg.drives)return;
     let R=null; try{ R=driveScript(gg,gg.drives) }catch(e){ return }
     gg.drives.forEach((d,i)=>{ if(d.kind!=='FG'&&d.kind!=='MISS')return;
       if(d.stall!=null)stalls++; else nostall++;
       const t=(R[i]&&R[i].text)||''; const m=/(\d+)-yd (field goal|attempt)/.exec(t);
       if(m)(d.kind==='FG'?made:miss).push(+m[1]);
       /* and the length the highlight clip would draw for the same kick */
       try{ const c=(HL_SPORT.clips({g:gg,drives:gg.drives},d,'all')||[]).find(z=>z.kind==='fg'||z.kind==='miss');
         if(c&&c.dist!=null)clip.push(c.dist) }catch(e){} });
   }));
   const hist=a=>{ const o={}; a.forEach(v=>{ const k=Math.floor(v/5)*5; o[k+'-'+(k+4)]=(o[k+'-'+(k+4)]||0)+1 }); return o };
   const uniq=a=>[...new Set(a)].sort((x,y)=>x-y);
   return {games, stalls, nostall, eng:ENGINE_V,
     madeN:made.length, madeMax:Math.max(0,...made), madeHist:hist(made),
     missN:miss.length, missMax:Math.max(0,...miss),
     clipN:clip.length, clipMax:Math.max(0,...clip), clipDistinct:uniq(clip).length, clipSample:uniq(clip).slice(0,12),
     clip42:clip.filter(v=>v===42).length};   /* the fallback length: mkKick reads the 75 when a drive kept no stall, and fgDistance(75) is 42 */
 }, F[1]);
 if(r.err){ console.log('ERR '+r.err); process.exit(1) }
 console.log(`${LG} engine ${r.eng}, ${r.games} games replayed: ${r.stalls} kicks kept where they were taken from, ${r.nostall} did not`);
 console.log(`  shown on the chart: ${r.madeN} made, longest ${r.madeMax} yards; ${r.missN} missed, longest ${r.missMax}`);
 console.log(`  made by length ${JSON.stringify(r.madeHist)}`);
 console.log(`  the highlight clip's own length: ${r.clipN} kicks, ${r.clipDistinct} distinct values, longest ${r.clipMax}, ${r.clip42} of them drawn at exactly 42 yards (the no-stall fallback), sample ${JSON.stringify(r.clipSample)}`);
 if(errs.length)console.log('  PAGE ERRORS: '+errs[0]);
 await b.close(); })().catch(e=>{console.error('ERR',e.message);process.exit(1)});
