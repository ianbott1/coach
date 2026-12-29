/* round 137. Grokbot's third pass/fail goal, "every drafted, signed, traded, free-agent and recruit name opens a
   player page, 0 dead names", and Ian's "make teams and players clickable".
   A name on the offseason screens is measured two ways, because a link that opens nothing is worse than plain text:
     dead   a man the game can place (he is on a roster) whose name is on the screen as plain text
     broken a link whose page does not name that man, or that reaches "isn't on a roster now"
   A name the game cannot place at all (retired, released into nothing, a recruit who exists only in a pool) is
   counted apart: plSafe leaves those as text on purpose, and the pools come in the next piece of this item.
   The page must also leave the offseason where it was: S.off is compared before and after every click.
     node test/deadnames.js          last line: MATCH or MISMATCH
     DIST=. node test/deadnames.js   the published build: no link at all on any offseason screen */
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'golden.js'),'utf8');
const m={exports:{}};new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,m);
/* the page's own scope, so the test can call openPlayer and read playerSel (the pattern test/labels.js uses) */
function load(lg){
  const f=path.join(DIST,FILE[lg]), tmp=path.join(require('os').tmpdir(),'dead-'+process.pid+'-'+lg+'.html');
  const html=fs.readFileSync(f,'utf8'), s=html.split('<script>'), js=s[1].split('</script>');
  js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
  fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
  const api=m.exports.load(tmp); fs.unlinkSync(tmp); api.ev=globalThis.__ev; return api;
}
const DIST=process.env.DIST||path.join(__dirname,'..','dist');
const FILE={cfb:'football-coach.html',nfl:'football-coach-pro.html',ncaab:'basketball-coach.html',nba:'basketball-coach-pro.html',nhl:'hockey-coach-pro.html',epl:'soccer-coach.html',mlb:'baseball-coach-pro.html'};
const only=process.argv.slice(2).filter(a=>FILE[a]);
let bad=0; const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++};
const FLOOR={cfb:60,nfl:85,ncaab:25,nba:65,nhl:50,epl:55,mlb:50};   /* about three quarters of what each sport's screens draw today (cfb 74, nfl 107, ncaab 33, nba 86, nhl 66, mlb 68,
   epl 71 on 6 December 2026): a run that finds fewer than this has not reached the screens, and must not be allowed
   to pass by finding nothing. An 80-advance cap did exactly that in pro basketball: 4 names instead of 86. */
