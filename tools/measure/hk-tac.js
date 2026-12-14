/* Round 151: does the system a player sets reach the game, and does it change the shots? */
const path=require('path'); const {load}=require(path.resolve(__dirname,'../../test/harness.js'));
const N=+(process.env.N||20);
for(const o of ['forecheck','bal','cycle','trap']){
  const A=load({file:path.join(process.env.DIST||'dist','hockey-coach-pro.html'),settable:['view','playerSel','tacticsOpen','gameSel'],
    expose:['S','SEA','newDynasty','doAdvance','boxLines','tacEdge','hkTacSys']});
  A.newDynasty('Boston',5,'T'); A.S.tac={sys:o}; A.SEA.tac=A.S.tac;
  for(let i=0;i<N;i++)A.doAdvance();
  const my=A.S.myTeam; let gf=0,ga=0,sf=0,games=0,W=0,L=0;
  (A.SEA.weeks||[]).forEach((w,wi)=>{ (w&&w.games||[]).forEach(g=>{ if(g.home!==my&&g.away!==my)return;
    const mine=g.home===my, pf=mine?g.hp:g.ap, pa=mine?g.ap:g.hp; games++; gf+=pf; ga+=pa;
    if(pf>pa)W++; else if(pa>pf)L++;
    let BL=null; try{ BL=A.boxLines(g,wi) }catch(e){}
    const side=BL?(g.home===my?BL.home:BL.away):null;
    (side||[]).forEach(p=>{ const q=p.s||{}; sf+=q.sog||q.shots||0 }) }) });
  console.log('  '+o.padEnd(10)+' '+games+' games  for '+(games?(gf/games).toFixed(2):'-')+'  against '+(games?(ga/games).toFixed(2):'-')
    +'  shots on goal '+sf+'  system the engine gets: '+(A.hkTacSys?A.hkTacSys(my):'-')+'  edge '+(A.tacEdge?Math.round(A.tacEdge(A.SEA,my)*1000)/1000:'-')+'  record '+W+'-'+L);
}
