/* THE FIELD A PLAYER WITH HIGHLIGHTS OFF LOOKS AT (round 154).
   Core's canvas painters cover the clip surface, but measured on the round 154 build both football pages render
   svg.field and NO canvas when S.highlights is "off", so that field was drawn the same in a blizzard as in sun
   under a line of text saying "Heavy snow". This counts what the markup carries, per sky, with the roof and a
   clear day as the controls.
     node tools/measure/fb-fieldwx.js [dist]                                                                     */
const {chromium}=require('playwright'), path=require('path');
const DIST=path.resolve(process.argv[2]||'dist');
let bad=0, checks=0; const ok=(c,m)=>{ checks++; if(!c){ bad++; console.log('  FAIL '+m) } };
(async()=>{ const b=await chromium.launch();
 for(const [nm,f,club] of [['college football','football-coach.html','Alabama'],['pro football','football-coach-pro.html','Chicago']]){
  const p=await (await b.newContext({viewport:{width:1000,height:700}})).newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(400);
  const r=await p.evaluate(club=>{ newDynasty(club,7,'T'); S.title=false; S.guide=false; S.highlights='off'; render();
    for(let k=0;k<4&&!live;k++)doAdvance();
    if(!live)return {err:'no live game after four advances'};
    let n=0; while(live&&!live.done&&n++<300&&live.drives.length<4){ if(live.ask){answerLive(live.ask.dp.opts[0][0]);continue} liveTick() }
    const real=wxLiveNow, A=()=>document.getElementById('app');
    const look=w=>{ wxLiveNow=()=>w; render(); const a=A();
      const g=a.querySelector('.wxfx');
      return {fx:!!g, parts:g?g.querySelectorAll('.wxp').length:0, tint:g?g.querySelectorAll('rect[opacity]').length:0,
              clipped:!!a.querySelector('[clip-path]'), field:!!a.querySelector('svg.field'), canvas:!!a.querySelector('canvas')} };
    const W={clear:{kind:'clear',sev:1,temp:62,wind:8,dome:false},dome:{kind:'dome',sev:0,temp:70,wind:0,dome:true},
      rain1:{kind:'rain',sev:1,temp:48,wind:12,dome:false},rain2:{kind:'rain',sev:2,temp:48,wind:12,dome:false},
      snow1:{kind:'snow',sev:1,temp:24,wind:9,dome:false},snow2:{kind:'snow',sev:2,temp:24,wind:9,dome:false}};
    const out={none:look(null)}; Object.keys(W).forEach(k=>out[k]=look(W[k]));
    const a=look(W.snow2), bb=look(W.snow2); out.same=JSON.stringify(a)===JSON.stringify(bb);
    const e0=ENGINE_V; ENGINE_V=53; out.old=look(W.snow2); ENGINE_V=e0;
    wxLiveNow=real; render(); return out }, club);
  if(r.err){ ok(false,`${nm}: ${r.err}`); await p.close(); continue }
  console.log(`${nm}: field ${r.rain2.field}, canvas ${r.rain2.canvas}; particles none ${r.none.parts}, clear ${r.clear.parts}, dome ${r.dome.parts}, rain ${r.rain1.parts}/${r.rain2.parts}, snow ${r.snow1.parts}/${r.snow2.parts}, engine 53 ${r.old.parts}`);
  ok(r.rain2.field&&!r.rain2.canvas, `${nm}: this is not the highlights-off screen (field ${r.rain2.field}, canvas ${r.rain2.canvas})`);
  ok(r.none.parts===0&&!r.none.fx, `${nm}: no weather at all still drew ${r.none.parts} particles`);
  ok(r.clear.parts===0&&!r.clear.fx, `${nm}: a clear day drew ${r.clear.parts} particles`);
  ok(r.dome.parts===0&&!r.dome.fx, `${nm}: a game under the roof drew ${r.dome.parts} particles`);
  ok(r.old.parts===0&&!r.old.fx, `${nm}: forced to engine 53 it drew ${r.old.parts} particles`);
  ok(r.rain1.parts>0&&r.snow1.parts>0, `${nm}: rain drew ${r.rain1.parts} and snow ${r.snow1.parts}`);
  ok(r.rain2.parts>=r.rain1.parts*1.8, `${nm}: heavy rain drew ${r.rain2.parts} against light rain's ${r.rain1.parts}`);
  ok(r.snow2.parts>=r.snow1.parts*1.8, `${nm}: heavy snow drew ${r.snow2.parts} against light snow's ${r.snow1.parts}`);
  ok(r.rain2.tint>0, `${nm}: the sky's colour was not laid on the field (${r.rain2.tint} tint rects)`);
  ok(r.rain2.clipped, `${nm}: the layer is not clipped to the playing area, so the sky tints the page around it`);
  ok(r.same, `${nm}: the same match drew a different field the second time`);
  ok(!errs.length, `${nm}: page errors: ${errs[0]}`);
  await p.close(); }
 await b.close();
 console.log(`${bad?'MISMATCH':'MATCH'} ${checks} checks: the highlights-off field takes the sky too, and the roof draws nothing`);
 process.exit(bad?1:0); })().catch(e=>{console.error('ERR',e.message);process.exit(1)});
