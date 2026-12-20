/* Is the 8-to-9 point overstatement the probability model, or ME? Every game measured so far was played by the
   team I control, answering each live prompt with opts[0][0], the first option, while the AI sides chose properly.
   A badly managed side underperforms its projection whatever its strength, which is exactly the shape seen.
   So price the games I do NOT play: every fixture between two AI clubs, winProb(home, away, true, neutral),
   against that game's own result. Same model, same path, no choices of mine anywhere in it. */
const {chromium}=require('playwright'), path=require('path');
const SEASONS=+(process.argv[2]||2), PAGE=process.argv[3]||'baseball-coach-pro.html', TEAM=process.argv[4]||'Seattle';
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 const all=[];
 for(let s=0;s<SEASONS;s++){
   await pg.goto('file://'+path.resolve('/Users/ianbott/football-coach-new/dist',PAGE));
   await pg.waitForTimeout(250);
   const r=await pg.evaluate(([seed,TEAM])=>{
     newDynasty(TEAM,seed,'T'); S.title=false; S.guide=false; S.highlights='none';
     const my=S.myTeam, rows=[];
     let guard=0, threw=null;
     try{
       while(guard++<4000&&SEA.phase!=='done'){
         const st=SEA.step;
         /* price every fixture of this step that does NOT involve my team */
         const fx=(SEA.sched||[]).filter(f=>f&&f.week===st&&f.home!==my&&f.away!==my);
         const priced=[];
         for(const f of fx){ let p=null;
           try{ p=planFree(()=>winProb(f.home, f.away, true, !!f.neutral)) }catch(e){ p=null }
           if(p!=null)priced.push([f,p]) }
         doAdvance();
         let k=0; while(live&&!live.done&&k++<9000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() }
         const w=(SEA.weeks||[])[st];
         if(w)for(const [f,p] of priced){
           const g=((w.games)||[]).find(x=>x&&x.hp!=null&&x.home===f.home&&x.away===f.away);
           if(g&&g.hp!==g.ap)rows.push([Math.round(p*1000)/1000, g.hp>g.ap?1:0]);
         }
       }
     }catch(e){ threw=String(e&&e.message||e).slice(0,110) }
     return {rows:rows, threw:threw};
   },[5+s,TEAM]);
   if(r.threw)console.log('    season '+s+' threw after '+r.rows.length+': '+r.threw);
   console.log('    season '+s+': '+r.rows.length+' AI-vs-AI decided games recorded');
   r.rows.forEach(x=>all.push(x));
 }
 if(all.length){
   const B=[[0,.35],[.35,.45],[.45,.55],[.55,.65],[.65,1.01]];
   console.log('    shown-chance bucket |   n    | mean shown | home won | gap (points) | SE');
   let wsum=0, wn=0;
   B.forEach(([lo,hi])=>{ const g=all.filter(x=>x[0]>=lo&&x[0]<hi); if(!g.length)return;
     const ms=g.reduce((a,x)=>a+x[0],0)/g.length, mw=g.reduce((a,x)=>a+x[1],0)/g.length;
     const se=Math.sqrt(Math.max(1e-9,mw*(1-mw)/g.length)), gap=(mw-ms)*100;
     wsum+=Math.abs(gap)*g.length; wn+=g.length;
     console.log('        '+(lo*100).toFixed(0).padStart(3)+' to '+(hi*100).toFixed(0).padStart(3)
       +'        |'+String(g.length).padStart(7)+' |'+(ms*100).toFixed(1).padStart(10)+'% |'
       +(mw*100).toFixed(1).padStart(8)+'% |'+gap.toFixed(1).padStart(12)+' |'+(se*100).toFixed(1).padStart(6)); });
   console.log('    games '+all.length+'; mean absolute gap '+(wn?(wsum/wn).toFixed(1):'n/a')+' points');
   console.log('    the teams I PLAY came out 8 to 9 points over on every bucket; if these AI games sit near zero,');
   console.log('    the model is sound and the gap was my own first-option play, not a defect in the shown chance');
 }
 if(errs.length)console.log('    PAGE ERRORS: '+errs.slice(0,2).join(' | ').slice(0,190));
 await b.close(); })();
