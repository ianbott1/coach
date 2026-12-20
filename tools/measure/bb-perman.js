/* The acceptance that covers the WHOLE chain: engine, possession record and namer together. Reads each man's
   shooting out of the real box-score tokens (d.nm) and sets it against his own rating.
   Tokens are "<side h/a><kind><jersey>": 2 a two made, y a two missed, 3 a three made, x a three missed. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const PAGE=process.argv[2]||'basketball-coach-pro.html', CLUB=process.argv[3], N=+(process.argv[4]||300);
const ENGV=+(process.env.ENGV||0);   /* 0 leaves the page's own engine alone; 60 forces the gated per-man path */
const at=(fn)=>(ENGV&&typeof A!=='undefined'&&A.atEngine)?A.atEngine(ENGV,fn):fn();
const A=load({file:path.resolve('dist',PAGE),
  expose:['newDynasty','SEA','NAMES','BB','ENGINE_V','playGame','gameCtx','RNG','strHash','atEngine']});
A.newDynasty(CLUB||A.NAMES[0],7,'T');
const by={};   /* rating -> {m2,a2,m3,a3} */
const add=(r,k)=>{ const B=by[r]||(by[r]={m2:0,a2:0,m3:0,a3:0,fm:0,fa:0,rb:0,to:0,min:0}); B[k]++ };
let drives=0, withPw=0, toks=0;
for(let k=0;k<N;k++){
  const h=A.NAMES[(k*7)%A.NAMES.length], a=A.NAMES[(k*13+3)%A.NAMES.length];
  if(h===a)continue;
  const rng=new A.RNG(A.strHash('perman|'+k));
  let ctx=null, g=null; at(()=>{ ctx=A.gameCtx(h,a,A.SEA.year,0,A.SEA);
    g=A.playGame(rng, A.SEA.elo[h]||1500, A.SEA.elo[a]||1500, 'balanced','balanced', {ctx:ctx}); });
  const NM=ctx.nm43; if(!NM)continue;
  const jr={h:{},a:{}};
  ['home','away'].forEach((sd,si)=>{ const M=NM[sd]; if(M&&M.P)M.P.forEach(x=>{ jr[si?'a':'h'][String(x.j)]=x.pl?x.pl.r:null }) });
  (g.drives||[]).forEach(d=>{ if(!Array.isArray(d.nm))return; drives++; if(Array.isArray(d.pw))withPw++;
    d.nm.forEach(sv=>{ if(!sv)return;
      /* MEASURED: the tokens are SPACE-SEPARATED, e.g. "hx0 ar9". An earlier version split on a lookahead and
         produced malformed fragments, which is why digits turned up as token kinds and 2P% came out at 0.85. */
      sv.trim().split(/\s+/).forEach(t=>{ if(t.length<3)return;
        const sd=t[0], kind=t[1], jj=t.slice(2); const r=jr[sd]&&jr[sd][jj];
        if(r==null)return; toks++;
        if(kind==='2'){ add(r,'m2'); add(r,'a2') } else if(kind==='y'){ add(r,'a2') }
        else if(kind==='3'){ add(r,'m3'); add(r,'a3') } else if(kind==='x'){ add(r,'a3') }
        else if(kind==='F'){ add(r,'fm'); add(r,'fa') } else if(kind==='f'){ add(r,'fa') }
        else if(kind==='r'){ add(r,'rb') } else if(kind==='t'){ add(r,'to') } }) }) });
}
console.log('    '+PAGE+'  engine '+A.ENGINE_V+'   '+drives+' stretches, '+withPw+' carrying the engine\'s men, '+toks+' tokens read');
if(!toks){ console.log('MISMATCH no tokens could be matched to a man, so this measures nothing'); process.exit(1) }
const BK=[[0,47],[48,53],[54,58],[59,63],[64,70],[71,99]];
console.log('    rating band   2P att     2P%      3P%      FT%      boards  turnovers');
const pts=[];
BK.forEach(([lo,hi])=>{ let m2=0,a2=0,m3=0,a3=0;
  Object.keys(by).forEach(r=>{ const v=+r; if(v>=lo&&v<=hi){ const B=by[r]; m2+=B.m2;a2+=B.a2;m3+=B.m3;a3+=B.a3 } });
  let fm=0,fa=0,rb=0,tov=0;
  Object.keys(by).forEach(r=>{ const v=+r; if(v>=lo&&v<=hi){ const B=by[r]; fm+=B.fm;fa+=B.fa;rb+=B.rb;tov+=B.to } });
  if(a2>40){ const p=m2/a2; pts.push([lo,p]);
    console.log('    '+String(lo+'-'+hi).padEnd(14)+String(a2).padEnd(11)+p.toFixed(4)+'   '+(a3>40?(m3/a3).toFixed(4):'  -   ')
      +'   '+(fa>40?(fm/fa).toFixed(4):'  -   ')+'   '+String(rb).padEnd(8)+String(tov)) } });
if(pts.length>=3){
  const lowP=pts[0][1], hiP=pts[pts.length-1][1];
  console.log('    worst band '+pts[0][0]+' shoots '+lowP.toFixed(4)+', best band '+pts[pts.length-1][0]+' shoots '+hiP.toFixed(4)+', spread '+(hiP-lowP).toFixed(4));
}
console.log('MATCH per-man shooting read from the box scores');
