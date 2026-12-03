/* Round 136 (engine 44; Muse, Dec 3: "the chosen reliever must pitch; no announced changes for men who never enter").
   Live games with you managing one side, every bullpen call (pull, pen, penu, the live button too) answered with a named
   arm, the options taken in turn: the man you chose is the next to pitch for you, and every pitching change the game
   announces (its "pc" events, the play by play's source), yours and the computer's, is a man who then faces a batter.
     node test/bs-reliever.js [dist/baseball-coach-pro.html] [games]      last line: MATCH or MISMATCH */
const path=require('path'), {load}=require('./harness.js');
const FILE=process.argv.slice(2).find(a=>a.endsWith('.html'))||path.join(__dirname,'..','dist','baseball-coach-pro.html');
const N=+(process.argv.slice(2).find(a=>/^\d+$/.test(a))||400);
const A=load({file:FILE,expose:['SEA','NAMES','newDynasty','makeLiveGame','gameCtx','RNG','ENGINE_V']}); A.newDynasty('Seattle',4,'T'); const S=A.SEA;
for(let i=0;i<30;i++){ S.userTeam=null; S.advance() }
let calls=0, notNext=0, never=0, pcs=0, pcNever=0; const ex=[];
for(let gi=0;gi<N;gi++){ const h=A.NAMES[gi%30], a=A.NAMES[(gi*7+3)%30]; if(a===h)continue; const ctx=A.gameCtx(h,a,S.year,S.step), home=gi%2===0, me=home?'home':'away';
  const e=A.makeLiveGame(new A.RNG(7000+gi),1500,1500,'balanced','balanced',{home:home,away:!home},false,ctx); e.plog=true;
  let r, g=0, k=0; const chose=[];
  while(g++<4000){ if(gi%5===0&&g===30)e.act(me,'pen'); r=e.next(); if(r.done)break;
    if(r.ask){ const O=r.ask.opts.map(o=>o[0]), P=O.filter(o=>typeof o==='string'&&o.indexOf('pen:')===0);
      if(/^(pull|pen|penu)$/.test(r.ask.k)&&P.length){ const v=P[(k++)%P.length]; chose.push([v.slice(4),e.S[me].bfAll]); calls++; e.reply(v) } else e.reply(O[O.length-1]) } }
  // who pitched each of the fielding side's plate appearances, in order (the at-bat log)
  const pl=[].concat(...r.drives.map(d=>d.pl||[])).filter(q=>q.t==='pa'), ev=[].concat(...r.drives.map(d=>d.ev||[]));
  const faced=sd=>{ const s=new Set(); pl.forEach(q=>{ if((q.s===0?'home':'away')!==sd)s.add(q.p) }); return s };   // q.s 0: away bats, home fields
  const F={home:faced('home'),away:faced('away')};
  chose.forEach(([n])=>{ if(!F[me].has(n)){ never++; if(ex.length<4)ex.push(`game ${gi}: chose ${n}, he never faced a batter`) } });
  ev.filter(x=>x.k==='pc').forEach(x=>{ pcs++; if(!F[x.side].has(x.nm)){ pcNever++; if(ex.length<8)ex.push(`game ${gi}: "${x.nm} comes in" (${x.side===me?'mine':'theirs'}, inning ${x.inn}), never faced a batter`) } });
  // the man chosen pitches to the next batter my side faces (the k-th plate appearance in the field, k batters faced when he was chosen)
  const mine=pl.filter(q=>(q.s===0?'home':'away')!==me);
  chose.forEach(([n,k])=>{ const q=mine[k]; if(q&&q.p!==n){ notNext++; if(ex.length<10)ex.push(`game ${gi}: chose ${n}, ${q.p} faced the next batter`) } })
}
console.log(`  ${calls} bullpen calls answered with a named arm; ${never} of the men chosen never faced a batter`);
console.log(`  ${notNext} times the next batter faced someone else`);
console.log(`  ${pcs} pitching changes announced; ${pcNever} for a man who never faced a batter`);
ex.forEach(x=>console.log('    '+x));
const ok=calls>=50&&never===0&&pcNever===0&&notNext===0;
console.log(ok?'MATCH':'MISMATCH');
