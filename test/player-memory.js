/* Players with a memory (core 94_memory), in all seven games.

   A season, its summer and the start of the next one are played by a script that uses the game's own calls: men are
   benched and put back, promises made (one kept, the rest left to run out), a trade offer turned down, a trade made,
   the summer's meetings answered. The script keeps ITS OWN book as it goes: who started each game, what was said, what
   was traded, what the summer decided, where every man stood after it. Then:

   TRUE      every memory of every man is looked up in that book, or in his own game log and the season's results. One
             that cannot be found there is a failure, and so is the first benching if nobody remembers it.
   SHOWN     each is on his page, newest first; the week's line is on the page, quotes something in his list, is said
             at most once in seven days and never twice running.
   NOTHING ELSE MOVES  the same script on the build before (BASE names a folder of its pages), or on this build with
             the memory switched off, ends with the same rosters, results and fixtures. The last line says which.
   KEPT      five men a club and six memories a man at most; a reload brings the same back; a save from before opens
             and works; two coaches in one save each have their own; a coach who moves starts afresh and is remembered
             where he was; drawing the pages writes nothing.

   How it fails: on the build before there is no memory, and an empty group is a failure.
     [BASE=folder] node test/player-memory.js [lg ...] [-j4]      last line: MATCH or MISMATCH */
const path=require('path'), fs=require('fs'), crypto=require('crypto'), cp=require('child_process');
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist')), BASE=process.env.BASE?path.resolve(process.env.BASE):null;
const G={nfl:['football-coach-pro.html','Kansas City','Tennessee'],cfb:['football-coach.html','Alabama','Rice'],nba:['basketball-coach-pro.html','Boston','Denver'],
  ncaab:['basketball-coach.html','Duke','Rice'],nhl:['hockey-coach-pro.html','Boston','Toronto'],epl:['soccer-coach.html','Arsenal','Wrexham'],mlb:['baseball-coach-pro.html','Seattle','Colorado']};
const args=process.argv.slice(2), want=args.filter(x=>G[x]), jobs=+((args.find(x=>/^-j\d+$/.test(x))||'-j1').slice(2)), T0=Date.now();
if(BASE&&!fs.existsSync(path.join(BASE,G.nfl[0]))){ console.log('BASE has no pages in it: '+BASE+'\nMISMATCH'); process.exit(1) }

/* several sports: one process each, at most four at a time */
if(want.length!==1){ const L=want.length?want:Object.keys(G); let bad=0, on=0, sum={}, i=0;
  const next=()=>{ while(on<Math.min(4,jobs)&&i<L.length){ const lg=L[i++]; on++; cp.execFile(process.execPath,[__filename,lg],{env:process.env,maxBuffer:1<<26},(e,out)=>{ on--; const T=String(out).trim().split('\n'), c=T.find(x=>x.startsWith('COUNT '));
      console.log(T.filter(x=>!x.startsWith('COUNT ')).join('\n')+(e&&!/MISMATCH/.test(out)?'\n'+String(e).slice(0,800):'')); if(e)bad++; if(c){ const o=JSON.parse(c.slice(6)); for(const k in o)sum[k]=(sum[k]||0)+o[k] } next() }) }
    if(!on){ /* kinds no one game need reach in one season, but the seven together must */
      const miss=want.length?[]:['bench','back','word','kept','broke','big','bad','no','traded','came','pass','deal','let','pre','post','due','meeting'].filter(k=>!sum[k]); miss.forEach(k=>console.log('  FAIL never reached in any game: '+k)); if(!Object.keys(sum).length)bad++;
      console.log(`${Math.round((Date.now()-T0)/1000)} s   all together: ${Object.keys(sum).map(k=>k+' '+sum[k]).join(', ')}`); console.log(bad||miss.length?'MISMATCH':'MATCH'); process.exit(bad||miss.length?1:0) } };
  next(); return }

