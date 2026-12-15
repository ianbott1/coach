/* Round 154 (Instinct, 14 December: "label scouting priors until real history exists: hockey, baseball and college
   basketball all show a specific last 6 games split for opponents who are 0-0").

   The report is sound: scoutReport builds its six observations from the club's ROSTER, so it is a real read of how
   a side is built. What was false was calling it their last six games when they had played none.

   THIS TEST READS THE CARD ON THE SCREEN, not a helper's return value. The first version asserted scoutPrior()'s
   own output, including a field no sport renders, so it could have passed with every card still lying. It also
   gated on SEA.step, a DAY count: hockey reaches step 25 after 11 games, so "their last six" came back while a
   club had played three.

   Groups, each counted and required:
     first   a prep card in the season's FIRST game claims no split of games nobody has played
     built   that card says what the side is BUILT to do
     later   once the opponent has six games, the split is claimed again
     count   the number the card quotes is the opponent's real games played

     node test/scout-prior.js [dist]      last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||'dist';
const GAMES=[['hockey-coach-pro.html','Boston'],['baseball-coach-pro.html','Boston'],
             ['basketball-coach-pro.html','Boston'],['basketball-coach.html','Duke'],['soccer-coach.html','Arsenal'],
             ['football-coach-pro.html','Chicago',9],['football-coach.html','Alabama',9]];
/* The walk is per league because a season's length is. 26 advances suits the long seasons, but a football
   season is 17 games and 26 runs clean past it into the playoffs, where a knocked-out club has no next game
   and the hunt below never finds a prep card. Both football legs came back "never reached a prep card" while
   the later group still showed 5 from the other leagues, which is a leg quietly not running rather than a
   failure. 9 leaves football mid-season with the opponent six or more games in. */
const SPLIT=/their last \d+ game|last six games|In their last \d+ close finishes|of their last \d+/i;
const BUILT=/built to (be|go)|how this side is built|how this lineup is built|how this defense is built|no form on them/i;
const G={}, fails=[]; const ok=(g,c,m)=>{ G[g]=(G[g]||0)+1; if(!c)fails.push(g+': '+m) };
(async()=>{
  const b=await chromium.launch();
  for(const [f,team,walk] of GAMES){
    const name=f.replace('-coach','').replace('.html','');
    for(const phase of ['first','later']){
      const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
      await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(400);
      await p.evaluate(t=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='rapid'; render() },team);
      if(phase==='later'){
        /* Two wrong walks before this one. The first used skipLive()+doAdvance() and then waited for `live`, which
           was still the FIRST game's object, so it read a card built when the opponent had played nothing. The
           second cleared `live` to force a fresh one and stopped the season advancing at all, so the case never
           happened and the group came out empty, which is the failure that found it. This one plays the games
           out, then checks the opponent really has a history before the card is read. */
        for(let i=0;i<(walk||26);i++){ await p.evaluate(()=>{ try{
            /* the match SITS at its prep call until it is answered, so skipLive() left the first game on screen
               while doAdvance() simmed the rest of the league around it: 26 games into the season the card still
               said puck drop, 0-0, against the same club. Answer the call, then skip, then advance. */
            if(typeof live!=="undefined"&&live&&live.ask)answerLive(live.ask.dp.opts[0][0]);
            if(typeof live!=="undefined"&&live)skipLive(); doAdvance() }catch(e){} }); await p.waitForTimeout(150) } }
      /* Hunt the NEXT prep card rather than assume one is waiting. Walking the season answers each game's prep
         call to get past it, so at the end of the walk the live game is mid-match with nothing pending; the first
         version then sat answering calls that were not prep and reported "never reached a prep card" five times.
         No live game: advance. A call that is not prep: answer it. A game under way with nothing pending: skip it
         and advance, which brings the next game and its prep call. */
      let got=null;
      for(let i=0;i<400;i++){ await p.waitForTimeout(80);
        got=await p.evaluate(()=>{
          if(typeof live==="undefined"||!live||live.done){ try{ doAdvance() }catch(e){} return {wait:1} }
          if(!live.ask){ try{ skipLive(); doAdvance() }catch(e){} return {wait:1} }
          const dp=live.ask.dp||{};
          if(dp.k!=="prep"){ try{ answerLive(dp.opts[0][0]) }catch(e){} return {wait:1} }
          const card=document.getElementById('app');
          const me=(typeof S!=="undefined"&&S)?S.myTeam:null;
          const opp=(live.g&&(live.g.home===me?live.g.away:live.g.home))||null;
          /* TONIGHT'S game is already in SEA.weeks while it is being played, and the card's number is what the
             opponent had played BEFORE it, which is the honest reading of "no form on them yet". Count the rest. */
          /* TONIGHT'S game is already in SEA.weeks while it is being played, and the card's number is what the
             opponent had played BEFORE it, which is the honest reading of "no form on them yet". Excluding it by
             object identity failed, every league off by exactly one, because the week's entry is not the same
             object as live.g. Count the games that have a RESULT, which tonight's has not got yet. */
          let played=0; (SEA.weeks||[]).forEach(w=>(w.games||[]).forEach(g=>{
            if((g.home===opp||g.away===opp)&&(g.winner||g.hp!=null&&g.ap!=null))played++ }));
          return { k:dp.k, gp:dp.gp, opp:opp, played:played, text:(card.innerText||"").replace(/\s+/g," ") } });
        if(!got||!got.wait)break }
      /* A leg that never reaches a card used to print a note and carry on, so a league could be silently absent
         from a group that still looked full because of the others. That is a check not running, not a check
         passing, so it fails here. */
      if(!got||got.wait){ ok('reach', false, `${name}/${phase}: never reached a prep card, so this leg tested nothing`);
        console.log('  '+name.padEnd(13)+phase.padEnd(6)+' never reached a prep card'); await p.close(); continue }
      ok('reach', true, '');
      const splits=SPLIT.test(got.text), built=BUILT.test(got.text);
      console.log('  '+name.padEnd(13)+phase.padEnd(6)+' opponent '+String(got.opp).padEnd(12)+' played before tonight '+String(got.played).padStart(2)
        +'  '+String(got.k).padEnd(6)+' gp '+String(got.gp).padStart(3)+'  split claimed '+String(splits).padEnd(5)+' built-to '+built);
      /* The fault was claiming MORE history than a club has, so that is the invariant: the card's number must
         never exceed the opponent's real finished games. It is usually one less, because the number is what they
         had played when the fixture was consulted and another of their games finishes before this reads
         SEA.weeks. What it must never be is the season's DAY count, which is what was wrong: hockey reaches step
         25 after 11 games, so a day count said "their last six" while a club had played three. */
      ok('count', got.gp<=got.played, `${name}/${phase}: the card claims ${got.gp} games of history while the opponent has played ${got.played}`);
      if(phase==='first'){
        ok('first', !splits, `${name}: the first game's card still claims a split: "${got.text.slice(0,150)}"`);
        ok('built', built, `${name}: the first game's card does not say what the side is built to do: "${got.text.slice(0,150)}"`) }
      else if(got.gp>=6) ok('later', splits, `${name}: the card carries ${got.gp} games of history and still does not claim the split: "${got.text.slice(0,150)}"`);
      await p.close() } }
  await b.close();
  console.log('  groups '+JSON.stringify(G));
  const empty=['first','built','later','count','reach'].filter(k=>!G[k]); if(empty.length)fails.push('EMPTY GROUPS: '+empty.join(', '));
  if(fails.length){ fails.forEach(f=>console.log('  FAIL '+f)); console.log('MISMATCH '+fails.length) } else console.log('MATCH');
})();
