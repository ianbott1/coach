/* The summer's hard choices (core 94_choices, over 94_meetings) and the short page after them, walked through into the next season in all seven games.
   29 December 2026: they were three meetings with one man each; the same rules hold.

   1. SKIPPED: a summer whose meetings are skipped, one by one or all at once, or left standing while the season is
      begun, ends in exactly the next season (rosters, coaches, fixtures) of a summer that never had them. The
      reference is the build before, when BASE names a folder of its pages; else this build with the meetings taken
      out of the save, and the last line says which.
   2. ANSWERED: every choice that is not already standing is made in turn. It must land in the decision the long page
      reads and show there on the man's own button, the next meeting must come up, and the season must still begin.
   3. A reload in the middle comes back to the same man with the same answers. A save from before the meetings opens
      on the long page. A coach out of a job has none. In a shared seat each coach has their own.

   How it fails: on the build before there are no meetings, so every group is empty, and an empty group is a failure.
     DIST=dist BASE=dist-base node test/summer-meetings.js [lg ...]      last line: MATCH or MISMATCH */
const path=require('path'), fs=require('fs'), crypto=require('crypto'), {load}=require('./harness.js');
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist')), BASE=process.env.BASE?path.resolve(process.env.BASE):null;
const G={nfl:['football-coach-pro.html','Kansas City','Tennessee'],cfb:['football-coach.html','Alabama','Rice'],nba:['basketball-coach-pro.html','Boston','Denver'],
  ncaab:['basketball-coach.html','Duke','Rice'],nhl:['hockey-coach-pro.html','Boston','Toronto'],epl:['soccer-coach.html','Arsenal','Wrexham'],mlb:['baseball-coach-pro.html','Seattle','Colorado','Boston#1']};
const EX=['S','SEA','U','slot','flash','reveal','view','playerSel','LEAGUE','KEYFOR','loadSlot','rebuild','render','newDynasty','simAdvance','openOffseason','commitOffseason','signingOn','signingClose','pxOpen','isHotSeat',
  'mtKeys','mtRedo','hcBriefHTML','mtOn','mtHTML','mtAnswer','mtSkip','mtChoices','mtRecapHTML','mtOpen'];
const h=o=>crypto.createHash('md5').update(JSON.stringify(o)??'').digest('hex').slice(0,10);
const noId=c=>{ const o={}; for(const k in c||{}){ o[k]=Object.assign({},c[k]); delete o[k].id } return o };
/* what your scouts read of a draft class (sr, spot) is written on it by whichever screen looks first and is lost when a save opens: a note, not a result */
const bare=R=>JSON.parse(JSON.stringify(R,(k,v)=>k==='sr'||k==='spot'?undefined:v));
const next=A=>({year:A.SEA.year,rosters:h(bare(A.U.roster)),fixtures:h(A.SEA.sched||A.SEA.weeks),coaches:h([noId(A.U.coach),A.U.oc,A.U.dc])});
const same=(a,b)=>Object.keys(a).filter(k=>a[k]!==b[k]);
const N={brief:0,redo:0,duos:0,skipped:0,answered:0,shown:0,reload:0,old:0,fired:0,seat:0}, bad=[], met={};
const fail=s=>{ bad.push(s); console.log('  FAIL '+s) };
const page=()=>global.__nodes.app?global.__nodes.app.innerHTML:'';
const summer=(file,team,roster)=>{ const A=load({file,expose:EX,settable:['S','slot','flash','reveal','view','playerSel'],keepNodes:true}); const [club,seed]=team.split('#'); A.newDynasty(club,+(seed||5),'T',roster); A.S.watchMode='never'; A.S.guide=false;
  let g=0; while(!A.S.off&&g++<900)A.simAdvance(); return A.S.off?A:null };
/* opened from its save, as a person comes back to it. A commit's own save may still be on its way to the shared store, so
   that is let through first. Both sides of a comparison are opened this way: hockey's summer loses two fields (sr, spot)
   when a save is opened, on the build before as well */
