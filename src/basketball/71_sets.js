/* The half-court plays (22 December 2026, night). Until now each man off the ball walked his own random route round fourteen spots, so a trip had
   movement and no basketball in it. A trip now runs a play: a pick and roll, a pop, a drive and kick, a post-up, a cut behind the defence, a shooter
   coming off a screen, a man on his own with a side cleared, the ball swung to the open corner, or a break up the floor. Which one follows from what
   the engine has already said: who shoots, from where, and what you told them to live on. Nothing here decides anything.
   Seconds are counted to the shot (0 is the moment it leaves his hand); a place is [up the floor, across it] in courts, attacking the right-hand rim.
   Men 1 and 3 keep the left of the floor and 2 and 4 the right, so nobody crosses through the pack on the way up. */
function bbSet(o){
  const {who:w,t,three,seed,trans,off,rim}=o, R=mulberry32((seed^0x51ED270B)>>>0), sd=i=>i===1||i===3?-1:1, Y=(s,v)=>0.5+s*v, pick=(W)=>{ let x=R()*W.reduce((a,q)=>a+q[1],0); for(const q of W){ x-=q[1]; if(x<0)return q[0] } return W[0][0] };
  const TOP=[0.672,0.5], corner=s=>[0.932,Y(s,0.452)], wing=s=>[0.742,Y(s,0.345)], slot=s=>[0.688,Y(s,0.19)], dunk=s=>[0.925,Y(s,0.225)], block=s=>[0.888,Y(s,0.165)], elbow=s=>[0.8,Y(s,0.165)];
  const big=w>=3?w:(R()<0.68?4:3), oth=big===4?3:4, bs=sd(big), T=[[],[],[],[],[]], P=[]; let nm="", D=4.8, sp=null; const j=()=>(R()-0.5)*0.012;
  const at=(i,...k)=>{ k.forEach(q=>T[i].push([q[0],q[1][0]+j(),q[1][1]+j()])) }, stay=(i,p)=>at(i,[-9,p]);
  const shot2=()=>rim?[0.921,Y(w?sd(w):bs,0.028+R()*0.03)]:[0.8+R()*0.06,Y(w?sd(w):bs,0.1+R()*0.09)];
  const go=t==="make"||t==="miss", lean=off==="pnr"?1.9:1, IN=o.shot==="paint", post=(off==="paint"?2.2:1)*(IN?1.8:1), arc=(off==="threes"?1.6:1)*(o.shot==="three"?1.4:1), hi4=q=>IN?dunk(q):wing(q);   /* an inside side keeps its other big on the block; the rest play with everybody out */
  if(trans){ nm="break"; D=3; const s=w?sd(w):1; sp=three?(w>=1&&w<=2?corner(s):wing(s)):shot2();
    for(let i=0;i<5;i++){ const q=sd(i); if(i===w)continue; at(i,[-3,i===0?[0.62,0.5]:[0.66,Y(q,i<3?0.36:0.16)]],[-0.4,i===0?[0.74,0.5-s*0.08]:i<3?corner(q):i===big?dunk(q):slot(q)]) }
    if(o.oop){ sp=[0.924,Y(s,0.014)]; at(w,[-3,[0.62,Y(s,0.32)]],[o.oop-1.25,[0.785,Y(s,0.2)]],[o.oop,sp],[o.oop+0.35,[0.936,Y(s,0.0)]]) } else if(w===0)at(0,[-3,[0.6,0.5]],[-1.3,[0.78,0.5+s*0.05]],[0,sp]); else at(w,[-3,[0.62,Y(s,0.32)]],[-1.2,three?[0.85,Y(s,0.42)]:[0.79,Y(s,0.22)]],[0,sp]) }
  else {
    if(!go)nm=w===0?"pnr":"iso";
    else if(w===0)nm=pick([["pnr",0.8*lean],["iso0",0.2]]);
    else if(w>=3)nm=three?pick([["pop",0.6*lean],["kick",0.3],["swing",0.2]]):rim?pick([["roll",0.55*lean],["cut",0.14],["post",0.3*post]]):"post";
    else nm=three?pick([["kick",0.42*lean],["pin",0.32],["swing",0.26*arc]]):rim?pick([["cut",0.36],["iso",0.5]]):pick([["iso",0.55],["pin",0.45]]);
    const W1=1, W2=2, near=bs<0?W1:W2, far=bs<0?W2:W1;   /* the guard on the screener's side and the one away from it */
    const spread=(...free)=>{ [1,2,3,4].forEach(i=>{ if(free.indexOf(i)>=0)return; const low=i>=3; stay(i,low?hi4(sd(i)):corner(sd(i))) }) };
    if(nm==="pnr"||nm==="roll"||nm==="pop"||nm==="kick"){ /* the screen at the top: the ball comes off it to the screener's side */
      let S=big; if(nm==="kick"&&w>=3)S=oth; const s=sd(S), scr=[0.71,Y(s,0.012)], K=nm==="kick"?w:-1; D=5.2;
      at(0,[-5.2,[0.668,Y(-s,0.045)]],[-3.5,[0.672,Y(-s,0.05)]],[-2.75,[0.692,Y(s,0.095)]]); at(S,[-5.2,[0.815,Y(s,0.15)]],[-4.1,scr],[-2.95,scr]);
      [1,2,3,4].forEach(i=>{ if(i===S)return; const q=sd(i), same=q===s; if(i===K){ stay(i,i>=3?wing(q):corner(q)); return } if(i>=3)at(i,[-9,hi4(q)],[-2.6,hi4(q)],[-0.8,IN?[0.91,Y(q,0.17)]:slot(q)]); else at(i,[-9,corner(q)],[-2.2,corner(q)],[-0.6,same?[0.885,Y(q,0.45)]:[0.9,Y(q,0.45)]]) });
      if(nm==="pnr"){ sp=!go?[0.885,Y(s,0.06)]:three?[0.683,Y(s,0.17)]:rim?[0.921,Y(s,0.03+R()*0.025)]:[0.8,Y(s,0.13+R()*0.05)];
        if(three)at(0,[-1.1,sp],[0,sp]); else if(rim||!go)at(0,[-1.45,[0.79,Y(s,0.135)]],[0,sp]); else at(0,[-0.75,sp],[0,sp]);
        at(S,three?[-1.2,scr]:[-1.7,[0.79,Y(s,-0.02)]],three?[0.4,[0.8,Y(s,0)]]:[-0.2,rim?[0.86,Y(s,-0.13)]:[0.905,Y(s,-0.05)]]) }
      else if(nm==="roll"){ sp=[0.923,Y(s,-0.012+R()*0.03)]; at(0,[-1.5,[0.755,Y(s,0.19)]],[0,[0.735,Y(s,0.215)]]); at(S,[-1.25,[0.812,Y(s,0.02)]],[0,sp]) }
      else if(nm==="pop"){ sp=[0.676,Y(s,-0.07)]; at(0,[-1.4,[0.795,Y(s,0.16)]],[0,[0.835,Y(s,0.14)]]); at(S,[-1.35,[0.69,Y(s,-0.05)]],[-0.85,sp],[0,sp]) }
      else { const q=sd(w); sp=w>=3?wing(q):corner(q); if(w>=3)sp=[0.733,sp[1]]; at(0,[-1.35,[0.872,Y(s,0.075)]],[-0.2,[0.905,Y(s,-0.06)]]); at(S,[-1.4,[0.8,Y(s,-0.03)]],[0,[0.875,Y(s,-0.12)]]); at(w,[-0.95,sp],[0,sp]) } }
    else if(nm==="iso0"){ sp=three?[0.68,Y(bs,-0.06)]:shot2(); D=4; [1,2].forEach(i=>stay(i,corner(sd(i)))); stay(oth,hi4(sd(oth))); at(big,[-9,dunk(bs)],[-1.6,dunk(bs)],[-0.3,[0.93,Y(bs,0.13)]]); at(0,[-4,TOP],[-3.2,[0.69,Y(-bs,0.06)]],[-2.5,[0.69,Y(bs,0.03)]],[-1.3,three?sp:[0.79,Y(bs,0.03)]],[0,sp]) }
    else if(nm==="post"){ const s=sd(w), f=s<0?W1:W2, h=f===W1?W2:W1; D=6; sp=rim?[0.914,Y(s,0.05)]:[0.893,Y(s,0.12)];
      at(w,[-6,[0.8,Y(s,0.1)]],[-5,block(s)],[-3.1,[0.884,Y(s,0.18)]],[-1.4,[0.896,Y(s,0.145)]],[-0.5,sp],[0,sp]); at(f,[-9,wing(s)],[-3.4,wing(s)],[-1.7,corner(s)]); at(0,[-9,TOP],[-3,[0.69,Y(-s,0.04)]],[-1,[0.69,Y(-s,0.1)]]); stay(h,corner(-s)); at(w===4?3:4,[-9,wing(-s)],[-2.2,wing(-s)],[-0.5,[0.9,Y(-s,0.12)]]);
      P.push([-5.6,f],[-4.1,w]) }
    else if(nm==="cut"){ const s=sd(w), hub=w>=3?(w===4?3:4):oth===w?big:4, hs=-s; D=5.4; sp=[0.922,Y(s,0.03+R()*0.02)];
      at(hub,[-5.4,[0.79,Y(hs,0.12)]],[-4.6,[0.765,Y(hs,0.1)]],[0.3,[0.765,Y(hs,0.09)]]); at(w,[-9,wing(s)],[-2.9,wing(s)],[-2.05,[0.705,Y(s,0.3)]],[-1.1,[0.805,Y(s,0.19)]],[0,sp]); at(0,[-9,TOP],[-4.2,TOP],[-2.4,[0.7,Y(hs,0.31)]],[-0.5,[0.735,Y(hs,0.35)]]);
      [1,2,3,4].forEach(i=>{ if(i===w||i===hub)return; stay(i,sd(i)===s?(i<3?corner(s):[0.675,Y(s,0.12)]):corner(sd(i))) }); P.push([-4.4,hub]) }
    else if(nm==="pin"){ const s=sd(w), S=w>=3?oth:big, sc=[0.83,Y(s,0.225)]; D=5; sp=three?wing(s):[0.805,Y(s,0.185)]; if(three)sp=[0.733,Y(s,0.34)];
      at(w,[-5,corner(s)],[-3.6,[0.905,Y(s,0.2)]],[-2.6,[0.9,Y(s,0.19)]],[-1.75,[0.835,Y(s,0.29)]],[-0.75,sp],[0,sp]); at(S,[-5,elbow(s)],[-3.1,sc],[-1.5,sc],[0,[0.89,Y(s,0.1)]]); at(0,[-9,TOP],[-3.6,TOP],[-2.4,[0.685,Y(s,0.09)]]);
      [1,2,3,4].forEach(i=>{ if(i===w||i===S)return; const q=sd(i)===s?-s:sd(i), hi=i>=3; at(i,[-9,hi?hi4(q):corner(q)],[-2.4,hi?hi4(q):corner(q)],[-0.6,hi?(IN?dunk(q):slot(q)):corner(q)]) }) }
    else if(nm==="swing"){ const s=sd(w), a=s<0?W2:W1, b2=s<0?(w===3?W1:3):(w===4?W2:4); D=6.4; sp=corner(s); 
      at(w,[-9,[0.9,Y(s,0.42)]],[-1.6,[0.915,Y(s,0.44)]],[-0.8,sp],[0,sp]); at(a,[-6.4,wing(-s)],[-4.4,wing(-s)],[-2.5,[0.86,Y(-s,0.2)]],[-0.8,corner(-s)]); at(0,[-9,TOP],[-4.6,TOP],[-2.4,[0.68,Y(s,0.03)]]); at(b2,[-9,wing(s)],[-1,wing(s)]);
      [1,2,3,4].forEach(i=>{ if(i===w||i===a||i===b2)return; at(i,[-9,dunk(-s)],[-3,dunk(-s)],[-1,[0.905,Y(-s,0.13)]]) }); P.push([-5.8,a],[-3.6,0],[-2.3,b2]) }
    else { nm="iso"; const s=sd(w), low=three||!go; D=5; sp=!go?[0.89,Y(s,0.055)]:three?wing(s):shot2(); const st=w>=3?slot(s):wing(s);
      at(w,[-9,st],[-3.3,st],[-2.6,[st[0]+0.012,st[1]+s*0.035]],[-1.9,[st[0]+0.03,st[1]-s*0.03]],[-0.95,[0.815,Y(s,0.16)]],[0,sp]); at(0,[-9,TOP],[-3.6,TOP],[-2,[0.69,Y(-s,0.14)]]);
      [1,2,3,4].forEach(i=>{ if(i===w)return; const q=sd(i); if(q===s)at(i,[-5,i>=3?elbow(q):corner(q)],[-2.9,i>=3?[0.79,Y(-s,0.06)]:corner(q)],[-0.8,i>=3?[0.9,Y(-s,0.14)]:corner(q)]); else stay(i,i>=3?hi4(q):corner(q)) }); P.push([-4.4,w]) } }
  /* before it starts, when the clock allows: the ball goes to a side and comes back while a wing and a corner change places */
  const av=o.av, k=Math.min(1.08,Math.max(0.5,av/(D+0.25))); if(!trans){ let t=D*k+0.9, a=R()<0.5?1:2; while(av-t>1.7){ const g=1.15+R()*0.5, g2=1.05+R()*0.6; P.unshift([-(t+g)/k,a],[-t/k,0]); t+=g+g2; a=3-a } }
  /* after the shot: the big goes to the glass, the ball handler gets back, the rest hold their places */
  for(let i=0;i<5;i++){ const l=T[i][T[i].length-1]; T[i].sort((a,b)=>a[0]-b[0]); T[i].push([Math.max(0.35,l[0]+0.2),l[1],l[2]]); if(i===w)T[i].push([1.6,Math.max(0.7,l[1]-0.03),l[2]]); else if(i===big)T[i].push([1.35,0.905,Y(bs,0.07)]); else if(i===0)T[i].push([1.9,0.62,0.5+(l[2]-0.5)*0.5]); else T[i].push([1.9,l[1],l[2]]) }
  if(k!==1){ T.forEach(L=>L.forEach(q=>{ if(q[0]<0)q[0]*=k })); P.forEach(q=>q[0]*=k) }
  /* through the points without a stop at each: the slope at a point is flat where he waits and carried where he runs on */
  const M=T.map(L=>{ const n=L.length, m=L.map(()=>[0,0]); for(let c=0;c<2;c++){ const dl=[]; for(let i=0;i<n-1;i++)dl.push((L[i+1][c+1]-L[i][c+1])/Math.max(0.05,L[i+1][0]-L[i][0])); for(let i=1;i<n-1;i++){ const a=dl[i-1], b=dl[i]; m[i][c]=a*b<=0?0:2*a*b/(a+b) } } return m });
  const pos=(i,s)=>{ const L=T[i], n=L.length; if(s<=L[0][0])return [L[0][1],L[0][2]]; if(s>=L[n-1][0])return [L[n-1][1],L[n-1][2]]; let a=0; while(a<n-2&&s>L[a+1][0])a++; const h=Math.max(0.05,L[a+1][0]-L[a][0]), u=Math.min(1,(s-L[a][0])/h), u2=u*u, u3=u2*u; return [0,1].map(c=>(2*u3-3*u2+1)*L[a][c+1]+(u3-2*u2+u)*h*M[i][a][c]+(-2*u3+3*u2)*L[a+1][c+1]+(u3-u2)*h*M[i][a+1][c]) };
  return {nm,pos,pass:P.filter(q=>q[0]>-av+0.3),sp,k,big} }
