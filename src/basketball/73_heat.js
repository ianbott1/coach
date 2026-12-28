/* ============ heated moments (Ian, 27 December 2026: "Heated moments should occasionally arise during games, usually players jawing at each other, on occasion benches
   clear like in the NBA and in those cases technical fouls can be issued") ============
   After a hard foul on a shot the two men go chest to chest, their team-mates get between them, and now and then the referee gives each of them a technical. It is for the picture
   alone: the two technicals cancel out and nobody shoots, so no draw of the engine's is used and no result can move. How often: 600 NBA games of 2024-25 have 0.16 double technicals
   a game (play-by-play from shufinskiy/nba_data); words without a whistle are not in any record, so those are set by eye at about one game in three. Benches empty about once in 35 games.
   A man is likelier to have words when he was put on the floor, and late in a close game. */
const BBH={T:6.0, TC:8.6, fall:0.10, up:0.014, late:1.7, tech:0.42, clear:0.06, sig:3300};
function bbHeatOf(d,pi,k,fs,mg,late){ if(!fs||!fs.on||typeof BB_NOHEAT!=="undefined"||typeof d.seg!=="number")return null; if(fs.ht!==undefined)return fs.ht;
  const h=strHash("ht|"+JSON.stringify([live&&live.g&&live.g.home,live&&live.g&&live.g.away,live&&live.step,d.seg,pi,k,mg]))>>>0, p=(fs.fall?BBH.fall:BBH.up)*(late?BBH.late:1); if((h%10000)/10000>=(BBH.all||p))return fs.ht=null;
  const clear=((h>>>5)%1000)/1000<(BBH.allC?1:BBH.clear), tech=clear||((h>>>15)%1000)/1000<BBH.tech; return fs.ht={h,clear,tech,T:clear?BBH.TC:BBH.T,w:fs.fall?0.7:0} }
/* where everybody is at t seconds of it: att and def in court fractions, me the man who was fouled (his marker has the same number). Returns copies, what each man is doing, and the middle of it */
function bbHeatAt(H,t,att,def,me,bench){ const X=28.65, Y=15.24, M=p=>[(p[0]-0.5)*X,(p[1]-0.5)*Y], F=p=>[p[0]/X+0.5,p[1]/Y+0.5], e=(a,b)=>hlEase(Math.max(0,Math.min(1,(t-a)/(b-a)))), A=att.map(M), D=def.map(M), a0=A[me], b0=D[me]; let ux=b0[0]-a0[0], uy=b0[1]-a0[1], l=Math.hypot(ux,uy); if(l<0.15){ ux=1; uy=0; l=1 } ux/=l; uy/=l;
  const W=H.w, brk=H.T-2.9, C=[(a0[0]+b0[0])/2,(a0[1]+b0[1])/2]; C[0]=Math.max(-X/2+3,Math.min(X/2-3,C[0])); C[1]=Math.max(-Y/2+2.6,Math.min(Y/2-2.6,C[1])); const near=e(W,W+0.8), off=e(brk,brk+1.3), r=0.35+1.75*off, sway=0.05*Math.sin(t*3.1+H.h%5)*near*(1-off), at=(s,r,p)=>[C[0]+ux*s*r-uy*p,C[1]+uy*s*r+ux*p], L=(p,q,w)=>[p[0]+(q[0]-p[0])*w,p[1]+(q[1]-p[1])*w];
  const oA=A.map(()=>null), oD=A.map(()=>null); [[A,-1,oA],[D,1,oD]].forEach(([S,s,o],z)=>{ const S0=S.map(p=>p.slice()); S[me]=L(S0[me],at(s,r,sway*s),near); if(t>W+0.45)o[me]=t<brk+0.7?"jaw":"cool"; else if(z)o[me]="jaw";
    const rest=[0,1,2,3,4].filter(i=>i!==me).sort((p,q)=>Math.hypot(S0[p][0]-C[0],S0[p][1]-C[1])-Math.hypot(S0[q][0]-C[0],S0[q][1]-C[1]));
    rest.forEach((i,n)=>{ const p=n%2?1:-1, w=e(W+0.7+0.25*n,W+2.1+0.3*n), to=n<2?at(s,(0.72-0.12*n)+(n?1.05:0.62)*off,p*(0.62-0.3*off)):at(s,2.7+0.5*(n-2),p*1.5); S[i]=L(S0[i],to,w); if(w>0.55)o[i]=n<2?"calm":"look" }) });
  const ex=[]; if(H.clear&&bench)bench.forEach((B,z)=>B.q.forEach((q,n)=>{ const s=z?1:-1, w=e(W+1.2+0.2*n,W+3.2+0.25*n), back=e(H.T-1.1,H.T+0.9), to=at(s,1.5+0.45*(n%2)+0.5*off,(n-(B.q.length-1)/2)*0.85+0.2), p=L(M(B.at(n)),to,w); ex.push({sd:z,q,p:F(L(p,M(B.at(n)),back*0.35)),sty:w>0.7?(n%2?"look":"jaw"):null}) }));
  return {att:A.map(F),def:D.map(F),oA,oD,ex,c:C,u:[ux,uy],off} }