(async()=>{
for(const lg of (only.length?only:Object.keys(FILE))){
  const api=load(lg), ev=api.ev;
  api.newDynasty(api.NAMES[0],5,'T');
  /* 400, not 80: a pro basketball or baseball season takes far more advances than a college football one, and a
     run that stops short never reaches the offseason screen at all (it read 4 names instead of 90) */
  let g=0; while(api.SEA.phase!=='done'&&g++<400){api.doAdvance();let n=0;while(api.live&&!api.live.done&&n++<800){api.live.ask?api.answerLive(api.live.ask.dp.opts[0][0]):api.liveTick()}await new Promise(r=>setImmediate(r))}
  api.openOffseason(); ev("for(let k=0;k<60&&typeof signingOn==='function'&&signingOn();k++)signingPlay(); if(S.off&&S.off.meet)S.off.meet.done=1,S.off.full=1; render()");   /* round 174: a pro farewell lies over the offseason page until it is closed */
  const where=ev('(S.off&&S.off.year===SEA.year?"the offseason screen":"the screen the season ends on (this sport opens its offseason elsewhere)")');
  const raw=global.__nodes.app.innerHTML;
  const R=api.SEA.roster||{};
  const onRoster=new Map(); Object.keys(R).forEach(t=>(R[t]||[]).forEach(p=>{ if(p&&p.n&&!onRoster.has(p.n))onRoster.set(p.n,t) }));
  /* the text a player reads: the links lifted out, then every tag, so a name inside data-pxkeep="Georgia|Silas
     Cho|EDGE" does not count as being on the screen */
  const text=raw.replace(/<span class="plink"[\s\S]*?<\/span>/g,' [L] ')
    /* a name on a control ("Start him over Owen Pike") is part of that action: the plink handler stops the event, so
       a link there would swallow the tap that promotes him. Those stay plain text on purpose. */
    .replace(/<button[\s\S]*?<\/button>/g,' [BTN] ').replace(/<[^>]*>/g,' ');
  const links=[...raw.matchAll(/data-player="([^"]*)"/g)].map(m=>m[1].replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&quot;/g,'"'));
  /* a recruit and a rostered man can carry the same name and be different men, so a name a pool owns is counted to
     the pool: linking it to the rostered man would open the wrong page. The pools come next in this item. */
  let pool=[];
  try{ pool=pool.concat(ev('(()=>{ try{ return rbPool(S.myTeam,S.off&&S.off.picks||{}).map(x=>x.n) }catch(e){ return [] } })()')||[]) }catch(e){}
  /* U.spec holds football's kicker and punter, who are not on any roster and have no page: they belong to the
     missing-positions item, not this one, so they are counted to their own pool and left as text. */
  for(const code of ['(draftClass().list||[]).map(p=>p.n)','(nflDraftClass(U,S.myTeam).list||[]).map(p=>p.n)','(dnState().prospects||[]).map(p=>p.n)','Object.keys(U.spec||{}).map(t=>[U.spec[t].K&&U.spec[t].K.n,U.spec[t].P&&U.spec[t].P.n]).reduce((a,b)=>a.concat(b),[]).filter(Boolean)'])
    try{ pool=pool.concat(ev(`(()=>{ try{ return ${code} }catch(e){ return [] } })()`)||[]) }catch(e){}
  const inPool=new Set(pool);
  if(!pool.length)console.log(`  --   ${lg}: no pool list read here (draftClass/rbPool), so every name is weighed against the rosters`);
  const seen=[...onRoster.keys()].filter(n=>n.indexOf(' ')>0&&!inPool.has(n)&&text.indexOf(n)>=0);
  const poolSeen=[...inPool].filter(n=>n&&n.indexOf(' ')>0&&text.indexOf(n)>=0);
  ok(links.length+seen.length>=FLOOR[lg],`${lg}: ${links.length+seen.length} names on ${where} (floor ${FLOOR[lg]}): ${links.length} linked, ${seen.length} plain`);
  ok(!seen.length,`${lg}: no man on a roster is left as plain text${seen.length?` (${seen.length}: ${seen.slice(0,3).join(', ')})`:''}`);
  console.log(`  --   ${lg}: ${poolSeen.length} pool names on the screen (draft class, recruiting board, football's specialists) with no link`);
  /* every link opens a page that names that man, and leaves the offseason where it was */
  const off0=JSON.stringify(api.S.off||null); const brokeN=[], leak=[], wrongMan=[]; let opened=0, drafts=0, recs=0;
  for(const k of new Set(links)){
    const t=k.split('|')[0], nm=k.split('|').slice(1).join('|');
    ev(`openPlayer(${JSON.stringify(t)},${JSON.stringify(nm)})`); const pv=global.__nodes.app.innerHTML;
    /* the page, not the screen he was listed on: the offseason screen carries his name too (that is the link), so
       a name alone proved nothing. A real browser showed this: the tap set playerSel while the offseason screen
       stayed up, because the view dispatch ignored playerSel in the offseason. The Back button is the page's own
       marker, and it is only on the player's page. */
    const named=pv.indexOf(nm)>=0, page=/data-plback/.test(pv), dead=/isn't on a roster now/.test(pv);
    if(!named||!page||dead)brokeN.push(nm+(dead?' (no roster)':!page?' (the page never opened)':' (not named)')); else opened++;
    /* a draft prospect's page must say no more than his row says: the scouts' read, never the true rating the
       draft hides, and no attribute grid, which is the same truth by another route */
    /* a recruit and a rostered man can share a name: his link must open HIM, which the page shows by saying where
       he is (the recruiting board), and it must carry the board's own figures rather than being an empty shell */
    if(t.indexOf('#rec:')===0){ recs++;
      if(!/Recruiting board/.test(pv))wrongMan.push(nm+': the page does not say he is on the board'+(onRoster.has(nm)?' (a man of that name is on a roster: the wrong page)':''));
      if(!/rated \d/.test(pv)||!/[\u2605]/.test(pv))wrongMan.push(nm+": the board's figures are not on his page") }
    if(t.indexOf('#draft:')===0){ drafts++;
      if(/attrgrid/.test(pv))leak.push(nm+': the attribute grid');
      if(/rating \d/.test(pv))leak.push(nm+': a rating in figures');
      if(!/scouts say ~\d/.test(pv))leak.push(nm+": no scouts' read on the page") }
    ev('playerSel=null; render()');
  }
  ok(!brokeN.length,`${lg}: ${opened} of ${new Set(links).size} links open a page that names the man${brokeN.length?`; broken ${brokeN.length}: ${brokeN.slice(0,3).join('; ')}`:''}`);
  ok(!wrongMan.length,`${lg}: ${recs} recruit pages open the man on the board, with the board's figures${wrongMan.length?`; wrong ${wrongMan.length}: ${wrongMan.slice(0,2).join('; ')}`:''}`);
  ok(!leak.length,`${lg}: ${drafts} prospect pages show the scouts' read and no true rating${leak.length?`; leaking ${leak.length}: ${leak.slice(0,2).join('; ')}`:''}`);
  ok(JSON.stringify(api.S.off||null)===off0,`${lg}: the offseason is untouched by opening a page`);
}
console.log(bad?`MISMATCH ${bad} check(s) failed`:'MATCH every placeable name on the offseason screens opens its man');
process.exit(bad?1:0);
})();
