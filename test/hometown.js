/* Round 142: read the hometown line off the player page in all seven, and check the three things that could
   make it worthless: that it is there at all, that it is STABLE for one man (a hash, not a draw), and that it
   is spread over the list rather than landing on one town. A sport whose player page never draws a line FAILS. */
const {chromium,devices}=require('playwright'), path=require('path');
const DIR=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
const PAGES=[['cfb','football-coach.html','Alabama'],['nfl','football-coach-pro.html','Denver'],
  ['ncaab','basketball-coach.html','Duke'],['nba','basketball-coach-pro.html','Boston'],
  ['nhl','hockey-coach-pro.html','Boston'],['epl','soccer-coach.html','Arsenal'],['mlb','baseball-coach-pro.html','Seattle']];
(async()=>{ const b=await chromium.launch(); let bad=0;
 for(const [tag,f,team] of PAGES){
  const ctx=await b.newContext({...devices['iPhone 13']}), p=await ctx.newPage();
  await p.goto('file://'+path.resolve(DIR,f)); await p.waitForTimeout(400);
  const r=await p.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty(t,5,'T');
    S.title=false; S.guide=false;
    /* SEA.roster[team], NOT rosterOf(), which returns the roster SCREEN's html and made every sport report
       "no roster read" (CLAUDE.md records the same confusion costing a wrong injury figure) */
    const r=(SEA.roster&&SEA.roster[S.myTeam])||[], out={towns:[], twice:0, blank:0, n:0};
    for(let i=0;i<Math.min(r.length,26);i++){ const man=r[i]; if(!man||!man.n)continue;
      playerSel={team:S.myTeam,name:man.n}; render();
      const el=document.querySelector('.homeline');
      const txt=el?el.textContent.trim():"";
      out.n++;
      if(!txt){ out.blank++; continue }
      out.towns.push(txt.replace(/^From /,''));
      /* the same man again: a hash gives the same town, a draw does not */
      playerSel=null; render(); playerSel={team:S.myTeam,name:man.n}; render();
      const again=document.querySelector('.homeline');
      if(again&&again.textContent.trim()===txt)out.twice++;
    }
    return out },team);
  const uniq=new Set(r.towns).size;
  const fails=[];
  if(!r.n)fails.push('no roster read, nothing measured');
  if(r.blank)fails.push(r.blank+' of '+r.n+' men show no hometown');
  if(r.towns.length&&r.twice!==r.towns.length)fails.push('only '+r.twice+' of '+r.towns.length+' kept the same town on a second visit');
  if(r.towns.length>=8&&uniq<4)fails.push('only '+uniq+' distinct towns over '+r.towns.length+' men');
  /* every country a sport really draws must have a town list: before this was checked, soccer's 2643 English
     men read "From England", because natOf returns ENG and the list was keyed GBR (tools/measure/home-codes.js) */
  const bare=r.towns.filter(t=>t.indexOf(',')<0&&!/^(Salford|Stockport|Oldham|Rotherham|Barnsley|Doncaster|Grimsby|Hull|Sunderland|Middlesbrough|Carlisle|Preston|Blackburn|Bolton|Wigan|Walsall|Dudley|Coventry|Northampton|Luton|Basildon|Gillingham|Portsmouth|Plymouth|Swindon|Gloucester|Ipswich|Norwich|Southampton|Reading|Watford|Crewe|Scunthorpe|Burnley|Blackpool|Halifax|Paisley|Kilmarnock|Dundee|Aberdeen|Falkirk|Motherwell|Greenock|Ayr|Perth|Inverness|Swansea|Wrexham|Newport|Bangor|Merthyr Tydfil|Rhyl|Barry|Llanelli|Belfast|Derry|Lisburn|Newry|Ballymena|Coleraine|Omagh|Cork|Limerick|Galway|Waterford|Drogheda|Dundalk|Sligo|Tralee|Athlone|Manchester|Birmingham|Leeds|Sheffield|Bristol|Newcastle|Nottingham|Leicester|Glasgow|Edinburgh|Cardiff|Brighton)$/.test(t));
  if(bare.length)fails.push(bare.length+' men show a bare country instead of a town: '+bare.slice(0,3).join(', '));
  if(fails.length){ bad++; console.log('  FAIL '+tag+': '+fails.join('; ')) }
  else console.log('  ok   '+tag+': '+r.towns.length+' men, '+uniq+' distinct towns, all stable; e.g. '+r.towns.slice(0,3).join(' / '));
  await ctx.close();
 }
 await b.close();
 console.log((bad?'MISMATCH ':'MATCH ')+'hometowns on the player page');
 process.exit(bad?1:0);
})();
