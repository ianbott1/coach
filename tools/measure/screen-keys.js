/* Probe only: for each key a screen renders that does not open, say which view wrote it, whether the postgame
   screen wrote the same key (so the clicked group already asked it), and whether its game is in the weeks record. */
const path=require('path'); const {load}=require(require('path').join(__dirname,'..','..','test','harness.js'));
const DIST=path.resolve(process.env.DIST||require('path').join(__dirname,'..','..','dist'));
const ROWS=[['football-coach.html','Alabama',5],['football-coach-pro.html','Denver',5],['basketball-coach.html','Duke',5],
  ['basketball-coach-pro.html','Orlando',5],['hockey-coach-pro.html','Vegas',5],['soccer-coach.html','Arsenal',5],
  ['baseball-coach-pro.html','Seattle',5]];
const dec=s=>String(s).replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
const only=process.argv[2];
for(const [f,t,st] of ROWS){ if(only&&!f.startsWith(only))continue;
  const A=load({file:path.join(DIST,f),settable:['gameSel','flash','live','view'],
    expose:['S','SEA','NAMES','newDynasty','doAdvance','live','liveTick','answerLive','flash','gameSel',
            'gamePageGame','heroResult','myTeamView','scoresView','standingsView','dynastyView','newsBlock']});
  A.newDynasty(t,st,'T');
  const sel=key=>{ const [w,h,a,c,ser,no]=key.split('|');
    return {w:+w,home:h,away:a,cup:c==='1',series:ser==null?null:ser,no:no==null?null:+no} };
  const clicked=new Set(); const seen={}; const dead=[]; let keys=0, nb=0, nbDead=0;
  for(let k=0;k<400&&A.SEA.phase!=='done';k++){
    A.doAdvance(); let m=0; while(A.live&&!A.live.done&&m++<6000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[A.live.ask.dp.opts.length-1][0]):A.liveTick() }
    if(A.flash&&A.flash.step!=null)for(const x of String(A.heroResult()||'').matchAll(/data-gamepage="([^"]+)"/g))clicked.add(dec(x[1]));
    if(A.SEA.phase!=='week'&&A.SEA.phase!=='done'){
      for(const fn of ['myTeamView','scoresView','standingsView','dynastyView','newsBlock']){
        if(typeof A[fn]!=='function')continue; let h='';
        try{ h=String(A[fn]()||'') }catch(e){ seen[fn+' THREW']=(seen[fn+' THREW']||0)+1; continue }
        for(const x of h.matchAll(/data-gamepage="([^"]+)"/g)){ const key=dec(x[1]); keys++;
          seen[fn]=(seen[fn]||0)+1; if(fn==='newsBlock')nb++;
          const keep=A.gameSel; A.gameSel=sel(key); let R=null; try{ R=A.gamePageGame() }catch(e){} A.gameSel=keep;
          if(!R){ if(fn==='newsBlock')nbDead++;
            const W=A.SEA.weeks[sel(key).w], S2=sel(key);
            const inW=!!(W&&W.games&&W.games.some(g=>g.home===S2.home&&g.away===S2.away&&!!g.cup===!!S2.cup));
            dead.push(`${fn} ${A.SEA.phase} ${key} inClicked=${clicked.has(key)} inWeeks=${inW}`) } } } } }
  console.log(`${f}: ${keys} keys judged, by view ${JSON.stringify(seen)}; newsBlock ${nb} keys ${nbDead} dead; ${dead.length} dead in all`);
  dead.forEach(x=>console.log('   '+x));
}
