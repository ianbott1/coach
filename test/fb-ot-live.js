/* A watched football game that goes to overtime: every row of its drive chart for an overtime drive says OT, never
   Q5 (live builds up to round 180 said Q5). Reads the page as drawn at the end of the game. */
const fs=require('fs'),path=require('path'),os=require('os');
const src=fs.readFileSync(path.join(__dirname,'golden.js'),'utf8');const m={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,m);
const DIST=path.resolve(process.argv[2]||process.env.DIST||path.join(__dirname,'..','dist')); let bad=0;
for(const [pg,tm] of [['football-coach','Alabama'],['football-coach-pro','Dallas']]){
 const s=fs.readFileSync(path.join(DIST,pg+'.html'),'utf8').split('<script>'), js=s[1].split('</script>');
 js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
 const t=path.join(os.tmpdir(),'fbot-'+process.pid+'.html'); fs.writeFileSync(t,s[0]+'<script>'+js.join('</script>')); m.exports.load(t); fs.unlinkSync(t); const ev=globalThis.__ev;
 let watched=0,ot=0,rows=0,q5=0,lab=0;
 for(let sd=1;sd<60&&ot<3;sd++){ ev(`newDynasty(${JSON.stringify(tm)},${sd},"T"); S.watchMode="always"`);
  for(let i=0;i<16&&ot<3;i++){ ev('try{doAdvance()}catch(e){}'); if(!ev('!!live'))continue; watched++;
   /* let the match run on by itself, a drive at a time, and read the page each time an overtime drive is on it */
   let was=0;
   for(let k=0;k<400&&ev('!!(live&&!live.done)');k++){ ev('if(live.ask)answerLive(live.ask.dp.opts[0][0]); else { if(live.timer){ clearTimeout(live.timer); live.timer=null } liveTick() }');
    const n=ev('live&&!live.ask?liveShown().filter(d=>d.q>=5).length:0'); if(!n||n===was)continue; if(!was)ot++; was=n; rows+=n;
    ev('render()'); const h=ev('document.getElementById("app").innerHTML'); q5+=(h.match(/class="pq">Q5/g)||[]).length; lab+=(h.match(/class="pq">OT/g)||[]).length }
   ev('live=null') } }
 const ok=ot>0&&q5===0&&lab===rows; if(!ok)bad++;
 console.log((ok?'ok   ':'FAIL ')+pg+': '+watched+' watched, '+ot+' to overtime, '+rows+' overtime rows drawn, "OT" '+lab+', "Q5" '+q5) }
console.log(bad?'MISMATCH '+bad:'MATCH');
process.exit(bad?1:0);
