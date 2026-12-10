/* round 146 Build 2: a REAL career in each competition. Does the redraw fire, does the user get that
   competition's clubs, and does a European night produce a box score with NAMES in it? An unseated continental
   club is the empty box score of earlier this round, so the names are the point of this probe.
     node tools/measure/euro3-live.js    last line: LIVE <pass> of <n> */
const path=require('path');const {load}=require('./../../test/harness.js');
const F=path.join(process.env.DIST||path.join(__dirname,'..','..','dist'),'soccer-coach.html');
/* Everton is the control: it is in NO competition's entrants, so comp falls back to "ucl" (Build 1's default,
   which is what keeps Europe from being taken away from it) and it plays NO European game. "plays" says whether
   a European night is expected, so the control is a real assertion and not an excused case. */
const WANT=[['Arsenal','ucl',true],['Chelsea','uel',true],['Tottenham Hotspur','uecl',true],['Everton','ucl',false]];
let pass=0,n=0; const ck=(w,c,g)=>{ n++; if(c)pass++; else console.log('  FAIL '+w+'  got: '+g) };
for(const [club,want,plays] of WANT){
  const A=load({file:F,expose:['S','SEA','newDynasty','doAdvance','live','liveTick','answerLive','NAMES',
    'boxHTML','gameSel','render','view']});
  let euroPlayed=0, withNames=0, empty=0, oppOutside=0, threw=null;
  try{
    A.newDynasty(club,5,'T');
    for(let g=0;g<40&&A.SEA.phase==='week';g++){
      A.doAdvance();
      let t=0; while(A.live&&!A.live.done&&t++<8000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }
      /* a European game of mine this step: the opponent is not a league club */
      const my=A.S.myTeam, W=A.SEA.weeks||[];
      const last=W[W.length-1]; if(!last)continue;
      (last.games||[]).forEach(gm=>{
        if(gm.home!==my&&gm.away!==my)return;
        const opp=gm.home===my?gm.away:gm.home;
        if(A.NAMES.indexOf(opp)>=0)return;      // a league match
        euroPlayed++; oppOutside++;
        /* the box score for that game, read as the screen draws it */
        let html=''; try{ html=A.boxHTML?A.boxHTML(gm,A.SEA):'' }catch(e){ html='THREW '+e.message }
        const names=(html.match(/[A-Z][a-z]+\s[A-Z][a-z]+/g)||[]).length;
        if(names>=4)withNames++; else empty++;
      });
    }
  }catch(e){ threw=e.message }
  const E=A.SEA&&A.SEA.euro;
  const comp=E?E.comp:'(none)';
  ck(club+' is in '+want,comp===want,'"'+comp+'" (redraw ran: '+(E&&E.recomp?'yes':'no')+')');
  if(threw)ck(club+' walked without throwing',false,threw);
  console.log('  '+club+': comp "'+comp+'", '+(E?(E.english||[]).length:0)+' English, '
    +euroPlayed+' European games played, '+withNames+' box scores with names, '+empty+' without'
    +(threw?'   THREW '+threw:''));
  ck(club+(plays?' plays European football':' plays NO European football'),plays?euroPlayed>0:euroPlayed===0,euroPlayed+' games');
  if(plays&&euroPlayed>0)ck(club+' box scores carry names',empty===0&&withNames>0,withNames+' with, '+empty+' without');
}
console.log('LIVE '+pass+' of '+n+(pass===n?'  MATCH':'  MISMATCH'));
process.exit(pass===n?0:1);
