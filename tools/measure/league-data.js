/* Round 142 item 2: what does the app KNOW about the rest of the league while the user's game is being played?
   If the step's other games are already resolved, an around-the-league strip is a display job; if they are
   computed only when the step advances, it needs the engine to sim them progressively, which is a far bigger
   change and is gated by tonight's no-engine-change default. */
const {chromium,devices}=require('playwright'), path=require('path');
const DIR=path.resolve(process.env.DIST||'dist/site');
const PAGES=[['cfb','football-coach.html','Alabama'],['nfl','football-coach-pro.html','Denver'],
  ['nba','basketball-coach-pro.html','Boston'],['nhl','hockey-coach-pro.html','Boston'],
  ['epl','soccer-coach.html','Arsenal'],['mlb','baseball-coach-pro.html','Seattle']];
(async()=>{ const b=await chromium.launch();
 for(const [tag,f,team] of PAGES){
  const ctx=await b.newContext({...devices['iPhone 13']}), p=await ctx.newPage();
  await p.goto('file://'+path.resolve(DIR,f)); await p.waitForTimeout(400);
  await p.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty(t,5,'T');
    S.title=false; S.guide=false; view='team'; render() },team);
  let on=false;
  for(let k=0;k<30;k++){ await p.evaluate(()=>doAdvance()); await p.waitForTimeout(170);
    if(await p.evaluate(()=>!!live&&!live.done)){ on=true; break } }
  if(!on){ console.log('  FAIL '+tag+': no live game reached'); await ctx.close(); continue }
  const r=await p.evaluate(()=>{
    /* Look everywhere a fixture or a result could be, rather than at the two containers I happened to guess:
       any array of game-shaped objects on SEA, how many carry a score, and how many are the user's own. */
    const out={step:SEA.step, keys:Object.keys(SEA), holders:[]};
    const isGame=g=>g&&typeof g==="object"&&("home" in g)&&("away" in g);
    const walk=(v,name,depth)=>{ if(depth>2||!v||typeof v!=="object")return;
      if(Array.isArray(v)){
        const games=v.filter(isGame);
        if(games.length){ out.holders.push(name+": "+games.length+" games, "+
            games.filter(g=>g.hs!=null&&g.as!=null).length+" scored, "+
            games.filter(g=>g.home===U.my||g.away===U.my).length+" mine"); return }
        v.slice(0,40).forEach((x,i)=>walk(x,name+"["+i+"]",depth+1)); return }
      Object.keys(v).slice(0,40).forEach(k=>walk(v[k],name+"."+k,depth+1)) };
    walk(SEA,"SEA",0);
    out.liveHasOthers=!!(live&&(live.others||live.around||live.league));
    return out });
  console.log('  '+tag+' at step '+r.step+', live carries others: '+r.liveHasOthers);
  console.log('        '+(r.holders.length?r.holders.join('\n        '):'NO container on SEA holds a game-shaped object at all'));
  await ctx.close();
 }
 await b.close();
})();
