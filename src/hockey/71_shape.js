/* Where ten skaters stand (22 December 2026, night). Places are in the frame of the side with the puck: how far up the ice (0 its own boards, 1 theirs) and across it.
   Its own end: a breakout against a forecheck. Centre ice: three abreast with the defence behind and nobody over the blue line before the puck, against a pair backing
   off with the trackers inside. Their end: two at the points, one on the puck, one at the net and one on the half wall, against a man on the puck, one in front of the
   goalie, the centre low and the wingers out on the points. Places slide from one to the next as the puck moves; nothing snaps. The goalies are 0, the defence 1 and 2,
   the centre 3, the wingers 4 and 5; 1 and 4 keep the low side of the ice in this frame, 2 and 5 the high side. */
function hkShape(a,y){ const S=(v,p,q)=>{ const t=Math.max(0,Math.min(1,(v-p)/(q-p))); return t*t*(3-2*t) }, L=(P,Q,w)=>P.map((p,i)=>[p[0]+(Q[i][0]-p[0])*w,p[1]+(Q[i][1]-p[1])*w]), dy=y-0.5, ab=Math.abs(dy), st=dy<0?-1:1, Y=v=>0.5+st*v, m=S(ab,0.02,0.16);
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
  const w0=S(a,0.2,0.4), w1=S(a,0.62,0.73); let A=L(L(oA,nA,w0),zA,w1), D=L(L(oD,nD,w0),zD,w1);
  /* whoever is nearest goes to the puck, and stays between it and his goal: shared smoothly, so the job passes from man to man */
  const gx=0.933-a, gy=0.5-y, gl=Math.max(0.03,Math.hypot(gx,gy*0.43)), pr=[a+gx/gl*0.021,y+gy/gl*0.021], ws=D.map((p,i)=>i?Math.exp(-(((p[0]-pr[0])*60)**2+((p[1]-pr[1])*26)**2)/11):0), tw=ws.reduce((q,v)=>q+v,0)+1e-4; D=D.map((p,i)=>{ const w=ws[i]/tw*Math.min(1,tw*4)*0.85; return i?[p[0]+(pr[0]-p[0])*w,p[1]+(pr[1]-p[1])*w]:p });
  const cl=(p,i)=>[Math.max(0.035,Math.min(0.965,p[0])),Math.max(0.05,Math.min(0.95,p[1]))]; return {A:A.map(cl),D:D.map(cl)} }
