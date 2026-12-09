/* The trade deadline as a day you are handed, not a line of text. Press the sim sheet's own "to the end of the
   regular season" target and ask: did the sim stop, on which step, and was the market still open there?
   The five pro leagues with a deadline must each stop exactly once on their last open day; both colleges have
   no deadline and must not stop for one. A league that never reaches its day FAILs rather than passing on
   nothing, and the published build must report 0 stops.
     DIST=dist/site node tools/measure/deadline-stop.js */
const fs=require('fs'),path=require('path'),os=require('os');
const R=path.join(__dirname,'..','..');
const src=fs.readFileSync(path.join(R,'test','golden.js'),'utf8');const M={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,M);
const DIST=process.env.DIST?path.resolve(process.env.DIST):path.join(R,'dist');
function load(file){ const f=path.join(DIST,file), tmp=path.join(os.tmpdir(),'dl-'+process.pid+'-'+file);
  const s=fs.readFileSync(f,'utf8').split('<script>'); const js=s[1].split('</script>');
  js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
  fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
  const api=M.exports.load(tmp); fs.unlinkSync(tmp); api.ev=globalThis.__ev; return api }
const GAMES=[['football-coach-pro.html','Detroit',3,true],['basketball-coach-pro.html','Boston',11,true],
  ['hockey-coach-pro.html','Boston',4,true],['baseball-coach-pro.html','Boston',21,true],
  ['soccer-coach.html','Arsenal',9,true],
  ['football-coach.html','Clemson',5,false],['basketball-coach.html','Duke',7,false]];
let bad=0; const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++};
(async()=>{
  for(const [file,team,seed,hasDeadline] of GAMES){
    const api=load(file), ev=api.ev; ev('window.scrollTo=()=>{}');
    api.newDynasty(team,seed,'T'); ev('S.watchMode="never"; S.guide=false');
    const day=ev('(LEAGUE.trade&&typeof tdLastOpen==="function")?tdLastOpen():-1');
    const byLine=ev('(LEAGUE.trade&&(LEAGUE.trade.by||(LEAGUE.trade.window||[]).join("/")))||"none"');
    /* press the sheet's own end-of-season target, resuming through every other stop, and log the deadline ones */
    const stops=[]; let guard=0;
    while(guard++<40){
      const r=ev(`(()=>{ const T=simTargets(); const end=T[T.length-1];
        if(!end||SEA.phase!=="week")return {done:true};
        simRun(end.to);
        return {why:(flash&&flash.why)||null, step:SEA.step, phase:SEA.phase,
                open:(typeof tdState==="function"?!!tdState().open:null)} })()`);
      if(!r||r.done)break;
      if(r.why==='deadline')stops.push(r);
      if(r.phase!=='week')break;
    }
    const n=stops.length;
    if(hasDeadline){
      ok(day>=0, `${file.padEnd(26)} has a deadline (${byLine}), last open step ${day}`);
      ok(n===1, `${file.padEnd(26)} stopped for it ${n} time(s)`);
      if(n===1){ ok(stops[0].step===day, `${file.padEnd(26)} stopped ON the last open day (step ${stops[0].step}, wanted ${day})`);
        ok(stops[0].open===true, `${file.padEnd(26)} the market was still open where it stopped`) }
      ok(ev('SEA.phase!=="week"||SEA.step>=LEAGUE.weeks'), `${file.padEnd(26)} a later press still reaches the end of the season`);
    } else {
      ok(day<0, `${file.padEnd(26)} has no deadline, as a college should not`);
      ok(n===0, `${file.padEnd(26)} did not stop for one (${n})`);
    }
  }
  /* the switch: a save nobody has touched stops, and one where the player unticked the row runs to the end.
     This is what sim-ahead.js failed the first cut of this change for, so it is measured here per league too. */
  for(const [file,team,seed,hasDeadline] of GAMES){
    if(!hasDeadline)continue;
    const api=load(file), ev=api.ev; ev('window.scrollTo=()=>{}');
    api.newDynasty(team,seed,'T'); ev('S.watchMode="never"; S.guide=false');
    ok(ev('simStops().deadline===true'), `${file.padEnd(26)} an untouched save has the row ticked`);
    ev('simStops().deadline=false');
    let guard=0, hit=false;
    while(guard++<40){
      const r=ev(`(()=>{ const T=simTargets(); const end=T[T.length-1];
        if(!end||SEA.phase!=="week")return {done:true}; simRun(end.to);
        return {why:(flash&&flash.why)||null,phase:SEA.phase} })()`);
      if(!r||r.done)break;
      if(r.why==='deadline')hit=true;
      if(r.phase!=='week')break;
    }
    ok(!hit, `${file.padEnd(26)} unticked, it never stops for the deadline`);
    ok(ev('SEA.phase!=="week"'), `${file.padEnd(26)} unticked, the sim reaches the end of the season`);
  }
  /* the sheet's own rows: four where there is no trade at all, five where there is */
  for(const [file,team,seed,hasDeadline] of GAMES){
    const api=load(file), ev=api.ev; ev('window.scrollTo=()=>{}');
    api.newDynasty(team,seed,'T'); ev('S.watchMode="never"; S.guide=false');
    const rows=ev('SIM_STOPS.length'), has=ev('SIM_STOPS.some(x=>x[0]==="deadline")');
    ok(rows===(hasDeadline?5:4)&&has===hasDeadline,
      `${file.padEnd(26)} the sim sheet draws ${rows} stop rows, deadline row ${has?"present":"absent"}`);
  }
  /* the control for "flow, not dice": sim a whole season to its end, stops and all, and print what the season
     came to. Stopping must not move a single result, so this line has to read the same on both builds. The
     goldens cannot answer this: their walk uses doAdvance and never enters simRun at all. */
  for(const [file,team,seed] of [['football-coach-pro.html','Detroit',3],['hockey-coach-pro.html','Boston',4],
      ['basketball-coach-pro.html','Boston',11],['soccer-coach.html','Arsenal',9],['baseball-coach-pro.html','Boston',21]]){
    const api=load(file), ev=api.ev; ev('window.scrollTo=()=>{}');
    api.newDynasty(team,seed,'T'); ev('S.watchMode="never"; S.guide=false');
    let guard=0;
    while(guard++<60&&!ev('SEA.phase!=="week"')){
      const t=ev('(()=>{ const T=simTargets(); return T.length?T[T.length-1].to:null })()');
      if(t==null)break; ev(`simRun(${t})`);
    }
    const fp=ev(`(()=>{ const R=SEA.rec||{}, k=Object.keys(R).sort();
      return k.map(t=>t+":"+(R[t]||[]).join("-")).join("|") })()`);
    const h=require('crypto').createHash('sha1').update(String(fp)).digest('hex').slice(0,16);
    console.log(`  SEASON ${file.padEnd(26)} every club's record after a full simmed season: ${h}`);
  }
  console.log(bad?`MISMATCH ${bad} check(s) failed`:'MATCH all checks');
  process.exit(bad?1:0);
})();
