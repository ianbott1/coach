/* The pane goes stale after a game (round 137, Grokbot, round 17 and 18 reports): "the right-hand panel keeps the
   game 1 box score, or the last player page opened, while the left side shows the new result", in every sport he
   checked. Three pages outrank `view` in the render chain (99_app.js, the <main> expression): the game page
   (gameSel), the player page (playerSel) and the team page (tacticsOpen). None of them was cleared when a result
   arrived, so whatever you had open when you pressed Play was still there afterwards.
   Measured here on every path a result arrives by, which is the point: the fault reproduces on the path the tester
   played, his own game run to its end (resolveWeek), and not only on a sim.
     your own game   doAdvance -> the live game -> resolveWeek
     a plain advance simAdvance (doAdvance with the game simmed)
     sim ahead       simAhead, the digest
     the postseason  simPostOn
   Each group is counted per league and a group that reaches no case FAILS, so a path that stops being reachable
   cannot pass quietly.
     node test/stalepane.js      last line: MATCH or MISMATCH
   On `2f81fb5`, the commit before this piece, every check in every group fails (209 of 209). The published round
   136 build fails the same way, bar the club-link group: a game page there names no club, so that group's case
   does not exist and its dead click never shipped. */
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'golden.js'),'utf8');const m={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,m);
const DIST=process.env.DIST||path.join(__dirname,'..','dist');
const FILE={cfb:'football-coach.html',nfl:'football-coach-pro.html',ncaab:'basketball-coach.html',nba:'basketball-coach-pro.html',nhl:'hockey-coach-pro.html',epl:'soccer-coach.html',mlb:'baseball-coach-pro.html'};
function load(lg){
  const f=path.join(DIST,FILE[lg]); const tmp=path.join(require('os').tmpdir(),'stalepane-'+process.pid+'-'+lg+'.html');
  const html=fs.readFileSync(f,'utf8'); const s=html.split('<script>'); const js=s[1].split('</script>');
  js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
  fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
  const api=m.exports.load(tmp); fs.unlinkSync(tmp); api.ev=globalThis.__ev; return api;
}
let bad=0, checks=0; const counts={}, per={};
const ok=(c,msg)=>{ checks++; if(!c){bad++;console.log('  FAIL '+msg)} };
const BACK=/data-gameback|data-plback|data-tpback|data-tacback/;      /* the Back button of each of the three pages */
/* open the game page the way the click handler does (99_app.js, data-gamepage) */
function openGame(ev){
  const sc=String(ev('view="scores"; flash=null; render(); __nodes.app.innerHTML'));
  const k=[...sc.matchAll(/data-gamepage="([^"]+)"/g)].map(x=>x[1])[0]; if(!k)return false;
  ev(`(()=>{ const [w,h,a,c,ser,no]=${JSON.stringify(k)}.split("|"); gameSel={w:+w,home:h,away:a,cup:c==="1",series:ser==null?null:ser,no:no==null?null:+no}; render() })()`);
  return BACK.test(String(ev('__nodes.app.innerHTML')));
}
function openPlayer(ev){
  const who=String(ev('(()=>{ const R=SEA.roster[S.myTeam]||[]; return (R[0]&&R[0].n)||"" })()')||''); if(!who)return false;
  ev(`playerSel={team:S.myTeam,name:${JSON.stringify(who)}}; render()`);
  return BACK.test(String(ev('__nodes.app.innerHTML')));
}
function openTeamPage(ev){ ev('tacticsOpen=true; render()'); return BACK.test(String(ev('__nodes.app.innerHTML'))) }
const PAGES=[['the game page',openGame],['the player page',openPlayer],['the team page',openTeamPage]];
/* one case: open a page, let a result arrive by `arrive`, and read the pane */
function one(lg,group,label,api,ev,open,arrive){
  const nm=open===openGame?'the game page':open===openPlayer?'the player page':'the team page';
  ev('gameSel=null; playerSel=null; tacticsOpen=false; render()');
  if(!open(ev)){ console.log(`  skip ${lg} ${group}: ${nm} would not open here (phase ${ev('SEA.phase')})`); return }
  /* and a case is only a case if the result really arrived: `arrive` returns false where the path refused (no skip
     available, say), and a refusal counted as a case is how a group of 21 passed on 6 real ones. */
  if(arrive()===false){ console.log(`  skip ${lg} ${group}: ${label} did not happen here (phase ${ev('SEA.phase')})`); return }
  const h=String(ev('__nodes.app.innerHTML'));
  counts[group]=(counts[group]||0)+1; per[group]=per[group]||{}; per[group][lg]=(per[group][lg]||0)+1;
  ok(!BACK.test(h),`${lg}: after ${label}, ${open===openGame?'the game page':open===openPlayer?'the player page':'the team page'} is still the pane`);
  ok(!ev('gameSel')&&!ev('playerSel')&&!ev('tacticsOpen'),`${lg}: after ${label}, a page is still selected (gameSel=${!!ev('gameSel')} playerSel=${!!ev('playerSel')} tacticsOpen=${!!ev('tacticsOpen')})`);
}
for(const lg of Object.keys(FILE)){
  const api=load(lg), ev=api.ev;
  ev('window.scrollTo=()=>{}');
  api.newDynasty(ev('NAMES[0]'),5,'T');
  for(let i=0;i<4;i++)ev('simAdvance()');
  /* 1. your own game, played out: the path the tester played */
  ev('S.watchMode="all"');
  for(const [nm,open] of PAGES)
    one(lg,'your own game','your own game finished',api,ev,open,()=>{
      ev('doAdvance()');
      let n=0; while(ev('!!(live&&!live.done)')&&n++<9000) ev('live.ask?answerLive(live.ask.dp.opts[live.ask.dp.opts.length-1][0]):liveTick()');
    });
  /* 2. a plain advance */
  ev('S.watchMode="never"');
  for(const [nm,open] of PAGES)
    one(lg,'a plain advance','an advance',api,ev,open,()=>ev('simAdvance()'));
  /* 3. a club name clicked on the game page. Both clubs are links there since this round, and the click calls
        openTeam, which set the Dynasty view behind a game page that kept the screen: a dead click. */
  { ev('gameSel=null; playerSel=null; tacticsOpen=false; render()');
    if(openGame(ev)){
      const t=/data-team="([^"]+)"/.exec(String(ev('__nodes.app.innerHTML')));
      if(t){ counts['a club link']=(counts['a club link']||0)+1; per['a club link']=per['a club link']||{}; per['a club link'][lg]=1;
        const after=String(ev(`openTeam(${JSON.stringify(t[1])}); __nodes.app.innerHTML`));
        ok(!BACK.test(after)&&!ev('gameSel'),`${lg}: the club link on the game page left the game page up (view=${ev('view')})`) } } }
  /* 4. sim ahead: the digest. Only where the league offers it, and counted as its own group rather than folded in
        with a fallback, which would let 21 cases of a plain advance pass for 21 cases of simming ahead. */
  /* Sim ahead is offered only where a bigger week sits at least two steps off (canSkip), so the step the career
     happens to be on is usually not one of them: asking at one step gave 3 cases in 2 leagues. Walk to a step that
     offers it before opening the page, since the walk is itself an arrival and would clear the page under the case. */
  const toSkippable=()=>{ let g=0; while(!ev('!!canSkip()')&&ev('SEA.phase==="week"')&&g++<30)ev('simAdvance()'); return ev('!!canSkip()') };
  for(const [nm,open] of PAGES){
    if(!toSkippable()){ console.log(`  skip ${lg} sim ahead: no step in the next 30 offers it (phase ${ev('SEA.phase')})`); continue }
    one(lg,'sim ahead','simming ahead',api,ev,open,()=>{ if(!ev('!!canSkip()'))return false; ev('simAhead()') });
  }
  /* 5. the digest's stop: simRun, which is Sim ahead to a chosen week and stops at news */
  if(ev('typeof simRun==="function"&&SEA.phase==="week"'))
    for(const [nm,open] of PAGES)
      one(lg,"the digest's stop","the digest stopped",api,ev,open,()=>{ if(!ev('SEA.phase==="week"'))return false; ev('simRun(Math.min(SEA.step+3,LEAGUE.weeks))') });
  /* 6. the postseason: simPostOn, reached by playing the season out */
  let n=0; while(ev('SEA.phase==="week"')&&n++<4000)ev('simAdvance()');
  if(!ev('SEA.phase!=="week"&&SEA.phase!=="done"'))console.log(`  skip ${lg} the postseason: the season is ${ev('SEA.phase')} after ${n} advances`);
  if(ev('SEA.phase!=="week"&&SEA.phase!=="done"'))
    for(const [nm,open] of PAGES)
      one(lg,'the postseason','the postseason simmed on',api,ev,open,()=>ev('simPostOn(SEA.phase)'));
}

