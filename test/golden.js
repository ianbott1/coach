/* Golden master: plays full seeded careers headlessly and fingerprints
   everything the simulation produces. A refactor that is meant to change
   no behaviour must leave every fingerprint unchanged.

     node test/golden.js [file.html] [--write | --check]  (default: print) */
const fs = require('fs'), path = require('path'), crypto = require('crypto');

function load(file) {
  let js = fs.readFileSync(file, 'utf8')
    .split('<script>')[1].split('</script>')[0]
    .replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/, '');
  const mem = {};
  global.setTimeout = () => 0; global.clearTimeout = () => {};   // no async ticks
  global.window = {
    storage: { get: async k => mem[k] !== undefined ? {key:k, value:mem[k]} : null,
               set: async (k,v) => { mem[k]=v; return {}; },
               delete: async k => { delete mem[k]; return {}; },
               list: async () => ({keys:Object.keys(mem)}) },
    addEventListener: () => {}, innerWidth: 390, matchMedia: () => ({matches:false})
  };
  const nodes = {};
  const mk = () => ({ innerHTML:'', onclick:null, oninput:null, value:'1', dataset:{},
    setAttribute(){}, scrollIntoView(){}, classList:{toggle(){},add(){},remove(){}},
    focus(){}, setSelectionRange(){} });
  const node = id => (typeof id === 'string' ? (nodes[id] = nodes[id] || mk()) : mk());
  global.__nodes = nodes; 
  global.document = { getElementById: node, querySelector: node, querySelectorAll: () => [],
    createElement: () => mk(), body:{classList:{toggle(){}}}, addEventListener(){} };
  // live getters: U, SEA, S, live are reassigned with `let`, so capture by closure
  // each game gets its own window and document: a save the game finishes
  // later must land in its own storage, not in whichever game loaded last
  const W=global.window, D=global.document;
  return new Function('window','document', js + `
    return { leagueId(){return LEAGUE.id}, pictureHTML(){ return typeof nflPicture==='function'?nflPicture():'' }, get CONF(){return CONF}, portalPreview(){return LEAGUE.offseason.portalPreview?LEAGUE.offseason.portalPreview(U):[]}, portalIn(){return S.lastPortalIn||null}, titleHTML(){ renderTitle(); return __nodes.app?__nodes.app.innerHTML:'' }, tradeOffers(i){return nflTradeOffers(U,S.myTeam,i,(S.coaches||[]).map(c=>c.myTeam))}, tradeValue(p){return tradeValue(p)}, faPreview(){return typeof nflFreeAgentPreview==='function'?nflFreeAgentPreview(U,S.myTeam):[]}, draftClass(){return typeof nflDraftClass==='function'?nflDraftClass(U,S.myTeam):null}, recruitFocus(){return LEAGUE.offseason.recruitFocus}, seasonGradeFor(w,l,r,e){return seasonGrade(w,l,r,e||expectations())}, setPlan(p){plan=p}, LEAGUE_CAP(){return LEAGUE.cap}, seasonProto(){return Season.prototype}, homeFieldOf(u,t){return homeField(u,t)}, LEAGUE_HFA(){return LEAGUE.tuning.hfa}, offseasonBlock(){return LEAGUE.ui.offseasonBlock()},
      view(v,sub){ view=v; if(sub)dynTab=sub; flash=null; render(); return __nodes.app?__nodes.app.innerHTML:'' }, signingOn(){return typeof signingOn==='function'&&signingOn()}, meetOn(){ return typeof mtOn==='function'&&mtOn() }, meetSkip(){ mtSkip(false) }, signingPlay(){signingPlay()}, render, newDynasty, doAdvance, liveTick, answerLive, openOffseason, commitOffseason,
      get S(){return S}, get SEA(){return SEA}, get U(){return U}, get live(){return live}, get SHEETS(){return typeof SHEETS!=='undefined'?SHEETS:{}},
      NAMES, get CONF(){return CONF}, loadCoach, stashCoach,
      /* round 172: every man the out-of-position cost would charge, over ALL slots (the deep aggregators charge
         bench men too), so the summer can be audited through this loader rather than a probe: commitOffseason
         needs the draft state the UI builds, and a probe cannot reach it. */
      /* round 172: seat a man where he does not belong, so the summer can be asked whether a deliberate seating
         and its stamp SURVIVE the draft and the signings, not only whether the summer invents one. */
      oopSeat(){ if(typeof swapRoles!=="function"||typeof oopCostAt!=="function")return null;
        const R=SEA.roster[S.myTeam]; if(!R)return null;
        let bi=-1,best=-1; for(let j=POS.length;j<R.length;j++){ if(!R[j])continue;
          if(POS[j%POS.length].side===POS[0].side)continue; if(R[j].r>best){best=R[j].r;bi=j} }
        if(bi<0)return null; swapRoles(0,bi);
        return {seat:POS[0].p, was:POS[bi%POS.length].p, r:best, cost:oopCostAt(R[0],0), np:R[0].np, name:R[0].n} },
      oopAudit(opt){ if(typeof oopCostAt!=="function")return null; const O=opt||{};
        let n=0, men=0, np=0; const ex=[];
        Object.keys(SEA.roster||{}).forEach(t=>{ if(O.skipMine&&t===S.myTeam)return;
          (SEA.roster[t]||[]).forEach((p,i)=>{ if(!p)return; men++;
          if(p.np!=null){ np++; if(ex.length<4)ex.push(t+' slot '+i+' stamped '+p.np+' cost '+oopCostAt(p,i)) }
          if(oopCostAt(p,i))n++ }) });
        return {year:SEA.year, engV:ENGINE_V, men:men, charged:n, stamped:np, mine:O.skipMine?'excluded':'included', ex:ex} },
      /* round 172: follow ONE man by name, to answer where a deliberate seating actually ENDS UP. An audit showing
         0 stamped fits two outcomes: he went back to his own column, or he is still in the seat with his stamp
         wiped, which would make a free permanent conversion out of one season's cost. */
      oopTrack(name){ if(!name||typeof oopCostAt!=="function")return null;
        const out=[];
        Object.keys(SEA.roster||{}).forEach(t=>{ (SEA.roster[t]||[]).forEach((p,i)=>{ if(!p||p.n!==name)return;
          out.push({team:t, slot:i, column:POS[i%POS.length].p, starter:i<POS.length, own:p.p==null?null:p.p,
                    np:p.np==null?null:p.np, cost:oopCostAt(p,i), r:p.r}) }) });
        return {name:name, found:out.length, where:out} },
      async loadSave(json){ await window.storage.set(KEYFOR(1),json); slot=1;
        const d=await loadSlot(1); S=d; S.title=false; rebuild(); S.expNow=S.expNow||expectations(); flash=null; render(); },
      teamPages(){ return NAMES.map(t=>teamCard(t)) },
      cards(){ return (S.history||[]).map(h=>[seasonCardText(h,h.team||S.myTeam),seasonCardSVG(h,h.team||S.myTeam)]) },
      // draw every tab and sub-tab, so a broken view can't hide off-screen
      allViews(){ const out=[]; const V=[view,teamTab,dynTab,pollTab,postTab];
        const set=(a,b,c,d,e)=>{view=a;teamTab=b;dynTab=c;pollTab=d;postTab=e;flash=null;render();
          out.push(__nodes.app?__nodes.app.innerHTML:'')};
        ['overview','roster'].forEach(t=>set('team',t,dynTab,pollTab,postTab));
        set('scores',teamTab,dynTab,pollTab,postTab);
        ['poll','cfp'].forEach(t=>set('poll',teamTab,dynTab,t,postTab));
        ['bracket','field','bowls'].forEach(t=>set('scores',teamTab,dynTab,pollTab,t));   // the bracket lives under Scores once the season ends
        set('stand',teamTab,dynTab,pollTab,postTab);
        ['program','teams','coaches','shared'].forEach(t=>set('dyn',teamTab,t,pollTab,postTab));
        [view,teamTab,dynTab,pollTab,postTab]=V; flash=null; render(); return out; },
      schedule(seed){ const u=newUniverse(seed*7919+13); syncConf(u);
        return new Season(u,(seed*2654435761)>>>0).sched.map(g=>[g.week,g.home,g.away,!!g.neutral,g.site||'']); } };`)(W,D);
}

