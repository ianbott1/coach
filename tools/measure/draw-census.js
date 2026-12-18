/* The census: every draw in the five game engines, with what it decides.
   Ian's ask is that every action be determined by the acting man's rating. Measured first: the engines resolve from
   team aggregates (playGame(rng, eloH, eloA, ...) in all five), so the question is WHICH draws decide an outcome and
   whether any of them sees the man. This lists them so the answer is a count, not an impression.
   It CLASSIFIES by what the draw's own line does, and marks anything it cannot read as "unclassified" rather than
   guessing, because a census that quietly buckets the hard cases is worse than none.
     node tools/measure/draw-census.js  >  docs/DRAW-CENSUS.md */
const fs=require('fs'), path=require('path');
const ROOT=path.resolve(__dirname,'../..');
const FILES=[['football','src/football/50_drives.js'],['basketball','src/basketball/50_game.js'],
             ['baseball','src/baseball/50_game.js'],['hockey','src/hockey/50_game.js'],
             ['soccer','src/soccer/50_game.js']];
const DRAW=/rng\.r\(\)|rng\.gauss\(|rng\.range\(|rng\.pick\(|\br\(\)/;
/* a draw that lands on a PERSON: it indexes men, or picks from a list of them */
const WHO=/\bpick\(|\.find\(|roster|dressed|XI\b|lineup|\bmen\b|shooters|skaters|batters|\bidx\b|\bj\b===/;
/* a weighted walk down a list of options: `let x=rng.r()*tot; while(x>w[i])...`. It chooses WHICH THING, not whether
   something succeeds, and several of these choose a scheme or a system rather than a man. Named so, rather than
   filed under outcomes where it would inflate the build list. */
const WALK=/\*\s*(tot|T\b|[A-Z_]*_T\b)|while\s*\(\s*[a-z]\s*>\s*w\[/;
/* A first pass left 115 of 189 unclassified, 61 per cent, because it only caught a draw compared against a rate on
   its OWN line. Two things were missing. A MAGNITUDE draw decides an outcome too: rng.gauss(38,9) is how far the
   kick goes, and Ian's ask covers it, since a better kicker should kick further. And a binary draw's comparison is
   often on the next line or held in a variable. */
/* A second pass still left 30 of 189 unclassified, and reading them showed two blind spots, both now closed:
   the rule wanted `<` and missed `rng.r()>=goOdds(...)`, and it wanted a lowercase rate name and so missed
   `rng.r()<BB.pressTO` and `rng.r()<FB_OT_SAF_P`, which are rates in capitals. A draw compared against ANY value
   decides an outcome, whichever way the comparison runs. */
const OUT=/rng\.r\(\)\s*(<|>=|>|<=)|\br\(\)\s*(<|>=|>|<=)|<\s*[A-Za-z0-9_.$]*(odds|rate|pct|p[A-Z]|prob|share|chance|lam|o\.)|<\s*0?\.\d|\?|Math\.(min|max|round)|=\s*rng\.(r|gauss|range)/;
const MAG=/rng\.(gauss|range)\(/;
/* neither: clock, weather, narration, ordering */
const NEITHER=/clock|minute|\bsec\b|weather|wind|temp|shuffle|order|narrat|flavou?r|text|label/i;
const rows=[];
FILES.forEach(([sport,rel])=>{
  const lines=fs.readFileSync(path.join(ROOT,rel),'utf8').split('\n');
  lines.forEach((ln,i)=>{
    if(!DRAW.test(ln))return;
    const n=(ln.match(new RegExp(DRAW.source,'g'))||[]).length;
    let kind='unclassified';
    if(NEITHER.test(ln))kind='neither';
    else if(WHO.test(ln))kind='who';          /* a man is the most specific reading, so it wins */
    else if(WALK.test(ln))kind='walk';        /* chooses which option, not whether it works */
    else if(MAG.test(ln))kind='magnitude';    /* how far, how long, how many: an outcome with a size */
    else if(OUT.test(ln))kind='outcome';      /* yes or no against a rate */
    rows.push({sport,file:rel,line:i+1,n,kind,src:ln.trim().slice(0,150)});
  });
});
/* The headline claim is that no outcome draw sees the acting man. That was ASSERTED in a first version, so it is
   now checked: does the draw's own line mention a player at all? A player here is a man's record or his rating, not
   a team aggregate like elo or edge. A line that does mention one is listed, so the claim can be wrong out loud. */
const MAN=/\bp\.(r|pos|age|n)\b|\bactor\b|\bshooter\b|\bbatter\b|\bkeeper\b|\bman\b|\[i\]\.r\b|\.r\s*[-+*\/]|rating/;
rows.forEach(r=>{ r.man=MAN.test(r.src) });
const tot=rows.reduce((a,r)=>a+r.n,0);
const by=k=>rows.filter(r=>r.kind===k).reduce((a,r)=>a+r.n,0);
const BUILD=['outcome','magnitude'];
console.log('# The draw census: every draw in the five game engines\n');
console.log('Made '+new Date().toISOString().slice(0,16).replace('T',' ')+' by `tools/measure/draw-census.js`, for engine 60.\n');
console.log('Ian asked that every action be determined by the acting man\'s rating. All five engines resolve a game');
console.log('from two team numbers (`playGame(rng, eloH, eloA, planH, planA, opts)`), so the question is which draws');
console.log('decide an OUTCOME and whether any of them sees the man. This is the count, not an impression.\n');
console.log('**'+tot+' draws in all**: '+by('outcome')+' decide a yes or no against a rate, '+by('walk')
  +' walk a weighted list to choose WHICH option (a scheme, a system, a bucket), '+by('magnitude')
  +' decide a SIZE (how far, how long, how many), '+by('who')+' pick a person, '+by('neither')
  +' are clock, weather or narration, and '+by('unclassified')+' are UNCLASSIFIED and need a human read.\n');
const build=rows.filter(r=>r.kind==='outcome'||r.kind==='magnitude');
const withMan=build.filter(r=>r.man);
console.log('**The build list is the first two: '+(by('outcome')+by('magnitude'))+' draws that decide what happens.**'
  +' Of those, **'+withMan.reduce((a,r)=>a+r.n,0)+' mention a player on their own line** and '
  +(build.reduce((a,r)=>a+r.n,0)-withMan.reduce((a,r)=>a+r.n,0))+' do not. The unclassified count is reported'
  +' honestly and is NOT treated as done.\n');
if(withMan.length){ console.log('The ones that DO mention a player, so the claim is not blanket:\n');
  console.log('| sport | line | the line |'); console.log('|---|---|---|');
  withMan.forEach(r=>console.log('| '+r.sport+' | `'+r.file+':'+r.line+'` | `'+r.src.replace(/\|/g,'\\|')+'` |'));
  console.log(''); }
console.log('| sport | draws | outcome | magnitude | walk | picks who | neither | unclassified |');
console.log('|---|---|---|---|---|---|---|---|');
FILES.forEach(([s])=>{ const f=rows.filter(r=>r.sport===s), c=k=>f.filter(r=>r.kind===k).reduce((a,r)=>a+r.n,0);
  console.log('| '+s+' | '+f.reduce((a,r)=>a+r.n,0)+' | '+c('outcome')+' | '+c('magnitude')+' | '+c('walk')+' | '+c('who')+' | '+c('neither')+' | '+c('unclassified')+' |') });
['outcome','magnitude','walk','who','unclassified','neither'].forEach(k=>{
  console.log('\n## '+({outcome:'Draws that decide YES OR NO (the build list)',magnitude:'Draws that decide a SIZE (the build list too)',walk:'Draws that WALK a weighted list to choose which option',who:'Draws that pick a PERSON (already weighted in places)',
    unclassified:'UNCLASSIFIED: these need a human read, and are not counted as done',neither:'Neither: clock, weather, narration, ordering'})[k]+'\n');
  console.log('| sport | line | draws | the line |');
  console.log('|---|---|---|---|');
  rows.filter(r=>r.kind===k).forEach(r=>console.log('| '+r.sport+' | `'+r.file+':'+r.line+'` | '+r.n+' | `'+r.src.replace(/\|/g,'\\|')+'` |'));
});
