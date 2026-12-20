/* PHASE 4. Which sport's box score answers LEAST to rating? Same proven construction as pn-rating.js: give one
   position a star and a scrub while holding the team mean at 60, play games, count who d.pn actually credits.
   A ratio near 1.00 means rating barely decides who does things. Build the flattest first. */
const {chromium}=require('playwright'), path=require('path');
const JOBS=[['basketball-coach.html','Duke'],['basketball-coach-pro.html','Boston'],
            ['hockey-coach-pro.html','Toronto'],['soccer-coach.html','Arsenal'],
            ['baseball-coach-pro.html','Seattle']];
(async()=>{ const b=await chromium.launch();
 for(const [FILE,TEAM] of JOBS){
   const pg=await b.newPage({viewport:{width:1200,height:900}});
   const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
   try{
     await pg.goto('file://'+path.resolve('/Users/ianbott/football-coach-new/dist',FILE));
     await pg.waitForTimeout(300);
     const r=await pg.evaluate((TEAM)=>{
       newDynasty(TEAM,5,'T'); S.title=false; S.guide=false; S.highlights='none';
       const my=S.myTeam, R=SEA.roster[my]||[];
       /* hold the mean at 60, then split one position into a star and a scrub */
       const tag={}; R.forEach((p,i)=>{ if(!p)return; p.r=60; tag[i]=60 });
       const byPos={}; R.forEach((p,i)=>{ if(!p||!p.p)return; (byPos[p.p]=byPos[p.p]||[]).push(i) });
       const pos=Object.keys(byPos).filter(k=>byPos[k].length>=2)
         .sort((a,b)=>byPos[b].length-byPos[a].length)[0];
       if(!pos)return {err:'no position with two men'};
       const star=byPos[pos][0], scrub=byPos[pos][1];
       R[star].r=85; tag[star]=85; R[scrub].r=45; tag[scrub]=45;
       let g=0, threw=null;
       try{ while(g++<30&&SEA.phase!=='done'){ doAdvance();
         let n=0; while(live&&!live.done&&n++<9000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() } } }
       catch(e){ threw=String(e&&e.message||e).slice(0,120) }
       const G=[].concat(...(SEA.weeks||[]).map(w=>(w&&w.games)||[]));
       const byRating={}; let entries=0, drives=0, games=0;
       G.forEach(x=>{ if(!x)return; const iAmHome=x.home===my, iAmAway=x.away===my;
         if(!iAmHome&&!iAmAway)return; games++;
         if(!Array.isArray(x.drives))return;
         x.drives.forEach(d=>{ if(!d||!Array.isArray(d.pn))return;
           if(d.home!=null&&d.home!==iAmHome)return;
           drives++;
           d.pn.forEach(e=>{ if(!Array.isArray(e))return; const ri=e[1];
             if(ri==null||ri<0)return; const rr=tag[ri]; if(rr==null)return;
             entries++; byRating[rr]=(byRating[rr]||0)+1 }) }) });
       return {pos:pos, games:games, drives:drives, entries:entries, byRating:byRating, threw:threw,
         engv:typeof ENGINE_V!=='undefined'?ENGINE_V:null};
     },TEAM);
     if(r.err||r.threw){ console.log('    '+FILE+': '+(r.err||('THREW: '+r.threw))) }
     else {
       const hi=r.byRating[85]||0, lo=r.byRating[45]||0;
       console.log('    '+FILE.replace('.html','').padEnd(24)+' pos '+String(r.pos).padEnd(4)
         +' '+r.games+' games, '+r.drives+' units with pn, '+r.entries+' credits'
         +'   85:'+hi+' 45:'+lo+'   RATIO '+(lo?Math.round(hi/lo*100)/100:'n/a (45 never credited)'));
     }
     if(errs.length)console.log('        page error: '+errs[0].slice(0,140));
   }catch(e){ console.log('    '+FILE+': harness error '+String(e&&e.message).slice(0,140)) }
   await pg.close();
 }
 await b.close(); })();
