/* The Moment's games (src/core/98_moment.js): looks for tight finishes that are lost if they are left to the assistant and can be won by other calls, and writes them to src/leagues/<lg>/98_mdata.js.
     node tools/moments.js <built page> [days 180]          (one sport; about ten minutes. Build it again afterwards)
   Run it again whenever ENGINE_NOW moves or the players change: the dice are fixed, the game they are thrown in is not. test/moment.js says when it is due. */
const fs=require('fs'), path=require('path'), {evalPage}=require('./_evalpage.js');
const [,,page,DAYS='180']=process.argv, ev=evalPage(path.resolve(page));
ev(fs.readFileSync(path.join(__dirname,'moments_find.js'),'utf8'));
const lg=ev('LEAGUE.id'), t0=Date.now(), R=JSON.parse(ev(`momFind(${+DAYS},${process.env.LIMIT||1500})`));
const row=r=>JSON.stringify(r), out=`/* The Moment's games: made by tools/moments.js, never by hand. One row: home, away, your side, seed, stretches played, score, clock, ball, how often a set of calls wins it, how it ends left alone, about how many calls */
const MOMENTS={e:"${R.e}",w:${R.w},
 day:[${R.day.map(row).join(",")}]};
`;
fs.writeFileSync(process.env.OUT?path.join(process.env.OUT,lg+'.js'):path.join(__dirname,'..','src','leagues',lg,'98_mdata.js'),out);
console.log(`${lg}: ${R.day.length} days, from ${R.tried} games, ${R.looked} looked into, ${Math.round((Date.now()-t0)/1000)} s; odds ${R.day.slice(0,20).map(r=>r[9]).join(" ")}; calls ${R.day.slice(0,20).map(r=>r[12]).join(" ")}, ${R.calls.toFixed(1)} on average`);
