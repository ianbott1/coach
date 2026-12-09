/* The European tab: does it exist, does it render, and does it say true things?
   The tab sits behind LEAGUE.ui.extraTab so core carries no soccer-specific code and nextUpHTML is untouched.
   Continental clubs must render as plain text, never as a team link, since they have no team page. */
const fs=require('fs'),path=require('path'),os=require('os');
const R=path.resolve(__dirname,'..','..');
const src=fs.readFileSync(path.join(R,'test','golden.js'),'utf8');const M={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,M);
const DIST=path.resolve(process.env.DIST||path.join(R,'dist'));
function load(file){ const f=path.join(DIST,file), tmp=path.join(os.tmpdir(),'ex-'+process.pid+'-'+file);
  const s=fs.readFileSync(f,'utf8').split('<script>'); const js=s[1].split('</script>');
  js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
  fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
  const api=M.exports.load(tmp); fs.unlinkSync(tmp); api.ev=globalThis.__ev; return api }
let bad=0; const ok=(c,m)=>{ console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++ };
const api=load('soccer-coach.html'), ev=api.ev; ev('window.scrollTo=()=>{}');
api.newDynasty('Arsenal',1,'T');

/* the tab is on offer */
/* the view key is `stand`, not `standings` (99_app.js:4577). My first cut asked for 'standings', got some other
   screen, and reported the tab missing when it was there: a probe failing for its own reasons. */
const tabs=api.view('stand');
ok(/data-sttab="euro"/.test(tabs), `the Table screen offers a Europe tab`);
ok(/>Europe</.test(tabs), `and it is labelled Europe`);

/* it renders before a ball is kicked */
let h=ev('(()=>{ try{ standTab="euro"; return String(LEAGUE.ui.extraTab.html()) }catch(e){ return "THREW "+(e&&e.message||e) } })()');
ok(!/^THREW/.test(h), `it renders at the start of a season: ${/^THREW/.test(h)?h:h.length+" chars"}`);

/* and after the matches are played */
let g=0; while(api.SEA.phase!=='done'&&g++<600)api.doAdvance();
h=ev('(()=>{ try{ standTab="euro"; return String(LEAGUE.ui.extraTab.html()) }catch(e){ return "THREW "+(e&&e.message||e) } })()');
ok(!/^THREW/.test(h), `it renders with a played league phase: ${/^THREW/.test(h)?h:h.length+" chars"}`);
const strip=String(h).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();

