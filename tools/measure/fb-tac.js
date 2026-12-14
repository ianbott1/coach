/* Round 151: do football's tactical axes change what the engine does, and do they stay a trade?
   Counted groups, printed, so an empty group is visible rather than passing silently. */
const path=require('path'); const {load}=require(path.resolve(__dirname,'../../test/harness.js'));
const F=process.env.FILE||'football-coach-pro.html', TEAM=process.env.TEAM||'Green Bay', N=+(process.env.N||8);
const AX=[['lean',['run','bal','pass']],['tgt',['spread','bal','star']],['prs',['sit','bal','blitz']]];
function run(ax,opt){
  const A=load({file:path.join(process.env.DIST||'dist',F),
    settable:['view','playerSel','tacticsOpen','gameSel'],
    expose:['S','SEA','newDynasty','doAdvance','render','ENGINE_V','FB_TAC','tacOf','tacEdge','fbTacPass','fbTacTw','fbTacPrs','boxLines']});
  A.newDynasty(TEAM,5,'T');
  if(ax){ A.S.tac={}; A.S.tac[ax]=opt; A.SEA.tac=A.S.tac }
  const my=A.S.myTeam;
  let att=0,rush=0,sk=0,skAg=0,W=0,Lw=0, rec={};
  for(let i=0;i<N;i++)A.doAdvance();
  /* every week's games at the end, not the last week each time: weeks stops growing in the postseason, and
     re-reading its tail counts the same games over (CLAUDE.md's trap list). */
  const all=[]; (A.SEA.weeks||[]).forEach((w,wi)=>{ (w&&w.games||[]).forEach(g=>all.push(Object.assign({_wk:wi},g))) });
  {
    all.forEach(g=>{ if(g.home!==my&&g.away!==my)return;
      const mine=g.home===my, pf=mine?g.hp:g.ap, pa=mine?g.ap:g.hp;
      if(pf>pa)W++; else if(pa>pf)Lw++;
      /* the box is built on demand from the deterministic record, never stored on the game (measured: no game in
         SEA.weeks carries a box), so build it the way the screen does */
      let BL=null; try{ BL=A.boxLines(g,g._wk) }catch(e){}   /* boxLines needs the step; with none it returns null */
      const side=BL?(g.home===my?BL.home:BL.away):null;
      /* by POSITION, not by name: ranking men by name spans the backs and the tight end, which hid a target
         share that had in fact moved from 43% to 67% (measured directly on gameStats). sck, not sk. */
      (side||[]).forEach(p=>{ const q=p.s||{};
        att+=q.att||0; rush+=q.car||0; sk+=q.sck||0;
        if(q.rec){ if(p.pos==="WR")rec.w1=(rec.w1||0)+q.rec; else if(p.pos==="WR2")rec.w2=(rec.w2||0)+q.rec;
                   else rec.other=(rec.other||0)+q.rec } });
    });
  }
  if(!all.length)throw new Error('no games in SEA.weeks after '+N+' advances');
  const ed=(typeof A.tacEdge==='function'&&A.SEA)?A.tacEdge(A.SEA,my):null;
  const w1=rec.w1||0, w2=rec.w2||0;
  return {att:att, rush:rush, pct:att+rush?Math.round(att/(att+rush)*100):null, sk:sk,
          topShare:(w1+w2)?Math.round(w1/(w1+w2)*100):null, men:(w1?1:0)+(w2?1:0), W:W, L:Lw,
          edge:ed==null?null:Math.round(ed*1000)/1000,
          pp:A.fbTacPass?A.fbTacPass(A.SEA,my):null, tw:A.fbTacTw?A.fbTacTw(A.SEA,my):null, prs:A.fbTacPrs?A.fbTacPrs(A.SEA,my):null};
}
console.log('  '+F+'  engine gate, '+N+' advances a run');
let groups=0;
for(const [ax,opts] of AX){
  console.log('  --- '+ax);
  for(const o of opts){
    try{ const r=run(ax,o); groups++;
      console.log('    '+o.padEnd(7)+' pass '+String(r.pct).padStart(3)+'%  (att '+r.att+' rush '+r.rush+')  sacks taken '+r.sk
        +'  first receiver takes '+r.topShare+'% of the two   sacks made '+r.sk+'   edge '+r.edge+'   hooks pp='+r.pp+' tw='+r.tw+' prs='+r.prs+'   record '+r.W+'-'+r.L); }
    catch(e){ console.log('    '+o+'  ERROR '+e.message) }
  }
}
console.log('  groups run: '+groups+(groups<9?'   TOO FEW':''));
