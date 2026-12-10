/* round 146: are a continental club's scorers NAMED in a European box score? Measured by reading the goal
   lines of every European game of a season and splitting them by which club scored: mine or theirs.
   "a forward" is the placeholder the game prints when it has no man to name.
     GAME=<club> node tools/measure/euro-scorers.js    last line: SCORERS mine <n> named / <m>, theirs <n>/<m> */
const path=require('path');const {load}=require('./../../test/harness.js');
const F=path.join(process.env.DIST||path.join(__dirname,'..','..','dist'),'soccer-coach.html');
const CLUBS=(process.env.CLUBS||'Arsenal,Chelsea,Tottenham Hotspur').split(',');
let mineN=0,mineT=0,theirsN=0,theirsT=0; const egs=[];
for(const club of CLUBS){
  const A=load({file:F,expose:['S','SEA','newDynasty','doAdvance','live','liveTick','answerLive','NAMES','boxHTML']});
  A.newDynasty(club,5,'T');
  const my=A.S.myTeam; let comp='';
  for(let g=0;g<40&&A.SEA.phase==='week';g++){
    A.doAdvance();
    let t=0; while(A.live&&!A.live.done&&t++<8000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }
    const W=A.SEA.weeks||[], last=W[W.length-1]; if(!last)continue;
    (last.games||[]).forEach(gm=>{
      if(gm.home!==my&&gm.away!==my)return;
      const opp=gm.home===my?gm.away:gm.home;
      if(A.NAMES.indexOf(opp)>=0)return;
      let html=''; try{ html=A.boxHTML(gm,A.SEA)||'' }catch(e){ return }
      const flat=html.replace(/<[^>]+>/g,'|').replace(/\|+/g,'|');
      /* goal lines look like: 42'|Chelsea|Zak Higgins   or   61'|Rangers|a forward */
      const re=/(\d+)'\|([^|]+)\|([^|]+)\|/g; let m;
      while((m=re.exec(flat))){
        const who=m[2].trim(), man=m[3].trim();
        if(who!==my&&who!==opp)continue;
        const named=!/^(a|an|the)\s/i.test(man)&&/[A-Za-zÀ-ÿ]/.test(man);
        if(who===my){ mineT++; if(named)mineN++ }
        else { theirsT++; if(named)theirsN++; if(!named&&egs.length<6)egs.push(opp+": \""+man+"\"") }
      }
    });
  }
  comp=(A.SEA.euro&&A.SEA.euro.comp)||'?';
  console.log('  '+club+' ('+comp+'): mine '+mineN+'/'+mineT+' named, theirs '+theirsN+'/'+theirsT+' named (running totals)');
}
if(egs.length)console.log('  what it prints instead: '+egs.join(', '));
const pc=(a,b)=>b?Math.round(100*a/b)+'%':'n/a';
console.log('  MY club: '+mineN+' of '+mineT+' goals named ('+pc(mineN,mineT)+')');
console.log('  THEIRS:  '+theirsN+' of '+theirsT+' goals named ('+pc(theirsN,theirsT)+')');
console.log('SCORERS mine '+mineN+'/'+mineT+', theirs '+theirsN+'/'+theirsT);
