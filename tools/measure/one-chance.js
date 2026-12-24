/* Round 22 (Grokbot): "hub 79% against live bar 59%". Four figures a player can read for the same game, off the rendered screens:
   the hub card, the live bar's "before the game", the bar's own "Right now" at its first reading, and the game page chart's start
   turned to your side. The first, second and fourth answer one question and must agree; the third is a different question.
     DIST=<dir> node tools/measure/one-chance.js [games 5] */
const path=require('path'), {load}=require('../../test/harness.js'), DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','..','dist')), N=+(process.argv[2]||5);
const G=[['football-coach.html','cfb','South Carolina',622063],['football-coach-pro.html','nfl','Denver',7],['basketball-coach.html','ncaab','Georgia Tech',850030],['basketball-coach-pro.html','nba','Oklahoma City',7],['hockey-coach-pro.html','nhl','Colorado',7],['soccer-coach.html','epl','Arsenal',701941],['baseball-coach-pro.html','mlb','Boston',361277]];
const txt=h=>String(h||'').replace(/<[^>]+>/g,' ').replace(/&middot;/g,' ').replace(/&[a-z#0-9]+;/g,' ').replace(/\s+/g,' ').trim(), one=t=>{ const m=t.match(/W\s*(\d+)%/)||t.match(/(\d+)%/); return m?+m[1]:null };
let bad=0, seen=0;
for(const [pg,lg,tm,sd] of G){ const A=load({file:path.join(DIST,pg),expose:['S','SEA','NAMES','newDynasty','doAdvance','live','liveTick','answerLive','myTeamView','plan','flash','gpWinChart','liveWPHTML','liveScore'],settable:['plan']});
  const t=A.NAMES.includes(tm)?tm:A.NAMES.find(n=>n.startsWith(tm))||A.NAMES[0]; A.newDynasty(t,sd,'T'); let g=0,got=0;
  while(got<N&&g++<40){ A.plan=['balanced','aggressive','safe'][g%3]; const card=one(txt((String(A.myTeamView()).match(/class="opct">([\s\S]*?)<\/span>/)||[])[1])); A.doAdvance(); let k=0,pre=[],now=null,sc='';
    while(A.live&&!A.live.done&&k++<900){ const b=txt(A.liveWPHTML(!!A.live.ask)), m=b.match(/(W )?(\d+)% before the game/); if(m)pre.push(+m[2]); if(now==null&&/Right now/.test(b)){ now=one(b); const d=A.live.drives[A.live.drives.length-1]; sc=A.liveScore(d).join('-') } A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }
    if(card==null||!pre.length)continue; got++; const st=A.flash&&A.flash.step, W=st!=null&&A.SEA.weeks?A.SEA.weeks[st]:null, fc=!!(A.flash&&A.flash.cup), gm=W&&W.games?W.games.find(x=>(x.home===A.S.myTeam||x.away===A.S.myTeam)&&(x.drives||[]).length&&!!x.cup===fc):null;
    const h=gm?gm.home===A.S.myTeam:null, raw=gm?((A.gpWinChart(gm,st)||'').match(/start (\d+)%/)||[])[1]:null, ch=raw==null?null:h?+raw:100-raw, u=[...new Set(pre)]; const off=u.some(v=>Math.abs(v-card)>1)||(ch!=null&&!/epl/.test(lg)&&Math.abs(ch-card)>1); seen++; if(off)bad++;
    console.log(`${lg.padEnd(6)} game ${String(got).padEnd(2)} ${h===false?'away':'home'}  hub ${card}  bar "before the game" ${u.join('/')}  chart, your side ${ch} (printed ${raw}% home)  first "Right now" ${now} at ${sc} (home-away)${off?'   <-- DISAGREE':''}`) } }
console.log(`${seen} games, ${bad} disagree`);
