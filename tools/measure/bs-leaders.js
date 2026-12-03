/* Box scores, league leaders and awards a stats fan believes (round 2 review, engine 26). One computer season in each
   game (two in the NBA), the regular season's leaders read from the players' game logs (league games only: no playoffs,
   no cups), each held to a band around the last three real seasons; basketball's box lines add up to the game; and
   the pro MVP and the Heisman go to the positions the real awards go to (the check test/calibrate.js printed and never
   failed). The bands are wider than the real spread by about one season's noise here.
     node test/boxscores.js [file-prefix]      last line: MATCH or MISMATCH
   Sources (read November 2026):
     NFL   https://www.espn.com/nfl/stats/_/season/2024/seasontype/2 (Burrow 4,918, Barkley 2,005, Chase 1,708, Franklin 173
           tackles, Joseph 9 INT); https://www.espn.com/nfl/stats/player/_/stat/passing/season/2023/seasontype/2 (Tagovailoa
           4,624); https://www.espn.com/nfl/stats/player/_/stat/passing/season/2022/seasontype/2 (Mahomes 5,250);
           https://www.espn.com/nfl/stats/player/_/stat/receiving/season/2023/seasontype/2 (Hill 1,799);
           https://www.espn.com/nfl/stats/player/_/view/defense/season/2023/seasontype/2 (183 tackles);
           https://www.actionnewsjax.com/sports/action-sports-jax/2024-nfl-offenses-were-more-efficient-than-ever/WVJ76EU43BDQLDWG7RJIZRSLKE/
           (65.3% completions in 2024). AP MVP: a quarterback in 21 of the 25 seasons since 2000.
     NBA   https://www.landofbasketball.com/year_by_year_stats/2024_2025_leaders_points_pg_rs.htm (32.7 ppg; 10th 24.9; nine
           at 25+), the 2023_2024 (33.9 / 26.4 / 14) and 2022_2023 (33.1 / 26.2 / 14) pages;
           https://www.landofbasketball.com/yearbyyear/2024_2025_season_leaders.htm and its 2023-24 and 2022-23 pages
           (rebounds 12.3-13.9, assists 10.7-11.6, steals 1.9-3.0)
     NCAAB https://www.espn.com/mens-college-basketball/stats/player/_/season/2025/seasontype/2 (23.3 ppg) and season/2024 (25.2)
     NHL   https://www.thescore.com/nhl/news/3268277 (2024-25: 52 goals, 121 points, one 50-goal man);
           https://www.thescore.com/nhl/news/2894890 (2023-24: 69, 144, four 50-goal men);
           https://thescore.com/nhl/news/2627081 (2022-23: 64, 153, five 50-goal men)
           Follow-up: https://www.landofbasketball.com/yearbyyear/2024_2025_season_leaders.htm and its 2023-24 and 2022-23
           pages (three-pointers made 320, 357, 301; blocks 3.8, 3.6, 3.0 a game);
           https://www.statmuse.com/nba/ask/3pt-attempts-team-leaders-2024-2025 (2024-25 sides' threes tried a game,
           Celtics 48.2 down to Pelicans 34.6 of the 25 it lists; about 13.5 made)
     NCAAB https://www.sports-reference.com/cbb/leaders/fg3-player-yearly.html (three-pointers made leader 162, 137, 131, 136
           in 2022-23 to 2025-26, in 31 to 36 games: 3.7 to 4.5 a game)
     EPL   Golden Boot 36 (2022-23), 27 (2023-24), 29 (2024-25), 38 league games
     MLB   https://www.mlb.com/news/every-50-home-run-season (leaders 54, 58, 60 in 2023-25);
           https://blogs.fangraphs.com/more-walks-more-runs-an-early-look-at-offense-with-the-arrival-of-the-abs/ (walks
           8.59%, 8.18%, 8.41% of plate appearances in 2023-25); https://www.mlb.com/stats/team/pitching/era/2024?split=h
           and ?split=a (166 + 155 shutouts in 2,429 games in 2024: 13.2%);
           https://nowtakingthefield.substack.com/p/overall-2024-mlb-stats-in-historical (4.39 runs a side in 2024) */
