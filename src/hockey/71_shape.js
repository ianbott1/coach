/* Where ten skaters stand (22 December 2026, night). Places are in the frame of the side with the puck: how far up the ice (0 its own boards, 1 theirs) and across it.
   Its own end: a breakout against a forecheck. Centre ice: three abreast with the defence behind and nobody over the blue line before the puck, against a pair backing
   off with the trackers inside. Their end: two at the points, one on the puck, one at the net and one on the half wall, against a man on the puck, one in front of the
   goalie, the centre low and the wingers out on the points. Places slide from one to the next as the puck moves; nothing snaps. The goalies are 0, the defence 1 and 2,
   the centre 3, the wingers 4 and 5; 1 and 4 keep the low side of the ice in this frame, 2 and 5 the high side. */
/* and how a side plays shows in where they stand (23 December 2026, Ian on NHL 27: "you can see how playstyles impact a game as they should for our games"; until then the three systems scaled the shots and every side was drawn alike).
   so is the system of the side with the puck, sd the other's. Without it a forecheck sends two in on the puck and pinches the line; a trap sends one, to steer and not to chase, with four across centre ice; a cycle side stands as before.
   With it a cycle works from below the goal line, a forechecking side sends its defence up with the rush, a trapping side keeps a third man back. No system given: as before. */
