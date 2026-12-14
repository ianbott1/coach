/* Round 153 calibration. Two questions: how often does each condition actually come up over a season, and how far
   does a whole season's scoring move between engine 52 and 53 on the same seeds? A big effect on a rare day is not
   the same as a big effect on the league. */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||'dist', PAGE=process.argv[3]||'football-coach.html', TEAM=process.argv[4]||'Alabama';
(async()=>{ const b=await chromium.launch(); const p=await (await b.newContext()).newPage();
 await p.goto('file://'+path.resolve(DIST,PAGE)); await p.waitForTimeout(400);
 const r=await p.evaluate(TEAM=>{
   newDynasty(TEAM,7,'T'); S.title=false;
   /* frequency: every fixture of the season as the generator sees it */
   const freq={}, steps=(LEAGUE.dates||[]).length;
   let n=0;
   for(let st=0; st<steps; st++) for(const t of LEAGUE.teams.map(x=>x[0])){
     const w=wxFor(t,'X',SEA.year,st); if(!w)continue; n++;
     const k=w.dome?'dome':(w.kind+(w.sev?('/'+w.sev):'')); freq[k]=(freq[k]||0)+1 }
   return {n, freq, teams:LEAGUE.teams.length, steps} }, TEAM);
 const tot=r.n||1;
 console.log('  '+PAGE.replace('-coach','').replace('.html','')+': '+r.teams+' clubs over '+r.steps+' dates, '+r.n+' home fixtures');
 Object.keys(r.freq).sort((a,c)=>r.freq[c]-r.freq[a]).forEach(k=>
   console.log('    '+k.padEnd(9)+String(r.freq[k]).padStart(5)+'   '+(100*r.freq[k]/tot).toFixed(1)+'%'));
 await b.close(); })();
