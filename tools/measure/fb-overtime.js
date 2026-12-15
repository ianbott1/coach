/* DOES EITHER FOOTBALL PLAY ITS SPORT'S OVERTIME? (round 154)
   Instinct, 14 December: "110 of 177 college OT games and 124 of 190 pro OT games ended on ONE possession"
   (4,000 seeded equal-strength games a title). This reproduces that count and is the acceptance test for the
   round 154 overtime build.

   It calls playGame directly with the SAME rating on both sides, so overtime comes up at its natural rate and
   nothing about either club tilts it. Per title it reports: how many games reached overtime, how many ended
   after ONE possession, how many of those ended on an opening field goal, how long overtimes ran, and the
   level games the engine left behind.

     node tools/measure/fb-overtime.js <cfb|nfl> [games] [engine]
     DIST=<dir> to read a frozen build; ENG=53 to force an older engine.                                     */
const fs=require('fs'),path=require('path'),os=require('os');
const R=path.resolve(__dirname,'..','..');
const src=fs.readFileSync(path.join(R,'test','golden.js'),'utf8'); const M={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,M);

const LG=process.argv[2]||'cfb', N=Number(process.argv[3]||4000), ENG=process.argv[4]||process.env.ENG||'';
const FILE={cfb:'football-coach.html',nfl:'football-coach-pro.html'}[LG];
if(!FILE){ console.error('usage: fb-overtime.js <cfb|nfl> [games] [engine]'); process.exit(1) }
const f=path.join(path.resolve(process.env.DIST||path.join(R,'dist')),FILE);
const tmp=path.join(os.tmpdir(),'fbot-'+process.pid+'-'+Math.random()+'.html');
const s=fs.readFileSync(f,'utf8').split('<script>'); const js=s[1].split('</script>');
js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
const api=M.exports.load(tmp); fs.unlinkSync(tmp); const ev=globalThis.__ev;

/* a career, so the rosters, the style norms and the specialists all exist as a real game has them */
api.newDynasty(process.env.CLUB||(LG==='cfb'?'Alabama':'Chicago'),7,'T');
if(ENG){ ev(`U.engV=${+ENG}; ENGINE_V=${+ENG}`) }
if(process.env.OTTIE)ev('LEAGUE.tuning.otTie=true');   /* measure the ten-minute tie the league cannot yet record */

const out=JSON.parse(ev(`JSON.stringify((()=>{
  const N=${N}, H=NAMES[0], A=NAMES[1], ELO=1500;
  const o={games:0, ot:0, one:0, oneFG:0, oneTD:0, oneOther:0, openFG:0, tie:0, cap:0, pos:{}, kinds:{}, firstKinds:{}, pts:{}, eng:(typeof ENGINE_V!=='undefined'?ENGINE_V:null), lg:LEAGUE.id, examples:[]};
  for(let i=0;i<N;i++){
    const rng=new RNG((i*2654435761)>>>0);
    /* POST=1 plays every game as a PLAYOFF game: post true, which must forbid a level finish outright.
       With sea null, post is undefined, so every other run of this probe is a REGULAR-season game. */
    const ctx=(typeof gameCtx==='function')?gameCtx(H,A,2026,(i%12),${process.env.POST?'{phase:"playoffs"}':'null'}):undefined;
    let gs; try{ gs=playGame(rng,ELO,ELO,'balanced','balanced',{ctx:ctx}) }catch(e){ o.err=(o.err||'')+String(e.message)+'|'; break }
    o.games++;
    const ots=gs.drives.filter(d=>d.ot||d.q>=5);
    if(!ots.length)continue;
    o.ot++;
    o.pos[ots.length]=(o.pos[ots.length]||0)+1;
    ots.forEach(d=>{ o.kinds[d.kind]=(o.kinds[d.kind]||0)+1; o.pts[d.pts]=(o.pts[d.pts]||0)+1;
      o.posT=(o.posT||0)+1; if(d.start<=10)o.deep10=(o.deep10||0)+1; if(d.start<=20)o.deep20=(o.deep20||0)+1; const b=Math.floor((d.start||0)/10)*10; o.starts=o.starts||{}; o.starts[b]=(o.starts[b]||0)+1 });
    o.firstKinds[ots[0].kind]=(o.firstKinds[ots[0].kind]||0)+1;
    if(ots.some(d=>d.kind==='SAF'))o.saf=(o.saf||0)+1;
    if(ots.length>=4)o.atBudget=(o.atBudget||0)+1;
    if(ots.length===1){ o.one++;
      if(ots[0].kind==='FG')o.oneFG++; else if(ots[0].kind==='TD')o.oneTD++; else o.oneOther++ }
    if(ots[0].kind==='FG'&&ots[0].pts>0&&ots.length===1)o.openFG++;
    if(gs.h===gs.a)o.tie++;
    if(ots.length>=24)o.cap++;
    if(ots.length>=6&&o.examples.length<6)o.examples.push({seed:i,n:ots.length,h:gs.h,a:gs.a,k:ots.map(d=>d.kind+'/'+d.pts).join(' ')});
  }
  return o })())`));

const pc=(a,b)=>b?(100*a/b).toFixed(1)+'%':'-';
console.log(`${out.lg} engine ${out.eng}  ${out.games} games`);
console.log(`  reached overtime        ${out.ot}  (${pc(out.ot,out.games)} of games)`);
console.log(`  ended on ONE possession ${out.one}  (${pc(out.one,out.ot)} of OT games)   TD ${out.oneTD}  FG ${out.oneFG}  other ${out.oneOther}`);
console.log(`  opening field goal won  ${out.openFG}`);
console.log(`  still level at the end  ${out.tie}        hit the 24-series cap ${out.cap}`);
console.log(`  ended on a safety       ${out.saf||0}        ran past the ten-minute budget ${out.atBudget||0}`);
console.log(`  OT possessions          ${out.posT||0}; starting inside their own 10: ${out.deep10||0}, inside their own 20: ${out.deep20||0}`);
console.log(`  where they started      ${JSON.stringify(out.starts||{})}`);
console.log(`  possessions per OT game ${JSON.stringify(out.pos)}`);
console.log(`  first OT possession     ${JSON.stringify(out.firstKinds)}`);
console.log(`  every OT possession     ${JSON.stringify(out.kinds)}`);
console.log(`  points per OT possession ${JSON.stringify(out.pts)}`);
if(out.examples.length)console.log('  long ones: '+JSON.stringify(out.examples));
if(out.err)console.log('  ERRORS: '+out.err);