const put=async(A,json)=>{ for(let i=0;i<20;i++)await new Promise(r=>setImmediate(r)); await global.window.storage.set(A.KEYFOR(1),json); A.slot=1; const d=await A.loadSlot(1); A.S=d; A.S.title=false; A.rebuild(); A.flash=null; A.playerSel=null };
/* begin the season as the button does; a coach out of a job takes the first one offered */
const go=A=>{ const y=A.SEA.year; if(A.S.off.act.userOpen&&A.S.off.move===null)A.S.off.move=(A.S.off.jobs[0]&&A.S.off.jobs[0].team)||A.S.myTeam; A.commitOffseason(); return A.SEA.year===y+1 };
const at=A=>{ const M=A.S.off.meet, k=A.mtKeys(M)[M.at]; return {k,c:M.cast[k],O:A.mtChoices(k,M.cast[k])} };
/* what the long page says about him: pressed or not, from his own button */
const amp=s=>String(s).replace(/&/g,'&amp;');
const showsDuo=(A,c,id)=>{ const H=page(), P=A.S.off.picks, has=s=>H.indexOf(s)>=0, not={a:'b',b:'a'}, keep=i=>{ const m=H.match(new RegExp('data-resign="'+i+'"[^>]*aria-pressed="(\\w+)"')); return m&&m[1]==='true' };
  const mind=key=>{ const m=H.match(new RegExp('data-pxkeep="'+amp(key).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'" data-v="(\\d)"')); return m&&m[1]==='0' }, fa=k=>has('data-fatrm="'+amp(k)+'"'), off=k=>(P.offers||[]).some(o=>o[0]===k);
  const want=q=>id===q; if(id==='n'&&c.duo!=='now')return true;
  switch(c.duo){ case 'heir': return (c.a.k==='own'?keep(c.a.i):mind(c.a.key))===want('a');
    case 'money': return c.a.k==='own'?keep(c.a.i)===want('a')&&keep(c.b.i)===want('b'):mind(c.a.key)===want('a')&&mind(c.b.key)===want('b');
    case 'theirs': return keep(c.a.i)===want('a')&&fa(c.b.key)===want('b'); case 'room': case 'seat': return fa(c.a.key)===want('a')&&fa(c.b.key)===want('b');
    case 'trade': return has('data-tcancel')===want('b'); case 'sale': return has('data-bidrm="'+amp(c.b.key)+'"')===want('b')&&new RegExp('class="cand on" data-sell="'+amp(c.o.key).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).test(H)===want('b');
    case 'fees': return has('data-bidrm="'+amp(c.a.key)+'"')===want('a')&&has('data-bidrm="'+amp(c.b.key)+'"')===want('b');
    case 'pick': return has('data-bdrm="'+c[id].pid+'"'); case 'recruit': return has('data-rbrm="'+amp(c[id].key)+'"');
    case 'now': return new RegExp('class="opt on" data-phil="'+{a:'win_now',b:'build',n:'balanced'}[id]).test(H);
    case 'trust': return off(c.b.key)===want('b'); case 'portal': return mind(c.a.key)===want('a')&&off(c.b.key)===want('b'); case 'offers': case 'rivals': return off(c.a.key)===want('a')&&off(c.b.key)===want('b') }
  return false };
const shows=(A,k,c,id)=>{ if(c.duo){ N.duos++; return showsDuo(A,c,id) } k=c.f||k; const H=page(), has=s=>H.indexOf(s)>=0, key=String(c.key||'').replace(/&/g,'&amp;');
  if(c.i!=null){ const m=H.match(new RegExp('data-resign="'+c.i+'"[^>]*aria-pressed="(\\w+)"')); const tag=A.S.off.picks.tag; return !!m&&(id==='tag'?tag===c.i:m[1]===String(id==='keep')) }
  if(c.m==='bid'&&A.LEAGUE.id==='epl')return (A.S.off.picks.bids||[]).includes(c.key)===(id==='yes')&&H.length>5000;
  if(c.m==='fa')return has('data-fatrm="'+key+'"')===(id==='yes');
  if(c.m==='recruit')return has('data-rbrm="'+key+'"')===(id==='yes');
  if(k==='lose'||c.m==='pay'){ const m=H.match(new RegExp('data-pxkeep="'+key.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'" data-v="(\\d)"')); return !!m&&m[1]===(id==='keep'?'0':'1') }
  const o=(A.S.off.picks.offers||[]).find(x=>x[0]===c.key); return (id==='no'?!o:!!o)&&H.length>5000 };

