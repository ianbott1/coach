/* LOOK AT FOOTBALL'S FIELD IN THE WEATHER (round 154)
   Every weather check in this round counts pixels, and a count cannot see WHERE they are: the parent session
   found snow falling on a visible diagonal corridor with every count still green. A football field is a harder
   case than a pitch, because it carries yard numbers and hash marks that have to stay readable.

   This renders the real surface with the real painters and writes it out as PNGs to be looked at, and separately
   measures the one thing about legibility that can be measured: how much contrast is left between the painted
   yard numbers and the grass beside them.
     node tools/measure/fb-wxlook.js [outdir] [dist]                                                             */
const {chromium}=require('playwright'), path=require('path'), fs=require('fs');
const OUT=path.resolve(process.argv[2]||'/private/tmp/claude-501/s/394657860872/scratchpad/wxlook');
const DIST=path.resolve(process.argv[3]||'dist');
fs.mkdirSync(OUT,{recursive:true});
let bad=0, checks=0; const ok=(c,m)=>{ checks++; if(!c){ bad++; console.log('  FAIL '+m) } };

(async()=>{
 const b=await chromium.launch();
 const p=await (await b.newContext({viewport:{width:1000,height:700}})).newPage();
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+path.join(DIST,'football-coach-pro.html')); await p.waitForTimeout(400);
 const R=await p.evaluate(()=>{
   newDynasty('Chicago',7,'T'); S.title=false; S.guide=false; S.highlights='full'; render();
   for(let k=0;k<4&&!live;k++)doAdvance();
   if(!live)return {err:'no live game'};
   let n=0; while(live&&!live.done&&n++<4000){ if(live.ask){ answerLive(live.ask.dp.opts[0][0]); continue } liveTick() }
   const cv=document.createElement('canvas'); cv.width=900; cv.height=414;
   const x=cv.getContext('2d'); HL.cv=cv; HL.x=x;
   const d=(live.drives||[]).find(z=>z.kind==='TD')||(live.drives||[])[0];
   const cl=(HL_SPORT.clips(live,d,'full')||[])[0]||null;
   const real=wxLiveNow;
   const draw=(w,t)=>{ wxLiveNow=()=>w; HL.wxT=0; HLK.key=''; HLK.surf=null; hlDraw(cl,t==null?0.5:t); };
   const W={ none:null, clear:{kind:'clear',sev:1,temp:62,wind:8,mon:9,dome:false},
     rain1:{kind:'rain',sev:1,temp:48,wind:12,mon:9,dome:false}, rain2:{kind:'rain',sev:2,temp:48,wind:12,mon:9,dome:false},
     snow1:{kind:'snow',sev:1,temp:24,wind:9,mon:11,dome:false}, snow2:{kind:'snow',sev:2,temp:24,wind:9,mon:11,dome:false} };

   /* BANDING, the fault a count cannot see: how evenly do the flakes cover the field? Split the canvas into a
      6x4 grid of cells and report how many particles land in each. An even scatter fills every cell to roughly
      the same depth; a diagonal corridor leaves cells empty and piles others up. */
   const band=(w)=>{ const ps=wxFallAt(w,900,414,0.2); const g=new Array(24).fill(0);
     ps.forEach(q=>{ const cx=Math.min(5,Math.max(0,Math.floor((q.x||0)/150))), cy=Math.min(3,Math.max(0,Math.floor((q.y||0)/103.5)));
       g[cy*6+cx]++ });
     const mean=ps.length/24, sd=Math.sqrt(g.reduce((a,v)=>a+(v-mean)*(v-mean),0)/24);
     return {n:ps.length, cells:g, empty:g.filter(v=>v===0).length, cv:mean?Math.round(sd/mean*100)/100:0} };
   /* and over many frames, so one unlucky instant is not mistaken for a corridor */
   const bandT=(w)=>{ const g=new Array(24).fill(0); let tot=0;
     for(let t=0;t<40;t++){ wxFallAt(w,900,414,t*0.2).forEach(q=>{ tot++;
       const cx=Math.min(5,Math.max(0,Math.floor((q.x||0)/150))), cy=Math.min(3,Math.max(0,Math.floor((q.y||0)/103.5)));
       g[cy*6+cx]++ }) }
     const mean=tot/24, sd=Math.sqrt(g.reduce((a,v)=>a+(v-mean)*(v-mean),0)/24);
     return {n:tot, cells:g, empty:g.filter(v=>v===0).length, cv:mean?Math.round(sd/mean*100)/100:0} };

   /* LEGIBILITY: the contrast left between the yard numbers and the grass beside them. Read the clear field
      first to find where the painted marks actually are (the brightest pixels), then measure the same places
      under snow. */
   const px=()=>x.getImageData(0,0,cv.width,cv.height).data;
   const lum=(g,i)=>0.299*g[i]+0.587*g[i+1]+0.114*g[i+2];
   draw(W.none,0.5); const g0=px();
   const marks=[]; for(let i=0;i<g0.length;i+=4){ if(lum(g0,i)>170)marks.push(i) }
   const contrast=(w)=>{ draw(w,0.5); const g=px();
     if(!marks.length)return null;
     let m=0; marks.forEach(i=>m+=lum(g,i)); m/=marks.length;
     /* the grass: a band of pixels not on a mark, sampled across the middle of the field */
     const mk=new Set(marks); let gr=0,c=0;
     for(let i=0;i<g.length;i+=4){ if(!mk.has(i)&&(i/4)%97===0){ gr+=lum(g,i); c++ } }
     gr=c?gr/c:0;
     return {mark:Math.round(m*10)/10, grass:Math.round(gr*10)/10, gap:Math.round((m-gr)*10)/10} };

   /* END ZONE SEPARATION. Looking at the rendered field, the heaviest snow washes a LIGHT-coloured end zone
      into the field while a dark one still reads. Chicago's navy against Carolina's light blue is the test
      case the drawn field handed me. Mean colour of each end zone against the mean colour of the grass. */
   const mean=(g,x0,x1,y0,y1)=>{ let r=0,gg=0,bl=0,c=0;
     for(let yy=y0;yy<y1;yy++)for(let xx=x0;xx<x1;xx++){ const i=(yy*900+xx)*4; r+=g[i]; gg+=g[i+1]; bl+=g[i+2]; c++ }
     return [r/c,gg/c,bl/c] };
   const dist=(a,c)=>Math.round(Math.sqrt((a[0]-c[0])**2+(a[1]-c[1])**2+(a[2]-c[2])**2)*10)/10;
   const zones=(w)=>{ draw(w,0.5); const g=px();
     const L=mean(g,40,80,80,330), Rt=mean(g,820,860,80,330), F=mean(g,160,420,80,330);
     return {dark:dist(L,F), light:dist(Rt,F),
             darkRGB:L.map(v=>Math.round(v)), lightRGB:Rt.map(v=>Math.round(v)), fieldRGB:F.map(v=>Math.round(v))} };

   /* THE SMALL MARKS. The yard numbers survive, but the direction arrows beside them and the hash marks are
      thin. Count how many of the clear field's mark pixels still stand clear of their surroundings. */
   const thin=(w)=>{ draw(w,0.5); const g=px(); let kept=0;
     marks.forEach(i=>{ const here=lum(g,i); const left=lum(g,i-40), right=lum(g,i+40);
       if(here-Math.max(left,right)>18)kept++ });
     return Math.round(kept/marks.length*1000)/10 };

   const out={marks:marks.length, band:{}, bandT:{}, contrast:{}, zones:{}, thin:{}, imgs:{}};
   ['none','clear','rain2','snow1','snow2'].forEach(k=>{ out.zones[k]=zones(W[k]); out.thin[k]=thin(W[k]) });
   ['clear','rain1','rain2','snow1','snow2'].forEach(k=>{ out.band[k]=band(W[k]); out.bandT[k]=bandT(W[k]); });
   ['none','clear','rain2','snow1','snow2'].forEach(k=>{ out.contrast[k]=contrast(W[k]); });
   ['none','rain2','snow1','snow2'].forEach(k=>{ draw(W[k],0.5); out.imgs[k]=cv.toDataURL('image/png') });
   wxLiveNow=real;
   return out });

 if(R.err){ console.log('could not set up: '+R.err); await b.close(); process.exit(1) }
 Object.keys(R.imgs).forEach(k=>{ const f=path.join(OUT,'fb-'+k+'.png');
   fs.writeFileSync(f, Buffer.from(R.imgs[k].split(',')[1],'base64')); console.log('  wrote '+f) });

 console.log(`\npro football field, 900x414, ${R.marks} painted mark pixels found on the clear field`);
 console.log('  COVER, one frame (cv = spread across a 6x4 grid; lower is more even, 0 cells empty is full cover):');
 ['clear','rain1','rain2','snow1','snow2'].forEach(k=>{ const t=R.band[k];
   console.log(`    ${k.padEnd(6)} ${String(t.n).padStart(4)} particles, ${t.empty} empty cells, cv ${t.cv}`) });
 console.log('  COVER, 40 frames:');
 ['rain2','snow1','snow2'].forEach(k=>{ const t=R.bandT[k];
   console.log(`    ${k.padEnd(6)} ${String(t.n).padStart(5)} particles, ${t.empty} empty cells, cv ${t.cv}  cells ${t.cells.join(',')}`) });
 console.log('  LEGIBILITY, luminance of the painted marks against the grass:');
 Object.keys(R.contrast).forEach(k=>{ const c=R.contrast[k]; if(c)
   console.log(`    ${k.padEnd(6)} marks ${c.mark}, grass ${c.grass}, gap ${c.gap}`) });

 console.log('  END ZONE SEPARATION, each end zone against the grass (colour distance, 0 = indistinguishable):');
 Object.keys(R.zones).forEach(k=>{ const z=R.zones[k];
   console.log(`    ${k.padEnd(6)} dark(Chicago) ${String(z.dark).padStart(6)} rgb ${z.darkRGB.join(',').padEnd(12)} light(Carolina) ${String(z.light).padStart(6)} rgb ${z.lightRGB.join(',').padEnd(12)} grass rgb ${z.fieldRGB.join(',')}`) });
 console.log('  THIN MARKS still standing clear of what is beside them (arrows, hash marks):');
 Object.keys(R.thin).forEach(k=>console.log(`    ${k.padEnd(6)} ${R.thin[k]}%`));

 /* the corridor the parent found would show as empty cells and a high spread over many frames */
 ['rain2','snow1','snow2'].forEach(k=>{ const t=R.bandT[k];
   ok(t.empty===0, `${k}: ${t.empty} of 24 cells of the field got no particle at all over 40 frames`);
   ok(t.cv<0.35, `${k}: particles spread unevenly over 40 frames, cv ${t.cv}, which is what a corridor looks like`) });
 const c0=R.contrast.none, cs=R.contrast.snow2;
 ok(cs.gap>0, `heaviest snow leaves the yard numbers DARKER than the grass (gap ${cs.gap})`);
 ok(cs.gap>=c0.gap*0.35, `heaviest snow leaves only ${cs.gap} of the clear field's ${c0.gap} contrast on the yard numbers`);
 ok(!errs.length, 'page errors: '+errs.slice(0,3).join(' | '));
 console.log(bad?`MISMATCH ${checks} checks: the snow covers the field evenly and the yard numbers survive it`
                :`MATCH ${checks} checks: the snow covers the field evenly and the yard numbers survive it`);
 await b.close(); process.exit(bad?1:0) })();
