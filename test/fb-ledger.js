/* Round 156, the one ledger (Instinct #2, Muse #1). Pro football's drives carry the clock the game RECORDED, and
   every screen reads that record rather than interpolating from a drive's position. Four counted groups; a group
   that never runs is itself a failure. Fails on the published build, which has no record at all. */
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'golden.js'),'utf8');const m={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,m);
const DIST=process.env.DIST||path.join(__dirname,'..','dist');
const html=fs.readFileSync(path.join(DIST,'football-coach-pro.html'),'utf8');
const s=html.split('<script>'); const js=s[1].split('</script>');
js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
const tmp=path.join(require('os').tmpdir(),'fbld-'+process.pid+'.html'); fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
m.exports.load(tmp); fs.unlinkSync(tmp); const ev=globalThis.__ev;
ev('newDynasty("Dallas",5,"T")');
for(let i=0;i<5;i++)ev('try{doAdvance()}catch(e){}');
const r=JSON.parse(ev(`(function(){
  const out=[];
  for(let w=0; w<(SEA.weeks||[]).length; w++){
    for(const g of ((SEA.weeks[w]||{}).games||[])){
      if(g.hp==null||!(g.drives||[]).length)continue;
      const ds=g.drives;
      let sc=null; try{ sc=driveScript(g,ds) }catch(e){ sc=null }
      out.push({n:ds.length, every:ds.every(d=>d.ot||d.clocked&&d.secs!=null&&d.left!=null),
        sum:ds.reduce((t,d)=>t+(d.secs||0),0),
        mono:(function(){ let p=3601; for(const d of ds){ if(d.ot)continue; if(d.left>p)return false; p=d.left } return true })(),
        lefts:ds.map(d=>d.left),
        rows:(sc&&sc.map)?sc.map(x=>({q:x.q,clock:x.clock,lab:typeof fbQn==='function'?fbQn(x.q):'Q'+x.q})):null});
    }
  }
  return JSON.stringify(out) })()`));
const G={record:0, sums:0, falling:0, screen:0}; let bad=0;
const fail=(g,msg)=>{ console.log('MISMATCH ['+g+'] '+msg); bad++ };
if(!r.length)fail('record','no finished pro game carries drives at all');
r.forEach((g,i)=>{
  G.record++; if(!g.every)fail('record','game '+i+': not every drive carries the recorded clock');
  G.sums++;   if(Math.abs(g.sum-3600)>90)fail('sums','game '+i+': the drives sum to '+g.sum+', not an hour');
  G.falling++;if(!g.mono)fail('falling','game '+i+': the recorded clock went UP between drives');
  if(g.rows&&g.rows.length){ G.screen++;
    /* The row on screen must EQUAL the record, exactly, not merely look plausible. An interpolation can pass a
       loose check: fbClock on the last of 20 drives gives about 2:37, which any "near zero" test waves through.
       So: for a regulation row, (4-q)*900 + mm*60 + ss has to be the drive's own `left`, to the second. This is
       also what catches the quarter drifting away from the clock, which it did: 18 of 142 rows once carried a time
       that did not belong to the quarter they claimed, hidden by fbClockOf's clamp pinning them to 0:00 or 15:00. */
    g.rows.forEach((r,ri)=>{
      const lf=g.lefts[ri]; if(lf==null)return;
      if(r.q>=5){ if(r.lab!=='OT'||r.clock!=='')fail('screen','game '+i+' row '+ri+': overtime row reads "'+r.lab+' '+r.clock+'", not OT'); return }
      const mm=String(r.clock).match(/^(\d+):(\d\d)$/);
      if(!mm){ fail('screen','game '+i+' row '+ri+': clock is "'+r.clock+'"'); return }
      const inQ=(+mm[1])*60+(+mm[2]), want=lf-(4-Math.min(4,r.q))*900;
      if(want<0||want>900)
        fail('screen','game '+i+' row '+ri+': Q'+r.q+' claims '+r.clock+' but the record says '+lf+' left in the GAME, which is not in that quarter');
      else if(inQ!==Math.round(want))
        fail('screen','game '+i+' row '+ri+': the row reads '+r.clock+' and the record wants '+Math.round(want)+'s');
    });
  }
});
Object.keys(G).forEach(k=>{ if(!G[k])fail(k,'this group never ran, so it proves nothing') });
console.log((bad?'MISMATCH ':'MATCH ')+JSON.stringify(G)+' games='+r.length);
process.exit(bad?1:0);
