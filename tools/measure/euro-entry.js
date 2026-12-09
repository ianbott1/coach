/* Ian's rule for who is in Europe, and the scale the matches are actually played on.
   Season one is whoever really starts in Europe this season; after that it is where you finished.
   And the strength that decides a match is u.perceived (80_season.js:32 copies it into this.elo), NOT
   u.program, which is what the field's strengths were first fitted on. */
const fs=require('fs'),path=require('path'),os=require('os');
const R=path.resolve(__dirname,'..','..');
const src=fs.readFileSync(path.join(R,'test','golden.js'),'utf8');const M={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,M);
const DIST=path.resolve(process.env.DIST||path.join(R,'dist'));
function load(file){ const f=path.join(DIST,file), tmp=path.join(os.tmpdir(),'ee-'+process.pid+'-'+file);
  const s=fs.readFileSync(f,'utf8').split('<script>'); const js=s[1].split('</script>');
  js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
  fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
  const api=M.exports.load(tmp); fs.unlinkSync(tmp); api.ev=globalThis.__ev; return api }
let bad=0; const ok=(c,m)=>{ console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++ };
const api=load('soccer-coach.html'), ev=api.ev; ev('window.scrollTo=()=>{}');
api.newDynasty('Arsenal',1,'T');

/* 1. Ian's rule, season one: the real field's English five, Aston Villa in and Chelsea out */
const REAL=["Arsenal","Aston Villa","Liverpool","Manchester City","Manchester United"];
const got=ev('LEAGUE.euro.english(U,SEA)||[]');
ok(Array.isArray(got)&&got.length===5, `season one names five English clubs (${(got||[]).length})`);
ok(REAL.every(t=>got.indexOf(t)>=0), `and they are the real five: ${(got||[]).join(", ")}`);
ok(got.indexOf("Aston Villa")>=0, `Aston Villa is in, though it is not a top-five club by strength`);
ok(got.indexOf("Chelsea")<0, `Chelsea is out, though the old fallback picked it`);

/* 2. the scale the matches are played on: perceived, not program */
const per=t=>ev(`Math.round(U.perceived[${JSON.stringify(t)}]||0)`);
const pro=t=>ev(`Math.round(U.program[${JSON.stringify(t)}]||0)`);
console.log('  -- English clubs, the two scales side by side:');
REAL.forEach(t=>console.log(`       ${t.padEnd(18)} perceived ${per(t)}  program ${pro(t)}`));
console.log('  -- continental clubs, as built:');
["Bayern Munich","Real Madrid","Napoli","Sabah"].forEach(t=>console.log(`       ${t.padEnd(18)} perceived ${per(t)}  program ${pro(t)}`));
const eng=REAL.map(per).sort((a,b)=>b-a), cont=ev('LEAGUE.euro.field.map(c=>Math.round(U.perceived[c[0]]||0)).sort((a,b)=>b-a)');
ok(cont[0]>=eng[0]-120, `the strongest continental club (${cont[0]}) is near the strongest English one (${eng[0]})`);
ok(cont[cont.length-1]>1200, `the weakest continental club (${cont[cont.length-1]}) is not below the English pyramid`);
const t6=ev('(()=>{ const v=NAMES.filter(x=>DIVS[CONF[x]].tier===6).map(x=>U.perceived[x]||0).sort((a,b)=>b-a); return Math.round(v[0]) })()');
ok(cont[cont.length-1]>t6, `and it is above the best sixth-tier English club (${t6})`);

/* 3. the one club name with a slash in it, before any surface keys on it */
const slash=ev('(()=>{ try{ return String(LEAGUE.position("Bodo/Glimt")) }catch(e){ return "THREW: "+e.message } })()');
ok(!/^THREW/.test(slash), `a club name with a slash does not throw: Bodo/Glimt -> ${slash}`);
const sq=ev('(U.roster["Bodo/Glimt"]||[]).filter(p=>p&&p.r!=null).length');
ok(sq>10, `and it has a squad (${sq} rated)`);

/* 4. after a season it is where you finished, not the written-down list. The walk above does not reach the end
   of a season headlessly, so this feeds the function the shape it reads in a real career: u.history's last
   table. If that branch were wrong, every season after the first would hand Europe to the same five clubs. */
