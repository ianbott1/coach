/* A swing goes through the ball in one piece (28 December 2026, Ian on the trailer: "not completely fluid at the point of contact it kind of stutters"). In the 3D view, slowed to a picture every four milliseconds round contact, over every ball struck in the
   highlights of a few games:
     clock  the bat moves in every picture from 0.12 s before to 0.12 s after (it stood still for eight and leapt a metre)
     turn   it never turns back on itself
     meet   the ball is within 0.12 m of the bat when it is met
     leave  in the next 0.05 s the ball never drops 0.1 m, nor moves more than 0.6 m, from one picture to the next
     node test/bs-swing.js      DIST=dir      last line: MATCH or MISMATCH. Fails on round 182 in all but the third */
const {chromium}=require('playwright'),path=require('path'),fs=require('fs'); const DIR=path.resolve(process.env.DIST||path.join(__dirname,'..','dist')); let bad=0;
(async()=>{ const src=fs.readFileSync(path.join(__dirname,'..','tools/measure/pair.js'),'utf8'), init=/addInitScript\(\(\)=>\{([\s\S]*?)localStorage\.setItem\('coach_view','3d'\)\}\);/.exec(src)[1], all=[];
 for(const [team,sd] of [['Boston',7],['Seattle',5],['Minnesota',9]]){ const b=await chromium.launch({args:['--use-angle=metal']}), p=await b.newPage({viewport:{width:480,height:360}}); p.on('pageerror',e=>{ bad++; console.log('page error',e.message.slice(0,200)) });
  await p.addInitScript(new Function(init+"localStorage.setItem('coach_view','3d')")); await p.goto('file://'+path.resolve(DIR,'baseball-coach-pro.html'));
  await p.evaluate(([t,s])=>{ for(let i=0;i<12;i++)__step(33); newDynasty(t,+s,'T'); S.title=false; S.guide=false; S.watchMode='always'; S.highlights='key'; S.watchSpeed='normal'; for(let i=0;i<8&&!live;i++)doAdvance(); render();
   window.__W=[]; window.__near=0; const f0=m3Cam; m3Cam=function(w,T,dt,men,bl){ const q=men.find(q=>q.pose==='bat'&&Array.isArray(q.pv)&&q.pv[1]&&!q.ext); __near=q&&q.pv[0]>-0.2&&q.pv[0]<0.16?1:0; const B=M3.bdr; if(q&&B&&Math.abs(B.T-T)<1e-6&&Math.abs(q.pv[0])<0.13){ const h=M3.show.hint&&M3.show.hint.fly, W=__W[__W.length-1], r=[q.pv[0],T,B.h.slice(),B.e.slice(),M3.bst&&M3.bst.p?M3.bst.p.slice():null,h&&h[5]!=null?1:0,M3.lb?-1:1]; if(W&&T-W[W.length-1][1]<0.1&&T>=W[W.length-1][1])W.push(r); else __W.push([r]) } return f0.apply(this,arguments) } },[team,sd]);
  for(let k=0;k<400;k++)if(await p.evaluate(()=>{ for(let i=0;i<120;i++){ __step(__near?4:1000/30); if(live&&live.ask)answerLive(live.ask.dp.opts[0][0]) } return !live||live.done||__W.length>=9 }))break;
  const got=await p.evaluate(()=>__W); all.push(...got.map(w=>({w,team}))); console.log('  '+team+' '+sd+': '+got.length+' swings'); await b.close() }
 const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]), seg=(p,a,b)=>{ let m=9; for(let i=0;i<=20;i++)m=Math.min(m,D(p,a.map((v,j)=>v+(b[j]-v)*i/20))); return m }, G={clock:[0,0],turn:[0,0],meet:[0,0],leave:[0,0]}, worst={clock:0,turn:0,meet:0,leave:0};
 for(const {w} of all){ if(w.length<30||w[0][0]>-0.1||w[w.length-1][0]<0.1)continue; const an=w.map(r=>Math.atan2(r[3][2]-r[2][2],r[3][0]-r[2][0])*r[6]); let still=0, back=0; for(let i=1;i<w.length;i++){ if(D(w[i][3],w[i-1][3])<0.002)still++; let d=an[i]-an[i-1]; d=Math.atan2(Math.sin(d),Math.cos(d)); if(d>0.01)back++ }
  G.clock[1]++; if(!still)G.clock[0]++; worst.clock=Math.max(worst.clock,still); G.turn[1]++; if(!back)G.turn[0]++; worst.turn=Math.max(worst.turn,back);
  if(!w.some(r=>r[5]&&Math.abs(r[0])<0.02))continue; let m=9, lv=0; w.forEach((r,i)=>{ if(!r[4])return; if(Math.abs(r[0])<0.012)m=Math.min(m,seg(r[4],r[2],r[3])); const q=w[i-1]; if(q&&q[4]&&r[0]>0&&r[0]<0.05){ const drop=q[4][1]-r[4][1], j=D(q[4],r[4]); if(drop>0.1||j>0.6)lv++ } }); G.meet[1]++; if(m<0.12)G.meet[0]++; worst.meet=Math.max(worst.meet,+m.toFixed(2)); G.leave[1]++; if(!lv)G.leave[0]++; worst.leave=Math.max(worst.leave,lv) }
 for(const k in G){ const [a,n]=G[k], ok=n>=8&&a>=0.9*n; if(!ok)bad++; console.log(k.padEnd(6),a+' of '+n,'worst',worst[k],ok?'ok':'BAD') }
 console.log(bad?'MISMATCH':'MATCH'); process.exit(bad?1:0) })()