/* 7. the shared seat's handover, in a loop of its own. golden.js puts the loaded page's nodes in a global
   (`__nodes`), so loading a second game in the middle of a league's run made every later read in that run read the
   other game's screen: three groups came out empty for that reason and not because the case was unreachable. */
for(const lg of Object.keys(FILE)){
  const api=load(lg), ev=api.ev;
  ev('window.scrollTo=()=>{}');
  api.newDynasty(ev('NAMES[0]'),5,'T',[{team:String(ev('NAMES[0]')),name:'A'},{team:String(ev('NAMES[1]')),name:'B'}]);
  if(!ev('isHotSeat()')){ console.log(`  skip ${lg} the shared seat's handover: no shared seat`); continue }
  ev('S.watchMode="never"');
  /* one press per coach per step, so eight presses are four played steps; `handoff` stays up until the next coach
     taps "I'm ready" (the #hgo button), which is what ready() does here. */
  const ready=()=>ev('handoff=false; delete handoffNotes[S.myTeam]; render()');
  for(let i=0;i<8;i++){ ev('doAdvance()'); ready() }
  for(const [nm,open] of PAGES)
    one(lg,"the shared seat's handover",'the device was handed on and the next coach tapped ready',api,ev,open,()=>{ ev('doAdvance()'); ready() });
  /* and the other handover site: the one that hands on with a game still to play, which is a different branch
     (99_app.js, above resolveWeek) and was missed by the first pass because this group only ran on "never" */
  ev('S.watchMode="all"');
  for(const [nm,open] of PAGES)
    one(lg,"the handover with a game to play",'the device was handed on before the game',api,ev,open,()=>{
      ev('doAdvance()');
      if(ev('!!(live&&!live.done)')){ let n=0; while(ev('!!(live&&!live.done)')&&n++<9000) ev('live.ask?answerLive(live.ask.dp.opts[live.ask.dp.opts.length-1][0]):liveTick()') }
      ready() });
}

