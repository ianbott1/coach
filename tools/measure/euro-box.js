/* Why a European night's box score has no players' lines. boxscore.js:57 asserts that for BOTH sides at least
   one of boxLines()'s men appears by short name in boxHTML()'s markup, and on three European games it fails.
   So the lines exist and the MARKUP disagrees with them. This prints, for every soccer game the user plays,
   which side's names are missing, how many lines each side has, and the first names each source gives, so the
   two can be read against each other instead of guessed at.
     node tools/measure/euro-box.js            DIST=<dir> to pick the build */
const path=require('path');const {load}=require('./../../test/harness.js');
const D=f=>path.join(process.env.DIST||path.join(__dirname,'..','..','dist'),f);
const SEED=+(process.env.SEED||5), CLUB=process.env.CLUB||'Arsenal';
const A=load({file:D('soccer-coach.html'),expose:['S','SEA','newDynasty','doAdvance','live','liveTick',
  'boxHTML','boxLines','NAMES','CONF']});
const short=n=>String(n).split(' ').slice(-1)[0];
A.newDynasty(CLUB,SEED,'T');
let guard=0; const rows=[];
while(A.SEA.phase!=='done'&&guard++<400){
  A.doAdvance();
  let n=0; while(A.live&&!A.live.done&&n++<4000){A.live.kicked=true;A.live.ff=true;A.liveTick()}
  const step=A.SEA.step-1, W=A.SEA.weeks[step]; if(!W)continue;
  const my=A.S.myTeam;
  (W.games||[]).filter(g=>(g.home===my||g.away===my)&&g.drives&&g.drives.length).forEach(g=>{
    if(g.__seen)return; g.__seen=1;
    const box=A.boxHTML(g,false,step), BL=A.boxLines(g,step);
    if(!BL)return;
    const seen=sd=>BL[sd].some(x=>box.indexOf(short(x.n))>=0);
    const euro=g.euro!==undefined, cup=!!g.cup;
    const miss=['home','away'].filter(sd=>!seen(sd));
    if(miss.length||euro) rows.push({step:step,away:g.away,home:g.home,euro:euro,cup:cup,
      hn:BL.home.length,an:BL.away.length,
      missing:miss.join(',')||'none',
      // the club on the missing side, and the first three names each source offers
      side:miss.length?(miss[0]==='home'?g.home:g.away):'',
      lines:miss.length?BL[miss[0]].slice(0,3).map(x=>x.n).join(' | '):'',
      inBox:(box.match(/[A-Z][a-z]+ [A-Z][a-z]+/g)||[]).slice(0,3).join(' | ')});
  });
}
const bad=rows.filter(r=>r.missing!=='none');
rows.forEach(r=>console.log('  step '+String(r.step).padStart(3)+'  '+(r.euro?'EURO ':'     ')+
  (r.away+' at '+r.home).padEnd(34)+' lines h/a '+r.hn+'/'+r.an+'  missing '+r.missing.padEnd(5)+
  (r.side?('  ['+r.side+'] lines: '+r.lines+'  box shows: '+r.inBox):'')));
console.log(JSON.stringify({club:CLUB,seed:SEED,games:rows.length,euroGames:rows.filter(r=>r.euro).length,
  missingNames:bad.length,euroAndMissing:bad.filter(r=>r.euro).length,
  leagueAndMissing:bad.filter(r=>!r.euro).length}));
