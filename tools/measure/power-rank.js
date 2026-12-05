/* How much the power rank moves, and on what (round 137; Muse: "#9 to #16 after one loss, #10 to #9 after a 1-5
   loss, and #11 to #12 to #13 across an offseason with no games played"; Instinct saw the same). PowerRank blends
   record with smoothed rating, and round 136 smoothed it after measuring 7% of weekly moves at 8+ places. This says
   where it stands now, per sport, so a cap is argued from numbers: every team's move at every step, the share that
   are large, how often a rank improves after a defeat, and what the summer does with no games played.
     DIST=dist node tools/measure/power-rank.js [page prefix] */
const path=require('path'); const {load}=require(path.join(__dirname,'..','..','test','harness.js'));
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','..','dist'));
const G=[['football-coach.html','Alabama'],['football-coach-pro.html','Denver'],['basketball-coach.html','Duke'],
  ['basketball-coach-pro.html','Orlando'],['hockey-coach-pro.html','Vegas'],['soccer-coach.html','Arsenal'],
  ['baseball-coach-pro.html','Seattle']];
const only=process.argv[2];
const pct=(a,b)=>b?(100*a/b).toFixed(1)+'%':'-';
for(const [f,t] of G){ if(only&&!f.startsWith(only))continue;
  const A=load({file:path.join(DIST,f),settable:['flash','live'],
    expose:['S','SEA','NAMES','U','newDynasty','doAdvance','live','liveTick','answerLive','flash',
            'openOffseason','commitOffseason','LEAGUE']});
  A.newDynasty(t,5,'T');
  const gather=()=>{ const out=[], add=a=>{ if(Array.isArray(a))for(const g of a)if(g&&g.home&&g.hp!==undefined)out.push(g) };
    const bag=v=>{ if(!v||typeof v!=='object')return; if(Array.isArray(v))add(v); else for(const k of Object.keys(v))add(v[k]) };
    bag(A.SEA.rounds); bag(A.SEA.bowls); bag(A.SEA.ctGames); return out };
  let prev=A.SEA.poll.rankMap(), moves=[], afterLoss=[0,0,0], myTrack=[], seen=gather().length, post=[];
  for(let k=0;k<400&&A.SEA.phase!=='done';k++){
    const before=prev, played=[];
    A.doAdvance(); let m=0; while(A.live&&!A.live.done&&m++<6000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[A.live.ask.dp.opts.length-1][0]):A.liveTick() }
    const W=A.SEA.weeks[A.SEA.step-1];
    if(W&&W.games)for(const g of W.games)played.push(g);
    /* and the postseason, which writes to its own containers and not to weeks: the complaint Instinct raised ("#8 at
       51-26-7 then #7 after a round") is a playoff-time move, so leaving these out measured the wrong half */
    const after=gather(); if(after.length>seen){ for(const g of after.slice(seen))played.push(g); seen=after.length }
    const now=A.SEA.poll.rankMap();
    // only teams that played: a rank that moves for a team with no game is a different complaint
    const moved=new Set(); for(const g of played){ moved.add(g.home); moved.add(g.away) }
    const isPost=!(W&&W.games&&W.games.length);
    for(const team of moved)if(before[team]&&now[team]){ const d=Math.abs(now[team]-before[team]);
      moves.push(d); if(isPost)post.push(d) }
    for(const g of played){ const L=g.loser; if(!L||!before[L]||!now[L])continue;
      afterLoss[2]++; if(now[L]<before[L])afterLoss[0]++; else if(now[L]>before[L])afterLoss[1]++ }
    myTrack.push(now[A.S.myTeam]);
    prev=now }
  const big=moves.filter(x=>x>=8).length, five=moves.filter(x=>x>=5).length;
  const mean=moves.length?(moves.reduce((a,b)=>a+b,0)/moves.length).toFixed(2):'-';
  const worst=moves.length?Math.max(...moves):'-';
  // the summer: no games are played, so what does the rank do
  const endRank=prev[A.S.myTeam]; let sumRank='n/a', sumWhy='';
  try{ A.openOffseason(); const O=A.S.off;
    if(O&&O.act&&O.act.userOpen)O.move=A.S.myTeam;
    if(O&&O.picks&&O.picks.resign&&A.LEAGUE.ui.offseasonBlock()!==null)Object.keys(O.picks.resign).forEach(k=>O.picks.resign[k]=false);
    A.commitOffseason(); sumRank=A.SEA.poll.rankMap()[A.S.myTeam];
  }catch(e){ sumWhy=' ('+e.message+')' }
  const pm=post.length?(post.reduce((a,b)=>a+b,0)/post.length).toFixed(2):'-', pw=post.length?Math.max(...post):'-';
  console.log('   '+f.replace('.html','').padEnd(21)+`postseason only: ${post.length} moves, mean ${pm}, worst ${pw}, 5+ ${pct(post.filter(x=>x>=5).length,post.length)}`);
  console.log(f.replace('.html','').padEnd(21)+
    `${moves.length} moves, mean ${mean}, worst ${worst}, 5+ ${pct(five,moves.length)}, 8+ ${pct(big,moves.length)}`+
    ` | after a defeat: up ${pct(afterLoss[0],afterLoss[2])} flat ${pct(afterLoss[2]-afterLoss[0]-afterLoss[1],afterLoss[2])} down ${pct(afterLoss[1],afterLoss[2])}`+
    ` | ${t} #${endRank} at the end, #${sumRank} after the summer with no games${sumWhy}`);
}
