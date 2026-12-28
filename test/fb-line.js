/* The line and the tight end (Muse M4, 28 December 2026; engine 60.7): thirteen kinds of man a football club, four deep.
     DIST=<folder of pages> node test/fb-line.js [page team]      last line: MATCH or MISMATCH
   1 a new career, and one begun before that takes it up at its summer: every club thirteen wide, every man at his own position, the men it had still there but for those the summer took;
   2 the roster's width and the table of positions never disagree, whoever asks (a count at the readers);
   3 every table that names a position names the new ones;
   4 the tight end catches passes, the line has its pancakes, nobody on offence has a tackle; the box adds up;
   5 an older engine has ten.
   The engine is changed in a copy of the page, so both footballs are read as they will be when it is on. */
const {load}=require('./harness.js'), fs=require('fs'), path=require('path'), os=require('os');
const D=path.resolve(process.env.DIST||path.join(__dirname,'..','dist')), A2=process.argv.slice(2), PG=A2.length>1?[[A2[0],A2[1]]]:[['football-coach-pro','Chicago'],['football-coach','Alabama']];
let bad=0; const ok=(c,m)=>{ if(!c)bad++; console.log((c?'  ok   ':'  FAIL ')+m) }, tmp=fs.mkdtempSync(path.join(os.tmpdir(),'fbline-'));
for(const [pg,tm] of PG){ const nfl=/pro/.test(pg); let t=fs.readFileSync(path.join(D,pg+'.html'),'utf8'); const n0=t.length; t=t.replace('const ENGINE_NOW=+','let ENGINE_NOW=+').replace(/function rosterElo\(roster\)\{/,'function rosterElo(roster){__trip(roster);').replace(/function fbFit\(R,i,H\)\{/,'function fbFit(R,i,H){__trip(R);');
  const f=path.join(tmp,pg+'.html'); fs.writeFileSync(f,t); console.log(pg); if(t.length===n0){ ok(false,'the page has the pieces this reads'); continue }
  global.__T={n:0,bad:0,ex:[]}; const X=['S','SEA','U','newDynasty','doAdvance','ENGINE_V','ENGINE_NOW','POS','NAMES','STAT_KEYS','ATTRS','LEAGUE','live','skipLive','answerLive','statLine','statProd','gameStats','RNG','SPORT','M3_POSV','shirtNo','openOffseason','commitOffseason','signingOn','signingClose'];
  let A; global.__trip=R=>{ __T.n++; const L=A&&R&&R.length; if(L&&L!==20&&L!==4*A.POS.length){ __T.bad++; if(__T.ex.length<3)__T.ex.push(L+' men, '+A.POS.length+' kinds: '+new Error().stack.split('\n').slice(3,7).map(z=>(z.match(/at (\S+)/)||[])[1]).join('<')) } };
  A=load({file:f,expose:X,settable:['ENGINE_NOW']}); const set=v=>{ A.ENGINE_NOW=v };
  const wide=(u,w)=>A.NAMES.filter(q=>{ const R=u.roster[q]; return R.length!==4*w||R.some((p,j)=>!p||p.p.replace('WR2','WR')!==A.POS[j%w].p.replace('WR2','WR')||A.POS[p.i].p.replace('WR2','WR')!==p.p.replace('WR2','WR')) }).length;   /* (a trade can seat a second receiver first) */
  const year=()=>{ const y=A.U.year; let k=0; while(A.SEA.phase!=='done'&&k++<120)A.doAdvance(); A.openOffseason(); for(let c=0;c<6&&A.S.off;c++){ if(A.S.off.act.userOpen&&A.S.off.move===null)A.S.off.move=A.S.myTeam; A.commitOffseason() } if(A.signingOn&&A.signingOn())A.signingClose(); return A.U.year>y };
  /* 5 and 1: begun on the engine before, then its summer */
  set(60.5); A.newDynasty(tm,7,'T'); A.S.watchMode='never'; ok(A.POS.length===10&&!wide(A.U,10),'engine 60.5: ten kinds, forty men'); const was=new Map(A.NAMES.map(q=>[q,new Set(A.U.roster[q].map(p=>p.n))]));
  set(60.7); const moved=year(); ok(moved,'his summer came'); ok(A.POS.length===13&&!wide(A.U,13),`after it: ${A.POS.length} kinds, ${A.U.roster[tm].length} men, clubs with a man out of place ${wide(A.U,A.POS.length)}`);
  const twice=()=>{ const R=A.S.uStart.roster /* the start of the season as it is saved: the season renames doubles as it opens, so the screen's own copy never shows them */, L=nfl?[A.NAMES.flatMap(q=>R[q].map(p=>p.n))]:A.NAMES.map(q=>R[q].map(p=>p.n)); return L.reduce((s,x)=>s+x.length-new Set(x).size,0) };
  ok(twice()===0,`no two men share a name (${nfl?'in the league':'at a club'}; a load renames the second): ${twice()}`);
  const kept=A.NAMES.map(q=>A.U.roster[q].filter(p=>was.get(q).has(p.n)).length); ok(Math.min(...kept)>=8,`men still there after the summer: ${Math.min(...kept)} at the fewest, ${(kept.reduce((a,b)=>a+b,0)/kept.length).toFixed(1)} on average of 40`);
  const again=year(); ok(again&&!wide(A.U,13),'and a second season and summer thirteen wide');
  /* 1: a new one */
  A.newDynasty(tm,7,'T'); A.S.watchMode='never'; ok(A.POS.length===13&&!wide(A.U,13),`a new career: ${A.POS.length} kinds, clubs with a man out of place ${wide(A.U,A.POS.length)}`);
  ok(twice()===0,`no two men share a name (${nfl?'in the league':'at a club'}; a load renames the second): ${twice()}`);
  /* 3 */
  const N=['TE','OG','C'], miss=[]; A.POS.forEach(P=>{ const p=P.p, no=(c,w)=>{ if(!c)miss.push(p+' '+w) }; no((A.STAT_KEYS[p]||[]).length,'stats'); no(A.ATTRS.w[A.ATTRS.group(p)],'attributes'); no(A.SPORT.milestones[p],'milestones'); no(A.SPORT.milestonesCollege[p],'college milestones'); no(A.M3_POSV[p.replace(/\d+$/,'')],'pace'); no(A.LEAGUE.awards.weights[p]!=null,'award weight'); no(A.LEAGUE.awards.premium26[p]!=null,'award premium'); no(P.w>0&&P.hz>0&&P.fam,'weight'); const g=A.gameStats(new A.RNG(5),{r:70,n:'x',p:p},A.POS.indexOf(P),24,17,true); no(Object.keys(g).every(k=>A.STAT_KEYS[p].includes(k)),'its own stats'); g.g=1; no(!/undefined|NaN/.test(A.statLine(p,g))&&isFinite(A.statProd(p,g)),'a line that reads') });
  ok(!miss.length,`every table names every position ${miss.join(', ')}`); const sw=A.POS.reduce((s,P)=>s+P.w,0), sh=A.POS.reduce((s,P)=>s+P.hz,0); ok(Math.abs(sw-1)<1e-9&&Math.abs(sh-1)<1e-9,`the weights and the injuries still come to one: ${sw.toFixed(3)}, ${sh.toFixed(3)}`);
  const shirts=A.U.roster[tm].map((p,j)=>[p.p,A.shirtNo(tm,j)]), dup=shirts.length-new Set(shirts.map(x=>x[1])).size; ok(shirts.every(x=>x[1]!=null)&&!dup,`everyone has a number and no two the same: ${dup} doubled (${shirts.filter((x,j)=>j<13).map(x=>x.join(' ')).join(', ')})`);
  /* 4 */
  let g=0; while(A.SEA.step<(nfl?17:12)&&g++<60)A.doAdvance(); const all=A.NAMES.flatMap(q=>A.SEA.roster[q].filter(Boolean).map(p=>({p:p.p,y:p}))), q0=all.find(x=>x.p==='QB'&&Object.keys(x.y).some(k=>k!=='car'&&x.y[k]&&x.y[k].pyd!=null)).y, key=Object.keys(q0).find(k=>k!=='car'&&q0[k]&&q0[k].pyd!=null), S1=x=>x.y[key]||{}, sum=(P,k)=>all.filter(x=>x.p===P).reduce((s,x)=>s+(S1(x)[k]||0),0), rec=['RB','WR','WR2','TE'].map(P=>[P,sum(P,'rec')]), R=rec.reduce((s,x)=>s+x[1],0), cmp=sum('QB','cmp');
  ok(cmp>0&&R===cmp,`every catch is a man's: ${R} catches, ${cmp} completions`); const te=rec[3][1]/R; ok(te>0.14&&te<0.28,`the tight ends catch ${(100*te).toFixed(1)}% of them (${rec.map(x=>x[0]+' '+(100*x[1]/R).toFixed(0)).join(', ')}); the NFL's about 20 to 23`);
  ok(sum('OT','pan')>0&&sum('OG','pan')>0&&sum('C','pan')>0,`pancakes: tackles ${sum('OT','pan')}, guards ${sum('OG','pan')}, centres ${sum('C','pan')}`); const off=N.reduce((s,P)=>s+sum(P,'tkl')+sum(P,'ints'),0); ok(off===0,`no tackle or interception by a tight end, a guard or a centre: ${off}`);
  { const W=A.POS.length, two=[4,11].map(i=>A.NAMES.filter(q=>{ const p=A.SEA.roster[q][i+W], s=p&&p[key]; return s&&s.g>=3&&s.pan>0 }).length), ln=['OT','OG','C'], gm=all.filter(x=>x.p==='QB').reduce((s,x)=>s+(S1(x).g||0),0), sk=ln.reduce((s,P)=>s+sum(P,'ska'),0)/gm;
    ok(two.every(n=>n>A.NAMES.length*0.9),`the second tackle and the second guard have a season too: ${two.join(' and ')} clubs of ${A.NAMES.length}`); ok(sk>1.4&&sk<3.2,`the line allows ${sk.toFixed(2)} sacks a game (a club's about 2.4)`) }
  { const W=A.POS.length, pk={CB:[0,0],S:[0,0]}; A.NAMES.forEach(q=>A.SEA.roster[q].forEach((p,j)=>{ const d=Math.floor(j/W); if(p&&pk[p.p]&&d<2)pk[p.p][d]+=(p[key]||{}).ints||0 })); const s=k=>pk[k][1]/Math.max(1,pk[k][0]+pk[k][1]);
    ok(pk.CB[0]>20&&s('CB')>0.25&&s('S')>0.2,`the second corner and the second safety pick passes off too: corners ${pk.CB.join(' and ')}, safeties ${pk.S.join(' and ')} (they were asked for by the numbers 18 and 19)`) }
  ok(__T.n>500&&!__T.bad,`width and table agree: asked ${__T.n} times, ${__T.bad} wrong ${__T.ex.join(' | ')}`) }
console.log(bad?'MISMATCH '+bad:'MATCH'); process.exit(bad?1:0);
