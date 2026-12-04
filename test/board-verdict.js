/* The board says one thing about one season. Three ways it used to say two (round 137):
     - It named a playoff outcome before there was one. There is a step between the regular season's last day and
       the field being drawn where the phase has already moved into the postseason while seeds, field and bracket
       are all still empty. seasonResult read this.seeds[my] alone, so a team whose first playoff game was about to
       be played was told it had missed, and the grade was docked for it: on the round 136 build the verdict
       contradicted itself one step later in 5 of 12 pro football careers and 5 of 12 hockey ones (Muse, round 136).
     - It graded on partial information. With the result empty the letter came from the wins alone and moved a notch
       once the bracket existed, so seatVerdict now says nothing until there is a result to name.
     - It named a win figure that was not its target: "Target: 36 wins" beside "38 wins would be a statement"
       (Muse), and two fixed branches named a figure below the target.
     node test/board-verdict.js            MATCH or MISMATCH */
const path=require('path');const {load}=require('./harness.js');
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
let bad=0,checks=0; const ok=(c,m)=>{checks++; if(!c){bad++; if(bad<=10)console.log('  FAIL '+m)}};
const PAGES={nfl:'football-coach-pro.html',nhl:'hockey-coach-pro.html',nba:'basketball-coach-pro.html',
  mlb:'baseball-coach-pro.html',cfb:'football-coach.html',ncaab:'basketball-coach.html'};
const strip=h=>String(h||'').replace(/<[^>]+>/g,' ').replace(/&[a-z#0-9]+;/g,' ').replace(/\s+/g,' ').trim();
const CLAIM=/missed the playoffs|made the playoffs|missed the postseason|made the postseason|losing season/i;
const letter=t=>{const m=t.match(/verdict so far:\s*(A\+|A-|A|B\+|B-|B|C\+|C-|C|D|F)(?![+-])/); return m?m[1]:null};
const WORDNUM={'twenty-five':25,'twenty-seven':27,'thirty-four':34,'thirty-five':35,'sixty-eight':68,
  'seventy-five':75,'eighty':80,'four':4,'five':5,'six':6,'nine':9};

for(const lg of Object.keys(PAGES)){
  for(const seed of [1,3,6,9]){
    const A=load({file:path.join(DIST,PAGES[lg]),
      expose:['S','SEA','newDynasty','NAMES','seatVerdict','expectations','LEAGUE']});
    A.newDynasty(A.NAMES[(seed*7)%A.NAMES.length],seed,'T');
    const my=A.S.myTeam;
    /* one objective names one win figure */
    const e=A.S.expNow||A.expectations();
    if(e&&e.w!=null&&e.l){ const txt=String(e.l);
      const named=[...txt.matchAll(/\b(\d{1,3})\b/g)].map(m=>+m[1]);
      for(const w in WORDNUM) if(new RegExp('\\b'+w+'\\b','i').test(txt))named.push(WORDNUM[w]);
      const off=named.filter(n=>n!==e.w);
      ok(!off.length,`${lg} seed ${seed}: the target is ${e.w} wins but the board also names ${off.join(',')} ("${txt}")`) }
    /* nothing claimed about a postseason that has not been settled */
    let g=0; while(A.SEA.phase==='week'&&g++<700)A.SEA.advance();
    const unseeded=!Object.keys(A.SEA.seeds||{}).length&&!((A.SEA.field||[]).length);
    const win=strip(A.seatVerdict(my)), wc=(win.match(CLAIM)||[])[0]||'', wl=letter(win);
    if(unseeded){
      ok(!wc,`${lg} seed ${seed}: the board claims "${wc}" at phase ${A.SEA.phase} with no field drawn yet`);
      ok(!wl,`${lg} seed ${seed}: the board grades ${wl} at phase ${A.SEA.phase} before there is a result to grade`);
    }
    /* and it does not change its mind about the same finished season one step later */
    A.SEA.advance();
    const nxt=strip(A.seatVerdict(my)), nc=(nxt.match(CLAIM)||[])[0]||'', nl=letter(nxt);
    ok(!(wc&&nc&&wc.toLowerCase()!==nc.toLowerCase()),
      `${lg} seed ${seed}: the board said "${wc}" then "${nc}" about the same season`);
    ok(!(wl&&nl&&wl!==nl),`${lg} seed ${seed}: the board graded ${wl} then ${nl} for the same season`);
  }
}
console.log((bad?'MISMATCH ':'MATCH ')+checks+' checks: the board names one grade, one win target and no result it does not have'
  +(bad?` (${bad} failed)`:''));
process.exit(bad?1:0);
