/* Tester report: basketball's highlights credit threes to men who did not score.
   The engine keeps the same possession twice over: `pbPlan(d).P[pi].acts` is what the screen draws, act by act, with
   a.j the man's roster slot on a make; `d.nm[pi]` is the token string the BOX tallies, "<side h/a><kind><slot>",
   kind 3 a made three. If those two disagree the highlight names a man the box does not credit, which is the report.
   This compares the engine's own two records and never touches a clip's index, which is where the first version of
   this probe went wrong (it used the clip's e.u and skipped 44 possessions of 46). */
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const F='/Users/ianbott/football-coach-new/'+(process.env.ROOT?'':'dist/')+(process.env.LG||'basketball-coach-pro')+'.html';
const A=load({file:F, expose:['NAMES','newDynasty','doAdvance','SEA','S','pbPlan','ENGINE_V']});
A.newDynasty(A.NAMES[0],Number(process.env.SEED||7),'T');
for(let i=0;i<Number(process.env.ADV||10);i++){ try{A.doAdvance()}catch(e){break} }
const my=A.S.myTeam;
let games=0, made=0, agree=0, differ=0, noTok=0; const ex=[];
(A.SEA.weeks||[]).forEach(w=>{ if(!w||!w.games)return; w.games.forEach(g=>{
  if(!Array.isArray(g.drives)||!g.drives.length)return;
  if(g.home!==my&&g.away!==my)return;
  games++;
  g.drives.forEach(d=>{
    if(!Array.isArray(d.pl)||!d.pl.length||!Array.isArray(d.nm))return;
    let plan=null; try{ plan=A.pbPlan(d) }catch(e){ return }
    if(!plan||!Array.isArray(plan.P))return;
    plan.P.forEach((q,pi)=>{
      const tokStr=d.nm[pi]; if(tokStr==null)return;
      const side=q.side?'a':'h';                       // q.side truthy = the away side has it (liveStats: A?g.away:g.home)
      const team=q.side?g.away:g.home;
      (q.acts||[]).forEach(a=>{
        if(!a||a.t!=='make'||!a.three)return;
        made++;
        const toks=String(tokStr).split(/\s+/).filter(Boolean);
        const slots=toks.filter(t=>t[0]===side&&t[1]==='3').map(t=>+t.slice(2));
        if(!slots.length){ noTok++; return }
        if(slots.indexOf(a.j)>=0)agree++;
        else { differ++; if(ex.length<6){
          const R=A.SEA.roster[team]||[];
          const nm=j=>R[j]?String(R[j].n||'').split(' ').pop():('slot '+j);
          ex.push(`${team}: the screen's three is ${nm(a.j)} (slot ${a.j}), the box's is ${slots.map(nm).join('/')} [${tokStr}]`) } }
      }) }) }) }) });
console.log(`  ${process.env.LG||'basketball-coach-pro'} eng=${A.ENGINE_V} seed=${process.env.SEED||7}: ${games} games, ${made} made threes on the screen`);
console.log(`    the box credits the same man: ${agree}; a different man: ${differ}; no 3 token at that possession: ${noTok}`);
ex.forEach(e=>console.log('     '+e));
if(made&&noTok>made/2){ console.log('  MISMATCH over half the possessions carried no matching token: the mapping is still wrong, believe nothing here'); process.exit(1) }
if(!made){ console.log('  MISMATCH not one made three was found, so this says nothing'); process.exit(1) }
console.log(differ?'  MISMATCH the screen and the box credit different men for a made three'
                 :'  MATCH the screen and the box credit the same man for every made three');
process.exit(differ?1:0);