/* what they do with themselves: him and the other man, the two who hold each of them back, and the ones who only look on */
function bbHeatPose(q,A,arm,s,T,p,sp){ const H=M3.show.hint&&M3.show.hint.heat; if(!H)return; const k=q.sty, me=[H.a,H.b], d=me.map(z=>Math.hypot(z[0]-p[0],z[1]-p[1])), own=d[0]<d[1]?0:1, to=k==="calm"?me[own]:k==="look"?H.c:d[own]<0.35?me[1-own]:H.c, y=(s.h>>>4)%2?1:-1, b=T*5.2+s.h%7; if(sp>2.4)return;
  A.act=1; A.face=Math.atan2(to[1]-p[1],to[0]-p[0]); A.wL=A.wR=0;
  if(k==="jaw"){ /* chest out and chin up, one hand telling him all about it */ const z=0.5+0.5*Math.sin(b), z2=0.5+0.5*Math.sin(b*0.63+1), n=y>0?"R":"L", o=y>0?"L":"R", far=Math.min(1,Math.max(0,(d[1-own]-1)/1.4)); A.lean=0.1+0.09*z2+0.1*far; arm(n,[0.34+0.16*z,0.2*y*(1-0.5*z),1.22+0.3*z],1); arm(o,[0.04+0.1*z2,-0.44*y,0.98+0.12*z2],1); A.roll=(A.roll||0)+0.05*Math.sin(b*0.5) }
  else if(k==="calm"){ /* a hand on his chest, the other arm round him, and walking him back */ A.lean=0.2; A.wide=Math.max(A.wide||0,0.08); A.cr=Math.max(A.cr,0.1); arm("L",[0.46,-0.14,1.36],1); arm("R",[0.44,0.2,1.3+0.03*Math.sin(b)],1) }
  else if(k==="cool"){ /* he has said it: hands out, who, me? */ const z=0.5+0.5*Math.sin(b*0.5); A.lean=-0.05; arm("L",[0.22,-0.5,1.05+0.14*z],1); arm("R",[0.22,0.5,1.05+0.14*z],1) }
  else { arm("L",[0.05,-0.34,1.05],0.9); arm("R",[0.05,0.34,1.05],0.9) } }
/* the camera goes in low, from the side of it, and stays there */
function bbHeatCam(w,T,H,narrow){ const cut=M3.camK!=="heat"; if(cut)M3.camAt=T; M3.camS=null; const u=T-(M3.camAt||T), sd=1, r=(narrow?8.6:7.4)-Math.min(0.9,u*0.16)+(H.big?2.2:0), a=Math.PI/2+(H.c[0]>0?0.28:-0.28); return {eye:[H.c[0]+Math.cos(a)*r,2.45+(H.big?0.7:0),H.c[1]+sd*Math.sin(a)*r],at:[H.c[0],1.32,H.c[1]],fov:narrow?40:33,cut,k:"heat"} }
