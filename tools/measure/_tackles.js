/* Round 153, Tier 0.1. Ian: "Only six players are making tackles in a game which seems wrong". Print the shape of
   what the box score actually shows before counting anything.
     node tools/measure/_tackles.js [dist] */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||'dist';
(async()=>{ const b=await chromium.launch();
 const p=await (await b.newContext({viewport:{width:1280,height:1400}})).newPage();
 await p.goto('file://'+path.resolve(DIST,'football-coach.html')); await p.waitForTimeout(400);
 await p.evaluate(()=>{ newDynasty('Alabama',7,'T'); S.title=false; S.guide=false; render() });
 for(let i=0;i<4;i++){ await p.evaluate(()=>doAdvance()); await p.waitForTimeout(500);
   const done=await p.evaluate(()=>SEA.weeks&&SEA.weeks.length>0); if(done)break }
 const shape=await p.evaluate(()=>{ const w=(SEA.weeks[0]&&SEA.weeks[0].games)||[], g=w.find(x=>x.drives)||w[0];
   if(!g)return {none:1};
   const keys=Object.keys(g);
   /* the men's lines as the game page shows them */
   let box=''; try{ box=sportBox(g)||'' }catch(e){ box='threw '+e.message }
   const txt=box.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
   return {keys:keys.slice(0,16), boxChars:box.length, head:txt.slice(0,300)} });
 console.log('  game keys: '+JSON.stringify(shape.keys));
 console.log('  box chars: '+shape.boxChars);
 console.log('  box text:  '+(shape.head||'').slice(0,260));
 /* and the per-man stat log, which is where tkl lives */
 const men=await p.evaluate(()=>{ const R=(SEA.roster&&SEA.roster[S.myTeam])||[];
   const withG=R.filter(x=>x.st2&&x.st2.g);
   const tk=R.filter(x=>x.st2&&x.st2.g&&(x.st2.g.tkl||x.st2.g.tk));
   return {roster:R.length, withAnyGameLine:withG.length, withTackles:tk.length,
           sample:withG.slice(0,3).map(x=>({r:x.r, g:Object.keys(x.st2.g).slice(0,8)}))} });
 console.log('  roster '+men.roster+', men with a game line '+men.withAnyGameLine+', with tackles '+men.withTackles);
 console.log('  sample: '+JSON.stringify(men.sample));
 await b.close(); })();
