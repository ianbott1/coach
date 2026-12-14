/* Round 151: do baseball's axes reach the box score of a simmed game? */
const path=require('path'); const {load}=require(path.resolve(__dirname,'../../test/harness.js'));
const N=+(process.env.N||25);
for(const [k,opts] of [['plate',['work','bal','early']],['run',['hold','bal','green']]]){
  console.log('  --- '+k);
  for(const o of opts){
    const A=load({file:path.join(process.env.DIST||'dist','baseball-coach-pro.html'),settable:['view','playerSel','tacticsOpen','gameSel'],
      expose:['S','SEA','newDynasty','doAdvance','boxLines','tacEdge']});
    A.newDynasty('Boston',5,'T'); A.S.tac={[k]:o}; A.SEA.tac=A.S.tac;
    for(let i=0;i<N;i++)A.doAdvance();
    const my=A.S.myTeam; let g=0,bb=0,sb=0,r=0,W=0,L=0;
    (A.SEA.weeks||[]).forEach((w,wi)=>{ (w&&w.games||[]).forEach(gm=>{ if(gm.home!==my&&gm.away!==my)return;
      const mine=gm.home===my, pf=mine?gm.hp:gm.ap, pa=mine?gm.ap:gm.hp; g++; r+=pf; if(pf>pa)W++; else if(pa>pf)L++;
      let BL=null; try{ BL=A.boxLines(gm,wi) }catch(e){}
      const side=BL?(gm.home===my?BL.home:BL.away):null;
      (side||[]).forEach(p=>{ const q=p.line||p.s||{}; bb+=q.bb||0; sb+=q.sb||0 }) }) });
    console.log('    '+o.padEnd(7)+' '+g+' games  '+(g?(r/g).toFixed(2):'-')+' runs  walks '+bb+'  stolen bases '+sb
      +'  edge '+(A.tacEdge?Math.round(A.tacEdge(A.SEA,my)*1000)/1000:'-')+'  record '+W+'-'+L);
  }
}
