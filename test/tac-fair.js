/* Round 151: a tactical axis must be a CHOICE, not a buff. At even strength every option wins about as often; an
   underdog does better for the variance and a favourite worse, which is what the three plans have done since
   round 89. Measured the way plans.js measures them: playGame at a spread of rating gaps, with the axes injected
   through a minimal season object, so the engine reads them exactly as it does in a career.
     node test/tac-fair.js <file.html> [games=4000]      last line: MATCH or MISMATCH */
const fs=require('fs'),path=require('path');
const args=process.argv.slice(2);
const file=args.find(a=>a.endsWith('.html'))||path.join(__dirname,'..','dist','basketball-coach-pro.html');
const n=+(args.find(a=>/^\d+$/.test(a))||4000);
let js=fs.readFileSync(file,'utf8').split('<script>')[1].split('</script>')[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'');
global.setTimeout=()=>0;global.window={storage:{get:async()=>null,set:async()=>({})},addEventListener(){},matchMedia:()=>({matches:false})};
const nd=()=>({innerHTML:'',dataset:{},classList:{toggle(){},add(){},remove(){}},setAttribute(){}});
global.document={getElementById:nd,querySelector:nd,querySelectorAll:()=>[],createElement:nd,body:{classList:{toggle(){}}},addEventListener(){}};
const G=new Function(js+'return {playGame,RNG,PLANS,LEAGUE,ENGINE_NOW,setSEA:(v)=>{SEA=v},setEng:(v)=>{ENGINE_V=v},eng:()=>ENGINE_V,getTable:()=>(typeof sportTacTable==="function"?sportTacTable():null)};')();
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
let bad=0, checks=0;
const rows=[];
Object.keys(TT).forEach(k=>{
  const opts=Object.keys(TT[k].opts);
  opts.forEach(o=>{
    const line=[k+' '+o];
    gaps.forEach((gap,i)=>{
      G.setSEA(seaFor(k,o));
      const rng=new G.RNG(4242+i); let w=0; const m=gap===0?2*n:n;
      for(let q=0;q<m;q++){ const r=G.playGame(rng,1700+gap,1700,'balanced','balanced',{ctx:{tm:[MY,OPP,2026,1]},decide:()=>null,userIsHome:true}); if(r.h>r.a)w++ }
      line.push(100*w/m); checks++;
    });
    rows.push(line);
  });
});
console.log(path.basename(file)+' — your win % by axis option; columns = your rating minus theirs ('+n+' games each)');
console.log('                     '+gaps.map(x=>String(x).padStart(8)).join(''));
const base={};
rows.forEach(r=>{ if(/ bal$/.test(r[0]))base[r[0].split(' ')[0]]=r.slice(1) });
rows.forEach(r=>{ const k=r[0].split(' ')[0], b=base[k];
  const marks=r.slice(1).map((v,i)=>{ const d=b?v-b[i]:0; return (v.toFixed(1)+(b&&Math.abs(d)>2.5?'*':' ')).padStart(8) });
  console.log('  '+r[0].padEnd(19)+marks.join('')); });
/* even strength is the delicate one: an option worth more than 2.5 points there is a buff, not a choice */
rows.forEach(r=>{ const k=r[0].split(' ')[0], b=base[k], mid=Math.floor(gaps.length/2);
  if(b&&Math.abs(r[1+mid]-b[mid])>2.5){ bad++; console.log('    BUFF: '+r[0]+' wins '+r[1+mid].toFixed(1)+'% at even strength against balanced\'s '+b[mid].toFixed(1)+'%') } });
/* An honest note on what a trivial pass means. There is no roster here, so FIT is zero for every option: what is
   being measured is whatever an axis does inside playGame on its own. Football's axes carry nothing there (they
   move the stat lines and the fit edge, not the scoreline), so all nine of its options come out identical, and that
   is a pass by construction rather than a calibration. Basketball's carry real effects and needed four rounds of
   calibration to come inside tolerance. */
const mid=1+Math.floor(gaps.length/2);
const axes={}; rows.forEach(r=>{ const k=r[0].split(' ')[0]; (axes[k]=axes[k]||[]).push(r[mid]) });
Object.keys(axes).forEach(k=>{ const v=axes[k];
  if(v.every(x=>Math.abs(x-v[0])<0.05))console.log('  '+k+': every option identical, so this axis does nothing inside playGame. It is fair by construction, not by calibration, and whatever it does it does elsewhere (a simmed box score, the fit edge).') });
console.log('  options checked: '+rows.length+', columns '+checks);
console.log(bad?'MISMATCH':'MATCH');
