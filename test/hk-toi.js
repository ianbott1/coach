/* Round 155: ice time in a FINISHED game's box score (testers: season ice time was on the player page, a
   finished game's box had none). A finished game keeps no drives, so the box replays it; the minutes are made
   in the lines pass, which ran only when the game was first played. 96_moments calls sportReplayFill on the
   replayed copy and hockey fills them in.
     node test/hk-toi.js          last line: MATCH or MISMATCH
   Groups, each of which must RUN (a full group over an unreached case proves nothing: round 154's lesson):
     column   the box draws an ice-time column for a finished game
     men      the minutes cover a real bench, not one or two men
     stable   replaying the same game twice gives the same minutes
     totals   the replay credits NOTHING: season totals are untouched
     sane     every minute figure is inside a hockey range */
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'golden.js'),'utf8');const m={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,m);
const DIST=process.env.DIST||path.join(__dirname,'..','dist');
const html=fs.readFileSync(path.join(DIST,'hockey-coach-pro.html'),'utf8');
const s=html.split('<script>'); const js=s[1].split('</script>');
js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
const tmp=path.join(require('os').tmpdir(),'hktoi-'+process.pid+'.html'); fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
const api=m.exports.load(tmp); fs.unlinkSync(tmp); const ev=globalThis.__ev;
let bad=0; const g={column:0,men:0,stable:0,totals:0,sane:0};
const ok=(k,c,msg)=>{ g[k]++; if(!c){ bad++; console.log('  FAIL ['+k+'] '+msg) } else console.log('  ok   ['+k+'] '+msg) };
ev('newDynasty("Boston",7,"T")'); for(let i=0;i<12;i++)ev('try{doAdvance()}catch(e){}');
const R=ev(`(function(){
  const out=[]; let n=0;
  for(let wi=0; wi<(SEA.weeks||[]).length && n<3; wi++){
    for(const fin of ((SEA.weeks[wi]||{}).games||[])){
      if(fin.hp==null||n>=3)continue;
      const before=JSON.stringify((SEA.roster[fin.home]||[]).map(p=>p&&p.gl?p.gl.length:0));
      const rp=replayGame(fin,wi); if(!rp||!rp.drives)continue;
      const strip=h=>String(h).replace(/<[^>]+>/g,' ').replace(/\\s+/g,' ');
      const box=boxHTML(rp,true,wi), t=rp.drives[0]&&rp.drives[0].toi||{};
      const rp2=replayGame(fin,wi), t2=(rp2&&rp2.drives&&rp2.drives[0]&&rp2.drives[0].toi)||{};
      const after=JSON.stringify((SEA.roster[fin.home]||[]).map(p=>p&&p.gl?p.gl.length:0));
      out.push({game:fin.home+' v '+fin.away, col:/TOI|ice time/i.test(box), chars:strip(box).length,
        men:Object.keys(t).length, vals:Object.values(t),
        same:JSON.stringify(t)===JSON.stringify(t2), logsUnchanged:before===after});
      n++ } }
  return out })()`);
if(!R.length){ console.log('MISMATCH no finished game was reached, so nothing was tested'); process.exit(1) }
R.forEach(r=>{
  ok('column', r.col, r.game+': the box draws an ice-time column ('+r.chars+' chars)');
  ok('men',    r.men>=12, r.game+': minutes for '+r.men+' men (want 12 or more)');
  ok('stable', r.same, r.game+': the same game replayed twice gives the same minutes');
  ok('totals', r.logsUnchanged, r.game+': the replay credited nothing (per-game logs unchanged)');
  const lo=Math.min.apply(null,r.vals), hi=Math.max.apply(null,r.vals);
  ok('sane',   r.vals.length>0&&lo>0&&hi<=40, r.game+': minutes run '+lo+' to '+hi+' (want above 0 and at most 40)');
});
const empty=Object.keys(g).filter(k=>!g[k]);
if(empty.length){ console.log('MISMATCH these groups never ran: '+empty.join(', ')); process.exit(1) }
console.log('groups '+JSON.stringify(g));
console.log(bad?`MISMATCH ${bad} failed`:'MATCH a finished game shows the ice time that was played');
process.exit(bad?1:0);
