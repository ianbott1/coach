const {chromium}=require('playwright'), path=require('path');
(async()=>{ const b=await chromium.launch(); const p=await (await b.newContext()).newPage();
 await p.goto('file://'+path.resolve('dist',process.argv[2]||'football-coach.html')); await p.waitForTimeout(400);
 await p.evaluate(T=>{ newDynasty(T,7,'T'); S.title=false; S.guide=false; S.watchSpeed='instant'; render() }, process.argv[3]||'Alabama');
 for(let i=0;i<10;i++){ await p.evaluate(()=>{ try{ if(live)skipLive() }catch(e){} try{ doAdvance() }catch(e){} }); await p.waitForTimeout(350) }
 const r=await p.evaluate(()=>{ const W=(SEA.weeks||[]).filter(x=>x.games&&x.games.length);
   const w=W[W.length-1]; const g=(w.games||[]).find(x=>x.home===S.myTeam||x.away===S.myTeam);
   const idx=SEA.weeks.indexOf(w);
   try{ live=null }catch(e){}
   gameSel={w:idx,home:g.home,away:g.away,cup:!!g.cup,series:g.series,no:g.no}; playerSel=null; tacticsOpen=false; reveal=null; render();
   const A=document.getElementById('app');
   return { weeks:W.length, idx, found:!!g, classes:[...A.querySelectorAll('div')].slice(0,6).map(d=>d.className),
            gpage:!!A.querySelector('.gpage'), gpmeta:!!A.querySelector('.gpmeta'),
            head:A.textContent.replace(/\s+/g,' ').slice(0,180),
            resolves:(typeof gamePageGame==="function")?!!gamePageGame():null } });
 console.log('  '+JSON.stringify(r).slice(0,520));
 await b.close(); })();
