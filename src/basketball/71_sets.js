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
    if(o.set){ /* the set somebody called (57_sets.js), wherever what came of it allows it */ const q=o.set, z=q==="pnr"?(w===0?"pnr":w>=3&&!three?"roll":w>=3?"pop":three?"kick":rim?"cut":"pin"):q==="pop"?(w>=3?(three?"pop":"roll"):w===0?"pnr":three?"kick":rim?"cut":"pin"):q==="iso"?(w===0?"iso0":"iso"):q==="post"?(w===0?"iso0":three?"swing":w>=3?"post":"iso"):q==="pin"?(w?"pin":"iso0"):q==="kick"?(w===0?"pnr":three?"kick":w>=3?"roll":rim?"cut":"pin"):q==="cut"?(w===0?"iso0":three?"swing":rim?"cut":"pin"):q==="swing"?(w===0?"iso0":three?"swing":rim?"cut":"pin"):null; if(z)nm=z }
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
  if(!trans&&!o.still)bbOffBall(o,T,P,av,D*k,R);
  /* through the points without a stop at each: the slope at a point is flat where he waits and carried where he runs on */
  const M=T.map(L=>{ const n=L.length, m=L.map(()=>[0,0]); for(let c=0;c<2;c++){ const dl=[]; for(let i=0;i<n-1;i++)dl.push((L[i+1][c+1]-L[i][c+1])/Math.max(0.05,L[i+1][0]-L[i][0])); for(let i=1;i<n-1;i++){ const a=dl[i-1], b=dl[i]; m[i][c]=a*b<=0?0:2*a*b/(a+b) } } return m });
  const pos=(i,s)=>{ const L=T[i], n=L.length; if(s<=L[0][0])return [L[0][1],L[0][2]]; if(s>=L[n-1][0])return [L[n-1][1],L[n-1][2]]; let a=0; while(a<n-2&&s>L[a+1][0])a++; const h=Math.max(0.05,L[a+1][0]-L[a][0]), u=Math.min(1,(s-L[a][0])/h), u2=u*u, u3=u2*u; return [0,1].map(c=>(2*u3-3*u2+1)*L[a][c+1]+(u3-2*u2+u)*h*M[i][a][c]+(-2*u3+3*u2)*L[a+1][c+1]+(u3-u2)*h*M[i][a+1][c]) };
  return {nm,pos,pass:P.filter(q=>q[0]>-av+0.3),sp,k,big} }
/* the men without the ball (24 December 2026). A play parked two or three of them on a spot and left them there: they stood half the time, up to ten seconds on end, and the offence averaged
   1.6 m/s where the NBA's cameras have it at 2.05 to 2.3. Wherever a play leaves a man waiting he now does what one does: a corner lifts, or goes along the baseline and out again; a wing goes
   back door and fills up from the corner; a big flashes to the elbow, changes sides or pins down for a shooter; anybody steps in and pops back out. How often and how sharply is his own
   off-ball movement (o.ob) and speed (o.sv). Every loop ends where the play wants him, before it wants him. T: each man's places in seconds to the shot; P: the passes */
