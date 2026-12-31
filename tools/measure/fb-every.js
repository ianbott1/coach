/* Whole games with every play called (football/59_every.js), against the same fixtures played the ordinary way.
   Nobody on the bench ("plain"), the setting on and everything left to the coordinator, the plays called by a coin, by reading the look, against it, one kind every snap; and the same without the ball.
     DIST=<dir> [ONLY=name,name] [GAP=0] node tools/measure/fb-every.js [page] [games] */
const path=require('path'),{load}=require('../../test/harness'); const N=+(process.argv[3]||400), PG=process.argv[2]||'football-coach-pro', GAP=+(process.env.GAP||0);
const A=load({file:path.join(path.resolve(process.env.DIST||'dist'),PG+'.html'),expose:['makeLiveGame','RNG','newDynasty','SEA','FBK_C','FBK_D','FBK_DS','FBK_KS','fbkM','gameCtx','impactDefault','FBE']}); A.newDynasty(PG==='football-coach'?'Penn State':'Denver',3,'T'); if(process.env.FBE)Object.assign(A.FBE,JSON.parse(process.env.FBE)); if(process.env.G)Object.assign(A.FBE.g[PG==='football-coach'?'cfb':'nfl'],JSON.parse(process.env.G));
const T=Object.keys(A.SEA.roster), coin=(L,r)=>L[Math.floor(r()*L.length)], best=(c,s)=>c.sheet.reduce((a,o)=>A.fbkM(o,c.look)*s>A.fbkM(a,c.look)*s?o:a,c.sheet[0]);
const kind=k=>(c,r)=>coin(c.opts.map(o=>o[0]).filter(o=>A.FBK_C[o]&&A.FBK_C[o][0]===k&&o!=='QB sneak'),r);
/* [setting, with the ball, without it]; fourth downs always go to the coordinator so only the plays are compared */
const P={plain:['none'],coordinator:['both',()=>'auto',()=>'auto'],'off coin':['off',(c,r)=>coin(c.sheet,r)],'off reads':['off',c=>best(c,1)],'off wrong':['off',c=>best(c,-1)],'def coin':['def',0,(c,r)=>coin(A.FBK_DS,r)],'both coin':['both',(c,r)=>coin(c.sheet,r),(c,r)=>coin(A.FBK_DS,r)]};
A.FBK_KS.forEach(k=>P['off '+k]=['off',kind(k)]); A.FBK_DS.forEach(k=>P['def '+k]=['def',0,()=>k]);
const only=process.env.ONLY?process.env.ONLY.split(','):Object.keys(P);
console.log('game'.padEnd(14)+'  my pts  theirs   won   poss  plays  comp%  yds/att  yds/run  pass%  sacks  INT  FUM  punts  FG  TD  3rd%  asked');
for(const nm of only){ const Q=P[nm], S={}; const add=(k,v)=>S[k]=(S[k]||0)+v; let me=0,th=0,w=0;
  for(let i=0;i<N;i++){ const h=T[(i*7)%T.length], a=T[(i*7+3+(i%5))%T.length]; let q=(i*2654435761)>>>0; const r=()=>(q=(Math.imul(q,1664525)+1013904223)>>>0)/4294967296;
    const e=A.makeLiveGame(new A.RNG(77+i*7919),1600+GAP,1600,'balanced','balanced',{home:true,away:false},false,A.gameCtx(h,a,A.SEA.year,3,A.SEA),[[0,'home','act:snaps:'+Q[0]]]); let z,g=0;
    while(!(z=e.next()).done&&g++<5000){ if(!z.ask)continue; const c=z.ask; let v=null; if(c.every){ add('ask',1); const f=c.k==='snap'?Q[1]:Q[2]; v=f&&!/^(Fourth)/.test(c.h)?f(c,r):'auto' } else v=A.impactDefault(c); e.reply(v) }
    if(g>4999)console.log('stuck',i); me+=z.h; th+=z.a; w+=z.h>z.a?1:z.h===z.a?0.5:0;
    e.drives.forEach(d=>{ if(d.ot||d.start==null)return; add('poss',1); add(d.kind,1); (d.tp||[]).forEach(p=>{ const [t,x,y,dn,tg]=p; if(x==='k'||x==='s')return; if(t==='fg'||t==='pen')return; add('pl',1); if(t==='run'){ add('run',1); add('ry',y) } if(t==='pass'||t==='inc'||t==='int'){ add('att',1); if(t==='pass'){ add('cmp',1); add('py',y) } } if(t==='sack')add('sack',1); if(dn===3){ add('d3',1); if((t==='run'||t==='pass')&&y>=tg)add('d3c',1) } }) }) }
  const G=k=>(S[k]||0)/N/2, f=(x,n,p)=>(isFinite(x)?x.toFixed(n==null?1:n):'-').padStart(p||6);
  console.log(nm.padEnd(14)+f(me/N,1,7)+f(th/N,1,8)+f(100*w/N,1,7)+f(G('poss'),1,7)+f(G('pl'),1,7)+f(100*S.cmp/S.att,1,7)+f(S.py/S.att,2,8)+f(S.ry/S.run,2,8)+f(100*(S.att+S.sack)/S.pl,1,8)+f(G('sack'),2,7)+f(G('INT'),2,6)+f(G('FUM'),2,5)+f(G('PUNT'),1,6)+f(G('FG'),2,6)+f(G('TD'),2,6)+f(100*S.d3c/S.d3,1,6)+f((S.ask||0)/N,0,6)) }
