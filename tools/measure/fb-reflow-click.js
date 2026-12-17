/* Grokbot's second game-breaker: "Twice a click aimed at Game page on the result card landed on Play Week N after
   the hub reflowed, and a game kicked off unasked."
   The hypothesis with a known mechanism in this codebase: the result card comes up in its HALF-REVEAL state
   (`hero half`, which carries neither headline nor paragraph) and fills out on a timer, so the card GROWS and
   everything below it moves. If the advance button (#adv) slides onto the pixel where "Game page" was, a click in
   flight lands on it and a game kicks off.
   Measured, not reasoned: record both rects every 100ms across the reveal and report whether #adv ever comes to
   occupy a point that "Game page" occupied earlier. On-screen rects only (CLAUDE.md: a rect past the viewport is
   not a measurement of clipping, and elementFromPoint is the honest probe). */
const {chromium}=require('playwright'); const path=require('path');
const DIST=path.resolve(process.env.DIST||'dist');
(async()=>{
  const b=await chromium.launch();
  for(const f of ['football-coach-pro.html','football-coach.html']){
    for(const vp of [{width:1280,height:900,n:'desktop'},{width:390,height:844,n:'phone'}]){
      const ctx=await b.newContext({viewport:{width:vp.width,height:vp.height}}); const p=await ctx.newPage();
      const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.dismiss());
      await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(600);
      await p.click('#qstart'); await p.waitForTimeout(800);
      /* play one week so a result card is on the hub */
      await p.evaluate(()=>{ try{ S.watchMode='never' }catch(e){}
        try{ doAdvance() }catch(e){} });
      await p.waitForTimeout(200);
      const series=[];
      for(let t=0;t<22;t++){
        const snap=await p.evaluate(()=>{
          const gp=document.querySelector('[data-gamepage]');
          const ad=document.getElementById('adv')||document.getElementById('adv2');
          const r=e=>{ if(!e)return null; const b=e.getBoundingClientRect();
            if(b.width<1||b.height<1)return null;
            if(b.bottom<0||b.top>innerHeight)return null;          /* off screen is not a measurement */
            return {x:Math.round(b.x),y:Math.round(b.y),w:Math.round(b.width),h:Math.round(b.height)} };
          const hero=document.querySelector('.hero');
          return {gp:r(gp), ad:r(ad), half:hero?hero.className.indexOf('half')>=0:null,
            heroH:hero?Math.round(hero.getBoundingClientRect().height):null};
        });
        series.push(snap); await p.waitForTimeout(100);
      }
      const withGp=series.filter(s=>s.gp), withAd=series.filter(s=>s.ad);
      /* did #adv ever cover a point that Game page covered at an earlier moment? */
      let hit=null;
      for(const a of series){ if(!a.ad)continue;
        for(const g of series){ if(!g.gp)continue;
          const cx=g.gp.x+g.gp.w/2, cy=g.gp.y+g.gp.h/2;
          if(cx>=a.ad.x&&cx<=a.ad.x+a.ad.w&&cy>=a.ad.y&&cy<=a.ad.y+a.ad.h){ hit={g:g.gp,a:a.ad}; break } }
        if(hit)break }
      /* the decisive question: at the pixel where "Game page" ENDS UP, what was there before it appeared?
         elementFromPoint is the honest probe (CLAUDE.md: it returns null off screen, where a rect probe lies). */
      const fin=withGp.length?withGp[withGp.length-1].gp:null;
      let wasThere=null;
      if(fin){
        const cx=fin.x+fin.w/2, cy=fin.y+fin.h/2;
        /* replay: reload, get to the same half-reveal moment, and ask what holds that point */
        const ctx2=await b.newContext({viewport:{width:vp.width,height:vp.height}}); const q=await ctx2.newPage();
        q.on('dialog',d=>d.dismiss());
        await q.goto('file://'+path.resolve(DIST,f)); await q.waitForTimeout(600);
        await q.click('#qstart'); await q.waitForTimeout(800);
        await q.evaluate(()=>{ try{ S.watchMode='never'; doAdvance() }catch(e){} });
        await q.waitForTimeout(150);            /* still in the half reveal */
        wasThere=await q.evaluate(([x,y])=>{
          const e=document.elementFromPoint(x,y); if(!e)return {none:true};
          const btn=e.closest('button');
          const hero=document.querySelector('.hero');
          return {tag:e.tagName, cls:String(e.className||'').slice(0,40),
            button:btn?{id:btn.id||'',txt:(btn.innerText||'').trim().slice(0,22)}:null,
            half:hero?hero.className.indexOf('half')>=0:null};
        },[cx,cy]);
        await ctx2.close();
      }
      const heroHs=[...new Set(series.map(s=>s.heroH).filter(v=>v!=null))];
      const gpYs=[...new Set(withGp.map(s=>s.gp.y))], adYs=[...new Set(withAd.map(s=>s.ad.y))];
      console.log('    '+f.replace('-coach','').replace('.html','').padEnd(14)+vp.n.padEnd(8)
        +' Game page seen '+withGp.length+'/22, advance seen '+withAd.length+'/22');
      console.log('      hero heights over the reveal: '+(heroHs.join(', ')||'no hero')
        +'    Game page tops: '+(gpYs.join(', ')||'-')+'    advance tops: '+(adYs.join(', ')||'-'));
      if(fin&&wasThere)console.log('      at Game page\'s eventual pixel, DURING the half reveal (half: '+wasThere.half+'), the page held: '
        +(wasThere.none?'nothing (off screen)':wasThere.tag+'.'+wasThere.cls
          +(wasThere.button?'   INSIDE BUTTON "'+wasThere.button.txt+'" (id '+wasThere.button.id+')':'   not inside any button')));
      console.log('      '+(hit?'>>> OVERLAP: the advance button came to cover the point Game page held (gp y'+hit.g.y+' -> adv y'+hit.a.y+')'
        :'>>> no overlap: the advance button never covered a point Game page held'));
      if(errs.length)console.log('      page errors: '+errs[0].slice(0,80));
      await ctx.close();
    }
  }
  await b.close();
})().catch(e=>{ console.log('    threw: '+e.message) });
