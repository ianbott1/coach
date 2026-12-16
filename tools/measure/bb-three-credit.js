/* Tester report: basketball's highlights credit threes to men who did not score.
   The test that needs no index mapping and no change to the game: every man a MADE-THREE clip names must be credited
   with at least one made three in that game's own box score. If a clip says a man hit a three and the box gives him
   none all game, that is the report, exactly. Earlier instruments failed on the mapping between a clip and its
   possession (the clip's e.u is not the index into d.nm) and on pbPlan not being a global; this one needs neither. */
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const F='/Users/ianbott/football-coach-new/'+(process.env.ROOT?'':'dist/')+(process.env.LG||'basketball-coach-pro')+'.html';
const A=load({file:F, expose:['NAMES','newDynasty','doAdvance','SEA','S','HL_SPORT','boxLines','ENGINE_V']});
if(process.env.ENG)A.ENGINE_V=Number(process.env.ENG);   /* emulate a build whose ENGINE_NOW is older, to see whether the fix is gated */
A.newDynasty(A.NAMES[0],Number(process.env.SEED||7),'T');
for(let i=0;i<Number(process.env.ADV||10);i++){ try{A.doAdvance()}catch(e){break} }
const my=A.S.myTeam, last=n=>String(n||'').trim().split(/\s+/).pop();
let games=0, clips=0, ok=0, bad=0, unknown=0; const ex=[];
(A.SEA.weeks||[]).forEach((w,wi)=>{ if(!w||!w.games)return; w.games.forEach(g=>{
  if(!Array.isArray(g.drives)||!g.drives.length)return;
  if(g.home!==my&&g.away!==my)return;
  let B=null; try{ B=A.boxLines(g,wi,true) }catch(e){}
  if(!B)return;
  games++;
  /* the box's threes, by surname, per side */
  const tpm={home:{},away:{}};
  [['home',B.home],['away',B.away]].forEach(([sd,L])=>L.forEach(r=>{ if(!r||!r.s)return;
    const t=r.s.tpm!=null?r.s.tpm:(r.s.tp!=null?r.s.tp:null); if(t==null)return;
    tpm[sd][last(r.n)]=(tpm[sd][last(r.n)]||0)+t }));
  if(!Object.keys(tpm.home).length&&!Object.keys(tpm.away).length)return;
  const L={g:g, drives:g.drives};
  g.drives.forEach(d=>{
    let cl=[]; try{ cl=A.HL_SPORT.clips(L,d,'all')||[] }catch(e){ return }
    cl.forEach(c=>{
      if(!c||c.kind!=='three'||!c.made||!c.nm)return;
      let sd=(c.e&&c.e.side)||(c.home?'home':'away');
      if(process.env.CONTROL)sd=(sd==='home'?'away':'home');   /* the control: look him up in the OTHER side's book, which must fail */
      const book=tpm[sd]; if(!book){ unknown++; return }
      const said=last(c.nm);
      if(!(said in book)){ unknown++; if(ex.length<6)ex.push(`NOT IN THE BOX AT ALL: ${c.tm||''} ${c.m||''} the clip names ${said}`); return }
      clips++;
      if(book[said]>0)ok++;
      else { bad++; if(ex.length<6)ex.push(`${c.tm||''} ${c.m||''}: the clip says ${said} hit a three, the box gives him ${book[said]} all game`) }
    }) }) }) });
console.log(`  ${process.env.LG||'basketball-coach-pro'} eng=${A.ENGINE_V} seed=${process.env.SEED||7}: ${games} games, ${clips} made-three clips checked against the box`);
console.log(`    the man named has a three in the box: ${ok}; has NONE: ${bad}; named man not found in the box: ${unknown}`);
ex.forEach(e=>console.log('     '+e));
if(!clips){ console.log('  MISMATCH not one made-three clip could be checked, so this says nothing'); process.exit(1) }
console.log(bad?'  MISMATCH a made-three clip names a man the box credits with no three'
               :'  MATCH every man shown hitting a three is credited with one');
process.exit(bad?1:0);
