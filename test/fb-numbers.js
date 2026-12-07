/* "Every player on the field should always have a number" (Ian, raised again in round 137 after round 113's fix for
   the same thing). Football's clips carry the men they draw as numbers and surnames (offN/defN, onm/dnm) and the
   kicking unit as its own line. Engine 44 filled the rest of the eleven from the club's own men and left a spot
   blank where the roster ran out (four linemen, five drawn), so a man was drawn with no number and no name: the
   first clip of a college game read offN=[...,70,null].
   Every clip of a played game, both footballs, every man counted.
     node test/fb-numbers.js     last line: MATCH or MISMATCH */
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'golden.js'),'utf8');const m={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,m);
const DIST=process.env.DIST||path.join(__dirname,'..','dist');
const FILE={cfb:'football-coach.html',nfl:'football-coach-pro.html'};
function load(lg){
  const f=path.join(DIST,FILE[lg]); const tmp=path.join(require('os').tmpdir(),'fbnum-'+process.pid+'-'+lg+'.html');
  const html=fs.readFileSync(f,'utf8'); const s=html.split('<script>'); const js=s[1].split('</script>');
  js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
  fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
  const api=m.exports.load(tmp); fs.unlinkSync(tmp); api.ev=globalThis.__ev; return api;
}
let bad=0, checks=0; const ok=(c,msg)=>{ checks++; if(!c){bad++;console.log('  FAIL '+msg)} else console.log('  ok   '+msg) };
for(const lg of Object.keys(FILE)){
  const api=load(lg), ev=api.ev;
  ev('window.scrollTo=()=>{}');
  api.newDynasty(ev('NAMES[0]'),5,'T');
  ev('S.watchMode="never"'); for(let i=0;i<2;i++)ev('simAdvance()');
  ev('S.watchMode="all"'); ev('doAdvance()');
  let n=0; while(ev('!!(live&&!live.done)')&&n++<9000) ev('live.ask?answerLive(live.ask.dp.opts[live.ask.dp.opts.length-1][0]):liveTick()');
  /* every clip of the game, and every man in it */
  const r=ev(`(()=>{ const L=live, out={clips:0,men:0,noNo:0,noName:0,st:0,stNo:0,dup:0,threw:0,kinds:{},ex:[]};
      (L.drives||[]).forEach(d=>{ let cs=[]; try{ cs=HL_SPORT.clips(L,d,"all")||[] }catch(e){ out.threw++; return }
        cs.forEach(c=>{ out.clips++; out.kinds[c.kind]=(out.kinds[c.kind]||0)+1;
          [["offN","onm"],["defN","dnm"]].forEach(([a,b])=>{ const seen={}; (c[a]||[]).forEach((v,i)=>{ out.men++;
            if(v==null){ out.noNo++; if(out.ex.length<4)out.ex.push(a+"["+i+"] has no number ("+c.kind+")") }
            else { if(seen[v]){ out.dup++; if(out.ex.length<4)out.ex.push("two men of number "+v+" in "+a+" ("+c.kind+")") } seen[v]=1 }
            if(!(c[b]||[])[i]){ out.noName++; if(out.ex.length<4)out.ex.push(b+"["+i+"] has no name ("+c.kind+")") } }) });
          if(c.st){ const line=[c.st.k,c.st.h].concat(c.st.line||[]); line.forEach((v,i)=>{ out.st++;
            if(v==null){ out.stNo++; if(out.ex.length<4)out.ex.push("the kicking unit's man "+i+" has no number ("+c.kind+")") } }) } }) });
      out.done=!!(L&&L.done); return out })()`);
  console.log(`  ${lg}: the game ran to the end ${r.done}, clips by kind ${JSON.stringify(r.kinds)}, clips() threw on ${r.threw} drives`);
  ok(r.done&&!r.threw,`${lg}: the game played out and every drive gave up its clips`);
  ok(r.clips>5,`${lg}: ${r.clips} clips drawn from the game`);
  ok(r.men>100,`${lg}: ${r.men} men drawn on the field`);
  ok(!r.noNo,`${lg}: ${r.noNo} of ${r.men} men drawn with no number${r.ex.length?' ['+r.ex.join('; ')+']':''}`);
  ok(!r.noName,`${lg}: ${r.noName} of ${r.men} men drawn with no name`);
  ok(r.st>0&&!r.stNo,`${lg}: the kicking unit, ${r.st} men, ${r.stNo} with no number (defensive: its padding never ran short here on either build)`);
  ok(!r.dup,`${lg}: ${r.dup} men sharing a number with a team-mate in the same clip${r.ex.length?' ['+r.ex.join('; ')+']':''}`);
}
console.log(`${bad?'MISMATCH':'MATCH'} every man on the field has a number and a name: ${checks} checks, ${bad} failed`);
process.exit(bad?1:0);
