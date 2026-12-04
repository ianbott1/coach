/* round 136: does holding one defender per clip remove the jump without making him wander?
   Reports, per seed: the opening 20 frames (hk-clipjoin's own bar), the whole clip, how many
   different men took the pull inside one clip, and how far the held man strays from his own slot.
   node tools/_cliphold.js <dist> <seeds...>  */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2], SEEDS=process.argv.slice(3).map(Number);
(async()=>{ const b=await chromium.launch();
 for(const seed of SEEDS){
  const p=await b.newPage({viewport:{width:1000,height:700}});
  await p.goto('file://'+path.resolve(DIST,'hockey-coach-pro.html')); await p.waitForTimeout(300);
  const R=await p.evaluate(sd=>{ newDynasty('Florida',sd,'T'); S.title=false; S.guide=false; S.highlights='full'; render(); for(let k=0;k<3&&!live;k++)doAdvance();
    let n=0; while(live&&!live.done&&n++<5000){ if(live.ask){ answerLive(live.ask.dp.opts[0][0]); continue } liveTick() }
    const c=document.createElement('canvas'); c.width=1000; c.height=620; const x=c.getContext('2d'); live.done=false;
    const out={eng:(typeof ENGINE_V!=='undefined'?ENGINE_V:(U&&U.engV)||null),clips:0,
      openN:0,openBig:0,openMax:0, allN:0,allBig:0,allMax:0, swap:0, strayMax:0, holdSeen:0, hits:[]};
    const home=(q,h)=>h?[1-q[0],1-q[1]]:q, M=(a,b2)=>Math.hypot((a[0]-b2[0])*60,(a[1]-b2[1])*26);
    live.drives.filter(d=>typeof d.seg==='number'&&d.seg<SEGS).forEach((d,di)=>{ const P=hlEvPlan(live,d); const tot=P.seg.reduce((m,q)=>Math.max(m,q.at+q.ms),0);
      live.pb={d,at:0,ms:tot,frozen:0,h0:d.sh-d.h,a0:d.sa-d.a}; let inClip=null, prevC=null, cf=0, ci=-1, holds=null;
      for(let el=0;el<tot;el+=16){ live.pb.frozen=el; hlEvDraw(x,1000,620); const i=P.seg.findIndex(q=>el<q.at+q.ms+(q.k==="clip"?250:0)), q=P.seg[i<0?P.seg.length-1:i];
        if(q.k!=='clip'){ inClip=null; continue }
        const F=HL_SPORT.frameDbg(); if(!F)continue; const sA=F.home?0:1;
        const cur={}; F.att.forEach((v,j)=>{ if(v)cur[sA+'|'+j]=home(v,F.home) }); F.def.forEach((v,j)=>{ if(v)cur[(1-sA)+'|'+j]=home(v,F.home) });
        if(inClip!==q){ inClip=q; cf=0; prevC=null; ci++; out.clips++; if(holds&&holds.size>1)out.swap++; holds=new Set() }
        if(F.hold!=null&&F.hold>0){ holds.add(F.hold); out.holdSeen++;
          if(F.pre&&F.def[F.hold]){ const st=M(F.def[F.hold],F.pre); if(st>out.strayMax)out.strayMax=st } }
        if(prevC)Object.keys(cur).forEach(k=>{ const o=prevC[k]; if(!o)return;
          const m=M(cur[k],o); out.allN++; if(m>out.allMax)out.allMax=m; if(m>5)out.allBig++;
          if(cf<20){ out.openN++; if(m>out.openMax)out.openMax=m;
            if(m>5){ out.openBig++; if(out.hits.length<8)out.hits.push({drive:di,clip:ci,cf,man:k,m:+m.toFixed(2)}) } } });
        prevC=cur; cf++ }
      if(holds&&holds.size>1)out.swap++ });
    live.done=true; live.pb=null; return out },seed);
  console.log(`${path.basename(DIST)} seed ${seed} (engine ${R.eng}): ${R.clips} clips
    opening 20 frames: ${R.openBig} over 5 m of ${R.openN}, max ${R.openMax.toFixed(2)} m
    whole clip:        ${R.allBig} over 5 m of ${R.allN}, max ${R.allMax.toFixed(2)} m
    clips where the pull changed man: ${R.swap}   (hold seen on ${R.holdSeen} frames)
    held man's largest stray from his own slot: ${R.strayMax.toFixed(2)} m`+(R.hits.length?'\n    '+R.hits.map(h=>JSON.stringify(h)).join('\n    '):''));
  await p.close() }
 await b.close() })();
