/* Can the player actually SEE and OPEN their European tie? A match that is played but unreachable is not a
   feature. Soccer already plays two games in a step (league plus a cup tie) and CLAUDE.md records that a
   screen can show the wrong one; a European night adds a third. So this walks to a night the user plays in
   Europe and reads the real screens: what the result card shows, what the game page draws, and whether the
   tie is reachable the way the card's own handler reaches it. */
const path=require('path'); const R='/Users/ianbott/football-coach-new';
const {load}=require(path.join(R,'test','harness.js'));
const SEED=Number(process.env.SEED||11), CLUB=process.env.CLUB||'Arsenal';
const G=load({file:path.resolve(process.env.FILE||path.join(R,'dist','soccer-coach.html')),
  settable:['live','view','flash','gameSel','playerSel','tacticsOpen','reveal'],
  /* gameSel, flash, view and reveal must be in BOTH lists: settable alone did not bind them, so the page saw
     null and gamePageGame returned null at once, which read exactly like "the tie cannot be opened". */
  expose:['NAMES','SEA','S','newDynasty','doAdvance','LEAGUE','render','app','heroGame','gamePageGame',
    'gameSel','flash','view','reveal','live']});
G.newDynasty(CLUB,SEED,'T');
const strip=h=>String(h||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
let found=0, cardShows=0, pageOpens=0, notes=[];
let g=0;
while(g++<500&&found<3){
  if(G.SEA.step>=(G.LEAGUE.weeks+40))break;
  G.doAdvance();
  const w=G.SEA.step-1;
  const W=(G.SEA.weeks||[])[w]; if(!W)continue;
  const mine=((W.games)||[]).filter(x=>x&&(x.home===CLUB||x.away===CLUB));
  const euro=mine.filter(x=>x.euro!==undefined);
  if(!euro.length)continue;
  found++;
  const e=euro[0];
  /* 1. the result card, read as the user sees it: clear the selections first, as the notes require */
  G.gameSel=null; G.playerSel=null; G.tacticsOpen=false; G.reveal=null; G.view='home';
  try{ G.render() }catch(er){ notes.push('render threw on a euro night: '+er.message) }
  const txt=strip((global.__nodes&&global.__nodes.app||{}).innerHTML);
  const opp=(e.home===CLUB?e.away:e.home);
  if(txt.indexOf(opp)>=0){ cardShows++ } else { notes.push(`week ${w}: the screen never names ${opp}, the European opponent`) }
  /* 2. the game page, opened the way the card's handler does: a DESCRIPTOR, not the game object */
  G.gameSel={w:w,home:e.home,away:e.away,cup:!!e.cup,no:0};
  let pg=null; try{ pg=G.gamePageGame&&G.gamePageGame() }catch(er){ notes.push('gamePageGame threw: '+er.message) }
  if(pg){ pageOpens++;
    try{ G.render() }catch(er){ notes.push('the game page threw: '+er.message) }
    const pt=strip((global.__nodes&&global.__nodes.app||{}).innerHTML);
    if(pt.indexOf("isn't in this season's record")>=0)notes.push(`week ${w}: the game page says the tie is not in the record`);
  } else notes.push(`week ${w}: gamePageGame found nothing for the European tie, so it cannot be opened`);
  notes.push(`week ${w}: ${e.home} ${e.hp}-${e.ap} ${e.away}, ${((e.drives||[]).length)} drives, games for the user this step: ${mine.length}`);
}
console.log(`  ${CLUB} seed ${SEED}: European nights reached ${found}, screen named the opponent ${cardShows}, game page opened ${pageOpens}`);
notes.slice(0,10).forEach(n=>console.log('    '+n));
console.log(JSON.stringify({found:found,cardShows:cardShows,pageOpens:pageOpens}));
console.log((found&&cardShows===found&&pageOpens===found)?'MATCH the European tie is shown and can be opened'
  :'MISMATCH the European tie is played but the player cannot reach it properly');