/* 8. the summer: a page open when the season ends must not still be there when the new season opens. openOffseason
   cleared the game page and the player page and not the team page. */
for(const lg of Object.keys(FILE)){
  const api=load(lg), ev=api.ev;
  ev('window.scrollTo=()=>{}');
  api.newDynasty(ev('NAMES[0]'),5,'T');
  let n=0; while(ev('SEA.phase!=="done"')&&n++<4000)ev('simAdvance()');
  if(ev('SEA.phase!=="done"')){ console.log(`  skip ${lg} the summer: the season did not finish in ${n} advances`); continue }
  /* openOffseason books the summer once ("already booked this coach") and returns at once if it is called again,
     so the second and third case clear that booking first. Without this, two of the three cases in every league
     counted as cases while openOffseason had returned on its first line and touched nothing: 16 of the test's
     checks failed that way on a build that was right. Nothing else about the save changes, and the screen is drawn
     from it either way. */
  for(const [nm,open] of PAGES)
    one(lg,'the summer','the summer opened',api,ev,open,()=>{ ev('S.off=null'); ev('openOffseason()'); if(ev('!S.off'))return false });
}

for(const g of ['your own game','a plain advance','a club link','sim ahead',"the digest's stop",'the postseason',"the shared seat's handover","the handover with a game to play",'the summer']){
  const c=counts[g]||0;
  console.log(`  ${g}: ${c} cases (${Object.keys(FILE).map(l=>l+' '+((per[g]||{})[l]||0)).join(', ')})`);
  if(!c){ bad++; console.log(`  FAIL the group "${g}" reached no case, so it proved nothing`) }
}
console.log(`${bad?'MISMATCH':'MATCH'} the pane follows the result: ${checks} checks, ${bad} failed`);
process.exit(bad?1:0);
