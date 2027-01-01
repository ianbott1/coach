/* The three plain faults of the realism check, 31 December 2026 (engine 60.999).
   1. every career has its own injuries: two seeds share few of them (before: all of them, in every game), and the same
      seed gives the same ones again.
   2. college: after a summer a newcomer nobody has aged is still a freshman, and the men who stay go up exactly one class.
   3. baseball: a starter who is hurt makes no start while he is out; the long man takes his turn.
     node test/plain-faults.js <nfl|cfb|nba|ncaab|nhl|epl|mlb> [steps]     last line: MATCH or MISMATCH
   With ENGINE_NOW=60.998 it fails on the faults, which is what it is for. DIST=<dir> reads another build. */
const path=require('path'), {load}=require('./harness.js');
const G={cfb:'football-coach',nfl:'football-coach-pro',ncaab:'basketball-coach',nba:'basketball-coach-pro',nhl:'hockey-coach-pro',epl:'soccer-coach',mlb:'baseball-coach-pro'};
const lg=process.argv[2]||'nba', A=load({file:path.join(process.env.DIST||path.join(__dirname,'..','dist'),G[lg]+'.html'),
  expose:['SEA','U','S','NAMES','LEAGUE','POS','BK','bsPen26','newDynasty','openOffseason','commitOffseason','spCtx','ENGINE_V']});
let bad=0; const ok=(c,m)=>{ console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++ };
const steps=+process.argv[3]||Math.min(A.LEAGUE.weeks,lg==='mlb'||lg==='nhl'||lg==='nba'?60:10);
const injuries=seed=>{ A.newDynasty(A.NAMES[1],seed,'T'); const seen=new Set(), L=[];
  for(let i=0;i<steps;i++){ A.SEA.advance(); for(const t in A.SEA.talent.inj)A.SEA.talent.inj[t].forEach(e=>{ if(!seen.has(e)&&!e.susp){ seen.add(e); L.push(i+'|'+t+'|'+e.idx) } }) } return L };
const a=injuries(11), b=injuries(11), c=injuries(4242), same=c.filter(x=>a.includes(x)).length;
console.log(lg+' engine '+A.ENGINE_V+', '+steps+' steps, injuries '+a.length+' and '+c.length);
ok(a.length>=5&&c.length>=5,'enough injuries to compare');
ok(a.join()===b.join(),'the same seed gives the same injuries');
ok(same<=0.2*c.length,'two seeds share '+same+' of '+c.length);
if(lg==='mlb'){ A.newDynasty(A.NAMES[1],11,'T'); let turns=0, days=0, spare=0, both=0;
  for(let i=0;i<A.LEAGUE.weeks;i++){ A.SEA.weeks.length; A.NAMES.forEach(t=>{ const R=A.SEA.roster[t], H=A.SEA.talent.active(t).filter(e=>[9,10,11,A.BK(9),A.BK(10)].includes(e.idx)); if(!H.length)return;
      days++; const s=A.spCtx(t,A.SEA.step), L=R[A.BK(11)]; if(s&&L&&L.n===s.n){ spare++; if((A.bsPen26(t,A.SEA.step)||[]).some(c=>c[0]===L.n))both++ } if(s&&H.some(e=>R[e.idx]&&R[e.idx].n===s.n))turns++ }); A.SEA.advance() }
  ok(days>=50,'club days with a hurt starter: '+days); ok(turns===0,'turns given to a hurt starter: '+turns); ok(spare>0&&!both,'turns taken by the long man: '+spare+', '+both+' of them while also in the bullpen') }
if(lg==='cfb'||lg==='ncaab'){ let g=0; while(A.SEA.phase!=='done'&&g++<3000)A.SEA.advance();
  const share=()=>{ let f=0,n=0; A.NAMES.forEach(t=>A.U.roster[t].forEach(p=>{ if(p){ n++; if(p.c===0)f++ } })); return f/n };
  const f0=share(), was={}, dup=new Set(); A.NAMES.forEach(t=>A.U.roster[t].forEach(p=>{ if(!p)return; const k=t+'|'+p.n; if(was[k]!==undefined)dup.add(k); was[k]=p.c }));
  A.openOffseason(); for(let i=0;i<6&&A.S.off;i++){ const O=A.S.off; if(O.act&&O.act.userOpen&&O.move===null)O.move=A.S.myTeam; A.commitOffseason() }
  let up=0,stay=0,oth=0; A.NAMES.forEach(t=>A.U.roster[t].forEach(p=>{ const k=p&&t+'|'+p.n; if(!p||was[k]===undefined||dup.has(k))return; const d=p.c-was[k]; d===1?up++:d===0?stay++:oth++ }));
  let r=0,n=0; A.NAMES.forEach(t=>A.U.roster[t].slice(0,A.POS.length).forEach(p=>{ r+=p.r; n++ }));
  ok(up>1000,'men who went up one class: '+up); ok(stay+oth<=0.01*up,'same class again '+stay+', other '+oth);
  ok(share()>=0.4*f0,'freshmen '+(100*f0).toFixed(1)+'% before the summer, '+(100*share()).toFixed(1)+'% after'); console.log('  starters\' mean rating after the summer '+(r/n).toFixed(2)) }
console.log(bad?'MISMATCH '+bad:'MATCH');
