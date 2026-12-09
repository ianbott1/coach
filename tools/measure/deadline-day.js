/* The day itself. The sim now stops on the last day the market is open; this asks what the player is actually
   shown when it does. Walks each of the five leagues with a deadline to its stop, then reads the home screen
   for the day's three surfaces: the reminder card, an offer, and the league's own deals.
   A league that never reaches its stop FAILs rather than passing on nothing.
     DIST=dist/site node tools/measure/deadline-day.js */
const fs=require('fs'),path=require('path'),os=require('os');
const R=path.join(__dirname,'..','..');
const src=fs.readFileSync(path.join(R,'test','golden.js'),'utf8');const M={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,M);
const DIST=process.env.DIST?path.resolve(process.env.DIST):path.join(R,'dist');
function load(file){ const f=path.join(DIST,file), tmp=path.join(os.tmpdir(),'dd-'+process.pid+'-'+file);
  const s=fs.readFileSync(f,'utf8').split('<script>'); const js=s[1].split('</script>');
  js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
  fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
  const api=M.exports.load(tmp); fs.unlinkSync(tmp); api.ev=globalThis.__ev; return api }
let bad=0; const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++};
const GAMES=[['football-coach-pro.html','Detroit',3],['basketball-coach-pro.html','Boston',11],
  ['hockey-coach-pro.html','Boston',4],['baseball-coach-pro.html','Boston',21],['soccer-coach.html','Arsenal',9]];
(async()=>{
  for(const [file,team,seed] of GAMES){
    const api=load(file), ev=api.ev; ev('window.scrollTo=()=>{}');
    api.newDynasty(team,seed,'T'); ev('S.watchMode="never"; S.guide=false');
    let stopped=false, guard=0;
    while(guard++<40&&!stopped){
      const r=ev(`(()=>{ const T=simTargets(); const end=T[T.length-1];
        if(!end||SEA.phase!=="week")return {done:true}; simRun(end.to);
        return {why:(flash&&flash.why)||null,done:SEA.phase!=="week"} })()`);
      if(!r||r.done)break;
      if(r.why==='deadline')stopped=true;
    }
    if(!stopped){ ok(false,`${file.padEnd(26)} never reached its deadline stop`); continue }
    /* what the player is looking at, the moment the sim hands the day back */
    const seen=ev(`(()=>{ const out={};
      try{ out.reminder=(typeof tdReminder==="function"?tdReminder():"").length>0 }catch(e){ out.reminder="ERR" }
      try{ out.offer=(typeof tdOfferCard==="function"?tdOfferCard():"").length>0 }catch(e){ out.offer="ERR" }
      try{ out.league=(typeof cpuTradesHTML==="function"?cpuTradesHTML():"").length>0 }catch(e){ out.league="ERR" }
      try{ out.openLine=(typeof tdState==="function"?(tdState().why||""):"") }catch(e){ out.openLine="ERR" }
      try{ out.open=(typeof tdState==="function"?!!tdState().open:null) }catch(e){ out.open="ERR" }
      return out })()`)||{};
    /* advisor: length>0 on the stop day says nothing about the card's words on the two steps before it, where
       the first cut printed "shuts after this" over a body reading "Two weeks to go". Read the words at every
       step the card draws, and require the label and the body to agree about how long is left. */
    const words=ev(`(()=>{ const out=[]; const last=tdLastOpen();
      for(let k=0;k<4;k++){ const st=last-k; if(st<0)break;
        const was=SEA.step; SEA.step=st;
        let t=""; try{ t=(typeof tdReminder==="function"?tdReminder():"").replace(/<[^>]*>/g," ").replace(/\\s+/g," ").trim() }catch(e){ t="ERR" }
        SEA.step=was; if(t)out.push({left:last-st,t:t}) } return out })()`)||[];
    let clash=0;
    words.forEach(w=>{ const saysLast=/last day|shuts after this|last week to make/i.test(w.t);
      const saysMore=/more match|weeks to go|One more week|days to go/i.test(w.t);
      if(saysLast&&saysMore)clash++;
      if(w.left===0&&!saysLast)clash++;
      if(w.left>0&&saysLast)clash++;
      console.log(`      ${w.left} step(s) out: "${w.t.slice(0,96)}"`) });
    ok(clash===0, `${file.padEnd(26)} the card agrees with itself at every step it draws (${words.length} read, ${clash} clash)`);
    /* 0 read is a pass on nothing, which this project has been bitten by: require the card, except in the one
       league that hands the subject to its own front office, and make that league prove it has done so. */
    const own=ev('!!(LEAGUE.trade&&LEAGUE.trade.on&&LEAGUE.trade.on())');
    if(own)ok(words.length===0, `${file.padEnd(26)} draws no shared card, having its own front office (trade.on)`);
    else ok(words.length>0, `${file.padEnd(26)} actually drew the card (${words.length} step(s))`);
    const says=[seen.reminder&&'reminder',seen.offer&&'an offer',seen.league&&"the league's deals"].filter(Boolean);
    console.log(`  ${file.padEnd(26)} market open: ${seen.open} | shows: ${says.length?says.join(', '):'NOTHING'} | "${String(seen.openLine).slice(0,46)}"`);
    ok(says.length>0, `${file.padEnd(26)} the day it hands you shows something about the deadline`);
  }
  console.log(bad?`MISMATCH ${bad} check(s) failed`:'MATCH all checks');
  process.exit(bad?1:0);
})();