/* 36 rows, and the user's own club among them */
const rows=(String(h).match(/class="srow/g)||[]).length;
ok(rows>=36, `the table draws all 36 clubs (${rows} rows including headings and results)`);
ok(/Real Madrid/.test(strip)&&/Arsenal/.test(strip), `real clubs appear: Real Madrid and Arsenal both in it`);
ok(/class="srow mine/.test(String(h)), `the user's own club is marked as theirs`);

/* a continental club must NOT be a team link: it has no team page */
const linked=ev(`(()=>{ const H=String(LEAGUE.ui.extraTab.html());
  const bad=[]; LEAGUE.euro.field.forEach(([n])=>{ const re=new RegExp('data-t="'+n.replace(/[.*+?^$()|[\]\\]/g,'\\$&')+'"');
    if(re.test(H))bad.push(n) }); return bad.slice(0,3).join(", ") })()`);
ok(linked==="", linked?`a continental club is rendered as a team link, which is a dead end: ${linked}`:`no continental club is a clickable team link`);

/* it must not borrow the FA Cup's words */
ok(!/FA Cup/.test(strip), `it does not call Europe the FA Cup`);
const fa=ev('(LEAGUE.cup&&LEAGUE.cup.rounds||[]).map(r=>r.name).filter(n=>n)');
/* Only the FA Cup's OWN names count as borrowed. "final", "semi-final" and "quarter-final" are the real names
   of European rounds too, so flagging them made this check fail on correct output; the fault it was written to
   catch is core printing an FA Cup-specific name (a qualifying or numbered round) over a European result. */
const SHARED=["final","semi-final","quarter-final"];
const borrowed=(fa||[]).filter(n=>SHARED.indexOf(n)<0&&strip.indexOf(n)>=0);
ok(borrowed.length===0, borrowed.length?`it prints FA Cup round names: ${borrowed.join(", ")}`:`nor any of the FA Cup's round names`);

/* the words it says about the user's position must be true */
const claim=ev(`(()=>{ const T=LEAGUE.euro.table(SEA), i=T.findIndex(r=>r.team===S.myTeam);
  return JSON.stringify({pos:i+1,pts:T[i]?T[i].pts:null,pl:T[i]?T[i].pl:null}) })()`);
const C=JSON.parse(claim);
const said=new RegExp(`${C.pos}(st|nd|rd|th) on ${C.pts} point`).test(strip);
ok(said, `the line about the user's club matches the table: it is ${C.pos} on ${C.pts} points from ${C.pl}`);
console.log(`  -- what a player reads: ${strip.slice(0,190)}`);

/* an older career has no European football, so the tab must not appear at all */
const off=ev(`(()=>{ const save=SEA.euro; SEA.euro=null;
  const on=LEAGUE.ui.extraTab.on(); const H=String(standingsView()); SEA.euro=save;
  return (on?"OFFERED":"hidden")+" | "+(/data-sttab="euro"/.test(H)?"tab drawn":"no tab") })()`);
ok(off==="hidden | no tab", `a career with no European football is offered no Europe tab (${off})`);

/* The zone marks must use the stylesheet's OWN class names, or the places are invisible on screen while every
   check here passes: screens hashes markup, and CSS is not markup. The first cut emitted zone-q and zone-p,
   which no rule matches. */
const css=fs.readFileSync(path.join(DIST,'soccer-coach.html'),'utf8');
const used=[...new Set((String(h).match(/zone-[a-z]+/g)||[]))];
const unstyled=used.filter(c=>css.indexOf('.srow.'+c)<0&&css.indexOf('.'+c+'{')<0);
ok(unstyled.length===0, unstyled.length?`a zone class has no styling, so the places do not show: ${unstyled.join(", ")}`
  :`every zone mark it uses is one the stylesheet styles (${used.join(", ")})`);
ok(used.length>0, `the table marks its qualifying places at all (${used.join(", ")||"none"})`);
const q=(String(h).match(/spos qual/g)||[]).length;
ok(q===8, `exactly eight clubs are marked as going straight through (${q})`);

/* The printed numbers must agree with each other, read off the markup rather than from the objects behind it.
   A tie row flattens to "a v b 1-1, 2-0 3-1 b through", so the two legs and the aggregate sit side by side. */
const koRaw=ev('euroView()').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ');
let koPairs=0, koWrong=0, m2;
const koRe=/(\d+)-(\d+), (\d+)-(\d+) (\d+)-(\d+)/g;
while((m2=koRe.exec(koRaw))){ koPairs++;
  const sa=(+m2[1])+(+m2[3]), sb=(+m2[2])+(+m2[4]);
  if(!(sa===+m2[5]&&sb===+m2[6]))koWrong++;
}
ok(koPairs>0, `the bracket printed two-legged ties with an aggregate beside them (${koPairs})`);
ok(koWrong===0, `every printed pair of legs sums to the aggregate printed beside it (${koWrong} wrong of ${koPairs})`);
const koCh=ev('SEA.euro.champion');
const koCm=koRaw.match(new RegExp(koCh.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+" beat [^0-9]*(\\d+)-(\\d+)"));
ok(!!koCm, `the champion line names a score (${koCm?koCm[0].slice(0,55):"NOT FOUND"})`);
if(koCm)ok(+koCm[1]>=+koCm[2], `and the champion's own goals come first, not the loser's (${koCm[1]}-${koCm[2]})`);
console.log(bad?`MISMATCH ${bad} check(s) failed`:'MATCH all checks');
process.exit(bad?1:0);
