/* The in-game stats panel, from Ian's own screenshot of Notre Dame at Wisconsin (round 137, Tier 2).
   Four of his five points are measurable on the rendered page and this measures them in a real browser:
     side (the two squads are read side by side: the team table spans both columns of the grid, so the away and
       home blocks share a row. On the published build the table took one cell and the home side's men sat on the
       row below it, which is exactly what he saw: "Notre Dame's player list sits top right in a third column while
       Wisconsin's sits bottom left underneath the team table")
     type (one type treatment: the table's font family is the panel's, not mono beside proportional)
     below (the panel sits under the run of play, not above it: "Ian does not read them where they are")
     td   (football: a touchdown shows on the man's own line, "233 yds passing, 3 TD")
     team (football: the team rows carry Turnovers and a possession share, which were not there at all)
     bar  (soccer: the possession bar is the bigger one, and carries the last fifteen minutes under it)
   Geometry and not markup: a class says nothing about what a reader sees, and the fault was a flex property on a
   grid item, which only the layout can show.
     node test/livepanel.js          last line: MATCH or MISMATCH
     DIST=. node test/livepanel.js   the published build: side, type, below and team fail */
const {chromium}=require('playwright'), path=require('path');
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
const G=[['football-coach-pro.html','Kansas City','nfl'],['football-coach.html','Alabama','cfb'],
  ['basketball-coach-pro.html','Boston','nba'],['hockey-coach-pro.html','Boston','nhl'],
  ['soccer-coach.html','Arsenal','epl'],['baseball-coach-pro.html','Seattle','mlb']];
