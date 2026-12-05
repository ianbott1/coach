/* A played card on the Scores screen opens its own page (round 137; Grokbot: "sim-summary rows are dead").
   core gameLine makes the whole card the button, but only where it is handed a step, and two postseason screens
   handed it none: college football's bowl list (31 played cards, 0 openable) and pro football's playoff bracket
   (28 played cards, 0 openable). Both measured on the published build before the fix and after.
   College basketball draws 24 postseason cards on that screen and every one of them already carried a key, on both
   builds, so it is judged like the two football games. Pro basketball, hockey, soccer and baseball draw series
   boxes rather than game cards, so that screen has no game row to open: they are asserted at zero, so a change that
   starts drawing cards there has to come back through this test. (The first write of this test expected zero from
   college basketball as well, and its own count said otherwise.)
   The sub-tabs are pressed through the league's own subtab handler, because a tab nobody rendered is a tab nobody
   measured: the first write of this test set the module's postTab directly, which bracketView overwrites.
     node test/post-cards.js [page prefix]      last line: MATCH or MISMATCH */
const path=require('path'); const {load}=require('./harness.js');
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
const dec=s=>String(s).replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
const strip=h=>String(h||'').replace(/<[^>]+>/g,' ').replace(/&[a-z#0-9]+;/g,' ').replace(/\s+/g,' ').trim();
const ROWS=[['football-coach.html','Alabama',['field','bowls','bracket'],1],
            ['football-coach-pro.html','Denver',[null],1],
            ['basketball-coach.html','Duke',['ct','field','bracket'],1],
            ['basketball-coach-pro.html','Orlando',['East','West','Final'],0],
            ['hockey-coach-pro.html','Vegas',['East','West','Final'],0],
            ['soccer-coach.html','Arsenal',[null],0],
            ['baseball-coach-pro.html','Seattle',[null],0]];
let bad=0; const ran={card:0,open:0,shows:0,zero:0};
const hurt={card:0,open:0,shows:0,zero:0};
const ok=(k,c,m)=>{ran[k]++; if(!c){bad++; hurt[k]++; if(bad<=12)console.log('  FAIL '+m)}};
const cards=h=>String(h||'').split('<article').slice(1).map(x=>'<article'+x.split('</article>')[0]);
const only=process.argv[2]; const per=[];
for(const [f,t,tabs,wantCards] of ROWS){ if(only&&!f.startsWith(only))continue;
  const A=load({file:path.join(DIST,f),settable:['flash','live','view','gameSel'],
    expose:['S','SEA','NAMES','newDynasty','doAdvance','live','liveTick','answerLive','flash','scoresView','gameSel','gamePageGame','LEAGUE']});
  A.newDynasty(t,5,'T');
  const sel=key=>{ const [w,h,a,c,ser,no]=key.split('|');
    return {w:+w,home:h,away:a,cup:c==='1',series:ser==null?null:ser,no:no==null?null:+no} };
  let drawn=0, linked=0, steps=0;
  for(let k=0;k<400&&A.SEA.phase!=='done';k++){
    A.doAdvance(); let m=0; while(A.live&&!A.live.done&&m++<6000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[A.live.ask.dp.opts.length-1][0]):A.liveTick() }
    if(A.SEA.phase==='week'||A.SEA.phase==='done')continue;
    steps++;
    for(const tb of tabs){
      if(tb){ try{ A.LEAGUE.ui.subtab({dataset:{p:tb}}) }catch(e){} }
      let h=null; try{ h=A.scoresView() }catch(e){ ok('card',false,`${f}: the Scores screen threw in the ${A.SEA.phase} phase${tb?' ['+tb+']':''} (${e.message})`); continue }
      /* a card drawn by a screen whose own week record holds the game is the regular season's, already covered:
         only the cards that belong to the postseason containers are judged here */
      for(const c of cards(h)){ const txt=strip(c);
        if(!/\d/.test(txt))continue;
        const key=(c.match(/data-gamepage="([^"]+)"/)||[])[1];
        const w=A.SEA.weeks[A.SEA.weeks.length-1];
        const regular=!!(w&&w.games&&w.games.some(g=>txt.indexOf(g.home)>=0&&txt.indexOf(g.away)>=0));
        if(regular)continue;
        drawn++;
        ok('card',!!key,`${f}: the ${A.SEA.phase} phase${tb?' ['+tb+']':''} draws a played card that carries no key: "${txt.slice(0,70)}"`);
        if(!key)continue;
        linked++;
        const keep=A.gameSel; A.gameSel=sel(dec(key)); let R=null; try{ R=A.gamePageGame() }catch(e){} A.gameSel=keep;
        ok('open',!!R,`${f}: the card for "${txt.slice(0,60)}" carries ${dec(key)} and opens nothing`);
        if(!R)continue;
        /* and the page it opens is the game the card shows, not another meeting of the same two clubs */
        ok('shows',txt.indexOf(String(R.g.hp))>=0&&txt.indexOf(String(R.g.ap))>=0,
          `${f}: the card "${txt.slice(0,60)}" opens ${R.g.away} ${R.g.ap}-${R.g.hp} at ${R.g.home}, a different score`) } } }
  ok('zero',steps>0,`${f}: no postseason step was reached, so nothing was measured`);
  if(wantCards)ok('zero',drawn>0,`${f}: the Scores screen drew no postseason card in ${steps} steps, so this game's cards were not judged`);
  else ok('zero',drawn===0,`${f}: the Scores screen now draws ${drawn} postseason cards where it drew none; they need keys and this test needs the expectation changed`);
  per.push(`${f.replace('.html','').padEnd(22)} ${steps} postseason steps, ${drawn} postseason cards drawn, ${linked} with a key`) }
per.forEach(x=>console.log('  '+x));
const counts=Object.keys(ran).map(k=>`${k} ${hurt[k]?hurt[k]+' of ':''}${ran[k]}`).join(', ');
const n=Object.values(ran).reduce((a,b)=>a+b,0);
console.log(bad?`MISMATCH ${bad} of ${n} checks (${counts})`:`MATCH ${n} checks (${counts}): a played card on the Scores screen opens its own game`);
process.exit(bad?1:0);
