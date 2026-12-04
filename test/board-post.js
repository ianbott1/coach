/* The online table is public, so posting to it is deliberate and reversible (round 137, Tier 1 safety; Instinct:
   "it needs a name rule, a way to withdraw a post, and a clear warning before the first post. Coach names are free
   text and people use their own"). One tap used to publish the career's name with no step in between and no way to
   take it down. This checks the panel comes first, that it says what will go up, that the name on the table is the
   player's choice, that a real-looking name is called out, that the row can be withdrawn, and that changing the
   name replaces the row instead of leaving two.
     node test/board-post.js            MATCH or MISMATCH */
const path=require('path');const {load}=require('./harness.js');
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
let bad=0,checks=0; const ok=(c,m)=>{checks++; if(!c){bad++; console.log('  FAIL '+m)}};
const strip=h=>String(h||'').replace(/<[^>]+>/g,' ').replace(/&[a-z#0-9]+;/g,' ').replace(/\s+/g,' ').trim();
(async()=>{
const A=load({file:path.join(DIST,'football-coach-pro.html'),
  expose:['S','SEA','newDynasty','NAMES','postSeason','withdrawSeason','loadLeague','leagueView',
          'looksLikeRealName','boardName','lgConfirm','league','lgNameDraft'],settable:['lgNameDraft']});
if(typeof A.looksLikeRealName!=='function'){
  console.log('MISMATCH this build has no public-post panel: postSeason publishes on the first tap and nothing can be withdrawn');
  process.exit(1) }
A.newDynasty('Denver',3,'T');
let g=0; while(A.SEA.phase!=='done'&&g++<400)A.SEA.advance();
A.S.career.name='Ian Bott';                       // a real name, as a tester would type it
A.S.history.push({year:A.SEA.year,rec:'11-6',rank:4,result:'Made the playoffs',grade:'B'});

/* a name rule: a real-looking name is recognised, a handle is not */
ok(A.looksLikeRealName('Ian Bott')===true,'a first and last name is not recognised as one');
ok(A.looksLikeRealName('Ian')===false,'a single name is treated as a real name');
ok(A.looksLikeRealName('coach99')===false,'a handle is treated as a real name');

/* the first tap opens the panel and posts nothing */
await A.postSeason();
const panel=strip(A.leagueView());
ok(/anyone playing this game can read/i.test(panel),'the panel does not say the table is public');
ok(/What goes up/i.test(panel),'the panel does not list what will be published');
ok(/The name on the table/i.test(panel),'the panel offers no name of its own');
ok(/reads like a real name/i.test(panel),'a real-looking name is not called out on the panel');
ok(!A.S.career.lgkey,'the first tap published a row before the player confirmed');

/* the player posts under a handle, and the career's own name is untouched */
A.lgNameDraft='coach99';
await A.postSeason(true);
ok(A.S.career.lgname==='coach99','the board name was not kept');
ok(A.S.career.name==='Ian Bott','posting changed the career name');
ok(!!A.S.career.lgkey,'nothing was posted');
await A.loadLeague();
let mine=(A.league||[]).filter(r=>r.seed===A.S.seed);
ok(mine.length===1,`${mine.length} rows for one career after one post`);
ok(mine[0]&&mine[0].coach==='coach99',`the row went up as "${mine[0]&&mine[0].coach}", not the chosen name`);

/* posting again under a different name replaces the row rather than adding one */
A.lgNameDraft='gaffer';
await A.postSeason(true);
await A.loadLeague();
mine=(A.league||[]).filter(r=>r.seed===A.S.seed);
ok(mine.length===1,`${mine.length} rows for one career after changing the name`);
ok(mine[0]&&mine[0].coach==='gaffer','the replacement row kept the old name');

/* a row put up by a build before round 137 has no lgkey: it must still be offered and removable. The absence is
   asserted first, so the case cannot pass on a button left over from the row just withdrawn (round 137, advisor). */
await A.withdrawSeason();
A.S.career.lgkey=null;
await A.loadLeague();
ok(!/Remove my row/.test(A.leagueView()),'a coach with no row of his own is offered a removal anyway');
global.window.storage.set('lg-'+A.S.seed+'-'+'IanBott',JSON.stringify(
  {coach:'Ian Bott',team:A.S.myTeam,seed:A.S.seed,year:A.SEA.year,rec:'11-6',grade:'B'}),true);
await A.loadLeague();
ok(/Remove my row/.test(A.leagueView()),'a row posted before round 137 is offered no way down');
await A.withdrawSeason();
await A.loadLeague();
ok((A.league||[]).filter(r=>r.seed===A.S.seed).length===0,'a row posted before round 137 could not be removed');

/* a removal that fails says so, and does not forget the row */
A.lgNameDraft='gaffer2'; await A.postSeason(true);
const realDel=global.window.storage.delete;
global.window.storage.delete=async()=>null;              // as the real one answers when it fails
await A.withdrawSeason();
ok(!!A.S.career.lgkey,'a failed removal forgot the row, leaving a public row nothing points at');
await A.loadLeague();
ok((A.league||[]).filter(r=>r.seed===A.S.seed).length===1,'a failed removal dropped the row from the table anyway');
global.window.storage.delete=realDel;

/* and it can be taken back down */
await A.withdrawSeason();
await A.loadLeague();
mine=(A.league||[]).filter(r=>r.seed===A.S.seed);
ok(mine.length===0,`${mine.length} rows left after withdrawing`);
ok(!A.S.career.lgkey,'the career still points at a withdrawn row');

console.log((bad?'MISMATCH ':'MATCH ')+checks+' checks: a public post is deliberate, named by the player and reversible'
  +(bad?` (${bad} failed)`:''));
process.exit(bad?1:0);
})();
