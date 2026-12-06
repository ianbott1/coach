/* An absence is counted in the club's own games (round 137; Muse: "Injuries are counted in game days. Out 105 more
   game days should be games").
   A step is a calendar day in the three daily leagues, so the number an absence carries is not a count of the
   club's games: hockey's regular season is 194 steps and 84 games. An earlier pass built the relabel Muse asked for
   and reverted it, because calling 194 steps "194 games" makes a true statement false. The fix is to count the
   club's own games inside those steps.
   THIS TEST OBSERVES. The first version computed what it expected with the same window the code uses, so an error
   in the window itself would have passed on both sides. Instead it reads the number off the screen's own markup,
   then plays one advance at a time and counts the games the club really played before the man came back. The games
   come from the gains in SEA.weeks, never from SEA.sched, so the schedule's arithmetic is not an input to the
   expectation. One advance at a time and not doAdvance: in a daily league one press skips the days you don't play,
   so a man can come back in the middle of a press.
   Soccer is deliberately NOT counted in games: a cup week is two advances on one step, so an absence there is
   counted in match-parts and "matches" is close to true (284 of 298 exact, against 263 counting games). The two
   football leagues keep weeks, where a step is a week. This test holds all three lines.
   Six games and not seven: college basketball is left out because nothing here touches it. It has no LEAGUE.daily,
   so the badge and the roster screen print the raw step count with the league's own word before this change and
   after it, and its goldens do not move. The tier line says so rather than "all seven", which it said for an
   afternoon while loading six.
   Groups: games (a man who came back missed exactly the games the screen promised), endless (a spell the fixture
   list runs out under promises the games left in the season, and they are the games he missed), fallback (with no
   games left to count at all, the words are days and never "game days": Muse's own string), panel (the injury
   report agrees with the roster screen for the same man on the same day), badge (so does the short badge), screen
   (the badge as a real screen draws it, read out of rosterView, the team page and baseball's staff card), weeks
   (pro and college football untouched), digest (a sim digest counts from the day of the injury, not from today),
   matches (soccer untouched), reach (every group had cases). panel is a
   consistency check between two screens and passes on the published build too, where both were wrong together;
   the groups that carry the fault are games, endless, fallback, badge and screen.
     node test/injury-games.js          last line: MATCH or MISMATCH
     DIST=. node test/injury-games.js   the published build: games 47 of 61, endless 21 of 21, fallback 3 of 3,
                                        badge 71 of 85, screen 17 of 26 and digest empty, so 160 failed */
const path=require('path'); const {load}=require('./harness.js');
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
const GAMES=[['nhl','hockey-coach-pro.html','Vegas'],['mlb','baseball-coach-pro.html','Seattle'],
  ['nba','basketball-coach-pro.html','Orlando'],['epl','soccer-coach.html','Arsenal'],
  ['nfl','football-coach-pro.html','Denver'],['cfb','football-coach.html','Alabama']];
const K=['games','endless','fallback','panel','badge','screen','digest','weeks','matches','reach'];
const ran={}, hurt={}; K.forEach(k=>{ran[k]=0;hurt[k]=0});
let bad=0; const ok=(k,c,m)=>{ran[k]++; if(!c){bad++; hurt[k]++; if(bad<=24)console.log('  FAIL '+m)}};
/* the badge's number has no space after it ("105d"), so no trailing \s here */
const num=s=>{ const m=/^(\d+)/.exec(s||''); return m?+m[1]:null };
const unit=s=>{ const m=/^\d+\s+(\S+)/.exec(s||''); return m?m[1]:null };

