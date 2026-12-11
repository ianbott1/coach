/* Round 148 baseline: how many moments does a game actually STAGE, and is the decisive one among them?
   Muse, in the round 147 feedback: "the series already knows how to stage one moment (the baseball grand
   slam); it needs to stage three per game, every game."

   HOW IT READS THE REAL ANSWER, and why that is not obvious. hlCan() is false under the node harness (no
   canvas, no requestAnimationFrame), so nothing plays and any probe that waits for a clip to appear on screen
   measures nothing and says MATCH. So this asks the sport's own choreographer directly, stretch by stretch,
   exactly as hlWillPlay does: HL_SPORT.clips(live, drive, mode). That is the decision; the canvas is only its
   playback.

   A probe that cannot see has to fail, not pass (CLAUDE.md). So: a game that scored and staged nothing is
   counted as BLIND and the run exits non-zero, rather than being reported as a quiet game. */
const path=require('path');
const {load}=require(path.join(__dirname,'..','..','test','harness.js'));
const DIST=process.env.DIST||path.join(__dirname,'..','..','dist');
const MODE=process.env.HLMODE||'key';
const GAMES=[['soccer','soccer-coach.html','Arsenal'],['hockey','hockey-coach-pro.html','Boston'],
  ['pro football','football-coach-pro.html','Kansas City'],['college football','football-coach.html','Alabama'],
  ['pro basketball','basketball-coach-pro.html','Boston'],['college basketball','basketball-coach.html','Duke'],
  ['baseball','baseball-coach-pro.html','Seattle']];
const EXP=['S','SEA','U','newDynasty','doAdvance','live','liveTick','answerLive','HL_SPORT','hlClipsFor','hlModeFor','ENGINE_V'];
const med=a=>{ if(!a.length)return 0; const s=a.slice().sort((x,y)=>x-y); return s[Math.floor(s.length/2)] };
let blind=0, rows=[];
for(const [lg,file,club] of GAMES){
  const A=load({file:path.join(DIST,file),expose:EXP});
  A.newDynasty(club,5,'T');
  const per=[], lead=[];
  for(let g=0;g<Number(process.env.N||8)&&A.SEA.phase==='week';g++){
    A.doAdvance();
    const seen=new Set(); let n=0, scored=0, lastLead=null, lastLeadClipped=null;
    let t=0;
    while(A.live&&!A.live.done&&t++<9000){
      A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick();
      const L=A.live; if(!L||!L.drives)continue;
      for(let i=0;i<L.drives.length;i++){ const d=L.drives[i]; if(seen.has(d))continue; seen.add(d);
        /* through the game's OWN entry point, so this measures the rule the player gets, not a copy of it.
           On an engine-47 build hlClipsFor just returns the player's mode, which is the baseline. */
        let c=[]; try{ c=A.hlClipsFor(L,d,MODE==='key'?null:MODE)||[] }catch(e){ try{ c=A.HL_SPORT.clips(L,d,MODE)||[] }catch(e2){ c=[] } }
        n+=c.length;
        const h=d.sh!==undefined?d.sh:d.h, a=d.sa!==undefined?d.sa:d.a;
        if(h!==undefined&&a!==undefined){
          const who=h>a?'h':h<a?'a':'t';
          if(lastLead===null)lastLead=who;
          else if(who!==lastLead&&who!=='t'){ lastLead=who; lastLeadClipped=c.length>0 }   // the stretch that took the lead
          if((d.h||0)+(d.a||0)>0||h+a>scored)scored=h+a;
        } }
    }
    per.push(n);
    if(lastLeadClipped!==null)lead.push(lastLeadClipped?1:0);
    if(scored>0&&n===0)blind++;
  }
  const under=per.filter(x=>x<3).length;
  rows.push({lg:lg,per:per,min:Math.min(...per),med:med(per),max:Math.max(...per),under:under,
    lead:lead.length?Math.round(100*lead.reduce((a,b)=>a+b,0)/lead.length):null,leadN:lead.length});
}
console.log('  moments staged per game, mode "'+MODE+'", 8 games a sport');
rows.forEach(r=>console.log('    '+r.lg.padEnd(17)+' min '+String(r.min).padStart(2)+'  median '+String(r.med).padStart(2)
  +'  max '+String(r.max).padStart(2)+'   games under three: '+r.under+' of '+r.per.length
  +'   lead-taking stretch staged: '+(r.lead===null?'no lead change':r.lead+'% of '+r.leadN)));
const tot=rows.reduce((a,r)=>a+r.under,0), games=rows.reduce((a,r)=>a+r.per.length,0);
console.log('  TOTAL games under three staged moments: '+tot+' of '+games);
if(blind){ console.log('  BLIND: '+blind+' games scored and staged nothing: the probe is not reading the choreographer'); process.exit(1) }
process.exit(0);
