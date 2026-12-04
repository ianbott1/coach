/* An absence reads the same wherever it is shown. Round 137: the injury report printed the raw remaining count while
   every other injury line ran it through injSeason, so "out for the season" in a sim summary sat beside "out 73 more
   game days" on the same page (Muse, round 136); and an absence was counted in "game days" where outFor already
   said games ("Out 105 more game days": Muse; "out 91+ game days": Grokbot, hockey).
     node test/inj-lines.js            MATCH or MISMATCH */
const path=require('path');const {load}=require('./harness.js');
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
let bad=0,checks=0; const ok=(c,m)=>{checks++; if(!c){bad++; if(bad<=10)console.log('  FAIL '+m)}};
const PAGES={nfl:'football-coach-pro.html',nhl:'hockey-coach-pro.html',nba:'basketball-coach-pro.html',
  mlb:'baseball-coach-pro.html',cfb:'football-coach.html',ncaab:'basketball-coach.html',epl:'soccer-coach.html'};
const strip=h=>String(h||'').replace(/<[^>]+>/g,' ').replace(/&[a-z#0-9]+;/g,' ').replace(/\s+/g,' ').trim();
for(const lg of Object.keys(PAGES)){
  const A=load({file:path.join(DIST,PAGES[lg]),
    expose:['S','SEA','newDynasty','NAMES','injuryHTML','stepWord','LEAGUE']});
  A.newDynasty(A.NAMES[0],2,'T');
  let g=0; while(g++<4&&A.SEA.phase==='week')A.SEA.advance();
  /* the unit is whatever the league counts in; it is NOT relabelled to games, because the number is steps and a
     step is a calendar day in the daily leagues (hockey: 194 steps, 84 games). See the note on stepWord. */
  const word=A.stepWord(3);
  ok(!!word,`${lg}: no unit for an absence`);
  /* short absence: the count, and not "for the season" */
  const near=strip(A.injuryHTML([{k:'QB',who:'A Player',w:2,m:-30}]));
  ok(/out 2 more/.test(near),`${lg}: a two-${word.replace(/s$/,'')} absence does not read as a count ("${near.slice(0,70)}")`);
  ok(!/for the season/.test(near),`${lg}: a two-${word.replace(/s$/,'')} absence reads "for the season"`);
  /* an absence running past the regular season's end: "for the season", as the sim summary says */
  const left=Math.max(1,(A.LEAGUE.weeks||14)-A.SEA.step);
  const far=strip(A.injuryHTML([{k:'QB',who:'A Player',w:left+5,m:-30}]));
  ok(/out for the season/.test(far),`${lg}: a man out past the season's end reads "${(far.match(/out [^·]{0,40}/)||[''])[0].trim()}"`);
  /* and once the regular season is over there is no season left to be out for: a man out one step in the playoffs
     used to read "out for the season", because injSeason's remaining count is pinned at 1 there */
  let p=0; while(A.SEA.phase==='week'&&p++<900)A.SEA.advance();
  A.SEA.advance();
  const post=strip(A.injuryHTML([{k:'QB',who:'A Player',w:1,m:-30}]));
  ok(!/for the season/.test(post),`${lg}: in the postseason (${A.SEA.phase}) a man out one step reads "${(post.match(/out [^·]{0,40}/)||[''])[0].trim()}"`);
}
console.log((bad?'MISMATCH ':'MATCH ')+checks+' checks: one absence, one wording'+(bad?` (${bad} failed)`:''));
process.exit(bad?1:0);
