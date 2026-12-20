/* Decoding the packed gl log was a dead end and cost four heartbeats. This needs no decoding: set every striker
   to the same rating, run a full season, and read the team's league goals from the game scores, which are already
   validated. Three arms at 45, 60 and 85. If goals do not move, soccer ignores rating at the sharp end. */
const {chromium}=require('playwright'), path=require('path');
const SEEDS=+(process.argv[2]||3);
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 const arms={};
 for(const RATE of [45,60,85]){
   const per=[];
   for(let s=0;s<SEEDS;s++){
     await pg.goto('file://'+path.resolve('/Users/ianbott/football-coach-new/dist','soccer-coach.html'));
     await pg.waitForTimeout(250);
     const r=await pg.evaluate(([RATE,seed])=>{
       newDynasty('Arsenal',seed,'T'); S.title=false; S.guide=false; S.highlights='none';
       const my=S.myTeam, R=SEA.roster[my]||[];
       /* everyone to 60, then every striker to the arm's rating */
       /* THE WHOLE SQUAD, not just the strikers: does team rating move goals at all? */
       let n=0; R.forEach(p=>{ if(p){ p.r=RATE; n++ } });
       let threw=null;
       try{ let g=0; while(g++<1500&&SEA.phase!=='done'){ doAdvance();
         let k=0; while(live&&!live.done&&k++<9000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() } } }
       catch(e){ threw=String(e&&e.message||e).slice(0,120) }
       let gf=0, ga=0, pl=0;
       (SEA.weeks||[]).forEach(w=>((w&&w.games)||[]).forEach(x=>{ if(!x||x.hp==null)return;
         if(x.home===my){ gf+=x.hp; ga+=x.ap; pl++ } else if(x.away===my){ gf+=x.ap; ga+=x.hp; pl++ } }));
       return {strikers:n, gf:gf, ga:ga, played:pl, threw:threw};
     },[RATE,5+s]);
     if(r.threw){ console.log('    rate '+RATE+' seed '+s+': THREW '+r.threw); continue }
     if(r.played)per.push({gpg:r.gf/r.played, gf:r.gf, pl:r.played, st:r.strikers});
   }
   if(per.length){
     const m=per.reduce((a,x)=>a+x.gpg,0)/per.length;
     const sd=Math.sqrt(per.reduce((a,x)=>a+(x.gpg-m)*(x.gpg-m),0)/Math.max(1,per.length-1));
     arms[RATE]={mean:m, sd:sd, n:per.length, st:per[0].st,
       each:per.map(x=>x.gf+'/'+x.pl).join('  ')};
     console.log('    whole squad at '+RATE+' ('+per[0].st+' men): '+per.length+' seasons, '
       +Math.round(m*1000)/1000+' goals a game (sd '+Math.round(sd*1000)/1000+')   each: '+arms[RATE].each);
   }
 }
 if(arms[45]&&arms[85]){
   const d=arms[85].mean-arms[45].mean;
   const se=Math.sqrt(arms[45].sd*arms[45].sd/arms[45].n+arms[85].sd*arms[85].sd/arms[85].n);
   console.log('    85 MINUS 45: '+(d>=0?'+':'')+Math.round(d*1000)/1000+' goals a game, '
     +Math.round(Math.abs(d)/Math.max(1e-9,se)*100)/100+' SE');
 }
 if(errs.length)console.log('    PAGE ERRORS: '+errs.slice(0,2).join(' | ').slice(0,200));
 await b.close(); })();
