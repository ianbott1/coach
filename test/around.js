/* The scores shown beside your match are the scores that go in the book (97_around.js), and showing them moves nothing.
   DIST=dist node test/around.js [steps] [sport page] */
const {chromium}=require('playwright'),path=require('path');const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist')),N=+(process.argv[2]||12),ONLY=process.argv[3];
const T=[['football-coach-pro','Dallas'],['football-coach','Alabama'],['basketball-coach','Duke'],['basketball-coach-pro','Boston'],['hockey-coach-pro','Boston'],['soccer-coach','Burnley'],['baseball-coach-pro','Boston']];
(async()=>{const b=await chromium.launch();let bad=0;for(const [pg,t] of T){ if(ONLY&&ONLY!==pg)continue; 
 const run=async(off,leave)=>{const p=await b.newPage(); await p.goto('file://'+path.join(DIST,pg+'.html')); const r=await p.evaluate(async([t,N,off,leave])=>{live=null;newDynasty(t,5,'T');S.guide=false;S.highlights='off';S.lgOff=off?1:0;S.watchMode='always';let g=0,wrong=[],days=0,ms=0,skip=0,mono=0,stuck=0;const book=[];
  for(let i=0;i<N&&SEA.phase==='week';i++){const st=SEA.step;doAdvance();if(live&&!live.done){const L=LGA.G.map(x=>[x.home,x.away,x.h,x.a,lgAt(x,1),x]);ms=Math.max(ms,LGA.ms);if(!off&&!L.length)skip++;
    L.forEach(x=>{let q=[0,0];for(let f=0;f<=1;f+=0.05){const z=lgAt(x[5],f);if(z.h<q[0]||z.a<q[1]||z.h>x[2]||z.a>x[3])mono++;q=[z.h,z.a]}});
    if(leave&&i%2){live=null;S.watchMode='never';doAdvance();S.watchMode='always'}else{ let q=0; while(live&&!live.done&&q++<4)endLive() }
    const W=SEA.weeks[st];if(L.length&&(!W||(SEA.step===st&&!SEA.half)))stuck++;if(L.length&&W){days++;L.forEach(x=>{const r=W.games.find(q=>q.home===x[0]&&q.away===x[1]&&!q.cup);g++;if(!r||r.hp!==x[2]||r.ap!==x[3]||x[4].h!==r.hp||x[4].a!==r.ap)wrong.push([st,x.slice(0,4),r&&[r.hp,r.ap]])})}}}
  SEA.weeks.forEach(w=>w.games.forEach(r=>book.push([r.home,r.away,r.hp,r.ap])));return {g,days,stuck,skip,ms,mono,wrong:wrong.slice(0,4),n:wrong.length,book:JSON.stringify(book).length+'|'+strHash(JSON.stringify(book)),err:LGA.err||''}},[t,N,off,leave]); await p.close(); return r};
 const a=await run(false,false),o=await run(true,false),l=await run(false,true);const ok=a.g>0&&!a.stuck&&!l.stuck&&!a.n&&!a.mono&&!a.err&&a.book===o.book&&l.g>0&&!l.n;if(!ok)bad++;
 console.log(ok?'ok  ':'FAIL',pg,`${a.g} scores on ${a.days} days, ${a.n} wrong, ${a.mono} that went backwards, ${a.skip} days with none, ${a.stuck} stuck, ${a.ms} ms at most; the season the same with it off: ${a.book===o.book}; leaving your match to be simmed: ${l.g} scores, ${l.n} wrong`,JSON.stringify(a.wrong),JSON.stringify(l.wrong).slice(0,200),a.err.slice(0,300))}
 console.log(bad?'MISMATCH scores around the league':'MATCH scores around the league');await b.close();process.exit(bad?1:0)})()
