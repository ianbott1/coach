/* ---- what he did this season shapes what he becomes (24 December 2026, Ian: "rating out of 10 on player profiles and ideally influencing development") ----
   From engine 59.5. His average mark out of ten is set against what men of his place and his rating averaged across the league, so it is worth nothing to be good, only to have played better than
   he is, and better than the men around him: the league's development as a whole stays where it was, and which of the young men get it is decided on the field. Worked out once as the season is banked (Season.bankCareers), used by the
   summer through moraleDev, which every league's aging already adds. It fades with age and is gone by 29 */
function formV(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=59.5 }
function formMark(p){ const G=p&&p.gl; if(!G||!G.length)return null; const w=glStride(); let s=0, n=0; for(let j=0;j+w<=G.length;j+=w){ const P=POS[G[j+5]]; if(!P)continue; const o={}; (STAT_KEYS[P.p]||[]).forEach((k,q)=>o[k]=G[j+6+q]); const v=rate10({pos:P.p,s:o},{hp:G[j+3],ap:G[j+4]},"home"); if(v!=null){ s+=v; n++ } } return n?[s/n,n]:null }
/* every man in the league who has played: how far his marks stand from the usual for his place and rating, in spreads (-2 to 2) */
function formAll(sea){ const key=sea.year+"|"+sea.step+"|"+((sea.weeks||[]).length), c=formAll.c; if(c&&c.sea===sea&&c.key===key)return c.M;
  const L={}, C={}, M=new Map(); NAMES.forEach(t=>(sea.roster[t]||[]).forEach((p,i)=>{ const m=formMark(p); if(!m)return; const k=POS[i%POS.length].p; (L[k]=L[k]||[]).push({p,v:m[0],n:m[1],r:p.r,t}) }));
  Object.keys(L).forEach(k=>{ const A=L[k], top=Math.max(...A.map(a=>a.n)), B=A.filter(a=>a.n>=top*0.35); if(B.length<8)return; const mr=B.reduce((s,a)=>s+a.r,0)/B.length, mv=B.reduce((s,a)=>s+a.v,0)/B.length; let sr=0, sv=0; B.forEach(a=>{ sr+=(a.r-mr)*(a.r-mr); sv+=(a.r-mr)*(a.v-mv) }); const b=sr>0?sv/sr:0, sd=Math.sqrt(B.reduce((s,a)=>s+Math.pow(a.v-mv-b*(a.r-mr),2),0)/B.length)||1; B.forEach(a=>{ const z=(a.v-mv-b*(a.r-mr))/sd, c=C[a.t]=C[a.t]||[]; c.push([a.p,z]) }) });
  /* and against his own club's men: winning clubs' men get better marks (a correlation of 0.55 with the club's record in hockey and soccer), and the rich would have got richer */
  Object.keys(C).forEach(t=>{ const c=C[t], m=c.reduce((s,a)=>s+a[1],0)/(c.length+2); c.forEach(a=>M.set(a[0],Math.max(-2,Math.min(2,a[1]-m)))) });
  formAll.c={sea,key,M}; return M }
/* how much of it is still open to him: a young man's is all to come */
function formAge(p){ if(typeof LEAGUE!=="undefined"&&/^(cfb|ncaab)$/.test(LEAGUE.id))return 1; const a=p.age==null?25:p.age; return a<=22?1:a>=29?0:1-(a-22)/7 }
const FORM_DEV=1.1;   /* rating points a spread, before the ceilings take their share (tools/measure/form-dev.js) */
function formDev(p){ return formV()&&p&&p.sfm!=null?p.sfm*FORM_DEV*formAge(p):0 }
/* on his page, in words */
function formLine(p){ if(!formV()||typeof SEA==="undefined"||!SEA||!SEA.roster)return ""; const v=formAll(SEA).get(p), w=formAge(p); if(v==null||w<0.25)return ""; return v>0.9?" He is playing well above his rating, and a season like this will bring him on.":v>0.35?" He is playing a little better than his rating, which helps him grow.":v<-0.9?" He is well short of what his rating says he should be, and it will hold him back this summer.":v<-0.35?" He is a little short of his rating, which slows him down.":" He is playing to his rating." }
