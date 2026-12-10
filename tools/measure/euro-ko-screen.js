/* Does the player actually SEE Europe's knockout wording, on the real screen?
   The league-phase line was read off golden.js's screen dump ("EUROPE A European night against Real Betis").
   The knockout lines ("Two legs", "aggregate", "one match at a neutral ground") had never been seen rendered,
   so they were written and unverified. The knockout legs fall at weeks 35-43 of a 46-week season, so they are
   inside phase==="week", where the stake row IS drawn: the wording is reachable.
   Reads the markup through the harness's keepNodes, and nulls the three pages that outrank `view` in the render
   chain (gameSel, playerSel, tacticsOpen) so what is read is the screen the player would be looking at. */
const path=require('path'); const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const SEED=+(process.env.SEED||11), CLUB=process.env.CLUB||'Arsenal';
const G=load({file:path.resolve(process.env.FILE||'/Users/ianbott/football-coach-new/dist/soccer-coach.html'),
  keepNodes:true, settable:['live','gameSel','playerSel','tacticsOpen','view','reveal','flash'],
  expose:['NAMES','SEA','S','U','newDynasty','doAdvance','render','LEAGUE','live','gameSel','playerSel',
    'tacticsOpen','view','reveal','flash','endLive']});
const strip=h=>String(h||'').replace(/<[^>]*>/g,' ').replace(/&middot;/g,'.').replace(/&[a-z]+;/g,' ').replace(/\s+/g,' ').trim();
function screen(){ try{ G.gameSel=null; G.playerSel=null; G.tacticsOpen=null; G.view='team'; G.reveal=null;
    G.render(); }catch(e){ return 'RENDER THREW: '+e.message }
  const N=global.__nodes||{}; return strip((N.app&&N.app.innerHTML)||''); }

G.newDynasty(CLUB,SEED,'T');
const W=G.LEAGUE.weeks; const seen={lg:0,legs:0,agg:0,neutral:0,europe:0,read:0}; const samples=[];
/* Soccer plays the league match FIRST and the midweek tie second, so at a European week the live league game
   is still open and no next-up card is drawn. Read the screen at every point where no live match is open,
   which is where the player is actually looking at the card. */
let n=0;
while(n++<(W+40)){
  if(G.SEA.phase==='done')break;
  /* drain any live match left open, THEN read, THEN advance. The European card is drawn BEFORE the week is
     played (as the midweek card beside the league game), so reading after the advance always showed the next
     step's card instead, which is why 57 screens held no European wording. */
  let guard=0; while(G.live&&guard++<8)G.endLive();
  const mine=(G.SEA.sched||[]).filter(g=>g.week===G.SEA.step&&g.euro!==undefined&&
    (g.home===CLUB||g.away===CLUB))[0];
  if(mine&&!G.live){
    const s=screen();
    if(s&&s.indexOf('RENDER THREW')!==0){
      seen.read++;
      if(/EUROPE/.test(s))seen.europe++;
      if(/Eight nights, one table/.test(s))seen.lg++;
      if(/Half a tie|on aggregate/.test(s))seen.legs++;   /* the knockout's own stake wording */
      if(/Level on aggregate after the second leg/.test(s))seen.agg++;   /* the knockout's rule line */
      if(/neutral ground/.test(s))seen.neutral++;
      const kind=typeof mine.euro==='string'?mine.euro:'league';
      const m=s.match(/EUROPE .{0,150}/);
      if(samples.length<9)samples.push('week '+mine.week+' ['+kind+'] '+(m?m[0].slice(0,140):'NO EUROPE WORDING'));
    } else if(samples.length<9)samples.push(s);
  }
  G.doAdvance();
}
samples.forEach(l=>console.log('  '+l));
console.log(JSON.stringify(seen));
const ok=seen.europe>0&&seen.lg>0&&(seen.legs>0||seen.neutral>0);
console.log(ok?'MATCH the player sees Europe\'s own words, league phase and knockout'
  :'MISMATCH some of Europe\'s wording is never seen on a screen');
