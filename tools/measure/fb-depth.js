/* Does FB61_DEPTH=[0.62,0.24,0.10,0.04] match the snap shares the game itself produces? The ladder is a hard-coded
   constant in tonight's engine 61, deciding how often the first, second, third and fourth man at a position acts.
   The game's OWN allocation is visible in d.pn, which records [kind, roster index, yards] per play and is written
   by the highlight path, not by engine 61. So run at ENGINE 59, where the ladder is not in play, decode pn, rank
   each credited man by rating within his position exactly as fbPlayPool does (best first), and tally the shares. */
const {chromium}=require('playwright'), path=require('path');
const SEASONS=+(process.argv[2]||3);
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 const tally={}, posTally={};
 for(let s=0;s<SEASONS;s++){
   await pg.goto('file://'+path.resolve('/Users/ianbott/football-coach-new/dist','football-coach-pro.html'));
   await pg.waitForTimeout(250);
   const r=await pg.evaluate(([seed])=>{
     newDynasty('Kansas City',seed,'T'); S.title=false; S.guide=false; S.highlights='none';
     const my=S.myTeam;
     let guard=0, threw=null;
     try{ while(guard++<600&&SEA.phase!=='done'){ doAdvance();
       let k=0; while(live&&!live.done&&k++<9000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() } } }
     catch(e){ threw=String(e&&e.message||e).slice(0,110) }
     /* depth rank by rating within position, best first, as fbPlayPool orders them */
     const R=(SEA.roster[my]||[]);
     const byPos={};
     R.forEach((p,i)=>{ if(!p||!p.p)return; (byPos[p.p]=byPos[p.p]||[]).push([i,(+p.r||0)]) });
     Object.keys(byPos).forEach(k=>byPos[k].sort((a,b)=>b[1]-a[1]));
     const rankOf={};
     Object.keys(byPos).forEach(k=>byPos[k].forEach(([i],n)=>{ rankOf[i]=n }));
     const posOf={}; R.forEach((p,i)=>{ if(p&&p.p)posOf[i]=p.p });
     const rows=[]; let drives=0, withPn=0;
     (SEA.weeks||[]).forEach(w=>((w&&w.games)||[]).forEach(g=>{
       if(!g||!Array.isArray(g.drives))return;
       g.drives.forEach(d=>{ if(!d)return; const home=(g.home===my);
         if(d.home!==home)return; drives++;
         if(!Array.isArray(d.pn))return; withPn++;
         d.pn.forEach(e=>{ if(!Array.isArray(e))return; const idx=e[1];
           if(idx==null||rankOf[idx]==null)return;
           rows.push([posOf[idx]||'?', rankOf[idx]]) }) }) }));
     return {rows:rows, drives:drives, withPn:withPn, threw:threw};
   },[5+s]);
   if(r.threw)console.log('    season '+s+' threw: '+r.threw);
   console.log('    season '+s+': '+r.drives+' of my drives, '+r.withPn+' carried pn, '+r.rows.length+' credits');
   r.rows.forEach(([p,rk])=>{ tally[rk]=(tally[rk]||0)+1;
     posTally[p]=posTally[p]||{}; posTally[p][rk]=(posTally[p][rk]||0)+1 });
 }
 const LADDER=[0.62,0.24,0.10,0.04];
 const tot=Object.values(tally).reduce((a,x)=>a+x,0);
 if(tot){
   console.log('    depth rank | credits |  share  | FB61_DEPTH says');
   for(let k=0;k<6;k++){ const c=tally[k]||0; if(!c&&k>3)continue;
     console.log('        '+(k+1)+'       |'+String(c).padStart(8)+' |'+(c/tot*100).toFixed(1).padStart(7)+'% |'
       +(LADDER[k]!=null?(LADDER[k]*100).toFixed(1)+'%':'(no rung)').padStart(10)); }
   console.log('    total credits '+tot);
   const top=(tally[0]||0)/tot;
   console.log('    the ladder puts '+(LADDER[0]*100).toFixed(0)+'% on the first man; the game itself puts '
     +(top*100).toFixed(1)+'%');
   /* per position, since one ladder is used for every position */
   Object.keys(posTally).sort().slice(0,9).forEach(p=>{
     const t=Object.values(posTally[p]).reduce((a,x)=>a+x,0);
     if(t<30)return;
     const sh=[0,1,2,3].map(k=>((posTally[p][k]||0)/t*100).toFixed(0)+'%').join(' ');
     console.log('        '+p.padEnd(5)+' n='+String(t).padStart(6)+'   first four rungs: '+sh); });
 }
 if(errs.length)console.log('    PAGE ERRORS: '+errs.slice(0,2).join(' | ').slice(0,190));
 await b.close(); })();
