/* Engine 60: a man's own shooting shows in his season, and a finished game can always be played again (basketball both, hockey; 27 December 2026).
     RATED   over a league's season the better-rated bands shoot better (basketball: from the floor, from three and at the line; hockey: goals a shot),
             the line by at least ten points from the lowest band to the best (it was 78 to 80% for everybody), and nobody shoots what no man does
     LEVEL   the league's own percentages stay what they were on engine 59 (played beside it), and no man runs away with the scoring: naming a man by his share of
             the makes and then letting him shoot better too gave a 56-a-game scorer and a 98-goal man
     AGAIN   every one of the season's games asked for plays again to its own score, whatever the rosters have become since (with shooters read from the
             roster inside the engine: 69 of 208 in the pro game, 11 of 313 in college, 88 of 93 in hockey)
   On engine 59 RATED fails in both basketball games.
     DIST=. node test/men-shoot.js [page ...]       last line MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path'), D=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
const T={'basketball-coach-pro':['Boston',38],'basketball-coach':['Duke',30],'hockey-coach-pro':['Boston',80]}, want=process.argv.slice(2).filter(x=>T[x]);
(async()=>{ const b=await chromium.launch(); let bad=0;
  const season=async(f,e)=>{ const p=await b.newPage(), er=[]; p.on('pageerror',x=>er.push(x.message)); if(e)await p.addInitScript(n=>{ window.process={env:{ENGINE_NOW:n}} },e);
    await p.goto('file://'+path.join(D,f+'.html')+'?3d=0'); await p.waitForTimeout(200);
    const o=await p.evaluate(tm=>{ newDynasty(tm,7,'T'); let n=0; while(SEA.phase==='week'&&n++<400)SEA.advance(); const M=[]; Object.values(SEA.roster).forEach(R=>R.forEach(q=>{ const s=q.st2||q.st; if(s&&s.g>9)M.push([q.r,s]) })); M.sort((x,y)=>x[0]-y[0]);
      const bb=M[0][1].fga!==undefined, sum=(L,k)=>L.reduce((x,r)=>x+(r[1][k]||0),0), rate=L=>bb?{two:(sum(L,'fgm')-sum(L,'tpm'))/(sum(L,'fga')-sum(L,'tpa')),three:sum(L,'tpm')/sum(L,'tpa'),line:sum(L,'ftm')/sum(L,'fta')}:{goal:sum(L,'goals')/sum(L,'sog')};
      const c=[0,0.3,0.6,0.85,1].map(x=>Math.round(x*M.length)), S0=bb?M:M.filter(r=>r[1].sog), cc=bb?c:[0,0.3,0.6,0.85,1].map(x=>Math.round(x*S0.length)), bands=[0,1,2,3].map(i=>rate(S0.slice(cc[i],cc[i+1])));
      let all=0, tried=0, ok=0; SEA.weeks.forEach((w,s)=>(w.games||[]).forEach(g=>{ if(g.hp===undefined||(all++%9&&g.home!==tm&&g.away!==tm))return; tried++; if(replayGame(g,s))ok++ }));
      const one=bb?M.filter(r=>r[1].fga-r[1].tpa>150).map(r=>(r[1].fgm-r[1].tpm)/(r[1].fga-r[1].tpa)):S0.filter(r=>r[1].sog>120).map(r=>r[1].goals/r[1].sog);
      return {e:ENGINE_V,bb,bands,league:rate(S0),top:Math.max(...M.map(r=>bb?r[1].pts/r[1].g:(r[1].goals||0))),best:Math.max(...one),men:M.length,tried,ok} },T[f][0]); await p.close(); o.er=er; return o };
  await Promise.all((want.length?want:Object.keys(T)).map(async f=>{ const [o,was]=await Promise.all([season(f,+process.env.ENG||0),season(f,59)]), er=o.er;
    const wrong=[], P=v=>(v*100).toFixed(1); Object.keys(o.league).forEach(k=>{ const L=o.bands.map(x=>x[k]); if(!(L[3]>L[0]&&L[2]>=L[0]-0.004&&L[3]>=L[1]-0.004))wrong.push(`${k} does not follow the rating`); if(k==='line'&&L[3]-L[0]<0.10)wrong.push('at the line the best are only '+P(L[3]-L[0])+' points better'); if(Math.abs(o.league[k]-was.league[k])>0.01)wrong.push(`the league's ${k} moved from ${P(was.league[k])} to ${P(o.league[k])}`) });
    if(o.top>T[f][1])wrong.push('one man ran away: '+o.top.toFixed(1)); if(o.best>(o.bb?0.72:0.30))wrong.push('a man shoots '+P(o.best)); if(o.tried<60||o.ok!==o.tried)wrong.push('games that do not play again'); if(er.length)wrong.push(er[0]);
    if(wrong.length)bad++; console.log(`  ${wrong.length?'FAIL':'ok  '} ${f}: engine ${o.e}, ${o.men} men, lowest rated to best: ${Object.keys(o.league).map(k=>k+' '+o.bands.map(x=>P(x[k])).join(' ')+' (league '+P(o.league[k])+')').join(' | ')}; top man ${o.top.toFixed(1)}; ${o.ok} of ${o.tried} games play again${wrong.length?' <- '+wrong.join('; '):''}`) }));
  await b.close(); console.log(bad?'MISMATCH '+bad:'MATCH the man shoots what he is worth, and the season can be played again'); process.exit(bad?1:0) })();
