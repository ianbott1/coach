/* CALIBRATE THE EUROPEAN DICE AGAINST THE MATCH ENGINE ITSELF.
   Build 1 wants the user's own European tie played live. euro-strength.js measured that the dice and the match
   engine disagree badly at wide Elo gaps: v Sabah the dice gave 36W 4D 0L conceding 0.13, the engine 26W 10D 4L
   conceding 0.85 (N=40). That collides with Ian's rule that a player who sims is not punished, because the
   user's watched tie would be harder than the same tie simmed by a computer manager.
   The dice are the thing to move: the match engine is the game, is calibrated, and is what a player sees.
   EURO_TILT (88_euro.js:252, today 0.35) is the one parameter that sets how far an Elo gap tilts the scoreline.
   So sweep it, and pick the value whose win/draw/loss and goals best match the engine across the gap range. */
const fs=require('fs'),path=require('path'),os=require('os');
const R='/Users/ianbott/football-coach-new';
const src=fs.readFileSync(path.join(R,'test','golden.js'),'utf8');const M={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,M);
const f=path.join(path.resolve(process.env.DIST||path.join(R,'dist')),'soccer-coach.html');
const tmp=path.join(os.tmpdir(),'ec-'+process.pid+'.html');
const s=fs.readFileSync(f,'utf8').split('<script>'); const js=s[1].split('</script>');
js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
const api=M.exports.load(tmp); fs.unlinkSync(tmp); const ev=globalThis.__ev;
ev('window.scrollTo=()=>{}'); api.newDynasty('Arsenal',5,'T');
const N=Number(process.env.N||50);
const GAPS=[0,100,200,300,400,500];
const BASE=1800;                     /* both scales sit here: English Elo mean 1787, talent.eff mean 1735 */

/* the TARGET: what the match engine does at each gap (it is the game, so it defines the truth) */
function engine(gap){ let W=0,D=0,L=0,gf=0,ga=0;
  for(let i=0;i<N;i++){ const r=JSON.parse(ev(`JSON.stringify((()=>{
    const e=makeLiveGame(new RNG(${7000+i*13+gap}),${BASE+gap},${BASE},'balanced','balanced',true);
    let k=0; while(k++<800){ const q=e.next(); if(q.done)break; if(q.ask)e.reply(q.ask.opts?q.ask.opts[0]:0) }
    const d=e.drives||[], last=d.length?d[d.length-1]:null;
    return {h:(last&&last.sh)||0,a:(last&&last.sa)||0} })())`));
    gf+=r.h; ga+=r.a; if(r.h>r.a)W++; else if(r.h===r.a)D++; else L++ }
  return {w:W/N,d:D/N,l:L/N,gf:gf/N,ga:ga/N} }

/* the dice at a given tilt, driven through the page's own euroScore with EURO_TILT overridden */
function dice(gap,tilt){ let W=0,D=0,L=0,gf=0,ga=0;
  for(let i=0;i<N;i++){ const r=JSON.parse(ev(`JSON.stringify((()=>{
    const rng=new RNG(${9000+i*17+gap});
    const d=(${BASE+gap}-${BASE})/400, m=Math.pow(10,d*${tilt});
    let h=EURO_XG_H*m, a=EURO_XG_A/m;
    const k=(EURO_XG_H+EURO_XG_A)/(h+a); h*=k; a*=k;
    const t=1+(rng.f()*2-1)*EURO_TEMPO; h*=t; a*=t;
    const pois=(L)=>{ let x=Math.exp(-L),p=x,c=x,n=0,u=rng.f();
      while(u>c&&n<EURO_GMAX){ n++; p*=L/n; c+=p } return n };
    return {h:pois(h),a:pois(a)} })())`));
    gf+=r.h; ga+=r.a; if(r.h>r.a)W++; else if(r.h===r.a)D++; else L++ }
  return {w:W/N,d:D/N,l:L/N,gf:gf/N,ga:ga/N} }

console.log(`  the match engine's own curve (N=${N} a gap), which is the target:`);
const tgt={};
GAPS.forEach(g=>{ tgt[g]=engine(g); const t=tgt[g];
  console.log(`    gap ${String(g).padStart(3)}:  ${(t.w*100).toFixed(0)}% W  ${(t.d*100).toFixed(0)}% D  ${(t.l*100).toFixed(0)}% L   goals ${t.gf.toFixed(2)}-${t.ga.toFixed(2)}`) });
console.log(`  the dice at each tilt, scored against that curve (lower is better):`);
let best=null;
[0.12,0.16,0.20,0.25,0.30,0.35].forEach(tilt=>{
  let err=0, parts=[];
  GAPS.forEach(g=>{ const d=dice(g,tilt), t=tgt[g];
    err+=Math.abs(d.w-t.w)+Math.abs(d.l-t.l)+0.3*Math.abs(d.gf-t.gf)+0.3*Math.abs(d.ga-t.ga);
    parts.push(`${(d.w*100).toFixed(0)}/${(d.d*100).toFixed(0)}/${(d.l*100).toFixed(0)}`) });
  const tag=(tilt===0.35)?"  <- today":"";
  console.log(`    tilt ${tilt.toFixed(2)}  error ${err.toFixed(3)}   W/D/L by gap ${parts.join(" ")}${tag}`);
  if(!best||err<best.err)best={tilt:tilt,err:err} });
console.log(`  BEST FIT tilt ${best.tilt.toFixed(2)} (today 0.35, error ${best.err.toFixed(3)})`);
console.log(best.tilt===0.35?`MATCH today's tilt already fits the engine best`:`MISMATCH today's 0.35 is not the best fit; ${best.tilt.toFixed(2)} is`);
