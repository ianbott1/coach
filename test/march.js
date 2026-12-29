/* March in college basketball (87_march.js, 29 December 2026).
   SHOW     the field is not given away: until a region is read out, no screen of the show has the seed, region or fate of your team in it, nor those of the others on the line. It ends on the field page.
            Who gets it: a team in the field or on the line; nobody else, and nobody in a shared seat. A press of anything that advances the season closes it.
   BRACKET  the scores beside your match are the scores that go in the book, every round, every game, and never go backwards; the bracket drawn beside it ends as the one drawn from the book.
   SAME     the season is the same game for game with all of it off.
   LOUD     nothing in the season proper or in the other games of the engine, more each round of the tournament.
   SEEDS=<n> DIST=<folder> node test/march.js     last line: MATCH or MISMATCH */
const path=require('path'), {evalPage}=require('../tools/_evalpage.js'), DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist')); let bad=0; const ok=(c,m)=>{ if(!c)bad++; console.log((c?'ok   ':'FAIL ')+m) };
const ev=evalPage(path.join(DIST,'basketball-coach.html')); if(ev('typeof selOn')!=='function'){ console.log('MISMATCH there is no March here'); process.exit(1) }
ev(`globalThis.Q={
  go:function(t,s,off){ live=null; newDynasty(t,s,'T'); S.guide=false; S.highlights='off'; S.lgOff=off?1:0; S.watchMode='never'; const o={lv:0}; let g=0; while(!SEA.field.length&&g++<200){ if(SEA.phase==='week'){ const n=SEA.nextGame(t); if(n&&marchLv(n))o.lv++ } doAdvance() } return o },
  text:h=>h.replace(/<title>.*?<\\/title>/g,' ').replace(/<[^>]*>/g,' ').replace(/&middot;/g,' ').replace(/\\s+/g,' '),
  show:function(){ const my=S.myTeam, inF=SEA.field.indexOf(my)>=0, B=selBubble(), bub=B.all.indexOf(my)>=0, on=selOn(), O={my,inF,bub,on,leak:[],junk:[],n:0,seen:0}; if(!on)return O; const R=selOrder(), W=selWhere(my); let g=0;
    while(selOn()&&g++<20){ const h=selHTML(), k=S.sel.k, T=Q.text(h); O.n++; if(/undefined|NaN|>null|\\[object/.test(h))O.junk.push(k); const not=!W||R.indexOf(W[0])>k;
      if(not&&k<3&&(/You're in: |Your name was not/.test(T)||W&&T.indexOf(SEA.seeds[my]+' seed')>=0))O.leak.push('fate '+k);
      if(bub)[...h.matchAll(/<span class="(in|out)?( now)?( me)?"[^>]*>([^<]+)<\\/span>/g)].forEach(m=>{ const t=m[4].replace(/&#39;/g,"'").replace(/&amp;/g,'&'), w=selWhere(t); if(m[1]==='in'&&!(w&&R.indexOf(w[0])<=k)||m[1]==='out'&&w)O.leak.push('chip '+t+k) });
      if(k>=0)REGIONS.forEach(r=>{ if(R.indexOf(r)>k&&T.indexOf(SEA.bracket[r][1]+' '+SEA.selRec[SEA.bracket[r][1]])>=0)O.leak.push('early '+r) }); if(k>=0&&W&&W[0]===R[k]&&T.indexOf(my+' '+SEA.selRec[my])>=0)O.seen=1; selAnswer('on') }
    O.end=view+'|'+postTab+'|'+/selcard/.test(bracketView()); return O },
  round:function(){ const p=SEA.phase, st=SEA.step, ug=SEA.postMatchup(S.myTeam); if(!ug)return null; const o={p,lv:marchLv(ug)}; S.watchMode='always'; doAdvance(); if(!live)return null; const L=LGA.G.map(x=>[x.home,x.away,x.h,x.a,x]); o.err=LGA.err||''; o.G=L.length; o.back=0; L.forEach(x=>{ let q=[0,0]; for(let f=0;f<=1.001;f+=0.05){ const z=lgAt(x[4],Math.min(1,f)); if(z.h<q[0]||z.a<q[1])o.back++; q=[z.h,z.a] } });
    if(L.length){ o.tab=marchTab(); MB_LAST=null; const a=marchTabHTML(0.5); o.junk=/undefined|NaN|>null/.test(a); o.none=marchTabHTML(0.5)===null; const m=lgMine(); o.pre=mbRounds(1)[p].map(g=>[g.h,g.a,g.hp,g.ap]).filter(g=>g[0]!==m.home&&g[1]!==m.home) }
    let q=0; while(live&&!live.done&&q++<6)endLive(); if(live&&live.done&&SEA.step===st)finishLive(); S.watchMode='never'; o.moved=SEA.step===st+1; const B=(SEA.rounds[p]||[]).concat(SEA.rounds.nit||[]); o.wrong=L.filter(x=>{ const r=B.find(y=>y.home===x[0]&&y.away===x[1]); return !r||r.hp!==x[2]||r.ap!==x[3] }).length;
    if(o.pre){ const R=mbRounds()[p]; o.diff=o.pre.filter(x=>!R.some(g=>g.h===x[0]&&g.a===x[1]&&g.hp===x[2]&&g.ap===x[3])).length; const h=mbHTML({fill:p}); if(/undefined|NaN|>null/.test(h))o.junk=true } return o },
  book:function(){ return strHash(JSON.stringify([SEA.weeks.map(w=>w.games.map(g=>[g.home,g.away,g.hp,g.ap])),NCAA_ROUNDS.map(r=>SEA.rounds[r].map(g=>[g.home,g.away,g.hp,g.ap])),SEA.champion,NAMES.map(t=>SEA.rec[t])])) }}`);
