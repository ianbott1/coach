/* A position player pitching (engine 60.985, baseball 50_game BSL9): a game that is gone stays a ball game, and a season begun on 60.98 gets it from the next day without a day already played changing.
     node test/bs-lob.js [page] [part a|b]      last line: MATCH or MISMATCH.  Part a fails on the build before (3-42 in seed 17) */
const path=require('path'), {evalPage}=require('../tools/_evalpage.js');
const LS={}; global.localStorage={getItem:k=>k in LS?LS[k]:null,setItem:(k,v)=>{LS[k]=String(v)},removeItem:k=>{delete LS[k]}};
const ev=evalPage(path.resolve(process.argv[2]||path.join(process.env.DIST||path.join(__dirname,'..','dist'),'baseball-coach-pro.html'))), part=process.argv[3]||'ab';
let bad=0; const ok=(c,m)=>{ if(!c)bad++; console.log((c?'  ok   ':'  FAIL ')+m) };
ev(`globalThis.bl={pos:0, games:()=>SEA.weeks.map(w=>(w.games||w).map(G=>[G.home,G.hp,G.away,G.ap])), top:i0=>{ let t=0; SEA.weeks.forEach((w,i)=>{ if(i>=(i0||0))(w.games||w).forEach(G=>{ t=Math.max(t,G.hp,G.ap) }) }); return t },
  run:n=>{ bl.pos=0; const seen=new Set(); let g=0; while(SEA.phase==='week'&&g++<n){ doAdvance(); SEA.weeks.slice(-6).forEach(w=>(w.games||w).forEach(G=>{ if(seen.has(G)||!Array.isArray(G.drives))return; seen.add(G); G.drives.forEach(D=>(D.ev||[]).forEach(e=>{ if(e.k==='pc'&&e.role==='pos')bl.pos++ })) })) } return SEA.step }}`);
ev('newDynasty(NAMES[13],13,"T"); bl.run(400); 1');   /* one career first: the second in a process is the one that met the 42 */
if(part.includes('a')){ const sd=17; ev(`newDynasty(NAMES[${sd}%30],${sd},"T")`); ev('bl.run(400)'); const t=ev('bl.top()'), n=ev('bl.pos'); ok(t<=32,`seed ${sd}: the most runs in a game ${t}`); ok(n>=2,`${n} position players in the games whose plays are kept (a season has about 113)`) }
/* a season begun on 60.98 (its rules asked for by number, with no mark: as the build before wrote it), opened again part of the way through */
if(part.includes('b')){ /* the league as it was before baseball moved to 2027 (engine 60.9995): the 42 is that league's */ ev(`{ const e=NEW_ENG; NEW_ENG=60.999; try{ newDynasty(NAMES[17],17,"T") }finally{ NEW_ENG=e } } S.uStart.engV=60.98; rebuild(); delete S.lob; 1`); const at=ev('bl.run(60)'), a=JSON.stringify(ev('bl.games()'));
  ok(!ev('S.lob')&&ev('SEA._u.engV')===60.98,`played to day ${at} as the build before played it, with no mark`);
  ev('bl.end=JSON.stringify(S); bl.run(400); 1'); const old=ev(`bl.top(${at+1})`), oldG=ev('bl.games()'); ok(old===42,`left as it was, a side has ${old} later on`);
  ev('S=JSON.parse(bl.end); rebuild(); 1'); ok(JSON.stringify(ev('bl.games()'))===a,'opened again: every day played is the same'); ok(ev('S.lob&&S.lob.s')===at+1,'the mark is tomorrow: '+JSON.stringify(ev('S.lob')));
  ev('bl.run(400); 1'); const t=ev(`bl.top(${at+1})`), n=ev('bl.pos'), g1=JSON.stringify(ev('bl.games()')); ok(t<=32,`the rest of it: the most runs in a game ${t}`); ok(n>=1,`${n} position players in the games kept`); ok(JSON.stringify(ev('bl.games()').slice(0,at+1))===JSON.stringify(oldG.slice(0,at+1)),'and the day it was opened on is the one it was going to be');
  ev('S=JSON.parse(JSON.stringify(S)); rebuild(); 1'); ok(JSON.stringify(ev('bl.games()'))===g1,'opened once more at the end: all of it the same'); ok(ev('S.lob.s')===at+1,'the mark has not moved') }
console.log(bad?'MISMATCH '+bad:'MATCH'); process.exit(bad?1:0);
