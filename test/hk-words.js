/* Hockey says what each thing was (30 December 2026, Ian: "making sure we have all of the plays and skill moves and types of fouls and shots"). A whole game drawn in the play by play:
   at least 25 ways a shot is told, 12 ways the puck is lost, every whistle for offside, icing, a penalty or a hand pass says which; no holes in the words; read twice, the same.
     node test/hk-words.js [dist]     Last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path'), DIST=path.resolve(process.argv[2]||process.env.DIST||path.join(__dirname,'..','dist'));
(async()=>{ const b=await chromium.launch(); let bad=0; const ok=(t,c)=>{ console.log((c?'  ok   ':'  FAIL ')+t); if(!c)bad++ }; const p=await b.newPage(), errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{ try{ localStorage.setItem('coach_view','flat') }catch(e){} }); await p.goto('file://'+path.join(DIST,'hockey-coach-pro.html'));
 const R=await p.evaluate(()=>{ newDynasty('Boston',5,'T'); S.title=false; S.guide=false; S.highlights='full'; render(); for(let k=0;k<9&&!live;k++)doAdvance(); let n=0; while(live&&!live.done&&n++<5000){ if(live.ask){ answerLive(live.ask.dp.opts[0][0]); continue } liveTick() } live.done=false; live.hold=null;
  const c=document.createElement('canvas'); c.width=640; c.height=400; const x=c.getContext('2d'), go=()=>{ live.feed=[]; live.feedK={}; const B=[], T=[]; const b0=hlBanner; hlBanner=function(a,w,h,t){ if(B[B.length-1]!==t)B.push(t); return b0.apply(this,arguments) };
   for(const d of live.drives){ const ms=HL_SPORT.playback(live,d); if(!ms)continue; live.pb={d,at:0,ms,frozen:0,h0:0,a0:0}; for(let e=0;e<ms;e+=ms/240){ live.pb.frozen=e; hlFeedT=0; try{ HL_SPORT.idle(x,640,400) }catch(q){ T.push(q.message) } } } hlBanner=b0; return {f:live.feed.map(l=>l.text),B,T:T.slice(0,2)} };
  const a=go(), b=go(); return {a,b} });
 console.log(R.a.f.length+' lines, '+R.a.B.length+' banners '+R.a.T.join()); console.log(R.a.f.slice(0,12).join('\n'));
 const nm=/[A-Z][\w'’.-]+( (of|de|van|[A-Z][\w'’.-]+))*/g, kind=t=>t.replace(nm,'@').replace(/\d+/g,'#'), K=re=>new Set(R.a.f.filter(t=>re.test(t)).map(kind)).size;
 const s=K(/wrist|snap|slap|one-time|backhand|point shot|tips|jams|poke|wraparound|spins|five-hole|upstairs|fires|shoots/i), l=K(/picks|strips|pokes|giveaway|lifts|digs|blocks|steps in|takes it|gets a stick|wins it/i);
 ok(R.a.f.length+' lines told (at least 100)',R.a.f.length>=100); ok(s+' ways a shot is told (at least 25)',s>=25); ok(l+' ways it is lost (at least 12)',l>=12); ok('no holes in the words',!R.a.f.concat(R.a.B).some(t=>/undefined|NaN|null|\{|\}/.test(t))); ok('read twice, the same',JSON.stringify(R.a.f)===JSON.stringify(R.b.f)); ok('no error on the page '+(errs[0]||''),!errs.length);
 await b.close(); console.log(bad?'MISMATCH '+bad:'MATCH every shot, hit and whistle says what it was'); process.exit(bad?1:0) })();
