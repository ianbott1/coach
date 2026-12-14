const {chromium}=require('playwright'), path=require('path');
(async()=>{ const b=await chromium.launch(); const p=await (await b.newContext()).newPage();
 await p.goto('file://'+path.resolve('dist',process.argv[2])); await p.waitForTimeout(400);
 await p.evaluate(T=>{ newDynasty(T,7,'T'); S.title=false; S.guide=false; S.watchSpeed='instant'; render() }, process.argv[3]);
 for(let i=0;i<10;i++){ await p.evaluate(()=>{ try{ if(live)skipLive() }catch(e){} try{ doAdvance() }catch(e){} }); await p.waitForTimeout(320) }
 const r=await p.evaluate(()=>{ const W=(SEA.weeks||[]).filter(x=>x.games&&x.games.length);
   const w=W[W.length-1], g=(w.games||[]).find(x=>x.home===S.myTeam||x.away===S.myTeam), idx=SEA.weeks.indexOf(w);
   try{ live=null }catch(e){}
   gameSel={w:idx,home:g.home,away:g.away,cup:!!g.cup,series:g.series,no:g.no}; playerSel=null; tacticsOpen=false; render();
   const G=gamePageGame();
   const g0=G?G.g:null;
   const at=g0?((g0.neutral&&g0.site)?g0.site:g0.home):null;
   return { Gw:G?G.w:null, at, outdoor:!!LEAGUE.outdoor, eng:ENGINE_V,
            wx:at?wxFor(at,g0.away,SEA.year,G.w):null,
            meta:(document.querySelector('.gpmeta')||{}).textContent } });
 console.log('  '+process.argv[2].replace('-coach','').replace('.html','')+': '+JSON.stringify(r).slice(0,330));
 await b.close(); })();
