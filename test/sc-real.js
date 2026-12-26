/* Soccer's men move as real ones do (25 December 2026): one match as the 3D draws it, every other stretch (every stretch for the last three checks), ten pictures a second of game time, measured as tools/measure/sc-real.py measures
   SkillCorner's twenty real matches (test/sc-real-ranges.json: lowest, mean, highest). What has to be inside the real range is; the rest is printed with where it stands.
   Fails on round 177, whose men stood still one time in five and sprinted five times too often.   node test/sc-real.js [page] */
const fs=require('fs'),os=require('os'),path=require('path');
const pg=process.argv[2]||path.join(process.env.DIST||path.join(__dirname,'..','dist'),'soccer-coach.html'), out=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'screal-')),'m.json');
const REAL=JSON.parse(fs.readFileSync(path.join(__dirname,'sc-real-ranges.json'))).m, GAMES=[['Burnley','7'],['Arsenal','11'],['Everton','21']], AO={}, AW={all:[0,0],join:[0,0],corner:[0,0]}; let seenAll=0;
/* three matches, and the mean of the three is what is judged (26 December 2026: one match was watched, and over five the back line stood 0.8 m further out than that one said) */
const run1=(g,k)=>new Promise((ok,no)=>require('child_process').execFile('node',[path.join(__dirname,'..','tools','measure','sc-track-dump.js'),pg,out+k,...g],{env:{...process.env,HALF:'',TRACK:'',PRE:''}},(e,so)=>{ process.stdout.write(so||''); e?no(e):ok() }));
const med=a=>{ a=Float64Array.from(a).sort(); const m=a.length>>1; return a.length%2?a[m]:(a[m-1]+a[m])/2 }, mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
function one1(file){ const R=JSON.parse(fs.readFileSync(file)).out, n=R.length;
const good=R.map(r=>r[9]===0&&!/^(corner|cdead|kickoff|throw|gk|free)$/.test(r[8])), X=new Float64Array(n*44), xs=new Float64Array(n*44), v=new Float64Array(n*44), W=7;
R.forEach((r,i)=>{ for(let c=0;c<44;c++)X[i*44+c]=c%2?(r[10][c]-.5)*68:(r[10][c]-.5)*105 });
for(let i=0;i<n;i++)for(let c=0;c<44;c++){ let t=0; for(let j=-3;j<=3;j++)t+=X[Math.max(0,Math.min(n-1,i+j))*44+c]; xs[i*44+c]=t/W }
for(let i=2;i<n-2;i++)for(let c=0;c<44;c++)v[i*44+c]=(xs[(i+2)*44+c]-xs[(i-2)*44+c])/.4;
const L={}, add=(k,x)=>(L[k]=L[k]||[]).push(x), sp={a:[],d:[]}, ac=[], one={a:[0,0],d:[0,0]}; let cxy=0,cx=0,cy=0,cxx=0,cyy=0,cn=0,seen=0;
for(let i=0;i<n;i++){ if(R[i][0]%2||!good[i]||i<9||i>=n-9||!good[i-9]||!good[i+9]||R[i-9][0]!==R[i][0]||R[i+9][0]!==R[i][0])continue; if(seen++%5)continue;
  const s=R[i][2], g=s?-1:1, bx=(R[i][3]-.5)*105*g, by=(R[i][4]-.5)*68*g, side=(q,own)=>{ let M=[]; for(let k=0;k<11;k++){ const c=i*44+q*22+k*2; M.push([xs[c]*g,xs[c+1]*g,v[c]*g,v[c+1]*g]) } M.sort((a,b)=>own*(a[0]-b[0])); return [M.slice(1),M[0]] };
  const [A]=side(s,1), [D,gk]=side(1-s,-1), third=bx<-17.5?0:bx<17.5?1:2, d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]), rg=(M,c)=>Math.max(...M.map(m=>m[c]))-Math.min(...M.map(m=>m[c]));
  for(let c=0;c<22;c++){ const z=t=>v[t*44+c*2], w=t=>v[t*44+c*2+1]; ac.push(Math.hypot(z(i+3)-z(i-3),w(i+3)-w(i-3))/.6) }
  add('length on the ball m',rg(A,0)); add('width on the ball m',rg(A,1)); add('length off the ball m',rg(D,0)); add('width off the ball m',rg(D,1));
  add(`back line to goal, ball in ${['own','mid','final'][third]} third`,52.5-mean(D.slice(0,4).map(m=>m[0]))); if(third===2)add('keeper off his line, ball in his third m',52.5-gk[0]);
  add('nearest defender to ball m',Math.min(...D.map(m=>d(m,[bx,by]))));
  if(third)A.slice().sort((a,b)=>b[0]-a[0]).slice(0,3).forEach(m=>add(`top three attackers: nearest marker, ${third===1?'mid':'final'} third m`,Math.min(...D.map(q=>d(m,q)))));
  const ma=[2,3].map(c=>mean(A.map(m=>m[c]))), md=[2,3].map(c=>mean(D.map(m=>m[c]))); [['a',A,ma],['d',D,md]].forEach(([k,M,m])=>{ one[k][0]+=m[0]**2+m[1]**2; one[k][1]+=mean(M.map(q=>q[2]**2+q[3]**2)); M.forEach(q=>sp[k].push(Math.hypot(q[2],q[3]))) });
  A.forEach(m=>{ let b=null, bd=6; D.forEach(q=>{ const e=d(m,q); if(e<bd){ bd=e; b=q } }); if(b)[0,1].forEach(z=>{ const x=b[2+z]-md[z], y=m[2+z]-ma[z]; cx+=x; cy+=y; cxy+=x*y; cxx+=x*x; cyy+=y*y; cn++ }) }) }
