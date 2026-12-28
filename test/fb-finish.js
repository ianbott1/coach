/* Engine 60.5 (27 December 2026, Ian's 28, 43, 49, 61 and 64): the end of each half is played a snap at a time, on a clock both coaches manage, and the screen shows those very snaps.
     node test/fb-finish.js [page.html]      last line: MATCH or MISMATCH
   Counted groups; one that never ran is a failure. Fails on engine 60 (ENGINE_NOW=60 node test/fb-finish.js). */
process.env.ENGINE_NOW=process.env.ENGINE_NOW||'60.5';
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'golden.js'),'utf8'); const m={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,m);
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist')), PAGE=process.argv[2]||'football-coach-pro.html', N=+process.env.N||260;
const s=fs.readFileSync(path.join(DIST,PAGE),'utf8').split('<script>'), js=s[1].split('</script>');
js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
const tmp=path.join(require('os').tmpdir(),'fbfin-'+process.pid+'.html'); fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>')); m.exports.load(tmp); fs.unlinkSync(tmp); const ev=globalThis.__ev;
ev('newDynasty(NAMES[0],5,"T")');
const R=JSON.parse(ev(`(function(){
  const G={plays:0,clock:0,words:0,box:0,lead:0,again:0,timeouts:0,kneel:0,kick:0,spike:0,hail:0,sneak:0,ends:0,asked:0}, bad=[], T=NAMES, keep=live; const no=(g,m)=>{ if(bad.length<40)bad.push(g+": "+m) };
  const go=(sd,see)=>{ const g={home:T[sd%T.length],away:T[(sd*7+3)%T.length]}; if(g.home===g.away)g.away=T[(sd*7+4)%T.length]; const e=makeLiveGame(new RNG(9000+sd*7919),1500+(sd%5)*25,1500+(sd%3)*30,"balanced","balanced",{home:sd%2===0,away:sd%2===1},null,{});
    const L={g,drives:[],eng:e}; live=L; let n=0,k=0,last=null; const log=[]; while(n++<200){ const r=e.next(); if(!r||r.done){ last=r; break }
      if(r.ask){ if(see)see(L,r); const o=r.ask.opts.map(x=>x[0]); e.reply(o[(sd+k++)%o.length]); continue } L.drives=e.drives; if(see&&r.drive)see(L,null,r.drive) } L.drives=e.drives; return {L,e,last} };
  for(let sd=1;sd<=${N};sd++){ let pend=null, prevL=3600, clk=3600;
    const see=(L,r,d)=>{ const id="game "+sd+" drive "+(d?d.n:L.drives.length+1);
      if(r){ if(r.ask.sec==null)no("asked",id+" asks "+r.ask.k+" with no clock"); else { G.asked++; if(r.ask.sec>clk)no("asked",id+" "+r.ask.k+" is asked at "+r.ask.sec+" after "+clk); clk=r.ask.sec; if(/Possessions left/.test(r.ask.b))no("asked",id+" counts possessions") }
        const U=HL_SPORT.leadUp(L,r); if(U){ const c=U.clips.find(c=>c.kind==="drive"); L.leadShown=U.key; const D=L.eng.pend&&L.eng.pend.D; if(D){ const nw=c?c.plays.length:0; pend=pend||{n:0}; pend.n+=nw; if(pend.n!==D.plays.length)no("lead",id+" shows "+pend.n+" of "+D.plays.length+" plays before the call"); pend.D=1 } else if(U.key.all)pend={n:0,all:1,D:pend&&pend.D} } else if(L.eng.pend&&L.eng.pend.D&&L.eng.pend.D.plays.length)no("lead",id+": nothing shown before a fourth down"); return }
      if(d.q>=5||d.kind==="ONSIDE")return; if(d.left==null){ no("clock",id+" has no clock"); return } if(d.left>prevL||d.left>clk)no("clock",id+" ends at "+d.left+" after "+Math.min(prevL,clk)); prevL=clk=d.left;
      if(d.kind==="END")G.ends++; const w=driveScript(L.g,L.drives), W=w[L.drives.indexOf(d)], left=(4-W.q)*900+(m=>+m[0]*60+ +m[1])(W.clock.split(":")); if(left!==d.left)no("clock",id+" reads Q"+W.q+" "+W.clock+" with "+d.left+" left");
      const cs=HL_SPORT.clips(L,d,"full"), rec=HL_SPORT.recAll(L,d), c=cs.find(c=>c.kind==="drive"); if(!d.tp){ pend=null; L.leadShown=null; return }
      if(pend&&pend.all){ if(cs.some(c=>c.kind==="td"||c.kind==="drive"))no("lead",id+" shows its touchdown twice"); G.lead++; pend=null; L.leadShown=null; return }
      const off=d.q<=2?1800:0, rows=d.tp, lz=rows[rows.length-1], own=/^(TD|INT|FUM)$/.test(d.kind)||lz&&lz[0]==="fg"?1:0, want=rows.length-own-(pend?pend.n:0), got=c?c.plays.length:0; G.plays++; if(got!==want)no("plays",id+" ("+d.kind+") draws "+got+" plays, the engine called "+want+(pend?" after the call":""));
      if(c)c.plays.forEach((p,i)=>{ const q=rows[i+(pend?pend.n:0)]; if(p.from!==q[5]||p.down!==q[3]||p.sec!==q[6]||p.g!==q[2])no("plays",id+" play "+i+" is not the engine's"); const tx=HL_SPORT.playText(c,p); if(/undefined|NaN|null/.test(tx))no("words",id+": "+tx); if(q[1]==="k"&&!/takes a knee/.test(tx)||q[1]==="s"&&!/spikes it/.test(tx)||(q[7]===2||q[7]===3)&&!/TIMEOUT/.test(tx))no("words",id+": "+tx) });
      if(pend&&pend.D)G.lead++; pend=null; L.leadShown=null;
      let was=1e9, a=0, b=0; rows.forEach((q,i)=>{ G.clock++; if(q[6]>was)no("clock",id+" play "+i+" snaps at "+q[6]+" after "+was); was=q[6]-q[8]; if(was<d.left-off)no("clock",id+" play "+i+" runs past the end of its drive"); if(q[7]===2)a++; if(q[7]===3)b++; if(q[1]==="k")G.kneel++; if(q[1]==="s")G.spike++; if(q[1]==="h")G.hail++; if(q[1]==="q")G.sneak++ });
      G.timeouts+=a+b; if(a>3||b>3||d.toH<0||d.toA<0||d.toH+(d.home?a:b)>3||d.toA+(d.home?b:a)>3)no("timeouts",id+" uses "+a+" and "+b+", left "+d.toH+" and "+d.toA);
      if(d.kind==="TD"){ G.words++; const y=100-lz[5], t=W.text, ps=lz[0]==="pass"; if(!t.includes(" "+y+"-yd TD "+(ps?"pass":"run")))no("words",id+" scored on a "+y+"-yard "+lz[0]+" and reads: "+t); const k=cs.find(c=>c.kind==="td"); if(!k||k.los!==lz[5]||!!k.pass!==ps)no("words",id+" draws another touchdown") }
      if(d.kind==="END"&&/punt/.test(W.text))no("words",id+" reads "+W.text);
      if(rec){ G.box++; const nr=rows.filter(q=>q[0]!=="pen"&&q[0]!=="fg").length; if(rec.length!==nr)no("box",id+" ("+d.kind+") books "+rec.length+" plays of "+nr) } else if(rows.some(q=>q[0]!=="fg"&&q[0]!=="pen"))no("box",id+" books nothing");
      /* note 49: on the last snap, level or up to three down and in range, he kicks */
      const m0=d.home?d.h-d.a:d.a-d.h, mg=m0-d.pts; if(d.q===4&&mg<=0&&mg>=-3&&lz&&d.left===0&&(lz[5]>=${/pro/.test(PAGE)?68:72})&&lz[6]<=8&&lz[3]<=4){ G.kick++; if(lz[0]!=="fg")no("kick",id+" "+mg+" at the "+(100-lz[5])+" with "+lz[6]+" left: "+lz[0]) } };
    const a=go(sd,see), b=go(sd,null), sig=x=>x.L.drives.map(d=>[d.kind,d.pts,d.left].join()).join("|"); G.again++; if(sig(a)!==sig(b))no("again","game "+sd+" played twice came out two ways"); }
  live=keep; return JSON.stringify({G,bad}) })()`));
console.log(PAGE+' '+JSON.stringify(R.G)); R.bad.forEach(b=>console.log('  '+b)); const none=Object.keys(R.G).filter(k=>!R.G[k]); if(none.length)console.log('  never ran: '+none.join(', '));
console.log(R.bad.length||none.length?'MISMATCH':'MATCH'); process.exit(R.bad.length||none.length?1:0);