const fed=ev(`(()=>{
  const save=U.euroQual;
  U.euroQual=["Chelsea","Everton","Arsenal","Newcastle United","Brighton"];
  const out=(LEAGUE.euro.english(U,SEA)||[]).slice();
  U.euroQual=save; return out.join("|") })()`);
ok(fed==="Chelsea|Everton|Arsenal|Newcastle United|Brighton",
   `season two reads last season's top five, whoever they are: ${fed.split("|").join(", ")}`);
ok(fed.indexOf("Aston Villa")<0 && fed.indexOf("Manchester City")<0,
   `and the written-down real five no longer apply once a season has been played`);
/* the promotion case: a club that finished top but is not in the top flight now cannot be sent to Europe */
const promo=ev(`(()=>{
  const save=U.euroQual;
  U.euroQual=["Arsenal","Liverpool","Chelsea","Wrexham","Everton"];   // Wrexham is not in the top flight
  const out=(LEAGUE.euro.english(U,SEA)||[]).slice();
  U.euroQual=save; return out.join("|") })()`);
ok(promo==="Arsenal|Aston Villa|Liverpool|Manchester City|Manchester United",
   `a banked five holding a club no longer in the top flight falls back rather than sending four: ${promo}`);
/* the bank itself, on the live season */
const banked=ev('(()=>{ const n=LEAGUE.euro.bank(U,SEA); return n+" | "+((U.euroQual||[]).join(", ")) })()');
ok(/^5 \| /.test(banked), `the bank writes five from the live table: ${banked}`);

/* The bank's ORDERING, which the check above cannot see. At career start no game has been played, so
   LEAGUE.position returns 0 for every club and that check passed on an alphabetical list: Arsenal, Aston Villa,
   Bournemouth, Brentford, Brighton. The same empty pass as a probe asserting zero of something that is always
   zero. So play the season out and look again. */
/* the golden walk's own way of playing a season (test/golden.js:69): doAdvance until the phase is done.
   My first attempt looped simAhead/canSkip and never moved a single step, 0 of 45. */
let guard=0; while(api.SEA.phase!=='done'&&guard++<600)api.doAdvance();
const played=ev('SEA.step+" of "+((LEAGUE.dates||[]).length-1)+" phase "+SEA.phase');
console.log(`  -- after simming: ${played}`);
const pos=ev(`(()=>{ const pl=NAMES.filter(t=>DIVS[CONF[t]]&&DIVS[CONF[t]].tier===1);
  return pl.map(t=>LEAGUE.position(t)).sort((a,b)=>a-b).slice(0,6).join(",") })()`);
ok(pos!=="0,0,0,0,0,0", `the table has real positions now, not all zero (${pos})`);
const bank2=ev(`(()=>{ const n=LEAGUE.euro.bank(U,SEA), q=(U.euroQual||[]);
  return n+" | "+q.join(", ")+" | positions "+q.map(t=>LEAGUE.position(t)).join(",") })()`);
console.log(`  -- banked on a played season: ${bank2}`);
ok(/positions 1,2,3,4,5$/.test(bank2), `and the bank takes the top five BY POSITION, not alphabetically`);

/* The HOOK, not the function. Everything above called LEAGUE.euro.bank directly; the hook that is supposed to
   call it at season end sits inside a silent try/catch in 99_app.js, so a throw there would leave the feature
   looking perfect in this probe and dead in the game. Roll the season over the walk's own way and read U. */
ev('U.euroQual=null');
api.openOffseason(); api.commitOffseason();
const after=ev('(()=>{ const q=U.euroQual||null; return (q?q.length+" | "+q.join(", "):"MISSING")+" | year "+U.year })()');
ok(!/^MISSING/.test(after), `the season-end hook really runs and banks five: ${after}`);
const yr2=ev('U.year');
const five2=ev('(LEAGUE.euro.english(U,SEA)||[]).join(", ")');
const real2=["Arsenal","Aston Villa","Liverpool","Manchester City","Manchester United"].join(", ");
ok(five2!==real2, `and season ${yr2} now sends who finished top, not the written-down five: ${five2}`);
ok(five2.split(", ").length===5, `five of them (${five2.split(", ").length})`);
console.log(bad?`MISMATCH ${bad} check(s) failed`:'MATCH all checks');
process.exit(bad?1:0);
