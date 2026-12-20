/* One season per arm gave -2.0 on the pro page and +1.5 on the college page: opposite signs, so season-to-season
   variance swamps the effect. Play several seasons per arm and compare league scoring properly. */
const {chromium}=require('playwright'), path=require('path');
const FILE=process.argv[2]||'football-coach-pro.html', TEAM=process.argv[3]||'Kansas City',
      SEASONS=+(process.argv[4]||5);
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 const res={};
 for(const V of [59,61]){
   const pts=[]; let threw=null, seasons=0;
   for(let s=0;s<SEASONS;s++){
     await pg.goto('file://'+path.resolve('/Users/ianbott/football-coach-new/dist',FILE));
     await pg.waitForTimeout(250);
     const r=await pg.evaluate(([TEAM,V,seed])=>{
       newDynasty(TEAM,seed,'T'); S.title=false; S.guide=false; S.highlights='none';
       U.engV=V; ENGINE_V=V;
       let err=null;
       try{ let g=0; while(SEA.phase!=='done'&&g++<1500){ doAdvance();
         let n=0; while(live&&!live.done&&n++<9000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() } } }
       catch(e){ err=String(e&&e.message||e).slice(0,140) }
       const G=[].concat(...(SEA.weeks||[]).map(w=>(w&&w.games)||[]));
       let tot=0, n=0; G.forEach(g=>{ if(!g||g.hp==null||g.ap==null)return; tot+=g.hp+g.ap; n++ });
       return {err:err, n:n, avg:n?tot/n:0, on:(typeof fbPlayOn==='function')?fbPlayOn():false};
     },[TEAM,V,3+s]);
     if(r.err){ threw=r.err; break }
     if(r.n){ pts.push(r.avg); seasons++ }
   }
   const m=pts.reduce((a,x)=>a+x,0)/Math.max(1,pts.length);
   const sd=Math.sqrt(pts.reduce((a,x)=>a+(x-m)*(x-m),0)/Math.max(1,pts.length-1));
   res[V]={seasons:seasons, mean:Math.round(m*100)/100, sd:Math.round(sd*100)/100,
     each:pts.map(x=>Math.round(x*10)/10).join(', '), threw:threw};
 }
 console.log('    '+FILE+', '+SEASONS+' seasons per arm, combined points a game across the whole league');
 [59,61].forEach(V=>{ const x=res[V];
   console.log('      engine '+V+': '+(x.threw?'THREW: '+x.threw
     :x.seasons+' seasons, mean '+x.mean+' (sd '+x.sd+')   each: '+x.each)); });
 const a=res[59], c=res[61];
 if(a&&c&&!a.threw&&!c.threw&&a.seasons>1&&c.seasons>1){
   const se=Math.sqrt(a.sd*a.sd/a.seasons+c.sd*c.sd/c.seasons);
   const d=c.mean-a.mean;
   console.log('      SHIFT: '+(d>=0?'+':'')+Math.round(d*100)/100+' points a game, '
     +Math.round(Math.abs(d)/Math.max(1e-9,se)*100)/100+' SE  (season-to-season sd is the right yardstick here)');
 }
 if(errs.length)console.log('    PAGE ERRORS ('+errs.length+'): '+errs.slice(0,2).join(' | ').slice(0,220));
 await b.close(); })();
