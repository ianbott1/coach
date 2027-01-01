/* every line one of the fourteen at the desk says: node tools/voice/phrases3.js <key of cast.py, e.g. nba-A> > <work folder>/phrases.json
   The words are those of phrases2.js; since 31 December 2026 each game has a pair of its own, so each line is recorded once for each pair that can say it. */
const cp=require('child_process'),path=require('path'),[lg,v]=process.argv[2].split('-'),SP={nfl:'football',cfb:'football',nba:'basketball',ncaab:'basketball',nhl:'hockey',mlb:'baseball',epl:'soccer'}[lg],ac=lg==='epl'?'uk':'us';
const seen=new Set(),L=JSON.parse(cp.execFileSync('node',[path.join(__dirname,'phrases2.js'),v,ac],{encoding:'utf8'})).filter(p=>['all',ac,SP].includes(p.sp[0])&&!seen.has(p.t)&&seen.add(p.t));
process.stdout.write(JSON.stringify(L.map(p=>Object.assign(p,{sp:[lg]}))));
