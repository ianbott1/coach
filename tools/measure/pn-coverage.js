/* The box score already credits real men for drives carrying d.pn ([kind, roster index, yards], round 101).
   How many drives carry it, with the play engine off and on? That is the real size of phase 3. */
const {chromium}=require('playwright'), path=require('path');
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 for(const V of [59,61]){
   await pg.goto('file://'+path.resolve('/Users/ianbott/football-coach-new/dist','football-coach-pro.html'));
   await pg.waitForTimeout(250);
   const r=await pg.evaluate((V)=>{
     newDynasty('Kansas City',5,'T'); S.title=false; S.guide=false; S.highlights='none';
     U.engV=V; ENGINE_V=V;
     let g=0; while(g++<6&&SEA.phase!=='done'){ doAdvance();
       let n=0; while(live&&!live.done&&n++<9000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() } }
     const G=[].concat(...(SEA.weeks||[]).map(w=>(w&&w.games)||[]));
     let drives=0, withPn=0, withPlays=0, pnSample=null, playSample=null;
     G.forEach(x=>{ if(!x||!Array.isArray(x.drives))return;
       x.drives.forEach(d=>{ if(!d)return; drives++;
         if(Array.isArray(d.pn)){ withPn++; if(!pnSample)pnSample=JSON.stringify(d.pn.slice(0,3)) }
         if(Array.isArray(d.plays)){ withPlays++; if(!playSample)playSample=JSON.stringify(d.plays[0]).slice(0,150) } }) });
     return {V:V, games:G.length, drives:drives, withPn:withPn, withPlays:withPlays,
       pnSample:pnSample, playSample:playSample,
       on:(typeof fbPlayOn==='function')?fbPlayOn():false};
   },V);
   console.log('    engine '+r.V+' (play engine on: '+r.on+'): '+r.games+' games, '+r.drives+' drives');
   console.log('        carry d.pn (box credits real men): '+r.withPn+'   carry d.plays (my engine): '+r.withPlays);
   if(r.pnSample)console.log('        a pn entry: '+r.pnSample);
   if(r.playSample)console.log('        a plays entry: '+r.playSample);
 }
 if(errs.length)console.log('    PAGE ERRORS: '+errs.slice(0,2).join(' | ').slice(0,200));
 await b.close(); })();
