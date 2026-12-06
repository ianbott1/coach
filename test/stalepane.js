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
     node test/stalepane.js         last line: MATCH or MISMATCH
     DIST=. node test/stalepane.js  the published build: every check in every group fails */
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
let bad=0, checks=0; const counts={};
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
  ev('gameSel=null; playerSel=null; tacticsOpen=false; render()');
  if(!open(ev))return;                                  // the page would not open here: not a case
  arrive();
  const h=String(ev('__nodes.app.innerHTML'));
  counts[group]=(counts[group]||0)+1;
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
  /* 3. sim ahead: the digest */
  for(const [nm,open] of PAGES)
    one(lg,'sim ahead','simming ahead',api,ev,open,()=>ev('if(canSkip())simAhead(); else simAdvance()'));
  /* 4. the postseason: simPostOn, reached by playing the season out */
  let n=0; while(ev('SEA.phase==="week"')&&n++<4000)ev('simAdvance()');
  if(ev('SEA.phase!=="week"&&SEA.phase!=="done"'))
    for(const [nm,open] of PAGES)
      one(lg,'the postseason','the postseason simmed on',api,ev,open,()=>ev('simPostOn(SEA.phase)'));
}
for(const g of ['your own game','a plain advance','sim ahead','the postseason']){
  const c=counts[g]||0;
  console.log(`  ${g}: ${c} cases`);
  if(!c){ bad++; console.log(`  FAIL the group "${g}" reached no case, so it proved nothing`) }
}
console.log(`${bad?'MISMATCH':'MATCH'} the pane follows the result: ${checks} checks, ${bad} failed`);
process.exit(bad?1:0);
