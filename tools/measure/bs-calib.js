/* Baseball's shown win chance against reality. KNOWN-SOFT records it soft by a mean of 5.8 points, worst
   Cincinnati showing 46% while winning 36%. The number on screen is a probability, so the honest test is a
   CALIBRATION CURVE: for each game, record the chance shown BEFORE it is played, then whether the team won, then
   bucket by shown chance and compare each bucket against the realized rate INSIDE that bucket. That is not the
   ratio-of-averages comparison that wrecked the fg column and the hockey shot tally. */
const {chromium}=require('playwright'), path=require('path');
const SEASONS=+(process.argv[2]||3), TEAM=process.argv[3]||'Seattle';
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 const all=[];
 for(let s=0;s<SEASONS;s++){
   await pg.goto('file://'+path.resolve('/Users/ianbott/football-coach-new/dist','baseball-coach-pro.html'));
   await pg.waitForTimeout(250);
   const r=await pg.evaluate(([seed,TEAM])=>{
     newDynasty(TEAM,seed,'T'); S.title=false; S.guide=false; S.highlights='none';
     const my=S.myTeam, rows=[];
     if(typeof winProb!=='function')return {err:'winProb not on the page'};
     if(typeof planFree!=='function')return {err:'planFree not on the page'};
     /* SEA.weeks holds only games ALREADY PLAYED (0 before the first advance, 15 after), so the fixture must come
        from SEA.sched: {week, home, away, conf, neutral, ser, sg, sn}. Price the fixture at the current step, then
        advance, then match the played game back by the two team names. */
     const nextMine=()=>{ const st=SEA.step;
       for(const f of (SEA.sched||[])) if(f&&f.week===st&&(f.home===my||f.away===my))return f; return null };
     const playedAt=(st,f)=>{ const w=(SEA.weeks||[])[st]; if(!w)return null;
       return ((w.games)||[]).find(g=>g&&g.hp!=null&&g.home===f.home&&g.away===f.away)||null };
     let guard=0, threw=null;
     try{
       while(guard++<4000&&SEA.phase!=='done'){
         const st=SEA.step, f=nextMine();
         let shown=null, home=null;
         if(f){ home=(f.home===my);
           try{ shown=planFree(()=>winProb(my, home?f.away:f.home, home, !!f.neutral)) }catch(e){ shown=null } }
         doAdvance();
         let k=0; while(live&&!live.done&&k++<9000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() }
         if(f&&shown!=null){
           const g=playedAt(st,f);
           if(g){ const mine=home?g.hp:g.ap, theirs=home?g.ap:g.hp;
             if(mine!==theirs)rows.push([Math.round(shown*1000)/1000, mine>theirs?1:0]) }
         }
       }
     }catch(e){ threw=String(e&&e.message||e).slice(0,110) }
     return {rows:rows, threw:threw, team:my};
   },[5+s,TEAM]);
   if(r.err){ console.log('    '+r.err); break }
   if(r.threw)console.log('    season '+s+' threw after '+r.rows.length+' games: '+r.threw);
   console.log('    '+TEAM+' season '+s+': '+r.rows.length+' decided games recorded');
   r.rows.forEach(x=>all.push(x));
 }
 if(all.length){
   const B=[[0,.35],[.35,.45],[.45,.55],[.55,.65],[.65,1.01]];
   console.log('    shown-chance bucket |   n   | mean shown | actually won | gap (points) | SE');
   let worst=0, wsum=0, wn=0;
   B.forEach(([lo,hi])=>{ const g=all.filter(x=>x[0]>=lo&&x[0]<hi); if(!g.length)return;
     const ms=g.reduce((a,x)=>a+x[0],0)/g.length, mw=g.reduce((a,x)=>a+x[1],0)/g.length;
     const se=Math.sqrt(Math.max(1e-9,mw*(1-mw)/g.length));
     const gap=(mw-ms)*100;
     if(Math.abs(gap)>Math.abs(worst))worst=gap; wsum+=Math.abs(gap)*g.length; wn+=g.length;
     console.log('        '+(lo*100).toFixed(0).padStart(3)+' to '+(hi*100).toFixed(0).padStart(3)
       +'        |'+String(g.length).padStart(6)+' |'+(ms*100).toFixed(1).padStart(10)+'% |'
       +(mw*100).toFixed(1).padStart(12)+'% |'+gap.toFixed(1).padStart(12)+' |'+(se*100).toFixed(1).padStart(6));
   });
   console.log('    games '+all.length+'; worst bucket gap '+worst.toFixed(1)
     +' points; mean absolute gap '+(wn?(wsum/wn).toFixed(1):'n/a')+' points');
   console.log('    KNOWN-SOFT claims a mean of 5.8 points out, worst 46% shown against 36% won');
 }
 if(errs.length)console.log('    PAGE ERRORS: '+errs.slice(0,2).join(' | ').slice(0,190));
 await b.close(); })();
