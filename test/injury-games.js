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
                                        badge 71 of 85, screen 7 of 9 and digest empty, so 150 failed */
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
  /* the badge as a real screen draws it, not outFor's return value. Four sites print it: the starter and backup rows
     of rosterView, the team page's detail rows, and baseball's pitching staff card. When this went in the callers
     were checked by grep, which is not a measurement, and the grep missed what a run finds at once: the staff card
     was passing no club at all, so its badge fell through to days while the roster screen beside it counted games.
     Its own load, because the seat has to be the club with the hurt man and the sweep above has played the season
     out. Observed like everything else here: read the badge off the markup, then play on one advance at a time and
     count the club's played games out of SEA.weeks until he is back. */
  if(counts){
    const C=load({file:path.join(DIST,f),expose:['S','SEA','LEAGUE','newDynasty','rosterView','teamPageView','tpPick',
      'staffRolesHTML','POS','BK','BS_ROLES'],settable:['tpPick']});
    C.newDynasty(team,5,'T');
    const NP=(C.POS||[]).length;
    /* baseball's staff card is the site a grep could not check, so in baseball the seat has to be a club with a
       hurt man in one of the eight pitching jobs, not just any hurt starter */
    const STAFF=(id==='mlb'&&typeof C.BS_ROLES==='function')?C.BS_ROLES().map(x=>x[0]):null;
    /* these screens draw one club, the seat's own, and only its starters and their backups carry a badge */
    const find=()=>{ for(const t of Object.keys(C.SEA.roster||{})){
        let act=[]; try{ act=(C.SEA.talent.active(t)||[]).filter(e=>e&&e.w&&e.idx<NP*2) }catch(e){ continue }
        if(STAFF&&!act.some(e=>STAFF.indexOf(e.idx)>=0))continue;
        if(act.length)return {t:t,act:act} } return null };
    let pick=null;
    for(let k=0;k<420&&C.SEA&&C.SEA.phase==='week';k++){ pick=find(); if(pick)break;
      C.SEA.userTeam=C.S.myTeam; C.SEA.advance() }
    if(!pick)ok('screen',false,`${id}: no club had a hurt starter or backup in a whole season, so no badge was drawn`);
    else{
      C.S.myTeam=pick.t;
      const badges=[];                                   // [site, slot, what the screen printed]
      let rv=''; try{ rv=String(C.rosterView()||'') }catch(e){ ok('screen',false,`${id}: rosterView threw ${e.message}`) }
      /* rosterView includes baseball's staff card, and a staff row carries data-feat too, so without this the staff
         card's own badge reads as a depth row and the site named in a failure is the wrong one */
      rv.split('class="prow2').slice(1).forEach(ch=>{
        const m=/class="outtag">OUT ([^<]+)</.exec(ch); if(!m||/data-role=/.test(ch))return;
        const sm=/data-feat="(\d+)"/.exec(ch), bm=/data-promo="(\d+)"/.exec(ch);   // starter row, then the backup's
        const slot=sm?+sm[1]:bm?C.BK(+bm[1]):null;
        if(slot!=null)badges.push(['depth row',slot,m[1].trim()]) });
      pick.act.forEach(e=>{ if(e.idx>=NP)return;                      // the team page is opened on a starter's spot
        C.tpPick=e.idx;
        let tv=''; try{ tv=String(C.teamPageView()||'') }catch(err){ ok('screen',false,`${id}: teamPageView threw ${err.message}`); return }
        const rows=tv.split('class="prow2').slice(1);                 // the starter's row, then the man behind him
        [[0,e.idx],[1,C.BK(e.idx)]].forEach(([j,slot])=>{
          const m=/class="outtag">OUT ([^<]+)</.exec(rows[j]||''); if(m)badges.push(['team page',slot,m[1].trim()]) }) });
      C.tpPick=null;
      if(id==='mlb'&&typeof C.staffRolesHTML==='function'){
        let sv=''; try{ sv=String(C.staffRolesHTML()||'') }catch(e){}
        const R=C.SEA.roster[pick.t]||[];
        sv.split('class="prow2').slice(1).forEach(ch=>{
          const m=/class="outtag">OUT ([^<]+)</.exec(ch); if(!m)return;
          const nm=(/data-player="[^"|]*\|([^"]*)"/.exec(ch)||[])[1];
          const hits=[]; R.forEach((p,i)=>{ if(p&&p.n===nm)hits.push(i) });   // a club can carry two men of one name
          if(hits.length===1)badges.push(['staff card',hits[0],m[1].trim()]) });
      }
      const want={}; pick.act.forEach(e=>{ want[e.idx]={who:e.who||e.k,w:e.w,games:0,advs:0,back:false} });
      let seen=C.SEA.weeks.length;
      for(let k=0;k<420&&C.SEA&&C.SEA.phase==='week';k++){
        C.SEA.userTeam=C.S.myTeam; try{ C.SEA.advance() }catch(e){ break }
        let g=0; for(let i=seen;i<C.SEA.weeks.length;i++)((C.SEA.weeks[i]||{}).games||[]).forEach(gm=>{
          if(gm.home===pick.t||gm.away===pick.t)g++ });
        seen=C.SEA.weeks.length;
        let allBack=true;
        Object.keys(want).forEach(s=>{ const r=want[s]; if(r.back)return;
          r.games+=g; r.advs++;
          let still=false; try{ still=(C.SEA.talent.active(pick.t)||[]).some(e=>e.idx===+s) }catch(e){}
          if(still)allBack=false; else r.back=true });
        if(allBack)break;
      }
      badges.forEach(([site,slot,txt])=>{
        const r=want[slot]; if(!r)return;
        const n=num(txt), u=unit(txt)||(/^\d+([a-z]+)$/.exec(txt)||[])[1];
        if(/^(game|games)$/.test(u||''))
          ok('screen',n===r.games,
            `${id}: the ${site} drew "OUT ${txt}" on ${pick.t} ${r.who}, who ${r.back?'came back after':'was still out after'} ${r.games} games in ${r.advs} advances`);
        else
          /* the badge's other two words are "d" and "w", which are the step itself: in a daily league that is only
             true where the club has no game left inside the spell at all */
          ok('screen',/^[dw]$/.test(u||'')&&r.games===0,
            `${id}: the ${site} drew "OUT ${txt}" on ${pick.t} ${r.who}, who missed ${r.games} games in ${r.advs} advances, so a step count is not what to print`);
      });
      console.log(`       screens: seat ${pick.t}, ${badges.length} badges drawn (${badges.map(b=>b[0]).filter((v,i,a)=>a.indexOf(v)===i).join(', ')||'none'})`);
      if(!badges.length)ok('screen',false,`${id}: ${pick.t} had ${pick.act.length} hurt men among its starters and backups and no screen drew a badge`);
    }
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
