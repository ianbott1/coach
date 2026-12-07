/* Ian: "hockey shows 'games of the night' on some days and not others." It does, and the day decides it: on a day
   nobody in the league plays, Scores stepped FORWARD to the next day's fixtures, and a fixtures screen has no
   results and no digest, so the night's games and "The night that was" both went. Measured on the published build:
   hockey drew the block on 58 of 60 steps and baseball on 59 of 60, and every miss is a league-wide off day. It
   steps back to the last night played now.
   The off-day case is counted and must happen, or the test proves nothing: hockey and baseball both have such days
   inside 60 steps, and the weekly leagues have none, so they are here for the shape of the screen only.
     node test/night-block.js     last line: MATCH or MISMATCH */
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'golden.js'),'utf8');const m={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,m);
const DIST=process.env.DIST||path.join(__dirname,'..','dist');
const F={nhl:'hockey-coach-pro.html',mlb:'baseball-coach-pro.html',nba:'basketball-coach-pro.html',
         epl:'soccer-coach.html',cfb:'football-coach.html'};
const OFFDAYS={nhl:1,mlb:1};        // leagues that must meet the case, and how many days at least
function load(lg){ const f=path.join(DIST,F[lg]), tmp=path.join(require('os').tmpdir(),'night-'+process.pid+'-'+lg+'.html');
  const s=fs.readFileSync(f,'utf8').split('<script>'); const js=s[1].split('</script>');
  js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
  fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
  const api=m.exports.load(tmp); fs.unlinkSync(tmp); api.ev=globalThis.__ev; return api }
let bad=0, checks=0;
const ok=(c,msg)=>{ checks++; if(!c){bad++;console.log('  FAIL '+msg)} else console.log('  ok   '+msg) };
for(const lg of Object.keys(F)){
  const api=load(lg), ev=api.ev; ev('window.scrollTo=()=>{}');
  api.newDynasty(ev('NAMES[0]'),5,'T'); ev('S.watchMode="never"; S.guide=false');
  const rows=[];
  for(let i=0;i<60;i++){
    ev('simAdvance()');
    if(ev('SEA.phase!=="week"'))break;
    rows.push(ev(`(()=>{ view="scores"; scoreWk=null; flash=null; gameSel=null; playerSel=null; tacticsOpen=false;
        const W=SEA.weeks[SEA.weeks.length-1]||{games:[]};
        let h=""; try{ h=scoresView() }catch(e){ h="ERR "+e.message }
        return { step:SEA.step, dead:!W.games.length, blk:h.indexOf("Games of the")>=0,
                 dig:h.indexOf("that was")>=0, err:h.slice(0,3)==="ERR"?h:null } })()`));
  }
  const err=rows.filter(r=>r.err), dead=rows.filter(r=>r.dead), miss=rows.filter(r=>!r.blk||!r.dig);
  ok(rows.length>=10&&!err.length,`${lg}: ${rows.length} days walked${err.length?', '+err.length+' threw: '+err[0].err:''}`);
  ok(!miss.length,`${lg}: the night's games and its digest on all ${rows.length} days${miss.length?`, missing on ${miss.length} (first at step ${miss[0].step}${miss[0].dead?', a day nobody played':''})`:''}`);
  if(OFFDAYS[lg])ok(dead.length>=OFFDAYS[lg],`${lg}: ${dead.length} of the ${rows.length} days had no game anywhere in the league, which is the case this exists for`);
  else ok(true,`${lg}: ${dead.length} league-wide off days in ${rows.length} (no case to meet here)`);
}
console.log(`${bad?'MISMATCH':'MATCH'} the night's games and digest are on every day's Scores: ${checks} checks, ${bad} failed`);
process.exit(bad?1:0);
