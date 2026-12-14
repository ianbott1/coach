/* Round 152: does a substitution made from soccer's squad page DURING a match register? The page builds the act
   id "s"+unit+":"+benchman+":"+outman, e.g. s0:6:0. The engine's own mid-game acts are s1..s5 and app:press,
   app:block, app:wing, app:direct, and setActMidGame takes an id only if actsFor has it or actOk accepts it.
   What registers is live.pm. Run against dist and against the published root build.
     node tools/measure/sc-subreg.js [dir] */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||'dist';
(async()=>{ const b=await chromium.launch(); const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
 await p.goto('file://'+path.resolve(DIST,'soccer-coach.html')); await p.waitForTimeout(400);
 await p.evaluate(()=>{ newDynasty('Arsenal',7,'T'); S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='rapid'; render() });
 for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
 /* OPEN PLAY with a drive behind us: the published build hides the bar at a break, so the button only exists here */
 let ready=false;
 for(let i=0;i<600;i++){ await p.waitForTimeout(80);
   const st=await p.evaluate(()=>!live?{gone:1}:live.done?{done:1}:{ask:!!live.ask,n:(live.drives||[]).length,btn:!!document.getElementById('wtactics')});
   if(st.gone||st.done)break;
   if(st.ask){ await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }); continue }
   if(st.n>0&&st.btn){ ready=true; break } }
 if(!ready){ console.log('  '+DIST+': never found open play with the tactics button'); console.log('MISMATCH'); await b.close(); return }
 const out=await p.evaluate(()=>{ document.getElementById('wtactics').click();
   const on=[...document.querySelectorAll('[data-tacon]')], inn=[...document.querySelectorAll('[data-tacin]')];
   /* units 1..5 only: unit 0 is the goalkeeper and actsFor never offers a change there (soccer 50_game:887),
      so an earlier run of this probe picked 0:0 and called a correct refusal a bug. */
   const units=new Set(inn.map(x=>x.dataset.tacin.split(':')[0]).filter(u=>u!=='0'));
   const o=on.find(x=>units.has(x.dataset.tacon.split(':')[0]));
   if(!o)return {no:'no shared unit in 1..5', bench:inn.map(x=>x.dataset.tacin), pitch:on.map(x=>x.dataset.tacon).slice(0,8)};
   o.click();
   const u=String(scPick.u), i2=inn.find(x=>x.dataset.tacin.split(':')[0]===u);
   if(!i2)return {no:'no bench man in that unit'};
   const before=JSON.stringify(live.pm||[]);
   i2.click();
   const side=live.userIsHome?'home':'away'; function side0(){ return live.userIsHome?'home':'away' }
   const id='s'+u+':'+i2.dataset.tacin.split(':')[1]+':'+o.dataset.tacon.split(':')[1];
   return { swap:id, actOk:(live.eng&&typeof live.eng.actOk==='function')?!!live.eng.actOk(side0(),id):'no actOk',
            engineIds:(live.eng&&live.eng.actsFor)?live.eng.actsFor(side).map(a=>a.id):null,
            pmBefore:before, pmAfter:JSON.stringify(live.pm||[]) } });
 console.log('  '+DIST.padEnd(5)+' tried '+(out.swap||out.no)+'   engine offers '+JSON.stringify(out.engineIds)
   +'   live.pm '+out.pmBefore+' -> '+out.pmAfter);
 await b.close();
 console.log((out.pmAfter&&out.pmAfter!=='[]')?'MATCH':'MISMATCH');
})();
