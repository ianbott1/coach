/* No at-large bid without a winning record (engine 60.997). A season is played to Selection Sunday and the committee sits twice on it,
   on 60.98 and on 60.997; the first season is then played out.
   node test/ncaa-atlarge.js        DIST=<dir>  N=<seasons, default 4>  FROM=<first seed, default 5, whose Kentucky is 16-16>  MS=<start no new season after, default 40000> */
process.env.ENGINE_NOW='60.997'; const path=require('path'), DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist')), N=+(process.env.N||4), FROM=+(process.env.FROM||5), MS=+(process.env.MS||40000), T0=Date.now();
const A=require('./harness.js').load({file:DIST+'/basketball-coach.html',expose:['SEA','ENGINE_V','atEngine','newDynasty','NAMES','LEAGUE','selBubble','projectedField','atlOrder']});
let bad=0; const cnt={}, ok=(g,v,x)=>{ cnt[g]=(cnt[g]||0)+1; if(!v){ bad++; console.log('  FAIL',g,x===undefined?'':JSON.stringify(x)) } }, lose=L=>L.filter(x=>x.w<=x.l), names=L=>L.map(x=>x.t).join();
const show=L=>L.map(x=>x.t+' '+x.w+'-'+x.l).join(', ')||'-', inel=A.LEAGUE.playoff.ineligible;
/* the field as it stands on S: everything read before a ball is bounced in the tournament */
function read(S){ const ent=t=>({t,w:S.rec[t][0],l:S.rec[t][1],res:S.resume(t)}), aq=S.field.filter(t=>/champion$/.test(S.notes[t]));
  return {field:S.field.slice(),seeds:Object.assign({},S.seeds),aq,al:S.field.filter(t=>aq.indexOf(t)<0).map(ent),out:S.firstOut.map(ent),bub:A.selBubble().out,placed:S.field.filter(t=>S.seeds[t]>=1&&S.region[t]).length,left:A.NAMES.filter(t=>S.field.indexOf(t)<0&&inel.indexOf(t)<0).map(ent).sort((a,b)=>b.res-a.res)} }
let n=0, nOff=0, sOff=0, nOn=0, projOff=0; const came=[];
for(let sd=FROM;sd<FROM+N&&(n<1||Date.now()-T0<MS);sd++){ A.newDynasty(A.NAMES[sd*7%A.NAMES.length],sd,'T'); const S=A.SEA; ok('the engine asked for',A.ENGINE_V===60.997,A.ENGINE_V); let g=0;
  while(S.phase!=='selection'&&g++<200){ if(S.phase==='week'&&S.step===20){ const al=v=>A.atEngine(v,()=>{ const P=A.projectedField(); return P.field.concat(P.firstOut).filter(t=>P.aq.indexOf(t)<0).map(t=>({t,w:S.rec[t][0],l:S.rec[t][1]})) }), L=al(60.997); ok('the projection keeps to it',L.length===48&&!lose(L).length,lose(L)); projOff+=lose(al(60.98)).length } S.advance() }
  ok('reached Selection Sunday',S.phase==='selection',S.phase); n++;
  const w={}; S.weeks.forEach(k=>k.games.forEach(x=>{ (w[x.winner]=w[x.winner]||[0,0])[0]++; (w[x.loser]=w[x.loser]||[0,0])[1]++ })); const ct=S.titles.filter(x=>x&&x.winner&&S.weeks.some(k=>k.games.indexOf(x)>=0)).length;
  ok('the record counts every game, conference tournaments too',ct>=30&&A.NAMES.every(t=>w[t]&&w[t].join()===S.rec[t].join()),ct);
  A.atEngine(60.98,()=>S._select()); const o=A.atEngine(60.98,()=>read(S)); ['seeds','region','notes','selRec'].forEach(k=>S[k]={}); S.field=[]; S.firstOut=[]; S.advance(); const r=read(S);
  [o,r].forEach(q=>ok('76 teams, 32 champions, 44 at large, all placed',new Set(q.field).size===76&&q.aq.length===32&&q.al.length===44&&q.placed===76,[sd,q.field.length,q.aq.length,q.placed]));
  const L=lose(o.al), W=r.left.filter(x=>x.w>x.l), a=new Set(o.field), b=new Set(r.field), inn=r.al.filter(x=>!a.has(x.t)), gone=o.al.filter(x=>!b.has(x.t)); nOff+=L.length; if(L.length)sOff++; nOn+=lose(r.al).length; came.push(...inn);
  ok('on: nobody at .500 or worse at large',!lose(r.al).length,lose(r.al)); ok('on: the same champions',o.aq.slice().sort().join()===r.aq.slice().sort().join());
  ok('on: the first four out are the best winners left',r.out.length===4&&names(W.slice(0,4))===names(r.out),r.out); ok('on: none of them beats the last one in',W[0].res<=Math.min(...r.al.map(x=>x.res)));
  ok('on: the bubble agrees with the first four out',r.bub.slice(0,4).join()===names(r.out),r.bub);
  ok('on: only the losing teams go out, one in for each',gone.map(x=>x.t).sort().join()===L.map(x=>x.t).sort().join()&&inn.length===gone.length,[gone,inn]); if(!L.length)ok('no losing team: the same field and seeds',JSON.stringify([o.field,o.seeds])===JSON.stringify([r.field,r.seeds]));
  if(sd===FROM){ const f=S.field.join(); g=0; while(S.phase!=='done'&&g++<60)S.advance(); ok('played out: a champion from the field',S.phase==='done'&&S.field.join()===f&&S.field.indexOf(S.champion)>=0,S.champion); const Q=S.nit?[].concat(...S.nit.q):[]; ok('played out: 24 in the NIT, the first four out its 1 seeds',Q.length===24&&Q.every(t=>S.field.indexOf(t)<0)&&S.firstOut.every(t=>S.nit.seed[t]===1),Q.length) }
  console.log('seed',sd,'| out',show(gone),'| in',show(inn),'| lowest seed line in',inn.map(x=>r.seeds[x.t]).join()||'-') }
ok('the order is there to read',typeof A.atlOrder==='function'); if(A.atlOrder){ const S={rec:{a:[1,9],b:[9,1],c:[5,5],d:[6,4]}}, f=v=>A.atEngine(v,()=>A.atlOrder(S,['a','b','c','d']).join('')); ok('too few winners: the old order fills the rest',f(60.997)==='bdac',f(60.997)); ok('off: the old order',f(60.98)==='abcd',f(60.98)) }
console.log('seasons',n,'| at large at .500 or worse: off',nOff,'in',sOff,'seasons, on',nOn,'| came in',came.length,'| projection at game 20, off',projOff); console.log('checks',JSON.stringify(cnt));
if(!nOff)console.log('note: no losing team in these seasons, so nothing was replaced');
console.log(bad?'MISMATCH '+bad:'MATCH at-large bids'); process.exit(bad?1:0);
