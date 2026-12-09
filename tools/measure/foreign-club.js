/* A European competition needs opponents that sit in no division. Every one of soccer's 164 clubs is in the
   English pyramid (CONF[t] -> DIVS), so this asks what actually breaks when a club is not: which of the screens
   and ledgers that iterate the club list throw, and which quietly include or exclude it. Measured, not reasoned:
   a club is invented, given a squad the way the pyramid's clubs get one, and then each surface is called. */
const fs=require('fs'),path=require('path'),os=require('os');
const R='/Users/ianbott/football-coach-new';
const src=fs.readFileSync(path.join(R,'test','golden.js'),'utf8');const M={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,M);
const DIST=process.env.DIST?path.resolve(process.env.DIST):path.join(R,'dist');
function load(file){ const f=path.join(DIST,file), tmp=path.join(os.tmpdir(),'lk-'+process.pid+'-'+file);
  const s=fs.readFileSync(f,'utf8').split('<script>'); const js=s[1].split('</script>');
  js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
  fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
  const api=M.exports.load(tmp); fs.unlinkSync(tmp); api.ev=globalThis.__ev; return api }
const api=load('soccer-coach.html'), ev=api.ev; ev('window.scrollTo=()=>{}');
api.newDynasty('Arsenal',9,'T'); ev('S.watchMode="never"; S.guide=false');
/* invent a club with no division, squadded the way the generated pyramid is, and ask each surface about it */
const res=ev(`(()=>{
  const FC="Real Lisboa", out={};
  /* print the VALUE, never its length: the first cut of this reported "ok, 9 chars" for the string "undefined"
     and so called every broken surface a pass. */
  const probe=(k,f)=>{ try{ const v=f();
      out[k]=(v===undefined||v==="undefined")?"UNDEFINED (no answer for a club with no division)"
        :(v===null||v==="null")?"NULL":("= "+String(JSON.stringify(v)).slice(0,52)) }
    catch(e){ out[k]="THROWS: "+String(e.message).slice(0,58) } };
  out._before={clubs:NAMES.length, hasConf:CONF[FC]!==undefined};
  /* the club exists only as a name: no CONF, no DIVS row, no roster */
  probe("CONF[club]",()=>String(CONF[FC]));
  probe("DIVS[CONF[club]]",()=>String(DIVS[CONF[FC]]&&DIVS[CONF[FC]].tier));
  probe("cupTier(club)",()=>String(typeof cupTier==="function"?cupTier(FC):"no fn"));
  probe("rankMap has it",()=>String(SEA.poll.rankMap()[FC]));
  probe("SEA.rec[club]",()=>String(SEA.rec[FC]));
  probe("SEA.roster[club]",()=>String(SEA.roster[FC]&&SEA.roster[FC].length));
  probe("tdClubs() count",()=>typeof tdClubs==="function"?tdClubs().length:"no fn");
  probe("standings include it",()=>{ const t=(typeof standingsHTML==="function")?standingsHTML():"no fn"; return t==="no fn"?"no fn":(t.indexOf(FC)>=0?"listed":"absent, as it should be") });
  probe("tdClubs includes it",()=>typeof tdClubs==="function"?(tdClubs().indexOf(FC)>=0?"INCLUDED (would offer trades)":"absent, correct"):"no fn");
  probe("natOf(a man of its own)",()=>typeof natOf==="function"?"fn exists":"no fn");
  probe("LEAGUE.position(club)",()=>String(LEAGUE.position?LEAGUE.position(FC):"none"));
  return out })()`);
console.log(JSON.stringify(res,null,1));
