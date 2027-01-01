/* The Moment (core 98_moment): every game in MOMENTS is still the game it was when it was found, on the page's own engine; it is lost left alone and some set of calls wins it; played on the live screen it ends as the replay of the same
   calls says; and nothing goes near a career.   DIST=<folder> node test/moment.js [page...]      last line: MATCH or MISMATCH.  A stale list: node tools/moments.js <page> */
const fs=require('fs'), path=require('path'), {evalPage}=require('../tools/_evalpage.js'), DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
const P=process.argv.slice(2), pages=P.length?P:['football-coach.html','football-coach-pro.html','basketball-coach.html','basketball-coach-pro.html','hockey-coach-pro.html','soccer-coach.html','baseball-coach-pro.html'];
let bad=0; const ok=(c,m)=>{ if(!c)bad++; console.log((c?'ok   ':'FAIL ')+m) };
for(const p of pages){ const LS={}; global.localStorage={getItem:k=>k in LS?LS[k]:null,setItem:(k,v)=>{LS[k]=String(v)},removeItem:k=>{delete LS[k]}}; const ev=evalPage(path.join(DIST,p)); ev(fs.readFileSync(path.join(__dirname,'..','tools','moments_find.js'),'utf8'));
  const R=JSON.parse(ev(`(function(){ const O={e:MOMENTS.e,now:(momWorld(NAMES[0]),String(U.engV)),day:MOMENTS.day.length,n:0,few:0,pts:[],moved:0,held:0,win:0,noway:0,live:0,liveBad:[],calls:0,lost:0,won:0,html:0,dup:0};
    const seen={}; MOMENTS.day.forEach(r=>{ if(seen[r[3]])O.dup++; seen[r[3]]=1 });
    const ids=MOMENTS.day.map((x,i)=>({k:"d",n:i})).filter((x,i)=>i%5===0), by={}; ids.forEach(id=>{ const m=momRow(id); (by[m.me]=by[m.me]||[]).push(m) });
    const rnd=mulberry32(7), int=n=>Math.floor(rnd()*n), store=()=>JSON.stringify(Object.keys(localStorage).length);
    Object.keys(by).forEach(t=>by[t].forEach((m,mi)=>{ MOM={scr:"live",m:m,calls:[]}; if(!mi)(NEW_ENG=+MOMENTS.e,newDynasty(t,MOMENTS.w,"You"),NEW_ENG=null); const A=momArgs(m), D=momPlayOut(A,m.seed,m.at,null), meH=!m.side; O.n++;
      if((meH?D.h:D.a)!==m.mine||(meH?D.a:D.h)!==m.theirs||(meH?D.fh:D.fa)!==m.alone[0]||(meH?D.fa:D.fh)!==m.alone[1]||(SPORT.id==="football"&&D.left!==m.clk))O.moved++; if(D.v(meH)===0)O.held++;
      let W=null; for(let q=0;q<400&&!W;q++){ const ans=[], z=momPlayOut(A,m.seed,m.at,a=>{ const v=momRand(a,int); ans.push(v); return v }); if(z.v(meH)===1)W={ans,z} } if(m.nc<7||m.nc>18||m.odds<20||m.odds>65)O.few++; if(W)O.win++; else O.noway++;
      if(!W||m.id.n%20)return;
      /* the live screen, ticked by hand: once with the winning calls, once left alone */
      [W.ans,null].forEach(ans=>{ O.live++; MOM={id:m.id}; const k0=momKey(m.id); { const v=momRead(); delete v.day[m.id.n]; momWrite(v) } momPlayBare(m); let i=0,g=0; while(live&&!live.done&&g++<3000){ if(live.ask){ if(live.drives.length<m.at)O.liveBad.push("asked at "+live.drives.length+" of "+m.at); O.calls++; live.ask.at=0; answerLive(ans?ans[i++]:impactDefault(live.ask.dp)); continue } live.paused=true; liveTick() }
        const r=MOM&&MOM.res, want=ans?W.z:D; if(!r||r.mine!==(meH?want.fh:want.fa)||r.theirs!==(meH?want.fa:want.fh)||r.won!==!!ans||!r.first||r.s!==r.r+r.c||r.r!==(ans?600:r.level?300:Math.abs(r.mine-r.theirs)<=MOM_NEAR[SPORT.id]?100:0)||r.c<0||r.c>400)O.liveBad.push(k0+" "+JSON.stringify(r)+" for "+want.fh+"-"+want.fa+" "+(ans||"")); else { ans?O.won++:O.lost++; O.pts.push(r.s) }
        render(); const h=__nodes.app.innerHTML; if(/You won it\\.|It got away\\./.test(h)&&!/undefined|NaN|null/.test(h))O.html++; else O.liveBad.push("screen "+h.slice(0,200)); if(r&&r.marks.length!==MOM.calls.length)O.liveBad.push("marks"); const s=momShareText(); if(/undefined|NaN/.test(s))O.liveBad.push(s); O.share=s }) }));
    MOM={scr:"menu"}; render(); O.menu=(__nodes.app.innerHTML.match(/data-mompick/g)||[]).length; O.menuBad=/undefined|NaN/.test(__nodes.app.innerHTML); 
    /* the score itself: what each mark is worth, and handing it back early */
    O.sc=[momScoreOf(true,false,3,1,[2,2,2,2,2,2,2,2],8),momScoreOf(false,true,1,1,[2,1,0,-1,9,2,2,2],8),momScoreOf(false,false,0,1,[2,2],10),momScoreOf(false,false,0,99,[-1,-1],2)].map(z=>z.s); { const t=momToday(), w=momWeek(t), D=momWeekDays(w), v={day:{},won:{},fun:{}}; D.forEach((n,i)=>{ v.day[n]={s:100*(i+1)} }); O.week=[momTotal(v,w).t,D.includes(t),new Date(Date.UTC(2026,11,1)+D[0]*864e5).getUTCDay()] }
    momQuit(); O.quit=S.title&&!MOM&&!live; S._slots=[]; render(); O.card=/id="momopen"/.test(__nodes.app.innerHTML); return JSON.stringify(O) })()`)
    .replace(/^/,'')), slots=Object.keys(LS).filter(k=>!/^coach_moment_/.test(k));
  console.log(`-- ${p}: ${R.day} days, found on engine ${R.e}`);
  ok(R.day>=170&&!R.dup&&!R.few,`${R.day} days (${R.dup} twice), ${R.few} with too few or too many calls`); ok(String(R.sc)==="1000,575,214,0"&&String(R.week)==="2500,true,1",`the score ${R.sc}; the week ${R.week}`); ok(R.e===R.now||R.e==="60.98"&&R.now==="60.985",  /* 60.985 leaves The Moment alone (baseball bsLobV) */ `the page's engine is ${R.now}`);
  ok(R.n>=30&&R.moved===0,`${R.n} looked at, ${R.moved} are no longer the game they were`); ok(R.held===R.n,`${R.held} lost if left alone`); ok(R.noway===0,`${R.win} can be won, ${R.noway} could not in 400 goes`);
  ok(R.live>=12&&!R.liveBad.length&&R.won>=4&&R.lost>=4,`${R.live} played on the live screen, ${R.calls} calls: ${R.won} won, ${R.lost} lost as the replay said, for ${Math.min(...R.pts)} to ${Math.max(...R.pts)} points ${R.liveBad.slice(0,3).join(' | ')}`);
  ok(R.menu===7&&!R.menuBad&&R.html===R.live,`the menu draws ${R.menu}, ${R.html} results drawn`); ok(R.quit&&R.card,'out to the title screen, with its card'); ok(slots.length===0,`nothing written but its own record ${slots.join(' ')}`); if(P.length)console.log(R.share) }
console.log(bad?'MISMATCH '+bad:'MATCH'); process.exit(bad?1:0);