function hkShape(a,y,so,sd){ const S=(v,p,q)=>{ const t=Math.max(0,Math.min(1,(v-p)/(q-p))); return t*t*(3-2*t) }, L=(P,Q,w)=>P.map((p,i)=>[p[0]+(Q[i][0]-p[0])*w,p[1]+(Q[i][1]-p[1])*w]), dy=y-0.5, ab=Math.abs(dy), st=dy<0?-1:1, Y=v=>0.5+st*v, m=S(ab,0.02,0.16);
  const put=(o)=>{ const ds=st<0?1:2, dw=3-ds, ws=st<0?4:5, ww=9-ws, r=[]; r[0]=o.g; r[ds]=o.ds; r[dw]=o.dw; r[3]=o.c; r[ws]=o.ws; r[ww]=o.ww; return r }, g1=[0.08,0.5+dy*0.1], g2=[0.918,0.5+dy*0.14];
  /* their end */
  const lo=S(a,0.8,0.9), hi=(p,q)=>[p[0]+(q[0]-p[0])*lo,p[1]+(q[1]-p[1])*lo];
  const zA=L([g1,[0.66,0.3],[0.66,0.7],[0.8,0.5],[0.87,0.3],[0.87,0.7]],put({g:g1,ds:hi([0.655,Y(Math.min(0.3,ab*0.7+0.08))],[0.665,Y(0.3)]),dw:hi([0.66,Y(-0.2)],[0.67,Y(-0.1)]),c:hi([0.795,Y(0.05)],[0.815,Y(0.2)]),ws:hi([0.865,Y(0.37)],[0.9,Y(0.38)]),ww:hi([0.885,Y(-0.06)],[0.888,Y(-0.04)])}),m);
  const zD=L([g2,[0.892,0.42],[0.892,0.58],[0.8,0.5],[0.745,0.33],[0.745,0.67]],put({g:g2,ds:hi([0.875,Y(0.2)],[0.922,Y(Math.max(0.12,ab*0.8))]),dw:hi([0.895,Y(-0.055)],[0.897,Y(-0.01)]),c:hi([0.825,Y(0.1)],[0.872,Y(0.17)]),ws:hi([0.72,Y(0.24)],[0.735,Y(0.25)]),ww:hi([0.755,Y(-0.14)],[0.785,Y(-0.05)])}),m);
  /* centre ice: the lanes, and the line */
  const lead=Math.min(0.055,Math.max(0,0.612-a)), nA=[g1,[a-0.15,0.34+dy*0.15],[a-0.17,0.66+dy*0.15],[a-0.02,0.5-dy*0.3],[a+lead,0.15+Math.max(0,-dy)*0.1],[a+lead,0.85-Math.max(0,dy)*0.1]], bk=Math.max(a+0.1,Math.min(0.72,a+0.2));
  const nD=[g2,[bk,0.38+dy*0.35],[bk,0.62+dy*0.35],[a+0.055,0.5+dy*0.55],[a+0.09,0.23+dy*0.12],[a+0.09,0.77+dy*0.12]];
  /* their own end: up the boards and through the middle, against one on the puck, two behind him and a pair on the line */
  const oA=[g1,[Math.max(0.05,Math.min(a-0.03,0.14)),0.3+dy*0.1],[Math.max(0.05,Math.min(a-0.03,0.14)),0.7+dy*0.1],[a+0.09,0.5+dy*0.35],[a+0.17,0.1],[a+0.17,0.9]], oD=[g2,[Math.max(0.38,a+0.27),0.3+dy*0.15],[Math.max(0.38,a+0.27),0.7+dy*0.15],[a+0.07,0.5+dy*0.6],[a+0.16,0.24+dy*0.12],[a+0.16,0.76+dy*0.12]];
  const mv=(P,Q,w)=>{ Q.forEach((q,i)=>{ if(q)P[i]=[p2(P[i][0],q[0],w),p2(P[i][1],q[1],w)] }) }, p2=(u,v,w)=>u+(v-u)*w;
  const lowS=y<0.5?4:5, farS=9-lowS, dS=y<0.5?1:2, dF=3-dS, set=o=>{ const r=[]; for(const k in o)r[k]=o[k]; return r };
  if(sd==="forecheck"){ mv(oD,set({[lowS]:[Math.max(0.05,a-0.015),y<0.5?Math.max(0.1,y-0.03):Math.min(0.9,y+0.03)],[farS]:[a+0.13,0.5-dy*0.25],[dS]:[Math.max(0.3,a+0.19),0.5+(y<0.5?-0.3:0.3)],[dF]:[Math.max(0.36,a+0.26),0.5-(y<0.5?-0.12:0.12)]}),1); mv(nD,set({1:[Math.max(a+0.07,bk-0.06),nD[1][1]],2:[Math.max(a+0.07,bk-0.06),nD[2][1]],[lowS]:[a+0.03,nD[lowS][1]]}),0.8) }
  if(sd==="trap"){ const wall=Math.max(0.5,Math.min(0.6,a+0.16)); mv(oD,set({3:[Math.max(a+0.12,0.3),0.5+dy*0.45],4:[wall-0.02,0.2],5:[wall-0.02,0.8],1:[wall+0.1,0.37],2:[wall+0.1,0.63]}),1); mv(nD,set({3:[Math.max(a+0.07,0.44),0.5+dy*0.6],4:[Math.max(a+0.06,0.55),0.2+dy*0.1],5:[Math.max(a+0.06,0.55),0.8+dy*0.1],1:[Math.max(bk,0.665),0.38+dy*0.25],2:[Math.max(bk,0.665),0.62+dy*0.25]}),1) }
  if(so==="cycle"){ mv(zA,set({3:[0.958,0.5+dy*0.45],[farS]:[0.898,0.5-dy*0.12],[lowS]:[0.905,y<0.5?0.1:0.9]}),0.55+0.45*lo) }
  if(so==="forecheck"){ mv(nA,set({[dS]:[a-0.07,nA[dS][1]]}),1); mv(zA,set({[dF]:[0.74,0.5-dy*0.7]}),0.8) }
  if(so==="trap"){ mv(nA,set({1:[a-0.2,nA[1][1]],2:[a-0.2,nA[2][1]],3:[a-0.08,nA[3][1]]}),1); mv(zA,set({3:[0.715,0.5-dy*0.2]}),0.85) }
  const w0=S(a,0.2,0.4), w1=S(a,0.62,0.73); let A=L(L(oA,nA,w0),zA,w1), D=L(L(oD,nD,w0),zD,w1);
  /* whoever is nearest goes to the puck, and stays between it and his goal: shared smoothly, so the job passes from man to man */
  const gx=0.933-a, gy=0.5-y, gl=Math.max(0.03,Math.hypot(gx,gy*0.43)), pr=[a+gx/gl*0.021,y+gy/gl*0.021], ws=D.map((p,i)=>i?Math.exp(-(((p[0]-pr[0])*60)**2+((p[1]-pr[1])*26)**2)/11):0), tw=ws.reduce((q,v)=>q+v,0)+1e-4; D=D.map((p,i)=>{ const w=ws[i]/tw*Math.min(1,tw*4)*0.85*(sd==="trap"?0.2+0.8*S(a,0.5,0.7):1); return i?[p[0]+(pr[0]-p[0])*w,p[1]+(pr[1]-p[1])*w]:p });
  const cl=(p,i)=>[Math.max(0.035,Math.min(0.965,p[0])),Math.max(0.05,Math.min(0.95,p[1]))]; return {A:A.map(cl),D:D.map(cl)} }
