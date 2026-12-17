/* CAN YOU SEE THE WEATHER ON A FOOTBALL FIELD? (round 154)
   Ian, 14 December: "do the fields look different now when it is raining, snowing etc?" Round 153's weather was
   three lines of text and an effect on play. Round 154 paints it on the surface every sport's clips are drawn on
   (core 97_highlights.js:252, wxPaintTint and wxPaintFall). This measures the two FOOTBALL pages, which that work
   covered but did not measure, by counting the canvas pixels that actually change.

   The control is the roof. A game under one must draw byte for byte what a game with no weather at all draws,
   and so must a clear day, and so must any career below engine 54.

     node tools/measure/fb-weather.js [dist]                                                                     */
const {chromium}=require('playwright'), path=require('path');
const DIST=path.resolve(process.argv[2]||'dist');
const PAGES=[['college football','football-coach.html','Alabama'],['pro football','football-coach-pro.html','Chicago']];
let bad=0, checks=0;
const ok=(c,m)=>{ checks++; if(!c){ bad++; console.log('  FAIL '+m) } };

(async()=>{
 const b=await chromium.launch();
 for(const [name,file,club] of PAGES){
  const p=await (await b.newContext({viewport:{width:1000,height:700}})).newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+path.resolve(DIST,file)); await p.waitForTimeout(400);
  const R=await p.evaluate(club=>{
    newDynasty(club,7,'T'); S.title=false; S.guide=false; S.highlights='full'; render();
    for(let k=0;k<4&&!live;k++)doAdvance();
    if(!live)return {err:'no live game after four advances'};
    /* play it out so there are clips to draw, then draw them into a canvas of our own, exactly as hlDraw does */
    let n=0; while(live&&!live.done&&n++<4000){ if(live.ask){ answerLive(live.ask.dp.opts[0][0]); continue } liveTick() }
    const cv=document.createElement('canvas'); cv.width=900; cv.height=414;
    const x=cv.getContext('2d'); HL.cv=cv; HL.x=x;
    const d=(live.drives||[]).find(z=>z.kind==='TD')||(live.drives||[])[0];
    const cl=(HL_SPORT.clips(live,d,'full')||[])[0]||null;
    const px=()=>{ const g=x.getImageData(0,0,cv.width,cv.height).data; let h=2166136261;
      for(let i=0;i<g.length;i+=4){ h^=g[i]+g[i+1]*7+g[i+2]*13; h=(h*16777619)>>>0 } return h.toString(16) };
    const raw=()=>Array.from(x.getImageData(0,0,cv.width,cv.height).data);
    const diff=(a,c)=>{ let n=0; for(let i=0;i<a.length;i+=4) if(a[i]!==c[i]||a[i+1]!==c[i+1]||a[i+2]!==c[i+2])n++; return n };
    /* The count of CHANGED pixels saturates: the tint covers the whole canvas, so severity 1 and severity 2 both
       move nearly every pixel (358,097 against 363,415 of 372,600 in the first run, which says nothing). The
       weight of the change is what a player sees, so severity is measured as the mean distance per pixel. */
    const mag=(a,c)=>{ let t=0; for(let i=0;i<a.length;i+=4) t+=Math.abs(a[i]-c[i])+Math.abs(a[i+1]-c[i+1])+Math.abs(a[i+2]-c[i+2]);
      return Math.round(t/(a.length/4)*100)/100 };
    const real=wxLiveNow;
    const draw=(w,t)=>{ wxLiveNow=()=>w; HL.wxT=0; HLK.key=''; HLK.surf=null; hlDraw(cl,t==null?0.5:t); return raw() };
    const W={ none:null, dome:{kind:'dome',sev:0,temp:70,wind:0,mon:0,dome:true},
      clear:{kind:'clear',sev:1,temp:62,wind:8,mon:9,dome:false},
      rain1:{kind:'rain',sev:1,temp:48,wind:12,mon:9,dome:false}, rain2:{kind:'rain',sev:2,temp:48,wind:12,mon:9,dome:false},
      snow1:{kind:'snow',sev:1,temp:24,wind:9,mon:11,dome:false}, snow2:{kind:'snow',sev:2,temp:24,wind:9,mon:11,dome:false},
      heat:{kind:'heat',sev:2,temp:99,wind:5,mon:6,dome:false}, cold:{kind:'cold',sev:2,temp:6,wind:7,mon:0,dome:false} };
    const base=draw(W.none,0.5), out={}, hash={};
    const wt={}; Object.keys(W).forEach(k=>{ const g=draw(W[k],0.5); out[k]=diff(base,g); wt[k]=mag(base,g) });
    /* the same frame twice, and a snowy frame drawn straight after one, which is what the cached surface risks */
    const s1=draw(W.snow2,0.5), s2=draw(W.snow2,0.5);
    const sameTwice=diff(s1,s2)===0;
    draw(W.snow2,0.5); const domeAfterSnow=diff(base,draw(W.dome,0.5));
    /* consecutive frames must differ: it has to FALL */
    const f1=draw(W.rain2,0.30), f2=draw(W.rain2,0.60);
    const moves=diff(f1,f2);
    /* how many particles each severity places, from the engine's own generator */
    const n1=wxFallAt(W.rain1,900,414,0.2).length, n2=wxFallAt(W.rain2,900,414,0.2).length;
    const sn1=wxFallAt(W.snow1,900,414,0.2).length, sn2=wxFallAt(W.snow2,900,414,0.2).length;
    /* engine 53: nothing at all */
    const e0=ENGINE_V; ENGINE_V=53; const old=diff(base,draw(W.snow2,0.5)); ENGINE_V=e0;
    /* and the real career: how many of the season's fixtures have weather to see */
    const kinds={}; let dome=0;
    (SEA.weeks||[]).forEach((w,i)=>(w.games||[]).forEach(g=>{ const at=(g.neutral&&g.site)?g.site:g.home;
      const v=wxFor(at,g.away,SEA.year,i); if(!v)return; if(v.dome)dome++; kinds[v.kind]=(kinds[v.kind]||0)+1 }));
    wxLiveNow=real;
    return {out,wt,sameTwice,domeAfterSnow,moves,n1,n2,sn1,sn2,old,kinds,dome,eng:ENGINE_V,
            px:cv.width*cv.height, clip:cl?cl.kind:null, drives:(live.drives||[]).length};
  }, club);
  if(R.err){ ok(false,`${name}: ${R.err}`); await p.close(); continue }
  const O=R.out;
  console.log(`${name}: engine ${R.eng}, ${R.drives} drives, clip "${R.clip}", ${R.px} pixels on the canvas`);
  console.log(`  pixels changed against no weather at all: `+Object.keys(O).map(k=>`${k} ${O[k]}`).join(', '));
  console.log(`  weight of the change per pixel (0-765): `+Object.keys(R.wt).map(k=>`${k} ${R.wt[k]}`).join(', '));
  console.log(`  particles placed: rain ${R.n1} -> ${R.n2}, snow ${R.sn1} -> ${R.sn2} (severity 1 -> 2)`);
  console.log(`  season's fixtures by sky: ${JSON.stringify(R.kinds)}; under a roof ${R.dome}`);
  ok(O.none===0, `${name}: the baseline differed from itself (${O.none})`);
  ok(O.dome===0, `${name}: a game under the roof changed ${O.dome} pixels, and must change none`);
  ok(O.clear===0, `${name}: a clear day changed ${O.clear} pixels, and must change none`);
  ok(R.domeAfterSnow===0, `${name}: a dome drawn straight after a snow game kept ${R.domeAfterSnow} pixels of the snow`);
  ok(R.old===0, `${name}: forced to engine 53 the weather still painted ${R.old} pixels`);
  ok(O.rain1>2000, `${name}: rain at severity 1 changed only ${O.rain1} pixels`);
  ok(O.snow1>2000, `${name}: snow at severity 1 changed only ${O.snow1} pixels`);
  ok(R.wt.rain2>R.wt.rain1*1.3, `${name}: heavy rain weighs ${R.wt.rain2} a pixel against light rain's ${R.wt.rain1}, not plainly heavier`);
  ok(R.wt.snow2>R.wt.snow1*1.3, `${name}: heavy snow weighs ${R.wt.snow2} a pixel against light snow's ${R.wt.snow1}, not plainly heavier`);
  ok(R.n2>=R.n1*1.8&&R.sn2>=R.sn1*1.8, `${name}: severity 2 places ${R.n2}/${R.sn2} particles against ${R.n1}/${R.sn1}`);
  ok(O.heat>0&&O.cold>0, `${name}: heat changed ${O.heat} pixels and cold ${O.cold}, and both should tint the field`);
  ok(R.sameTwice, `${name}: the same frame of the same match drew differently the second time`);
  ok(R.moves>500, `${name}: two frames of heavy rain differ by only ${R.moves} pixels, so nothing is falling`);
  ok((R.kinds.rain||0)+(R.kinds.snow||0)>0, `${name}: not one fixture of the season had precipitation to see`);
  ok(!errs.length, `${name}: page errors: ${errs[0]}`);
  await p.close();
 }
 await b.close();
 console.log(`${bad?'MISMATCH':'MATCH'} ${checks} checks over the two footballs: the field takes the sky's colour, the roof is the control`);
 process.exit(bad?1:0);
})().catch(e=>{console.error('ERR',e.message);process.exit(1)});
