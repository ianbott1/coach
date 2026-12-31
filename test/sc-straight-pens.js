/* Both English league cups go straight to penalties after ninety in every round but the final (engine 60.96), simmed and coached, and no screen or call offers extra time there. The FA Cup keeps its extra time.
   The fault (Muse, 30 December 2026): a level EFL Trophy group game went to extra time.   DIST=<folder> node test/sc-straight-pens.js      last line: MATCH or MISMATCH */
const path=require('path'), {load}=require('./harness.js'), DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
const A=load({file:path.join(DIST,'soccer-coach.html'),expose:['SEA','S','newDynasty','LEAGUE','ENGINE_V','gameScript','makeLiveGame','gameCtx','RNG','LCUP_ROUNDS']});
let bad=0; const ok=(c,m)=>{ if(!c){ bad++; if(bad<25)console.log('FAIL '+m) } }; const N={cup:0,level:0,pens:0,fa:0,faET:0,live:0,livePens:0,calls:0};
const cupOf=g=>g.lcup>=100?'trophy':g.lcup>=0?'league cup':null, straight=g=>cupOf(g)==='trophy'?g.lcup<107:g.lcup<7&&g.lcup!==5&&g.lcup!==6;
for(const [t,sd] of [['Barnsley',5],['Walsall',7],['Bromley',9],['Burton Albion',3]]){ A.newDynasty(t,sd,'T'); const done=new Set();
  while(A.SEA.phase==='week'){ const st=A.SEA.step, C=A.SEA.sched.filter(g=>g.week===st&&g.cup&&!g.euro&&(g.home===t||g.away===t));
    /* coached: the same tie played out through the live engine, twenty times */
    for(const g of C){ if(!cupOf(g)||!straight(g))continue; const r=A.LEAGUE.cup.ruleFor(g); ok(!/extra time/i.test(r),'the rule says extra time: '+r);
      for(let i=0;i<20;i++){ const e=A.makeLiveGame(new A.RNG(sd*1000+i),1500,1500,'balanced','balanced',{home:true,away:false},true,A.gameCtx(g.home,g.away,A.SEA.year,st,A.SEA)); let n=0,r2; while(n++<400){ r2=e.next(); if(r2.done)break;
          if(r2.ask){ const q=r2.ask; if(q.ko){ N.calls++; ok(!/extra time/i.test(q.q+JSON.stringify(q.opts)),'a call offers extra time: '+q.q) } e.reply('normal') } }
        N.live++; const F=r2; ok(!e.ot,'coached: extra time was played'); if(F.h===F.a){ N.livePens++; ok(e.so&&e.pens,'coached: level and nobody won it') } } }
    A.SEA.advance();
    for(const W of A.SEA.weeks)for(const g of W.games||[]){ if(!g.cup||g.euro||done.has(g))continue; done.add(g); if(!cupOf(g)){ N.fa++; if(g.ot)N.faET++; continue } if(!straight(g))continue;
      N.cup++; ok(!g.ot,`${t}: ${cupOf(g)} round ${g.lcup} ${g.home} ${g.hp}-${g.ap} ${g.away} went to extra time`); if(g.hp===g.ap){ N.level++; if(g.pens)N.pens++; ok(!!g.pens,'level with no shoot-out'); const s=A.gameScript(g,A.SEA.roster[g.home],A.SEA.roster[g.away]||A.SEA.roster[g.home],1); ok(JSON.stringify(s).includes('PENALTIES'),'its play by play has no shoot-out') } } } }
console.log(JSON.stringify(N)); ok(N.cup>=16&&N.level>=2&&N.livePens>=20&&N.calls>=20,'too few cases'); console.log(bad?'MISMATCH '+bad:'MATCH'); process.exit(bad?1:0);
