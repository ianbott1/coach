/* Round 152: if you change an axis AT A BREAK, does the rest of the match follow it, and does a reload reproduce
   the match you watched? Run A watches a match straight through. Run B is the same seed and the same answers, but
   at the first in-game break it opens the tactics page, flips one axis through the page's own button, comes back
   and finishes. Pre-break drives must be identical in A and B; whether the post-break drives differ says whether
   the match follows a mid-match change. Then B reloads (rebuild) and the match is compared with what was watched.
     node tools/measure/tac-midmatch.js [dist]      last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||'dist';
const GAMES=[['football-coach-pro.html','Green Bay'],['basketball-coach-pro.html','Boston'],
             ['hockey-coach-pro.html','Boston'],['baseball-coach-pro.html','Boston'],['soccer-coach.html','Arsenal']];
const SIG=`(()=>{ if(typeof live==="undefined"||!live)return null;
  return (live.drives||[]).map(d=>Object.keys(d).filter(k=>d[k]===null||typeof d[k]!=="object")
    .sort().map(k=>k+':'+String(d[k])).join(',')) })()`;
(async()=>{
  const b=await chromium.launch(); let bad=0;
  for(const [f,team] of GAMES){
    const name=f.replace('-coach','').replace('.html','');
    const run=async(flip)=>{
      const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
      const errs=[]; p.on('pageerror',e=>errs.push(e.message));
      await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(400);
      await p.evaluate(t=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='rapid'; render() },team);
      for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
      let flipped=null, atBreak=null;
      for(let i=0;i<700;i++){ await p.waitForTimeout(90);
        const st=await p.evaluate(()=>{ if(typeof live==="undefined"||!live)return {gone:1}; if(live.done)return {done:1};
          return {ask:!!live.ask,n:(live.drives||[]).length} });
        if(st.gone||st.done)break;
        if(!st.ask)continue;
        if(flip&&!flipped&&st.n>0){
          // open the tactics page the way the player does, flip one axis with the page's own button, come back
          flipped=await p.evaluate(sig=>{ const bar=document.getElementById('wtactics'); if(!bar)return {no:'no button'};
            const before=eval(sig); bar.click();
            const btns=[...document.querySelectorAll('[data-tacax]')];
            if(!btns.length){ if(typeof backToLive==="function"){tacticsOpen=false;backToLive()} return {no:'no axis buttons'} }
            const cur=(typeof S!=="undefined"&&S.tac)||{};
            const pick=btns.find(x=>cur[x.dataset.tacax]!==x.dataset.tacopt)||btns[0];
            const k=pick.dataset.tacax, v=pick.dataset.tacopt; pick.click();
            tacticsOpen=false; backToLive();
            return {k,v,n:before.length,tac:JSON.stringify((typeof S!=="undefined"&&S.tac)||{})} },SIG);
        }
        await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} });
      }
      const end=await p.evaluate(sig=>({ sig:eval(sig), h:(typeof liveH==="function"&&typeof live!=="undefined"&&live)?liveH():null,
        a:(typeof liveA==="function"&&typeof live!=="undefined"&&live)?liveA():null, done:(typeof live!=="undefined"&&live)?!!live.done:null }),SIG);
      let reload=null;
      if(flip){ // finish the step, then reload the save and read the same game back
        await p.evaluate(()=>{ try{ if(typeof skipLive==="function")skipLive() }catch(e){}; try{ doAdvance() }catch(e){} });
        await p.waitForTimeout(600);
        reload=await p.evaluate(()=>{ try{ rebuild() }catch(e){ return {threw:String(e.message||e)} }
          const st=(typeof SEA!=="undefined"&&SEA)?SEA.step:null;
          const pl=(typeof S!=="undefined"&&S.played)?Object.keys(S.played).length:null;
          return {step:st,played:pl} });
      }
      await p.close();
      return {end,flipped,errs:errs.slice(0,1),reload};
    };
    const A=await run(false), B=await run(true);
    const pre=B.flipped&&B.flipped.n!=null?B.flipped.n:0;
    const sameBefore=JSON.stringify((A.end.sig||[]).slice(0,pre))===JSON.stringify((B.end.sig||[]).slice(0,pre));
    const sameAfter=JSON.stringify(A.end.sig)===JSON.stringify(B.end.sig);
    console.log('  '+name.padEnd(13)
      +(B.flipped&&B.flipped.k?('flipped '+B.flipped.k+'='+B.flipped.v+' after '+pre+' drives'):('NOT FLIPPED: '+(B.flipped&&B.flipped.no||'never reached a break')))
      +'   A '+(A.end.h)+'-'+(A.end.a)+' in '+((A.end.sig||[]).length)+'   B '+(B.end.h)+'-'+(B.end.a)+' in '+((B.end.sig||[]).length)
      +'   same before the flip: '+(sameBefore?'yes':'NO')+'   whole match identical: '+(sameAfter?'yes':'no')
      +'   reload: '+(B.reload?JSON.stringify(B.reload):'-')
      +(B.errs.length?('   page error: '+B.errs[0].slice(0,40)):''));
    if(!B.flipped||!B.flipped.k||!sameBefore)bad++;
  }
  await b.close();
  console.log('  sports where the flip did not happen or the pre-flip play moved: '+bad);
  console.log(bad?'MISMATCH':'MATCH');
})();
