/* Deadline day by phone (core 94_deadline), in the five pro games.

   RINGS     the day is reached (hockey also from a day off, where it used to be played through) and three to five calls come.
   THE RULES every offer is asked of the game's own trade code again, by the men's names: it says yes, the window is open, the
             club is one you may trade with, nobody in it is hurt. Taking everything never goes over the season's limit, and
             never leaves you better off, now and later together, than the same number of deals on the Trades tab.
   TRUE      the record, the hurt man, the ages, who started over whom and who he would play ahead of are looked up in the season.
   NOTHING   letting it ring, saying no to everything, putting the phone down and simming past the day all end the season with
             the same rosters, results and fixtures; so does the build before (BASE names a folder of its pages).
   KEPT      a reload in the middle brings back the same call, the same clock and the same deals; a save without the calls in it
             opens and rings; two coaches in one save have a phone each; drawing the pages writes nothing; what the page says
             the rest of the league did is what the season recorded.

   How it fails: a game that has no calls, or on the build before, no phone.
     [BASE=folder] node test/deadline-calls.js [lg ...] [-j4]      last line: MATCH or MISMATCH */
const path=require('path'), fs=require('fs'), crypto=require('crypto'), cp=require('child_process');
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist')), BASE=process.env.BASE?path.resolve(process.env.BASE):null;
const G={nfl:['football-coach-pro.html','Kansas City','Tennessee'],nba:['basketball-coach-pro.html','Boston','Denver'],nhl:['hockey-coach-pro.html','Boston','Toronto'],epl:['soccer-coach.html','Arsenal','Chelsea'],mlb:['baseball-coach-pro.html','Seattle','Colorado']};
const args=process.argv.slice(2), want=args.filter(x=>G[x]), jobs=+((args.find(x=>/^-j\d+$/.test(x))||'-j1').slice(2)), T0=Date.now();
if(BASE&&!fs.existsSync(path.join(BASE,G.nfl[0]))){ console.log('BASE has no pages in it: '+BASE+'\nMISMATCH'); process.exit(1) }
if(want.length!==1){ const L=want.length?want:Object.keys(G); let bad=0, on=0, i=0; const sum={};
  const next=()=>{ while(on<Math.min(4,jobs)&&i<L.length){ const lg=L[i++]; on++; cp.execFile(process.execPath,[__filename,lg],{env:process.env,maxBuffer:1<<26},(e,out)=>{ on--; const T=String(out).trim().split('\n'), c=T.find(x=>x.startsWith('COUNT ')); console.log(T.filter(x=>!x.startsWith('COUNT ')).join('\n')+(e&&!/MISMATCH/.test(out)?'\n'+String(e).slice(0,800):'')); if(e||!/^MATCH$/m.test(out))bad++; if(c){ const o=JSON.parse(c.slice(6)); for(const k in o)sum[k]=(sum[k]||0)+o[k] } next() }) }
    if(!on){ /* what no one game need meet in its days, but the five together must */
      const miss=want.length?[]:['short','vet','rival','build','need','moved','firm','hung up','taken','wire','ahead','seat'].filter(k=>!sum[k]); miss.forEach(k=>console.log('  FAIL never reached in any game: '+k));
      console.log(`${Math.round((Date.now()-T0)/1000)} s   all together: ${Object.keys(sum).map(k=>k+' '+sum[k]).join(', ')}`); console.log(bad||miss.length?'MISMATCH':'MATCH'); process.exit(bad||miss.length?1:0) } };
  next(); return }

const {load}=require('./harness.js'), lg=want[0], [page,TEAM,TEAM2]=G[lg];
const EX=['S','SEA','U','slot','flash','view','playerSel','live','LEAGUE','POS','BK','NAMES','CONF','KEYFOR','loadSlot','rebuild','render','newDynasty','simRun','simAdvance','promote','recStr','isHotSeat','handoff','tdLastOpen','tdState','ntState','tdClubs','tdRecent','tdHurt','tdDeal','ntDeal','tdTrades','TD_MAX','tdOffers','tdShopPick','tdDo','ntShop','ntDo','tdGrp',
  'dlPick','dlAnswer','dlOn','dlRead','dlMake','dlHTML','dlCard','dlAfter','dlBind','dlTime','dlToday','DL_MEMO'];
