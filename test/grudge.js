/* Round 149 build 5, engine 49: a broken promise is a grudge.

   The game already had this beat, and had it well: a man who leaves on bad terms is marked bitter, the fixture
   card says he faces the club he left and hasn't forgotten how it ended, and peopleMet writes "came back with
   Houston and beat you" into the season's story. It was keyed on morale and trust alone, so the single thing most
   likely to make a professional leave angry did not count: you told him the call would come in the summer, and
   then it never did. He walked out with his morale intact and the game logged an ordinary departure.

   Counted groups:
     bitter   - a man owed an unkept promise is recorded bitter when he goes, on engine 49.
     The control against blanket-marking is the engine-48 run on the SAME careers: there the promise counts for
     nothing, and a promised leaver must come out NOT bitter, because making the promise raises his morale and so
     nothing else about him is sour. A group asserting "an unpromised healthy man is not bitter" was tried first
     and removed: peopleDepart only records a man who is already bitter or in the top five, so such a man never
     enters the ledger at all and the group sat at 0, which it correctly reported as a failure rather than a pass.
     card     - the fixture card says he hasn't forgotten, for a bitter leaver on the opponent's roster. That case
                is rare in one season (he has to sign with a club you then play), so it is CONSTRUCTED from the
                ledger rather than waited for, which is what CLAUDE.md asks for a rare case.
     gate     - under ENGINE_NOW=48 the promise counts for nothing and only morale and trust decide. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const D=process.env.DIST||path.join(__dirname,'..','dist','site');
const ENG=process.env.ENGINE_NOW?+process.env.ENGINE_NOW:null, LIVE=!ENG||ENG>=49;
const CASES=[["football-coach-pro.html","nfl","Kansas City"],["baseball-coach-pro.html","mlb","Seattle"]];
let g={bitter:0, card:0}, fails=[], quote=null;
function note(k,ok,msg){ g[k]++; if(!ok)fails.push(k+": "+msg) }

for(const [file,lg,team] of CASES){
  const A=load({file:path.join(D,file),expose:['S','SEA','U','newDynasty','doAdvance','live','liveTick',
    'answerLive','applyTalk','sagaOf','commitOffseason','peopleNextLine','NAMES']});
  A.newDynasty(team,5,'T');
  const my=A.S.myTeam;
  for(let i=0;i<3;i++){ try{ A.doAdvance() }catch(e){}
    let n=0; while(A.live&&!A.live.done&&n<6000){ try{ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }catch(e){ break } n++ } }
  const R0=(A.SEA.roster&&A.SEA.roster[my])||[];
  const promised=[], clean=[];
  R0.filter(Boolean).slice(0,6).forEach(man=>{ try{ A.applyTalk(A.SEA,{k:"contract",n:man.n},"promise"); promised.push(man.n) }catch(e){} });
  /* a control group: healthy men nobody promised anything to */
  R0.filter(Boolean).slice(6,14).forEach(man=>{ man.mo=Math.max(man.mo||60,60); man.tr=Math.max(man.tr||0,0); clean.push(man.n) });
  let n=0; while(n<500&&!(A.S.off&&A.S.off.picks)){ try{ A.doAdvance() }catch(e){ break } n++;
    let q=0; while(A.live&&!A.live.done&&q<6000){ try{ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }catch(e){ break } q++ } }
  const act=(A.S.off&&A.S.off.act)||{}; if(act.userOpen&&A.S.off.move==null)A.S.off.move=my;
  try{ A.commitOffseason() }catch(e){}
  const G=A.sagaOf(), gone=G.gone||{};
  const leftPromised=promised.filter(nm=>gone[nm]&&gone[nm].from===my);
  const leftClean=clean.filter(nm=>gone[nm]&&gone[nm].from===my);
  leftPromised.forEach(nm=>{
    /* the same case proves the opposite on each engine, which is what makes the gate measured and not assumed */
    note('bitter', LIVE?gone[nm].bitter===true:gone[nm].bitter!==true,
      LIVE?`${lg}: ${nm} was owed a promise and left, and bitter is ${gone[nm].bitter}`
          :`${lg}: engine ${ENG} marked ${nm} bitter over a promise, and a released career must not`) });
  /* the card, constructed: a bitter leaver standing in an opponent's dressing room */
  const opp=(A.NAMES||[]).filter(t=>t!==my)[0];
  if(opp){ const name="Marcus Delacroix";
    G.gone[name]={from:my,y:A.SEA.year,bitter:true,r:70};
    A.SEA.roster[opp]=A.SEA.roster[opp]||[];
    A.SEA.roster[opp][0]={n:name,r:70,mo:60,tr:0,p:A.SEA.roster[opp][0]&&A.SEA.roster[opp][0].p};
    let line=''; try{ line=A.peopleNextLine(opp)||'' }catch(e){}
    /* the card itself is not engine-gated: it is the existing beat, and what build 5 changed is only WHO is
       marked bitter, so this group must hold on 48 as well */
    const said=/hasn't forgotten|hasn&#39;t forgotten/.test(line)&&line.indexOf(name)>=0;
    note('card', said, `${lg}: the card did not carry the grudge: ${JSON.stringify(line.slice(0,110))}`);
    if(said&&!quote)quote=lg+': '+line.replace(/<[^>]*>/g,'').replace(/&middot;/g,'|').replace(/&#39;/g,"'").trim().slice(0,130) }
  console.log(`  ${lg}: promised ${promised.length}, of whom left ${leftPromised.length}`
    +` (bitter ${leftPromised.filter(nm=>gone[nm].bitter).length}); unpromised leavers ${leftClean.length}`);
}
if(quote)console.log('  the card reads: '+quote);
console.log(`  groups: ${Object.keys(g).map(k=>k+" "+g[k]).join(", ")}`);
const empty=Object.keys(g).filter(k=>!g[k]);
if(empty.length){ console.log("  FAIL, never reached: "+empty.join(",")); process.exit(1) }
if(fails.length){ console.log("  MISMATCH"); fails.slice(0,6).forEach(f=>console.log("    "+f)); process.exit(1) }
console.log(LIVE?"  MATCH: an unkept promise sends him out angry, and the game remembers when he comes back"
                :`  MATCH: on engine ${ENG} a promise counts for nothing in how he leaves, as it did not before`);
