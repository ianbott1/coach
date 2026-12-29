/* The summer's three meetings (core 94_meetings) at 390px, one shot each, and the page they lead to; and for each: does
   it scroll sideways, how high is the lowest button, is anything cut off at the end of the page.
     DIST=dist node test/summer-meetings-phone.js [lg ...]     shots in dist/phone-meet */
const path=require('path'),fs=require('fs'); const {chromium,devices}=require('playwright');
const DIST=path.resolve(process.env.DIST||'dist'), OUT=path.join(__dirname,'..','dist','phone-meet');
const G={nfl:['football-coach-pro.html','Kansas City'],cfb:['football-coach.html','Alabama'],nba:['basketball-coach-pro.html','Boston'],ncaab:['basketball-coach.html','Duke'],
  nhl:['hockey-coach-pro.html','Boston'],epl:['soccer-coach.html','Arsenal'],mlb:['baseball-coach-pro.html','Seattle']};
(async()=>{ fs.mkdirSync(OUT,{recursive:true}); const b=await chromium.launch(); let n=0,bad=0;
  const want=process.argv.slice(2).filter(x=>G[x]);
  for(const lg of (want.length?want:Object.keys(G))){ const ctx=await b.newContext({...devices['iPhone 13']}), p=await ctx.newPage(), errs=[]; p.on('pageerror',e=>errs.push(String(e.message).slice(0,120)));
    await p.goto('file://'+path.join(DIST,G[lg][0])); await p.waitForFunction(()=>typeof newDynasty==='function',{timeout:60000});
    const ok=await p.evaluate(t=>{ newDynasty(t,5,'T'); S.watchMode='never'; S.guide=false; let g=0; while(!S.off&&g++<900)simAdvance(); render(); return !!S.off&&mtOn() },G[lg][1]);
    if(!ok){ console.log(lg+': no meeting came up'); bad++; await ctx.close(); continue }
    for(let i=0;i<5&&await p.evaluate(()=>mtOn());i++){ await p.waitForTimeout(1800); const f=path.join(OUT,`${lg}-${i+1}.png`); await p.screenshot({path:f,fullPage:true}); n++;
      const m=await p.evaluate(()=>{ const r=[...document.querySelectorAll('.mtg button')].map(x=>x.getBoundingClientRect()), foot=document.querySelector('.mtfoot').getBoundingClientRect();
        return {kind:document.querySelector('.mtkick').textContent,sideways:document.documentElement.scrollWidth-innerWidth,low:Math.round(Math.min(...r.map(x=>x.height))),buttons:r.length,wide:Math.round(Math.max(...r.map(x=>x.right))),lastButton:Math.round(Math.max(...r.map(x=>x.bottom))+scrollY),screen:innerHeight,bar:[...document.querySelectorAll('.actionbar')].filter(x=>x.offsetHeight).length,face:!!document.querySelector('.mtface svg,.hcface svg'),aide:document.querySelectorAll('.mtaface>*').length} });
      if(m.sideways>0||m.low<44||m.wide>390||m.bar||!m.face)bad++; console.log(lg,JSON.stringify(m));
      /* his name opens his page, and the bar under it brings you back */
      const back=await p.evaluate(()=>{ const x=document.querySelector('.hcname [data-player],.mtname [data-player]'); if(!x)return 'no link'; x.click(); const l=(document.getElementById('adv')||{}).textContent||'', y=SEA.year; if(document.querySelector('.mtg'))return 'the page did not open'; document.getElementById('adv').click(); return mtOn()&&document.querySelector('.mtg')&&SEA.year===y&&/choice|meeting/i.test(l)?'':'bar said '+l });
      if(back){ console.log(`  ${lg}: ${back}`); bad++ }
      /* a real tap on the choice that is not standing; a second tap at once must not answer the next meeting */
      const at0=await p.evaluate(()=>S.off.meet.at), box=await p.evaluate(()=>{ const x=[...document.querySelectorAll('.mtopt')].find(q=>!q.querySelector('i')); x.scrollIntoView({block:'center'}); const r=x.getBoundingClientRect(); return [r.x+r.width/2,r.y+r.height/2] });
      await p.touchscreen.tap(...box); await p.touchscreen.tap(...box); const at1=await p.evaluate(()=>[S.off.meet.at,S.off.meet.done||0,Object.keys(S.off.meet.ans).length]);
      if(await p.evaluate(()=>mtOn()?!document.querySelector('.mtg'):!document.querySelector('.hcbrief'))){ console.log(`  ${lg}: a double tap went through to something on the next screen`); bad++; break }
      if(at1[2]!==i+1){ console.log(`  ${lg}: a double tap left ${at1[2]} answers after ${i+1} meetings (from ${at0} to ${at1[0]})`); bad++ } }
    await p.waitForTimeout(1200); await p.screenshot({path:path.join(OUT,`${lg}-page.png`),fullPage:true}); n++;
    /* the short page: a real tap opens every detail, and another comes back */
    const size=()=>p.evaluate(()=>({brief:!!document.querySelector('.hcbrief'),h:document.documentElement.scrollHeight,buttons:document.querySelectorAll('#app button').length,sideways:document.documentElement.scrollWidth-innerWidth,low:Math.round(Math.min(...[...document.querySelectorAll('.hcbrief button')].map(x=>x.getBoundingClientRect().height)))}));
    const s0=await size(); await p.locator('[data-hcfull="1"]').last().tap(); await p.waitForTimeout(500); const s1=await size(); await p.locator('.hcback').first().tap(); await p.waitForTimeout(500); const s2=await size();
    console.log(`${lg} short page ${s0.h}px and ${s0.buttons} buttons, every detail ${s1.h}px and ${s1.buttons}`); if(!s0.brief||s1.brief||!s2.brief||s0.sideways>0||s0.low<40||s0.h*2>s1.h){ console.log(`  ${lg}: `+JSON.stringify([s0,s1,s2])); bad++ }
    if(errs.length){ console.log(lg+' page errors: '+errs.join(' | ')); bad++ }
    await ctx.close() }
  await b.close(); console.log(`${bad?'MISMATCH '+bad:'MATCH'}: SHOTS ${n} in ${OUT}`); process.exit(bad?1:0) })();