const bad=[], N={}, hit=(k,n)=>{ N[k]=(N[k]||0)+(n||1) }, fail=s=>{ if(bad.indexOf(s)<0){ bad.push(s); console.log('  FAIL '+lg+': '+s) } }, ok=(c,s)=>{ if(!c)fail(s); return c };
const h=o=>crypto.createHash('md5').update(JSON.stringify(o)??'').digest('hex').slice(0,10), app=()=>global.__nodes.app?global.__nodes.app.innerHTML:'';
const plain=x=>String(x).replace(/<svg[\s\S]*?<\/svg>/g,'').replace(/<[^>]+>/g,' ').replace(/&middot;/g,'|').replace(/&amp;/g,'&').replace(/&[lr]dquo;/g,'"').replace(/&#39;/g,"'").replace(/\s+/g,' ').trim();
const open=(file,roster)=>{ const A=load({file,expose:EX,settable:['S','slot','flash','view','playerSel'],keepNodes:true}); A.newDynasty(TEAM,5,'T',roster); A.S.guide=false; return A };
const put=async(A,json)=>{ for(let i=0;i<20;i++)await new Promise(r=>setImmediate(r)); await global.window.storage.set(A.KEYFOR(1),json); A.slot=1; const d=await A.loadSlot(1); A.S=d; A.S.title=false; A.rebuild(); A.flash=null; A.playerSel=null };
/* sh, a shirt number, is written on a man when any page draws him, on every build: left out */
const noSh=o=>JSON.parse(JSON.stringify(o,(k,v)=>k==='sh'?undefined:v));
const rosters=A=>h(noSh(A.SEA.roster)), state=A=>[rosters(A),h((A.SEA.weeks||[]).map(w=>(w.games||[]).map(g=>[g.home,g.away,g.hp,g.ap]))),h(A.SEA.sched),h(A.SEA.rec),A.SEA.step,A.SEA.phase].join(' ');
const STOPS=d=>({big:false,slide:false,hurt:false,decide:false,deadline:d});
/* to the day, two men benched on the way, so that somebody has something to have seen */
const toDay=(A,stop)=>{ const last=A.tdLastOpen(); A.S.simStops=STOPS(stop); [0.35,0.6].forEach((f,j)=>{ const to=Math.floor(last*f); let g=0; while(A.SEA.step<to&&g++<40)A.simRun(to); A.promote(j*2) }); let g=0; if(stop)while(A.SEA.step<last&&g++<60)A.simRun(last+1); return last };
const toEnd=A=>{ A.S.simStops=STOPS(false); let g=0; while(A.SEA.phase==='week'&&g++<60)A.simRun(A.LEAGUE.weeks) };
/* a press in the first third of a second is taken for a stray one, and the harness has no timers */
const wait=()=>{ const t=Date.now(); while(Date.now()-t<380); };
const press=(A,sel,data)=>{ const b={dataset:data,innerHTML:'',getAttribute:()=>null,setAttribute(){},classList:{add(){},remove(){}}}, was=global.document.querySelectorAll; global.document.querySelectorAll=s=>s==='['+sel+']'?[b]:[]; try{ A.dlBind() }finally{ global.document.querySelectorAll=was } return b };

/* one call: the rules, then every fact in his sentence, then what the page must not say */
function check(A){ const X=A.dlRead(), c=X.cur, my=A.S.myTeam, R=A.SEA.roster[my], T=A.SEA.roster[c.t], n=A.POS.length, a=R.findIndex(p=>p&&p.n===c.gn), b=c.qn.map(q=>T.findIndex(p=>p&&p.n===q)), who=`${c.k} call from ${c.t} about ${c.gn}`;
  ok(a>=0&&b.every(j=>j>=0),who+': a man in it is not where the call says'); const nt=!!(A.LEAGUE.trade.on&&A.LEAGUE.trade.on()), d=nt?A.ntDeal(my,c.t,[a],b,c.pa||[],c.pb||[]):A.tdDeal(c.t,a,b[0],null,null,c.pk||null);
  ok(d&&d.yes,who+": the game's own trade rules say no to it"); ok((nt?A.ntState():A.tdState()).open,who+': the window is shut'); ok(A.tdClubs().includes(c.t)&&!A.tdRecent(c.t),who+': not a club you may trade with'); ok(!A.tdHurt(my,a)&&!b.some(j=>A.tdHurt(c.t,j)),who+': a hurt man in it');
  if(!nt)ok(d.fair&&!d.over,who+': over the cap, or you come out ahead both ways');
  const H=A.dlHTML(), t=plain(H); let q=(t.match(/"([^"]*)"/)||[])[1]||''; q=q.replace(/\s+/g,' ').replace(/ ([.,])/g,'$1'); ok(q.length>8,who+': he says nothing'); hit(c.k); hit('calls');
  if(!X.ask){ const rec=q.match(/We're (\d+(?:-\d+)+)/); if(rec)ok(rec[1]===A.recStr(c.t),`${who}: says ${rec[1]}, the table says ${A.recStr(c.t)}`); if(!/^(rival|again)$/.test(c.k))ok(rec,who+': no record in it'); 
    const hu=q.match(/, and (.+?) is hurt\./); if(hu){ hit('hurt'); const i=T.findIndex(p=>p&&p.n===hu[1]); ok(i>=0&&i<n&&A.tdHurt(c.t,i),`${who}: ${hu[1]} is not a hurt starter`) }
    for(const m of q.matchAll(/([A-Z][^.,"]*?) is (\d\d)\b/g)){ const p=[...R,...T].filter(x=>x&&m[1].endsWith(x.n)); if(p.length)ok(p.some(x=>x.age===+m[2]),`${who}: ${m[1]} is not ${m[2]}`); hit('ages') }
    const ah=q.match(/would start for us, ahead of (.+?)\./); if(ah){ hit('ahead'); const i=T.findIndex(p=>p&&p.n===ah[1]); ok(i>=0&&i<n&&!A.tdHurt(c.t,i)&&!c.qn.includes(ah[1]),`${who}: ${ah[1]} does not start there today`); if(!nt)ok(R[a].r>T[i].r,`${who}: he is no better than ${ah[1]}`) }
    const sp=q.match(/sitting behind (.+?) with you/); if(sp){ const i=R.findIndex(p=>p&&p.n===sp[1]); ok(i>=0&&a>=n&&R[i].r>=R[a].r&&A.tdGrp(i)===A.tdGrp(a),`${who}: he is not behind ${sp[1]}`) }
    const bn=q.match(/I saw you put (.+?) in for /); if(bn){ const m=A.S.mem.men.find(x=>x.n===c.gn), e=m&&m.ev.filter(x=>x.k==='bench'&&x.y===A.SEA.year).pop(); ok(e&&e.by===bn[1],`${who}: you never put ${bn[1]} in for him`); ok((a<n)===/back in your side now/.test(q),`${who}: whether he starts for you now is told wrong`) } else ok(c.k!=='rival',who+': a rival who names no reason') }
  ok(!/[+−-]\d+\.\d|in two years|a guess|\bNaN\b|undefined|\[object/.test(t),who+': an engine number or a hole on the page: '+(t.match(/.{20}([+−-]\d+\.\d|in two years|a guess|\bNaN\b|undefined|\[object).{10}/)||[''])[0]); ok(!/\bbest\b|should|recommend|good deal|bad deal|—/i.test(t),who+': the page leans one way, or a long dash'); return d }

let over=false; process.on('exit',c=>{ if(!over&&!c){ console.log('  FAIL '+lg+': stopped before the end\nMISMATCH'); process.exitCode=1 } });
(async()=>{
  const A=open(path.join(DIST,page)); if(typeof A.dlPick!=='function'){ fail('there is no phone on this build'); console.log('MISMATCH'); process.exit(1) }
  const last=toDay(A,true); if(!ok(A.SEA.step===last&&A.SEA.phase==='week','never reached its deadline day')){ console.log('MISMATCH'); process.exit(1) }
  const J=JSON.stringify(A.S); A.render(); ok(/data-dlpick/.test(app()),"the phone does not ring on the week's page"); ok(!A.dlOn(),'the phone lies over the page before it is picked up'); ok(!A.S.dl,'the calls are in the save before anybody picked up');
  ok(!A.DL_MEMO.err,'casting broke: '+A.DL_MEMO.err);
  /* 1. a day of answers: more, then yes or no by turns, with a reload in the middle of it */
  const day=async(A,plan,reload)=>{ let g=0, now=0, fut=0, took=0, t0=-1; A.dlPick(); const n=A.dlRead().n; ok(n>=3&&n<=5,`${n} calls`);
    while(A.dlOn()&&!A.dlRead().done&&g++<24){ const X=A.dlRead(), d=check(A), told=plain(A.dlHTML()), id=plan(X,g), was=JSON.stringify(A.S), t=A.dlTime(X); ok(t>t0,'the clock stands still or runs back'); t0=t;
      A.render(); ok(/data-dl="take"/.test(app())&&/data-dl="no"/.test(app()),'an answer is missing from the page'); ok(/data-dl="more"/.test(app())===!X.ask,'asking for more: once'); ok(JSON.stringify(A.S)===was,'drawing the call wrote to the save');
      if(reload&&g===3){ const b4=plain(A.dlHTML()), r=rosters(A); wait(); press(A,'data-dlhold',{dlhold:'1'}).onclick({}); await put(A,was); /* the page's own memory of being on the phone goes with the page */ ok(!A.dlOn(),'a reload opens on the phone'); A.render(); ok(/on the line/.test(app()),'after a reload nobody is on the line'); A.dlPick(); ok(plain(A.dlHTML())===b4.replace(/(shuts at \d+:\d\d\.) (Done\.|You said no|You asked).*?(?= [A-Z][^."]*(general manager|sporting director))/,'$1'),'a reload brings back another call'); ok(rosters(A)===r,'a reload in the middle changed the rosters'); hit('reload') }
      const u=X.u, from=A.SEA.roster[A.S.myTeam].slice(); if(id==='take'){ now+=d.now; fut+=d.fut; took++ } A.dlAnswer(id); const Y=A.dlRead();
      if(id==='more')hit(Y.u>u?'hung up':Y.ask===1?'moved':'firm'); if(id==='more'&&Y.ask===1&&Y.u===u){ const m=A.dlMake(Y.cur); ok(m&&m.now>=d.now-0.01&&m.fut>=d.fut-0.01&&m.now+m.fut>d.now+d.fut,'"a bit more" was not more') }
      if(id==='take'){ hit('taken'); const L=Y.log[Y.log.length-1], N2=A.SEA.roster[A.S.myTeam]; if(L.q.length){ const at=N2.findIndex(p=>p&&p.n===L.q[0]), says=told.includes(L.q[0]+' would start for you')?1:told.includes(L.q[0]+' would be a backup for you')?0:-1; ok(says===(at<A.POS.length?1:0),`${L.q[0]}: the page said ${says?'starter':'backup'}, and he is number ${at}`); hit('seat') } ok(L.a==='take'&&!N2.some(p=>p&&p.n===L.n&&from.includes(p))&&L.q.every(q=>N2.some(p=>p&&p.n===q))&&A.SEA.roster[L.t].some(p=>p&&p.n===L.n),`a deal taken and not carried out: ${L.n} to ${L.t}`) }
      if(id==='no'){ const L=Y.log[Y.log.length-1]; ok(L.a==='no','no was not taken for no') } }
    ok(A.dlRead().done,'the day never ends'); const e=plain(A.dlHTML()); ok(A.dlRead().log.every(x=>e.includes(x.t)),'the end of the day leaves a call out'); return {now,fut,took} };
  await day(A,(X,g)=>!X.ask&&X.u%2===0?'more':X.u%3===2?'no':'take',true);
  const r0=rosters(A), J1=JSON.stringify(A.S); await put(A,J1); ok(rosters(A)===r0,'a reload after the calls changed the rosters');
  A.simRun(last+1); A.render(); const W=plain(A.dlAfter()), same=A.LEAGUE.trade.sameDiv, D=(A.SEA.cpuTr||[]).filter(x=>x.cpu&&x.step===last&&(!same||A.CONF[x.my]===A.CONF[A.S.myTeam]));
  ok(W&&plain(app()).includes('How deadline day ended'),'the day after says nothing about it'); D.forEach(x=>{ hit('wire'); ok([].concat(x.qn,x.gn,x.my,x.t).every(z=>W.includes(z)),`the wire leaves out ${x.my} and ${x.t}`) }); ok((W.match(/ got /g)||[]).length===D.length,'the wire tells of deals nobody made');
  const s1=state(A); await put(A,JSON.stringify(A.S)); ok(state(A)===s1,'a reload after the day plays it another way');
  /* 2. yes to everything, against as many deals on the Trades tab */
  await put(A,J); const Y=await day(A,()=>'take'), nt=!!(A.LEAGUE.trade.on&&A.LEAGUE.trade.on()); if(!nt)ok(A.tdTrades().length<=A.TD_MAX,'more deals than a season allows');
  await put(A,J); let k=0, sc=0; while(k<Y.took&&(nt?A.ntState():A.tdState()).open){ const L=[]; A.SEA.roster[A.S.myTeam].forEach((p,a)=>{ if(p&&!A.tdHurt(A.S.myTeam,a)&&(!nt||a<A.POS.length+3))L.push(...(nt?A.ntShop(a):A.tdOffers(a).concat(A.tdShopPick(a)))) }); L.sort((x,y)=>(y.now+y.fut)-(x.now+x.fut)); if(!L[0])break; sc+=L[0].now+L[0].fut; k++; (nt?A.ntDo:A.tdDo)(L[0]) }
  ok(Y.took>0&&k===Y.took,'no deals to weigh against the Trades tab'); ok(Y.now+Y.fut<=sc+0.01,`yes to everything is worth ${(Y.now+Y.fut).toFixed(2)}, the Trades tab ${sc.toFixed(2)}`);
  /* 3. nothing taken, nothing changed: four ways past the day, to the end of the season */
  const ends={}; await put(A,J); toEnd(A); ends['let it ring']=state(A);
  await put(A,J); await day(A,()=>'no'); toEnd(A); ends['no to all']=state(A);
  await put(A,J); A.dlPick(); A.dlAnswer('stop'); ok(A.dlRead().done&&A.dlRead().why==='stop','the phone cannot be put down'); toEnd(A); ends['phone put down']=state(A);
  { const o=JSON.parse(J); delete o.dl; if(o.coaches)o.coaches.forEach(c=>delete c.dl); await put(A,JSON.stringify(o)); A.render(); ok(/data-dlpick/.test(app()),'a save from before does not ring'); }
  /* the buttons: one press asks, the second makes the deal; a hold goes back to the page and writes nothing */
  await put(A,J); { const p=press(A,'data-dlpick',{dlpick:'1'}); p.onclick({}); ok(A.dlOn(),'picking up does nothing'); wait(); const b=press(A,'data-dl',{dl:'take'}), n0=A.tdTrades().length; b.onclick({}); ok(A.tdTrades().length===n0,'one press made a trade'); b.onclick({}); ok(A.tdTrades().length===n0+1,'the second press did not'); wait(); const w=JSON.stringify(A.S); press(A,'data-dlhold',{dlhold:'1'}).onclick({}); ok(!A.dlOn()&&JSON.stringify(A.S)===w,'keeping him waiting wrote to the save') }
  { const B=open(path.join(DIST,page)); toDay(B,false); toEnd(B); ends['simmed past']=state(B) }
  if(BASE){ const B=open(path.join(BASE,page)); toDay(B,true); toEnd(B); ends['the build before']=state(B); hit('base') }
  { const v=Object.values(ends); Object.keys(ends).forEach(x=>ok(ends[x]===v[0],`${x}: the season ends another way than when it was let ring`)); ok(!v[0].endsWith(' week'),'the season was not played out') }
  /* 4. hockey: the day off that was played through, one press at a time */
  if(lg==='nhl'){ const B=open(path.join(DIST,page)); B.S.simStops=STOPS(false); B.simRun(150); let g=0, seen=0; while(B.SEA.step<=last&&g++<20){ if(B.SEA.step===last){ seen=1; break } B.simAdvance() } ok(seen,'one press at a time runs past deadline day'); B.render(); ok(/data-dlpick/.test(app()),'the day off is reached and the phone is silent'); hit('day off') }
  /* 5. two coaches, a phone each */
  { const B=open(path.join(DIST,page),[{team:TEAM,name:'One'},{team:TEAM2,name:'Two'}]); let g=0; while((B.SEA.step<last||(B.S.turn||0)!==0)&&g++<800)B.simAdvance(); if(ok(B.SEA.step===last&&B.isHotSeat(),'two coaches never reach the day')){
      B.dlPick(); ok(B.dlOn(),'the first coach has no calls'); const a1=check(B); let q=0; while(!B.dlRead().done&&q++<9)B.dlAnswer(q===1?'take':'no'); const one=JSON.stringify(B.S.dl), my1=B.S.myTeam; B.simAdvance(); ok(B.SEA.step===last&&B.S.myTeam!==my1,'the seat did not pass on'); ok(!B.dlOn()&&!B.dlRead(),"the second coach finds the first one's calls"); B.dlPick(); ok(B.dlOn(),'the second coach has no calls'); ok(B.dlRead().q.every(c=>c.t!==my1),'the other coach rings as if the computer ran his club'); check(B);
      B.dlAnswer('take'); const J2=JSON.stringify(B.S), r2=rosters(B); await put(B,J2); ok(rosters(B)===r2,'a reload in a shared seat lost a deal'); ok(JSON.stringify(B.S.coaches[0].dl)===one,"the first coach's day was changed"); hit('two coaches') } }
  console.log('COUNT '+JSON.stringify(N)); console.log(`${lg}: ${N.calls} calls read (${Object.keys(N).filter(x=>x!=='calls').map(x=>x+' '+N[x]).join(', ')}), ${Math.round((Date.now()-T0)/1000)} s`); over=true; console.log(bad.length?'MISMATCH':'MATCH'); process.exit(bad.length?1:0);
})().catch(e=>{ console.log('  FAIL '+lg+': '+(e&&e.stack||e)+'\nMISMATCH'); process.exit(1) });
