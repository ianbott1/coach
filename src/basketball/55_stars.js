/* ============ stars with a move of their own (30 December 2026) ============
   Ian picked it off the plan: "A star plays like himself, and late in a close game he can ask for the ball." Until here a man's ratings bent how he finished, so every good scorer looked a little like every
   other. Now each side's best man, and everybody among the best thirty of the league who starts, has one thing he is known for: it comes from his own attributes against his position's, with his name to break
   ties, so it is his for as long as he plays like that. He goes to it on about four in ten of the trips it could end, in or out alike (a move seen only when it goes in would tell on the shot), and on most of
   them late in a close game. Whose shot it is, a two or a three, and whether it goes in are the engine's: this picks the way he gets there, and the picture, the banner and the play by play say the same.
   n: what it is called; t: 3 or 2; z: at the rim or from mid-range; w: what makes it his; g: how likely for a guard, a wing, a big; nm: the real plays it comes out of; hold: he has the ball a while first;
   sty: how he lets it go (97_match3d); mv: what he does with the dribble; kd: the kinds of shot (71_words) that are it */
const BBSG={
  step3:{n:"step-back three",t:3,w:{sht:0.7,hdl:0.6},g:[0.65,0.35,-1.4],nm:/iso|pnr/,hold:1,sty:"step",kd:/^step3$/},
  pull3:{n:"pull-up three",t:3,w:{sht:0.6,hdl:0.3,spd:0.4},g:[0.4,0,-1.5],nm:/iso|pnr/,hold:1,mv:"h",kd:/^pull3$/},
  deep3:{n:"three from way out",t:3,w:{sht:1},g:[0.2,0,-0.4],deep:1,kd:/^deep3$/},
  curl3:{n:"three off the screen",t:3,w:{sht:0.7,obm:0.6},g:[0.1,0.3,-1.6],nm:/pin/,kd:/^(curl3|c3)$/},
  pop3:{n:"pick-and-pop three",t:3,w:{sht:1},g:[-9,-9,0.5],nm:/pop/,kd:/^pop3$/},
  pull:{n:"crossover pull-up",t:2,z:"mid",w:{mid:0.7,hdl:0.6},g:[0.55,0.2,-1],nm:/iso|pnr/,hold:1,mv:"c",kd:/^pull$/},
  fade:{n:"fadeaway",t:2,z:"mid",w:{mid:1},g:[0,0.4,0],nm:/iso|post|pin/,sty:"fade",kd:/^t?fade$/},
  leg1:{n:"one-legged fadeaway",t:2,z:"mid",w:{mid:0.7,pst:0.6},g:[-0.9,0.1,0.3],nm:/iso|post|pin/,sty:"leg1",kd:/^leg1$/},
  float:{n:"floater",t:2,z:"mid",w:{fin:0.5,hdl:0.4,dec:0.4},g:[0.4,-0.6,-2],sty:"float",near:[2.4,5.6],kd:/^float$/},
  euro:{n:"Euro step",t:2,z:"rim",w:{fin:0.7,hdl:0.4,ath:0.3},g:[0,0.25,-1.3],nm:/iso|pnr|cut/,sty:"euro",kd:/^euro$/},
  spin:{n:"spin to the rim",t:2,z:"rim",w:{fin:0.4,hdl:0.5,str:0.4},g:[0,0.2,-0.5],nm:/iso|pnr/,hold:1,mv:"s",kd:/^(drive|layup|glass|dunk|poster)$/},
  cross:{n:"crossover and drive",t:2,z:"rim",w:{hdl:1.1},g:[0.55,0,-1.5],nm:/iso|pnr/,hold:1,mv:"c",kd:/^(drive|layup|glass|dunk|poster)$/},
  jam:{n:"slam",t:2,z:"rim",w:{vrt:0.8,ath:0.4,fin:0.3},g:[-0.5,0.3,0.4],kd:/^(dunk|poster|brk)$/},
  hook:{n:"hook shot",t:2,z:"mid",w:{pst:0.9,str:0.4},g:[-9,-1.2,0.5],nm:/post/,post:1,sty:"hook",kd:/^hook$/},
  shake:{n:"shoulder fake and fadeaway",t:2,z:"mid",w:{pst:0.8,mid:0.5},g:[-9,-0.8,0.4],nm:/post/,post:1,sty:"shake",kd:/^shake$/},
  under:{n:"up and under",t:2,z:"rim",w:{pst:0.8,dec:0.4},g:[-9,-0.8,0.3],nm:/post/,post:1,sty:"under",kd:/^under$/},
  nolook:{n:"no-look pass",t:0,w:{ply:1,dec:0.4},g:[0.1,-0.3,-0.5]} };
/* of him, where he is written about: "the step-back three". %w the man */
const BBSGT={make:["%w goes to the %n, and it is good","%w has made a living on the %n, and there it is","%w with the %n, the one everybody knows is coming","%w goes to his favorite, the %n, and it is good"],
  miss:["%w goes to the %n and misses","%w goes to his favorite, the %n, and it won't go","%w with the %n, and this time it is off","%w misses with the %n"],late:["%w waves them all away, goes to the %n, and makes it","%w gets it, as everybody knew: the %n, good"],lateX:["%w waves them all away, goes to the %n, and misses","%w gets it, as everybody knew: the %n, no good"]};
