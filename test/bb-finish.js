/* Engine 60.5 (27 December 2026, Ian's 28, 49, 61 and 64): the last two minutes and every overtime's end are played a trip at a time on a clock both coaches manage, and the court shows those very trips.
     node test/bb-finish.js [page.html]      last line: MATCH or MISMATCH
   Counted groups; one that never ran is a failure. Fails on engine 60 (ENGINE_NOW=60 node test/bb-finish.js). */
process.env.ENGINE_NOW=process.env.ENGINE_NOW||'60.5';
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'golden.js'),'utf8'); const m={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,m);
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist')), PAGE=process.argv[2]||'basketball-coach-pro.html', N=+process.env.N||400;
let page=fs.readFileSync(path.join(DIST,PAGE),'utf8'); const at='  function pbPlan(d){'; if(page.split(at).length!==2){ console.log('MISMATCH pbPlan not found'); process.exit(1) }
page=page.replace(at,()=>'  globalThis.__pb={plan:d=>pbPlan(d),common:(d,p)=>pbCommon(d,p),tmo:(d,p)=>pbTmo(d,p)};\n'+at).replace(/const ENGINE_NOW=[^;,]+/,'const ENGINE_NOW='+process.env.ENGINE_NOW);
const s=page.split('<script>'), js=s[1].split('</script>');
js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
const tmp=path.join(require('os').tmpdir(),'bbfin-'+process.pid+'.html'); fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>')); m.exports.load(tmp); fs.unlinkSync(tmp); const ev=globalThis.__ev;
ev('newDynasty(NAMES[0],5,"T")');
const R=JSON.parse(ev(`(function(){
  const G={windows:0,overtimes:0,clock:0,score:0,drawn:0,names:0,timeouts:0,shown:0,out:0,foul:0,threeUp:0,asked:0,part:0,words:0,common:0,again:0,slower:0}, bad=[], T=NAMES, keep=live, no=(g,m)=>{ if(bad.length<40)bad.push(g+": "+m) };
  const pts=q=>2*q[7]+3*q[5]+q[3], slow=[0,0];
  const go=(sd,see)=>{ const g={home:T[sd%T.length],away:T[(sd*7+3)%T.length]}; if(g.home===g.away)g.away=T[(sd*7+4)%T.length]; const e=makeLiveGame(new RNG(9000+sd*7919),1500+(sd%5)*25,1500+(sd%3)*30,"balanced","balanced",{home:sd%2===0,away:sd%2===1},false,{seed:sd,tm:[g.home,g.away,null,null]}); e.plog=true;
    const L={g,drives:[],eng:e}; live=L; let n=0,k=0; while(n++<200){ const r=e.next(); if(!r||r.done)break; if(r.ask){ if(see)see(L,r); const o=r.ask.opts.map(x=>x[0]); e.reply(o[(sd+k++)%o.length]); continue } L.drives=e.drives; if(see&&r.drive)see(L,null,r.drive) } L.drives=e.drives; return {L,e} };
  for(let sd=1;sd<=${N};sd++){ let parts=[];
    const see=(L,r,d)=>{ const id="game "+sd+" stretch "+(d?d.seg:"at a call");
      if(r){ if(r.ask.sec==null){ if(r.ask.k==="last"||r.ask.k==="defend")no("asked",id+" asks "+r.ask.k+" with no clock"); return } G.asked++; const D=L.eng.lpD; if(!D||!D.tp||!Array.isArray(D.nm))no("part",id+" has no stretch to show"); else parts.push({D:JSON.parse(JSON.stringify(D)),sec:r.ask.sec}); if(!r.ask.h.includes(r.ask.sec+" seconds left")&&!(r.ask.sec===60&&r.ask.h.includes("1:00 left")))no("asked",id+" reads "+r.ask.h); return }
      const plan=__pb.plan(d), P=plan.P, span=plan.tot;
      const cf=__pb.common(d,plan); Object.keys(cf).forEach(i=>{ G.common++; if(!cf[i].of&&cf[i].n>${/pro/.test(PAGE)?4:6})no("common",id+" trip "+i+": foul "+cf[i].n+" with the bonus on and nobody at the line"); if(d.tp&&+i>=d.tp.k)no("common",id+": a foul the clock never had") });
      if(!d.tp){ if(d.seg===SEGS-1||d.seg>=SEGS&&d.pl)no("windows",id+" has no clock"); return }
      G.windows++; if(d.seg>=SEGS)G.overtimes++; const k=d.tp.k, rows=d.tp.r, W=d.pl.slice(k); if(rows.length!==W.length)no("clock",id+": "+rows.length+" rows for "+W.length+" trips");
      let t=d.tp.sec; rows.forEach((q,i)=>{ G.clock++; if(Math.abs(q[0]-t)>3)no("clock",id+" trip "+i+" begins at "+q[0]+" after "+t); t=q[0]-q[1]; if(q[1]<=0)no("clock",id+" trip "+i+" takes no time"); if(q[3]==="out"){ G.out++; if(i!==rows.length-1)no("out",id+" runs the clock out and plays on") } if(q[3]==="foul")G.foul++; if(q[3]==="up3")G.threeUp++ }); if(Math.abs(t)>5)no("clock",id+" ends with "+t/10+" left");
      G.score++; const H=d.pl.reduce((a,q)=>a+(q[0]?0:pts(q)),0), A=d.pl.reduce((a,q)=>a+(q[0]?pts(q):0),0); if(H!==d.h||A!==d.a)no("score",id+": trips "+H+"-"+A+", stretch "+d.h+"-"+d.a);
      /* the picture: every trip of the clock at its own seconds, and the horn at the end */
      if(P.length!==d.pl.length)no("drawn",id+": "+P.length+" of "+d.pl.length+" trips drawn"); const secs=d.seg>=SEGS?(P[k].at/span):0, full=d.tp.sec/10/(1-P[k].at/span); rows.forEach((q,i)=>{ G.drawn++; const x=P[k+i], w=x.w/span*full; if(Math.abs(w-Math.max(0.1,q[1]/10))>0.35)no("drawn",id+" trip "+i+" is "+w.toFixed(1)+" s on screen and "+q[1]/10+" on the clock"); if(!x.acts.length)no("drawn",id+" trip "+i+" has nothing in it") });
      const tm=__pb.tmo(d,plan)||{}, evs=(d.ev||[]).filter(e=>e.k==="to"&&e.late), by=[0,0]; rows.forEach(q=>{ if(q[2])by[q[2]-1]++ }); G.timeouts+=by[0]+by[1]; evs.forEach(e=>{ G.shown++; const s=e.side==="home"?1:2; if(!(rows[e.pi-k]&&rows[e.pi-k][2]))no("timeouts",id+": a timeout on trip "+(e.pi-k)+" the clock does not have"); if(e.left<0)no("timeouts",id+": "+e.left+" left") }); if(evs.length<by[0]+by[1])no("timeouts",id+": "+(by[0]+by[1])+" taken, "+evs.length+" said");
      d.nm.slice(k).forEach((n,i)=>{ G.names++; if(typeof n!=="string"||/undefined|NaN/.test(n))no("names",id+" trip "+i+" is by "+n); if(rows[i][3]==="out"&&n)no("names",id+" the run-out books "+n) });
      rowsOf(L.g,[d]).forEach(w=>{ G.words++; if(/undefined|NaN|null/.test(w.text+w.m+w.tag))no("words",id+": "+w.m+" "+w.text) });
      /* a call: what had been shown up to it is what the whole stretch has, by the same men, at the same seconds */
      parts.forEach(p=>{ G.part++; const n=p.D.pl.length; for(let i=0;i<n;i++){ if(JSON.stringify(p.D.pl[i])!==JSON.stringify(d.pl[i])||p.D.nm[i]!==d.nm[i])no("part",id+" trip "+i+" of "+n+" changed after the call") } p.D.tp.r.forEach((q,i)=>{ if(q[0]!==rows[i][0]||q[1]!==rows[i][1])no("part",id+" row "+i+" moved after the call") }); const nx=rows[p.D.tp.r.length]; if(nx&&Math.abs(nx[0]/10-p.sec)>1.5)no("part",id+" asked at "+p.sec+" and goes on at "+nx[0]/10) }); parts=[] };
    const a=go(sd,see), b=go(sd,null), sig=x=>x.L.drives.map(d=>[d.seg,d.h,d.a,(d.nm||[]).join()].join()).join("|"); G.again++; if(sig(a)!==sig(b))no("again","game "+sd+" played twice came out two ways");
    /* 61: ten to nineteen ahead over the last six minutes, the side in front takes longer over a trip than the side behind, as real ones do: 1.27 times (4,920 NBA games) */
    a.L.drives.forEach(d=>{ if(d.seg!==7||!d.tp)return; const x=d.sh-d.sa, y=x-d.h+d.a; if(x*y<=0||Math.min(Math.abs(x),Math.abs(y))<10||Math.min(Math.abs(x),Math.abs(y))>19)return; const up=x>0?0:1; live=a.L; __pb.plan(d).P.forEach((q,i)=>{ if(i<d.tp.k&&!q.trans&&q.acts.length===1&&q.acts[0].t==="make"){ slow[q.side===up?0:1]+=q.w; slow[q.side===up?2:3]=(slow[q.side===up?2:3]||0)+1 } }) }) }
  const r=(slow[0]/slow[2])/(slow[1]/slow[3]); G.slower=+r.toFixed(3); if(!(r>1.12&&r<1.45))no("slower","the side well ahead takes "+r.toFixed(2)+" times as long over a trip"); live=keep; return JSON.stringify({G,bad}) })()`));
console.log(PAGE+' '+JSON.stringify(R.G)); R.bad.forEach(b=>console.log('  '+b)); const none=Object.keys(R.G).filter(k=>!R.G[k]); if(none.length)console.log('  never ran: '+none.join(', '));
console.log(R.bad.length||none.length?'MISMATCH':'MATCH'); process.exit(R.bad.length||none.length?1:0);