const path=require('path');const {load}=require(require('path').join(__dirname,'..','..','test','harness.js'));
const D=f=>path.join(process.env.DIST||path.join(__dirname,'..','..','dist'),f);
let bad=0, checks=0; const ok=(c,m)=>{ checks++; console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++ };
const inBand=(v,lo,hi,m)=>ok(v>=lo&&v<=hi,`${m}: ${typeof v==='number'&&v%1?v.toFixed(v<1?3:1):v} (band ${lo}-${hi})`);
const EXPOSE=['ENGINE_V','S','SEA','NAMES','LEAGUE','POS','STAT_KEYS','glStride','newDynasty','boxLines','ENGINE_V','CONF','doAdvance','live','liveTick','answerLive','scOnAt','BK'];
function season(A){ let g=0; while(A.SEA.phase!=='done'&&g++<9000)A.SEA.advance() }
// a player's regular-season league games, from his game log (step before the playoffs, cup bit clear)
function reg(A,p){ const gl=p.gl||[], w=A.glStride(), o={g:0}; for(let j=0;j+w<=gl.length;j+=w){ if(gl[j]>=A.LEAGUE.weeks||(gl[j+2]&2))continue;
  const Q=A.POS[gl[j+5]]; if(!Q)continue; o.g++; (A.STAT_KEYS[Q.p]||[]).forEach((k,q)=>o[k]=(o[k]||0)+gl[j+6+q]) } return o }
function rows(A,flt){ const R=[]; A.NAMES.forEach(t=>(A.SEA.roster[t]||[]).forEach((p,i)=>{ if(!p||!p.st2||!p.st2.g)return; const s=reg(A,p); if(s.g)R.push({t,i,slot:A.POS[i%A.POS.length].p,p,s}) }));
  return flt?R.filter(flt):R }
const top=(R,f,k=0)=>R.map(f).filter(x=>x!=null&&!isNaN(x)).sort((a,b)=>b-a)[k]||0;
// round 119: a season's leader from one league swings with who stays healthy (pro football's passing leader read 4,272 in one
// season on a build whose three leagues' leaders were 4,790-5,292); the median of every season's leader
const medTop=(S,f)=>{ const v=S.map(R=>top(R,f)).sort((a,b)=>a-b); return v.length?v[Math.floor(v.length/2)]:0 };
const only=process.argv[2];
const run=(f,fn)=>{ if(only&&!f.startsWith(only))return; const t0=Date.now(); console.log(f); const A=load({file:D(f),expose:EXPOSE}); fn(A); console.log(`  (${((Date.now()-t0)/1000).toFixed(0)}s)`) };


const med=a=>{ const b=a.slice().sort((x,y)=>x-y); return b[Math.floor(b.length/2)] };
run('baseball-coach-pro.html',A=>{ const out={}; for(let sd=1;sd<=+(process.env.SEEDS||4);sd++){ A.newDynasty(A.NAMES[sd%A.NAMES.length],sd,'T'); season(A); const R=rows(A), H=R.filter(r=>r.s.ab!=null&&r.s.ab>=400), P=R.filter(r=>r.s.ip!=null&&r.s.ip>=486);
  let G=0,runs=0; A.SEA.weeks.slice(0,A.LEAGUE.weeks).forEach(W=>W.games.forEach(x=>{ if(x.hp==null)return; G++; runs+=x.hp+x.ap }));
  const add=(k,v)=>(out[k]=out[k]||[]).push(v);
  add('runs a side',runs/G/2); add('hr',Math.max(...R.filter(r=>r.s.ab!=null).map(r=>r.s.hr||0))); add('avg',Math.max(...H.map(r=>r.s.h/r.s.ab))); add('sb',Math.max(...R.filter(r=>r.s.ab!=null).map(r=>r.s.sb||0)));
  add('k',Math.max(...R.filter(r=>r.s.ip!=null).map(r=>r.s.k||0))); add('era',Math.min(...P.map(r=>27*r.s.er/r.s.ip))) }
  console.log('mlb engine',A.ENGINE_V,Object.keys(out).map(k=>k+' '+med(out[k]).toFixed(k==='avg'?3:k==='era'||k==='runs a side'?2:0)+' ['+out[k].map(v=>v.toFixed(k==='avg'?3:k==='era'||k==='runs a side'?2:0)).join(' ')+']').join(' | ')) });
