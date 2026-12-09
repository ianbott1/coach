/* How many midweek nights does soccer actually have free? A European competition can only use a step that is not
   already a two-part step (an FA Cup week) and not the day the transfer window shuts, since SEA.half is a single
   boolean and deadline day must stay whole. Counted from the season the game really builds, for a top-flight club. */
const fs=require('fs'),path=require('path'),os=require('os');
const R='/Users/ianbott/football-coach-new';
const src=fs.readFileSync(path.join(R,'test','golden.js'),'utf8');const M={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,M);
const DIST=process.env.DIST?path.resolve(process.env.DIST):path.join(R,'dist');
function load(file){ const f=path.join(DIST,file), tmp=path.join(os.tmpdir(),'cal-'+process.pid+'-'+file);
  const s=fs.readFileSync(f,'utf8').split('<script>'); const js=s[1].split('</script>');
  js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
  fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
  const api=M.exports.load(tmp); fs.unlinkSync(tmp); api.ev=globalThis.__ev; return api }
const api=load('soccer-coach.html'), ev=api.ev; ev('window.scrollTo=()=>{}');
api.newDynasty('Arsenal',9,'T'); ev('S.watchMode="never"; S.guide=false');
const out=ev(`(()=>{
  const W=LEAGUE.weeks, cupW=CUP_ROUNDS.map(r=>r.week), last=tdLastOpen();
  const mine=[], free=[];
  for(let w=0;w<W;w++){
    const g=(SEA.gamesFor?SEA.gamesFor(S.myTeam,w):SEA.sched.filter(x=>x.week===w&&(x.home===S.myTeam||x.away===S.myTeam)));
    const n=g.length;
    mine.push(n);
    const taken=cupW.indexOf(w)>=0, isDeadline=(w===last);
    if(!taken&&!isDeadline&&n>0)free.push(w);
  }
  return {weeks:W, cupWeeks:cupW, deadlineStep:last, myMatchSteps:mine.filter(n=>n>0).length,
    twoMatchSteps:mine.filter(n=>n>1).length, freeSteps:free.length,
    totalClubs:(typeof NAMES!=="undefined"?NAMES.length:-1),
    topFlight:(typeof NAMES!=="undefined"?NAMES.filter(t=>DIVS[CONF[t]].tier===1).length:-1)}
})()`);
console.log(JSON.stringify(out,null,1));
