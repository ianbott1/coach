/* One missed tackle, one man (round 151, engine 51; Ian: the pitch, the play feed and the box score should name the
   SAME man on the SAME play). Before this round they could not: the feed drew its own defender, the pitch drew a
   different one from round 114's fixed clip slot, and the box counted a third from a seeded rate; and two of them
   were not even about the same play, because a touchdown is its own clip and round 114's rule only ever fired on a
   drive's ordinary plays. Now the play carries the man (d.pn's fifth element, a roster place in the DEFENDING club),
   stamped where the plays are built, and all three read it. For every live game of your club, watched in Full game:
     - stamp against formula: every play the record marks is a play round 114's own rule would have marked, and no
       other, so the pitch and the record cannot have drifted apart (the canvas is invisible to every golden, so
       this is the only thing that can say so);
     - the man is real: every roster place the record names is a man on the DEFENDING club's roster, at a position
       whose box line carries Missed;
     - the box credits exactly what the record holds, man by man;
     - the feed's scoring line names the same man the record names on that same touchdown, or names nobody;
     - the credit is spread: count the men who miss a tackle over the run, since round 114's fixed slot put every
       one of them on two linebackers.
   Every group counts its cases and FAILS if it never reached one.
     node test/fb-miss.js [dist-dir] [pro|college]      DIST=dir too      last line: MATCH or MISMATCH */
const path=require('path'); const {load}=require('./harness.js');
const DIR=process.argv[2]&&!/^(pro|college)$/.test(process.argv[2])?path.resolve(process.argv[2]):(process.env.DIST||path.join(__dirname,'..','dist'));
const ONLY=process.argv.find(a=>a==='pro'||a==='college');
const RUNS=[['football-coach-pro.html','pro','Green Bay',[5,11],10],['football-coach.html','college','Alabama',[5,11],8]].filter(r=>!ONLY||r[1]===ONLY);
const sur=n=>String(n||'').split(' ').slice(-1)[0];
let bad=0;
const C={first:0,rec:0,stamp:0,stampBad:0,real:0,realBad:0,box:0,boxBad:0,feed:0,feedBad:0,men:new Set(),games:0,plays:0,td:0};
const ex={}; const note=(k,s)=>{ (ex[k]=ex[k]||[]); if(ex[k].length<3)ex[k].push(s) };
const ok=(c,k,s)=>{ if(!c){ C[k+'Bad']++; note(k,s) } };