(async()=>{
  const want=process.argv.slice(2).filter(x=>G[x]), T0=Date.now();
  if(BASE&&!fs.existsSync(path.join(BASE,G.nfl[0])))fail('BASE has no pages in it: '+BASE);
  for(const lg of (want.length?want:Object.keys(G))){ met[lg]={stay:0,swap:0,next:0,now:0,argue:0};
    for(const team of G[lg].slice(1)){ const tag=lg+' '+team, file=path.join(DIST,G[lg][0]);
      let ref=null; if(BASE){ const B=summer(path.join(BASE,G[lg][0]),team); if(B)await put(B,JSON.stringify(B.S)); if(!B||!go(B)){ fail(tag+': the build before never began its next season'); continue } ref=next(B) }
      const A=summer(file,team); if(!A){ fail(tag+': no summer'); continue }
      if(typeof A.mtOn!=='function'){ fail(tag+': no meetings on this build'); continue }
      const J=JSON.stringify(A.S), M0=A.S.off.meet;
      if(!M0||M0.err)fail(`${tag}: ${M0?M0.err:'no meetings were set up'}`);
      if(!ref){ await put(A,J); delete A.S.off.meet; if(!go(A)){ fail(tag+': the reference summer never ended'); continue } ref=next(A) }
      /* skipped, four ways */
      const ways={untouched:()=>{},all:()=>A.mtSkip(true),each:()=>{ let g=0; while(A.mtOn()&&g++<9){ met[lg][at(A).k]++; A.mtSkip(false) } },
        'opened, then begun':()=>{ A.render(); if(A.mtOn())A.mtSkip(false) }};
      for(const w in ways){ await put(A,J); ways[w](); if((w==='all'||w==='each')&&A.mtOn())fail(`${tag} ${w}: still in a meeting`);
        if(!go(A)){ fail(`${tag} ${w}: the season did not begin`); continue } const d=same(ref,next(A)); if(d.length)fail(`${tag} skipped (${w}): ${d.join(', ')} differ`); else N.skipped++ }
      /* a save made before the meetings existed */
      await put(A,J); delete A.S.off.meet; delete A.S.off.brief; const old=JSON.stringify(A.S); await put(A,old); A.signingClose(); A.render(); if(A.mtOn()||/class="mtg[ "]/.test(page()))fail(tag+': an old save opened on a meeting'); else N.old++;
      /* answered: every choice that is not standing, at every meeting it can be made in */
      /* a farewell lies over the first meeting where an old hand has retired, and a long pay list is folded: both are opened here */
      const seen={}; for(let round=0;round<3;round++){ await put(A,J); A.signingClose(); if(A.pxOpen)A.pxOpen.mine=true; const did=[]; let g=0;
        while(A.mtOn()&&g++<9){ const x=at(A), before=JSON.stringify(A.S.off.picks), O=x.O.filter(o=>!o.on); A.render();
          const H=page(); if(!/class="mtg[ "]/.test(H)||x.O.some(o=>H.indexOf('data-mt="'+o.id+'"')<0))fail(`${tag} ${x.k}: the screen does not draw its choices`);
          if(x.O.filter(o=>o.on).length!==1)fail(`${tag} ${x.k}: ${x.O.filter(o=>o.on).length} choices read as standing`);
          const o=O[round]||null;
          if(!o){ const on=x.O.find(q=>q.on); A.mtAnswer(on.id); if(JSON.stringify(A.S.off.picks)!==before)fail(`${tag} ${x.k}: agreeing with what stands wrote something`); did.push([x.k,x.c,on.id]); continue }
          A.mtAnswer(o.id); seen[x.k]=1; if(JSON.stringify(A.S.off.picks)===before)fail(`${tag} ${x.k} ${o.id}: nothing was decided`);
          did.push([x.k,x.c,o.id]);
          /* half way: the same man, the same answers, after a reload */
          if(A.mtOn()){ const a=JSON.stringify([A.S.off.meet,A.S.off.picks]), t=A.mtHTML(); await put(A,JSON.stringify(A.S)); if(!A.mtOn()||JSON.stringify([A.S.off.meet,A.S.off.picks])!==a||A.mtHTML()!==t)fail(`${tag} ${x.k}: a reload came back somewhere else`); else N.reload++ } }
        A.view='offseason'; A.render(); if(/class="mtg[ "]/.test(page()))fail(tag+': the last answer did not lead to the page');
        /* the short page: what was chosen, no list to scroll, a way to every detail; one choice gone back over and put back */
        { const H=page(); if(!/class="hcbrief"/.test(H)||!/data-hcfull="1"/.test(H)||(H.match(/data-mtredo/g)||[]).length<did.length)fail(tag+': the short page is missing something'); else if(/data-fatadd|data-bdadd|data-pxoff/.test(H))fail(tag+': the short page has a long list on it'); else N.brief++;
          const L=did[did.length-1], P0=JSON.stringify(A.S.off.picks), other=(A.mtChoices(L[0],L[1])||[]).find(o=>!o.on);
          if(!A.mtRedo(L[0])||!A.mtOn())fail(`${tag} ${L[0]}: no going back over it`); else { A.mtAnswer(other.id); if(A.mtOn()||JSON.stringify(A.S.off.picks)===P0)fail(`${tag} ${L[0]}: going back over it did not take`); A.mtRedo(L[0]); A.mtAnswer(L[2]); if(!A.mtOn()&&(A.mtChoices(L[0],L[1]).find(o=>o.on)||{}).id===L[2])N.redo++; else fail(`${tag} ${L[0]}: it did not go back`) } }
        A.S.off.full=1; A.render();
        for(const [k,c,id] of did){ const o=A.mtChoices(k,c).find(q=>q.on); if(!o||(o.id!==id))fail(`${tag} ${k} ${id}: stands as ${o&&o.id}`); else if(!shows(A,k,c,id))fail(`${tag} ${k} ${c.n} ${id}: the long page does not show it`); else N.shown++ }
        if(did.length&&!/mtrecap/.test(page()))fail(tag+': no line from the choices on the full page');
        const b=A.LEAGUE.ui.offseasonBlock();
        if(b){ console.log(`  ${tag} round ${round+1}: the page asks first: ${b}`); const x=did.find(q=>A.S.off.picks.resign&&q[1].i!=null&&A.S.off.picks.resign[q[1].i]); if(x)A.S.off.picks.resign[x[1].i]=false }
        if(!go(A))fail(`${tag} round ${round+1}: answered, and the season did not begin (${A.LEAGUE.ui.offseasonBlock()})`); else N.answered++ }
      met[lg].tried=(met[lg].tried||0)+Object.keys(seen).length;
      /* out of a job: no meetings, and the summer still ends */
      await put(A,J); A.S.off.act.userOpen=true; A.S.off.move=null; delete A.S.off.meet; A.mtOpen(); if(A.S.off.meet||A.mtOn())fail(tag+': a coach out of a job was given meetings'); else N.fired++ }
    /* a shared seat: each coach has their own, and the season begins after the last */
    { const [f,t1,t2]=G[lg], A=summer(path.join(DIST,f),t1,[{team:t1,name:'Coach A'},{team:t2,name:'Coach B'}]);
      if(!A||typeof A.mtOn!=='function')fail(lg+': no shared summer'); else { const y=A.SEA.year, who=[]; let g=0;
        while(A.SEA.year===y&&g++<4&&A.S.off){ if(A.S.off.meet)who.push(A.S.off.meet.team+(A.S.off.meet.cast.stay?':'+A.S.off.meet.cast.stay.n:'')); A.mtSkip(true); if(A.S.off.act.userOpen&&A.S.off.move===null)A.S.off.move=(A.S.off.jobs[0]&&A.S.off.jobs[0].team)||A.S.myTeam; A.commitOffseason() }
        if(A.SEA.year!==y+1||new Set(who).size<2)fail(`${lg} shared seat: ${who.join(' / ')||'nobody'}, year ${A.SEA.year-y}`); else N.seat++ } }
    console.log(`${lg}: meetings ${JSON.stringify(met[lg])}, ${Math.round((Date.now()-T0)/1000)}s`);
    /* who the season is built round comes up only where nothing sharper does, so its absence is no fault */
    if(!met[lg].stay||!met[lg].swap||!(met[lg].next||lg==='epl'))fail(`${lg}: a choice never came up`) }
  for(const k in N)if(!N[k])fail('group never ran: '+k);
  console.log(JSON.stringify(N)); console.log(`${bad.length?'MISMATCH '+bad.length+' faults':'MATCH'} (skipped summers held against ${BASE?'the build in '+BASE:'this build without the meetings'})`); process.exit(bad.length?1:0) })();
