/* Soccer is the only sport with no per-man draw. Before building one, measure whether rating ALREADY decides who
   scores. One forward at 85, another at 45, everyone else 60 so the squad mean holds. Count goals (p.gl). */
const {chromium}=require('playwright'), path=require('path');
const GAMES=+(process.argv[2]||34), SEEDS=+(process.argv[3]||3);
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 let hi=0, lo=0, mid=0, runs=0, hiName='', loName='', pos='';
 for(let s=0;s<SEEDS;s++){
   await pg.goto('file://'+path.resolve('/Users/ianbott/football-coach-new/dist','soccer-coach.html'));
   await pg.waitForTimeout(250);
   const r=await pg.evaluate(([GAMES,seed])=>{
     newDynasty('Arsenal',seed,'T'); S.title=false; S.guide=false; S.highlights='none';
     const my=S.myTeam, R=SEA.roster[my]||[];
     R.forEach(p=>{ if(p)p.r=60 });
     const byPos={}; R.forEach((p,i)=>{ if(!p||!p.p)return; (byPos[p.p]=byPos[p.p]||[]).push(i) });
     /* a forward if there is one, else the most populous position with two men */
     const fwd=['ST','FW','CF','LW','RW'].find(k=>byPos[k]&&byPos[k].length>=2);
     const pos=fwd||Object.keys(byPos).filter(k=>byPos[k].length>=2)
       .sort((a,b)=>byPos[b].length-byPos[a].length)[0];
     if(!pos)return {err:'no position with two men'};
     const a=byPos[pos][0], c=byPos[pos][1];
     R[a].r=85; R[c].r=45;
     /* goals live in car.goals, probed not guessed: car={g,goals,ast,shots,yrs,min} */
     const g0=R.map(p=>(p&&p.car&&p.car.goals)||0);
     let g=0, threw=null;
     /* car banks at the season's end, so run the season OUT rather than stopping at a game count */
     try{ while(g++<1500&&SEA.phase!=='done'){ doAdvance();
       let n=0; while(live&&!live.done&&n++<9000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() } } }
     catch(e){ threw=String(e&&e.message||e).slice(0,120) }
     if(SEA.phase==='done')doAdvance();   /* cross the line so the season banks */
     const R2=SEA.roster[my]||[];
     const got=i=>(((R2[i]&&R2[i].car&&R2[i].car.goals)||0)-(g0[i]||0));
     let others=0; R2.forEach((p,i)=>{ if(i!==a&&i!==c)others+=got(i) });
     return {pos:pos, hi:got(a), lo:got(c), others:others, threw:threw,
       hiName:R2[a]&&R2[a].n, loName:R2[c]&&R2[c].n, played:g-1};
   },[GAMES,5+s]);
   if(r.err||r.threw){ console.log('    seed '+s+': '+(r.err||('THREW: '+r.threw))); continue }
   hi+=r.hi; lo+=r.lo; mid+=r.others; runs++; pos=r.pos; hiName=r.hiName; loName=r.loName;
   console.log('    seed '+s+' ('+r.played+' games, pos '+r.pos+'): 85 '+r.hiName+' scored '+r.hi
     +', 45 '+r.loName+' scored '+r.lo+', the rest '+r.others);
 }
 if(runs){
   console.log('    TOTAL over '+runs+' seasons: rating 85 scored '+hi+', rating 45 scored '+lo+', all others '+mid);
   console.log('    RATIO 85 over 45: '+(lo?Math.round(hi/lo*100)/100:'n/a (the 45 never scored)')
     +'    football is 1.59 before its play engine and 2.10 after');
 }
 if(errs.length)console.log('    PAGE ERRORS: '+errs.slice(0,2).join(' | ').slice(0,200));
 await b.close(); })();