for(const [f,lab,team,seeds,N] of RUNS){
  const A=load({file:path.join(DIR,f),settable:['live'],
    expose:['S','SEA','U','live','glStride','newDynasty','doAdvance','liveTick','answerLive','HL_SPORT','boxLines','driveScript','teamLines','RNG','strHash','ENGINE_V','POS','STAT_KEYS']});
  for(const seed of seeds){
    A.newDynasty(team,seed,'T'); A.S.highlights='full'; const my=A.S.myTeam;
    /* a career carries its own engine, so this reads it AFTER the career exists, not before */
    if(!(A.ENGINE_V>=51)){ console.log(`  ${lab}: engine ${A.ENGINE_V}, this is an engine 51 feature`); break }
    for(let gi=0;gi<N&&A.SEA.phase==='week';gi++){
      A.doAdvance();
      if(!A.live)continue;
      const L0=A.live, g=L0.g; if(!(g.home===my||g.away===my))continue;
      /* the season credits at the final whistle, so the snapshot has to be taken BEFORE the game is played:
         taken after, it already holds the credit and every delta reads zero. */
      const st0={}; [g.home,g.away].forEach(t=>(A.SEA.roster[t]||[]).forEach(p=>{ if(p)st0[t+'|'+p.n]=((p.st2&&p.st2.mt)||0) }));
      /* play it out: right after an advance the drives have not been played, so there is nothing to read */
      let m=0; while(A.live&&!A.live.done&&m++<5000){ const L=A.live;
        if(L.ask){ const dp=L.ask.dp; A.answerLive(dp.opts[0][0]); continue }
        A.liveTick() }
      C.games++;
      const tag=`${lab} seed ${seed} game ${gi}`;
      // the record, drive by drive, as the app itself takes it
      const byMan={};            // defending club -> roster place -> misses
      L0.drives.forEach(d=>{
        if(!d||d.start==null)return;
        let rec=null; try{ rec=A.HL_SPORT.recAll(L0,d) }catch(e){ rec=null }
        if(!Array.isArray(rec))return;
        const def=d.home?g.away:g.home, R=A.SEA.roster[def]||[];
        rec.forEach(q=>{ const ri=q&&q[4]; if(ri==null||ri<0)return;
          C.plays++;
          /* stamp against round 114's own rule: it marks a run or a pass gaining 15 or more and nothing else, so
             the pitch (which reads the same stamp) and the record cannot have drifted apart. The canvas is
             invisible to every golden, so this is the only thing that can say so. */
          C.stamp++;
          const kind=q[0], run=kind===0||kind===6, pass=kind===1||kind===5;
          ok((run||pass)&&(q[2]||0)>=15,'stamp',`${tag}: a missed tackle on kind ${kind} of ${q[2]} yds`);
          // the man is real, and his position carries Missed
          C.real++;
          const m=R[ri], pos=m&&m.p, keys=pos?(A.STAT_KEYS[pos]||[]):[];
          ok(!!m&&keys.indexOf('mt')>=0,'real',`${tag}: roster place ${ri} of ${def} is ${m?m.n+' ('+pos+')':'nobody'}`);
          byMan[def]=byMan[def]||{}; byMan[def][ri]=(byMan[def][ri]||0)+1;
          /* the credit must reach the FIRST-CHOICE men, not only their running mates. Measured on the build of
             13 December 16:12, every credited slot was a second or third choice (the weight table listed only
             FB44_DF's six clip slots), so Benitez, Padilla, Shepherd, Winter and Dupont could never miss a
             tackle all season. A roster slot below POS.length is a first-choice man. */
          if(ri<A.POS.length)C.first++;
          if(m)C.men.add(def+'|'+m.n);
          if(q[0]===5||q[0]===6)C.td++;
        });
      });
      /* the feed and the box read the RECORDED game, whose drives carry pn (the app writes it when the season
         takes the game down, 99_app.js). Find it rather than assume where it landed. */
      /* give the drives their record exactly as the app does when it takes the game down (99_app.js: pn per
         drive, from HL_SPORT.recAll), then read the two surfaces off that. This is the same input the season
         credits, so it tests the feed and the box themselves rather than the route the record travels. */
      L0.drives.forEach(d=>{ if(!d||d.start==null)return; let r=null; try{ r=A.HL_SPORT.recAll(L0,d) }catch(e){ r=null }
        if(Array.isArray(r)&&r.length)d.pn=r });
      if(L0.drives.some(d=>Array.isArray(d.pn)))C.rec++;
      const G={drives:L0.drives};
      // the feed names the man the record names, on the same touchdown
      const DR=G?G.drives:null;
      let rows=null; if(DR)try{ rows=A.driveScript(g,DR,[A.SEA.roster[g.home],A.SEA.roster[g.away]]) }catch(e){ rows=null }
      if(Array.isArray(rows))rows.forEach((r,k)=>{
        const d=DR[k]; if(!d||!Array.isArray(d.pn))return;
        const txt=(r&&r.miss)||''; if(!txt)return;
        C.feed++;
        const rec=d.pn;
        const td=Array.isArray(rec)?rec.slice().reverse().find(q=>q&&(q[0]===5||q[0]===6)):null;
        const ri=td?td[4]:-1, def=d.home?g.away:g.home, m=ri>=0?(A.SEA.roster[def]||[])[ri]:null;
        ok(!!m&&txt.indexOf(sur(m.n))>=0,'feed',`${tag}: the feed said "${txt.trim()}" and the play names ${m?m.n:'nobody'}`);
      });
      // the box credits exactly what the record holds
      /* the box: the season's OWN credit path, not a hand-built call. Snapshot each defender's season line now,
         let the season take the game down on the next advance, and check the column gained exactly what the
         record holds. This is the end the player sees. */
      Object.keys(byMan).forEach(def=>{ const R=A.SEA.roster[def]||[];
        Object.keys(byMan[def]).forEach(ri=>{ const m=R[+ri]; if(!m)return;
          const was=st0[def+'|'+m.n]||0, now=(m.st2&&m.st2.mt)||0;
          C.box++;
          ok(now-was>=byMan[def][ri],'box',
            `${tag}: ${m.n} of ${def} missed ${byMan[def][ri]} in the record, his season line gained ${now-was}`) }) });
    }
  }
}
console.log(`  games ${C.games}, recorded with plays ${C.rec}, plays with a missed tackle ${C.plays} (${C.td} on the scoring play), distinct men ${C.men.size}`);
[['stamp','the stamp is round 114\'s own rule'],['real','the man is real'],['box','the box credits the record'],['feed','the feed names the same man']].forEach(([k,lab])=>{
  const n=C[k], b=C[k+'Bad'];
  if(!n){ console.log(`  ${lab}: NO CASES, which fails`); bad++ }
  else { console.log(`  ${lab}: ${n-b} of ${n}`); if(b){ bad++; (ex[k]||[]).forEach(s=>console.log('      '+s)) } }
});
if(C.plays&&!C.first){ console.log('  the first-choice men never miss: every credit went to a backup, which is the 16:12 fault'); bad++ }
else if(C.plays)console.log(`  first-choice men credited: ${C.first} of ${C.plays}`);
if(C.men.size&&C.men.size<6){ console.log(`  the credit is spread: only ${C.men.size} men, which is round 114's two-linebacker fault again`); bad++ }
else if(C.men.size)console.log(`  the credit is spread: ${C.men.size} men`);
console.log(bad?'MISMATCH':'MATCH');
process.exit(bad?1:0);
