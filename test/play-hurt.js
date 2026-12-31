/* "Play him hurt?" (core 59_playhurt.js, engine 60.993).   node test/play-hurt.js <page|all> [games 200]      last line: MATCH or MISMATCH. Fails on a build without it.
   Counted: how often it comes, both sides alike, that he is off for a stretch at least before anybody is asked (or, where nobody may come back, that he stays off), that the answer is what happens, that the same answers
   give the same game, that nobody who is off has a line of his own in the plays, that it is never in a simmed game, The Moment, a game that is not a big one or with two people, that a man it goes again on is out for the
   weeks after and is so after a reload, and that every word can be read. */
const path=require('path'), {load}=require('./harness.js'), D=process.env.DIST?path.resolve(process.env.DIST):path.join(__dirname,'../dist'), G=+(process.argv[3]||200);
const PG=['basketball-coach-pro','basketball-coach','soccer-coach','baseball-coach-pro','hockey-coach-pro','football-coach-pro','football-coach'], L=(process.argv[2]||'all')==='all'?PG:[process.argv[2].replace(/\.html$/,'')]; let bad=0;
for(const p of L){ const n={}, c=(k,ok,m)=>{ const x=n[k]=n[k]||[0,0]; x[0]++; if(!ok){ x[1]++; if(x[1]<3)console.log('  FAIL',p,k,m||'') } };
  const A=load({file:path.join(D,p+'.html'),expose:['newDynasty','SEA','S','RNG','makeLiveGame','gameCtx','NAMES','PH','PH_S','phStar','phOut','phSay','phTop','phDesc','phAfter','phSeason','phPick','tnRead','staffTake','readText','readPickLabel','impactDefault','SPORT','ENGINE_V','LEAGUE']});
  if(!A.PH||typeof A.phPick!=='function'){ console.log(p,'FAIL: nobody is ever asked about a hurt star'); bad++; continue }
  A.newDynasty(A.NAMES[0],5,'T'); const N=A.NAMES, stay=!!A.PH[A.SPORT.id].stay; let games=0, came=0, asked=0, mine=0, broke={on:0,late:0,off:0}, picks={on:0,late:0,off:0}, w0=0, w1=0;
  const clean=(k,t)=>c(k,typeof t==='string'&&t.length>3&&!/undefined|NaN|null|\[object/.test(t),t);
  const play=(i,o)=>{ const h=N[(i*7)%N.length], a=N[(i*13+1)%N.length], x=A.gameCtx(h,a,A.SEA.year,i%10,A.SEA); if(!o.small)x.star={home:A.phStar(h),away:A.phStar(a)}; if(o.mom)x.mom=1; x.starP=1;
    const hu=o.sim?{home:false,away:false}:o.two?{home:true,away:true}:{home:i%2===0,away:i%2===1}, e=A.makeLiveGame(new A.RNG(77+i*37),1500,1500,'balanced','balanced',hu,null,x); let z,g=0; const as=[], ev=[];
    while(!(z=e.next()).done&&g++<3000){ if(z.drive){ (z.drive.ev||[]).filter(q=>q.k==='ph').forEach(q=>ev.push(Object.assign({at:e.drives.length},q))); if(o.drive)o.drive(z.drive,e,h,a); continue } if(!z.ask)continue; const v=o.ans?o.ans[as.length]:o.pick(z.ask,e,z,h,a); as.push(v); e.reply(v) } return {z,e,as,ev,h,a,sc:z.h+'-'+z.a+JSON.stringify(e.ph&&[e.ph.st,e.ph.k])} };
  const eng=e=>e.ph&&e.ph.st?e.ph:null;
  for(let i=0;i<G;i++){ if(N[(i*7)%N.length]===N[(i*13+1)%N.length])continue; games++; let Q=null, at=0, miss=0, pick=null;
    const R=play(i,{pick:(q,e,z)=>{ if(q.k!=='hurt')return A.impactDefault(q); Q=q; at=e.drives.length; c('your own man',e.ph.side===z.side); const os=q.opts.slice(0,-1).map(o=>o[0]); pick=os[i%os.length];
        clean('the words of it',q.h); clean('the words of it',q.b); q.opts.forEach(o=>clean('the words of it',o[1])); clean('the screen',A.phTop(q)); os.forEach(o=>clean('the screen',A.phDesc(q,o)));
        const s=A.staffTake(q,{mine:z.mine,theirs:z.theirs,q:5}); c('three on the staff',s.length===3&&s.every(x=>x.line&&os.includes(x.pick)),JSON.stringify(s)); return pick }});
    const X=eng(R.e); if(!X)continue; came++; if(X.side===(i%2===0?'home':'away'))mine++;
    R.ev.forEach(e=>clean('the play by play',A.phSay(e))); c('he goes down once',R.ev.filter(e=>e.w==='down').length===1,JSON.stringify(R.ev));
    const dn=R.ev.find(e=>e.w==='down'), bk=R.ev.find(e=>e.w==='back'); if(dn&&bk)c('a gap before he is back',bk.at-dn.at>=2,dn.at+' '+bk.at);
    if(Q){ asked++; picks[pick]++; if(X.st==='broke')broke[pick]++; c('kept on the card',R.e.log.filter(e=>e.k==='hurt').length===1); R.e.log.filter(e=>e.k==='hurt').forEach(e=>{ e.end=X.st==='broke'?'broke':'ok'; clean('told after',A.readText(e)); clean('told after',A.readPickLabel(e)) });
      c('what you say goes',pick==='off'?X.st==='off':pick==='on'?X.st==='on'||X.st==='broke':/on|broke|wait/.test(X.st),pick+' '+X.st); if(!stay)c('a stretch off before you are asked',dn&&at-dn.at>=1,dn&&(dn.at+' '+at)) }
    const Z=A.phAfter(R.e); c('out after only if it went again',!!Z===(X.st==='broke')); if(Z){ const t=Z.side==='home'?R.h:R.a, T=A.SEA.talent; T.inj[t]=T.inj[t].filter(e=>e.idx!==Z.i); A.SEA.phHurt=[{t,i:Z.i,n:Z.n,w:Z.w}]; A.phSeason(A.SEA); c('on the list for weeks',T.active(t).some(e=>e.idx===Z.i&&e.w===Z.w&&e.m<0)); T.inj[t]=T.inj[t].filter(e=>e.idx!==Z.i); w0+=Z.w; w1++ }
    if(i%4===0)c('same answers, same game',play(i,{ans:R.as}).sc===R.sc);
    if(i%4===0)for(const o of [{sim:1},{mom:1},{two:1},{small:1}]){ const r=play(i,Object.assign({pick:q=>A.impactDefault(q)},o)); c('never in a simmed or small game, The Moment or with two people',!eng(r.e)&&!r.ev.length,JSON.stringify(o)) }
    if(i%4===1&&Q){ const r=play(i,{pick:q=>A.impactDefault(q)}); c('left to him, not on the card',!r.e.log.some(e=>e.k==='hurt')) }
    if(typeof PHX!=='undefined'&&PHX[A.SPORT.id])PHX[A.SPORT.id](A,R,c,X) }
  const b0=bad, need=(k,ok)=>{ if(!ok){ bad++; console.log('  FAIL',p,k) } }; for(const k in n)if(n[k][1])bad++;
  need('it comes when the game is in reach: '+came+' of '+games,came/games>0.35); need('as often theirs as yours: '+mine+' of '+came,Math.abs(mine/came-0.5)<0.15); need('asked '+asked,asked>=10); need('each answer given '+JSON.stringify(picks),picks.on&&picks.off&&(stay||A.SPORT.id==='football'||picks.late));
  console.log(p.padEnd(22),games,'games, dealt in every one | he went down',came,'yours',mine,'asked',asked,JSON.stringify(picks),'| went again',JSON.stringify(broke),'steps out',w1?(w0/w1).toFixed(1):0,'| '+Object.keys(n).map(k=>k+' '+(n[k][0]-n[k][1])+'/'+n[k][0]).join(', '),bad===b0?'':'<--') }
console.log(bad?'MISMATCH':'MATCH'); process.exit(bad?1:0);
