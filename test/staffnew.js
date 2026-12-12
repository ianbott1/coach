/* Round 149 build 4, engine 49: a new coordinator is new.

   Both reviewers of 11 December reported an assistant who had been fired still giving named scouting advice all
   season. No staff-room voice can be dismissed, so the likeliest truth is that a coordinator was poached to a
   head job, the news said so, and his replacement read opponents exactly as well from his first week with nobody
   mentioning it: a stranger in the chair, as good as the man who spent three years learning the system.

   Coordinator tenure was already counted every offseason and nothing read it. Counted groups:
     wider  - with a first-season coordinator the read's spread is wider than with a settled one, on engine 49.
     says   - the scouting card names him AND says he is new.
     settled- a coordinator with years in gets neither the penalty nor the words.
     gate   - under ENGINE_NOW=48 the spread is identical either way and the card says nothing.

   The spread is read straight out of staffReadSD, which is the number assistantPlan actually adds noise with, so
   this is the quantity the game uses and not a proxy for it. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const D=process.env.DIST||path.join(__dirname,'..','dist','site');
const ENG=process.env.ENGINE_NOW?+process.env.ENGINE_NOW:null, LIVE=!ENG||ENG>=49;
const CASES=[["football-coach-pro.html","nfl","Kansas City"],["basketball-coach.html","ncaab","Duke"],
             ["hockey-coach-pro.html","nhl","Boston"]];
let g={wider:0, says:0, settled:0}, fails=[], quote=null;
function note(k,ok,msg){ g[k]++; if(!ok)fails.push(k+": "+msg) }

for(const [file,lg,team] of CASES){
  const A=load({file:path.join(D,file),expose:['S','SEA','U','newDynasty','doAdvance','live','liveTick',
    'answerLive','staffReadSD','staffNew','planScoutHTML','ENGINE_V']});
  A.newDynasty(team,5,'T');
  const my=A.S.myTeam;
  for(let i=0;i<3;i++){ try{ A.doAdvance() }catch(e){}
    let n=0; while(A.live&&!A.live.done&&n<6000){ try{ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }catch(e){ break } n++ } }
  if(!A.U.oc||!A.U.oc[my]){ fails.push(lg+': no coordinator to measure'); continue }
  const set=(years)=>{ A.U.oc[my].t=years; if(A.U.dc&&A.U.dc[my])A.U.dc[my].t=years };
  const read=()=>{ try{ return A.staffReadSD(my) }catch(e){ return null } };
  const card=()=>{ try{ return A.planScoutHTML()||'' }catch(e){ return '' } };

  set(4); const settledSD=read(), settledCard=card();
  set(0); const freshSD=read(), freshCard=card();

  note('wider', LIVE?(freshSD>settledSD*1.2):(freshSD===settledSD),
    `${lg} on engine ${ENG||'49'}: settled ${settledSD}, first season ${freshSD}`);
  note('settled', !/new to your system/.test(settledCard),
    `${lg}: a coordinator with four years in was called new`);
  const said=/new to your system/.test(freshCard);
  note('says', LIVE?said:!said,
    LIVE?`${lg}: the card did not say the coordinator is new`
        :`${lg}: engine ${ENG} said it, and a released career must not`);
  if(LIVE&&said&&!quote){ const m=freshCard.match(/<b>([^<]*)<\/b>, your assistant[^:]*/); if(m)quote=lg+': '+m[0].replace(/<[^>]*>/g,'') }
  console.log(`  ${lg}: spread settled ${settledSD==null?'?':settledSD.toFixed(2)}, first season ${freshSD==null?'?':freshSD.toFixed(2)}`
    +`, card says new: ${said}`);
}
if(quote)console.log('  the card reads: '+quote);
console.log(`  groups: ${Object.keys(g).map(k=>k+" "+g[k]).join(", ")}`);
const empty=Object.keys(g).filter(k=>!g[k]);
if(empty.length){ console.log("  FAIL, never reached: "+empty.join(",")); process.exit(1) }
if(fails.length){ console.log("  MISMATCH"); fails.slice(0,6).forEach(f=>console.log("    "+f)); process.exit(1) }
console.log(LIVE?"  MATCH: a first-season coordinator reads worse and the card says who he is"
                :`  MATCH: on engine ${ENG} the read and the card are exactly as they were`);