function bbOffBall(o,T,P,av,D,R){ const m=(a,b)=>Math.hypot((a[0]-b[0])*28.65,(a[1]-b[1])*15.24), Y=(q,v)=>0.5+q*v, ob=o.ob||[0.5,0.5,0.5,0.5,0.5], sv=o.sv||ob, t0=-av, B=P.slice().sort((a,b)=>a[0]-b[0]);
  const at=(i,t)=>{ const L=T[i]; if(t<=L[0][0])return [L[0][1],L[0][2]]; for(let a=0;a<L.length-1;a++)if(t<=L[a+1][0]){ const u=(t-L[a][0])/Math.max(0.01,L[a+1][0]-L[a][0]), e=u*u*(3-2*u); return [L[a][1]+(L[a+1][1]-L[a][1])*e,L[a][2]+(L[a+1][2]-L[a][2])*e] } const z=L[L.length-1]; return [z[1],z[2]] };
  const has=t=>{ let h=0; B.forEach(q=>{ if(q[0]<=t)h=q[1] }); return h };
  /* where he waits from t on: till when, not counting the ball on its way to him */
  const free=(i,t)=>{ const p=at(i,t); let e=t; while(e<-0.15&&m(at(i,e+0.1),p)<0.55&&has(e+0.35)!==i&&has(e)!==i)e+=0.1; return {p,e} };
  const busy=[t0,t0,t0,t0,t0], put=(i,t,L)=>{ const e=t+L[L.length-1][0], h=at(i,t), z=at(i,e); T[i]=T[i].filter(q=>q[0]<t||q[0]>e); T[i].push([t,h[0],h[1]]); L.slice(0,-1).forEach(q=>T[i].push([t+q[0],q[1][0],q[1][1]])); T[i].push([e,z[0],z[1]]); T[i].sort((a,b)=>a[0]-b[0]); busy[i]=e+0.1+(1-ob[i])*1.5*R() };
  /* a way there and back: places, how fast on each stretch, how long he stays at each */
  const way=(i,p,Q)=>{ const L=[]; let t=0, a=p; const f=0.86+0.3*sv[i]; Q.concat([[p,2.3]]).forEach(([b,v,w])=>{ t+=Math.max(0.42,m(a,b)/(v*f)); L.push([t,b]); if(w){ t+=w; L.push([t,b]) } a=b }); return L };
  const clear=(i,t,L,p,mate)=>{ const n=Math.ceil(L[L.length-1][0]/0.2); for(let z=1;z<n;z++){ const u=z*0.2; let a=0, h=[0,p]; while(a<L.length-1&&u>L[a][0]){ h=L[a]; a++ } const q=L[a], e=Math.min(1,Math.max(0,(u-h[0])/Math.max(0.01,q[0]-h[0]))), x=[h[1][0]+(q[1][0]-h[1][0])*e,h[1][1]+(q[1][1]-h[1][1])*e]; for(let j=0;j<5;j++){ if(j===i||j===mate)continue; if(m(x,at(j,t+u))<(j===has(t+u)?2.4:1.25))return false } } return true };
  const moves=(i,p,calm)=>{ const q=p[1]<0.5?-1:1, w=Math.abs(p[1]-0.5), r=()=>R()-0.5, V=[]; const add=(k,...Q)=>V.push([k,Q]);
    if(p[0]>0.86&&w>0.3){ add(calm?2.2:1.5,[[0.795+0.03*r(),Y(q,0.41)],2.9,0.25+0.6*R()]); if(!calm)add(0.5+ob[i],[[0.94,Y(q,0.2)],3.9],[[0.926,Y(q,0.05)],3.7,0.15],[[0.94,Y(q,0.24)],3]); add(0.8,[[0.895,Y(q,0.33+0.03*r())],3.1,0.1]) }
    else if(p[0]<0.8){ if(!calm&&w>0.2)add(0.7+ob[i],[[p[0]-0.022,Y(q,w+0.03)],2.2],[[0.905,Y(q,0.06)],4.6,0.1],[[0.93,Y(q,0.36)],3.1,0.2]); add(1.2,[[p[0]+0.055,Y(q,Math.max(0.1,w-0.05))],3,0.1]); add(1.1,[[Math.min(0.87,p[0]+0.09),Y(q,Math.min(0.43,w+0.09))],2.7,0.3+0.5*R()]) }
    else { if(!calm){ add(1.5,[[0.795,Y(q,0.1+0.03*r())],3.3,0.4+0.5*R()]); add(1,[[0.94,Y(q,0.03)],2.9],[[0.92,Y(-q,0.19)],2.9,0.5+0.8*R()]) } add(1,[[p[0]-0.045,Y(q,w+0.09)],2.4,0.3]) }
    return V };
  const pick=V=>{ let x=R()*V.reduce((a,q)=>a+q[0],0); for(const q of V){ x-=q[0]; if(x<0)return q } return V[0] };
  let t=t0+0.1+0.3*R(), g=0; while(t<-0.9&&g++<90){ const calm=t>-D+0.4, W=[0,1,2,3,4].filter(i=>busy[i]<=t&&has(t)!==i).sort((a,b)=>(busy[a]-ob[a]*1.5)-(busy[b]-ob[b]*1.5)); let did=0;
    /* a big pins down for the man in his corner, who comes off him to the wing */
    if(!calm&&R()<0.3)for(const j of W){ const F=free(j,t); if(did||j<1||j>2||F.p[0]<0.86)continue; const q=F.p[1]<0.5?-1:1, i=W.find(z=>z>2&&at(z,t)[0]>0.8&&(at(z,t)[1]-0.5)*q>0); if(i==null)continue; const G=free(i,t), sc=[0.862,Y(q,0.335)], A=way(i,G.p,[[sc,3,1.5]]), C=way(j,F.p,[[[0.9,Y(q,0.36)],2.2,0.35],[[0.835,Y(q,0.265)],3.6],[[0.755,Y(q,0.335)],4,0.5+0.5*R()]]); if(G.e-t<A[A.length-1][0]||F.e-t<C[C.length-1][0]||!clear(i,t,A,G.p,j)||!clear(j,t,C,F.p,i))continue; put(i,t,A); put(j,t,C); did=2 }
    for(const i of W){ if(did)break; const F=free(i,t); if(F.e-t<1.1)continue; const V=moves(i,F.p,calm); for(let n=0;n<3&&!did;n++){ const L=way(i,F.p,pick(V)[1]); if(F.e-t<L[L.length-1][0]||!clear(i,t,L,F.p,-1))continue; put(i,t,L); did=1 }
      /* nowhere to go: he shifts his feet, a yard or so to be seen */
      for(let n=0;n<4&&!did;n++){ const a=6.283*R(), d=0.9+0.7*R(), q=[Math.max(0.64,Math.min(0.94,F.p[0]+Math.cos(a)*d/28.65)),Math.max(0.04,Math.min(0.96,F.p[1]+Math.sin(a)*d/15.24))], L=way(i,F.p,[[q,1.7,0.3+0.9*R()]]); if(m(q,F.p)<0.7||F.e-t<L[L.length-1][0]||!clear(i,t,L,F.p,-1))continue; put(i,t,L); did=1 } }
    t+=did?0.22+0.45*R():0.2 } }
