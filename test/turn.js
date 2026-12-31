/* Opponents who change their plan because of what you did, and say so (core 58_turn.js, engine 60.98).
     node test/turn.js <page|all> [games 240]      last line: MATCH or MISMATCH. Fails on a build without it.
   Counted: how often it comes, that it is true (what they changed, and what you were doing), that the way you go is the way you then play, that the same answers give the same game, that a simmed game, The Moment and two
   people never meet it, that each of the three answers is the best one often enough, and that every word of it can be read. */
const path=require('path'), {load}=require('./harness.js'), D=process.env.DIST?path.resolve(process.env.DIST):path.join(__dirname,'../dist'), G=+(process.argv[3]||240);
const PG=['basketball-coach-pro','basketball-coach','hockey-coach-pro','soccer-coach','baseball-coach-pro','football-coach-pro','football-coach'], L=(process.argv[2]||'all')==='all'?PG:[process.argv[2].replace(/\.html$/,'')]; let bad=0;
const F={basketball:['off','def','STYLE','answer'],hockey:['sys','ans','SYSTEM','counter'],soccer:['app','ctr','APPROACH','counter'],baseball:['app','ans','APPROACH','counter']};
for(const p of L){ const n={}, c=(k,ok,m)=>{ const x=n[k]=n[k]||[0,0]; x[0]++; if(!ok){ x[1]++; if(x[1]<3)console.log('  FAIL',p,k,m||'') } };
  const A=load({file:path.join(D,p+'.html'),expose:['newDynasty','SEA','S','RNG','makeLiveGame','gameCtx','NAMES','TN','TN_T','tnTop','tnRead','staffTake','readText','readPickLabel','impactDefault','SPORT','STYLE','SYSTEM','APPROACH','ENGINE_V']});
  if(!A.TN_T){ console.log(p,'FAIL: opponents never say they have changed anything'); bad++; continue }
  A.newDynasty(A.NAMES[0],5,'T'); const N=A.NAMES, fb=A.SPORT.id==='football', K=F[A.SPORT.id], best={}, pre=fb?null:A[K[2]]; let turns=0, tells=0, games=0;
  const clean=(k,t)=>c(k,typeof t==='string'&&t.length>3&&!/undefined|NaN|null|\[object/.test(t),t);
  const play=(i,o)=>{ const h=N[(i*7)%N.length], a=N[(i*13+1)%N.length]; const x=A.gameCtx(h,a,A.SEA.year,i%10,A.SEA); if(o.mom)x.mom=1; const hu=o.sim?{home:false,away:false}:o.two?{home:true,away:true}:{home:i%2===0,away:i%2===1}, e=A.makeLiveGame(new A.RNG(77+i*37),1500,1500,'balanced','balanced',hu,null,x); let z,g=0; const as=[];
    while(!(z=e.next()).done&&g++<1200){ if(!z.ask)continue; const q=z.ask, v=o.ans?o.ans[as.length]:o.pick(q,e,z,h,a); as.push(v); if(o.see)o.see(q,e,z,h,a); e.reply(v) } return {z,e,as,sc:z.h+'-'+z.a} };
  const right=(q,e,z)=>{ /* the read is always got right, so that they have something to stop doing */ if(q.k==='prep'||q.k==='read'||q.k==='third'){ const o=z.side==='home'?'away':'home', ks=q.opts.map(x=>x[0]), t=fb?e.D[z.side].sch:e.S[o][K[0]], w=fb?{blitz:'quick',shell:'run',box:'deep'}[t]:pre[t][K[3]]; return ks.includes(w)?w:ks.includes('keep')?'keep':A.impactDefault(q) } return null };
  for(let i=0;i<G;i++){ if(N[(i*7)%N.length]===N[(i*13+1)%N.length])continue; games++; let T=null, go=null, sent=null, was=null;
    const R=play(i,{pick:(q,e,z,h,a)=>{ const r=right(q,e,z); if(r)return r; if(q.k!=='turn')return A.impactDefault(q); return q.opts[i%3][0] },
      see:(q,e,z,h,a)=>{ const g={home:h,away:a}, my=g[z.side];
        if(q.tn){ tells++; const o=z.side==='home'?'away':'home', cur=fb?e.D[z.side].sch:e.S[o][K[0]]; c('they really stopped it',cur!==q.tn.was,cur); clean('the words of it',q.q||q.b); if(q.tn.look){ c('what they show',q.tn.look!==q.tn.was); c('shown and so',true); n.so=(n.so||0)+(q.tn.look===cur); clean('the screen',A.tnTop(g,my,q)) } }
        if(q.k==='turn'){ T=q; turns++; const me=e.S[z.side], op=e.S[z.side==='home'?'away':'home']; c('it is what you were doing',me[K[0]]===q.cur,q.cur); c('they really cover it',op[K[1]]===pre[q.cur][K[3]]); c('four answers',q.opts.length===4||A.SPORT.id==='soccer'&&q.opts.length===5);
          const v=e.tn[z.side].v, b=Object.keys(v).reduce((x,y)=>v[y]>v[x]?y:x), w=b===q.cur?'stay':A.TN_T[A.SPORT.id][q.cur].open===b?'open':'other'; best[w]=(best[w]||0)+1;
          const H=A.tnTop(g,my,q), rows=(H.match(/class="evr"/g)||[]).length; c('a line for each way',rows===q.opts.length-1,rows); clean('the screen',H); clean('the words of it',q.q); clean('the words of it',q.said); q.opts.forEach(o=>clean('the words of it',o[1])); const s=A.staffTake(q,{mine:z.mine,theirs:z.theirs,q:5}); c('three on the staff',s.length===3&&s.every(x=>x.line&&q.opts.some(o=>o[0]===x.pick)),JSON.stringify(s)); sent=z.side; go=q.opts[i%3][0] } }});
    if(T){ const e=R.e.log.filter(x=>x.k==='turn'); c('kept on the card',e.length===1,e.length); c('once a game',R.e.tn&&Object.keys(R.e.tn).length===1); e.forEach(x=>{ clean('the grade in words',A.readText(x)); clean('the grade in words',A.readPickLabel(x)) }); c('you play the way you chose',R.e.S[sent][K[0]]===(go==='stay'?T.cur:go),R.e.S[sent][K[0]]) }
    if(i%4===0){ c('same answers, same game',play(i,{ans:R.as}).sc===R.sc); }
    if(i%4===0)for(const o of [{sim:1},{mom:1},{two:1}]){ let k=0; play(i,Object.assign({pick:q=>{ k+=q.k==='turn'||!!q.tn; return A.impactDefault(q) }},o)); c('never in a simmed game, The Moment or with two people',!k,JSON.stringify(o)) }
    if(!fb&&i%4===0){ let did=null, was=0; const r=play(i,{pick:(q,e)=>{ if(q.k==='turn')was=1; return A.impactDefault(q) }}); if(was)c('left to him, not graded',!r.e.log.some(x=>x.k==='turn')) } }
  const so=n.so; delete n.so; const b0=bad, need=(k,ok)=>{ if(!ok){ bad++; console.log('  FAIL',p,k) } };
  for(const k in n)if(n[k][1])bad++;
  if(!fb){ need('it comes in 40 to 90 of 100 games: '+(100*turns/games).toFixed(0),turns/games>0.4&&turns/games<0.9); ['stay','open','other'].forEach(k=>need('"'+k+'" is the best answer 8 to 65 times in 100: '+JSON.stringify(best),(best[k]||0)/turns>0.08&&(best[k]||0)/turns<0.65)) }
  if(A.SPORT.id!=='baseball')need('they stop what you had an answer for: '+tells,tells/games>(fb?0.15:0.08)); if(so!=null)need('what they show is so about seven in ten: '+so+' of '+n['shown and so'][0],Math.abs(so/n['shown and so'][0]-0.7)<0.15);
  console.log(p.padEnd(22),games,'games | changed how they stop you',turns,'| best',JSON.stringify(best),'| stopped what you had read',tells,so!=null?'| shown and so '+so:'','| '+Object.keys(n).map(k=>k+' '+(n[k][0]-n[k][1])+'/'+n[k][0]).join(', '),bad===b0?'':'<--') }
console.log(bad?'MISMATCH':'MATCH'); process.exit(bad?1:0);
