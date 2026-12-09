/* Does the offseason process the 31 continental clubs, and so move the English game?
   Soccer's FULL golden on engine 46 moves games, post, champion, rec, poll, heis and history in SEASON TWO for
   both cases, while season one moves only universe and screens. That is the signature of the league's own dice
   being consumed by something new between seasons.
   This runs the offseason twice from identical state on the same seed: once with the continental clubs in
   u.roster, once with them removed. If the English clubs come out differently, the offseason is processing
   clubs that are not in NAMES. */
const fs=require('fs'),path=require('path'),os=require('os');
const R=path.resolve(__dirname,'..','..');
const src=fs.readFileSync(path.join(R,'test','golden.js'),'utf8');const M={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,M);
const DIST=path.resolve(process.env.DIST||path.join(R,'dist'));
function load(file){ const f=path.join(DIST,file), tmp=path.join(os.tmpdir(),'eo-'+process.pid+'-'+file);
  const s=fs.readFileSync(f,'utf8').split('<script>'); const js=s[1].split('</script>');
  js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
  fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
  const api=M.exports.load(tmp); fs.unlinkSync(tmp); api.ev=globalThis.__ev; return api }
let bad=0; const ok=(c,m)=>{ console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++ };
const api=load('soccer-coach.html'), ev=api.ev; ev('window.scrollTo=()=>{}');
api.newDynasty('Arsenal',1,'T');
let g=0; while(api.SEA.phase!=='done'&&g++<600)api.doAdvance();

/* the English state after an offseason, run on a fixed seed, with and without the continental clubs */
const run=ev(`(()=>{
  const snap=JSON.stringify({roster:U.roster,program:U.program,perceived:U.perceived,trueBase:U.trueBase,year:U.year});
  const eng=()=>JSON.stringify(NAMES.map(t=>[t,Math.round(U.perceived[t]||0),(U.roster[t]||[]).map(p=>p&&p.n+":"+p.r).join("|")]));
  const seed=(S.seasonSeed^(U.year*7919))>>>0;
  const go=()=>{ const rng=new RNG(seed); LEAGUE.offseason.run(U,rng,SEA.healthy(),SEA.elo,SEA.rec,{}); return eng() };
  const restore=()=>{ const s=JSON.parse(snap); U.roster=s.roster; U.program=s.program; U.perceived=s.perceived; U.trueBase=s.trueBase; U.year=s.year };

  const withEuro=go();
  restore();
  /* the same offseason with the continental clubs taken out of the roster map */
  const names=LEAGUE.euro.field.map(c=>c[0]); const kept={};
  names.forEach(n=>{ kept[n]=U.roster[n]; delete U.roster[n] });
  const without=go();
  restore(); names.forEach(n=>{ U.roster[n]=kept[n] });

  return JSON.stringify({same:withEuro===without,
    firstDiff:(()=>{ if(withEuro===without)return null; const A=JSON.parse(withEuro),B=JSON.parse(without);
      for(let i=0;i<A.length;i++){ if(JSON.stringify(A[i])!==JSON.stringify(B[i]))
        return A[i][0]+": elo "+A[i][1]+" with Europe against "+B[i][1]+" without" } return "rosters only" })()}) })()`);
const O=JSON.parse(run);
ok(O.same, O.same?`the offseason leaves the English clubs identical whether the continental ones are there or not`
  :`the offseason processes the continental clubs and moves the English game: ${O.firstDiff}`);

/* The summer's recentre, which is where season two actually moved. attrRecentre26 takes a GROUP-WIDE shift over
   every key in u.roster and applies it to every man, so 31 extra clubs move the shift applied to English
   players. Same family as the styleTable bug in 93_attrs.js: a statistic over a map that is supposed to hold
   only NAMES. */
const rec=ev(`(()=>{
  if(typeof attrRecentre26!=="function")return JSON.stringify({skip:"no attrRecentre26"});
  const snap=JSON.stringify(U.roster);
  const eng=()=>JSON.stringify(NAMES.map(t=>(U.roster[t]||[]).map(p=>p&&Array.isArray(p.at)?p.at.join(","):"").join("|")));
  const restore=()=>{ U.roster=JSON.parse(snap) };
  const withEuro=(()=>{ atEngine(U.engV,()=>attrRecentre26(U)); return eng() })();
  restore();
  const names=LEAGUE.euro.field.map(c=>c[0]); const kept={};
  names.forEach(n=>{ kept[n]=U.roster[n]; delete U.roster[n] });
  const without=(()=>{ atEngine(U.engV,()=>attrRecentre26(U)); return eng() })();
  restore();
  const A=JSON.parse(withEuro), B=JSON.parse(without);
  let n=0; for(let i=0;i<A.length;i++)if(A[i]!==B[i])n++;
  return JSON.stringify({same:withEuro===without,clubsMoved:n,of:A.length}) })()`);
const Rc=JSON.parse(rec);
if(Rc.skip)console.log(`  -- ${Rc.skip}`);
else ok(Rc.same, Rc.same?`the summer's recentre leaves English attributes identical with or without Europe`
  :`the summer's recentre moves English attributes because of the continental clubs: ${Rc.clubsMoved} of ${Rc.of} clubs changed`);
console.log(bad?`MISMATCH ${bad} check(s) failed`:'MATCH all checks');
process.exit(bad?1:0);