/* the five who guard them: each between his man and the rim, close to the ball and sagging off it the further away the ball is, the nearest man low coming
   across when the ball is in the paint; nobody stands inside a screener */
/* how he gets the shot off (24 December 2026, Ian: "post-up/backing down", "fadeaways", "reverse layups"): his own best things decide it. A post scorer backs his man down and hooks it or turns and fades; a mid-range man
   leans away from the hand in his face; a ball handler rocks his man back and steps behind the line; a finisher goes under the rim and lays it up off the other side. The shot, who takes it and whether it goes in are the
   engine's. o: {w, three, rim, seed, dl: how long after its nominal moment the ball really leaves his hand, pst, mid, hdl, fin}. Metres are turned to courts by 28.65 and 15.24 */
function bbFin(P,o){ if(!P||P.nm==="break"||!P.sp)return P; const R=mulberry32((o.seed^0x2F6E2B1)>>>0), r=R(), sp=P.sp, s=sp[1]<0.5?-1:1, k0=P.k||1, MX=28.65, MY=15.24, dr=P.nm==="iso"||P.nm==="iso0"||P.nm==="pnr", X=0.945; let k=null;
  if(P.nm==="post")k=r<0.35+0.45*o.pst?(o.rim||r<0.3?"hook":"fade"):null; else if(o.three)k=dr&&r<0.1+0.55*o.hdl?"step":null; else if(o.rim)k=o.w<3?(P.nm!=="roll"&&r<0.06+0.36*o.fin?"rev":null):P.nm==="roll"&&r<0.08+0.3*o.pst?"hook":null;
  else k=r<0.1+0.42*o.mid?"fade":dr&&r>1-0.4*o.hdl?"step":null; if(o.sg){ const q=BBSG[o.sg]; k=q.sty&&/^(step|fade|leg1)$/.test(q.sty)||q.sty==="hook"&&P.nm==="post"?q.sty:q.mv?null:k; P.sg=k===q.sty||q.mv?o.sg:null }
  P.sty=k; P.post=P.nm==="post"; P.dl=o.dl||0; if(!k&&!P.post)return P;
  const D=Math.max(0.3,Math.hypot((sp[0]-X)*MX,(sp[1]-0.5)*MY)), un=[(sp[0]-X)*MX/D,(sp[1]-0.5)*MY/D], ez=x=>{ x=x<0?0:x>1?1:x; return x*x*(3-2*x) }, tC=-3.4*k0, tE=-0.8*k0+P.dl; P.un=un; P.tC=tC; P.tE=tE;
  const away=v=>{ const t=v-P.dl; let d=0; if(P.post){ const x=Math.max(0,Math.min(2.999,(v-tC)/(tE-tC)*3)), n=Math.floor(x); d+=1.5*(1-(v>=tE?3:n+ez((x-n)*2.1))/3) } if(k==="step")d-=1.3*(t<-0.62?ez((t+1.75)/0.9):1-ez((t+0.62)/0.42)); if(k==="fade"||k==="leg1")d+=0.6*ez((t+0.16)/0.5); return d };
  const q0=P.pos, A=[0.957,0.5+s*0.05], B=[0.9425,0.5-s*0.058]; if(k==="rev")P.sp=B;
  P.pos=(i,v)=>{ const p=q0(i,v); if(i!==o.w)return p; if(k==="rev"){ const t=v-P.dl; if(t<-1.35)return p; if(t<-0.36){ const e=ez((t+1.35)/0.99); return [p[0]+(A[0]-p[0])*e,p[1]+(A[1]-p[1])*e] } const e=Math.min(1.9,(t+0.36)/0.36); return [A[0]+(B[0]-A[0])*e,A[1]+(B[1]-A[1])*e] }
    const d=away(v); return [Math.min(0.962,p[0]+un[0]*d/MX),Math.max(0.03,Math.min(0.97,p[1]+un[1]*d/MY))] };
  return P }
