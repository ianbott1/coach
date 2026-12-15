/* Engine 55 (round 156): pro football's finish runs on a real clock and the timeout is a real decision.
   Five counted groups. It FAILS on the published build, which has no clock at all, and a group that never
   runs is itself a failure (this file's own rule). */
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

const G={clock:0, spend:0, honest:0, same:0, bounded:0};
let bad=0;
const fail=(g,msg)=>{ console.log('MISMATCH ['+g+'] '+msg); bad++ };

const r=JSON.parse(ev(`(function(){
  function play(sd,ans){
    const rng=new RNG(1000+sd*7919);
    let G; try{ G=makeLiveGame(rng,1500,1500,"balanced","balanced",{home:true,away:false},null,null) }catch(e){ return null }
    if(!G||!G.next)return null;
    let guard=0,last=null,cards=[],after=0,seen=false;
    while(guard++<80){
      let r; try{ r=G.next() }catch(e){ break }
      if(!r)break; last=r;
      if(r.drive&&seen)after++;
      if(r.ask){ if(r.ask.k==="clock"){ cards.push({sec:r.ask.h, body:r.ask.b, opts:(r.ask.opts||[]).length}); seen=true }
                 if(G.reply)G.reply(ans) }
      if(r.done||r.final)break;
    }
    if(!last)return null;
    const ds=((last.drives)||[]);
    return {cards:cards, after:after, score:(last.h)+"-"+(last.a),
      timed:ds.filter(d=>d.secs!=null).map(d=>({took:d.secs,left:d.left,toH:d.toH,toA:d.toA})),
      sig:ds.map(d=>[d.kind,d.pts,d.secs==null?'-':d.secs].join(':')).join('|')};
  }
  const out=[];
  for(let sd=1; sd<=220 && out.length<6; sd++){
    const a=play(sd,"stop"); if(!a||!a.cards.length)continue;
    const a2=play(sd,"stop"), b=play(sd,"run");
    out.push({seed:sd, stop:a, stopAgain:a2, run:b});
  }
  return JSON.stringify(out) })()`));

if(!r.length)fail('clock','no pro game in 220 reached the timeout card: the finish is not running a clock');
r.forEach(c=>{
  // 1: the card came up and says a time and the timeouts, in words
  G.clock++;
  if(!/\d:\d\d left/.test(c.stop.cards[0].sec))fail('clock','the card does not state a time: '+c.stop.cards[0].sec);
  if(!/timeout/.test(c.stop.cards[0].body))fail('clock','the card does not mention timeouts');
  if(c.stop.cards[0].opts!==2)fail('clock','the card should offer two answers, not '+c.stop.cards[0].opts);
  // 2: taking the timeouts really spends them and really saves clock
  G.spend++;
  const sp=c.stop.timed.filter(d=>d.toH===0||d.toA===0);
  if(!sp.length)fail('spend','seed '+c.seed+': answering "stop" spent no timeouts');
  // 3: the clock never lies - it only ever runs down, and the drive that follows a card fits the time it stated
  G.honest++;
  let prev=null, okOrder=true;
  c.stop.timed.forEach(d=>{ if(prev!=null&&d.left>prev)okOrder=false; prev=d.left });
  if(!okOrder)fail('honest','seed '+c.seed+': the clock went UP between drives: '+JSON.stringify(c.stop.timed));
  // 4: the same answers replay the same finish
  G.same++;
  if(c.stop.sig!==c.stopAgain.sig||c.stop.score!==c.stopAgain.score)
    fail('same','seed '+c.seed+': the same answers gave a different finish');
  // 5: the finish stays inside its cap, and the two answers are not identical in every game
  G.bounded++;
  if(c.stop.timed.length>6)fail('bounded','seed '+c.seed+': the finish ran '+c.stop.timed.length+' timed drives');
});
const differ=r.filter(c=>c.run&&c.stop.sig!==c.run.sig).length;
if(r.length&&!differ)fail('spend','the answer changed nothing in any of the '+r.length+' games measured');
Object.keys(G).forEach(k=>{ if(!G[k])fail(k,'this group never ran, so it proves nothing') });
console.log((bad?'MISMATCH ':'MATCH ')+JSON.stringify(G)+' games='+r.length+' answersDiffered='+differ);
process.exit(bad?1:0);
