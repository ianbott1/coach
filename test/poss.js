/* round 137 (Grokbot: 'Log lines put the wrong team prefix on the actor ("Rangers's")'). A commentary template
   writes a possessive as {t}'s, and the filler used to be a plain .replace, so a club or a man whose name already
   ends in s came out "Rangers's" and "Jones's shot". src/core/20_engine.js now carries possName and fillTok, and
   every substitution site in the live screens goes through fillTok, which also fills every occurrence of a token
   rather than the first, so a line cannot reach the screen with a {t} still in it.
   Measured on the built games in plain node: every template of every sport filled with that league's own club
   names, the ones ending in s included, and with a man whose surname ends in s.
     node test/poss.js          last line: MATCH or MISMATCH
     DIST=. node test/poss.js   the published build: the s names come out with "s's" */
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'golden.js'),'utf8');const m={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,m);
const DIST=process.env.DIST||path.join(__dirname,'..','dist');
const FILE={ncaab:'basketball-coach.html',nba:'basketball-coach-pro.html',nhl:'hockey-coach-pro.html',epl:'soccer-coach.html'};
const ARR={nhl:['HK_CUE','HK_SAVE','HK_SAVE44','HK_SOFT','HK_AFTER'],epl:['CUE'],ncaab:['BB_CUE'],nba:['BB_CUE']};
function load(lg){
  const f=path.join(DIST,FILE[lg]); const tmp=path.join(require('os').tmpdir(),'poss-'+process.pid+'-'+lg+'.html');
  const html=fs.readFileSync(f,'utf8'); const s=html.split('<script>'); const js=s[1].split('</script>');
  js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
  fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
  const api=m.exports.load(tmp); fs.unlinkSync(tmp); api.ev=globalThis.__ev; return api;
}
let bad=0; const ok=(c,msg)=>{ if(!c){bad++;console.log('  FAIL '+msg)} else console.log('  ok   '+msg) };
/* the fault reads as a doubled s: Rangers's, Jones's. A singular name ending in s is written the same way in some
   style guides, so this asks only what the game's own rule asks: a name ending in s takes the apostrophe alone. */
const DOUBLE=/s['’]s/;
for(const lg of Object.keys(FILE)){
  const api=load(lg), ev=api.ev;
  const names=ev('NAMES.slice()')||[]; const sNames=names.filter(n=>/s$/i.test(n));
  const lines=[];
  for(const a of ARR[lg]){ let v; try{ v=ev(a) }catch(e){ ok(false,`${lg}: ${a} is not on the page (${e.message})`); continue }
    const flat=[];
    const walk=x=>{ if(typeof x==='string')flat.push(x); else if(Array.isArray(x))x.forEach(walk); else if(x&&typeof x==='object')Object.keys(x).forEach(k=>walk(x[k])) };
    walk(v); lines.push(...flat) }
  const tok=lines.filter(l=>/\{[a-z]\}/.test(l));
  ok(tok.length>0,`${lg}: ${tok.length} commentary templates carry a name token, of ${lines.length} lines`);
  /* fill each template the way the live screen does, with the worst case this league can produce: a club whose
     name ends in s where there is one, and a man whose surname ends in s. */
  const club=sNames[0]||names[0]||'Rangers', other=names.find(n=>n!==club)||'Boston', man='Jones';
  /* on a build that has no fillTok (the published one), fill the way that build does, with a plain replace of the
     first occurrence, so the test reports what that build actually puts on the screen rather than erroring. */
  const has=(()=>{ try{ return ev('typeof fillTok')==='function' }catch(e){ return false } })();
  const fill=(s,t,v)=>has?ev(`fillTok(${JSON.stringify(s)},${JSON.stringify(t)},${JSON.stringify(v)})`):s.replace('{'+t+'}',v);
  const filled=tok.map(l=>{ let s=l; for(const [t,v] of [['t',club],['o',other],['s',man],['g',man],['p',man]])s=fill(s,t,v); return s });
  const dbl=filled.filter(l=>DOUBLE.test(l));
  ok(!dbl.length,`${lg}: no "s's" in ${filled.length} lines filled with ${club} and ${man}${dbl.length?' ('+dbl.length+': '+dbl.slice(0,2).join(' | ')+')':''}`);
  const left=filled.filter(l=>/\{[a-z]\}/.test(l));
  ok(!left.length,`${lg}: no token left unfilled${left.length?' ('+left.length+': '+left.slice(0,2).join(' | ')+')':''}`);
  /* and the rule itself, on this league's own club names */
  if(has){ const wrong=sNames.filter(n=>ev(`possName(${JSON.stringify(n)})`)!==n+"'");
    ok(!wrong.length,`${lg}: ${sNames.length} clubs here end in s, every one takes the apostrophe alone${wrong.length?' (wrong: '+wrong.slice(0,3).join(', ')+')':''}`) }
  else console.log(`  --   ${lg}: this build has no possName, so only what it writes is read`);
}
console.log(bad?`MISMATCH ${bad} check(s) failed`:'MATCH no log line doubles an s, and no token reaches the screen unfilled');
process.exit(bad?1:0);
