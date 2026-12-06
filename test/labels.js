/* Wrong or misleading labels (round 137, Grokbot). Three of the six he listed, each measured on the page the player
   actually reads, in plain node on the built games:
     GP       hockey heads its goals column "G", and the games column was headed "G" too, so a row read "G G A Pts".
              Every sport's season-by-season table now heads its games column "GP", and no two columns in it share
              a heading.
     one game both basketballs labelled a single game's line "28.0 ppg, 7.0 rpg": a per-game average over one game,
              which reads as a season. One game is a total, in words.
     currency soccer's player page showed a salary with "$" while every other soccer screen shows "£".
   The other three he listed are not label faults and are not touched here: baseball's "-1" against a four-point gap
   (games back is not the difference in wins, so it may be right), the "Board's favourite" achievement and the
   "STAYING" label are threshold judgements, not wording.
     node test/labels.js          last line: MATCH or MISMATCH
     DIST=. node test/labels.js   the published build: GP and currency fail, and both basketballs fail one game */
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'golden.js'),'utf8');const m={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,m);
const DIST=process.env.DIST||path.join(__dirname,'..','dist');
const FILE={cfb:'football-coach.html',nfl:'football-coach-pro.html',ncaab:'basketball-coach.html',nba:'basketball-coach-pro.html',nhl:'hockey-coach-pro.html',epl:'soccer-coach.html',mlb:'baseball-coach-pro.html'};
function load(lg){
  const f=path.join(DIST,FILE[lg]); const tmp=path.join(require('os').tmpdir(),'labels-'+process.pid+'-'+lg+'.html');
  const html=fs.readFileSync(f,'utf8'); const s=html.split('<script>'); const js=s[1].split('</script>');
  js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
  fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
  const api=m.exports.load(tmp); fs.unlinkSync(tmp); api.ev=globalThis.__ev; return api;
}
let bad=0; const ok=(c,msg)=>{ if(!c){bad++;console.log('  FAIL '+msg)} else console.log('  ok   '+msg) };
(()=>{
 for(const lg of Object.keys(FILE)){
  const api=load(lg), ev=api.ev;
  api.newDynasty(ev('NAMES[0]'),5,'T');
  // one season played, so a man has a season row and a game log
  let n=0; while(api.SEA.phase!=='done'&&n++<4000)ev('simAdvance()');
  // a starter of your own club who played, and the page his name opens
  const who=String(ev('(()=>{ const R=SEA.roster[S.myTeam]||[]; for(let i=0;i<POS.length;i++)if(R[i]&&R[i].st2&&R[i].st2.g)return R[i].n; return (R[0]&&R[0].n)||"" })()')||'');
  if(!who){ ok(false,`${lg}: no player of your own club who played a game`); continue }
  const html=String(ev(`playerSel={team:S.myTeam,name:${JSON.stringify(who)}}; playerView()`)||'');
  /* the season-by-season table is the first statTable on the page; its headings are its row of th */
  const tables=html.split('<table').slice(1).map(t=>(t.match(/<th[^>]*>([^<]*)<\/th>/g)||[]).map(x=>x.replace(/<[^>]*>/g,'').trim()));
  const heads=tables.find(t=>t.length>2)||[];
  ok(heads[1]==='GP',`${lg}: the games column of ${who}'s season table is headed "${heads[1]}" (want GP), in ${heads.join(' ')}`);
  const dup=heads.filter((h,i)=>h&&heads.indexOf(h)!==i);
  ok(!dup.length,`${lg}: ${dup.length?'two columns share the heading "'+dup[0]+'" in '+heads.join(' '):'no two columns share a heading: '+heads.join(' ')}`);
  /* soccer's own currency, on the page that showed the other one */
  const sal=/ at ([£$])/.exec(html);
  if(sal)ok(sal[1]===(lg==='epl'?'£':'$'),`${lg}: the salary on the player page reads "${sal[1]}" (want ${lg==='epl'?'£':'$'})`);
  else console.log(`  --   ${lg}: no salary on this player's page to read`);
  /* the roster's own season-stats table, the one the club screen shows, heads its games column the same way */
  const rh=String(ev('(()=>{ const h=rosterStatsHTML(S.myTeam)||""; const m=/<tr[^>]*>([\\s\\S]*?)<\\/tr>/.exec(h); if(!m)return ""; return (m[1].match(/<th[^>]*>([\\s\\S]*?)<\\/th>/g)||[]).map(x=>x.replace(/<[^>]*>/g,"").replace(/&middot;|&#9660;|&#9650;/g,"").replace(/\\s+/g," ").trim()).join("|") })()')||'');
  if(rh){ const rc=rh.split('|').filter(Boolean);
    ok(rc[2]==='GP',`${lg}: the roster's season stats head games "${rc[2]}" (want GP), in ${rc.join(' ')}`);
    const rd=rc.filter((h,i)=>h&&rc.indexOf(h)!==i);
    ok(!rd.length,`${lg}: ${rd.length?'the roster table has two columns headed "'+rd[0]+'": '+rc.join(' '):'no two roster columns share a heading: '+rc.join(' ')}`) }
  else console.log(`  --   ${lg}: no roster season-stats heading row read`);
  /* one game is a total, not an average (both basketballs; every sport is checked for a per-game label on one game) */
  const one=ev('(()=>{ const s=blankStats(POS[0].p); s.g=1; s.pts=28; s.reb=7; s.ast=5; s.blk=2; s.tpm=3; s.goals=2; s.ast=5; s.h=2; s.ab=4; s.ryd=80; s.tkl=6; return statLine(POS[0].p,s) })()');
  ok(!/\b(ppg|rpg|apg|bpg|3pm)\b/i.test(one),`${lg}: one game reads "${one}"`);
  if(lg==='ncaab'||lg==='nba'){
    const many=ev('(()=>{ const s=blankStats(POS[0].p); s.g=30; s.pts=560; s.reb=140; s.ast=150; s.blk=20; s.tpm=60; return statLine(POS[0].p,s) })()');
    ok(/ppg/.test(many),`${lg}: thirty games still read per game: "${many}"`) }
 }
 console.log(bad?'MISMATCH '+bad+' failed':'MATCH');
})();
