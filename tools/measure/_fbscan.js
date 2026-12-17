const {chromium}=require('playwright'), path=require('path');
const R='/Users/ianbott/football-coach-new';
(async()=>{ const b=await chromium.launch();
 const p=await (await b.newContext({viewport:{width:1000,height:700}})).newPage();
 await p.goto('file://'+path.resolve(R,'dist','football-coach-pro.html')); await p.waitForTimeout(400);
 const out=await p.evaluate(()=>{
   newDynasty('Chicago',7,'T'); S.title=false; S.guide=false; S.highlights='full'; render();
   for(let k=0;k<4&&!live;k++)doAdvance();
   let n=0; while(live&&!live.done&&n++<4000){ if(live.ask){answerLive(live.ask.dp.opts[0][0]);continue} liveTick() }
   const cv=document.createElement('canvas'); cv.width=900; cv.height=414;
   const x=cv.getContext('2d'); HL.cv=cv; HL.x=x;
   const d=(live.drives||[]).find(z=>z.kind==='TD')||(live.drives||[])[0];
   const cl=(HL_SPORT.clips(live,d,'full')||[])[0]||null;
   const draw=(w)=>{ wxLiveNow=()=>w; HL.wxT=0; HLK.key=''; HLK.surf=null; hlDraw(cl,0.5);
     return x.getImageData(0,0,900,414).data };
   const a=draw(null), s=draw({kind:'snow',sev:2,temp:24,wind:9,mon:11,dome:false});
   /* how far toward white each column moved, on a row of plain grass/end zone with no markings (y=300) */
   /* averaged down a band of rows, and particles dropped: a single column catches flakes, and a flake is a
      100% white pixel that makes any column look fully whitened. Only pixels whose change is modest count. */
   const row=[]; for(let xx=0;xx<900;xx+=10){ let t=0,c=0,b=0;
     for(let yy=120;yy<340;yy++){ const i=(yy*900+xx)*4; const g0=a[i+1], g1=s[i+1];
       if(g0>=250)continue; const w=(g1-g0)/(255-g0);
       if(w>0.90)continue;                         // a flake, not the ground
       t+=w; b+=g0; c++ }
     row.push({x:xx, n:c, base:c?Math.round(b/c):0, alpha:c?Math.round(t/c*100):null}) }
   return row });
 console.log('x     base green   whitening %   (mean of 220 rows, flakes dropped)');
 out.forEach(r=>console.log(String(r.x).padStart(4)+'    '+String(r.base).padStart(3)+'          '+(r.alpha===null?'-':r.alpha+'%')));
 await b.close() })();
