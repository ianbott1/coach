/* Round 148: how many moments does a game actually STAGE, and is the stretch that decided it among them?
   Muse: "the series already knows how to stage one moment (the baseball grand slam); it needs to stage three
   per game, every game."

   WHY IT ASKS THE CHOREOGRAPHER DIRECTLY. hlCan() is false under the node harness (no canvas), so nothing
   plays and a probe that waits for a clip on screen measures nothing and says MATCH. This calls the game's own
   entry point, hlClipsFor(L,d,"key"), exactly as hlWillPlay does. "key" is passed explicitly so the 147 and
   148 columns are the same player setting and not whatever hlMode() happens to return.

   TWO HOLES THE FIRST VERSION HAD, both of which flattered the result:
   - it counted an advance that produced NO live game (a bye) as a game staging zero moments. Pro football's
     "min 0" beside a median of 15 was Kansas City's bye, not a silent game. Only advances with drives count.
   - a game that scored and staged nothing was reported as quiet rather than as a blind probe. It now exits
     non-zero, and names the games.
   Stretches and clips are counted separately, because the budget's floor is in STRETCHES and the reviewers'
   complaint is about clips. */
const path=require('path');
const {load}=require(path.join(__dirname,'..','..','test','harness.js'));
const DIST=process.env.DIST||path.join(__dirname,'..','..','dist');
const N=Number(process.env.N||8), DIAG=process.env.DIAG==='1';
const GAMES=[['soccer','soccer-coach.html','Arsenal'],['hockey','hockey-coach-pro.html','Boston'],
  ['pro football','football-coach-pro.html','Kansas City'],['college football','football-coach.html','Alabama'],
  ['pro basketball','basketball-coach-pro.html','Boston'],['college basketball','basketball-coach.html','Duke'],
  ['baseball','baseball-coach-pro.html','Seattle']];
const EXP=['S','SEA','U','newDynasty','doAdvance','live','liveTick','answerLive','HL_SPORT','hlClipsFor',
  'hlLead','hlBehind','ENGINE_V','liveScore'];
const med=a=>{ if(!a.length)return 0; const s=a.slice().sort((x,y)=>x-y); return s[Math.floor(s.length/2)] };
let blind=[], rows=[], diag=[];
for(const [lg,file,club] of GAMES){
  const A=load({file:path.join(DIST,file),expose:EXP});
  A.newDynasty(club,5,'T');
  const clips=[], strs=[], lead=[]; let played=0, skipped=0;
  for(let g=0;g<N&&A.SEA.phase==='week';g++){
    A.doAdvance();
    const seen=new Set(); let nc=0, ns=0, lastLead=null, miss=null, det=[];
    let t=0;
    while(A.live&&!A.live.done&&t++<9000){
      A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick();
      const L=A.live; if(!L||!L.drives)continue;
      for(let i=0;i<L.drives.length;i++){ const d=L.drives[i]; if(seen.has(d))continue; seen.add(d);
        let c=[]; try{ c=A.hlClipsFor(L,d,'key')||[] }catch(e){ try{ c=A.HL_SPORT.clips(L,d,'key')||[] }catch(e2){ c=[] } }
        nc+=c.length; if(c.length)ns++;
        let led=false; try{ led=A.hlLead(L,d) }catch(e){}
        if(led){ lead.push(c.length?1:0); if(!c.length){
          let all=[]; try{ all=A.HL_SPORT.clips(L,d,'all')||[] }catch(e){}
          miss={ev:(d.ev||[]).map(e=>e.k).join(',')||'(no events)',all:all.length} } }
        if(DIAG)det.push({ev:(d.ev||[]).map(e=>e.k).join(',')||'-',n:c.length});
      }
    }
    const L=A.live;
    if(!L||!L.drives||!L.drives.length){ skipped++; continue }   // a bye: no game was played, so it stages nothing by definition
    played++; clips.push(nc); strs.push(ns);
    const sc=(()=>{ try{ const s=A.liveScore(L.drives[L.drives.length-1]); return s[0]+'-'+s[1] }catch(e){ return '?' } })();
    if(nc===0&&sc!=='0-0'&&sc!=='?')blind.push(lg+' '+sc);
    if(ns<3)diag.push({lg:lg,score:sc,clips:nc,stretches:ns,det:DIAG?det.filter(x=>x.ev!=='-').slice(0,8):null});
    if(miss)diag.push({lg:lg,score:sc,leadMiss:miss});
  }
  rows.push({lg,clips,strs,played,skipped,
    under:strs.filter(x=>x<3).length,
    lead:lead.length?Math.round(100*lead.reduce((a,b)=>a+b,0)/lead.length):null,leadN:lead.length});
}
console.log('  staged per game, player mode "key", '+N+' advances a sport');
rows.forEach(r=>console.log('    '+r.lg.padEnd(18)
  +'games '+String(r.played).padStart(2)+(r.skipped?' (+'+r.skipped+' bye)':'       ')
  +'  clips med '+String(med(r.clips)).padStart(2)+' min '+String(Math.min(...r.clips)).padStart(2)
  +'  stretches med '+String(med(r.strs)).padStart(2)+' min '+String(Math.min(...r.strs)).padStart(2)
  +'   under three: '+r.under+'/'+r.played
  +'   lead-taking staged: '+(r.lead===null?'n/a':r.lead+'% of '+r.leadN)));
console.log('  TOTAL games under three staged stretches: '+rows.reduce((a,r)=>a+r.under,0)
  +' of '+rows.reduce((a,r)=>a+r.played,0)+' played');
if(diag.length){ console.log('  the cases that fall short:');
  diag.forEach(d=>console.log('    '+d.lg.padEnd(18)+(d.leadMiss
    ?'LEAD CHANGE UNSTAGED at '+d.score+'  events in that stretch: '+d.leadMiss.ev+'  ("all" would give '+d.leadMiss.all+')'
    :'final '+d.score+'  '+d.clips+' clips over '+d.stretches+' stretches'
      +(d.det&&d.det.length?'  scoring stretches: '+d.det.map(x=>x.ev+'->'+x.n).join(' | '):'')))) }
if(blind.length){ console.log('  BLIND: these games scored and staged nothing: '+blind.join('; ')); process.exit(1) }
process.exit(0);
