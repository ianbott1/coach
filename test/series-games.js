/* Every game of a playoff series opens its own page from the bracket, with a box score (31 December 2026; Muse: "simmed series keep no box score"). The lines were kept; the bracket drew the series and nothing to press.
   Plays a season out simmed, opens every game the bracket's boxes list through the key on its button, and reads the page.   DIST=<folder> node test/series-games.js [page...]      last line: MATCH or MISMATCH */
const path=require('path'),{load}=require('./harness.js'),DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
const ALL=[['basketball-coach-pro.html','Boston'],['hockey-coach-pro.html','Colorado'],['baseball-coach-pro.html','Houston']], P=process.argv.slice(2); let bad=0;
for(const [f,t] of ALL.filter(x=>!P.length||P.includes(x[0]))){
  const A=load({file:path.join(DIST,f),expose:['SEA','newDynasty','simAdvance','seriesBox','gamePageView','gameSel','postGames'],settable:['gameSel']}); A.newDynasty(t,5,'T'); let n=0; while(A.SEA.phase!=='done'&&n++<900)A.simAdvance();
  let games=0,keys=0,box=0,right=0; Object.values(A.SEA.series).forEach(S=>(S||[]).forEach(x=>{ games+=x.games.length; const h=A.seriesBox(x); [...h.matchAll(/data-gamepage="([^"]*)"/g)].forEach((m,i)=>{ keys++; const [w,hm,aw,c,ser,no]=m[1].replace(/&#39;/g,"'").replace(/&amp;/g,'&').split('|');
    A.gameSel={w:+w,home:hm,away:aw,cup:c==='1',series:ser==null?null:ser,no:no==null?null:+no}; const g=x.games[i], v=A.gamePageView(); if((v.match(/<table/g)||[]).length>=2&&!/No box score was kept/.test(v))box++; if(v.includes(`<b>${g.ap}</b>`)&&v.includes(`<b>${g.hp}</b>`))right++ }) })); A.gameSel=null;
  const ok=games>=30&&keys===games&&box===games&&right===games; if(!ok)bad++; console.log(`${ok?'ok  ':'FAIL'} ${f}: ${games} series games, ${keys} can be opened, ${box} with a box score, ${right} the right game`) }
console.log(bad?'MISMATCH':'MATCH'); process.exit(bad?1:0);
