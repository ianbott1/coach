/* 23 December 2026: the playbook. Watched drives are built for one club under each book, and three things are counted:
     - every call named is one that fits what happened: a screen is thrown short, a sneak is a yard or two by the passer, a back's run is never the passer's;
     - the picture runs the call: where a man thrown to is caught fits the route his call gives him, nobody runs faster than a man can;
     - the books differ in what comes up, and changing the book moves no play's man, yards or end.
     node test/fb-playbook.js [dist]        last line: MATCH or MISMATCH */
const path=require('path'), {load}=require(path.resolve(__dirname,'harness.js'));
const DIR=process.env.DIST||process.argv[2]||'dist'; let bad=0; const ok=(c,m)=>{ if(!c){ bad++; console.log('  FAIL '+m) } };
for(const [f,team] of [['football-coach-pro.html','Dallas'],['football-coach.html','Alabama']]){
  const A=load({file:path.resolve(DIR,f),settable:['live','M3'],expose:['S','SEA','newDynasty','doAdvance','HL_SPORT','FB_BOOKS','FB_CON','FB_RTE','FB_RUN','FB_FRONT','fbRteOf','fbRteFit','M3','live']});
  A.newDynasty(team,5,'T'); A.S.watchMode='never'; const G=[]; for(let i=0;i<8;i++){ A.live=null; try{ A.doAdvance() }catch(e){ break } const w=A.SEA.weeks[A.SEA.weeks.length-1], g=w.games.find(q=>(q.home===team||q.away===team)&&q.drives); if(g)G.push({g,drives:g.drives.map(d=>Object.assign({},d,{_pb:null})),done:false}) }
  const T=A.HL_SPORT.bookProbe; if(!T){ ok(false,f+': this build has no book to look at'); continue }
  const mix={}, sum={}; let plays=0, thrown=0, off=0, fast=0, worst=0, wrong=0; const ex=[];
  for(const book of Object.keys(A.FB_BOOKS.book.opts)){ mix[book]={}; sum[book]=[];
    for(const L of G)for(const d of L.drives.filter(d=>(d.home?L.g.home:L.g.away)===team))for(const p of (A.live=L,T(L,d,book))){ plays++; sum[book].push([p.t,p.rc,p.g,p.from].join('/')); mix[book][p.con]=(mix[book][p.con]||0)+1; mix[book]['f:'+p.fam]=(mix[book]['f:'+p.fam]||0)+1;
      const run=!!A.FB_RUN[p.con]; if(run!==(p.t==='run'))wrong++; if(p.t==='run'&&(p.rc===0)!==!!A.FB_RUN[p.con].qb)wrong++; if(p.con==='QB sneak'&&p.g>3)wrong++; if((p.con==='screen'||p.con==='bubble screen')&&(p.t==='pass'||p.t==='inc')&&p.air>9)wrong++;
      if(p.t==='pass'){ thrown++; if(p.fit<0.5){ off++; if(ex.length<6)ex.push([p.con,p.rte,p.rc,p.g,+p.air.toFixed(1)]) } } if(p.vmax>10.6){ fast++; worst=Math.max(worst,p.vmax) } } }
  const same=Object.keys(sum).every(k=>sum[k].join()===sum.own.join()), share=(b,ns)=>{ const t=Object.entries(mix[b]).filter(e=>A.FB_CON[e[0]]||A.FB_RUN[e[0]]).reduce((a,e)=>a+e[1],0); return ns.reduce((a,n)=>a+(mix[b][n]||0),0)/t };
  console.log('  '+f+': '+G.length+' games, '+plays+' plays, '+thrown+' caught; call does not fit the depth '+off+' ('+(100*off/thrown).toFixed(1)+'%), named wrong '+wrong+', a man too fast '+fast+(fast?' (up to '+worst.toFixed(1)+' yards a second)':'')+'; same plays under every book: '+same);
  if(ex.length)console.log('    '+JSON.stringify(ex));
  Object.keys(mix).forEach(b=>console.log('    '+b.padEnd(7)+' shotgun '+Math.round(100*(mix[b]['f:0']||0)/sum[b].length)+'%  '+Object.entries(mix[b]).filter(e=>e[0][1]!==':').sort((a,c)=>c[1]-a[1]).slice(0,6).map(e=>e[0]+' '+e[1]).join(', ')));
  ok(plays>1000,'too few plays'); ok(wrong===0,wrong+' calls named that could not be what happened'); ok(off/thrown<0.08,'the call does not fit the throw'); ok(fast/plays<0.02,'men running faster than men run'); ok(same,'a book changed a play');
  ok(share('zone',['outside zone'])>1.8*share('power',['outside zone']),'wide zone runs no wider'); ok(share('power',['power','duo','counter','trap'])>1.8*share('air',['power','duo','counter','trap']),'power runs no more power'); ok(share('air',['mesh','four verticals','Y-cross','shallow cross'])>1.8*share('power',['mesh','four verticals','Y-cross','shallow cross']),'air raid throws no more of its own');
}
console.log(bad?'MISMATCH':'MATCH'); process.exit(bad?1:0);