let n={in:0,line:0,out:0,cut:0,seen:0,games:0,rounds:0}; const lv={};
const T=[['Houston',4],['Duke',2]].slice(0,+process.env.SEEDS||2);
for(const [t,s] of T){ const g=ev(`Q.go('${t}',${s})`); if(g.lv)ok(false,t+': a game of the season proper is loud');
  /* every kind of team there is on Selection Sunday, put in your chair for the show: your own, the last team in, the first one out, an automatic bid, one nowhere near */
  const W=JSON.parse(ev(`JSON.stringify((()=>{ const B=selBubble(), f=t=>SEA.field.indexOf(t)>=0; return [S.myTeam,B.inn[0],B.inn[B.inn.length-1],B.out[0],SEA.field.find(t=>B.all.indexOf(t)<0),NAMES.find(t=>!f(t)&&B.all.indexOf(t)<0)] })())`));
  for(const w of W){ const O=JSON.parse(ev(`(()=>{ S.myTeam=${JSON.stringify(w)}; S.sel=null; SEL.y=null; selOpen(); const o=JSON.stringify(Q.show()); S.myTeam=${JSON.stringify(t)}; selClose(); return o })()`));
    ok(O.on===(O.inF||O.bub),`${w}: ${O.inF?'in':'out'}${O.bub?', on the line':''}: ${O.on?'the show':'no show'}`); if(O.on){ n[O.bub?(O.inF?'line':'cut'):'in']++; n.seen+=O.seen; ok(!O.leak.length&&!O.junk.length&&O.seen===(O.inF?1:0)&&O.end==='scores|field|true',`${w}: ${O.n} screens, nothing given away ${JSON.stringify([O.leak,O.junk,O.seen,O.end])}`) } else n.out++ }
  let k=0; while(ev('SEA.phase')!=='done'&&k++<12){ const r=JSON.parse(ev('JSON.stringify(Q.round()||null)')); if(!r){ ev('live=null; S.watchMode="never"; doAdvance()'); continue } if(r.G){ n.rounds++; n.games+=r.G; lv[r.p]=r.lv; ok(!r.wrong&&!r.back&&!r.err&&!r.junk&&!r.diff&&r.tab&&r.none&&r.moved,`${t}, ${r.p}: ${r.G} scores beside the match, all in the book ${JSON.stringify([r.wrong,r.back,r.diff,r.junk,r.moved,r.err.slice(0,80)])}`) } }
  const a=ev('Q.book()'); if(n.rounds&&!n.same){ /* the same season without the scores beside it */ n.same=1; ev(`Q.go('${t}',${s},1); selClose()`); k=0; while(ev('SEA.phase')!=='done'&&k++<12){ if(!ev('Q.round()'))ev('live=null; S.watchMode="never"; doAdvance()') } ok(ev('Q.book()')===a,`${t}: the same season with it off`) } }
ok(n.in&&n.line&&n.cut&&n.out&&n.rounds>=3&&n.seen>=2,'each came up: '+JSON.stringify(n)); const K=['open','r64','r32','s16','e8','f4'].filter(k=>lv[k]); ok(K.every((k,i)=>!i||lv[k]>lv[K[i-1]]),'louder each round '+JSON.stringify(lv));
ok(ev(`(()=>{ Q.go('${T[0][0]}',${T[0][1]}); selClose(); S.sel={y:SEA.year,k:1}; const a=selOn(); doAdvance(); return a&&!S.sel&&SEA.phase!=='open' })()`),'an advance closes it');
console.log(bad?'MISMATCH '+bad:'MATCH March'); process.exit(bad?1:0);
