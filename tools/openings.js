/* The opening's games (src/core/98_opening.js): first games of a season, at home, close late on, with calls left that decide them. Writes src/leagues/<lg>/98_odata.js.
     node tools/openings.js <built page> [rows 24]      (one sport, some minutes. Build it again afterwards)
     KEEP=1 node tools/openings.js <built page>          (seconds: keeps the rows that are still the same game and stamps them for the engine as it is now; try this first)
   Run it again whenever ENGINE_NOW moves or the players change; test/opening.js says when it is due. */
const fs=require('fs'), path=require('path'), {evalPage}=require('./_evalpage.js');
const [,,page,N='24']=process.argv, ev=evalPage(path.resolve(page)), lg=ev('LEAGUE.id'), t0=Date.now();
ev(fs.readFileSync(path.join(__dirname,'openings_find.js'),'utf8'));
/* MORE=<n>: another draw of worlds, its rows added to the ones there (the college worlds take a second each: run several at once) */
const more=process.env.MORE||"", R=JSON.parse(ev(process.env.KEEP?'opnKeep()':`opnFind(${+N},${process.env.LIMIT||900},${JSON.stringify(more)})`)), at=path.join(__dirname,'..','src','leagues',lg,'98_odata.js'), row=r=>JSON.stringify(r);
if(more&&fs.existsSync(at)){ const O=new Function(fs.readFileSync(at,'utf8')+';return OPENINGS')(); if(O.e===R.e){ const has=new Set(O.rows.map(r=>r[0])); R.rows=O.rows.concat(R.rows.filter(r=>!has.has(r[0]))) } }
fs.writeFileSync(at,`/* The opening's games: made by tools/openings.js, never by hand. One row: your club, seed, stretches played when you take over, score yours, theirs, clock (football: seconds left), their club, in 100 sets of guesses how many win it, about how many calls */
const OPENINGS={e:"${R.e}",
 rows:[${R.rows.map(row).join(",")}]};
`);
console.log(`${lg}: ${R.rows.length} rows from ${R.worlds} worlds, ${R.tried} games, ${Math.round((Date.now()-t0)/1000)} s; odds ${R.rows.map(r=>r[7]).join(" ")}; calls ${R.rows.map(r=>r[8]).join(" ")}`);