// every tab: college football's sub-tabs by name; other leagues, each view and dynasty tab
const views = api => api.leagueId()==='cfb' ? api.allViews()
  : ['team','scores','poll','stand'].map(v=>api.view(v)).concat(['program','teams','coaches','shared'].map(d=>api.view('dyn',d)));
const h = o => crypto.createHash('sha256').update(JSON.stringify(o)).digest('hex').slice(0,16);

function career(file, team, seed, seasons) {
  const api = load(file);
  api.newDynasty(team, seed, 'Test Coach');
  if (process.env.OOPSEAT) { const __s=api.oopSeat();
    if (__s && __s.name) globalThis.__oopSeated = __s.name;
    console.log('OOPSEAT seated: ' + JSON.stringify(__s)); }
  const out = []; const screens = [];
  const grab = () => screens.push(global.__nodes.app ? global.__nodes.app.innerHTML : '');
  for (let y = 0; y < seasons; y++) {
    let guard = 0;
    while (api.SEA.phase !== 'done' && guard++ < 600) {     // an NBA season is 120 steps
      api.doAdvance(); grab();
      if (api.SEA.step === 7) screens.push(...views(api));
      let g = 0;
      while (api.live && !api.live.done && g++ < 800) {
        const L = api.live;
        if (L.ask) api.answerLive(L.ask.dp.opts[(y + g) % L.ask.dp.opts.length][0]);
        else api.liveTick();
      }
    }
    const SEA = api.SEA;
    const games = [].concat(...SEA.weeks.map(w => w.games)).map(g => [g.home,g.away,g.hp,g.ap]);
    const post = (api.leagueId()==='cfb'
        ? [].concat(SEA.bowls, SEA.rounds.r1, SEA.rounds.qf, SEA.rounds.sf, SEA.rounds.fin)
        : [].concat(...SEA.postPools()))
      .map(g => [g.home,g.away,g.hp,g.ap,g.title||'']);
    const season = {
      year: SEA.year, games: h(games), post: h(post), champion: SEA.champion,
      rec: h(SEA.rec), poll: h(SEA.poll.order()), heis: h(((SEA.mvpRace||SEA.heisman).call(SEA,10)||[]).map(x=>[x.n,x.t,x.p])),
    };
    screens.push(...views(api));
    api.openOffseason();
    for (let k = 0; k < 60 && api.signingOn && api.signingOn(); k++) { grab(); api.signingPlay(); api.render(); }   // round 174: a farewell lies over it; carry on, as a player would
    for (let n = 0; n < 5 && api.meetOn(); n++) { grab(); api.meetSkip(); api.render(); }   // the summer's hard choices, one by one
    grab();          // the short page after them
    const S = api.S;
    if (S.off && S.off.brief) { S.off.full = 1; api.render(); grab(); delete S.off.full; }   // and every detail of the summer, the long page as before (29 December 2026)
    if (S.off && S.off.act.userOpen && S.off.move === null)
      S.off.move = (S.off.jobs[0] && S.off.jobs[0].team) || S.myTeam;
    if (process.env.OOPCHECK) {
      /* BEFORE the summer: the only moment a computer club's stamp can be seen, since the summer wipes stamps and
         "0 stamped afterwards" is then true by construction. Excludes the user's own club, so anything here came
         from a non-user path: auto, injuries, or a sport's own staff swap. */
      console.log('OOPCHECK others before the summer: ' + JSON.stringify(api.oopAudit({skipMine:true})));
      if (process.env.OOPSEAT && globalThis.__oopSeated)
        console.log('OOPTRACK before the summer: ' + JSON.stringify(api.oopTrack(globalThis.__oopSeated)));
    }
    api.commitOffseason();
    if (process.env.OOPCHECK) {
      console.log('OOPCHECK after the summer: ' + JSON.stringify(api.oopAudit()));
      if (process.env.OOPSEAT && globalThis.__oopSeated)
        console.log('OOPTRACK after the summer: ' + JSON.stringify(api.oopTrack(globalThis.__oopSeated)));
    }
    if (process.env.HISTORY_OUT) require('fs').appendFileSync(process.env.HISTORY_OUT, JSON.stringify(S.history[S.history.length-1])+'\n');
    season.history = h(S.history[S.history.length-1]);
    // STRIP=at,ar hashes the universe without those keys (to show a change that only adds fields moved nothing else)
    season.universe = h(process.env.STRIP ? JSON.parse(JSON.stringify(api.S.uStart, (k,v) => process.env.STRIP.split(',').includes(k) ? undefined : v)) : api.S.uStart);
    grab();
    /* SCREENS=dir writes each season's screen text, so a screens-only change can be read, not just hashed.
       RAW=1 with it writes the markup instead of the text: the hash is over the markup, so a change that moves it
       without moving a word (a class, an attribute, an HTML comment, one blank line) shows up as a hash that moved
       over a text diff of nothing. That cost half an hour in round 137, twice. */
    if (process.env.SCREENS) require('fs').writeFileSync(require('path').join(process.env.SCREENS, `${team}#${seed}-${SEA.year}.txt`),
      process.env.RAW ? screens.join('\n=====\n')
        : screens.map(x => x.replace(/<[^>]+>/g,' ').replace(/[ \t]+/g,' ').replace(/\s*\n\s*/g,'\n')).join('\n=====\n'));
    season.screens = h(screens.splice(0));
    out.push(season);
  }
  return out;
}