const BBSGP={p:42,late:85,jam:55,pass:35};
/* what a starter's attributes are against his own rating, on the average, by position: a man's own is measured from there */
function bbSgBase(){ if(bbSgBase.k===SEA&&SEA)return bbSgBase.v; const T=Object.keys(SEA.roster), step=Math.max(1,Math.floor(T.length/40)), D={}; T.forEach((t,n)=>{ if(n%step)return; (SEA.roster[t]||[]).slice(0,POS.length).forEach((p,i)=>{ const A=p&&attrOf(p); if(!A)return; const g=bbSgG(i), o=D[g]=D[g]||{}; Object.keys(A).forEach(k=>{ const q=o[k]=o[k]||[0,0,0], v=A[k]-p.r; q[0]++; q[1]+=v; q[2]+=v*v }) }) });
  Object.values(D).forEach(o=>Object.keys(o).forEach(k=>{ const q=o[k], m=q[1]/q[0]; o[k]=[m,Math.sqrt(Math.max(1,q[2]/q[0]-m*m))] })); bbSgBase.k=SEA; return bbSgBase.v=D }
const bbSgG=i=>{ const p=POS[i%POS.length].p; return /^(PG|SG|G)$/.test(p)?0:/^(PF|C)$/.test(p)?2:1 };
const bbSgC=new WeakMap();
/* the move of a man in a given place, by its key */
function bbSgOf(p,i){ if(!p)return null; const c=bbSgC.get(p); if(c&&c.r===p.r&&c.at===p.at&&c.i===i%POS.length&&c.S===SEA)return c.k; const A=attrOf(p); if(!A||A.mid==null)return null; const g=bbSgG(i), B=bbSgBase()[g]||{}; let k=null, b=-1e9;
  Object.keys(BBSG).forEach(s=>{ const q=BBSG[s]; let v=0, n=0; Object.keys(q.w).forEach(a=>{ const m=B[a]||[0,3]; v+=q.w[a]*((A[a]||p.r)-p.r-m[0])/m[1]; n+=q.w[a]*q.w[a] }); v=v/Math.sqrt(n)+q.g[g]+(((strHash("sig|"+p.n+"|"+s)>>>0)%1000)/1000-0.5)*1.5; if(v>b){ b=v; k=s } });
  bbSgC.set(p,{r:p.r,at:p.at,i:i%POS.length,S:SEA,k}); return k }
/* how good a starter has to be to have one without being his side's best: the thirtieth of the league's starters */
function bbSgBar(){ if(bbSgBar.k===SEA&&bbSgBar.s===SEA.step)return bbSgBar.v; const L=[]; Object.keys(SEA.roster).forEach(t=>(SEA.roster[t]||[]).slice(0,POS.length).forEach(p=>{ if(p)L.push(p.r) })); L.sort((a,b)=>b-a); bbSgBar.k=SEA; bbSgBar.s=SEA.step; return bbSgBar.v=L[Math.min(L.length-1,29)]||99 }
/* the first man of a side: its best starter */
function bbSgTop(t){ const R=(SEA.roster&&SEA.roster[t])||[]; let b=-1; for(let i=0;i<POS.length;i++)if(R[i]&&(b<0||R[i].r>R[b].r))b=i; return b }
/* {k, n, top} of the man in slot j of a side, or null: he has no move that anybody knows him by */
function bbSgMan(t,j){ try{ const p=SEA.roster[t][j]; if(!p||j>=POS.length)return null; const top=j===bbSgTop(t); if(!top&&p.r<bbSgBar())return null; const k=bbSgOf(p,j); return k?{k,n:BBSG[k].n,top}:null }catch(e){ return null } }
function bbSgBy(t,p){ const R=(SEA.roster&&SEA.roster[t])||[], j=R.indexOf(p); return j<0?null:bbSgMan(t,j) }
/* how well a real possession suits it (71_real), in its own units: the less the better */
function bbSgFit(q,h){ let k=0; if(q.nm)k+=q.nm.test(h.nm)?-1:0.9; if(q.sty&&h.sty)k+=h.sty===q.sty?-1.2:0.9; if(q.mv&&h.sty)k+=1.5; if(q.post)k+=h.nm==="post"&&h.po<-0.9?-1.5:4; else if(h.nm==="post"&&q.sty!=="fade"&&q.sty!=="leg1")k+=1.5; if(q.sty==="euro"&&h.nm==="post")k+=3; if(q.hold){ const L=h.ps, l=L.length?L[L.length-1][1]:-99; k+=l<-2.9?-1.2:3 }
  if(q.near||q.deep||q.kd.test("curl3")){ const e=bbRealAt(h,0,0), D=Math.hypot(e[0],e[1]); if(q.near)k+=D>q.near[0]&&D<q.near[1]?-0.6:3; if(q.deep)k+=Math.abs(e[1])<5.2?-0.6:3 } return k }
/* the ground he covers for it that the real man did not, in metres out from the rim, t seconds from letting it go: the step back, and the long walk out for a three from way out */
function bbSgOut(k,t,far){ const e=x=>{ x=x<0?0:x>1?1:x; return x*x*(3-2*x) }; return k==="step"?-1.3*(t<-0.62?e((t+1.75)/0.9):1-e((t+0.62)/0.42)):far*e((t+3)/2)*(1-e((t-0.7)/1.2)) }
/* late, and close enough for one man to settle: the last two minutes and overtime, five points or fewer in it as the trip begins */
function bbSgLate(d,plan,pi){ if(!d||typeof d.seg!=="number"||d.seg<SEGS-1||!(d.seg>=SEGS||d.tp&&pi>=d.tp.k))return false; const s=[0,0], b=[0,0]; plan.P.forEach((q,i)=>{ s[q.side]+=q.pts; if(i<pi)b[q.side]+=q.pts }); return Math.abs((d.sh-s[0]+b[0])-(d.sa-s[1]+b[1]))<=5 }
/* the line on his page and under his name */
function bbSgLine(p,t){ const s=bbSgBy(t,p); return s?`known for his ${s.n}`:"" }
