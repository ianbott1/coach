/* The box score credits whoever d.pn names, and recAll derives pn from the highlight clips. So: do the clips pick
   men by RATING or by slot? Lopsided roster, then count who pn actually credits. */
const {chromium}=require('playwright'), path=require('path');
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 for(const V of [59,61]){
   await pg.goto('file://'+path.resolve('/Users/ianbott/football-coach-new/dist','football-coach-pro.html'));
   await pg.waitForTimeout(250);
   const r=await pg.evaluate((V)=>{
     newDynasty('Kansas City',5,'T'); S.title=false; S.guide=false; S.highlights='none';
     U.engV=V; ENGINE_V=V;
     const my=S.myTeam, R=SEA.roster[my]||[];
     /* lopsided but mean-preserving: the two receivers split 85 and 45, everyone else 60 */
     const tag={};
     R.forEach((p,i)=>{ if(!p)return; p.r=60; tag[i]=60 });
     const wr=[], wr2=[];
     R.forEach((p,i)=>{ if(!p)return; if(p.p==='WR')wr.push(i); if(p.p==='WR2')wr2.push(i) });
     if(wr[0]!=null){ R[wr[0]].r=85; tag[wr[0]]=85 }
     if(wr2[0]!=null){ R[wr2[0]].r=45; tag[wr2[0]]=45 }
     let g=0; while(g++<40&&SEA.phase!=='done'){ doAdvance();
       let n=0; while(live&&!live.done&&n++<9000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() } }
     /* count pn credits by the rating of the man credited */
     const G=[].concat(...(SEA.weeks||[]).map(w=>(w&&w.games)||[]));
     const byRating={}; let entries=0, mineDrives=0;
     G.forEach(x=>{ if(!x||!Array.isArray(x.drives))return;
       const iAmHome=x.home===my, iAmAway=x.away===my; if(!iAmHome&&!iAmAway)return;
       x.drives.forEach(d=>{ if(!d||!Array.isArray(d.pn))return;
         if(d.home!==iAmHome)return;
         mineDrives++;
         d.pn.forEach(e=>{ if(!Array.isArray(e))return; const ri=e[1];
           if(ri==null||ri<0)return; const rr=tag[ri]; if(rr==null)return;
           entries++; byRating[rr]=(byRating[rr]||0)+1 }) }) });
     return {V:V, on:(typeof fbPlayOn==='function')?fbPlayOn():false,
       drives:mineDrives, entries:entries, byRating:byRating,
       star:wr[0], scrub:wr2[0]};
   },V);
   const k=Object.keys(r.byRating).sort((a,b)=>b-a);
   console.log('    engine '+r.V+' (play engine on: '+r.on+'): '+r.drives+' of my drives carried pn, '+r.entries+' credits');
   k.forEach(rr=>console.log('        rating '+rr+': '+r.byRating[rr]+' credits'));
   if(r.byRating[85]!=null&&r.byRating[45]!=null)
     console.log('        85 against 45: '+r.byRating[85]+' vs '+r.byRating[45]
       +'   ratio '+Math.round(r.byRating[85]/Math.max(1,r.byRating[45])*100)/100);
 }
 if(errs.length)console.log('    PAGE ERRORS: '+errs.slice(0,2).join(' | ').slice(0,200));
 await b.close(); })();