function bbGuard(att,ball,hold,RIM,xs){ const m=(a,b)=>Math.hypot((a[0]-b[0])*28.65,(a[1]-b[1])*15.24), hb=m(ball,RIM), D=att.map((p,i)=>{ const db=m(p,ball), dr=Math.max(0.6,m(p,RIM)), c=Math.max(0,Math.min(1,(db-1.5)/9)), PK=xs==="pack", PR=xs==="press", g=Math.min(dr*(PK?0.72:0.62),(hold===i?(PK?1.45:PR?0.85:1.0):1.15)+c*(1.4+dr*0.17)*(PK?1.9:PR?0.4:1)), q=[p[0]+(RIM[0]-p[0])*g/dr,p[1]+(RIM[1]-p[1])*g/dr], pull=c*(PK?0.16:PR?0.09:0.13); return [q[0]+(ball[0]-q[0])*pull,q[1]+(ball[1]-q[1])*pull] });
  const inP=Math.max(0,Math.min(1,(5.2-hb)/2.4)); if(inP>0){ let b=-1, bd=99; att.forEach((p,i)=>{ if(i===hold||m(p,ball)<1.6)return; const z=m(D[i],[RIM[0]-0.05,0.5]); if(z<bd){ bd=z; b=i } }); if(b>=0&&bd<5.5){ const h=[ball[0]+(RIM[0]-ball[0])*0.62,ball[1]+(RIM[1]-ball[1])*0.62]; D[b]=[D[b][0]+(h[0]-D[b][0])*inP*0.8,D[b][1]+(h[1]-D[b][1])*inP*0.8] } }
  for(let n=0;n<2;n++)D.forEach((q,i)=>{ att.concat(D).forEach((p,z)=>{ if(z===i+5)return; const d=m(q,p), need=0.82; if(d<need&&d>0.01){ const f=(need-d)/d*(z<5?1:0.5); q[0]+=(q[0]-p[0])*f; q[1]+=(q[1]-p[1])*f } }) }); return D }
