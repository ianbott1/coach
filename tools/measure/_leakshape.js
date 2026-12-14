const {chromium}=require('playwright'), path=require('path');
const F=process.argv[2]||'soccer-coach.html', TEAM=process.argv[3]||'Arsenal', MODE=process.argv[4]||'goals';
(async()=>{ const b=await chromium.launch(); const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
 await p.goto('file://'+path.resolve('dist',F)); await p.waitForTimeout(400);
 await p.evaluate(([t,m])=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; S.highlights=m; render() },[TEAM,MODE]);   /* NOT rapid: at rapid the highlight does not animate, so no tail is ever shown and the probe sees nothing */
 for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
 let shown=0; const C={frames:0,tail:0,ahead:0,diff:0,goals:0};
 for(let i=0;i<2500;i++){ await p.waitForTimeout(40);
   const st=await p.evaluate(()=>{ if(!live)return {gone:1}; if(live.done)return {done:1};
     /* live.hold is the suspense state: while it is set the player must not be shown more than it holds
        (liveBoxPatch honours it, liveStatsHTML does not read it at all) */
     const hold=live.hold?{h:live.hold.h,a:live.hold.a}:null;
     const bx=document.querySelector('.lsbox');
     const nums=bx?(bx.textContent.match(/\d+/g)||[]).slice(0,12).map(Number):null;
     return {ask:!!live.ask, tail:hold, eng:{h:live.eng.h,a:live.eng.a}, shownH:liveH(), shownA:liveA(),
             panelMax: nums?Math.max.apply(null,nums.concat([0])):null,
             behind: hold?((live.eng.h+live.eng.a)-(hold.h+hold.a)):0 } });
   if(st.gone||st.done)break;
   C.frames++; if(st.tail)C.tail++; if(st.behind>0)C.ahead++;
   if(st.shownH!==st.eng.h||st.shownA!==st.eng.a)C.diff++;
   if(st.eng.h+st.eng.a>C.goals)C.goals=st.eng.h+st.eng.a;
   if(st.tail&&st.behind>0&&shown<2){ shown++;
     const dump=await p.evaluate(()=>{ const bx=document.querySelector('.lsbox'), rows=[...document.querySelectorAll('.lsrow')];
       const A=document.getElementById('app');
       const head=A?A.textContent.replace(/\s+/g,' ').slice(0,150):'NO app';
       return { head,
                box:(bx?bx.textContent:'NO .lsbox').replace(/\s+/g,' ').slice(0,150),
                rows:rows.slice(0,3).map(r=>r.textContent.replace(/\s+/g,' ').slice(0,90)),
                nrows:rows.length } });
     console.log('  held '+st.tail.h+'-'+st.tail.a+'  engine '+st.eng.h+'-'+st.eng.a+'  liveH '+st.shownH+'-'+st.shownA+'  (engine ahead by '+st.behind+')');
     console.log('   box: '+dump.box);
     console.log('   screen: '+dump.head);
   }
   if(st.ask)await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }) }
 console.log('  frames '+C.frames+', with a tail showing '+C.tail+', engine ahead of the shown score '+C.ahead
   +', shown differs from engine '+C.diff+', goals in the match '+C.goals);
 if(!shown)console.log('  never caught a highlight with the engine ahead');
 await b.close(); })();
