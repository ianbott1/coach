/* round 172. Does the free agency room actually open for a pro league, and what is in it?
   core/92_signing.js:36 now gives nfl, nba, nhl and mlb the kind "free". signingCapture is called from
   core/99_app.js:1767 inside a try/catch, and the function itself ends in a bare catch(e){} at :56, so a throw in
   this path would vanish silently: the only way to know it works is to drive it and look.
     node tools/measure/fa-room.js [page] [team]   */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','..','dist');
const PAGE=process.argv[2]||'hockey-coach-pro.html', TEAM=process.argv[3]||'Toronto';
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve(DIST,PAGE)); await pg.waitForTimeout(300);
 const r=await pg.evaluate((TEAM)=>{
   newDynasty(TEAM,5,'T'); S.title=false; S.guide=false; S.highlights='none';
   let g=0; while(g++<1200&&SEA.phase!=='done'){ doAdvance();
     let n=0; while(live&&!live.done&&n++<9000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() } }
   doAdvance();                                   /* into the offseason */
   if(typeof openOffseason==='function'&&!S.off)openOffseason();
   if(S.off){ if(S.off.act&&S.off.act.userOpen&&S.off.move===null)S.off.move=S.myTeam; commitOffseason() }
   const strip=h=>String(h||'').replace(/<[^>]*>/g,' ').replace(/&[a-z]+;/g,' ').replace(/\s+/g,' ').trim();
   if(typeof signingAdvance==='function'&&S.sign){ try{ signingAdvance(true) }catch(e){} }   /* reveal every name */
   const G=S.sign||null;
   const out={ id:LEAGUE.id, signingOn:(typeof signingOn==='function')?!!signingOn():'n/a',
     kind:G?G.kind:null, men:G?G.men.length:0,
     arrivals:G?G.men.filter(m=>!m.out).length:0, departures:G?G.men.filter(m=>m.out).length:0,
     sample:G&&G.men.length?G.men.slice(0,4).map(m=>`${m.n} ${m.p} ${m.r}`):null };
   /* drafted or signed, per man, read off the roster rather than guessed from age */
   if(G){ const R=(SEA.roster||{})[G.team]||[];
     let drafted=0, signed=0, unknown=0;
     G.men.forEach(m=>{ const p=R[m.i];
       if(!p)return void unknown++;
       if(p.draft)drafted++; else if(p.joined!=null||p.k)signed++; else unknown++ });
     out.drafted=drafted; out.signed=signed; out.unknown=unknown; }
   if(G){ try{ out.screen=strip(signingHTML()) }catch(e){ out.screen='signingHTML threw: '+e.message.slice(0,70) }
     try{ const q=signingRank(G); out.rank=Array.isArray(q)?q.length+' lines':typeof q }catch(e){ out.rank='signingRank threw: '+e.message.slice(0,60) } }
   return out; }, TEAM);
 console.log(`    ${PAGE} (${r.id})`);
 console.log(`      signingOn: ${r.signingOn}   kind: ${r.kind}   men: ${r.men} (${r.arrivals} in, ${r.departures} out)`);
 if(r.sample)console.log(`      first few: ${r.sample.join(' | ')}`);
 if(r.rank)console.log(`      signingRank: ${r.rank}`);
 if(r.drafted!=null)console.log(`      of those men: ${r.drafted} drafted, ${r.signed} signed, ${r.unknown} neither`);
 if(r.screen)console.log(`      the whole screen: ${r.screen}`);
 if(errs.length)console.log('    page error: '+errs[0]);
 await b.close(); })();
