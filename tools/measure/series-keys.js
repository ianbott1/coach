/* Does any screen write a game-page key that more than one played game answers? gpButton carries the series and the
   game number where a game has them, but gameLine (the whole card, round 136) and scheduleHTML (the score button)
   write four fields only, so a key for game 4 of a best-of-seven would open whichever meeting the lookup reaches
   first. Reported per view, with the title of each game that answers the key. */
const path=require('path'); const {load}=require(require('path').join(__dirname,'..','..','test','harness.js'));
const DIST=path.resolve(process.env.DIST||require('path').join(__dirname,'..','..','dist'));
const ROWS=[['football-coach.html','Alabama'],['football-coach-pro.html','Denver'],['basketball-coach.html','Duke'],
  ['basketball-coach-pro.html','Orlando'],['hockey-coach-pro.html','Vegas'],['soccer-coach.html','Arsenal'],
  ['baseball-coach-pro.html','Seattle']];
const dec=s=>String(s).replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
for(const [f,t] of ROWS){
  const A=load({file:path.join(DIST,f),settable:['gameSel','flash','live','view'],
    expose:['S','SEA','NAMES','newDynasty','doAdvance','live','liveTick','answerLive','flash','gameSel',
            'gamePageGame','postGames','heroResult','myTeamView','scoresView','standingsView','dynastyView']});
  A.newDynasty(t,5,'T');
  const gather=()=>{ if(typeof A.postGames==='function')return A.postGames();
    const out=[], add=a=>{ if(Array.isArray(a))for(const g of a)if(g&&g.home&&g.hp!==undefined)out.push(g) };
    const bag=v=>{ if(!v||typeof v!=='object')return; if(Array.isArray(v))add(v); else for(const k of Object.keys(v))add(v[k]) };
    bag(A.SEA.rounds); bag(A.SEA.bowls); bag(A.SEA.titles); bag(A.SEA.ctGames); return out };
  const amb={}, tot={};
  for(let k=0;k<400&&A.SEA.phase!=='done';k++){
    A.doAdvance(); let m=0; while(A.live&&!A.live.done&&m++<6000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[A.live.ask.dp.opts.length-1][0]):A.liveTick() }
    if(A.SEA.phase==='week'||A.SEA.phase==='done')continue;
    const post=gather();
    const srcs=[['heroResult',()=>A.flash&&A.flash.step!=null?A.heroResult():''],['myTeamView',()=>A.myTeamView()],
      ['scoresView',()=>A.scoresView()],['dynastyView',()=>A.dynastyView()]];
    for(const [name,fn] of srcs){ let h=''; try{ h=String(fn()||'') }catch(e){ continue }
      for(const x of h.matchAll(/data-gamepage="([^"]+)"/g)){ const key=dec(x[1]);
        const p=key.split('|'); tot[name]=(tot[name]||0)+1;
        if(p.length>4)continue;                 // carries the series: not ambiguous
        /* the lookup reads the weeks entry at that step FIRST, so a key whose step holds the game in the regular
           season is answered there and the postseason meetings never come into it */
        const W=A.SEA.weeks[+p[0]];
        if(W&&W.games&&W.games.some(g=>g.home===p[1]&&g.away===p[2]&&!!g.cup===(p[3]==='1')))continue;
        const hits=post.filter(g=>g.home===p[1]&&g.away===p[2]&&!!g.cup===(p[3]==='1'));
        if(hits.length>1){ amb[name]=amb[name]||[]; if(amb[name].length<4)
          amb[name].push(`${key} answered by ${hits.length}: ${hits.map(g=>g.title||'(no title)').join(' / ')}`) } } } }
  const line=Object.keys(tot).map(k=>`${k} ${(amb[k]||[]).length?'AMBIGUOUS':'ok'} ${tot[k]}`).join(', ');
  console.log(`${f}: ${line}`);
  for(const k of Object.keys(amb))amb[k].forEach(x=>console.log(`   ${k}: ${x}`));
}