/* up the floor in lanes (29 December 2026, Ian: "eight in one clump on the bring-up"). Every man ran the straight line from where he stood under one basket to his place at the other, and the ten
   lines cross at half court. Now the four without the ball fill the lanes, two wide by the sidelines and two inside, by where they are going and where they are; the ball has the middle, a little to
   one side of it; the defence runs back inside them, each between his man's lane and the basket. How far a man leans to his lane goes by how far up the floor he is, so he leaves from where he stood
   and arrives where the play wants him. A,D: the ten as they are; A0,D0: where they set off from; A1,D1: where they are going; c the man with the ball; out: the man still out of bounds, or -1 */
function bbLanes(A,D,A0,D0,A1,D1,c,out,TB){ const k01=v=>Math.max(0,Math.min(1,v)), sm=v=>{ v=k01(v); return v*v*(3-2*v) }, lk=0.35+0.65*k01((TB-2)/2.5); /* a quick break leaves no time to run wide */
  const put=(P,P0,P1,ord,Y)=>P.map((p,i)=>{ const z=ord.indexOf(i); if(z<0)return p; const L=P1[i][0]-P0[i][0], g=Math.abs(L)*28.65; if(g<6)return p; const q=k01((p[0]-P0[i][0])/L), w=sm(q/0.3)*(1-sm((q-0.48)/0.36))*k01((g-6)/8); return [p[0],p[1]+(Y[z]-p[1])*w*0.8*lk] });
  const rank=(P0,P1,L)=>L.sort((a,b)=>(P1[a][1]*0.62+P0[a][1]*0.38)-(P1[b][1]*0.62+P0[b][1]*0.38)), I=[0,1,2,3,4];
  const oA=rank(A0,A1,I.filter(i=>i!==c)), cy=A1[c][1]<0.5?0.44:0.56, YA=[0.07,cy<0.5?0.24:0.3,cy<0.5?0.7:0.76,0.93], att=put(put(A,A0,A1,oA.map(i=>i===out?-1:i),YA),A0,A1,[c],[cy]);
  const oD=rank(D0,D1,I.slice()), def=put(D,D0,D1,oD,[0.15,0.34,0.5,0.66,0.85]); return {att,def} }
/* and between the two arcs nobody runs in another man's shoes: two of a side keep 3.4 metres, a man and the one marking him 1.9; the man with the ball (h) goes where he goes and the others make room.
   The half court is left alone: spreading it was tried on 29 December 2026 and took it out of the range of ten real games (test/bb-real.js), which it is inside as it stands */
function bbRoom(A,D,h){ const sm=v=>{ v=Math.max(0,Math.min(1,v)); return v*v*(3-2*v) }, X=28.65, Z=15.24, L=A.concat(D), P=L.map(p=>[p[0]*X,p[1]*Z]), B=P.map(p=>p.slice()), W=L.map(p=>p[1]<0||p[1]>1?0:sm((p[0]-0.1)/0.09)*(1-sm((p[0]-0.42)/0.12)));
  if(!W.some(w=>w>0.02))return {att:A,def:D};
  for(let g=0;g<6;g++)for(let i=0;i<10;i++)for(let j=i+1;j<10;j++){ const k=Math.min(W[i],W[j]), R=(i<5)===(j<5)?3.4:1.9; if(k<=0)continue; let dx=P[j][0]-P[i][0], dy=P[j][1]-P[i][1]; const m=Math.hypot(dx,dy); if(m>=R)continue; if(m<0.05){ dx=0; dy=B[j][1]+j*0.01>=B[i][1]+i*0.01?0.05:-0.05 }
    const n=Math.hypot(dx,dy), f=(R-m)*0.32*k/n, a=i===h?0:j===h?1:0.5; P[i][0]-=dx*f*a*0.7; P[i][1]-=dy*f*a*1.3; P[j][0]+=dx*f*(1-a)*0.7; P[j][1]+=dy*f*(1-a)*1.3 }
  const o=P.map((p,i)=>{ const dx=p[0]-B[i][0], dy=p[1]-B[i][1], m=Math.hypot(dx,dy), k=m>1.5?1.5/m:1; return m<1e-6?L[i]:[(B[i][0]+dx*k)/X,Math.max(0.03,Math.min(0.97,(B[i][1]+dy*k)/Z))] }); return {att:o.slice(0,5),def:o.slice(5)} }
