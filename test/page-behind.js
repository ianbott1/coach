/* The page never beats the picture (Instinct, round 182: college football's card had the field goal's three points while the picture said 0-0 and "field goal try").
   node test/page-behind.js <page without .html> <team> [ms a frame] [seconds]      DIST=<folder of pages>
   A match in 3D on a stepped clock. Whenever the scoreboard on the page goes up, the picture (which runs behind the play) must already have got to the moment the clip gives the score.
   Last line: MATCH or MISMATCH; no score seen is a MISMATCH. */
const {chromium}=require('playwright'), path=require('path'), D=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
(async()=>{ const [pg,tm]=process.argv.slice(2), FR=+process.argv[4]||33, SEC=+process.argv[5]||900; const b=await chromium.launch({args:['--use-angle=metal']}); const p=await b.newPage({viewport:{width:960,height:900}}); const er=[]; p.on('pageerror',e=>er.push(e.message));
  await p.addInitScript(()=>{ let now=1.8e12, id=1; const Q=new Map(), raf=new Map(), t0=now, RD=Date; class D extends RD{ constructor(...a){ if(a.length)super(...a); else super(now) } static now(){ return now } } window.Date=D; performance.now=()=>now-t0;
    window.setTimeout=(f,ms,...a)=>{ Q.set(++id,{t:now+Math.max(0,+ms||0),f,a}); return id }; window.setInterval=(f,ms,...a)=>{ Q.set(++id,{t:now+Math.max(1,+ms||1),f,a,ev:Math.max(1,+ms||1)}); return id }; window.clearTimeout=window.clearInterval=i=>Q.delete(i);
    window.requestAnimationFrame=f=>{ raf.set(++id,f); return id }; window.cancelAnimationFrame=i=>raf.delete(i); window.requestIdleCallback=f=>window.setTimeout(()=>f({didTimeout:false,timeRemaining:()=>20}),1);
    window.__step=ms=>{ const end=now+ms; for(let n=0;n<4000;n++){ let k=null,v=null; Q.forEach((q,i)=>{ if(q.t<=end&&(!v||q.t<v.t)){ k=i; v=q } }); if(!v)break; now=Math.max(now,v.t); if(v.ev)v.t=now+v.ev; else Q.delete(k); if(typeof v.f==='function')v.f(...v.a) } now=end; const L=[...raf.values()]; raf.clear(); L.forEach(f=>f(now-t0)) };
    try{ localStorage.setItem('coach_view','3d') }catch(e){} });
  await p.goto('file://'+path.join(D,pg+'.html')); await p.evaluate(()=>{ for(let i=0;i<12;i++)__step(33) });
  await p.evaluate(t=>{ window.m3Slow=()=>{}; newDynasty(t,5,'T'); S.watchMode='always'; S.watchSpeed='normal'; S.highlights='full'; S.guide=false; for(let i=0;i<8&&!live;i++)doAdvance(); render();
    const board=()=>[...document.querySelectorAll('.wside .wn')].slice(0,2).map(x=>+x.textContent.trim()).join('-');
    /* when the clip being played gives its score, on the clock */
    const at=(t0,ms,c)=>{ const rv=c.reveal!=null?c.reveal:HL_SPORT.reveal; if(rv==null)return null; for(let u=0;u<=1.0001;u+=0.002){ if((c.life?hlLifeT(c,Math.min(1,u)):u)>=rv)return t0+u*ms } return t0+ms };
    let last=null, exp=null; window.__out=[]; window.__dif=[]; window.__cmp=0; let bug=null; const b0=hlBug; hlBug=function(x,W,H,o){ if(!M3.rec&&o&&o.hs!=null)bug=o; return b0.apply(this,arguments) };
    const look=()=>{ if(!live||live.done)return; const c=HL.cur; if(c&&(c.after||c.scores)&&!(M3.rp))exp={t:at(HL.t0,c.dur,c),k:c.kind,o:c.good!=null?c.good:c.xp,rv:c.reveal,d:c.dur};
      else if(!c&&live.pb&&live.pb.frozen==null&&HL_SPORT.evPB){ const P=hlEvPlan(live,live.pb.d), el=mNow()-live.pb.at, q=P&&P.seg.find(q=>q.k==='clip'&&q.c.after&&el>=q.at-300&&el<q.at+q.ms+900); if(q)exp={t:at(live.pb.at+q.at,q.ms,q.c),k:q.c.kind,d:q.ms} }
      const s=board(); if(last!=null&&s!==last&&s.length>2){ const sum=x=>x.split('-').reduce((a,v)=>a+ +v,0); if(sum(s)>sum(last))__out.push({from:last,to:s,k:exp&&exp.k,late:exp?+(M3.nowT-exp.t/1000).toFixed(2):null,d:exp&&exp.d,rv:exp&&exp.rv,on:m3On()}); exp=null } last=s;
      /* and the page's scoreboard is never ahead of the one in the picture, on every frame both are up (a frame behind gives nothing away) */
      if(bug&&s.length>2&&!M3.rp&&!M3.op&&!live.ask){ __cmp++; const pg=s.split('-').reduce((a,v)=>a+ +v,0), pc=+bug.hs+ +bug.as; if(pg>pc)__dif.push([s,bug.hs+'-'+bug.as,HL.cur?HL.cur.kind:'']) } bug=null };
    window.__run=(k,f)=>{ for(let i=0;i<k&&live&&!live.done;i++){ if(live.ask)answerLive(live.ask.dp.opts[0][0]); __step(f); look() } return !!(live&&!live.done) } },tm);
  const n=Math.round(20000/FR); for(let s=0;s<SEC;s+=20)if(!await p.evaluate(([k,f])=>__run(k,f),[n,FR]))break;
  const O=await p.evaluate(()=>__out); let bad=0; O.forEach(o=>{ const x=o.late!=null&&o.late<-0.05;   /* a basket has no clip to time: there the frames compared are the check */ if(x)bad++; console.log((x?'  FAIL ':'  ok   ')+JSON.stringify(o)) }); const [dif,cmp]=await p.evaluate(()=>[__dif,__cmp]); if(dif.length){ bad++; console.log('  FAIL the page is ahead of the picture on '+dif.length+' frames of '+cmp+': '+JSON.stringify(dif.slice(0,4))) } if(!O.length||!cmp||er.length)bad++;
  console.log((bad?'MISMATCH ':'MATCH ')+pg+' at '+FR+' ms a frame: '+O.length+' scores, '+bad+' faults, '+cmp+' frames compared'+(er.length?', error '+er[0]:'')); await b.close() })()
