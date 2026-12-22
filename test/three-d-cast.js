/* The bears, Pearl and the capybara in the 3D match (22 December 2026). They are there for your calls and on your touchline;
   with the realistic staff room they are not; and a goal, a basket or a home run moves them.
     node test/three-d-cast.js [page team ...]      last line: MATCH or MISMATCH.  Needs a real graphics card. */
const {chromium}=require('playwright'), path=require('path');
const D=path.resolve(process.env.DIST||path.join(__dirname,'..','dist')), A=process.argv.slice(2);
const GAMES=A.length?[[A[0],A[1]]]:[['soccer-coach','Arsenal'],['hockey-coach-pro','Chicago'],['basketball-coach-pro','Boston']];
let bad=0; const ok=(c,m)=>{ console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++ };
async function game(b,pg,team){ const p=await b.newPage({viewport:{width:900,height:900}}), errs=[]; p.on('pageerror',e=>errs.push(e.message)); await p.addInitScript(()=>{ try{ localStorage.getItem('coach_view')||localStorage.setItem('coach_view','3d') }catch(e){} }); await p.goto('file://'+path.join(D,pg+'.html')); await p.waitForTimeout(400);
  const r=await p.evaluate(async t=>{ const W=ms=>new Promise(r=>setTimeout(r,ms)), o={party:0,felt:0,ask:null,real:null,seen:0,frames:0}, cast=m3Cast;
    window.m3Cast=function(){ cast.apply(this,arguments); if(!M3.ask){ o.frames++; if(M3K.L.length)o.seen++; const m=Object.values(M3K.st).reduce((a,q)=>Math.max(a,q.j,q.g),0); if(M3K.L.length||m>0){ if(M3K.joy)o.party++; if(M3K.joy&&m>0.5)o.felt++ } } };
    newDynasty(t,11,'T'); S.watchMode='always'; S.watchSpeed='fast'; S.highlights='key'; S.guide=false; for(let i=0;i<8&&!live;i++)doAdvance(); render(); const t0=Date.now();
    while(Date.now()-t0<45000&&live&&!live.done&&(o.felt<5||o.real==null||o.seen<20)){ await W(60); if(M3.op)m3OpSkip(); if(live.ask){ await W(450); if(M3.ask&&M3K.at>4){ if(o.ask==null)o.ask=M3K.L.length; if(o.real==null){ S.staffReal=true; await W(200); o.real=M3K.L.length; S.staffReal=false } } if(live&&live.ask&&(o.real!=null||!M3.ask||o.ask==null||M3K.at>4))answerLive(live.ask.dp.opts[0][0]) } }
    o.err=M3.err||null; o.ok=M3.ok; return o },team); await p.close();
  ok(r.ask===4,`${pg}: all four are there for a call (${r.ask})`); ok(r.real===0,`${pg}: none with the realistic staff room (${r.real})`); ok(r.seen>=20,`${pg}: they are seen in play (${r.seen} of ${r.frames} pictures)`);
  ok(r.felt>=5,`${pg}: they feel a goal, theirs or the other side's (${r.felt} of ${r.party} pictures of one)`); ok(!r.err&&r.ok!==false&&!errs.length,`${pg}: no errors ${r.err||errs[0]||''}`) }
(async()=>{ const b=await chromium.launch({args:['--use-angle=metal']}); await Promise.all(GAMES.slice(0,2).map(g=>game(b,...g))); for(const g of GAMES.slice(2))await game(b,...g); await b.close(); console.log(bad?'MISMATCH':'MATCH') })();
