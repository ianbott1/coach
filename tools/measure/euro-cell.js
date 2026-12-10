/* One cell of the European calibration grid, so the grid can be sharded across processes.
   MODE=engine  -> the match engine's own W/D/L and goals at GAP (this is the target: the engine IS the game)
   MODE=dice    -> the dice at GAP with EURO_TILT overridden to TILT
   Prints one JSON line. Small footprint: a headless match, no golden, so these can run 8-10 at a time. */
const fs=require('fs'),path=require('path'),os=require('os');
const R='/Users/ianbott/football-coach-new';
const src=fs.readFileSync(path.join(R,'test','golden.js'),'utf8');const M={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,M);
const f=path.join(path.resolve(process.env.DIST||path.join(R,'dist')),'soccer-coach.html');
const tmp=path.join(os.tmpdir(),'cell-'+process.pid+'-'+Math.random()+'.html');
const s=fs.readFileSync(f,'utf8').split('<script>'); const js=s[1].split('</script>');
js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
const api=M.exports.load(tmp); fs.unlinkSync(tmp); const ev=globalThis.__ev;
ev('window.scrollTo=()=>{}'); api.newDynasty('Arsenal',5,'T');
const MODE=process.env.MODE, GAP=Number(process.env.GAP||0), TILT=Number(process.env.TILT||0.35);
const N=Number(process.env.N||400), SEED0=Number(process.env.SEED0||1), BASE=1800;
/* HFA: the real game adds LEAGUE.tuning.hfa (120 in soccer) to the HOME strength in matchupElo, OUTSIDE the
   engine, while the dice carry their home advantage INSIDE (EURO_XG_H 1.37 v EURO_XG_A 1.14). Comparing the two
   without it made the gap-0 row read 30.2% engine against 41.9% dice and pushed the tilt fit to absorb a
   constant offset that is not the tilt's job. SWAP=1 puts the stronger side away, to test the engine's own
   symmetry at a neutral venue, which is what a European final is. */
const HFA=Number(process.env.HFA||0), SWAP=process.env.SWAP==='1';
let W=0,D=0,L=0,gf=0,ga=0,err=0;
for(let i=0;i<N;i++){
  const sd=SEED0+i*31+GAP*7;
  let r=null;
  try{
    if(MODE==='engine'){
      r=JSON.parse(ev(`JSON.stringify((()=>{
        const e=makeLiveGame(new RNG(${sd}),${SWAP?BASE:BASE+GAP+HFA},${SWAP?BASE+GAP+HFA:BASE},'balanced','balanced',true);
        let k=0; while(k++<800){ const q=e.next(); if(q.done)break; if(q.ask)e.reply(q.ask.opts?q.ask.opts[0]:0) }
        const d=e.drives||[], last=d.length?d[d.length-1]:null;
        return {h:(last&&last.sh)||0,a:(last&&last.sa)||0} })())`));
    } else {
      r=JSON.parse(ev(`JSON.stringify((()=>{ const rng=new RNG(${sd});
        const d=(${GAP})/400, m=Math.pow(10,d*${TILT});
        let h=EURO_XG_H*m, a=EURO_XG_A/m;
        const k=(EURO_XG_H+EURO_XG_A)/(h+a); h*=k; a*=k;
        const t=1+(rng.f()*2-1)*EURO_TEMPO; h*=t; a*=t;
        const pois=(Lm)=>{ let x=Math.exp(-Lm),p=x,c=x,n=0,u=rng.f();
          while(u>c&&n<EURO_GMAX){ n++; p*=Lm/n; c+=p } return n };
        return {h:pois(h),a:pois(a)} })())`));
    }
  }catch(e){ err++; continue }           /* counted, never swallowed silently */
  gf+=r.h; ga+=r.a; if(r.h>r.a)W++; else if(r.h===r.a)D++; else L++;
}
const n=W+D+L;
console.log(JSON.stringify({mode:MODE,gap:GAP,tilt:TILT,hfa:HFA,swap:SWAP,n:n,errors:err,
  w:n?W/n:null,d:n?D/n:null,l:n?L/n:null,gf:n?gf/n:null,ga:n?ga/n:null}));
if(err||!n){ process.exit(1) }
