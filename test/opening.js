/* The opening (core 98_opening): every row is still the game it was when it was found; taking over plays the first game of a real career that a reload replays to the same score; the job comes in over the next two games; nothing of it is left after.
     DIST=<folder> node test/opening.js [page...]     last line: MATCH or MISMATCH.  A stale list: node tools/openings.js <page> */
const fs=require('fs'), path=require('path'), {evalPage}=require('../tools/_evalpage.js'), DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
const P=process.argv.slice(2), pages=P.length?P:['football-coach.html','football-coach-pro.html','basketball-coach.html','basketball-coach-pro.html','hockey-coach-pro.html','soccer-coach.html','baseball-coach-pro.html'];
let bad=0; const ok=(c,m)=>{ if(!c)bad++; console.log((c?'ok   ':'FAIL ')+m) };
for(const p of pages){ const LS={}; global.localStorage={getItem:k=>k in LS?LS[k]:null,setItem:(k,v)=>{LS[k]=String(v)},removeItem:k=>{delete LS[k]}}; const ev=evalPage(path.join(DIST,p));
  ev(fs.readFileSync(path.join(__dirname,'..','tools','openings_find.js'),'utf8'));
  const R=JSON.parse(ev(`(function(){ NEW_ENG=+OPENINGS.e; const O={e:OPENINGS.e,now:String(ENGINE_NOW>=+OPENINGS.e?OPENINGS.e:ENGINE_NOW),rows:OPENINGS.rows.length,moved:[],n:0,play:[]}, R=OPENINGS.rows, clubs=new Set(R.map(r=>r[0])).size; O.dup=R.length-clubs;
    const every=Math.max(1,Math.floor(R.length/6)); R.forEach((r,i)=>{ if(i%every)return; O.n++; const f=opnTry(NAMES[r[0]],r[1],r[2]); if(!f||f.mine!==r[3]||f.theirs!==r[4]||f.opp!==NAMES[r[6]]||f.D!==r[2]||SPORT.id==="football"&&f.left!==r[5])O.moved.push(NAMES[r[0]]+" "+JSON.stringify(f&&[f.mine,f.theirs,f.D,f.left])) });
    const walk=()=>{ let g=0; while(live&&!live.done&&g++<6000){ if(live.ask){ live.ask.at=0; const o=live.ask.dp.opts; O.calls++; O.early+=live.drives.length<S.open.at?1:0; answerLive(o[0][0]); continue } live.paused=true; liveTick() } };
    for(const i of [0,Math.floor(R.length/2)]){ const r=R[i], me=NAMES[r[0]], k={me}; O.calls=0; O.early=0; opnTry(me,r[1],r[2]); k.wait=opnWait(); const hl=S.highlights; opnTake(); k.on=opnLive()&&!opnWait();
      /* one call answered, then the page closed and opened: the same game goes on */
      answerLive((live.ask.at=0,live.ask.dp.opts[0][0])); O.calls++; const saved=JSON.parse(JSON.stringify(S));
      walk(); const g=opnLast(me); k.end=g; k.calls=O.calls; k.early=O.early; k.rec=opnPlayed(); k.stage=opnStage(); k.hl=S.highlights===hl; k.open=JSON.stringify(S.open);
      k.prep=((S.played[callKey(S.open.step)]||[])[0].reads||[]).filter(x=>x.k==="prep").length;
      const H=opnHub(me,SEA.poll.rankMap(),U.coach[me],[]); k.hub=!!H&&/The job is yours/.test(H[0])&&/id="opnall"/.test(H[1]);
      const after=JSON.parse(JSON.stringify(S)); S=JSON.parse(JSON.stringify(saved)); live=null; flash=null; rebuild(); k.kept=liveKept(); doAdvance(); k.back=opnLive()&&!opnWait(); walk(); k.again=opnLast(me);
      S=after; live=null; rebuild(); k.re=opnLast(me);   /* the finished career opened again */
      S.watchMode="never"; const st=[opnStage()]; for(let q=0;q<3;q++){ const n0=opnPlayed(); let z=0; while(opnPlayed()===n0&&z++<30)simAdvance(); st.push(opnStage()) } k.stages=st.join(""); O.play.push(k) }
    /* coached from the start instead: a season like any other */
    { const r=R[0]; opnTry(NAMES[r[0]],r[1],r[2]); opnDrop(); O.drop=!live&&!S.open&&!S.liveAt&&!(S.calls||{})[callKey(SEA.step)]&&opnPlayed()===0; S.watchMode="all"; doAdvance(); O.dropKick=!!live&&!opnLive()&&live.drives.length<2; live=null }
    return JSON.stringify(O) })()`)), n=p.replace('.html','');
  ok(R.e===R.now&&R.rows>=6&&!R.dup,`${n}: ${R.rows} games, for engine ${R.e} (${R.now} now), ${R.dup} clubs twice`); ok(!R.moved.length,`${n}: ${R.n} looked at, still what they were: ${R.moved.join('; ')||'all'}`);
  for(const k of R.play){ ok(k.wait&&k.on&&k.calls>=2&&!k.early&&k.rec===1&&k.hl&&!k.prep,`${n}, ${k.me}: taken over and played, ${k.calls} calls, ${k.end} (${JSON.stringify([k.wait,k.on,k.early,k.rec,k.hl,k.prep])})`);
    ok(k.kept&&k.back&&String(k.again)===String(k.end)&&String(k.re)===String(k.end),`${n}, ${k.me}: closed after a call and opened again, the same score ${k.again}; the career opened later ${k.re}`); ok(k.hub&&k.stage===1&&k.stages==="1200",`${n}, ${k.me}: the job a piece at a time (${k.stages})`) }
  ok(R.drop&&R.dropKick,`${n}: coached from the start instead`) }
console.log(bad?`MISMATCH (${bad})`:'MATCH');
