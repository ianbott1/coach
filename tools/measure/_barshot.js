/* Round 152: the men's lines now sit inside the stats panel, which is open through a match. At a break, does the
   LAST row clear the action bar? A rect probe cannot answer that honestly (CLAUDE.md), so this takes the picture.
     node tools/measure/_barshot.js <width> <out.png> [file] [team] */
const {chromium}=require('playwright'), path=require('path');
const W=+(process.argv[2]||390), OUT=process.argv[3]||'/tmp/shot.png', F=process.argv[4]||'football-coach-pro.html', T=process.argv[5]||'Green Bay';
(async()=>{ const b=await chromium.launch();
 const p=await (await b.newContext({viewport:{width:W,height:W<500?844:900}})).newPage();
 await p.goto('file://'+path.resolve(process.env.DIST||'dist',F)); await p.waitForTimeout(400);
 await p.evaluate(t=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='rapid'; render() },T);
 for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
 let at=null;
 for(let i=0;i<900;i++){ await p.waitForTimeout(80);
   const st=await p.evaluate(()=>!live?{gone:1}:live.done?{done:1}:{ask:!!live.ask,n:(live.drives||[]).length});
   if(st.gone||st.done)break;
   if(st.ask&&st.n>0){ at=st; break }
   if(st.ask)await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }) }
 if(!at){ console.log('  no break reached'); await b.close(); return }
 /* scroll the page itself to the very bottom: scrollIntoView did nothing here, and the round already had one
    fault where the men's block was laid out BEYOND the document's scroll height and could not be reached. */
 await p.evaluate(()=>{ window.scrollTo(0,document.documentElement.scrollHeight) });
 await p.waitForTimeout(400);
 const geo=await p.evaluate(()=>{ const rows=[...document.querySelectorAll('.lsrow')];
   const last=rows[rows.length-1]; const bar=document.querySelector('.actbar')||document.querySelector('.bar')||document.querySelector('[class*=act]');
   const rr=last?last.getBoundingClientRect():null, br=bar?bar.getBoundingClientRect():null;
   /* the action bar is whatever is fixed or sticky at the foot of the screen, found by what it computes to */
   const fixed=[...document.querySelectorAll('body *')].filter(e=>{ const c=getComputedStyle(e);
     if(c.position!=='fixed'&&c.position!=='sticky')return false; const r=e.getBoundingClientRect();
     return r.height>0&&r.bottom>innerHeight-4 });
   const f=fixed.sort((x,y)=>x.getBoundingClientRect().top-y.getBoundingClientRect().top)[0];
   const fr=f?f.getBoundingClientRect():null;
   /* how far the panel sits from the page's own content column: the drive chart is the column's own width */
   const pan=document.querySelector('details.livestats'), col=document.querySelector('.drivechart,.dchart,.card,main>*');
   const pr=pan?pan.getBoundingClientRect():null, cr=col?col.getBoundingClientRect():null;
   return { panL:pr?Math.round(pr.left):null, panR:pr?Math.round(pr.right):null,
            colL:cr?Math.round(cr.left):null, colR:cr?Math.round(cr.right):null,
            rows:rows.length, lastBottom:rr?Math.round(rr.bottom):null,
            barTop:fr?Math.round(fr.top):null, barClass:f?(f.className||f.tagName):null,
            scrollY:Math.round(scrollY), docH:Math.round(document.documentElement.scrollHeight), vh:innerHeight,
            clears: (rr&&fr)?(rr.bottom<=fr.top+1):(rr?rr.bottom<=innerHeight+1:null) } });
 await p.screenshot({path:OUT, fullPage:false});
 console.log('  '+W+'px  rows '+geo.rows+'  last row bottom '+geo.lastBottom+'  bar top '+geo.barTop+'  viewport '+geo.vh+'  scrollY '+geo.scrollY+'/'+geo.docH+'  bar '+(geo.barClass||'none')+'  last row clears it: '+geo.clears+'   panel '+geo.panL+'-'+geo.panR+' vs column '+geo.colL+'-'+geo.colR);
 await b.close(); })();
