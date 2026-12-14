/* Round 151: do basketball's tactical axes change what the engine does, and do they stay a trade? */
const path=require('path'); const {load}=require(path.resolve(__dirname,'../../test/harness.js'));
const F=process.env.FILE||'basketball-coach-pro.html', TEAM=process.env.TEAM||'Boston', N=+(process.env.N||14);
const AX=[['pace',['slow','bal','run']],['shot',['paint','bal','three']],['def',['pack','bal','press']]];
function run(ax,opt){
  const A=load({file:path.join(process.env.DIST||'dist',F),settable:['view','playerSel','tacticsOpen','gameSel'],
    expose:['S','SEA','newDynasty','doAdvance','boxLines','tacEdge','bbTacTempo','bbTacShare','bbTacTO']});
  A.newDynasty(TEAM,5,'T');
  if(ax){ A.S.tac={}; A.S.tac[ax]=opt; A.SEA.tac=A.S.tac }
  for(let i=0;i<N;i++)A.doAdvance();
  const my=A.S.myTeam; let pts=0,tpa=0,fga=0,to=0,W=0,Lw=0,games=0;
  (A.SEA.weeks||[]).forEach((w,wi)=>{ (w&&w.games||[]).forEach(g=>{ if(g.home!==my&&g.away!==my)return;
    const mine=g.home===my, pf=mine?g.hp:g.ap, pa=mine?g.ap:g.hp;
    if(pf>pa)W++; else if(pa>pf)Lw++;
    games++; pts+=pf;
    let BL=null; try{ BL=A.boxLines(g,wi) }catch(e){}
    const side=BL?(g.home===my?BL.home:BL.away):null;
    (side||[]).forEach(p=>{ const q=p.s||{}; tpa+=q.tpa||0; fga+=q.fga||0; to+=q.to||0 }) }) });
  return {games:games, ppg:games?Math.round(pts/games*10)/10:null,
          three:fga?Math.round(tpa/fga*100):null, tpa:tpa, fga:fga, to:to, W:W, L:Lw,
          edge:A.tacEdge?Math.round(A.tacEdge(A.SEA,my)*1000)/1000:null,
          tempo:A.bbTacTempo?A.bbTacTempo(my):null};
}
console.log('  '+F+'  '+N+' advances a run');
let groups=0;
for(const [ax,opts] of AX){ console.log('  --- '+ax);
  for(const o of opts){ try{ const r=run(ax,o); groups++;
      console.log('    '+o.padEnd(6)+' '+r.games+' games  '+r.ppg+' a game  threes '+r.three+'% of shots ('+r.tpa+' of '+r.fga+')  turnovers '+r.to
        +'  tempo '+r.tempo+'  edge '+r.edge+'  record '+r.W+'-'+r.L); }
    catch(e){ console.log('    '+o+'  ERROR '+e.message) } } }
console.log('  groups run: '+groups+(groups<9?'   TOO FEW':''));
