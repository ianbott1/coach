/* The rating out of ten on a player's page: every starter of one club after some games, the column filled and the average sane.  DIST=dist node tools/measure/player-rating.js */
const path=require('path'), {load}=require('../../test/harness.js'), DIST=path.resolve(process.env.DIST||'dist'); let bad=0;
for(const [f,t] of [['football-coach-pro','Dallas'],['football-coach','Oregon'],['basketball-coach-pro','Boston'],['basketball-coach','Duke'],['hockey-coach-pro','Boston'],['soccer-coach','Arsenal'],['baseball-coach-pro','Boston']]){
  const A=load({file:path.join(DIST,f+'.html'),settable:['playerSel'],expose:['SEA','newDynasty','playerView','POS','playerSel']}); A.newDynasty(t,5,'T'); for(let i=0;i<8;i++)A.SEA.advance(); const V=[]; let none=[], ex='';
  A.SEA.roster[t].slice(0,A.POS.length).forEach((p,i)=>{ if(!p)return; A.playerSel={team:t,name:p.n}; const h=A.playerView().replace(/<[^>]+>/g,' ').replace(/\s+/g,' '), m=/Match rating ([\d.]+) over (\d+) games?.{0,40}Best: .{3,40}/.exec(h); if(m){ V.push(+m[1]); ex=ex||m[0] } else none.push(A.POS[i].p) });
  const av=V.reduce((a,b)=>a+b,0)/V.length; if(!V.length||V.some(v=>!(v>=1&&v<=10)))bad++; console.log(f,'men with a rating',V.length,'without',none.join()||0,'average',av.toFixed(2),'from',Math.min(...V),'to',Math.max(...V),'|',ex) }
console.log(bad?'MISMATCH':'MATCH'); process.exit(bad?1:0);
