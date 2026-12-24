/* Round 151: a tactical axis must be a CHOICE, not a buff. At even strength every option wins about as often; an
   underdog does better for the variance and a favourite worse, which is what the three plans have done since
   round 89. Measured the way plans.js measures them: playGame at a spread of rating gaps, with the axes injected
   through a minimal season object, so the engine reads them exactly as it does in a career.
     node test/tac-fair.js <file.html> [games=4000]      last line: MATCH or MISMATCH */
const fs=require('fs'),path=require('path');
const args=process.argv.slice(2);
const file=args.find(a=>a.endsWith('.html'))||path.join(__dirname,'..','dist','basketball-coach-pro.html');
const n=+(args.find(a=>/^\d+$/.test(a))||4000);
const SEEDS=+(process.env.SEEDS||4);   /* runs a cell, so a cell is not one sample */
let js=fs.readFileSync(file,'utf8').split('<script>')[1].split('</script>')[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'');
global.setTimeout=()=>0;global.window={storage:{get:async()=>null,set:async()=>({})},addEventListener(){},matchMedia:()=>({matches:false})};
const nd=()=>({innerHTML:'',dataset:{},classList:{toggle(){},add(){},remove(){}},setAttribute(){}});
global.document={getElementById:nd,querySelector:nd,querySelectorAll:()=>[],createElement:nd,body:{classList:{toggle(){}}},addEventListener(){}};
const G=new Function(js+'return {playGame,RNG,PLANS,LEAGUE,ENGINE_NOW,setSEA:(v)=>{SEA=v},setEng:(v)=>{ENGINE_V=v},eng:()=>ENGINE_V,getTable:()=>{ const T=typeof sportTacTable==="function"?sportTacTable():null; return T&&typeof FB_BOOKS!=="undefined"&&ENGINE_V>=59.5?Object.assign({},T,{book:FB_BOOKS.book}):T }};')();
/* the axes are gated on the engine, and a bare harness has no universe to read it from: set it to the build's own
   ENGINE_NOW, which is what a new career gets. Without this sportTacTable answers null and the test passes on
   nothing, which is exactly the shape CLAUDE.md warns about. */
G.setEng(G.ENGINE_NOW);
console.log('  engine under test: '+G.eng());
const TT=G.getTable();
if(!TT){ console.log('  this game defines no tactical axes'); console.log('MATCH'); process.exit(0) }
const gaps=G.LEAGUE.id==='nfl'?[-120,0,120]:[-300,0,300];
const MY='__me__', OPP='__them__';
/* ctx.tm is how the engine learns which club is which, and playGame forwards opts.ctx. Without it every option
   came out at exactly 10.9 / 52.2 / 89.3 and the test said MATCH on nothing. */
/* decide/userIsHome mark the home side as the player's. Hockey reads a human side's system in pickSys and nowhere
   else, so without this its four systems all came out at 26.6 / 51.0 / 74.9: another MATCH on nothing. */
/* the smallest season the axes need: who you are and what you have chosen. No roster, so FIT is zero for every
   option and the only thing being measured is the axis itself, which is the point: a fair axis is fair before fit. */
const seaFor=(k,o)=>({userTeam:MY, tac:(k?{[k]:o}:{}), roster:null, talent:null, year:2026, step:1});
const mid=1+Math.floor(gaps.length/2);
let bad=0, checks=0;
/* BOTH paths, every run, because they are different engines for this purpose and a log that does not say which it
   measured is worthless. "watched" marks the home side as the player's (decide + userIsHome), which is the only way
   hockey reads a human side's system; "simmed" leaves both sides to the engine, which is the path a plan-and-sim
   player lives on and the one basketball's calibration was measured in before the decider was added for hockey. */
