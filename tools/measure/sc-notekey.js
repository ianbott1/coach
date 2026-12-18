const {chromium}=require('playwright'); const path=require('path');
const DIST=path.resolve(process.env.DIST||'dist');
(async()=>{
  const b=await chromium.launch(); const ctx=await b.newContext(); const p=await ctx.newPage();
  p.on('dialog',d=>d.dismiss());
  await p.goto('file://'+path.resolve(DIST,'soccer-coach.html')); await p.waitForTimeout(500);
  await p.click('#qstart'); await p.waitForTimeout(700);
  const out=await p.evaluate(()=>{
    const n=LEAGUE.text.standingsNote;
    const kind=typeof n;
    const per={};
    ['PL','CH','L1','L2','NL','NN','NS'].forEach(d=>{
      let t='';
      try{ t=(kind==='function')?n([d]):String(n) }catch(e){ t='threw: '+e.message }
      const tier=(typeof DIVS!=='undefined'&&DIVS[d])?DIVS[d].tier:'?';
      per[d]={tier, cl:/Champions League/i.test(t), promo:/promotion/i.test(t), po:/play-offs/i.test(t), rel:/relegation/i.test(t)};
    });
    return {kind, per};
  });
  console.log('    standingsNote is a '+out.kind);
  Object.keys(out.per).forEach(d=>{ const r=out.per[d];
    console.log('      '+d.padEnd(3)+' tier '+r.tier+':  Champions League '+(r.cl?'YES':'no ')
      +'   promotion '+(r.promo?'yes':'no ')+'   play-offs '+(r.po?'yes':'no ')+'   relegation '+(r.rel?'yes':'no')
      +(r.tier>1&&r.cl?'   <<< a tier-'+r.tier+' key naming the Champions League':'')); });
  const bad=Object.keys(out.per).filter(d=>out.per[d].tier>1&&out.per[d].cl);
  console.log('    >>> '+(bad.length?bad.length+' division(s) below tier 1 would print "Champions League": '+bad.join(', ')
    :'no division below tier 1 prints "Champions League"'));
  await b.close();
})().catch(e=>console.log('    threw: '+e.message));
