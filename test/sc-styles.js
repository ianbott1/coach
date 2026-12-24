/* A side's approach can be seen on the pitch (24 December 2026). The same stretches of one match drawn with nothing changed but how the home side plays.   node test/sc-styles.js [dist] */
const {chromium}=require('playwright'), path=require('path'), DIST=process.argv[2]||process.env.DIST||path.join(__dirname,'..','dist');
(async()=>{ const b=await chromium.launch(); let bad=0; for(const team of ['Arsenal','Burnley']){ const p=await b.newPage(); await p.goto('file://'+path.resolve(DIST,'soccer-coach.html')); await p.waitForTimeout(300);
  const R=await p.evaluate(team=>{ newDynasty(team,7,'T'); S.title=false; S.guide=false; S.highlights='off'; render(); for(let k=0;k<6&&!live;k++)doAdvance(); let n=0; while(live&&!live.done&&n++<5000){ if(live.ask){ answerLive(live.ask.dp.opts[0][0]); continue } liveTick() } if(!live)return null;
    const c=document.createElement('canvas'); c.width=900; c.height=560; const x=c.getContext('2d'), out={}, avg=a=>a.reduce((p,q)=>p+q,0)/(a.length||1); live.done=false; const D=live.drives.filter(d=>typeof d.seg==='number'&&d.seg<18);
    for(const ap of ['press','block','wing','direct']){ const q={line:[],wide:[],top:[],near:[]}; D.forEach(d=>{ const d2=Object.create(d,{ap:{value:{home:ap,away:'press'}},_sp:{value:undefined,writable:true,configurable:true}}), ix=live.drives.indexOf(d); live.drives[ix]=d2;
        for(let i=8;i<392;i++){ HL_SPORT.amb(x,900,560,d2,i/400); const P=HL_SPORT.spDrawPos(), G=HL_SPORT.spDrawDbg(); if(!P||!G||G.bx==null)continue; const M=P[0], bx=G.bx; if(bx<0.35||bx>0.75)continue;
          if(G.s!==0){ q.line.push(avg([1,2,3,4].map(k=>M[k][0]))*105); q.near.push(M.slice(1).filter(m=>Math.hypot((m[0]-bx)*105,(m[1]-G.by)*68)<14).length) } else { q.wide.push((Math.max(M[1][1],M[4][1],M[5][1],M[8][1])-Math.min(M[1][1],M[4][1],M[5][1],M[8][1]))*68); q.top.push(Math.max(M[9][0],M[10][0])*105) } } live.drives[ix]=d });
      out[ap]={line:avg(q.line),near:avg(q.near),wide:avg(q.wide),top:avg(q.top),off:q.line.length,on:q.wide.length} } return out },team);
  if(!R){ console.log('FAIL '+team+': no game'); bad++; continue } const ok=(t,c)=>{ console.log((c?'  ok   ':'  FAIL ')+t); if(!c)bad++ };
  console.log(team); Object.entries(R).forEach(([k,v])=>console.log('  '+k.padEnd(7),`without the ball the back four ${v.line.toFixed(1)} m from their own line, ${v.near.toFixed(2)} men within 14 m of it; with it ${v.wide.toFixed(1)} m wide, the top man at ${v.top.toFixed(1)} m (${v.off}, ${v.on} pictures)`));
  ok('every reading has at least 150 pictures behind it',Object.values(R).every(v=>v.off>=150&&v.on>=150));
  ok('a press holds its back four at least eight metres higher than a block',R.press.line>R.block.line+8);
  ok('a side that goes wide is at least six metres wider than a block',R.wing.wide>R.block.wide+6);
  ok('going direct keeps a man at least two metres further up than going wide',R.direct.top>R.wing.top+2); await p.close() }
  await b.close(); console.log(bad?'MISMATCH':'MATCH the approach shows on the pitch'); process.exit(bad?1:0) })();