for(const [id,f,team] of GAMES){
  /* which leagues owe a game count is a decision about the sport, never LEAGUE.outInGames: keyed on the flag, the
     groups that matter did not run at all on the build that lacks it, and this test said MATCH on the build it
     exists to fail. CLAUDE.md records that, in my own words, from an hour before I did it. */
  const counts=['nhl','mlb','nba'].indexOf(id)>=0;
  const A=load({file:path.join(DIST,f),expose:['S','SEA','LEAGUE','newDynasty','rosterOf','injuryHTML','outFor',
    'injSeason','stepWord']});
  A.newDynasty(team,5,'T');
  const hurtWas=bad;
  /* what the roster screen prints for each hurt man, by slot. rosterOf draws one row per non-empty slot, starters
     then depth, in slot order, so the nth row is the nth non-empty slot. Matched by slot and not by name: a club
     can carry two men of one name, and then a fit namesake reads as the injured one. */
  const screenBySlot=t=>{ let h=''; try{ h=String(A.rosterOf(t)||'') }catch(e){ return {} }
    const R=(A.SEA.roster&&A.SEA.roster[t])||[], slots=[]; R.forEach((p,i)=>{ if(p)slots.push(i) });
    const o={}; h.split('class="prow2').slice(1).forEach((r,j)=>{
      const m=/class="outtag">out ([^<]+)</.exec(r); if(m&&slots[j]!=null)o[slots[j]]=m[1].trim() });
    return o };
  /* and what the injury report prints, by slot: one row per entry, in the order injuryHTML was handed them */
  const panelBySlot=(t,act)=>{ let h=''; try{ h=String(A.injuryHTML(act,t)||'') }catch(e){ return {} }
    const o={}; [...h.matchAll(/<div class="psub">([\s\S]*?)<\/div>/g)].forEach((m,i)=>{ const e=act[i]; if(!e)return;
      o[e.idx]=m[1].replace(/<[^>]+>/g,'').replace(/&[a-z#0-9]+;/g,' ').replace(/\s+/g,' ').trim() });
    return o };
  const track={}, done=[];
  let wkSeen=A.SEA.weeks.length, read=0;
  for(let k=0;k<420&&A.SEA&&A.SEA.phase==='week';k++){
    Object.keys(A.SEA.roster||{}).forEach(t=>{
      let act=[]; try{ act=(A.SEA.talent.active(t)||[]).filter(e=>e&&e.w) }catch(e){ return }
      if(!act.length)return;
      const fresh=act.filter(e=>!track[t+'#'+e.idx]); if(!fresh.length)return;
      const sc=screenBySlot(t), pn=panelBySlot(t,act);
      fresh.forEach(e=>{ read++;
        track[t+'#'+e.idx]={t:t,idx:e.idx,who:e.who||e.k,w:e.w,susp:!!e.susp,
          screen:sc[e.idx]||'(no row)',panel:pn[e.idx]||'(no row)',
          badge:(()=>{ try{ return String(A.outFor(e.w,t)) }catch(err){ return '(threw)' } })(),
          season:(()=>{ try{ return !!A.injSeason(e.w) }catch(err){ return false } })(),
          games:0,advs:0} }) });
    A.SEA.userTeam=A.S.myTeam;
    try{ A.SEA.advance() }catch(e){ break }
    const gained={};
    for(let i=wkSeen;i<A.SEA.weeks.length;i++)((A.SEA.weeks[i]||{}).games||[]).forEach(g=>{
      gained[g.home]=(gained[g.home]||0)+1; gained[g.away]=(gained[g.away]||0)+1 });
    wkSeen=A.SEA.weeks.length;
    Object.keys(track).forEach(key=>{ const r=track[key]; r.games+=(gained[r.t]||0); r.advs++;
      let still=false; try{ still=(A.SEA.talent.active(r.t)||[]).some(e=>e.idx===r.idx) }catch(e){}
      if(!still){ r.back=true; done.push(r); delete track[key] } });
  }
  const left=Object.keys(track).map(k=>track[k]);
  const all=done.concat(left);
  all.forEach(r=>{
    const n=num(r.screen), u=unit(r.screen);
    if(counts){
      /* the screen's own promise against the games the club really played while he was out. A man still out when
         the regular season ended has the games left in it, and those are the games he missed. */
      if(n!=null&&/^games?$/.test(u||''))
        ok(r.back?'games':'endless',n===r.games,
          `${id}: ${r.t} ${r.who} read "out ${r.screen}" and missed ${r.games} games over ${r.advs} advances`);
      else
        ok('fallback',/^days?$/.test(u||''),
          `${id}: ${r.t} ${r.who} read "out ${r.screen}" where no game count was to be had, and days is the only true word`);
      /* the short badge: it must agree with the roster screen about the same man on the same day, and where that is
         a game count, with the games he really missed. Against the screen alone it would pass on the old build,
         where both printed the same wrong number. */
      ok('badge',num(r.badge)===n&&(!/^games?$/.test(u||'')||num(r.badge)===r.games),
        `${id}: ${r.t} ${r.who} badge "OUT ${r.badge}", roster screen "out ${r.screen}", games really missed ${r.games}`);
      // the panel's own wording is "out 7 more games rated 66": its own word order, the same number and unit
      if(!r.susp&&!r.season&&/^out \d/.test(r.panel)){
        const pt=r.panel.replace(/^out /,'').replace(/^(\d+) more /,'$1 ');
        ok('panel',num(pt)===n&&unit(pt)===u,
          `${id}: ${r.t} ${r.who} panel "${r.panel}" against roster screen "out ${r.screen}"`);
      }
    }else{
      // untouched: the raw step count and the league's own word for a step
      const w=A.stepWord(r.w);
      ok(id==='epl'?'matches':'weeks',n===r.w&&u===w.split(' ')[0]&&(u!=='game'||w==='game'),
        `${id}: ${r.t} ${r.who} read "out ${r.screen}" where this league should still read "${r.w} ${w}"`);
    }
  });
  /* the no-count case, built rather than waited for: it turned up once in the 82 absences a 400-advance run saw
     across the three leagues (61 ran their course, 21 were still out at the end), on a man hurt at the last step of
     the regular season, and it is the case that still printed Muse's own string.
     What is set here is exactly the state under test, an absence, and the rule is a display rule over SEA.sched
     and SEA.step; nothing about the season that was played is being faked. */
  if(counts){
    const t=Object.keys(A.SEA.roster)[0], R=A.SEA.roster[t];
    let slot=0; while(slot<R.length&&!R[slot])slot++;
    A.SEA.talent.inj[t]=[{m:0,w:105,k:(R[slot]&&R[slot].p)||'C',idx:slot,who:(R[slot]&&R[slot].n)||'X',rating:70}];
    const txt=(screenBySlot(t)||{})[slot]||'(no row)';
    ok('fallback',/^105 days$/.test(txt),
      `${id}: past the last fixture a 105-step absence reads "out ${txt}", and "game days" is the string Muse reported`);
    ok('badge',/^105d$/.test(String(A.outFor(105,t))),
      `${id}: past the last fixture the badge reads "OUT ${A.outFor(105,t)}"`);
    A.SEA.talent.inj[t]=[];
  }
  /* the badge as a real screen draws it, and not outFor's return value. FIVE screens print it, and the grep I
     trusted when this went in found three: baseball's pitching staff card (baseball/75_screens) and hockey's rest
     of the squad (leagues/nhl/97_deepviews) were both calling outFor with no club, so they printed days where the
     roster screen beside them counted games. Each site is reached on purpose here and the group fails if any of
     them drew nothing, because a site that stops rendering would otherwise pass on the strength of the others.
     Its own load, because the sweep above has played the season out. Observed like everything else here: read the
     badge off the markup, then play on one advance at a time and count the club's played games out of SEA.weeks
     until he is back. The seat is set only to render and put back before every advance, so whose seat it is never
     reaches the engine. */
  if(counts){
    const C=load({file:path.join(DIST,f),expose:['S','SEA','LEAGUE','newDynasty','rosterView','teamPageView','tpPick',
      'POS','BK'],settable:['tpPick']});
    C.newDynasty(team,5,'T');
    const NP=(C.POS||[]).length, seat0=C.S.myTeam;
    /* hockey's rest-of-the-squad rows are read and labelled here but NOT required, because no absence can reach
       them: pickInjuredPos returns a starter's slot (0 to POS.length-1) and only soccer (sportInjSlot) and pro
       football (sportInjExtra) ever go deeper, so in these three leagues nobody below the first line is ever hurt.
       Measured: 1,367 absence-days over 200 hockey steps, every one of them a starter. The same is why the backup
       rows of the depth view and the team page's second row never carry a badge either. The parser keeps all three
       so that the day the engine spreads injuries deeper, the check is already there. */
    const SITES=id==='mlb'?['depth row','team page','staff card']:['depth row','team page'];
    const got={}, targets={};
    /* rosterView carries three of the five: the depth rows, baseball's staff card (its rows are the ones with
       data-role) and hockey's rest of the squad (after its own group head). A staff row carries data-feat too, so
       without the data-role test it reads as a depth row and a failure names the wrong screen. The slot comes off
       the row's own button: data-feat and data-role are the slot itself, data-promo is the man ahead of him. */
    const readRoster=()=>{ let h=''; try{ h=String(C.rosterView()||'') }catch(e){ return [] }
      const cut=h.indexOf('<div class="grouphead">Bench</div>'), out=[];   // round 137: the heading was "The rest of the squad" (Ian: no "rest of X" in any sport)
      [[h.slice(0,cut<0?h.length:cut),false],[cut<0?'':h.slice(cut),true]].forEach(([part,deep])=>{
        part.split('class="prow2').slice(1).forEach(ch=>{
          const m=/class="outtag">OUT ([^<]+)</.exec(ch); if(!m)return;
          const rm=/data-role="(\d+)"/.exec(ch), sm=/data-feat="(\d+)"/.exec(ch), bm=/data-promo="(\d+)"/.exec(ch);
          if(rm)out.push(['staff card',+rm[1],m[1].trim()]);
          else if(deep&&bm)out.push(['deep view',C.BK(+bm[1]),m[1].trim()]);
          else if(sm)out.push(['depth row',+sm[1],m[1].trim()]);
          else if(bm)out.push(['depth row',C.BK(+bm[1]),m[1].trim()]) }) });
      return out };
    // the team page draws the spot it is opened on: the starter's row, then the man behind him
    const readTeamPage=base=>{ C.tpPick=base; let h='';
      try{ h=String(C.teamPageView()||'') }catch(e){ C.tpPick=null; return [] }
      C.tpPick=null;
      const rows=h.split('class="prow2').slice(1), out=[];
      [[0,base],[1,C.BK(base)]].forEach(([j,slot])=>{
        const m=/class="outtag">OUT ([^<]+)</.exec(rows[j]||''); if(m)out.push(['team page',slot,m[1].trim()]) });
      return out };
    let seen=C.SEA.weeks.length;
    for(let k=0;k<420&&C.SEA&&C.SEA.phase==='week';k++){
      if(SITES.some(s=>!got[s])){
        for(const t of Object.keys(C.SEA.roster||{})){
          let act=[]; try{ act=(C.SEA.talent.active(t)||[]).filter(e=>e&&e.w) }catch(e){ continue }
          if(!act.length)continue;
          C.S.myTeam=t;
          const drawn=readRoster();
          const bases={}; act.forEach(e=>{ const b=e.idx<NP?e.idx:e.idx<NP*2?e.idx-NP:null; if(b!=null)bases[b]=1 });
          Object.keys(bases).forEach(b=>drawn.push(...readTeamPage(+b)));
          C.S.myTeam=seat0;
          drawn.forEach(([site,slot,txt])=>{
            got[site]=(got[site]||0)+1;
            const key=t+'#'+slot+'@'+C.SEA.step;
            if(!targets[key])targets[key]={t:t,idx:slot,step:C.SEA.step,
              who:(act.filter(e=>e.idx===slot)[0]||{}).who||('slot '+slot),games:0,advs:0,back:false,b:[]};
            targets[key].b.push([site,txt]) });
          if(SITES.every(s=>got[s]))break;
        }
      }
      C.S.myTeam=seat0; C.SEA.userTeam=seat0;
      try{ C.SEA.advance() }catch(e){ break }
      const gained={};
      for(let i=seen;i<C.SEA.weeks.length;i++)((C.SEA.weeks[i]||{}).games||[]).forEach(gm=>{
        gained[gm.home]=(gained[gm.home]||0)+1; gained[gm.away]=(gained[gm.away]||0)+1 });
      seen=C.SEA.weeks.length;
      Object.keys(targets).forEach(key=>{ const r=targets[key]; if(r.back)return;
        r.games+=(gained[r.t]||0); r.advs++;
        let still=false; try{ still=(C.SEA.talent.active(r.t)||[]).some(e=>e.idx===r.idx) }catch(e){}
        if(!still)r.back=true });
    }
    Object.keys(targets).forEach(key=>{ const r=targets[key];
      r.b.forEach(([site,txt])=>{
        const n=num(txt), u=unit(txt)||(/^\d+([a-z]+)$/.exec(txt)||[])[1];
        if(/^(game|games)$/.test(u||''))
          ok('screen',n===r.games,
            `${id}: the ${site} drew "OUT ${txt}" on ${r.t} ${r.who} at step ${r.step}, and he ${r.back?'came back after':'was still out after'} ${r.games} games in ${r.advs} advances`);
        else
          /* the badge's other two words are "d" and "w", the step itself: in a daily league that is only true where
             the club has no game at all inside the spell */
          ok('screen',/^[dw]$/.test(u||'')&&r.games===0,
            `${id}: the ${site} drew "OUT ${txt}" on ${r.t} ${r.who} at step ${r.step}, who missed ${r.games} games in ${r.advs} advances, so a step count is not what to print`);
      }) });
    SITES.forEach(s=>ok('screen',!!got[s],`${id}: the ${s} never drew a badge in a whole season, so nothing was read off it`));
    console.log(`       screens: ${SITES.map(s=>`${s} ${got[s]||0}`).join(', ')}, ${Object.keys(targets).length} men tracked`);
  }
  /* the sim digest reports an injury from earlier in the block it has just played, and prints the length that
     injury had on the day it happened. So its window starts on that day and not on today's step: counted from
     today it is two errors deep, the wrong start and a length already part served. Its own load, because the sweep
     above has played the season out. */
  if(counts){
    const B=load({file:path.join(DIST,f),expose:['S','SEA','LEAGUE','newDynasty','digestIncidents','injSeason','flash'],
      settable:['flash']});
    B.newDynasty(team,5,'T');
    /* play the regular season out, then sit in the seat of the club that has injuries to report. My own club gets
       about one a season in hockey, and waiting for it left this group empty on two of the three leagues: the same
       one-club blind spot that made an earlier probe read zero absences while seven men were out across the league.
       The digest is drawn for whoever's seat you are in, so the seat is the input, not the subject. */
    for(let i=0;i<420&&B.SEA.phase==='week';i++){ B.SEA.userTeam=B.S.myTeam; B.SEA.advance() }
    const byClub={}; Object.keys(B.SEA.talent.log||{}).forEach(t=>{
      byClub[t]=(B.SEA.talent.log[t]||[]).filter(x=>x.kind==='injury'&&x.who&&x.wk>0) });
    const pick=Object.keys(byClub).sort((a,b)=>byClub[b].length-byClub[a].length)[0];
    const logged=byClub[pick]||[];
    B.S.myTeam=pick;
    B.flash={type:'digest',from:0,to:B.SEA.step,snap:{obj:{}}};
    // digestIncidents returns the panel's markup, and only its first eight rows
    let html=''; try{ html=String(B.digestIncidents()||'') }catch(e){ console.log('  FAIL '+id+': digestIncidents threw '+e.message) }
    const rows=html.split('<div class="dincl">').slice(1).map(x=>x.split('</div>')[0]);
    const said=rows.filter(r=>/got hurt: out /.test(r)).map(r=>({
      who:(/<b>([^<]*)<\/b>/.exec(r)||[])[1], txt:(/got hurt: out ([^.]+)\./.exec(r)||[])[1]}));
    said.forEach(x=>{
      // a club can carry two men of one name, and the digest prints only the name: a row it cannot resolve is skipped
      const m=logged.filter(y=>y.who===x.who); if(m.length!==1)return;
      if(/for the season/.test(x.txt||''))return;                 // that row shows no number
      let g=0; for(let i=m[0].wk;i<Math.min(B.SEA.weeks.length,m[0].wk+m[0].weeks);i++)
        ((B.SEA.weeks[i]||{}).games||[]).forEach(gm=>{ if(gm.home===pick||gm.away===pick)g++ });
      ok('digest',num((x.txt||'').replace(/^about /,''))===g,
        `${id}: the digest reads "${x.who} got hurt: out ${x.txt}" of a day ${m[0].wk} injury, and ${pick} played ${g} games in the ${m[0].weeks} days from there`);
    });
    console.log(`       digest: ${pick}, ${logged.length} injuries logged, ${said.length} rows read`);
  }
  ok('reach',read>0&&all.length>0,`${id}: no absence was read at all, so nothing here was tested`);
  console.log(`  ${bad>hurtWas?'FAIL':'ok  '} ${id}: counts in games ${counts}, ${all.length} absences observed (${done.length} came back, ${left.length} still out at the end), ${A.SEA.step} steps`);
}
console.log(K.map(k=>`${k} ${hurt[k]?hurt[k]+' of ':''}${ran[k]}`).join(', '));
K.forEach(k=>{ if(!ran[k]){ bad++; console.log(`  FAIL group ${k} ran no checks at all`) } });
console.log(bad?'MISMATCH '+bad+' failed':'MATCH');
process.exit(0);