const {load}=require('./harness.js'), lg=want[0], [page,TEAM,TEAM2]=G[lg];
const EX=['S','SEA','U','slot','flash','view','playerSel','live','LEAGUE','POS','BK','NAMES','STAT_KEYS','KEYFOR','loadSlot','rebuild','render','playerView','newDynasty','simAdvance','promote','answerTalk','talkOpts','commitOffseason',
  'signingOn','signingClose','isHotSeat','bindTrades','tdState','tdOffers','tdDo','ntShop','ntDo','ntState','mtKeys','mtOn','mtAnswer','mtSkip','mtChoices','mtHTML','glStride','memSync','memReady','memFact','memDay','memOn'];
const bad=[], N={}, hit=(k,n)=>{ N[k]=(N[k]||0)+(n||1) }, fail=s=>{ if(bad.indexOf(s)<0){ bad.push(s); console.log('  FAIL '+lg+': '+s) } };
const h=o=>crypto.createHash('md5').update(JSON.stringify(o)??'').digest('hex').slice(0,10), app=()=>global.__nodes.app?global.__nodes.app.innerHTML:'';
const plain=x=>String(x).replace(/<[^>]+>/g,'').replace(/&[a-z]+;|&#\d+;/g,'~');
const open=(file,roster)=>{ const A=load({file,expose:EX,settable:['S','slot','flash','view','playerSel','memSync','memReady'],keepNodes:true}); A.newDynasty(TEAM,5,'T',roster); A.S.guide=false; return A };
const put=async(A,json)=>{ for(let i=0;i<20;i++)await new Promise(r=>setImmediate(r)); await global.window.storage.set(A.KEYFOR(1),json); A.slot=1; const d=await A.loadSlot(1); A.S=d; A.S.title=false; A.rebuild(); A.flash=null; A.playerSel=null };
/* sh, a man's shirt number, is written on him when any page draws him (on the build before as well), so it is left out */
const noSh=o=>JSON.parse(JSON.stringify(o,(k,v)=>k==='sh'?undefined:v));
const state=A=>({rosters:h(noSh(A.SEA.roster)),league:h(noSh(A.U.roster)),results:h((A.SEA.weeks||[]).map(w=>(w.games||[]).map(g=>[g.home,g.away,g.hp,g.ap]))),fixtures:h(A.SEA.sched),records:h(A.SEA.rec),money:h([A.U.coach&&Object.values(A.U.coach).map(c=>c&&c.q)])});
const starters=A=>A.SEA.roster[A.S.myTeam].slice(0,A.POS.length).map(p=>p?p.n:'');
const where=A=>{ const o={}; A.NAMES.forEach(t=>(A.SEA.roster[t]||[]).forEach(p=>{ if(p)(o[p.n]=o[p.n]||[]).push(t) })); return o };
/* press a button the way the page binds it: the harness has no real page to press */
const press=(sel,data,bind)=>{ const b={dataset:data,classList:{add(){},remove(){}}}, was=global.document.querySelectorAll; global.document.querySelectorAll=s=>s==='['+sel+']'?[b]:[]; try{ bind() }finally{ global.document.querySelectorAll=was } if(b.onclick)b.onclick({}) };

/* the script. B is its own book. Every choice is read off the game's state, so the build before takes the same path */
function step(A,B){ const S=A.S, y=A.SEA.year, s=A.SEA.step, W=A.LEAGUE.weeks, my=S.myTeam, n=A.POS.length;
  const key=y+'|'+s, first=!B.seen[key]; B.seen[key]=1;
  if(first&&A.SEA.phase==='week'){
    const swap=i=>{ const R=A.SEA.roster[my]; if(R[i]&&R[A.BK(i)]){ B.moves.push([y,s]); A.promote(i) } };
    const at=[Math.floor(W*0.15),Math.floor(W*0.3),Math.floor(W*0.55)], j=at.findIndex((x,i)=>s>=x&&!B.seen[y+'#'+i]); if(j>=0)B.seen[y+'#'+j]=1;
    if(j===0){ swap(0); swap(2) } if(j===1)swap(0); if(j===2)swap(3);
    /* the first man promised a place gets it; the others wait in vain */
    const w=B.words.find(x=>x.w!=='contract'&&x.y===y); if(w&&!w.done&&s>w.s){ w.done=1; const i=A.SEA.roster[my].findIndex(p=>p&&p.n===w.n); if(i>=n&&i<2*n)swap(i-n) }
    if(!B.traded[y]&&s>=Math.floor(W*0.2)){ const later=t=>A.SEA.sched.some(g=>g.week>s+1&&((g.home===my&&g.away===t)||(g.away===my&&g.home===t)));
      if(lg==='nba'&&A.ntState().open){ for(const i of [4,3,1]){ const d=(A.ntShop(i)||[]).find(x=>later(x.t)&&x.b.length); if(d){ B.traded[y]=1; B.trades.push({y,s,t:d.t,gave:d.give.map(p=>p.n),got:d.get.map(p=>p.n)}); A.ntDo(d); break } } }
      else if(lg!=='nba'&&A.LEAGUE.trade&&A.tdState().open){ for(const i of [4,3,1]){ const d=(A.tdOffers(i)||[]).find(x=>later(x.t)); if(d){ B.traded[y]=1; B.trades.push({y,s,t:d.t,gave:[d.give.n],got:[d.get.n]}); A.tdDo(d); break } } } }
    const o=S.tdShown&&S.tdShown.y===y&&S.tdShown.s[s]; if(o&&lg!=='nba'&&app().indexOf('data-tdno=')>=0){ const q=o.split('|'); B.nos.push({y,s,t:q[0],n:q[1]}); B.passes.push({y,s,t:q[0],h:plain(app())}); press('data-tdno',{tdno:y+'|'+s},A.bindTrades) }
    if(lg==='nba'){ const H=app(), i=H.indexOf('data-ntno='); if(i>0){ const c=plain(H.slice(H.lastIndexOf('A trade offer',i),i)).match(/([A-Z][^~<]*?) call about ([^.]+)\./); if(c)B.nos.push({y,s,t:c[1].replace(/^.*\n\s*/,'').trim(),n:c[2].split(', '),any:1}), B.passes.push({y,s,t:c[1].replace(/^.*\n\s*/,'').trim(),h:plain(H)}); press('data-ntno',{ntno:y+'|'+s},A.bindTrades) } } }
  const T=A.SEA.ppl&&A.SEA.ppl.pend; if(T&&!T.done&&(!T.n||A.SEA.roster[my].some(p=>p&&p.n===T.n))){ const O=A.talkOpts(T), p=O.find(o=>o[0]==='promise'); if(p&&T.n)B.words.push({y,s,n:T.n,w:T.k}); A.answerTalk((p||O[O.length-1])[0]) }
  if(A.SEA.phase!=='done')(B.start[y]=B.start[y]||{})[s]=starters(A);
  A.simAdvance() }

/* what the memory may not say unless the book says it */
function check(A,B,when){ const M=A.S.mem; if(!M)return; const y=A.SEA.year, n=A.POS.length, wd=A.glStride(), clubs={};
  M.men.forEach(m=>{ (clubs[m.club]=clubs[m.club]||[]).push(m.n); if(m.ev.length>6||!m.ev.length)fail(`${when}: ${m.n} has ${m.ev.length} memories`);
    m.ev.forEach(e=>{ const id=JSON.stringify([m.n,e]); if(B.ok[id])return; let ok=false; const st=(B.start[e.y]||{})[e.s]||[], said=B.words.filter(w=>w.n===m.n), D=B.sum[e.y], j=D?D.names.indexOf(m.n):-1, now=(B.after[e.y]||{})[m.n]||[];
      const contract=e.w==='contract';
      if(e.k==='bench'){ const L=Object.keys(B.start[e.y]).map(Number).filter(x=>x<e.s), prev=B.moves.filter(v=>v[0]===e.y&&v[1]<=e.s).length; ok=!!prev&&!st.includes(m.n)&&st.includes(e.by)&&L.some(x=>B.start[e.y][x].includes(m.n)||x===0) }
      else if(e.k==='back')ok=st.includes(m.n)&&m.ev.some(x=>x.k==='bench')||st.includes(m.n)&&m.ev.length===6;
      else if(e.k==='word')ok=said.some(w=>w.y===e.y&&w.s===e.s&&w.w===e.w);
      else if(contract)ok=Object.values(A.S.saga.prom).some(r=>r.who===m.n&&r.status===e.k&&r.endY===e.y)&&!!D&&!!(D.P.resign&&D.P.resign[j])===(e.k==='kept');
      else if(e.k==='kept')ok=st.includes(m.n)&&said.some(w=>w.y===e.y&&w.s<=e.s);
      else if(e.k==='broke')ok=!st.includes(m.n)&&said.some(w=>w.y===e.y&&w.s<=e.s);
      else if(/^(big|bad|vs)$/.test(e.k)){ if(e.y!==y||when!=='season')return;   /* read while the season's log is still here */
        const my=A.S.myTeam, all=[].concat(...A.NAMES.map(t=>(A.SEA.roster[t]||[]).filter(p=>p&&p.n===m.n))), theirs=e.k==='vs', post=[].concat(...(A.SEA.postGamesFor?A.SEA.postGamesFor(my).map(x=>[Array.isArray(x)?x[0]:x]):[]));
        const played=((A.SEA.weeks[e.s]&&A.SEA.weeks[e.s].games)||[]).concat(post).some(g=>(g.home===my&&g.away===e.o&&g.hp===e.r[0]&&g.ap===e.r[1])||(g.away===my&&g.home===e.o&&g.ap===e.r[0]&&g.hp===e.r[1]));
        const row=[].concat(...all.map(p=>{ const o=[]; for(let i=0;i<(p.gl||[]).length;i+=wd)if(p.gl[i]===e.s)o.push(p.gl.slice(i,i+wd)); return o })).find(r=>theirs?r[1]===A.NAMES.indexOf(my)&&r[3]===e.r[1]&&r[4]===e.r[0]:A.NAMES[r[1]]===e.o&&r[3]===e.r[0]&&r[4]===e.r[1]);
        ok=played&&!!row&&(e.k!=='bad'||e.r[0]<e.r[1])&&(lg==='mlb'||!e.t||(e.t.match(/-?\d+/g)||[]).every(v=>row.slice(6).includes(+v))) }
      else if(e.k==='no')ok=B.nos.some(q=>q.y===e.y&&q.s===e.s&&q.t===e.o&&(q.any?q.n.includes(m.n):q.n===m.n));
      else if(e.k==='pass'&&e.s!=null)ok=B.passes.some(q=>q.y===e.y&&q.s===e.s&&q.t===e.o&&q.h.includes(m.n)&&B.nos.some(z=>z.y===e.y&&z.s===e.s&&(z.any?z.n.includes(e.by):z.n===e.by)));
      else if(e.k==='traded'&&e.s!=null)ok=B.trades.some(q=>q.y===e.y&&q.s===e.s&&q.t===e.o&&q.gave.includes(m.n));
      else if(e.k==='came'&&e.w==='trade')ok=B.trades.some(q=>q.y===e.y&&q.s===e.s&&q.t===e.o&&q.got.includes(m.n));
      else if(!D)ok=false;
      else if(e.k==='pass')ok=(B.left===m.n||(B.lefts||[]).includes(m.n))&&j<0&&(D.at[m.n]||[]).includes(e.o)&&now.length>0&&!now.includes(D.team);
      else if(e.k==='came')ok=j<0&&now.includes(D.team)&&(!e.o||(D.at[m.n]||[]).includes(e.o));
      else if(e.k==='gone')ok=j>=0&&now.includes(D.team)&&D.to===e.o&&D.to!==D.team;
      else if(e.k==='deal')ok=j>=0&&now.includes(D.team)&&(e.w==='pay'||(D.P.asks[j]!==undefined&&!!D.P.resign[j]&&D.P.tag!==j));
      else if(e.k==='nopay')ok=j>=0&&now.includes(D.team);
      else if(e.k==='tag')ok=now.includes(D.team)&&D.P.tag===j;
      else if(e.k==='let')ok=j>=0&&!now.includes(D.team)&&now.includes(e.o)&&(e.w==='pay'||(D.P.asks[j]!==undefined&&!D.P.resign[j]&&D.P.tag!==j));
      else if(e.k==='left'||e.k==='sold'||e.k==='traded')ok=j>=0&&!now.includes(D.team)&&(!e.o?now.length>0:now.includes(e.o));
      if(ok){ B.ok[id]=1; hit(e.k); hit('true') } else fail(`${when}: ${m.n}: "${plain(A.memFact(e))}" (${A.memDay(e)}) is not in the book ${JSON.stringify(e)}`) }) });
  Object.keys(clubs).forEach(c=>{ N.most=Math.max(N.most||0,clubs[c].length); if(clubs[c].length>5)fail(`${when}: ${clubs[c].length} men of ${c}`) }) }
/* the week's line, read off the page */
function line(A,B){ const L=A.S.mem&&A.S.mem.line; if(!L||L.u===B.lu)return; B.lu=L.u; let H=app(); const q='&ldquo;'+L.q.replace(/&/g,'&amp;').replace(/'/g,'&#39;'), m=A.S.mem.men.find(x=>x.n===L.n);
  if(!m||!m.ev.some(e=>e.k===L.k&&e.y===L.e[0]&&(e.s==null?null:e.s)===L.e[1]))fail(`the week's line from ${L.n} is about nothing in his list`);
  if(H.indexOf('class="memsay"')<0){ /* a bowl bid lands you on the bracket: the card is on the team page */ const v=A.view; A.view='team'; A.render(); H=app(); A.view=v; A.render() }
  if(H.indexOf('class="memsay"')<0||(H.indexOf(q)<0&&H.indexOf('&ldquo;'+L.q)<0))fail(`${L.y} step ${A.SEA.step}: the line of ${L.n} (${L.w}) is not on the page`); else { hit(L.w); hit('shown') }
  if(L.q===B.lastq)fail('the same line twice running: '+L.q); B.lastq=L.q;
  const D=A.LEAGUE.dates||[], m0=Date.parse(D[0]+', 2026'), d=x=>{ if(!(x<A.LEAGUE.weeks))return null; const t=Date.parse(D[x]+', 2026'); return t<m0?Date.parse(D[x]+', 2027'):t }, s=A.SEA.step; if(B.ls!==undefined&&B.ly===L.y&&d(s)&&d(B.ls)&&d(s)-d(B.ls)<6.5*864e5&&!(L.w==='post'&&B.lw&&B.lw[0]===L.n&&/^(pre|own)$/.test(B.lw[1])))fail(`two lines in a week: ${D[B.ls]} and ${D[s]}`); B.ls=s; B.ly=L.y; B.lw=[L.n,L.w] }
/* his page: every memory, newest first */
function pages(A){ const M=A.S.mem; M.men.forEach(m=>{ const t=A.NAMES.filter(x=>A.memOn(x,m)>=0); if(t.length!==1)return; A.playerSel={team:t[0],name:m.n}; const H=A.playerView(); A.playerSel=null; if(H.indexOf('Between you and him')<0){ fail(m.n+': nothing on his page'); return }
    let at=-1; m.ev.slice().reverse().forEach(e=>{ const i=H.indexOf(`${A.memDay(e)}</span><span>${A.memFact(e)}`,at+1); if(i<0)fail(`${m.n}: "${plain(A.memFact(e))}" is missing from his page, or out of order`); else at=i }); hit('pages') }) }

async function career(file,off){ const A=open(file), B={seen:{},moves:[],words:[],trades:[],traded:{},nos:[],passes:[],start:{},sum:{},after:{},ok:{}}, out=[]; const has=typeof A.memSync==='function'&&!off; if(off&&typeof A.memSync==='function'){ A.memSync=()=>{}; A.memReady=()=>false }
  let g=0; while(!A.S.off&&g++<900){ step(A,B); if(has){ line(A,B); if(g%9===0)check(A,B,'season') } } if(!A.S.off){ fail('the season never ended'); return null } out.push(state(A));
  if(has){ check(A,B,'season'); pages(A); const b=JSON.stringify(A.S.mem); A.render(); pages(A); if(JSON.stringify(A.S.mem)!==b)fail('drawing a page wrote to the memory');
    const f=B.moves[0]; if(f&&!A.S.mem.men.some(m=>m.ev.some(e=>e.k==='bench')))fail('a man was benched and nobody remembers it') }
  /* the summer: the first choice at one meeting, the second at the next */
  if(A.signingOn())A.signingClose(); let k=0; while(A.mtOn()&&k++<5){ const X=A.S.off.meet, K=A.mtKeys(X)[X.at], O=A.mtChoices(K,X.cast[K]); if(has&&/class="memq"/.test(A.mtHTML()))hit('meeting'); const an=O[k%2].id, dc=X.cast[K]; if(dc.duo)['a','b'].forEach(q=>{ if(q!==an&&/^(fa|bid|portal)$/.test(dc[q].k))(B.lefts=B.lefts||[]).push(dc[q].n) }); A.mtAnswer(an) }
  const J=JSON.stringify(A.S), y=A.SEA.year; const close=to=>{ const my=A.S.myTeam, o=A.S.off; if(o.act.userOpen&&!to&&o.move===null)to=o.jobs[0]&&o.jobs[0].team; if(to)o.move=to; B.sum[y]={team:my,to:to||my,P:JSON.parse(JSON.stringify(o.picks)),names:A.U.roster[my].map(p=>p?p.n:''),at:where(A)}; A.commitOffseason(); if(A.signingOn())A.signingClose(); if(A.SEA.year!==y+1)fail('the next season did not begin'); B.after[y]=where(A) };
  close(); out.push(state(A)); if(has){ check(A,B,'summer'); if(A.S.mem.sum)fail('the summer was never settled') }
  const half=Math.floor(A.LEAGUE.weeks*0.45); g=0; while(!A.S.off&&A.SEA.step<half&&g++<400){ step(A,B); if(has)line(A,B) } if(has){ check(A,B,'season'); pages(A) } out.push(state(A));
  return {A,B,out,J,y,close} }

(async()=>{
  const X=await career(path.join(DIST,page)); if(!X)return end(); const {A,B}=X;
  if(typeof A.memSync!=='function'||!A.S.mem||!A.S.mem.men.length){ fail('nobody remembers anything on this build'); return end() }
  if(A.memSync.err)fail('it threw: '+A.memSync.err.slice(0,300));
  /* a reload */
  { const J=JSON.stringify(A.S), M=JSON.stringify(A.S.mem); await put(A,J); if(JSON.stringify(A.S.mem)!==M)fail('a reload changed the memory'); A.memSync(); if(JSON.stringify(A.S.mem)!==M)fail('reading the season again after a reload changed the memory'); else hit('reload'); pages(A);
    /* a save from before: opens, draws, plays on, and what it then remembers is true */
    const o=JSON.parse(J); delete o.mem; (o.coaches||[]).forEach(c=>{ delete c.mem }); await put(A,JSON.stringify(o)); A.render(); if(A.S.mem)fail('an old save was given a memory by being drawn'); const b=B.lu; B.lu=undefined; for(let i=0;i<3;i++)step(A,B); if(!A.S.mem||!A.S.mem.men.length)fail('an old save never begins to remember'); else hit('old'); check(A,B,'season'); pages(A); if(A.memSync.err)fail('old save: '+A.memSync.err.slice(0,300)) }
  /* the same summer again, with another job at the end of it */
  { await put(A,X.J); const my=A.S.myTeam, had=A.S.mem.men.filter(m=>m.club===my).map(m=>m.n); A.signingOn()&&A.signingClose(); X.close(TEAM2); const here=B.after[X.y], stay=had.filter(n=>(here[n]||[]).includes(my)); check(A,B,'summer');
    if(A.S.myTeam!==TEAM2)fail('the move did not happen'); else { const M=A.S.mem.men; if(M.some(m=>m.club===TEAM2))fail('a new club remembers a coach it has just met'); if(!stay.length||!stay.some(n=>M.some(m=>m.n===n&&m.ev.some(e=>e.k==='gone'))))fail('nobody at his old club remembers him leaving'); else hit('moved'); pages(A) } }
  /* the same summer, and the man at the second meeting is left alone. What became of him is in the next season's lists */
  { await put(A,X.J); const MM=A.S.off.meet, P=A.S.off.picks; let c=null; A.mtKeys(MM).forEach(k=>{ const d=MM.cast[k]; if(c||!d||!d.duo)return; const id=['a','b'].find(x=>/^(fa|bid)$/.test(d[x].k)); if(id){ c=d[id]; MM.ans[k]=id==='a'?'b':'a' } }); if(c){ ['targets','bids'].forEach(k=>{ if(Array.isArray(P[k]))P[k]=P[k].filter(x=>x!==c.key) }); B.left=c.n; const my=A.S.myTeam, was=where(A)[c.n]; X.close(); const at=(B.after[X.y]||{})[c.n]||[], m=A.S.mem.men.find(q=>q.n===c.n&&q.ev.some(e=>e.k==='pass')), R=at.length===1?A.SEA.roster[at[0]].findIndex(p=>p&&p.n===c.n):-1; check(A,B,'summer'); if(at.length===1&&at[0]!==my&&!was.includes(at[0])&&R>=0&&R<A.POS.length&&!m)fail(c.n+' was left alone, signed elsewhere, and is forgotten'); if(m){ hit('leftalone'); pages(A) } else hit('nobodyleft') } }
  /* a shared seat */
  { const C=open(path.join(DIST,page),[{team:TEAM,name:'One'},{team:TEAM2,name:'Two'}]), who=[null,null]; let g=0, at=Math.floor(C.LEAGUE.weeks*0.05)+2;
    while(g++<400&&C.SEA.step<at+Math.max(6,Math.floor(C.LEAGUE.weeks*0.06))){ const t=C.S.turn||0; if(C.SEA.step>=at&&!who[t]){ const R=C.SEA.roster[C.S.myTeam], out=C.SEA.talent.active(C.S.myTeam).map(e=>e.idx), i=[t,t+2,t+4].find(q=>R[q]&&R[C.BK(q)]&&!out.includes(q)); who[t]={n:R[i].n,team:C.S.myTeam}; C.promote(i) } C.simAdvance() }
    const mem=i=>((C.S.turn||0)===i?C.S.mem:C.S.coaches[i].mem)||{men:[]}; [0,1].forEach(i=>{ const M=mem(i).men; if(!who[i]||!M.some(m=>m.n===who[i].n&&m.club===who[i].team&&m.ev.some(e=>e.k==='bench')))fail(`shared seat: the man coach ${i+1} benched does not remember it`); else hit('seat'); if(M.some(m=>m.club!==who[i].team))fail(`shared seat: coach ${i+1} has men of the other club`) }) }
  /* and nothing else moved */
  { const R=await career(BASE?path.join(BASE,page):path.join(DIST,page),true); if(R)X.out.forEach((o,i)=>{ const d=Object.keys(o).filter(k=>o[k]!==R.out[i][k]); if(d.length)fail(`${['at the end of the season','after the summer','into the next season'][i]}: ${d.join(', ')} differ`); else hit('same') }) }
  ['bench','back','big','true','shown','pages','reload','old','moved','seat','same'].forEach(k=>{ if(!N[k])fail('never reached: '+k) });
  end() })().catch(e=>{ fail(String(e&&e.stack||e).slice(0,900)); end() });
function end(){ console.log(`${lg}: ${Object.keys(N).map(k=>k+' '+N[k]).join(', ')||'nothing'}   (${Math.round((Date.now()-T0)/1000)} s, against ${BASE?'the build before':'this build with the memory off'})`); console.log('COUNT '+JSON.stringify(N)); console.log(bad.length?'MISMATCH':'MATCH'); process.exit(bad.length?1:0) }
