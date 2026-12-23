/* Line changes on the fly in the 3D picture, over a whole match: how many skate off and on, how many still swap where they stand,
   and how many men a side has out in each picture (23 December 2026).  node tools/measure/hk-changes.js <dist> [team] */
const {chromium}=require('playwright'), path=require('path'); const [,,D,team='Boston']=process.argv;
(async()=>{ const b=await chromium.launch(), p=await b.newPage(); p.on('pageerror',e=>console.log('ERR',e.message)); await p.goto('file://'+path.resolve(D,'hockey-coach-pro.html'));
  const R=await p.evaluate(t=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; render(); for(let k=0;k<3&&!live;k++)doAdvance(); let n=0; while(live&&!live.done&&n++<5000){ if(live.ask){ answerLive(live.ask.dp.opts[0][0]); continue } liveTick() }
    const c=document.createElement('canvas'); c.width=900; c.height=560; const x=c.getContext('2d'), out={same:0,fly:0,swap:0,men:{},dup:0,pics:0,jump:0,maxJump:0}; M3.rec=true;
    live.drives.filter(d=>typeof d.seg==='number'&&!d.ot&&d.seg<SEGS).forEach(d=>{ let last={}; const N=3000; for(let i=0;i<=N;i++){ M3.men=[]; HL_SPORT.amb(x,900,560,d,i/N); out.pics++; const n={}, seen={};
        M3.men.forEach(m=>{ const f=m.kit.fill||m.kit, id=f+'|'+(m.o&&m.o.num); n[f]=(n[f]||0)+1; if(seen[id])out.dup++; seen[id]=[m.px,m.py]; if(last[id]){ const j=Math.hypot(m.px-last[id][0],m.py-last[id][1])/900*60; if(j>1.2){ out.jump++; const e=(out.ex=out.ex||{}), P=d._hp, ch=(P.chg||[]).find(c=>String(c.o[0])===id.split('|')[1]&&Math.abs(i/N-c.o0)<0.03||String(c.n[0])===id.split('|')[1]&&Math.abs(i/N-c.i1)<0.03); const w=(ch?'chg':'other')+(j>6?'>6m':''); e[w]=(e[w]||0)+1; if(ch&&(out.s=out.s||[]).length<8)out.s.push([d.seg,+(i/N).toFixed(4),id.split('|')[1],+j.toFixed(1),+ch.o0.toFixed(4),+ch.o1.toFixed(4),+ch.i0.toFixed(4),+ch.i1.toFixed(4),+ch.tb.toFixed(4),ch.o[0],ch.n[0],ch.i]) } if(j>out.maxJump)out.maxJump=j } }); last=seen;
        Object.values(n).forEach(v=>out.men[v]=(out.men[v]||0)+1) }
      const q=d._hp&&d._hp.chgN; if(q)['same','fly','swap'].forEach(k=>out[k]+=q[k]) }); M3.rec=false; return out },team);
  console.log(JSON.stringify(R)); await b.close() })();
