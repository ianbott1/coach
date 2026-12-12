/* Round 149, engine 49: the rivalry answers back.

   Three things have to be true, and each is counted separately so none can pass on an empty case:
     owned  - a club that has taken three of your meetings and two thirds of the series is NAMED as owning you
              on the fixture card, in those words, instead of the card reciting a bare record.
     broke  - the night you finally beat that club, the result card carries the banner.
     screen - the banner is in the RESULT CARD's own markup, produced by heroResult(), which is the function the
              team view itself calls to draw the card, and in the card's final state rather than its half-reveal.
              Measured limitation, stated rather than hidden: render() in this harness does not paint the team
              view (no hero appears in any node after a render, with flash set and heroGame() answering true), so
              this group cannot read app.innerHTML. heroResult() is the card's own producer and not a side
              function, which is the distinction CLAUDE.md's warning turns on. The independent check that it
              reaches a real screen is the golden walk, which hashes app.innerHTML: this banner moves `screens`
              in the leagues that meet a club often enough, and that move is read at the freeze.
   And all of it must be silent on engine 48, which is what ENGINE_NOW=48 checks: a released career plays its
   season exactly as before.

   Leagues: baseball meets a division rival 13 times and hockey four, so a streak and its end both fit inside one
   season. Football cannot reach three meetings at all, which is why it is not here. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const D=process.env.DIST||path.join(__dirname,'..','dist','site');
const ENG=process.env.ENGINE_NOW?+process.env.ENGINE_NOW:null;
const LIVE=!ENG||ENG>=49;        // whether this run's engine is meant to say any of it
const CASES=[["baseball-coach-pro.html","mlb","Seattle"],["hockey-coach-pro.html","nhl","Boston"]];
let g={owned:0, quiet:0, broke:0, screen:0, press:0}, fails=[], saidOwned=null, saidBreak=null, saidPress=null;
function note(k,ok,msg){ g[k]++; if(!ok)fails.push(k+": "+msg) }

for(const [file,lg,team] of CASES){
  const A=load({file:path.join(D,file),expose:['S','SEA','U','newDynasty','doAdvance','live','liveTick',
    'answerLive','render','rivWord','rivBreakHTML','nextUpHTML','h2hWith','reveal','playerSel','gameSel',
    'tacticsOpen','heroGame','heroResult','nemTop','talkText','view','wide'],
    settable:['reveal','playerSel','gameSel','tacticsOpen','view','wide']});
  A.newDynasty(team,5,'T');
  const my=A.S.myTeam; let owned=0, broke=0, screens=0;
  for(let i=0;i<220&&!A.S.off;i++){
    /* the fixture about to be played: does the card name a club that owns us? */
    const ng=A.SEA.nextGame?A.SEA.nextGame(my):null, opp=ng?(ng.home===my?ng.away:ng.home):null;
    if(opp){ let word=null, top=null; try{ word=A.rivWord(my,opp) }catch(e){}
      try{ top=A.nemTop(my) }catch(e){}
      if(word==="owned"){ let card=''; try{ card=A.nextUpHTML(my,{})||'' }catch(e){}
        const named=/This club owns you/.test(card);
        /* Muse's condition: ONE club is named, and every other club that happens to own you stays silent, so
           the card never turns into a revenge screen. Both halves are counted, or the quiet half is a guess. */
        if(top&&top.opp===opp){
          /* the same case proves the opposite thing on each engine: on 49 the card must name the club, on 48 it
             must stay quiet, and counting it either way is what makes the engine gate measured and not assumed */
          note('owned', LIVE?named:!named,
            LIVE?`${lg}: ${opp} is the nemesis and the card did not say so`
                :`${lg}: engine ${ENG} named ${opp} as owning us, and a released career must not`);
          owned++; if(named&&!saidOwned)saidOwned=lg+": "+opp }
        else { note('quiet', !named, `${lg}: ${opp} is not the nemesis and the card said it owns us anyway`) } } }
    const before=(A.SEA.weeks||[]).reduce((n,W)=>n+((W&&W.games||[]).length),0);
    try{ A.doAdvance() }catch(e){ break }
    let n=0; while(A.live&&!A.live.done&&n<6000){ try{ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }catch(e){ break } n++ }
    /* the games this advance actually added, never the last week (CLAUDE.md): find ours */
    /* build 3: the press asking about the rivalry the ledger knows about, not the one the league wrote */
    const T=(A.SEA.ppl&&A.SEA.ppl.pend)||null;
    if(T&&T.k==="press"&&T.owned){ let q={h:'',b:''}; try{ q=A.talkText(T)||q }catch(e){}
      const names=/again/.test(q.h||'')&&/taken \d+ of your \d+ meetings/.test(q.b||'');
      note('press', LIVE?names:false,
        LIVE?`${lg}: the press asked about ${T.opp} without naming the streak: ${JSON.stringify((q.h||'')+' / '+(q.b||'').slice(0,80))}`
            :`${lg}: engine ${ENG} raised an earned-rivalry press question, and a released career must not`);
      if(names&&!saidPress)saidPress=lg+': '+(q.h||'')+' - '+(q.b||'').replace(/<[^>]*>/g,'').slice(0,120) }
    const added=[]; (A.SEA.weeks||[]).forEach(W=>(W&&W.games||[]).forEach(x=>added.push(x)));
    const ours=added.slice(before).filter(x=>x&&x.hp!==undefined&&(x.home===my||x.away===my));
    for(const game of ours){
      let html=''; try{ html=A.rivBreakHTML(game,my)||'' }catch(e){}
      if(html){ broke++;
        note('broke', /THAT IS THE ONE/.test(html), `${lg}: the banner fired without its headline`);
        if(!saidBreak)saidBreak=lg+": "+html.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim().slice(0,120);
        /* and it must be on the real screen. The card arrives in its half-reveal state, which carries no banner
           by design, and the game, player and team pages all outrank the view in the render chain, so all four
           are cleared before reading or the pane answers for a screen this never meant to draw. */
        let card=''; try{ A.reveal=null; A.playerSel=null; A.gameSel=null; A.tacticsOpen=false;
          card=A.heroResult()||'' }catch(e){}
        if(/rivbreak/.test(card)){ screens++;
          note('screen', /class="hero (win|draw|loss)/.test(card)&&!/hero[^"]*half/.test(card),
            `${lg}: the banner is on the card but not on a finished one`) } }
    }
  }
  console.log(`  ${lg}: fixtures where a club owned us ${owned}, streaks broken ${broke}, of those on the rendered screen ${screens}`);
}
if(saidOwned)console.log('  the card said: This club owns you  ('+saidOwned+')');
if(saidBreak)console.log('  the banner said: '+saidBreak);
if(saidPress)console.log('  the press asked: '+saidPress.replace(/\s+/g,' '));
console.log(`  groups: ${Object.keys(g).map(k=>k+" "+g[k]).join(", ")}`);
if(!LIVE){
  /* the banner must never appear, and the owned group above has already asserted the card stayed quiet */
  if(g.broke||g.screen||g.press||fails.length){
    console.log(`  MISMATCH: engine ${ENG} is not meant to say any of this`);
    fails.slice(0,6).forEach(f=>console.log("    "+f));
    if(g.broke||g.screen)console.log(`    the banner fired ${g.broke} times`);
    process.exit(1) }
  if(!g.owned){ console.log(`  FAIL: engine ${ENG} never reached a case, so it proved nothing`); process.exit(1) }
  console.log(`  MATCH: silent on engine ${ENG} over ${g.owned} chances to speak, which is what a released career plays`);
  process.exit(0) }
const empty=Object.keys(g).filter(k=>!g[k]);
if(empty.length){ console.log("  FAIL, these never happened: "+empty.join(",")); process.exit(1) }
if(fails.length){ console.log("  MISMATCH"); fails.slice(0,6).forEach(f=>console.log("    "+f)); process.exit(1) }
console.log("  MATCH: the rivalry is named, the night it ends is marked, and the banner is on the screen");
