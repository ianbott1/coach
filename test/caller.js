/* The commentator never knows more than the picture (23 December 2026). Plays a stretch of a watched match in five sports on a clock of
   its own, writes down every word DRAWN on the match picture and everything he says, and requires: no name he has not just been shown, no
   result (goal, basket, save, touchdown, out) before its words or the new score are in the picture, no two calls at once, nothing at a fast
   speed, nothing with commentary off, and that he talks a sensible amount.   node test/caller.js [dist] [seconds 240] [only sport]   OUT=file writes what he said */
const {chromium}=require('playwright'), path=require('path'), fs=require('fs');
const DIST=path.resolve(process.argv[2]||process.env.DIST||path.join(__dirname,'..','dist')), SEC=+(process.argv[3]||240), ONLY=process.argv[4], VIEW=process.env.VIEW||'flat';
const G=[['basketball-coach-pro','Boston','basketball'],['hockey-coach-pro','Boston','hockey'],['soccer-coach','Burnley','soccer'],['football-coach-pro','Dallas','football'],['baseball-coach-pro','Boston','baseball']].filter(g=>!ONLY||g[2]===ONLY);
/* what must already be in the picture for each kind of result */
const RES={basketball:{made3:/from three!/,made2:/: two/,dunk:/: two/,and1:/and one/i,miss:/No good/,steal:/Steal/,block:/Block/,ftg:/: good/,ftm:/no good/},hockey:{goal:/GOAL/,save:/denied|stopped|saved|finds it|seals/i,bigsave:/robbed|stoned|stopped by/i,glove:/gloved/,wide:/wide/,post:/post/},
 soccer:{goal:/GOAL/,save:/Saved/i,bar:/bar/i,post:/post/i,wide:/wide/i,over:/over the bar/i,pena:/PENALTY/},football:{td:/TOUCHDOWN/,int:/INTERCEPTED/,fgg:/GOOD/,fgn:/NO GOOD|WIDE/,sack:/sacked/,cat:/ to .*yard/,catbig:/ to .*yard/,inc:/Incomplete/,fd:/FIRST DOWN/},baseball:{hr:/home run/i,one:/single/i,dbl:/double/i,tpl:/triple/i,k:/strike(out| ?three)/i,kc:/strike ?three/i,gr:/grounds out/,fly:/flies out/,dp:/double play/i,sb:/Stolen base/,cs:/Caught stealing/}};
