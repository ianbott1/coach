/* Round 152: does football's `lean` axis change a WATCHED match at all? Per seed: run the same match with no axis
   set, then with lean set before kickoff, and compare the team box and the run/pass split of the plays shown.
     node tools/measure/fb-lean.js [dist] [seeds...] */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||'dist';
const SEEDS=(process.argv.slice(3).length?process.argv.slice(3):['7','11','23']).map(Number);
(async()=>{
  const b=await chromium.launch(); let moved=0;
  for(const seed of SEEDS){
    const run=async(lean)=>{
      const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
      await p.goto('file://'+path.resolve(DIST,'football-coach-pro.html')); await p.waitForTimeout(400);
      await p.evaluate(s=>{ newDynasty('Green Bay',s,'T'); S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='rapid'; render() },seed);
      let set=null;
      if(lean){ set=await p.evaluate(v=>{ tacticsOpen=true; render();
        const bs=[...document.querySelectorAll('[data-tacax]')].filter(x=>x.dataset.tacax==='lean'&&x.dataset.tacopt===v);
        if(!bs.length)return null; bs[0].click(); tacticsOpen=false; render(); return JSON.stringify(S.tac||{}) },lean) }
      for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
      for(let i=0;i<800;i++){ await p.waitForTimeout(80);
        const st=await p.evaluate(()=>!live?{gone:1}:live.done?{done:1}:{ask:!!live.ask});
        if(st.gone||st.done)break;
        if(st.ask)await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }) }
      /* a football drive stores no plays (keys: home,q,start,pts,kind,h,a,n,aggr,note,...), so the axis cannot
         show in the team box, which is built from those summaries. It shows in the MEN's lines, which come from
         the plays the highlight layer makes under FBTAC. Read those. */
      const out=await p.evaluate(()=>{ const D=(live&&live.drives)||[];
        let men=''; try{ men=(typeof hlStatRows==="function")?hlStatRows(true).replace(/<[^>]*>/g,'|'):'' }catch(e){ men='THREW' }
        let run=0,pass=0;
        let box=''; try{ const g=Object.assign({},live.g,{drives:D.slice(),h:liveH(),a:liveA(),hp:liveH(),ap:liveA(),live:true});
          box=(sportBox(g)||'').replace(/<[^>]*>/g,'|') }catch(e){ box='THREW' }
        return {run,pass,box,men,h:liveH(),a:liveA(),drives:D.length} });
      await p.close(); return {out,set};
    };
    const A=await run(null), C=await run('run');
    const same=A.out.box===C.out.box, sameMen=A.out.men===C.out.men;
    if(!sameMen)moved++;
    console.log('  seed '+String(seed).padEnd(4)+' lean set: '+(C.set||'FAILED')
      +'   no axis: '+A.out.h+'-'+A.out.a+' run/pass '+A.out.run+'/'+A.out.pass
      +'   lean=run: '+C.out.h+'-'+C.out.a+' run/pass '+C.out.run+'/'+C.out.pass
      +'   team box '+(same?'identical':'moved')+'   the men\'s lines '+(sameMen?'IDENTICAL':'MOVED')
      +'   (men chars '+(A.out.men||'').length+' vs '+(C.out.men||'').length+')');
  }
  await b.close();
  console.log("  seeds where lean moved the men's lines: "+moved+' of '+SEEDS.length);
  console.log(moved?'MATCH':'MISMATCH');
})();
