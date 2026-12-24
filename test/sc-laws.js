/* The laws a watcher knows without thinking (24 December 2026, from watching: the corner taker swung it in and then had it at his own feet twelve metres on).
   Over really-played matches, every touch of every stretch as the pitch draws it:
     twice    a restart (corner, throw, free kick, goal kick, kick-off) whose taker has the next touch himself
     self     a pass a man plays to himself
     flag     a corner not taken from a corner; line: a throw not from the touchline; six: a goal kick from outside the six-yard box
   node test/sc-laws.js [dist] [steps 6]      VERBOSE=1 prints cases; last line MATCH or MISMATCH */
const path=require('path'); const {load}=require('./harness.js');
const DIR=process.argv.slice(2).find(a=>!/^\d+$/.test(a))||process.env.DIST||path.join(__dirname,'..','dist'), STEPS=+(process.argv.slice(2).find(a=>/^\d+$/.test(a))||6);
const A=load({file:path.join(DIR,'soccer-coach.html'),settable:['live','teamLines'],expose:['S','SEA','U','newDynasty','doAdvance','live','HL_SPORT','teamLines','ENGINE_V']});
A.newDynasty('Arsenal',7,'T');
const n={corner:0,throw:0,free:0,gk:0,kickoff:0}, bad={twice:0,self:0,flag:0,line:0,six:0}, by={}, ex=[], seen=new Set(), orig=A.teamLines; let games=0, passes=0;
A.teamLines=function(rng,c){ const out=orig(rng,c); if(c&&c.drives&&c.drives.length&&!seen.has(c.drives)){ seen.add(c.drives); const sv=A.live, L={g:{home:c.home,away:c.away},drives:c.drives,done:true,step:0}; A.live=L; const had=c.drives.map(d=>d&&'_ev' in d); games++;
  c.drives.forEach((d,di)=>{ let P=null; try{ P=A.HL_SPORT.spPlan(L,d) }catch(e){ ex.push('plan '+e.message) } if(!P)return; P.moves.forEach((m,mi)=>{ const T=m.T||[], nx=P.moves[mi+1]; T.forEach((t,k)=>{ const u=T[k+1]; const x=m.side?1-t.x:t.x; const put=(w)=>{ bad[w]++; const key=w+' '+t.k+' -> '+(u?u.k:'')+' '+m.end; by[key]=(by[key]||0)+1; if(ex.length<14)ex.push(`${w} ${c.home} v ${c.away} drive ${di} move ${mi} (${m.end}) `+T.map(q=>q.k+(q.lk?'*':'')+'#'+q.s+'@'+q.x.toFixed(2)+','+q.y.toFixed(2)).join(' ')) };
      if(t.k in n){ n[t.k]++; if(u&&u.s===t.s)put('twice'); if(t.k==='corner'&&!((t.x<0.03||t.x>0.97)&&(t.y<0.05||t.y>0.95)))put('flag'); if(t.k==='throw'&&!(t.y<0.04||t.y>0.96))put('line'); if(t.k==='gk'&&k===0&&x>0.09)put('six') }
      else if(u&&/^(pass|cross|long|won)$/.test(t.k)&&u.s===t.s&&!(k+1===T.length-1)){ put('self') } if(t.k==='pass')passes++ }) }) });
  c.drives.forEach((d,i)=>{ if(d&&!had[i])delete d._ev }); A.live=sv } return out };
for(let i=0;i<STEPS;i++){ A.live=null; try{ A.doAdvance() }catch(e){ ex.push('advance '+e.message); break } }
console.log(`  ${games} matches, engine ${A.ENGINE_V}: restarts ${JSON.stringify(n)}, passes ${passes}; broken ${JSON.stringify(bad)}`);
if(process.env.VERBOSE){ Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,20).forEach(q=>console.log('   ',q[1],q[0])); ex.forEach(q=>console.log('   ',q)) }
const F=[]; if(games<10)F.push('only '+games+' matches read'); Object.entries(n).forEach(([k,v])=>{ if(!v)F.push('no '+k+' seen') }); Object.entries(bad).forEach(([k,v])=>{ if(v)F.push(v+' '+k) });
console.log(F.length?'MISMATCH '+F.join('; '):'MATCH the restarts keep the laws');
