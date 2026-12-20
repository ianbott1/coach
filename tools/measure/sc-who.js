/* THE ORIGINAL QUESTION, measured properly at last: in soccer, does the 85 or the 45 score the goals?
   Fixes every earlier error: the team-strength cache is refreshed after the ratings are set (else nothing is
   read); goals are taken from the packed gl log, not from car (which is backstory); OUTFIELDERS ONLY, because a
   keeper's stat columns hold saves and mixing them in is what made the earlier column sums meaningless; and the
   goals column is identified by matching the squad total against the team's real league goals. */
const {chromium}=require('playwright'), path=require('path');
const SEEDS=+(process.argv[2]||2);
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 let HI=0, LO=0, TOT=0, COL=null;
 for(let s=0;s<SEEDS;s++){
   await pg.goto('file://'+path.resolve('/Users/ianbott/football-coach-new/dist','soccer-coach.html'));
   await pg.waitForTimeout(250);
   const r=await pg.evaluate(([seed])=>{
     newDynasty('Arsenal',seed,'T'); S.title=false; S.guide=false; S.highlights='none';
     const my=S.myTeam, R=SEA.roster[my]||[];
     R.forEach(p=>{ if(p)p.r=60 });
     const st=[]; R.forEach((p,i)=>{ if(p&&(p.p==='ST'||p.p==='FW'||p.p==='CF'))st.push(i) });
     if(st.length<2)return {err:'fewer than two strikers'};
     R[st[0]].r=85; R[st[1]].r=45;
     const hiI=st[0], loI=st[1], hiN=R[hiI].n, loN=R[loI].n;
     /* THE REFRESH, without which nothing below is read at all */
     let elo0=null, elo1=null;
     try{ elo0=SEA.talent.base[my]; SEA.talent.base[my]=rosterElo(R); elo1=SEA.talent.base[my] }catch(e){}
     let threw=null;
     try{ let g=0; while(g++<1500&&SEA.phase!=='done'){ doAdvance();
       let k=0; while(live&&!live.done&&k++<9000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() } } }
     catch(e){ threw=String(e&&e.message||e).slice(0,100) }
     let teamFor=0, pl=0;
     (SEA.weeks||[]).forEach(w=>((w&&w.games)||[]).forEach(x=>{ if(!x||x.hp==null)return;
       if(x.home===my){ teamFor+=x.hp; pl++ } else if(x.away===my){ teamFor+=x.ap; pl++ } }));
     const R2=SEA.roster[my]||[];
     const W=11;
     /* sum each stat column over OUTFIELDERS only */
     const cols=[0,0,0,0,0];
     const per=(i)=>{ const G=R2[i]&&R2[i].gl; const o=[0,0,0,0,0];
       if(Array.isArray(G))for(let j=0;j+W<=G.length;j+=W)for(let c=0;c<5;c++)o[c]+=G[j+6+c]||0;
       return o };
     R2.forEach((p,i)=>{ if(!p||p.p==='GK')return; const o=per(i); for(let c=0;c<5;c++)cols[c]+=o[c] });
     return {teamFor:teamFor, played:pl, cols:cols, hi:per(hiI), lo:per(loI),
       hiN:hiN, loN:loN, elo0:elo0, elo1:elo1, threw:threw};
   },[5+s]);
   if(r.err||r.threw){ console.log('    seed '+s+': '+(r.err||('THREW '+r.threw))); continue }
   /* the goals column is the one whose outfielder total sits closest to the team's real goals */
   let best=0, bd=1e9;
   r.cols.forEach((v,c)=>{ const d=Math.abs(v-r.teamFor); if(d<bd){ bd=d; best=c } });
   COL=best;
   console.log('    seed '+s+': team scored '+r.teamFor+' in '+r.played+' games, elo '
     +Math.round(r.elo0)+' -> '+Math.round(r.elo1));
   console.log('      outfielder column sums '+JSON.stringify(r.cols)+'  -> goals is column '+best
     +' (off by '+bd+')');
   console.log('      85 '+r.hiN+': '+r.hi[best]+' goals      45 '+r.loN+': '+r.lo[best]+' goals');
   HI+=r.hi[best]; LO+=r.lo[best]; TOT+=r.teamFor;
 }
 if(HI+LO>0)console.log('    TOTAL: the 85 scored '+HI+', the 45 scored '+LO
   +'    ratio '+(LO?Math.round(HI/LO*100)/100:'n/a')+'   (football: 1.59 before its engine, 2.10 after)');
 if(errs.length)console.log('    PAGE ERRORS: '+errs.slice(0,2).join(' | ').slice(0,200));
 await b.close(); })();
