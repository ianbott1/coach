/* The lead: if the game can reach the offseason with a live game still open, the screen is the trap Grokbot
   described (a live game outranks the offseason in the render chain, so #view does not exist and nothing is
   enabled). This asks whether the REAL path can leave `live` set when S.off becomes set.
   Measured by walking a season to its end with watchMode on, so a live game is open at the last step, then
   advancing the way a player does. */
const {chromium}=require('playwright'); const path=require('path');
const DIST=path.resolve(process.env.DIST||'dist');
(async()=>{
  const b=await chromium.launch();
  for(const f of ['basketball-coach.html','basketball-coach-pro.html']){
    const ctx=await b.newContext({viewport:{width:1280,height:900}}); const p=await ctx.newPage();
    const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.dismiss());
    await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(600);
    await p.click('#qstart'); await p.waitForTimeout(900);
    const r=await p.evaluate(()=>{
      try{ S.watchMode='always' }catch(e){}
      let n=0, sawLiveAtOff=false, offOpened=false, liveWhenOff=null;
      while(n++<900){
        try{ doAdvance() }catch(e){ return {err:String(e.message||e),n:n} }
        const haveLive=(typeof live!=="undefined"&&live&&!live.done);
        if(typeof S!=="undefined"&&S&&S.off){ offOpened=true; liveWhenOff=haveLive; break }
        if(typeof SEA!=="undefined"&&SEA&&SEA.phase==='done'){
          /* the player's own route out of a finished season */
          /* stop here and let the PLAYER'S OWN PRESS do it, outside evaluate, so nothing is called by hand */
          return {n:n, atDone:true, hadLive:haveLive, phase:SEA?SEA.phase:null};
          }
        /* leave a live game OPEN: do not tick it to completion */
      }
      return {n:n, atDone:false, offOpened:offOpened, liveWhenOff:liveWhenOff,
        phase:(typeof SEA!=="undefined"&&SEA)?SEA.phase:null};
    });
    let after=null;
    if(r.atDone){
      /* the player's own route: press the advance button the screen offers */
      const btn=await p.$('#adv')||await p.$('#adv2');
      if(btn){ await btn.click().catch(()=>{}); await p.waitForTimeout(900) }
      after=await p.evaluate(()=>({
        off:!!(typeof S!=="undefined"&&S&&S.off),
        liveOpen:!!(typeof live!=="undefined"&&live&&!live.done),
        viewExists:!!document.getElementById('view'),
        enabled:[...document.querySelectorAll('button')].filter(b=>!b.disabled).length,
        text:(document.getElementById('app')||{}).innerText?document.getElementById('app').innerText.replace(/\s+/g,' ').trim().slice(0,90):''}));
      console.log('    '+f.replace('basketball-coach','bb').replace('.html','')+' AFTER THE PLAYER\'S OWN PRESS at phase done'
        +' (a live game was open: '+r.hadLive+'):');
      console.log('      offseason open '+after.off+', live still open '+after.liveOpen+', #view exists '+after.viewExists
        +', enabled buttons '+after.enabled);
      console.log('      the screen reads: "'+after.text+'"');
      await ctx.close(); continue;
    }
    console.log('    '+f.replace('basketball-coach','bb').replace('.html','')+': offseason opened '+r.offOpened
      +', a live game was open when it did: '+r.liveWhenOff
      +', #view exists: '+r.viewExists+'   (phase '+r.phase+', '+r.n+' advances'+(r.err?', '+r.err:'')+')');
    await ctx.close();
  }
  await b.close();
})().catch(e=>{ console.log('    threw: '+e.message) });