const O={}; Object.keys(L).forEach(k=>O[k]=med(L[k])); [['attackers','a'],['defenders','d']].forEach(([w,k])=>{ [[0,.7,'still'],[.7,2,'walk'],[2,4,'jog'],[4,5.5,'run'],[5.5,7,'fast'],[7,99,'sprint']].forEach(([a,b,l])=>O[`${w} ${l} %`]=100*sp[k].filter(x=>x>=a&&x<b).length/sp[k].length); O[k==='a'?'attackers move as one':'defenders move as one (share of motion shared)']=one[k][0]/one[k][1] });
O['a marker within 6 m moves with his man (correlation)']=(cxy-cx*cy/cn)/Math.sqrt((cxx-cx*cx/cn)*(cyy-cy*cy/cn)); ac.sort((a,b)=>a-b); O['acceleration, median m/s2']=ac[ac.length>>1]; O['acceleration, 95th']=ac[Math.floor(ac.length*.95)];
/* 26 December 2026: and all the match, with the waits for corners and goal kicks and the places where one stretch joins the next, which the measures above leave out. Nobody has measured real men in just those moments, so
   the limits are the real share in open play (0.7%, at most 1.4%) with room for it: the build before had 1.7 to 2.6% over the match and a man in ten at a sprint before corners */
const W9={all:[0,0],join:[0,0],corner:[0,0]}; for(let i=9;i<n-9;i++){ if(R[i-9][0]!==R[i+9][0])continue; const t=R[i][1], c=/^(corner|cdead)$/.test(R[i][8]), j=t<12&&R[i][0]>0&&R[i][0]!==9; for(let k=0;k<22;k++){ if(k%11===0)continue; const f=Math.hypot(v[i*44+k*2],v[i*44+k*2+1])>7?1:0; for(const [q,ok] of [['all',1],['join',j],['corner',c]])if(ok){ W9[q][0]+=f; W9[q][1]++ } } }
Object.keys(O).forEach(k=>(AO[k]=AO[k]||[]).push(O[k])); Object.keys(W9).forEach(k=>{ AW[k][0]+=W9[k][0]; AW[k][1]+=W9[k][1] }); seenAll+=seen }
const MATCHWIDE=[['all','the whole match',1.2],['join','the first 12 s of a stretch',2.2],['corner','while a corner is taken',5]];
/* inside what twenty real matches showed */
const MUST=['width on the ball m','length off the ball m','width off the ball m','back line to goal, ball in own third','nearest defender to ball m','back line to goal, ball in mid third','back line to goal, ball in final third','keeper off his line, ball in his third m',...['attackers','defenders'].flatMap(w=>['still','walk','jog','fast'].map(l=>`${w} ${l} %`)),'attackers run %','defenders sprint %'];
(async()=>{ await Promise.all(GAMES.map(run1)); GAMES.forEach((g,k)=>one1(out+k)); const O={}; Object.keys(AO).forEach(k=>O[k]=mean(AO[k]));
let bad=0, ran=0; Object.keys(O).forEach(k=>{ const r=REAL[k], q=O[k], ok=q>=r[0]&&q<=r[2], m=MUST.includes(k); if(m){ ran++; if(!ok)bad++ } console.log(`${m?(ok?'ok  ':'FAIL'):ok?'in  ':'not yet'}`.padEnd(8)+k.padEnd(58)+q.toFixed(2).padStart(7)+'   real '+r[1].toFixed(2)+' ('+r[0].toFixed(2)+' to '+r[2].toFixed(2)+')') });
for(const [q,l,mx] of MATCHWIDE){ const [a,b]=AW[q], x=100*a/Math.max(1,b), ok=b>4000&&x<=mx; ran++; if(!ok)bad++; console.log(`${ok?'ok':'FAIL'}`.padEnd(8)+`over 7 m/s, ${l} %`.padEnd(58)+x.toFixed(2).padStart(7)+`   at most ${mx}   (${b} men and moments)`) }
if(ran!==MUST.length+MATCHWIDE.length||seenAll<15000){ console.log('checks run',ran,'of',MUST.length,'pictures',seenAll); bad++ } console.log(bad?`MISMATCH ${bad} of ${ran}`:`MATCH ${ran} checks: soccer's men move as in twenty real matches`); process.exit(bad?1:0); })();
