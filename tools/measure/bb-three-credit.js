/* Tester report: basketball's highlights credit threes to men who did not score. The engine's own record for a
   possession is d.nm[i], tokens "<side h/a><kind><roster index>", kind 3 = a three MADE, a = an assist. So a clip
   that says a three was made must name the 3 token's man on that side, not the assister and not anyone else. */
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const F='/Users/ianbott/football-coach-new/'+(process.env.ROOT?'':'dist/')+(process.env.LG||'basketball-coach-pro')+'.html';
const A=load({file:F, expose:['NAMES','newDynasty','doAdvance','SEA','S','HL_SPORT','ENGINE_V']});
A.newDynasty(A.NAMES[0],Number(process.env.SEED||7),'T');
for(let i=0;i<Number(process.env.ADV||10);i++){ try{A.doAdvance()}catch(e){break} }
const my=A.S.myTeam;
const last=n=>String(n||'').trim().split(/\s+/).pop();
let games=0, clips=0, ok=0, bad=0, noTok=0; const ex=[];
(A.SEA.weeks||[]).forEach((w,wi)=>{ if(!w||!w.games)return; w.games.forEach(g=>{
  if(!Array.isArray(g.drives)||!g.drives.length)return;
  if(g.home!==my&&g.away!==my)return;
  games++;
  const L={g:g, drives:g.drives};
  g.drives.forEach(d=>{
    let cl=[]; try{ cl=A.HL_SPORT.clips(L,d,'all')||[] }catch(e){ return }
    cl.forEach(c=>{
      if(!c||c.kind!=='three'||!c.made)return;
      const e=c.e||{}; const u=e.u;
      if(u==null||!Array.isArray(d.nm)||d.nm[u]==null){ noTok++; return }
      const side=e.side==='home'?'h':'a';
      const toks=String(d.nm[u]).split(/\s+/).filter(Boolean);
      const made=toks.filter(t=>t[0]===side&&t[1]==='3').map(t=>+t.slice(2));
      if(!made.length){ noTok++; return }
      clips++;
      const team=e.side==='home'?g.home:g.away;
      const R=A.SEA.roster[team]||[];
      const names=made.map(j=>R[j]?last(R[j].n||R[j].name):null).filter(Boolean);
      const said=last(c.nm);
      if(names.indexOf(said)>=0)ok++;
      else { bad++; if(ex.length<5)ex.push(`${team} ${c.m||''}: the clip says ${said}, the record's three is ${names.join('/')||'(no man at that slot)'} [${d.nm[u]}]`) }
    }) }) }) });
console.log(`  ${process.env.LG||'basketball-coach-pro'} eng=${A.ENGINE_V} seed=${process.env.SEED||7}: ${games} games, ${clips} made-three clips checked`);
console.log(`    the clip names the man the record credits: ${ok}; names someone else: ${bad}   (skipped, no 3 token at that possession: ${noTok})`);
ex.forEach(e=>console.log('     '+e));
if(!clips){ console.log('  MISMATCH not one made-three clip was checked, so this says nothing'); process.exit(1) }
console.log(bad?'  MISMATCH the highlights credit threes to men the record does not'
               :'  MATCH every made three is credited to the man the record credits');
process.exit(bad?1:0);