const args = process.argv.slice(2);
const file = args.find(a => a.endsWith('.html')) || path.join(__dirname,'..','dist','football-coach.html');
const probe = load(file), LG = probe.leagueId();
const CASES = LG==='cfb' ? [['Alabama',1,4],['Rice',2024,4],['Oregon',777,3],['Kent State',31337,3]]
  : LG==='ncaab' ? [['Duke',1,2],['Coppin State',2024,2],['Gonzaga',777,2]]    // 365 teams: shorter careers
  : LG==='nba' ? [['Boston',1,2],['Detroit',777,2]]
  : LG==='nhl' ? [['Boston',1,2],['Edmonton',777,2]]
  : LG==='mlb' ? [['Seattle',1,2],['Colorado',777,2]]
  : LG==='epl' ? [['Arsenal',1,2],['Wrexham',777,2]]
  : [['Kansas City',1,4],['Tennessee',2024,4],['Detroit',777,3],['NY Giants',31337,3]];
// --fast (round 80): the quick tier's fingerprint, one career's first season (its own file, golden-fast-*.json), for a
// check on every change; the full fingerprint before a release
const FAST = args.includes('--fast');
const result = {};
for (const [t,s,n] of (FAST ? [[CASES[0][0], CASES[0][1], 1]] : CASES)) result[t+'#'+s] = career(file, t, s, n);
// Schedules for many 2026 universes. Careers alone only see four opening
// seasons, which missed the double-booking bug entirely.
if (!FAST) { const api = load(file);
  const sch = [];
  for (let s = 1; s <= 60; s++) {
    const pull = api.schedule(s);
    sch.push(h(pull));
  }
  result['schedules#60'] = [{ all: h(sch) }];
}
const fp = h(result);
const GOLD = path.join(__dirname, (FAST?'golden-fast':'golden')+(LG==='cfb' ? '' : '-'+LG)+'.json');
/* Every run ends with exactly one verdict line: MATCH or MISMATCH.
     node test/golden.js [file.html]                    compare with golden.json
     node test/golden.js [file.html] --write --note "…"  re-record, then compare
     node test/golden.js [file.html] --dump             print fingerprints, then compare */
