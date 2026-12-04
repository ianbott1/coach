/* Round 136 (engine 44, one ledger): a man's career is the sum of his seasons. Every rostered man with seasons on
   his page: career games (and every other counted stat) equal the seasons' sum, as the career opens, after a season is
   banked and after a reload (rebuild). Round 93's repair (carFix) ran on every new career's first load and took a game
   a season off every real man (all seven games).
     node test/ledger-career.js dist/<page>.html [team] */
const {load}=require('./harness.js');
const file=process.argv[2]||require('path').join(__dirname,'..','dist','hockey-coach-pro.html');
const A=load({file,expose:['S','U','SEA','live','newDynasty','doAdvance','liveTick','answerLive','openOffseason','commitOffseason','rebuild','NAMES']});
const team=process.argv[3]||A.NAMES[0];
A.newDynasty(team,7,'T');
let bad=0;
function check(when){ let n=0, off=0; const ex=[];
  for(const t in A.S.uStart.roster)(A.S.uStart.roster[t]||[]).forEach(p=>{ if(!p||!p.car||!Array.isArray(p.hist)||p.car.yrs!==p.hist.length||!p.hist.length)return; n++;
    const sum={}; p.hist.forEach(h=>{ for(const k in h.s)if(typeof h.s[k]==='number')sum[k]=(sum[k]||0)+h.s[k] });
    const d=Object.keys(sum).filter(k=>Math.abs((p.car[k]||0)-sum[k])>1e-6);
    if(d.length){ off++; if(ex.length<3)ex.push(`${p.n} ${d.map(k=>k+' '+p.car[k]+' vs '+sum[k]).join(', ')}`) } });
  console.log(`${when}: ${n} men with seasons, ${off} whose career isn't their seasons' sum${ex.length?': '+ex.join('; '):''}`);
  if(!n||off)bad++ }
check('career opens');
A.rebuild(); check('reloaded');
let guard=0; while(A.SEA.phase!=='done'&&guard++<600){ A.doAdvance(); let g=0; while(A.live&&!A.live.done&&g++<2000){ const L=A.live; if(L.ask)A.answerLive(L.ask.dp.opts[0][0]); else A.liveTick() } }
A.openOffseason(); const S=A.S; if(S.off&&S.off.act&&S.off.act.userOpen&&S.off.move===null)S.off.move=(S.off.jobs[0]&&S.off.jobs[0].team)||S.myTeam; A.commitOffseason();
check('a season banked');
A.rebuild(); check('reloaded after');
/* MATCH/MISMATCH, not PASS/FAIL: run-all.js reads a test as passing only when its last line starts with MATCH or
   AGREE, so while this printed PASS the tier recorded it as failed whatever the result (round 136) */
console.log(bad?'MISMATCH '+bad+' of the four checks failed':'MATCH every career is its seasons\' sum');
process.exit(bad?1:0);
