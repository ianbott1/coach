/* Engine 55 (round 156): pro football's FINISH runs on a real clock, and the cards that exist quote it rather than
   counting possessions. Four counted groups. It FAILS on the published build, which has no clock at all, and a
   group that never runs is itself a failure (this repo's own rule).
   NOTE: the timeout CARD was built in this round and withdrawn, because paired by seed it was a best button (36
   games to 4). 50_drives.js records why and what was measured. This file tests the clock, not a decision. */
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'golden.js'),'utf8');const m={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,m);
const DIST=process.env.DIST||path.join(__dirname,'..','dist');
const html=fs.readFileSync(path.join(DIST,'football-coach-pro.html'),'utf8');
const s=html.split('<script>'); const js=s[1].split('</script>');
js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
const tmp=path.join(require('os').tmpdir(),'fbclk-'+process.pid+'.html'); fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
m.exports.load(tmp); fs.unlinkSync(tmp); const ev=globalThis.__ev;
ev('newDynasty("Dallas",5,"T")');

const G={finish:0, falling:0, replay:0, words:0}; let bad=0;
const fail=(g,msg)=>{ console.log('MISMATCH ['+g+'] '+msg); bad++ };

const r=JSON.parse(ev(`(function(){
  function play(sd){
    const rng=new RNG(1000+sd*7919);
    let G; try{ G=makeLiveGame(rng,1500,1500,"balanced","balanced",{home:true,away:false},null,null) }catch(e){ return null }
    if(!G||!G.next)return null;
    let guard=0,last=null,said=[];
    while(guard++<90){
      let r; try{ r=G.next() }catch(e){ break }
      if(!r)break; last=r;
      if(r.ask&&r.ask.b&&/[0-9]:[0-9][0-9] left\\./.test(String(r.ask.b)))said.push(String(r.ask.b).match(/[0-9]+:[0-9][0-9] left\\./)[0]);
      if(r.ask&&r.ask.b&&/Possessions left/.test(String(r.ask.b)))said.push("POSSESSIONS");
      if(r.done||r.final)break;
    }
    if(!last||last.h==null)return null;
    const ds=(last.drives)||[];
    /* every drive carries a duration now that the ledger records one, so the FINISH's drives are the ones that
       really spent the live clock: those carry both sides' timeouts. */
    return {timed:ds.filter(d=>d.toH!=null).map(d=>({took:d.secs,left:d.left})), said:said,
      sig:ds.map(d=>[d.kind,d.pts,d.secs==null?'-':d.secs].join(':')).join('|'), score:last.h+'-'+last.a};
  }
  const out=[];
  for(let sd=1; sd<=140 && out.length<8; sd++){
    const a=play(sd); if(!a||!a.timed.length)continue;
    out.push({seed:sd, a:a, again:play(sd)});
  }
  return JSON.stringify(out) })()`));

/* engine 60.5 (round 183): the whole game is on the clock, so every possession is timed and together they are sixty minutes */
const WHOLE=ev('typeof fbFinV==="function"&&fbFinV()');
if(!r.length)fail('finish','no pro game in 140 produced a timed finish: the clock is not running');
r.forEach(c=>{
  G.finish++;
  if(WHOLE){ const T=c.a.timed, sum=T.reduce((t,d)=>t+d.took,0);
    if(sum!==3600||T[T.length-1].left!==0)fail('finish','seed '+c.seed+': the possessions add up to '+sum+' seconds and the last leaves '+T[T.length-1].left);
    let at=3600; T.forEach(d=>{ if(d.took<0||d.took>720||at-d.took!==d.left)fail('finish','seed '+c.seed+': '+at+' less '+d.took+' is not '+d.left); at=d.left }) }
  else if(c.a.timed.length<2||c.a.timed.length>8)
    fail('finish','seed '+c.seed+': '+c.a.timed.length+' timed drives, which is not a finish');
  if(!WHOLE&&!c.a.timed.every(d=>d.took>=18&&d.took<=320))
    fail('finish','seed '+c.seed+': a drive spent '+JSON.stringify(c.a.timed));
  G.falling++;
  let prev=null, ok=true;
  c.a.timed.forEach(d=>{ if(prev!=null&&d.left>prev)ok=false; prev=d.left });
  if(!ok)fail('falling','seed '+c.seed+': the clock went UP: '+JSON.stringify(c.a.timed));
  G.replay++;
  if(!c.again||c.again.sig!==c.a.sig||c.again.score!==c.a.score)
    fail('replay','seed '+c.seed+': the same game played twice gave a different finish');
  /* the wording: where a late card speaks, it must quote the clock and never count possessions */
  if(c.a.said.length){ G.words++;
    if(c.a.said.indexOf("POSSESSIONS")>=0)
      fail('words','seed '+c.seed+': a card still counts possessions while the game has a clock'); }
});
if(!G.words)fail('words','no late card spoke in any game measured, so the wording is untested');
Object.keys(G).forEach(k=>{ if(!G[k])fail(k,'this group never ran, so it proves nothing') });
console.log((bad?'MISMATCH ':'MATCH ')+JSON.stringify(G)+' games='+r.length);
process.exit(bad?1:0);
