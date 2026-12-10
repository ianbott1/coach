/* THE TESTER'S PATH, which nothing else covers: a career MADE ON ENGINE 45 that adopts 46 at its next summer.
   Every tester has one. 99_app.js:1503 sets U.engV=ENGINE_NOW when a summer is committed, so such a career
   reaches euroStart with a universe that was never built for Europe. The goldens cannot see this: they are either
   fresh-46 careers or whole runs forced to 45, and never cross the line.
   Asserted POSITIVELY, because my own hooks swallow throws inside try/catch, so "no error" proves nothing. */
const fs=require('fs'),path=require('path'),os=require('os');
const R=path.resolve(__dirname,'..','..');
const src=fs.readFileSync(path.join(R,'test','golden.js'),'utf8');const M={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,M);
const DIST=path.resolve(process.env.DIST||path.join(R,'dist'));
function load(){ const f=path.join(DIST,'soccer-coach.html'), tmp=path.join(os.tmpdir(),'em-'+process.pid+'-'+Math.random()+'.html');
  const s=fs.readFileSync(f,'utf8').split('<script>'); const js=s[1].split('</script>');
  js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
  fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
  const api=M.exports.load(tmp); fs.unlinkSync(tmp); api.ev=globalThis.__ev; return api }
let bad=0; const ok=(c,m)=>{ console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++ };
(async()=>{
  /* 1. a career made on ENGINE 45: no Europe at all */
  process.env.ENGINE_NOW='45';
  const a=load(); a.ev('window.scrollTo=()=>{}'); a.newDynasty('Arsenal',1,'T');
  ok(a.ev('U.engV')===45, `the old career was made on engine ${a.ev('U.engV')}`);
  ok(!a.ev('!!SEA.euro'), `and has no European football, as a 45 career must not`);
  let s1=0; while(a.ev("SEA.phase")!=='done'&&s1++<600)a.ev('doAdvance()');
  const table=JSON.parse(a.ev('JSON.stringify(LEAGUE.euro?null:null)')||'null');
  const finish=JSON.parse(a.ev('JSON.stringify(NAMES.filter(t=>CONF[t]===CONF[S.myTeam]).map(t=>[t,LEAGUE.position(t)||999]).sort((x,y)=>x[1]-y[1]).slice(0,5).map(x=>x[0]))'));
  const js=a.ev('JSON.stringify(S)');
  console.log(`  -- the top five of the old career's own division: ${finish.join(", ")}`);

  /* 2. the SAME save opened by a 46 build, and its summer committed */
  delete process.env.ENGINE_NOW;
  const b=load(); b.ev('window.scrollTo=()=>{}');
  await b.ev(`(async()=>{ await window.storage.set(KEYFOR(1),${JSON.stringify(js)}); slot=1;
    const d=await loadSlot(1); S=d; S.title=false; rebuild(); S.expNow=S.expNow||expectations(); render() })()`);
  ok(b.ev('U.engV')===45, `opened by a 46 build it still reads engine ${b.ev('U.engV')}, so the season in progress is safe`);
  b.ev('openOffseason()'); b.ev('commitOffseason()');
  ok(b.ev('U.engV')===46, `after its summer the career has adopted engine ${b.ev('U.engV')}`);
  ok(b.ev('!!SEA.euro'), `and NOW has European football`);

  /* 3. the continental clubs must have usable strengths in a universe that never knew about them */
  const el=JSON.parse(b.ev(`JSON.stringify((()=>{ const F=LEAGUE.euro.names, out={n:0,bad:[],min:1e9,max:-1e9};
    F.forEach(t=>{ const e=euroElo(SEA,t); out.n++; if(!isFinite(e)||e<=0)out.bad.push(t+"="+e);
      out.min=Math.min(out.min,e); out.max=Math.max(out.max,e) }); return out })())`));
  ok(el.bad.length===0, `all ${el.n} continental clubs have a finite strength (${el.bad.length} bad: ${el.bad.slice(0,3).join(", ")})`);
  console.log(`  -- their strengths run ${Math.round(el.min)} to ${Math.round(el.max)}`);

  /* 4. the season must actually be PLAYED, not silently 0-0 */
  let s2=0; while(b.ev("SEA.phase")!=='done'&&s2++<600)b.ev('doAdvance()');
  const res=JSON.parse(b.ev('JSON.stringify((SEA.euro.res||[]).map(r=>r.hp+"-"+r.ap))'));
  const nil=res.filter(x=>x==="0-0").length;
  ok(res.length>0, `the migrated career played a European league phase (${res.length} ties)`);
  ok(nil<res.length*0.5, `and they are real results, not silent 0-0s (${nil} of ${res.length} were 0-0)`);
  ok(!!b.ev('SEA.euro.champion'), `and it crowned a champion: ${b.ev('SEA.euro.champion')}`);

  /* 5. ENTRY: Ian's rule is the real five in season one, then whoever FINISHED top five.
        A migrated save never banked a finishing order, because euroBank is gated on engV>=46. */
  const eng=JSON.parse(b.ev('JSON.stringify(SEA.euro.english||[])'));
  const REAL=["Arsenal","Aston Villa","Liverpool","Manchester City","Manchester United"];
  const isReal=eng.length===REAL.length&&eng.every(t=>REAL.indexOf(t)>=0);
  console.log(`  -- the migrated career's five English entrants: ${eng.join(", ")}`);
  console.log(`  -- the five who actually finished top of its division: ${finish.join(", ")}`);
  ok(!isReal||JSON.stringify(finish.slice().sort())===JSON.stringify(eng.slice().sort()),
    isReal?`ENTRY IS WRONG: a migrated career in ${b.ev('SEA.year')} got the real 2026 five, not who finished top`
          :`entry follows the table, not the 2026 real five`);

  /* 6. and a second summer must still leave the English clubs alone */
  const at1=b.ev('JSON.stringify(NAMES.slice(0,40).map(t=>(U.roster[t]||[]).map(p=>(p.at||[]).join("")).join("|")))');
  b.ev('openOffseason()'); b.ev('commitOffseason()');
  const at2=b.ev('JSON.stringify(NAMES.slice(0,40).map(t=>(U.roster[t]||[]).map(p=>(p.at||[]).join("")).join("|")))');
  ok(at1!==at2, `a second summer develops the English squads (they are not frozen)`);
  ok(!!b.ev('!!SEA.euro'), `and the next season still has Europe`);
  console.log(bad?`MISMATCH ${bad} check(s) failed`:'MATCH all checks');
  process.exit(bad?1:0);
})();
