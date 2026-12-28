/* Football's twenty (round 136, engine 44; Ian, Dec 3: about 20 attributes for every position group). Both games.
   - Every group carries 18-22 at engine 44 (engine 43 careers keep the 24's 4-8 a group); each has a name, what it does,
     a band and a role, and folds into a family whose weight in each drive-engine term equals engine 43's.
   - The player page (attrShowP): under 1% of every rostered man's shown attributes read 1, and under 1% read 20.
   - A real man's terms are engine 43's (fbReal44): each of his drive-engine terms within a quarter point (rounding) of the
     same career's on 43, for 99% of the real men REAL_SHAPES shapes.
   - The five best starters at each position read 15+ on average in the three attributes that count most for them, and
     higher there than across all their attributes (a real man's numbers can lean him off his main ones).
     node test/fb-attrs44.js      last line: MATCH or MISMATCH */
const path=require('path');const {load}=require('./harness.js');
let bad=0; const ok=(c,m)=>{ console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++ };
const DIST=process.env.DIST||path.join(__dirname,'..','dist');
const EX=['ENGINE_V','U','SEA','NAMES','POS','ATTRS','attrGrp','attrOf','attrShowP','fbShapeT','newDynasty','FB43_FAM','FB44_FAM','FB_VIS'];
for(const [f,team] of [['football-coach-pro.html','Kansas City'],['football-coach.html','Alabama']]){
  const A=load({file:path.join(DIST,f),expose:EX}); A.newDynasty(team,3,'T');
  ok(A.ENGINE_V>=44,`${f}: a new career is on engine 44 (${A.ENGINE_V})`);
  const W4=A.ATTRS.w44, W3=A.ATTRS.w43, msg=[]; let fams=true, meta=true;
  const term=(F,g,k)=>{ const x=F[k]||k; return x==='vis'?A.FB_VIS[g]:x };
  for(const g in W4){ const n=Object.keys(W4[g]).length; msg.push(`${g} ${n}`); if(n<18||n>22)fams=false;
    const t4={}, t3={}; for(const k in W4[g]){ const t=term(A.FB44_FAM,g,k); t4[t]=(t4[t]||0)+W4[g][k]; for(const m of ['name','desc','band','role'])if(!A.ATTRS[m][k])meta=false }
    for(const k in W3[g]){ const t=term(A.FB43_FAM,g,k); t3[t]=(t3[t]||0)+W3[g][k] }
    if(!W3[g]){ /* a group 43 had no men for (the tight end, 60.7): every weight must reach a term the drive engine reads */ for(const t in t4)if(!Object.keys(W3).some(q=>Object.keys(W3[q]).some(k=>term(A.FB43_FAM,q,k)===t))){ fams=false; msg.push(`${g}.${t} reaches nothing`) } }
    else for(const t of new Set([...Object.keys(t3),...Object.keys(t4)]))if(Math.abs((t4[t]||0)-(t3[t]||0))>1e-9){ fams=false; msg.push(`${g}.${t} ${t4[t]} vs ${t3[t]}`) }
    if(Math.abs(Object.values(W4[g]).reduce((a,b)=>a+b,0)-1)>1e-9)fams=false }
  ok(fams,`${f}: every group 18-22, each drive-engine term weighing what it did on 43 (${msg.join(', ')})`);
  ok(meta,`${f}: every attribute has a name, what it does, a band and a role`);
  let n=0,n1=0,n20=0; const best={};
  A.NAMES.forEach(t=>(A.SEA.roster[t]||[]).forEach((p,i)=>{ if(!p)return; const At=A.attrOf(p); if(!At)return;
    for(const k in At){ const v=A.attrShowP(p,k,At[k]); n++; if(v<=1)n1++; if(v>=20)n20++ }
    if(i<A.POS.length){ const P=A.POS[i].p; (best[P]=best[P]||[]).push(p) } }));
  ok(n1/n<0.01&&n20/n<0.01,`${f}: shown attributes at 1 ${(100*n1/n).toFixed(2)}%, at 20 ${(100*n20/n).toFixed(2)}% (under 1% each, ${n} shown)`);
  const sm=[]; let low=false; for(const P in best){ const L=best[P].sort((x,y)=>y.r-x.r).slice(0,5); let m=0, all=0;
    L.forEach(p=>{ const g=A.attrGrp(p), W=A.ATTRS.w[g], At=A.attrOf(p), K=Object.keys(W).sort((a,b)=>W[b]-W[a]);
      m+=K.slice(0,3).reduce((s,k)=>s+A.attrShowP(p,k,At[k]),0)/3/L.length; all+=K.reduce((s,k)=>s+A.attrShowP(p,k,At[k]),0)/K.length/L.length });
    sm.push(`${P} ${L[0].r}-${L[L.length-1].r}: ${m.toFixed(1)} (all ${all.toFixed(1)})`); if(m<15||m<all)low=true }
  ok(!low,`${f}: the five best starters at each position read 15+ in their three main attributes on average, and higher there than across their twenty (${sm.join(', ')})`);
  // a real man's terms (the ones REAL_SHAPES shaped on 43: his attributes there aren't the generated ones) against 43's
  process.env.ENGINE_NOW='43'; const C=load({file:path.join(DIST,f),expose:EX.concat(['attrGen','U'])}); delete process.env.ENGINE_NOW; C.newDynasty(team,3,'T');
  const A2=A; let nr=0, worst=0, wt='', within=0; const tm=(X,F,g,k)=>{ const x=F[k]||k; return x==='vis'?X.FB_VIS[g]:x };
  const terms=(X,F,p)=>{ const g=X.attrGrp(p), W=X.ATTRS.w[g], At=X.attrOf(p), o={}; for(const k in W){ const t=tm(X,F,g,k); if(t)o[t]=(o[t]||0)+W[k]*(At[k]-p.r) } return o };
  C.NAMES.forEach(t=>(C.U.roster[t]||[]).forEach((c,i)=>{ const a=(A2.U.roster[t]||[])[i]; if(!c||!a||!c.rid||c.n!==a.n||c.r!==a.r)return; if(C.attrGen(C.U,c).join()===c.at.join())return; nr++;
    const x=terms(C,C.FB43_FAM,c), y=terms(A2,A2.FB44_FAM,a); let m=0; for(const k in x)m=Math.max(m,Math.abs(x[k]-(y[k]||0))); if(m<=0.25)within++; if(m>worst){ worst=m; wt=`${t} ${c.n} (${c.p})` } }));
  ok(nr>100&&within/nr>=0.99,`${f}: ${nr} real men: each drive-engine term of his within a quarter point of his engine-43 one for ${(100*within/nr).toFixed(1)}% (worst ${worst.toFixed(2)}, ${wt}: rounding)`);
}
console.log(bad?'MISMATCH':'MATCH football\'s twenty a group');