if (args.includes('--dump')) console.log(JSON.stringify(result, null, 1));
if (args.includes('--write')) {
  const ni = args.indexOf('--note'), note = ni >= 0 ? args[ni+1] : null;
  if (!note) { console.log('refusing to re-record without --note "why behaviour changed"');
               console.log('MISMATCH (nothing recorded)'); process.exit(1); }
  const prev = fs.existsSync(GOLD) ? JSON.parse(fs.readFileSync(GOLD,'utf8')) : {};
  const log = (prev.log || (prev.fp ? [{fp:prev.fp, note:'recorded from the published build (cf06b22)'}] : []))
    .concat([{fp, from: prev.fp || null, note}]);
  fs.writeFileSync(GOLD, JSON.stringify({fp, log, result}, null, 1));
  console.log('recorded', prev.fp || '(none)', '->', fp);
}
const g = JSON.parse(fs.readFileSync(GOLD,'utf8'));
if (g.fp === fp) { console.log('MATCH ' + fp + '  (' + path.relative(process.cwd(), file) + ')'); }
else {
  for (const k in result) result[k].forEach((s,i) => { for (const f in s)
    if (!g.result[k] || !g.result[k][i] || JSON.stringify(s[f]) !== JSON.stringify(g.result[k][i][f]))
      console.log('  differs:', k, 'season', i+1, f); });
  console.log('MISMATCH ' + g.fp + ' expected, got ' + fp + '  (' + path.relative(process.cwd(), file) + ')');
  process.exit(1);
}
