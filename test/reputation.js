/* Round 149 build 2, engine 49: your word is your reputation.

   The receipts recorded kept and broke all night and nothing read them. Now the same promise is worth different
   things depending on what your word has been worth before, which is the only way a promise stops being free.

   Counted groups, each asserting one outcome of the SAME sentence:
     base   - a coach with no record: the promise lands as it always did, +6 morale and +1 trust.
     doubt  - a coach who broke one: +3 and no trust at all, and the room says so out loud.
     good   - a coach who kept one and broke none: +8, and the man says the word has been good before.
     gate   - under ENGINE_NOW=48 all three land on +6 with neither sentence, so a released career is untouched.

   Each man's morale is set to 50 before his talk. add() clamps at 97, so a man near the top would take +6 and
   +8 identically and the test would report a pass on a build where the reputation did nothing. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const D=process.env.DIST||path.join(__dirname,'..','dist','site');
const ENG=process.env.ENGINE_NOW?+process.env.ENGINE_NOW:null, LIVE=!ENG||ENG>=49;
const CASES=[["football-coach-pro.html","nfl","Kansas City"],["baseball-coach-pro.html","mlb","Seattle"]];
let g={base:0, doubt:0, good:0}, fails=[], said={};
function note(k,ok,msg){ g[k]++; if(!ok)fails.push(k+": "+msg) }

for(const [file,lg,team] of CASES){
  const A=load({file:path.join(D,file),expose:['S','SEA','U','newDynasty','doAdvance','live','liveTick',
    'answerLive','applyTalk','sagaOf']});
  A.newDynasty(team,5,'T');
  const my=A.S.myTeam;
  for(let i=0;i<4;i++){ try{ A.doAdvance() }catch(e){}
    let n=0; while(A.live&&!A.live.done&&n<6000){ try{ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }catch(e){ break } n++ } }
  const R=(A.SEA.roster&&A.SEA.roster[my])||[];
  const men=R.filter(Boolean).slice(0,3);
  if(men.length<3){ fails.push(lg+': only '+men.length+' men to talk to'); continue }
  const book=()=>{ try{ const G=A.sagaOf(); return G.prom=G.prom||{} }catch(e){ return {} } };
  const wipe=()=>{ const B=book(); Object.keys(B).forEach(k=>delete B[k]) };
  const plant=(status)=>{ wipe(); book()["planted"]={who:"A Former Player", slot:99, team:my, kind:"contract",
      y:A.SEA.year-1, status:status} };
  const run=(man)=>{ man.mo=50; man.tr=0;
    let out=''; try{ out=A.applyTalk(A.SEA,{k:"contract",n:man.n},"promise")||'' }catch(e){ out='threw:'+e.message }
    return {d:man.mo-50, tr:man.tr||0, out:String(out)} };

  wipe();
  const b=run(men[0]);
  note('base', b.d===6&&b.tr===1&&!/broken this promise|word has been good/.test(b.out),
    `${lg} base: morale ${b.d}, trust ${b.tr}, text ${JSON.stringify(b.out.slice(0,70))}`);

  plant('broke');
  const d=run(men[1]);
  const wantD = LIVE ? (d.d===3 && d.tr===0 && /broke it|broken this promise/.test(d.out))
                     : (d.d===6 && d.tr===1 && !/broke it|broken this promise/.test(d.out));
  note('doubt', wantD, `${lg} doubt on engine ${ENG||'49'}: morale ${d.d}, trust ${d.tr}, text ${JSON.stringify(d.out.slice(0,90))}`);
  if(LIVE&&/broke it|broken this promise/.test(d.out))said.doubt=d.out.slice(0,120);

  plant('kept');
  const k=run(men[2]);
  const wantK = LIVE ? (k.d===8 && /word has been good/.test(k.out))
                     : (k.d===6 && !/word has been good/.test(k.out));
  note('good', wantK, `${lg} kept on engine ${ENG||'49'}: morale ${k.d}, text ${JSON.stringify(k.out.slice(0,90))}`);
  if(LIVE&&/word has been good/.test(k.out))said.good=k.out.slice(0,120);

  console.log(`  ${lg}: no record +${b.d}/trust ${b.tr}, after breaking one +${d.d}/trust ${d.tr}, after keeping one +${k.d}`);
}
if(said.doubt)console.log('  the room says: '+said.doubt.replace(/\s+/g,' '));
if(said.good)console.log('  and when kept: '+said.good.replace(/\s+/g,' '));
console.log(`  groups: ${Object.keys(g).map(k=>k+" "+g[k]).join(", ")}`);
const empty=Object.keys(g).filter(k=>!g[k]);
if(empty.length){ console.log("  FAIL, never reached: "+empty.join(",")); process.exit(1) }
if(fails.length){ console.log("  MISMATCH"); fails.slice(0,6).forEach(f=>console.log("    "+f)); process.exit(1) }
console.log(LIVE?"  MATCH: the same promise is worth less from a coach who broke one, and more from one who kept one"
                :`  MATCH: on engine ${ENG} the promise lands exactly as it always did`);