/* the five who guard them: each between his man and the rim, close to the ball and sagging off it the further away the ball is, the nearest man low coming
   across when the ball is in the paint; nobody stands inside a screener */
function bbGuard(att,ball,hold,RIM,xs){ const m=(a,b)=>Math.hypot((a[0]-b[0])*28.65,(a[1]-b[1])*15.24), hb=m(ball,RIM), D=att.map((p,i)=>{ const db=m(p,ball), dr=Math.max(0.6,m(p,RIM)), c=Math.max(0,Math.min(1,(db-1.5)/9)), PK=xs==="pack", PR=xs==="press", g=Math.min(dr*(PK?0.72:0.62),(hold===i?(PK?1.45:PR?0.85:1.0):1.15)+c*(1.4+dr*0.17)*(PK?1.9:PR?0.4:1)), q=[p[0]+(RIM[0]-p[0])*g/dr,p[1]+(RIM[1]-p[1])*g/dr], pull=c*(PK?0.16:PR?0.09:0.13); return [q[0]+(ball[0]-q[0])*pull,q[1]+(ball[1]-q[1])*pull] });
  const inP=Math.max(0,Math.min(1,(5.2-hb)/2.4)); if(inP>0){ let b=-1, bd=99; att.forEach((p,i)=>{ if(i===hold||m(p,ball)<1.6)return; const z=m(D[i],[RIM[0]-0.05,0.5]); if(z<bd){ bd=z; b=i } }); if(b>=0&&bd<5.5){ const h=[ball[0]+(RIM[0]-ball[0])*0.62,ball[1]+(RIM[1]-ball[1])*0.62]; D[b]=[D[b][0]+(h[0]-D[b][0])*inP*0.8,D[b][1]+(h[1]-D[b][1])*inP*0.8] } }
  for(let n=0;n<2;n++)D.forEach((q,i)=>{ att.concat(D).forEach((p,z)=>{ if(z===i+5)return; const d=m(q,p), need=0.82; if(d<need&&d>0.01){ const f=(need-d)/d*(z<5?1:0.5); q[0]+=(q[0]-p[0])*f; q[1]+=(q[1]-p[1])*f } }) }); return D }
