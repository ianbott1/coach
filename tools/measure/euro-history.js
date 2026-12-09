/* What the history, the card and the trophy actually HOLD, read back rather than assumed from the code that
   writes them, plus a reload in the middle of a knockout tie.
   The trophy group exists because 97_feel.js keys a celebration on the trophy's own key and trophyNow returns
   only ONE trophy, so the order of the two checks decides whether a club that wins both ever sees the second. */
const fs=require('fs'),path=require('path'),os=require('os');
const R=path.resolve(__dirname,'..','..');
const src=fs.readFileSync(path.join(R,'test','golden.js'),'utf8');const M={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,M);
const DIST=path.resolve(process.env.DIST||path.join(R,'dist'));
function load(){ const f=path.join(DIST,'soccer-coach.html'), tmp=path.join(os.tmpdir(),'eh-'+process.pid+'-'+Math.random()+'.html');
  const s=fs.readFileSync(f,'utf8').split('<script>'); const js=s[1].split('</script>');
  js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
  fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
  const api=M.exports.load(tmp); fs.unlinkSync(tmp); api.ev=globalThis.__ev; return api }
let bad=0; const ok=(c,m)=>{ console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++ };
const api=load(), ev=api.ev; ev('window.scrollTo=()=>{}');
api.newDynasty('Arsenal',1,'T');
let g=0; while(api.SEA.phase!=='done'&&g++<600)api.doAdvance();
const champ=ev('SEA.euro.champion'), fate=ev('String(LEAGUE.euro.fateOf?LEAGUE.euro.fateOf(SEA,"Arsenal"):euroFate(SEA,"Arsenal"))');
api.openOffseason(); api.commitOffseason();
const h=JSON.parse(ev('JSON.stringify((S.history||[]).slice(-1)[0]||{})'));
const e=h.league&&h.league.euro;
ok(!!e, `the season's history entry carries a Europe block`);
ok(e&&e.champion===champ, `and the champion it recorded is the one who won it (${e&&e.champion} against ${champ})`);
ok(e&&String(e.mine)===fate, `and my own fate as the season reported it (${e&&e.mine} against ${fate})`);
ok(e&&!!e.runnerUp&&e.runnerUp!==e.champion, `and a runner-up who is not the champion (${e&&e.runnerUp})`);
/* a club with no European football at all: the key is there, the fate is null */
const w=load(); w.ev('window.scrollTo=()=>{}'); w.newDynasty('Wrexham',777,'T');
let g2=0; while(w.SEA.phase!=='done'&&g2++<600)w.doAdvance();
w.openOffseason(); w.commitOffseason();
const hw=JSON.parse(w.ev('JSON.stringify((S.history||[]).slice(-1)[0]||{})'));
const ew=hw.league&&hw.league.euro;
ok(!!ew, `a sixth-tier career still records the block (its league has European football)`);
ok(ew&&ew.mine===null, `but its own fate is null, not a round it never reached (${ew&&JSON.stringify(ew.mine)})`);
/* the trophy order: the state where one club wins both is reachable, and it is the one that used to lose a trophy */
const tro=JSON.parse(ev(`(()=>{ const t=S.myTeam, cw=SEA.cup?SEA.cup.winner:null, ec=SEA.euro.champion;
  const r={};
  SEA.cup.winner=t; SEA.euro.champion=t; r.both=(LEAGUE.trophyNow(SEA,t)||{}).key||null;
  SEA.cup.winner=null;                  r.euroOnly=(LEAGUE.trophyNow(SEA,t)||{}).key||null;
  SEA.cup.winner=t; SEA.euro.champion=null; r.cupOnly=(LEAGUE.trophyNow(SEA,t)||{}).key||null;
  SEA.cup.winner=cw; SEA.euro.champion=ec; return JSON.stringify(r) })()`));
ok(tro.both==="facup", `winning both returns the FA CUP, so its later final still celebrates (${tro.both})`);
ok(tro.euroOnly==="euro", `winning Europe alone returns the European trophy (${tro.euroOnly})`);
ok(tro.cupOnly==="facup", `winning the cup alone is untouched (${tro.cupOnly})`);
/* A reload in the MIDDLE of a knockout tie, in season two: the whole bracket must come back, not just the table.
   Done the game's own way, as euro-reload.js does it: serialise S, write it into a FRESH page's storage and
   loadSlot, because the season is replayed on load rather than stored and the live RNGs are rebuilt. */
(async()=>{
  const a=load(); a.ev('window.scrollTo=()=>{}'); a.newDynasty('Arsenal',1,'T');
  let s1=0; while(a.ev("SEA.phase")!=='done'&&s1++<600)a.ev('doAdvance()');
  a.ev('openOffseason()'); a.ev('commitOffseason()');          // into SEASON TWO
  const legs=JSON.parse(a.ev('JSON.stringify([].concat.apply([],SEA.euro.plan.ko.map(r=>r.legs)))'));
  const firstR16=legs[2];
  let s2=0; while(a.ev("SEA.step")<=firstR16&&a.ev("SEA.phase")!=='done'&&s2++<600)a.ev('doAdvance()');
  const atStep=a.ev('SEA.step'), year=a.ev('SEA.year');
  const legsIn=a.ev('(()=>{ const K=SEA.euro.ko||{}; return Object.keys(K).reduce((n,k)=>n+(K[k].ties||[]).reduce((m,t)=>m+t.legs.length,0),0) })()');
  const js=a.ev('JSON.stringify(S)');
  let s3=0; while(a.ev("SEA.phase")!=='done'&&s3++<600)a.ev('doAdvance()');
  const straight={ko:a.ev('JSON.stringify(SEA.euro.ko)'), ch:a.ev('SEA.euro.champion')};

  const b=load(); b.ev('window.scrollTo=()=>{}');
  await b.ev(`(async()=>{ await window.storage.set(KEYFOR(1),${JSON.stringify(js)}); slot=1;
    const d=await loadSlot(1); S=d; S.title=false; rebuild(); S.expNow=S.expNow||expectations(); render() })()`);
  let s4=0; while(b.ev("SEA.phase")!=='done'&&s4++<600)b.ev('doAdvance()');
  const back={ko:b.ev('JSON.stringify(SEA.euro.ko)'), ch:b.ev('SEA.euro.champion')};

  ok(atStep>firstR16&&legsIn>0, `the save was taken mid-tie in season ${year}: step ${atStep}, ${legsIn} legs played, the last 16 half done`);
  ok(!!straight.ch, `played straight through, season two crowns a champion (${straight.ch})`);
  ok(back.ch===straight.ch, `and the reloaded career crowns the same one (${back.ch})`);
  ok(back.ko===straight.ko, `with an identical bracket: every leg, aggregate and penalty shoot-out`);
  console.log(bad?`MISMATCH ${bad} check(s) failed`:'MATCH all checks');
  process.exit(bad?1:0);
})();
