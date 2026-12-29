/* The Moment (core 98_moment): every game in MOMENTS is still the game it was when it was found, on the page's own engine; it is lost left alone and some set of calls wins it; played on the live screen it ends as the replay of the same
   calls says; and nothing goes near a career.   DIST=<folder> node test/moment.js [page...]      last line: MATCH or MISMATCH.  A stale list: node tools/moments.js <page> */
const fs=require('fs'), path=require('path'), {evalPage}=require('../tools/_evalpage.js'), DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
const P=process.argv.slice(2), pages=P.length?P:['football-coach.html','football-coach-pro.html','basketball-coach.html','basketball-coach-pro.html','hockey-coach-pro.html','soccer-coach.html','baseball-coach-pro.html'];
let bad=0; const ok=(c,m)=>{ if(!c)bad++; console.log((c?'ok   ':'FAIL ')+m) };
for(const p of pages){ const LS={}; global.localStorage={getItem:k=>k in LS?LS[k]:null,setItem:(k,v)=>{LS[k]=String(v)},removeItem:k=>{delete LS[k]}}; const ev=evalPage(path.join(DIST,p)); ev(fs.readFileSync(path.join(__dirname,'..','tools','moments_find.js'),'utf8'));
  const R=JSON.parse(ev(`(function(){ const O={e:MOMENTS.e,now:String(ENGINE_NOW),day:MOMENTS.day.length,set:MOMENTS.set.length,n:0,moved:0,held:0,win:0,noway:0,live:0,liveBad:[],calls:0,lost:0,won:0,html:0,dup:0};
    const seen={}; MOMENTS.day.concat(MOMENTS.set).forEach(r=>{ if(seen[r[3]])O.dup++; seen[r[3]]=1 });
    const ids=MOMENTS.set.map((x,i)=>({k:"s",n:i})).concat(MOMENTS.day.map((x,i)=>({k:"d",n:i})).filter((x,i)=>i%6===0)), by={}; ids.forEach(id=>{ const m=momRow(id); (by[m.me]=by[m.me]||[]).push(m) });
    const rnd=mulberry32(7), int=n=>Math.floor(rnd()*n), store=()=>JSON.stringify(Object.keys(localStorage).length);
    Object.keys(by).forEach(t=>by[t].forEach((m,mi)=>{ MOM={scr:"live",m:m,calls:[]}; if(!mi)newDynasty(t,MOMENTS.w,"You"); const A=momArgs(m), D=momPlayOut(A,m.seed,m.at,null), meH=!m.side; O.n++;
      if((meH?D.h:D.a)!==m.mine||(meH?D.a:D.h)!==m.theirs||(meH?D.fh:D.fa)!==m.alone[0]||(meH?D.fa:D.fh)!==m.alone[1]||(SPORT.id==="football"&&D.left!==m.clk))O.moved++; if(D.v(meH)===0)O.held++;
      let W=null; for(let q=0;q<400&&!W;q++){ const ans=[], z=momPlayOut(A,m.seed,m.at,a=>{ const v=a.opts[int(a.opts.length)][0]; ans.push(v); return v }); if(z.v(meH)===1)W={ans,z} } if(W)O.win++; else O.noway++;
      if(!W||m.id.n%5)return;
      /* the live screen, ticked by hand: once with the winning calls, once left alone */
      [W.ans,null].forEach(ans=>{ O.live++; MOM={id:m.id}; const k0=momKey(m.id), v0=momRead(); momPlayBare(m); let i=0,g=0; while(live&&!live.done&&g++<3000){ if(live.ask){ if(live.drives.length<m.at)O.liveBad.push("asked at "+live.drives.length+" of "+m.at); O.calls++; live.ask.at=0; answerLive(ans?ans[i++]:impactDefault(live.ask.dp)); continue } live.paused=true; liveTick() }
        const r=MOM&&MOM.res, want=ans?W.z:D; if(!r||r.mine!==(meH?want.fh:want.fa)||r.theirs!==(meH?want.fa:want.fh)||r.won!==!!ans)O.liveBad.push(k0+" "+JSON.stringify(r)+" for "+want.fh+"-"+want.fa+" "+(ans||"")); else { ans?O.won++:O.lost++ }
        render(); const h=__nodes.app.innerHTML; if(/You won it\\.|It got away\\./.test(h)&&!/undefined|NaN|null/.test(h))O.html++; else O.liveBad.push("screen "+h.slice(0,200)); if(r&&r.marks.length!==MOM.calls.length)O.liveBad.push("marks"); const s=momShareText(); if(/undefined|NaN/.test(s))O.liveBad.push(s); O.share=s }) }));
    MOM={scr:"menu"}; render(); O.menu=(__nodes.app.innerHTML.match(/class="mrow/g)||[]).length; O.menuBad=/undefined|NaN/.test(__nodes.app.innerHTML); O.kept=momRead(); O.kept=Object.keys(O.kept.won).length;
    momQuit(); O.quit=S.title&&!MOM&&!live; S._slots=[]; render(); O.card=/id="momopen"/.test(__nodes.app.innerHTML); return JSON.stringify(O) })()`)
    .replace(/^/,'')), slots=Object.keys(LS).filter(k=>!/^coach_moment_/.test(k));
  console.log(`-- ${p}: ${R.day} days, ${R.set} in the set, found on engine ${R.e}`);
  ok(R.day>=150&&R.set===20&&!R.dup,`days and set (${R.dup} twice)`); ok(R.e===R.now,`the page's engine is ${R.now}`);
  ok(R.n>=40&&R.moved===0,`${R.n} looked at, ${R.moved} are no longer the game they were`); ok(R.held===R.n,`${R.held} lost if left alone`); ok(R.noway===0,`${R.win} can be won, ${R.noway} could not in 400 goes`);
  ok(R.live>=8&&!R.liveBad.length&&R.won>=4&&R.lost>=4,`${R.live} played on the live screen, ${R.calls} calls: ${R.won} won, ${R.lost} lost as the replay said ${R.liveBad.slice(0,3).join(' | ')}`);
  ok(R.menu===20&&!R.menuBad&&R.html===R.live,`the menu draws ${R.menu}, ${R.html} results drawn`); ok(R.quit&&R.card,'out to the title screen, with its card'); ok(slots.length===0,`nothing written but its own record ${slots.join(' ')}`); if(P.length)console.log(R.share) }
console.log(bad?'MISMATCH '+bad:'MATCH'); process.exit(bad?1:0);
