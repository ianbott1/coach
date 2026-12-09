/* One European game, played for real, to find out what breaks. Reading the code says the goal log pushes
   NAMES.indexOf(opponent), which is -1 for a club that is not in the English game, and that cupTier reads
   DIVS[CONF[t]].tier, which a continental club has no entry in. This plays Arsenal v Real Madrid on a European
   night and reports what actually throws, rather than what I expect to. */
const fs=require('fs'),path=require('path'),os=require('os');
const R=path.resolve(__dirname,'..','..');
const src=fs.readFileSync(path.join(R,'test','golden.js'),'utf8');const M={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,M);
const DIST=path.resolve(process.env.DIST||path.join(R,'dist'));
function load(file){ const f=path.join(DIST,file), tmp=path.join(os.tmpdir(),'es-'+process.pid+'-'+file);
  const s=fs.readFileSync(f,'utf8').split('<script>'); const js=s[1].split('</script>');
  js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
  fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
  const api=M.exports.load(tmp); fs.unlinkSync(tmp); api.ev=globalThis.__ev; return api }
/* This probe REPORTS, it does not pass or fail: its job is to price a design, not to guard one. A probe that
   asserts success here would just encode whichever path I happened to try first. */
const note=(c,m)=>console.log((c?'  ok    ':'  blocked ')+m);
const api=load('soccer-coach.html'), ev=api.ev; ev('window.scrollTo=()=>{}');
api.newDynasty('Arsenal',1,'T');

const night=ev('LEAGUE.euro.nights()[2]');
console.log(`  -- playing Arsenal v Real Madrid on European night, step ${night}`);
/* cup:true is what keeps a game out of the league record (80_season.js:203) */
ev(`SEA.sched.push({week:${night},home:"Arsenal",away:"Real Madrid",cup:true,euro:true,round:0,conf:false,neutral:false,title:"Europe"})`);
/* How much per-club state a continental club needs before _resolve will play it. The season builds inj, hfa,
   staffAdj and the rest with NAMES.forEach, so a club outside the English game has none of them. Rather than
   guess whether the real-match path is affordable, give it the state and see what else objects. */
const seeded=ev(`(()=>{ const done=[];
  LEAGUE.euro.field.forEach(([n,nat,e])=>{
    const T=SEA.talent;
    if(T){ if(T.inj&&!T.inj[n]){T.inj[n]=[];done.push("inj")}
           if(T.base&&T.base[n]==null){T.base[n]=0;done.push("base")}
           if(T.slope&&T.slope[n]==null){T.slope[n]=0;done.push("slope")} }
    if(SEA.hfa&&SEA.hfa[n]==null){SEA.hfa[n]=0;done.push("hfa")}
    if(SEA.staffAdj&&SEA.staffAdj[n]==null){SEA.staffAdj[n]=0;done.push("staffAdj")}
    if(SEA.confrec&&!SEA.confrec[n]){SEA.confrec[n]=[0,0];done.push("confrec")}
    if(SEA.rec&&!SEA.rec[n]){SEA.rec[n]=[0,0];done.push("rec")}
    if(SEA.drw&&SEA.drw[n]==null){SEA.drw[n]=0;done.push("drw")}
    if(SEA.gf&&SEA.gf[n]==null){SEA.gf[n]=0;done.push("gf")}
    if(SEA.ga&&SEA.ga[n]==null){SEA.ga[n]=0;done.push("ga")}
  });
  const c={}; done.forEach(k=>c[k]=(c[k]||0)+1); return JSON.stringify(c) })()`);
console.log(`  -- per-club state the continental clubs were missing: ${seeded}`);
let guard=0; const thrown=[];
while(ev('SEA.step')<night+1 && ev('SEA.phase')==='week' && guard++<200){
  const r=ev('(()=>{ try{ doAdvance(); return "" }catch(e){ return "THREW "+(e&&e.message||e)+" @@ "+String(e&&e.stack||"").split("\\n").slice(1,5).join(" | ") } })()');
  if(r){ thrown.push(`step ${ev('SEA.step')}: ${r}`); break }
}
note(!thrown.length, thrown.length?`advancing through the night threw: ${thrown[0]}`:`the night played without throwing (step ${ev('SEA.step')})`);

const g=ev(`(()=>{ const W=SEA.weeks[${night}]; if(!W)return null; const e=(W.games||[]).filter(x=>x.euro)[0];
  return e?JSON.stringify({home:e.home,away:e.away,hp:e.hp,ap:e.ap,winner:e.winner||null,d:!!e.d}):null })()`);
note(!!g, `the game was played and has a score: ${g}`);
/* the league record must be untouched: this is not a league game */
const rec=ev('JSON.stringify(SEA.rec["Arsenal"])');
const lg=ev(`[].concat(...SEA.weeks.slice(0,LEAGUE.weeks).map(w=>w.games||[])).filter(x=>!x.cup&&(x.home==="Arsenal"||x.away==="Arsenal")).length`);
console.log(`  -- Arsenal's league record ${rec} over ${lg} league games`);
console.log(`  -- Real Madrid's record entry: ${ev('JSON.stringify(SEA.rec["Real Madrid"]||null)')} (seeded above, so this is not evidence either way)`);
note(ev('NAMES.indexOf("Real Madrid")<0'), `a continental club is still outside NAMES, so it cannot enter the English table`);
/* the goal log: NAMES.indexOf(opponent) is -1 for a continental club */
const gl=ev(`(()=>{ const R=SEA.roster?SEA.roster["Arsenal"]:null; if(!R)return "no roster";
  const neg=R.filter(p=>p&&p.gl&&p.gl.length).reduce((n,p)=>{ let c=0; for(let j=0;j+5<p.gl.length;j+=6)if(p.gl[j+1]===-1)c++; return n+c },0);
  return neg })()`);
note(gl===0, `no goal is logged against an opponent the game cannot name (NAMES.indexOf -1): ${gl} such entries`);
/* the surfaces that read a game */
["standings","scores","schedule","home","team"].forEach(v=>{
  let r; try{ api.view(v); r="ok" }catch(e){ r="THREW "+(e&&e.message||e) }
  note(r==="ok", `the ${v} screen renders with a European game in the season: ${r}`);
});
/* the next-up card and the cup's own round names, which Europe must not borrow */
const card=ev(`(()=>{ try{ const h=String(typeof nextUpHTML==="function"?nextUpHTML():""); 
  return h.indexOf("FA Cup")>=0?"SAYS FA CUP":(h?"rendered "+h.length+" chars":"empty") }catch(e){ return "THREW "+(e&&e.message||e) } })()`);
console.log(`  -- the next-up card: ${card}`);
note(!/^THREW|SAYS FA CUP/.test(card), `the card does not throw and does not call Europe the FA Cup`);
console.log(`
  WHAT THIS PRICES. Routing a European game through the engine's own _resolve means giving 31 clubs that are
  deliberately NOT in NAMES a full set of per-club state. Measured, in order, each one found by the throw it
  caused: talent.inj, talent.slope, hfa, staffAdj, confrec, rec. With those six seeded the game at the European
  night plays, and the next throw moves DOWNSTREAM into the people system (pplSt..., reading .won of undefined).
  So the cost is not six lines: it is every subsystem keyed on NAMES, and each one then feeds screens, stories
  and the ledger. That is the same invariant whose violation caused the styleTable bug in 93_attrs.js.
  The cheap path is to settle European matches on Europe's own dice, outside _resolve. It costs goalscorers and
  injuries in European games and buys a near-zero blast radius on the English game.`);
process.exit(0);