let fail=0;
(async()=>{ const b=await chromium.launch({args:['--use-angle=metal']}); const all={};
 for(const [pg,team,sp] of G){ const p=await b.newPage({viewport:{width:960,height:900}}), errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(v=>{ let now=1.8e12, id=1; const Q=new Map(), raf=new Map(), t0=now, RD=Date; class D extends RD{ constructor(...a){ if(a.length)super(...a); else super(now) } static now(){ return now } } window.Date=D; performance.now=()=>now-t0;
    window.setTimeout=(f,ms,...a)=>{ Q.set(++id,{t:now+Math.max(0,+ms||0),f,a}); return id }; window.setInterval=(f,ms,...a)=>{ Q.set(++id,{t:now+Math.max(1,+ms||1),f,a,ev:Math.max(1,+ms||1)}); return id }; window.clearTimeout=window.clearInterval=i=>Q.delete(i);
    window.requestAnimationFrame=f=>{ raf.set(++id,f); return id }; window.cancelAnimationFrame=i=>raf.delete(i); window.requestIdleCallback=f=>window.setTimeout(()=>f({didTimeout:false,timeRemaining:()=>10}),1);
    window.__step=ms=>{ const end=now+ms; for(let n=0;n<4000;n++){ let k=null,w=null; Q.forEach((q,i)=>{ if(q.t<=end&&(!w||q.t<w.t)){ k=i; w=q } }); if(!w)break; now=Math.max(now,w.t); if(w.ev)w.t=now+w.ev; else Q.delete(k); if(typeof w.f==='function')w.f(...w.a) } now=end; const R=[...raf.values()]; raf.clear(); R.forEach(f=>f(now-t0)) };
    const D0=window.__drawn=new Map(), ft=CanvasRenderingContext2D.prototype.fillText; window.__D=[]; CanvasRenderingContext2D.prototype.fillText=function(s){ s=String(s); const l=D0.get(s); if(this.canvas.isConnected||v==='3d'){ if(l==null||now-l>400)window.__D.push([now,s]); D0.set(s,now) } return ft.apply(this,arguments) };
    try{ localStorage.setItem('coach_view',v) }catch(e){} },VIEW);
  await p.goto('file://'+path.join(DIST,pg+'.html'));
  await p.evaluate(([t,dur])=>{ for(let i=0;i<12;i++)__step(33); newDynasty(t,11,'T'); S.watchMode='always'; S.watchSpeed='normal'; S.highlights='full'; S.guide=false; S.sound=true; VOX.dur=dur; VOX.log=[]; for(let i=0;i<8&&!live;i++)doAdvance(); render() },[team,process.env.DUR?JSON.parse(fs.readFileSync(process.env.DUR)):{}]);
  const run=n=>p.evaluate(n=>{ for(let j=0;j<n*30&&live&&!live.done;j++){ if(live.ask)answerLive(live.ask.dp.opts[0][0]); __step(1000/30) } return VOX.log.length },n);
  for(let i=0;i<SEC;i+=5)await run(5);
  const R=await p.evaluate(()=>({L:VOX.log,D:__D,err:VOX.err||'',n:[...new Set(Object.values(SEA.roster).flat().filter(Boolean).map(q=>voxSur(q.n.split(' ').slice(1).join(' '))))].length})), n0=R.L.length;
  await p.evaluate(()=>{ S.watchSpeed='fast' }); const f=await run(15); await p.evaluate(()=>{ S.watchSpeed='normal'; S.voice=false; S.caller=false }); await run(1); const m0=await p.evaluate(()=>VOX.log.length), off=await run(15);
  const bad=[], say=R.L; let names=0, res=0, over=0, talk=0; say.forEach(([t,e,ks,d,kinds],i)=>{ talk+=d; const nx=say[i+1]; if(nx&&nx[0]<t+d-1&&nx[1]<=e)over++;
    const show=(kinds||[]).some(k=>/^(open|watch|half|halfl|best|fin|final|star|draw|box|ref)$/.test(k)); /* the show names men off the line-ups before the start, and off the scores once they are in */ const seen=(w,back)=>R.D.some(q=>q[0]<=t&&q[0]>t-back&&q[1].includes(w))||false; ks.filter(k=>!show&&k[0]==='~'&&k[1]+k[2]!=='t|').forEach(k=>{ names++; if(!seen(k.slice(1),9000))bad.push(`name ${k.slice(1)} at ${t-1.8e12}`) });
    (kinds||[]).forEach(k=>{ const r=RES[sp][k]; if(!r)return; res++; if(!R.D.some(q=>q[0]<=t&&q[0]>t-6000&&r.test(q[1])))bad.push(`${k} before its words at ${t-1.8e12}`) }) });
  const ok=!bad.length&&!over&&!errs.length&&!R.err&&names>5&&res>(sp==='soccer'?0:2)&&f-n0<=1&&off===m0&&talk/SEC/1000<0.75&&talk/SEC/1000>0.08; if(!ok)fail++;
  console.log(`${ok?'ok  ':'FAIL'} ${sp}: ${n0} calls in ${SEC} s, talking ${Math.round(talk/SEC/10)}% of it, ${names} names and ${res} results checked, ${bad.length} early or unseen, ${over} over each other, fast ${f-n0}, off ${off-m0}${R.err?' ERR '+R.err.slice(0,200):''}${errs[0]?' PAGE '+errs[0]:''} ${bad.slice(0,3).join('; ')}`); all[sp]={say,D:R.D}; await p.close() }
 if(process.env.OUT)fs.writeFileSync(process.env.OUT,JSON.stringify(all)); await b.close(); console.log(fail?'MISMATCH':'MATCH'); process.exit(fail?1:0) })();