const MODES=[['watched',{ctx:{tm:[MY,OPP,2026,1]},decide:()=>null,userIsHome:true}],['simmed',{ctx:{tm:[MY,OPP,2026,1]}}]];
const byMode={};
MODES.forEach(([mode,opts])=>{
  const rows=[];
  Object.keys(TT).forEach(k=>{
    Object.keys(TT[k].opts).forEach(o=>{
      const line=[k+' '+o];
      gaps.forEach((gap,i)=>{
        /* SEEDS runs a cell, not one. A cell is a single sample otherwise, and at 2,400 games the standard error on
           a 50% rate is about a point, so the first version read a 3.3-point gap between balanced and EVERY option
           in both directions of every axis, which is not a trade but one unlucky baseline. Each option now meets a
           baseline averaged over the same seeds. */
        let w=0, m=0;
        for(let sd=0;sd<SEEDS;sd++){
          G.setSEA(seaFor(k,o));
          const rng=new G.RNG(4242+i+sd*977), mm=gap===0?2*n:n;
          for(let q=0;q<mm;q++){ const r=G.playGame(rng,1700+gap,1700,'balanced','balanced',opts); if(r.h>r.a)w++ }
          m+=mm;
        }
        line.push(100*w/m); checks++;
      });
      rows.push(line);
    });
  });
  /* one stacked row: every axis away from its middle at once, which is what a coach can actually set */
  const stack={}; Object.keys(TT).forEach(k=>{ const o=Object.keys(TT[k].opts).filter(x=>x!=="bal"&&x!=="own"&&x!=="pro"); if(o.length)stack[k]=o[o.length-1] });
  const line=['STACKED all'];
  gaps.forEach((gap,i)=>{ let w=0, m=0;
    for(let sd=0;sd<SEEDS;sd++){ G.setSEA({userTeam:MY, tac:stack, roster:null, talent:null, year:2026, step:1});
      const rng=new G.RNG(4242+i+sd*977), mm=gap===0?2*n:n;
      for(let q=0;q<mm;q++){ const r=G.playGame(rng,1700+gap,1700,'balanced','balanced',opts); if(r.h>r.a)w++ }
      m+=mm; }
    line.push(100*w/m); checks++; });
  rows.push(line);
  byMode[mode]=rows;
});
console.log(path.basename(file)+' — your win % by axis option; columns = your rating minus theirs ('+n+' games each)');
Object.keys(byMode).forEach(mode=>{
  const rows=byMode[mode];
  console.log('  --- '+mode+(mode==='watched'?' (you are the home side and the engine asks you)':' (both sides left to the engine, the plan-and-sim path)'));
  console.log('                     '+gaps.map(x=>String(x).padStart(8)).join(''));
  const base={};
  rows.forEach(r=>{ if(/ (bal|own)$/.test(r[0]))base[r[0].split(' ')[0]]=r.slice(1) });
  const mids=[]; rows.forEach(r=>{ if(/ (bal|own)$/.test(r[0]))mids.push(r[mid]) });
  const anyBase=mids.length?mids[0]:null;
  rows.forEach(r=>{ const k=r[0].split(' ')[0], b=base[k]||(r[0]==='STACKED all'&&anyBase!=null?gaps.map((g,i)=>(base[Object.keys(base)[0]]||[])[i]):null);
    const marks=r.slice(1).map((v,i)=>{ const d=b&&b[i]!=null?v-b[i]:0; return (v.toFixed(1)+(b&&b[i]!=null&&Math.abs(d)>2.5?'*':' ')).padStart(8) });
    console.log('    '+r[0].padEnd(17)+marks.join('')); });
});
/* the verdict, over BOTH paths: an option (or the stack) worth more than 2.5 points at even strength in either one
   is a buff, not a choice. Basketball's first calibration was measured on the simmed path alone, before the decider
   was added for hockey, so judging one path and printing the other is exactly how a wrong "calibrated" gets told. */
Object.keys(byMode).forEach(mode=>{
  const rows=byMode[mode], base={};
  rows.forEach(r=>{ if(/ (bal|own)$/.test(r[0]))base[r[0].split(' ')[0]]=r.slice(1) });
  const anyBal=Object.keys(base).length?base[Object.keys(base)[0]]:null;
  rows.forEach(r=>{ const k=r[0].split(' ')[0], b=r[0]==='STACKED all'?anyBal:base[k];
    if(!b||b[mid-1]==null)return;
    const d=r[mid]-b[mid-1];
    if(Math.abs(d)>2.5){ bad++; console.log('    BUFF ('+mode+'): '+r[0]+' wins '+r[mid].toFixed(1)+'% at even strength against balanced\'s '+b[mid-1].toFixed(1)+'%') } });
  /* and say when an axis does nothing on this path, so "measured nothing" cannot read as "measured fair" */
  const axes={}; rows.forEach(r=>{ if(r[0]==='STACKED all')return; const k=r[0].split(' ')[0]; (axes[k]=axes[k]||[]).push(r[mid]) });
  Object.keys(axes).forEach(k=>{ const v=axes[k];
    if(v.every(x=>Math.abs(x-v[0])<0.05))console.log('    '+k+' ('+mode+'): every option identical, so this axis does nothing on this path. Whatever it does, it does elsewhere (a simmed box score, the fit edge).') });
});
console.log('  columns measured: '+checks);
console.log(bad?'MISMATCH':'MATCH');
