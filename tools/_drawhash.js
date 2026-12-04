/* round 136: the proof that old careers draw exactly as they did. golden.js hashes the simulation, not the rink, so it
   cannot see a change inside frame(). This hashes every drawn frame of a whole game (every man's position, every clip
   and every stretch) and prints one digest per seed. Run it on two builds with the same engine forced: the digests must
   match for engines 43 and below. att and def are hashed separately, so an engine-44 run shows whether only the
   defenders moved.    node tools/_drawhash.js <dist> <engine|now> <seeds...>   */
const {chromium}=require('playwright'), path=require('path');
/* resolved, not taken as given: a relative dist makes file:// an invalid URL and the run dies on the first page
   (the same hole phone-shots.js had) */
const DIST=path.resolve(process.argv[2]), TAG=path.basename(DIST), ENG=process.argv[3], SEEDS=process.argv.slice(4).map(Number);
(async()=>{ const b=await chromium.launch();
 for(const seed of SEEDS){
  const p=await b.newPage({viewport:{width:1000,height:700}});
  await p.goto('file://'+path.resolve(DIST,'hockey-coach-pro.html')); await p.waitForTimeout(300);
  const R=await p.evaluate(([sd,eng])=>{ newDynasty('Florida',sd,'T');
    if(eng!=='now'){ U.engV=+eng; ENGINE_V=+eng }
    S.title=false; S.guide=false; S.highlights='full'; render(); for(let k=0;k<3&&!live;k++)doAdvance();
    let n=0; while(live&&!live.done&&n++<5000){ if(live.ask){ answerLive(live.ask.dp.opts[0][0]); continue } liveTick() }
    const c=document.createElement('canvas'); c.width=1000; c.height=620; const x=c.getContext('2d'); live.done=false;
    let hA=2166136261, hD=2166136261, frames=0;
    const put=(h,s)=>{ for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=(h*16777619)>>>0 } return h };
    const enc=v=>v?v.map(q=>q.toFixed(6)).join(','):'-';
    live.drives.filter(d=>typeof d.seg==='number'&&d.seg<SEGS).forEach(d=>{ const P=hlEvPlan(live,d); const tot=P.seg.reduce((m,q)=>Math.max(m,q.at+q.ms),0);
      live.pb={d,at:0,ms:tot,frozen:0,h0:d.sh-d.h,a0:d.sa-d.a};
      for(let el=0;el<tot;el+=16){ live.pb.frozen=el; hlEvDraw(x,1000,620);
        const F=HL_SPORT.frameDbg(); if(!F)continue; frames++;
        hA=put(hA,F.att.map(enc).join(';')+'|'+(F.home?1:0));
        hD=put(hD,F.def.map(enc).join(';')) } });
    live.done=true; live.pb=null;
    return {eng:(typeof ENGINE_V!=='undefined'?ENGINE_V:null),frames,att:hA.toString(16),def:hD.toString(16)} },[seed,ENG]);
  console.log(`${path.basename(DIST)} seed ${seed} engine ${R.eng}: ${R.frames} frames  att ${R.att}  def ${R.def}`);
  await p.close() }
 await b.close() })();