const K=['side','type','below','td','team','bar','reach'];
const ran={}, hurt={}; K.forEach(k=>{ran[k]=0;hurt[k]=0});
let bad=0; const ok=(k,c,m)=>{ran[k]++; if(!c){bad++; hurt[k]++; if(bad<=20)console.log('  FAIL '+m)}};
(async()=>{
const b=await chromium.launch();
for(const [f,t,id] of G){
  const hurtWas=bad;
  const p=await b.newPage({viewport:{width:1265,height:900}}), errs=[];
  p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(400);
  // the panel is the full match's: S.highlights="full" before the game starts
  await p.evaluate(([t])=>{ newDynasty(t,5,'T'); S.title=false; S.guide=false; S.highlights='full'; S.lsAll=true; S.pbpOpen=true; render(); for(let k=0;k<8&&!live;k++)doAdvance() },[t]);
  /* read every frame and keep the last one: the bar and a touchdown are not there in the first minute, and the
     geometry is the same all game. The last frame before the whistle is the one with everything on it. */
  let got=null, end=null;
  for(let i=0;i<6000;i++){
    const r=await p.evaluate(()=>{
      if(!live)return 'nolive'; if(live.done)return 'done';
      if(live.ask)answerLive(live.ask.dp.opts[0][0]); else liveTick();
      render(); if(typeof hlStatNow==='function')hlStatNow();
      /* round 152: the team table and the men now sit in ONE panel, the table in .lsbox and the men in
         #lstats, each patched on its own. Look at the panel, not at #lstats, which no longer holds the table. */
      const box=document.querySelector('details.livestats')||document.getElementById('lstats'); if(!box)return null;
      const rows=[...box.querySelectorAll('.lsteam')];
      const tbl=box.querySelector('.lstable')||box.querySelector('table');
      const men=rows.filter(r=>!r.querySelector('table'));
      if(men.length<2||!tbl)return null;
      const lines=[...box.querySelectorAll('.lsrow')].map(x=>x.innerText.trim()).filter(x=>x&&x!=='—');
      if(lines.length<2)return null;
      const R=e=>{ const r=e.getBoundingClientRect(); return {top:Math.round(r.top),left:Math.round(r.left),w:Math.round(r.width),h:Math.round(r.height)} };
      const fontOf=e=>getComputedStyle(e).fontFamily.split(',')[0].replace(/["']/g,'').trim();
      // where the panel sits against the run of play / drive chart above it
      const plays=document.querySelector('.plays'), heads=[...document.querySelectorAll('.grouphead')]
        .filter(h=>/Run of play|Drive chart/.test(h.innerText));
      const bar=document.querySelector('.posbar');
      const win=document.querySelector('.poswin');
      return {men:men.map(R), tbl:R(tbl), tblFont:fontOf(tbl), rowFont:fontOf(box.querySelector('.lsrow')||box),
        lines:lines.slice(0,8), teamTxt:tbl.innerText.replace(/\s+/g,' ').trim(),
        playsTop:plays?Math.round(plays.getBoundingClientRect().top):null,
        headTop:heads.length?Math.round(heads[0].getBoundingClientRect().top):null,
        panelTop:Math.round(box.getBoundingClientRect().top),
        bar:bar?R(bar):null, win:win?win.innerText.trim():null, score:liveH()+'-'+liveA()};
    });
    if(r==='nolive'){ got='nolive'; break }
    if(r==='done'){ end='done'; break }
    if(r)got=r;
  }
  ok('reach',got&&got!=='nolive'&&end==='done'&&!errs.length,
    `${id}: the panel never drew two sides with lines on it through to the whistle (${got?'drew':'null'}, ${end||'no whistle'}${errs.length?'; page error '+errs[0]:''})`);
  if(got&&got!=='nolive'){
    const [A,B]=got.men;
    // side by side: the two squads share a row, and the table above spans wider than either of them
    ok('side',Math.abs(A.top-B.top)<=4&&Math.abs(A.left-B.left)>20,
      `${id}: the two squads are not side by side (away at ${A.left},${A.top}, home at ${B.left},${B.top})`);
    ok('side',got.tbl.w>A.w+20&&got.tbl.top<A.top,
      `${id}: the team table is ${got.tbl.w}px wide over a squad block of ${A.w}px and sits at ${got.tbl.top} against ${A.top}, so it is not spanning the panel`);
    ok('type',got.tblFont===got.rowFont,
      `${id}: the team table is set in ${got.tblFont} and the lines beside it in ${got.rowFont}, so the panel reads as two screens`);
    ok('below',got.playsTop!=null&&got.panelTop>got.playsTop,
      `${id}: the panel is at ${got.panelTop} and the run of play at ${got.playsTop}, so the stats are still above it`);
    if(id==='nfl'||id==='cfb'){
      ok('team',/Turnovers/.test(got.teamTxt)&&/Possession/.test(got.teamTxt),
        `${id}: the team rows read "${got.teamTxt.slice(0,120)}" with no turnovers or possession`);
      const sc=got.score.split('-').map(Number);
      if(sc[0]+sc[1]>=7)ok('td',got.lines.some(x=>/\bTD\b/.test(x)),
        `${id}: ${sc[0]}-${sc[1]} at the whistle and no line carries a TD: ${JSON.stringify(got.lines.slice(0,4))}`);
    }
    if(id==='epl'){
      ok('bar',got.bar&&got.bar.w>=120&&got.bar.h>=10,
        `${id}: the possession bar is ${got.bar?got.bar.w+'x'+got.bar.h:'absent'}, which is the small one`);
      ok('bar',!!got.win,`${id}: the bar has no last-fifteen-minutes figure under it, so it never moves`);
    }
    console.log(`  ${bad>hurtWas?'FAIL':'ok  '} ${id}: squads at ${A.left}/${B.left} on row ${A.top}, table ${got.tbl.w}px, panel at ${got.panelTop} under the plays at ${got.playsTop}, ${got.lines.length} lines, ${got.score}${got.bar?`, bar ${got.bar.w}x${got.bar.h}`:''}`);
  }
  await p.close();
}
await b.close();
console.log(K.map(k=>`${k} ${hurt[k]?hurt[k]+' of ':''}${ran[k]}`).join(', '));
K.forEach(k=>{ if(!ran[k]){ bad++; console.log(`  FAIL group ${k} ran no checks at all`) } });
console.log(bad?'MISMATCH '+bad+' failed':'MATCH');
process.exit(0);
})();
