/* The playbook at the end of a close game (football/58_snaps.js, engine 60.97). Scripted games with somebody on one bench or the other: every call offered is taken, plays and defenses both.
   Checks: the play called is the play recorded and the play drawn (its lead-up shows what was called since the last call, each once); the same answers make the same game; "Let your coordinator call the rest" ends the asking for that
   possession; the words hold no gaps; nothing is asked below engine 60.97; and a card's place seen again (fbkAgain) keeps what was shown.
     DIST=<dir> node test/fb-snaps.js     last line: MATCH or MISMATCH */
const path=require('path'); const {load}=require('./harness.js'); let bad=0, checks=0; const ok=(c,m)=>{ checks++; if(!c){ bad++; if(bad<=14)console.log('  FAIL '+m) } };
for(const [f,team] of [['football-coach.html','Alabama'],['football-coach-pro.html','Denver']].filter(x=>!process.argv[2]||x[0]===process.argv[2])){
  const A=load({file:path.join(path.resolve(process.env.DIST||path.join(__dirname,'..','dist')),f),settable:['live','ENGINE_V','S'],expose:['makeLiveGame','RNG','newDynasty','SEA','S','HL_SPORT','live','fbkCards','fbkRead','fbkAgain','FBK_C','FBK_D','staffAdvice','gameCtx','SEA','ENGINE_V','readText','fbkName','esc']});
  A.newDynasty(team,5,'T'); const T=Object.keys(A.SEA.roster), g={home:T[0],away:T[1]}, n={games:0,snap:0,snapd:0,drawn:0,skip:0,reads:0,right:0,wrong:0,off:0,ko:0,kinds:{},again:0};
  const ctx=Object.assign(A.gameCtx(g.home,g.away,A.SEA.year,3,A.SEA),{mom:1});
  const play=(s,pick,watch)=>{ const e=A.makeLiveGame(new A.RNG(s),1700,1700,'balanced','balanced',{home:s%2===0,away:s%2===1},false,ctx), ans=[]; let r,k=0,i=0,shown=null; 
    while(k++<4000){ r=e.next(); if(r.done)break; if(!r.ask){ if(watch)watch.drive(e,r); continue } const v=pick(r.ask,i++,e,r); if(watch)watch.ask(e,r,v); ans.push(v); e.reply(v) } return {e,r,ans} };
  for(let s=1;s<=110;s++){ let pc=0, quit=null, lead=null, called=[];
    const rnd=new A.RNG(s*7+1), W={
      ask:(e,r,v)=>{ const dp=r.ask, K=dp.k; if(!dp.v97)return; n[K]++; const D=e.pend.D, html=A.fbkCards(dp,g.home,g), words=dp.h+' '+dp.b+' '+html+JSON.stringify(A.staffAdvice(dp,{mine:r.mine,theirs:r.theirs,q:1}));
        ok(!/undefined|NaN|null/.test(words),`${f} ${s}: a gap in the words: ${(words.match(/.{30}(undefined|NaN|null).{20}/)||[])[0]}`);
        ok((html.match(/data-call=/g)||[]).length===dp.opts.length&&dp.opts.every(o=>html.includes(`data-call="${A.esc(o[0])}"`)),`${f} ${s}: cards and choices differ`);
        ok(quit!==D,`${f} ${s}: asked again after the coordinator was given the rest`); if(v==='normal')quit=D;
        ok(K==='snap'?r.side===(e.pend.home?'home':'away'):r.side===(e.pend.home?'away':'home'),`${f} ${s}: asked the wrong bench`);
        if(K==='snap'?D.lk[0]==='off':D.lk[0]!=='off')ok(false,`${f} ${s}: ${K} with the other side's look`);
        if(n[K]%5===0){ const c=Object.assign({},D), was=D.lk; A.fbkAgain(c,new A.RNG(s)); n.again++; ok(K==='snap'?c.lk[1]===was[1]:c.lk[1][2]===was[1][2],`${f} ${s}: seen again, it shows something else`) }
        const L={g,drives:e.drives,eng:e,leadShown:lead}; A.live=L; let U=null; try{ U=A.HL_SPORT.leadUp(L,r) }catch(x){ ok(false,`${f} ${s}: leadUp threw ${x.message}`) } 
        if(U){ const same=lead&&lead.n===U.key.n&&lead.start===U.key.start?lead.k:0, dc=U.clips.filter(c=>c.kind==='drive')[0], rows=D.plays.slice(same); ok(dc&&dc.plays.length===rows.length,`${f} ${s}: ${rows.length} plays since the last call, ${dc?dc.plays.length:0} shown`);
          if(dc)rows.forEach((q,j)=>{ if(!q[9]||!dc.plays[j])return; n.drawn++; const E=dc.con&&dc.con[same+j]||null, P=dc.plays[j]; ok(P._cl&&P._cl.o===q[9].o&&P._cl.d===q[9].d,`${f} ${s}: ${q[9].o} against ${q[9].d} called, drawn as ${JSON.stringify(P._cl)}`) });
          ok(A.HL_SPORT.called(L,r,U)===rows.some(q=>q[9]),`${f} ${s}: called() is wrong`); lead=U.key } A.live=null; if(v!=='normal'&&v!=='set')called.push([D,D.plays.length,v,K]) },
      drive:(e,r)=>{ } };
    const pick=(a,i)=>{ if(a.v97){ const z=rnd.r(); if(z<0.04)return 'normal'; const o=a.opts.filter(x=>x[0]!=='normal'); return o[Math.floor(rnd.r()*o.length)][0] } return a.opts[Math.floor(rnd.r()*a.opts.length)][0] };
    const G=play(s,pick,W); n.games++; called.forEach(([D,at,v,K])=>{ const q=D.plays[at]; if(!q||q[0]==='pen'){ n.skip++; return }   /* flagged before the snap: he is asked again */ if(q[0]==='k'||q[0]==='s'||q[0]==='fg'){ n.ko++; return } ok(q[9]&&(K==='snap'?q[9].o===v:q[9].d===v),`${f} ${s}: called ${v}, played ${JSON.stringify(q[9])} ${q[0]}`); if(q[9])n.kinds[q[0]]=(n.kinds[q[0]]||0)+1 });
    (G.e.log||[]).filter(x=>x.v97).forEach(x=>{ n.reads++; const t=A.readText(x); ok(t&&!/undefined|NaN|null/.test(t),`${f} ${s}: ${t}`); x.unclear?0:x.right?n.right++:n.wrong++ });
    if(s%8===0){ const B=play(s,(a,i)=>G.ans[i]); ok(B.r.h===G.r.h&&B.r.a===G.r.a&&JSON.stringify(B.e.drives.map(d=>d.tp||0))===JSON.stringify(G.e.drives.map(d=>d.tp||0)),`${f} ${s}: the same answers made another game`) } }
  const v0=A.ENGINE_V; A.ENGINE_V=60.96; for(let s=1;s<=25;s++)play(s,a=>{ if(a.v97||a.k==='snapd')n.off++; return a.opts[a.opts.length-1][0] }); A.ENGINE_V=v0; ok(n.off===0,`${f}: ${n.off} of the new cards on engine 60.96`);
  ok(n.snap>150&&n.snapd>150&&n.drawn>200&&n.reads>150&&n.again>40,`${f}: too few to say`); ok(['run','pass','inc'].every(k=>n.kinds[k]>10),`${f}: kinds ${JSON.stringify(n.kinds)}`);
  console.log(`  ${f}: ${n.games} games, ${n.snap} with the ball, ${n.snapd} without, ${n.drawn} drawn as called, ${JSON.stringify(n.kinds)}, ${n.skip} with no snap after, reads ${n.right} right ${n.wrong} wrong of ${n.reads}`) }
console.log(bad?`MISMATCH ${bad} of ${checks}`:`MATCH ${checks} checks`); process.exit(bad?1:0);
