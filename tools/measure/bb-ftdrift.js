/* WHY free throws drift 1.1 points down at engine 60. Two candidates and they need different fixes:
     (a) Jensen. actorRoll (core/20_engine.js:59-65) shifts log-odds and returns the logistic with NO
         mean-preserving correction. At base 0.785 that region is concave, so spread alone pulls E[p] below b
         even when the men are centred. Signature: mean(a-o) about 0, mean(p) below b.
     (b) The reference is wrong. The call passes pool.mean; if the men who actually SHOOT are picked by weight
         and pool.mean is the plain mean, then mean(a-o) is not 0. Hockey turned out to be exactly this.
         Signature: mean(a-o) clearly non-zero.
   Wrapping actorRoll in the page records both. BB.ft identifies the free-throw calls.  */
const {chromium}=require('playwright'), path=require('path');
const N=+(process.argv[2]||200);
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 await pg.goto('file://'+path.resolve('/Users/ianbott/football-coach-new/dist','basketball-coach-pro.html'));
 await pg.waitForTimeout(300);
 const r=await pg.evaluate((N)=>{
   newDynasty('Boston',7,'T'); S.title=false; S.guide=false; S.highlights='none';
   ENGINE_V=60; try{ U.engV=60 }catch(e){}
   if(typeof actorRoll!=='function')return {err:'actorRoll not on the page'};
   const T={n:0,dev:0,p:0,base:0,hi:0};
   const real=actorRoll;
   actorRoll=function(rng,actor,opp,base,w){
     if(Math.abs((+base||0)-BB.ft)<1e-12){
       const a=(actor&&+actor.r), o=(opp&&+opp.r);
       if(a==null||o==null||isNaN(a)||isNaN(o)){} else {
         const bb=Math.max(1e-6,Math.min(1-1e-6,base));
         const z=Math.log(bb/(1-bb))+(a-o)*(w||0), p=1/(1+Math.exp(-z));
         T.n++; T.dev+=(a-o); T.p+=p; T.base+=bb; if(p>0.99)T.hi++;
       }
     }
     return real.apply(this,arguments) };
   let games=0;
   for(let k=0;k<N;k++){
     const h=NAMES[(k*7)%NAMES.length], a=NAMES[(k*13+3)%NAMES.length];
     if(h===a)continue;
     const rng=new RNG(strHash('ftdrift|'+k));
     const ctx=gameCtx(h,a,SEA.year,0,SEA);
     const g=playGame(rng, SEA.elo[h]||1500, SEA.elo[a]||1500, 'balanced','balanced', {ctx:ctx});
     if(g)games++;
   }
   return {engine:ENGINE_V, games:games, ftW:(typeof BB_FT_W!=='undefined'?BB_FT_W:null), ftBase:BB.ft, T:T}; }, N);
 if(r.err){ console.log('    '+r.err) } else {
   const T=r.T;
   console.log('    engine '+r.engine+', '+r.games+' games, BB.ft '+r.ftBase+', BB_FT_W '+r.ftW);
   if(!T.n){ console.log('    no free-throw calls reached actorRoll') } else {
     const dev=T.dev/T.n, mp=T.p/T.n, mb=T.base/T.n;
     console.log('    free-throw rolls through actorRoll: '+T.n);
     console.log('    mean (shooter - reference)        : '+dev.toFixed(3)+'   <- near 0 means Jensen, not the reference');
     console.log('    mean p the engine actually used   : '+mp.toFixed(4));
     console.log('    the base it was meant to average  : '+mb.toFixed(4));
     console.log('    gap                               : '+((mp-mb)*100).toFixed(2)+' points');
     console.log('    correction that would restore it  : '+(mb/mp).toFixed(4)+'   ('+T.hi+' rolls already above 0.99)');
   }
 }
 await b.close(); })();
