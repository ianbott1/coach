/* Grokbot asked for this himself: "a profile of the roster and trades tabs to settle whether it is the game or his
   machine", after clicks took 20 to 75 seconds or never landed late in his hockey session. It is also now the one
   explanation that covers both of his game-breakers, since a click that lands 20 seconds late lands on whatever
   occupies that pixel by then.
   So: how long does the game take to DRAW each tab? Measured in the page with performance.now around the real
   render, at several points.

   KNOWN LIMITATION, and it matters: the "extra seasons" loop does NOT age the career. Every row comes back at year
   2026 with history 0, because the loop cannot run an offseason to its end, so all three rows profile a FRESH
   career. Grokbot's slowness was "late in the session", which is exactly the case this tool cannot reach. Do not
   read its figures as covering an aged career. Fixing that means driving a real summer, which is the next thing
   this tool needs. */
const {chromium}=require('playwright'); const path=require('path');
const DIST=path.resolve(process.env.DIST||'dist');
const PAGES=(process.env.PAGES||'hockey-coach-pro.html,football-coach-pro.html').split(',');
(async()=>{
  const b=await chromium.launch();
  for(const f of PAGES){
    const ctx=await b.newContext({viewport:{width:1280,height:900}}); const p=await ctx.newPage();
    const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.dismiss());
    await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(600);
    await p.click('#qstart'); await p.waitForTimeout(800);
    const rows=[];
    const STEPS=(process.env.SEASONS||'0,1,3').split(',').map(Number);
    for(const seasons of STEPS){
      if(seasons){   /* ages by the difference, so the rows are cumulative rather than restarting */
        /* a real summer: advance to phase "done", open the offseason the way the game does, then COMMIT it with
           commitOffseason, which is the player's own path (99_app.js calls endSeason from inside it and sets
           U.engV, S.off=null and a fresh seasonSeed). The earlier version ran doAdvance inside the offseason,
           which never committed, so every row came back at year 2026 with history 0. */
        const aged=await p.evaluate(n=>{
          try{ S.watchMode='never' }catch(e){}
          const log=[];
          for(let s=0;s<n;s++){
            let guard=0, reachedDone=false;
            while(guard++<6000){ try{ doAdvance() }catch(e){ log.push('advance threw: '+e.message); return log }
              if(typeof SEA!=="undefined"&&SEA&&SEA.phase==='done'){ reachedDone=true; break } }
            if(!reachedDone)log.push('season '+(s+1)+': never reached phase done in '+guard
              +' advances (phase '+((typeof SEA!=="undefined"&&SEA)?SEA.phase:null)+', step '+((typeof SEA!=="undefined"&&SEA)?SEA.step:null)+', off '+!!(typeof S!=="undefined"&&S&&S.off)+')');
            if(!(typeof S!=="undefined"&&S&&S.off)&&typeof openOffseason==="function"){
              try{ openOffseason() }catch(e){ log.push('openOffseason threw: '+e.message) } }
            const y0=(typeof U!=="undefined"&&U)?U.year:null;
            if(typeof commitOffseason==="function"){
              try{ commitOffseason() }catch(e){ log.push('commitOffseason threw: '+e.message) } }
            else log.push('commitOffseason is not reachable');
            const y1=(typeof U!=="undefined"&&U)?U.year:null;
            log.push('season '+(s+1)+': year '+y0+' -> '+y1);
            if(y1===y0){ log.push('the year did not move, stopping'); break }
          }
          return log;
        }, seasons);
        if(process.env.DBG)console.log('      ageing: '+aged.join(' | ').slice(0,200));
        await p.waitForTimeout(300);
      }
      const t=await p.evaluate(()=>{
        const time=fn=>{ const a=performance.now(); try{ fn() }catch(e){ return -1 } return Math.round(performance.now()-a) };
        const out={};
        try{ gameSel=null; playerSel=null; tacticsOpen=null; live=null; flash=null }catch(e){}
        out.roster=time(()=>{ view='team'; if(typeof teamTab!=='undefined')teamTab='roster'; render() });
        out.rosterAgain=time(()=>render());
        if(typeof TD_UI!=='undefined'||document.querySelector('[data-tdclub]')!=null||true){
          out.trades=time(()=>{ view='team'; if(typeof teamTab!=='undefined')teamTab='trades'; render() });
        }
        out.scores=time(()=>{ view='scores'; render() });
        out.year=(typeof U!=='undefined'&&U)?U.year:null;
        out.men=(typeof SEA!=='undefined'&&SEA&&SEA.roster)?Object.keys(SEA.roster).reduce((n,k)=>n+(SEA.roster[k]||[]).length,0):null;
        out.hist=(typeof S!=='undefined'&&S&&S.history)?S.history.length:null;
        return out;
      });
      rows.push({seasons,...t});
    }
    console.log('    '+f.replace('-coach','').replace('.html',''));
    rows.forEach(r=>console.log('      after '+r.seasons+' extra season(s), year '+r.year
      +', '+r.men+' men, history '+r.hist
      +':  roster '+r.roster+'ms (redraw '+r.rosterAgain+'ms), trades '+r.trades+'ms, scores '+r.scores+'ms'));
    const worst=Math.max(...rows.map(r=>Math.max(r.roster,r.trades,r.scores)));
    const aged=rows.some(r=>r.hist>0||r.year>rows[0].year);
    console.log('      worst single draw: '+worst+'ms   '+(worst>1500?'>>> SLOW ENOUGH TO FEEL'
      :worst>400?'>>> noticeable but not the 20-75s he saw':'>>> fast; the draw itself is not the 20-75s'));
    console.log('      career aged across the rows: '+aged+(aged?'':'   <- so this says NOTHING about a long session'));
    if(errs.length)console.log('      page errors: '+errs[0].slice(0,80));
    await ctx.close();
  }
  await b.close();
})().catch(e=>{ console.log('    threw: '+e.message) });
