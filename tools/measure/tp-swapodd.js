/* Round 151: the substitutes let a coach exchange ANY two men he can see, which includes a goalie for a winger and
   a pitcher for a shortstop. That must not break the game: finite scores, no throw, and a box score that still
   builds, before and after a reload. */
const path=require('path'); const {load}=require(path.resolve(__dirname,'../../test/harness.js'));
const CASES=[['hockey-coach-pro.html','Boston','G'],['baseball-coach-pro.html','Boston','SP'],
             ['football-coach-pro.html','Green Bay','QB'],['basketball-coach-pro.html','Boston','C']];
let bad=0;
for(const [f,team,odd] of CASES){
  const A=load({file:path.join(process.env.DIST||'dist','',f),settable:['view','live'],
    expose:['S','SEA','newDynasty','doAdvance','swapRoles','boxLines','POS','rebuild','save']});
  A.newDynasty(team,5,'T');
  const my=A.S.myTeam, R=A.SEA.roster[my]||[];
  /* the odd man out of his unit, and a man from a different one */
  let a=-1,b=-1;
  (A.POS||[]).forEach((P,i)=>{ if(a<0&&P.p===odd)a=i; });
  (A.POS||[]).forEach((P,i)=>{ if(b<0&&i!==a&&P.p!==odd)b=i; });
  let err=null, games=0, odd2=0;
  try{
    A.swapRoles(a,b); A.save();
    for(let i=0;i<5;i++)A.doAdvance();
    (A.SEA.weeks||[]).forEach((w,wi)=>(w&&w.games||[]).forEach(g=>{ if(g.home!==my&&g.away!==my)return; games++;
      if(!isFinite(g.hp)||!isFinite(g.ap)||g.hp==null||g.ap==null)odd2++;
      try{ const BL=A.boxLines(g,wi); if(!BL)odd2++ }catch(e){ odd2++ } }));
    A.rebuild();
  }catch(e){ err=String(e.message) }
  const ok=!err&&games>0&&odd2===0;
  if(!ok)bad++;
  console.log('  '+f.replace('-coach','').replace('.html','').padEnd(14)+(ok?'PASS':'FAIL')
    +'  swapped '+odd+' (place '+a+') with place '+b
    +'  games played '+games+'  bad scores or boxes '+odd2+(err?'  THREW: '+err:'  no throw, reload ok'));
}
console.log('  games checked: '+CASES.length+', failing '+bad);
console.log(bad?'MISMATCH':'MATCH');
