(()=>{ const G={nfl:['football-coach-pro','Dallas',5],cfb:['football-coach','Oregon',5],nba:['basketball-coach-pro','Boston',5],ncaab:['basketball-coach','Kansas',5],nhl:['hockey-coach-pro','Boston',7],epl:['soccer-coach','Arsenal',3],mlb:['baseball-coach-pro','Boston',7]};
const S={}, add=(n,k,o)=>S[n]=Object.assign({g:G[k][0],t:G[k][1],s:G[k][2]},o);
const fly=(P,A,fov)=>`const P=${JSON.stringify(P)}, A=${JSON.stringify(A)}; return {eye:L.cr(P,u/2.2),at:L.cr(A,u/2.2),fov:${fov}}`;
add('fly_nfl','nfl',{at:14,d:2.2,cam:fly([[-26,21,33],[-16,12,20],[-3,5.6,8],[17,4.2,-1]],[[-6,0,-16],[2,1,-16],[24,2,-16],[62,8,-16]],60)});
add('fly_cfb','cfb',{at:14,d:2.2,cam:fly([[26,21,33],[16,12,20],[3,5.6,8],[-17,4.2,-1]],[[6,0,-16],[-2,1,-16],[-24,2,-16],[-62,8,-16]],60)});
add('fly_epl','epl',{at:12,d:2.2,cam:fly([[26,21,36],[16,12,22],[3,5.6,9],[-17,4.2,0]],[[8,0,-16],[-2,1,-16],[-24,2,-16],[-62,8,-16]],60)});
add('fly_mlb','mlb',{at:12,d:2.2,cam:fly([[34,30,-104],[20,18,-84],[8,8,-56],[-2,4.4,-33]],[[0,0,-24],[0,1,-20],[0,1.5,-8],[0,4,12]],60)});
add('fly_nba','nba',{at:12,d:2.2,cam:fly([[-8,8.6,13.5],[-5.5,6,8.5],[-1.5,3.9,3],[6,3.4,-0.8]],[[-1.5,0,-6],[1.5,1,-6],[9,2.4,-6],[24,4.6,-8]],62)});
add('fly_ncaab','ncaab',{at:12,d:2.2,cam:fly([[8,8.6,13.5],[5.5,6,8.5],[1.5,3.9,3],[-6,3.4,-0.8]],[[1.5,0,-6],[-1.5,1,-6],[-9,2.4,-6],[-24,4.6,-8]],62)});
add('fly_nhl','nhl',{at:12,d:2.2,cam:fly([[-14,12,20],[-9,8,12],[-2,4.6,4],[11,3.4,-1]],[[-3,0,-9],[2,1,-9],[15,1.8,-9],[38,5,-10]],62)});
/* one man for the whole shot: lk = chosen when the shot starts */
const own=(k,at,d,o)=>add(k,k.split('_').find(q=>G[q]),Object.assign({at,d},o||{}));
const H=`const sb=()=>{ let m=st.lk&&men.find(q=>q.id===st.lk&&q.w); if(!m){ m=L.sub(men,bl,{}); if(m)st.lk=m.id } return m }; const m=sb(); if(!m)return null; const P=L.ease(st,'p',[m.w[0],0,m.w[1]],dt,10); `;
/* long lens on him from a fixed side: dx,h,dz off him */
const lens=(dx,h,dz,fov,ay,drift)=>H+`return {eye:[P[0]+(${dx})+(${drift||0})*u,${h},P[2]+(${dz})],at:[P[0],${ay||1.05},P[2]],fov:${fov},k:'cu'}`;
add('nfl_1','nfl',{at:62.2,d:4,cam:lens(3.5,1.3,13,17,1.05)});
own('nfl_2',68.6,3.4);
add('cfb_1','cfb',{at:33.6,d:4.5,cam:H+`const g=Math.sign(st.g||(st.g=Math.sign(-m.w[0])||1)); return {eye:[P[0]+(st.sx||(st.sx=(M3.show&&M3.show.dir)||-1))*15,1.5,P[2]+3.5],at:[P[0],1.1,P[2]],fov:16,k:'cu'}`});
own('cfb_2',40.4,3.6);
own('nba_1',14,4); add('nba_2','nba',{at:18.6,d:4,cam:`const g=st.g||(st.g=Math.sign(bl?bl[0]:1)||1); return {eye:[g*8.2,1.1,10.5],at:L.ease(st,'a',bl?[bl[0]*.6+g*12.8*.4,1.9+Math.min(1,bl[1]*.2),bl[2]*.6]:[g*12.8,2.2,0],dt,5),fov:30,k:'cu'}`});
add('nba_3','nba',{at:18.6,d:4,cam:`const g=st.g||(st.g=Math.sign(bl?bl[0]:1)||1); return {eye:[g*12.4,5.2,.9],at:L.ease(st,'a',bl?[bl[0],Math.min(3,bl[1]),bl[2]]:[g*12.8,2.2,0],dt,5),fov:58}`});
add('ncaab_1','ncaab',{at:.6,d:4,cam:`const g=st.g||(st.g=Math.sign(bl?bl[0]:1)||1); const b=bl||[g*8,2,0]; if(!st.s&&b[1]>2.6)st.s=[b[0],b[2]]; return {eye:L.ease(st,'e',st.s?[st.s[0]-g*2.2,2.0,st.s[1]*1.25]:[b[0]-g*2.6,2.0,b[2]*1.25],dt,4),at:L.ease(st,'a',[b[0]*.45+g*12.8*.55,Math.max(1.8,b[1]*.5+1.2),b[2]*.45],dt,5),fov:44}`});
own('ncaab_2',4.4,2.4);
own('nhl_1',33.8,2.4); own('nhl_2',36,4); add('nhl_3','nhl',{at:36.4,d:4,cam:`const g=st.g||(st.g=1)*(bl&&bl[0]<0?-1:1); st.g=g; return {eye:[g*33,2.1,4.2],at:[g*26.2,.75,0],fov:30}`});
own('epl_1',17,5); own('epl_2',13,3.6); add('epl_3','epl',{at:10.4,d:3.4,cam:`const g=st.g||(st.g=Math.sign(bl?bl[0]:1)||1); return {eye:[g*56.5,1.5,5.8],at:L.ease(st,'a',bl?[bl[0]*.6+g*52*.4,Math.max(1.1,bl[1]*.7),bl[2]*.6]:[g*50,1,0],dt,6),fov:34}`});
own('mlb_1',61.8,3); add('mlb_2','mlb',{at:54.6,d:3.4,cam:`return {eye:[1.9,1.15,4.6],at:L.ease(st,'a',[0,1.5+Math.min(3.5,(bl?bl[1]:0)*.12),-6],dt,4),fov:36}`}); own('mlb_3',58,3.6);
const DK=(x,h,z,fov)=>`const g=st.g||(st.g=Math.sign(bl?bl[0]:1)||1); const b=bl||[g*11,2,0]; return {eye:[g*(${x}),${h},${z}],at:L.ease(st,'a',[g*11.6*.65+b[0]*.35,1.45+Math.min(1.9,b[1]*.42),b[2]*.35],dt,5),fov:${fov}}`;
const dk=(n,t,s,at,c,d,l)=>S[n]={g:l||'basketball-coach-pro',t,s,at,d:d||2.6,cam:c};
dk('dk_a','Dallas',2,1.5,DK(9.2,.7,6.2,40)); dk('dk_b','Dallas',2,17.4,DK(14.6,1.0,5.6,42)); dk('dk_c','Dallas',2,27.9,DK(9.2,.7,6.2,40)); dk('dk_d','Dallas',2,43.7,DK(7,1.2,1.6,46)); dk('dk_e','Phoenix',9,1.5,DK(14.6,1.0,5.6,42)); dk('dk_f','Phoenix',9,12,DK(9.2,.7,6.2,40)); dk('dk_g','Phoenix',9,22.6,DK(7,1.2,1.6,46)); 
const TH=`const g=st.g||(st.g=Math.sign(bl?bl[0]:1)||1); const b=bl||[g*6,2,0]; if(!st.s){ const e=M3.evs.find(e=>e.kind==='rel'&&e.shot); if(!e&&u<1.4){ st.b=b } } const f=st.f||(b[1]>2.7?(st.f=b.slice()):b); const n=Math.hypot(g*11.9-f[0],f[2])||1, dx=(g*11.9-f[0])/n, dz=-f[2]/n; return {eye:L.ease(st,'e',[f[0]-dx*3.4+dz*.9,1.75,f[2]-dz*3.4-dx*.9],dt,5),at:L.ease(st,'a',[f[0]+dx*n*.6,1.7+Math.min(2,b[1]*.3),f[2]+dz*n*.6],dt,5),fov:42}`;
dk('th_a','Kansas',5,1.2,TH,3.2,'basketball-coach'); dk('th_b','Kentucky',8,1.4,TH,3.2,'basketball-coach'); dk('th_c','Kentucky',8,11.8,TH,3.2,'basketball-coach'); dk('th_d','Duke',3,8.8,TH,3.2,'basketball-coach'); 
dk('da_a','Dallas',2,2.7,DK(14.4,1.3,4.6,44),2.4); dk('da_b','Dallas',2,18.6,DK(14.4,1.3,4.6,44),2.4); dk('da_d','Dallas',2,44.9,DK(9.6,1.0,4.6,44),2.4); dk('da_e','Phoenix',9,2.7,DK(9.6,1.0,4.6,44),2.4); dk('da_f','Phoenix',9,13.1,DK(14.4,1.3,4.6,44),2.4); dk('da_g','Phoenix',9,23.7,DK(9.6,1.0,4.6,44),2.4); dk('da_h','Phoenix',9,50.1,DK(14.4,1.3,4.6,44),2.4); dk('ta','Kansas',5,2.2,TH,4,'basketball-coach');

add('A_nfl','nfl',{at:62.5,d:2.7,rate:[[0,1],[.9,.45],[2.0,1]],cam:lens(3.2,1.2,13,14,1.08)}); own('B_nfl',69.3,2.3);
add('A_cfb','cfb',{at:34.0,d:2.7,rate:[[0,1],[.5,.5]],cam:S.cfb_1.cam.replace('fov:16','fov:15')}); own('B_cfb',42.2,2.4);
const D2=(e,f)=>`const g=st.g||(st.g=Math.sign(bl?bl[0]:1)||1); const b=bl||[g*11,2,0]; return {eye:[g*(${e[0]}),${e[1]},${e[2]}],at:L.ease(st,'a',[g*11.4*.6+b[0]*.4,1.7+Math.min(1.5,b[1]*.4),b[2]*.4],dt,5),fov:${f}}`;
dk('A_nba','Dallas',2,18.35,D2([14.4,1.0,5.2],33),2.4); dk('B_nba','Dallas',2,19.35,D2([14.5,4.3,-2.2],50),2.6); S.B_nba.rate=.45;
dk('C_nba','Dallas',2,19.2,D2([8.6,.8,3.4],44),2.6); S.C_nba.rate=.5; dk('D_nba','Dallas',2,20.6,'return null',3.2);
dk('A_ncaab','Kansas',5,3.15,TH,3,'basketball-coach'); own('B_ncaab',4.5,2.3); S.B_ncaab.rate=.8;
own('A_nhl',38.0,2.6); own('B_nhl',33.9,2.2); own('A_epl',18.4,2.6); own('B_epl',14.5,2.3);
add('A_mlb','mlb',{at:54.75,d:2.9,rate:[[0,1],[.45,.4],[1.6,1]],cam:S.mlb_2.cam}); own('B_mlb',58.6,2.3);
dk('A2_nba','Dallas',2,19.05,D2([14.3,.9,4.3],38),2.8); S.A2_nba.rate=[[0,1],[.45,.38],[2.0,.7]]; dk('B2_nba','Dallas',2,20.62,'return null',1.9); S.B2_nba.rate=.5;
own('A2_epl',18.4,2.7,{rate:.84}); own('A2_nhl',38.0,2.7,{rate:.73});
add('A2_cfb','cfb',{at:34.1,d:2.7,rate:[[0,.9],[.5,.5]],cam:S.cfb_1.cam.replace('fov:16','fov:11.5')});
for(const k of ['nfl','cfb']){ S['B2_'+k]=Object.assign({},S['B_'+k],{cam:"return {eye:L.ease(st,'e',c.eye,dt,5),at:L.ease(st,'a',c.at,dt,5),fov:c.fov,k:c.k}"}) }
for(const k of ['nfl','cfb','nhl']){ S['B3_'+k]=Object.assign({},S['B_'+k],{pre:'window.__log=[]',cam:"__log.push([u,c.fov,...c.eye,...c.at].map(v=>+v.toFixed(3))); return {eye:L.ease(st,'e',c.eye,dt||1/60,5),at:L.ease(st,'a',c.at,dt||1/60,5),fov:L.ease(st,'f',[c.fov],dt||1/60,5)[0],k:c.k}"}) }
add('A3_mlb','mlb',{at:54.75,d:2.9,rate:[[0,1],[.45,.4],[1.6,1]],cam:"return {eye:[1.75,1.1,3.0],at:L.ease(st,'a',[.35,1.35+Math.min(3.2,(bl?bl[1]:0)*.12),-6],dt,4),fov:43}"});
S.A4_mlb=Object.assign({},S.A3_mlb,{d:2.3,rate:[[0,.55],[.45,.285]]});
for(const k of ['A3','A4'])S['L_'+k]=Object.assign({},S[k+'_mlb'],{pre:'window.__sw=[]',d:1.6,cam:S.A3_mlb.cam.replace('return {',"const bb=men.find(q=>q.pose==='bat'); const ss=bb&&M3.st.get(bb.id); __sw.push([u.toFixed(3),T.toFixed(3),bb?bb.id:'-',bb?JSON.stringify(bb.pv):'',bb&&bb.pu,'lb',M3.lb,'pth',M3.pth,'ang',ss&&ss.ang&&ss.ang.toFixed(2),'x',bb&&bb.w&&bb.w.map(v=>+v.toFixed(2)),'ball',bl&&bl.map(v=>+v.toFixed(2))].join(' ')); return {")});
for(const [k,at] of [['nfl',67.2],['cfb',40.4],['nhl',32.4],['epl',13],['ncaab',3.6],['mlb',54.75]]) own('J_'+k,at,5); S.J_mlb.cam=S.A3_mlb.cam; S.J_mlb.d=1.3; dk('J_nba','Dallas',2,20.6,'return null',4);
for(const [k,l,m,at,d] of [['nfl','football','spike',67.9,3],['cfb','football','spike',40.3,3],['nhl','hockey','glide',32.6,2.6],['epl','soccer','slide',13.2,2.8],['ncaab','basketball','pump',4.2,2.2]]) own('K_'+k,at,d,{pre:"M3_JOYS."+l+"[0]=['"+m+"']"});
own('D_epl',13.2,2.8,{pre:"M3_JOYS.soccer[0]=['slide']; window.__sw=[]; { const f=m3Joy; m3Joy=function(q,A,arm,s,T,K,p,sp,a,hero,mb,md){ const r=f.apply(this,arguments); if(a>.02&&(hero||md<3||!M3.mob))window.__sw.push([T.toFixed(2),q.id||s.h,hero?1:0,sp.toFixed(1),a.toFixed(2),s.jy&&s.jy.m,s.jy&&(+s.jy.v).toFixed(1),(A.kn2||0).toFixed(2),M3.partyK,M3.mob&&M3.mob.id].join(' ')); return r } }"});
const LOGP="window.__sw=[]; { let k=null,c=null; const f=m3Frame; m3Frame=function(){ const r=f.apply(this,arguments); if(M3.partyK!==k){ k=M3.partyK; window.__sw.push('party u='+(window.__u||0).toFixed(2)+' key '+JSON.stringify(k).slice(0,60)) } return r } }";
for(const [k,g,t,s0,wk] of [['nflChi','football-coach-pro','Chicago',1,15],['nflGB','football-coach-pro','Green Bay',6,16],['nflBuf','football-coach-pro','Buffalo',3,17],['cfbMin','football-coach','Minnesota',1,11]]) S['P_'+k]={g,t,s:s0,wk,at:1,d:18,rate:8,pre:LOGP,cam:'return null'};
for(const k of ['nflChi','nflGB','nflBuf','cfbMin'])S['Q_'+k]=Object.assign({},S['P_'+k],{pre:'',d:6});
for(const [k,g,t,s0,wk] of [['epl','soccer-coach','Arsenal',3,18],['mlb','baseball-coach-pro','Boston',7,0]])S['W_'+k]={g,t,s:s0,wk,at:8,d:4,rate:4,pre:"{ const w0=wxLiveNow; const z={kind:'snow',sev:1,temp:30,wind:9,mon:0,dome:false}; wxLiveNow=()=>z; M3.w=null; const W=M3.W; for(const k in M3)if(M3[k]&&M3[k].sky&&M3[k].C)M3[k].sky=null }",cam:'return null'};
{ const sn=(k,src,o)=>S[k]=Object.assign({},S[src],{g:'football-coach-pro',t:'Chicago',s:1,wk:15},o); sn('fly_snow','fly_nfl',{at:14}); sn('A_snow','A_nfl',{at:3.6}); sn('T_snow','B3_nfl',{at:5,d:8,rate:1}); sn('G_snow','B3_nfl',{at:1,d:6,rate:1,cam:'return null'}); }
{ const EZ="return {eye:L.ease(st,'e',c.eye,dt||1/60,5),at:L.ease(st,'a',c.at,dt||1/60,5),fov:L.ease(st,'f',[c.fov],dt||1/60,5)[0],k:c.k}", J=(l,m)=>"M3_JOYS."+l+"[0]=['"+m+"']";
S.B_snow=Object.assign({},S.T_snow,{at:7.88,d:2.3,cam:EZ,pre:J('football','spike')});
own('B4_cfb',40.36,2.3,{cam:EZ,pre:J('football','spike')}); own('B4_nhl',32.62,1.9,{cam:EZ,pre:J('hockey','glide')});
const HERO=(ang,r,h,f)=>"const h=men.find(q=>M3.mob&&q.id===M3.mob.id&&q.w); if(h)st.p=h.w.slice(); const p=L.ease(st,'q',st.p||[0,0],dt||1/60,9); if(!st.d){ const a=Math.atan2(c.eye[2]-p[1],c.eye[0]-p[0])+("+ang+"); st.d=[Math.cos(a),Math.sin(a)] } return {eye:[p[0]+st.d[0]*"+r+","+h+",p[1]+st.d[1]*"+r+"],at:[p[0],1.0,p[1]],fov:"+f+",k:'party'}";
[[.9,'a'],[-.9,'b'],[1.7,'c']].forEach(([a,n])=>own('B4'+n+'_epl',13.75,2.2,{cam:HERO(a,7.5,1.0,34),pre:J('soccer','slide')})); }
S.A5_mlb=Object.assign({},S.A3_mlb,{at:54.95,d:2.4,rate:[[0,.8],[.2,.3],[1.75,.8]]}); S.A5s_mlb=Object.assign({},S.A5_mlb,{cam:"return {eye:[3.4,1.25,2.6],at:L.ease(st,'a',[.5,1.2+Math.min(2.6,(bl?bl[1]:0)*.1),-3],dt,4),fov:40}"});
{ const sn=(k,o)=>S[k]=Object.assign({},S.A_nfl,{g:'football-coach-pro',t:'Chicago',s:1,wk:15,rate:1,d:2.6},o);
sn('C1_snow',{at:5.35}); sn('C2_snow',{at:5.35,cam:"return {eye:L.ease(st,'e',c.eye,dt||1/60,5),at:L.ease(st,'a',c.at,dt||1/60,5),fov:15,k:c.k}"});
sn('C3_snow',{at:5.35,rate:[[0,1],[1.0,.6]],cam:"const h=men.find(q=>q.w&&q.id===(M3.party||{}).id)||men.filter(q=>q.w).sort((a,b)=>Math.hypot(a.w[0]-bl[0],a.w[1]-bl[2])-Math.hypot(b.w[0]-bl[0],b.w[1]-bl[2]))[0]; return {eye:L.ease(st,'e',[-58.5,1.5,-9],dt||1/60,5),at:L.ease(st,'a',[bl[0],Math.max(1.1,bl[1]*.8),bl[2]],dt||1/60,7),fov:24}"}); }
{ const sn=(k,cam,at,o)=>S[k]=Object.assign({},S.A_nfl,{g:'football-coach-pro',t:'Chicago',s:1,wk:15,rate:1,d:2.6,at:at||5.35,cam},o);
sn('D1_snow',lens(3.2,1.2,-13,14,1.08)); sn('D2_snow',lens(5,1.0,9,20,1.08)); sn('D3_snow',lens(3.2,2.6,17,12,1.08)); sn('D4_snow',lens(9,1.1,4,17,1.15)); }
S.K_mlb=Object.assign({},S.A5_mlb,{pre:'window.__sw=[]',cam:S.A5_mlb.cam.replace('return {',"const bb=window.__bb?men.find(q=>q.id===__bb):men.find(q=>q.pose==='bat'); if(bb)window.__bb=bb.id; const ss=bb&&M3.st.get(bb.id); const oth=men.filter(q=>q.w&&bb&&bb.w&&q!==bb&&Math.hypot(q.w[0]-bb.w[0],q.w[1]-bb.w[1])<3).map(q=>q.id+'/'+q.pose); __sw.push([u.toFixed(3),T.toFixed(3),bb?bb.id:'-',bb&&bb.pose,bb&&bb.box,'pv',bb&&JSON.stringify(bb.pv),'pu',bb&&bb.pu,'sw',ss&&JSON.stringify(ss.sw),'pe',ss&&JSON.stringify(ss.pe),'x',bb&&bb.w&&bb.w.map(v=>+v.toFixed(2)),'pos',bb&&(m3Pos(bb.id,T)||[]).map(v=>+v.toFixed(2)),'oth',oth.join(',')].join(' ')); return {")});
S.A6_mlb=Object.assign({},S.A5_mlb,{d:2.6,rate:[[0,.8],[.2,.35],[1.35,.6],[1.9,.9]]}); S.A7_mlb=Object.assign({},S.A6_mlb,{cam:S.A5s_mlb.cam});
{ const v=(k,e,a,f)=>S[k]=Object.assign({},S.A6_mlb,{cam:"return {eye:["+e+"],at:["+a+"],fov:"+f+"}"}); v('F1_mlb','-3.6,1.15,-2.6','.95,1.25,0',34); v('F2_mlb','-1.9,.9,-4.8','1.0,1.3,0',32); v('F3_mlb','4.6,1.2,-3.6','.9,1.25,0',32); }
S.A8_mlb=Object.assign({},S.A6_mlb,{cam:"return {eye:[4.7-.25*u,.95,-3.5],at:[.75,1.32,0],fov:25}"});
dk('N_nba','Dallas',2,19.05,D2([10.2,2.7,1.9],52),2.8); S.N_nba.rate=[[0,1],[.45,.38],[2.0,.7]]; dk('N_ncaab','Kansas',5,3.6,"const g=Math.sign(bl?bl[0]:1)||1; return {eye:[g*10.6,2.5,2.0],at:[g*12.7,2.85,0],fov:40}",3.2,'basketball-coach'); S.N_ncaab.rate=.4;
add('SW_a','mlb',{at:54.35,d:2.6,rate:.5,cam:"const m=men.find(q=>q.pose==='bat'&&q.w)||men.find(q=>q.id===st.id&&q.w); if(m){ st.id=m.id; st.p=st.p||[m.w[0],m.w[1]] } const P=st.p||[1,0]; return {eye:[P[0]+3.6,1.35,P[1]-0.2],at:[P[0],1.05,P[1]],fov:40}"});
add('SW_b','mlb',{at:54.35,d:2.6,rate:.5,cam:"const m=men.find(q=>q.pose==='bat'&&q.w)||men.find(q=>q.id===st.id&&q.w); if(m){ st.id=m.id; st.p=st.p||[m.w[0],m.w[1]] } const P=st.p||[1,0]; return {eye:[P[0]-0.6,1.35,P[1]-3.8],at:[P[0],1.05,P[1]],fov:40}"});
add('SW_c','mlb',{at:54.35,d:2.6,rate:.5,cam:"const m=men.find(q=>q.pose==='bat'&&q.w)||men.find(q=>q.id===st.id&&q.w); if(m){ st.id=m.id; st.p=st.p||[m.w[0],m.w[1]] } const P=st.p||[1,0]; return {eye:[P[0]+2.6,1.5,P[1]-2.6],at:[P[0],1.05,P[1]],fov:40}"});
S.SWL_mlb=Object.assign({},S.SW_a,{pre:"window.__sw=[]; const f=m3BallAt; m3BallAt=function(w,T,dt,own,men){ const p=f.apply(this,arguments); const b=men.find(q=>q.pose==='bat'), z=M3.bdr, F=v=>v?v.map(x=>(+x).toFixed(2)).join(','):'-'; if(window.__u>=0)window.__sw.push([window.__u.toFixed(2),b&&b.pv?b.pv[0].toFixed(3):'-','ball',F(p),'hands',F(z&&z.h),'tip',F(z&&z.e),'k',z&&z.k.toFixed(2),'man',b&&b.w?F(b.w):'-','lb',M3.lb].join(' ')); return p }"});
{ const FC='const L0=men.filter(q=>q.head&&q.chest).sort((a,b)=>a.id<b.id?-1:1), n=Math.min(L0.length-1,Math.floor(u/.1)), m=L0[n]; if(!m)return null; const a=m.ang, h=m.head, t=(n%2?.55:.0); return {eye:[h[0]+Math.cos(a+t)*1.15,h[1]-.22,h[2]+Math.sin(a+t)*1.15],at:[h[0],h[1]-.26,h[2]],fov:21}'; dk('FC_nba','Dallas',2,18.4,FC,1.2); add('FC_epl','epl',{at:12.5,d:1.2,cam:FC}); add('FC_mlb','mlb',{at:54.35,d:1.2,cam:FC}); for(const k of ['nba','epl','mlb'])S['FC_'+k].rate=.05 }
{ const KC=(o,sd,h,f)=>`const g=st.g||(st.g=Math.sign(bl?bl[0]:1)||1); if(!st.m&&bl){ const r=men.filter(q=>q.w).sort((a,b)=>Math.hypot(a.w[0]-bl[0],a.w[1]-bl[2])-Math.hypot(b.w[0]-bl[0],b.w[1]-bl[2]))[0]; st.m=r&&r.id } const m=men.find(q=>q.id===st.m)||{w:[bl[0],bl[2]]}; const p=L.ease(st,'p',[m.w[0],1,m.w[1]],dt,7); return {eye:[p[0]-g*(${o}),${h},p[2]+(${sd})],at:L.ease(st,'a',[p[0]*.6+(bl?bl[0]:p[0])*.4,.8,p[2]*.6+(bl?bl[2]:p[2])*.4],dt,8),fov:${f}}`; add('KS_epl','epl',{at:18.6,d:1.6,rate:.6,cam:KC(1,4.6,1.1,42)}); add('KS2_epl','epl',{at:18.6,d:1.6,rate:.6,cam:KC(5.5,-2.6,1.7,46)}) }

{ const STR=(back,side,h,f)=>`const e=M3.evs.filter(v=>v.kind==='rel'&&v.v>16&&Math.abs(v.t-T)<0.7).sort((a,b)=>b.v-a.v)[0]; if(e&&!st.e){ st.e=e.id; st.d=e.dir } const m=men.find(q=>q.id===st.e&&q.w)||L.sub(men,bl,{}); if(!m)return null; const d=st.d||0, cc=Math.cos(d), n=Math.sin(d), p=L.ease(st,'p',[m.w[0],0,m.w[1]],dt,14); return {eye:[p[0]-cc*(${back})-n*(${side}),${h},p[2]-n*(${back})+cc*(${side})],at:[p[0]+cc*.5,.8,p[2]+n*.5],fov:${f}}`;
const X=(k,t,s,at,cam)=>{ add(k,'epl',{at,d:1.3,rate:.7,cam}); S[k].t=t; S[k].s=s };
X('Z1_epl','Arsenal',3,11.45,STR(0,4.2,1.1,42)); X('Z2_epl','Arsenal',3,40.45,STR(0,4.2,1.1,46)); X('Z3_epl','Arsenal',3,78.65,STR(0,4.2,1.1,42)); X('Z4_epl','Arsenal',3,84.95,STR(0,4.2,1.1,42)); X('Y2_epl','Arsenal',3,40.45,STR(0,-4,1.2,46)); X('Y1_epl','Arsenal',3,11.45,STR(.6,-4.4,.9,44)); X('V1_epl','Chelsea',4,109.85,STR(0,-4,1.2,46)); X('V2_epl','Chelsea',4,32.25,STR(0,-4,1.2,50)); X('V3_epl','Chelsea',4,92.05,STR(0,4,1.2,50)); S.N2_ncaab=Object.assign({},S.N_ncaab,{at:4.55,d:2.4}); S.A2_ncaab=Object.assign({},S.A_ncaab,{at:3.15,d:2.2}); X('Y3_epl','Arsenal',3,18.7,STR(.4,4.4,.9,44)); X('Y4_epl','Arsenal',3,18.7,STR(.4,-4.4,.9,44)); S.A3_nba=Object.assign({},S.A2_nba,{at:19.65}); S.LG_epl=Object.assign({},S.Y1_epl,{at:11,d:9.5,rate:1,pre:"window.__sw=[]; const f=m3Cam; m3Cam=function(w,T,dt,men,bl){ const h=M3.show&&M3.show.hint||{}; if(window.__u>=0&&bl){ const e=M3.evs.filter(v=>v.kind==='rel'&&Math.abs(v.t-T)<.05)[0], n=men.filter(q=>q.w).sort((a,b)=>Math.hypot(a.w[0]-bl[0],a.w[1]-bl[2])-Math.hypot(b.w[0]-bl[0],b.w[1]-bl[2]))[0]; window.__sw.push([window.__u.toFixed(2),(T%1e5).toFixed(2),'rp',M3.rp?1:0,'ball',bl.map(v=>v.toFixed(1)).join(),'gk',h.gk?h.gk.t.toFixed(2):'-','rel',e?e.id.slice(-6)+' v'+Math.round(e.v)+' '+(e.t-T).toFixed(2):'-','near',n&&n.id.slice(-6)].join(' ')) } return f.apply(this,arguments) }"}); X('KICK_epl','Arsenal',3,11.45,STR(1.0,-4.0,.75,40)); S.KICK_epl.d=1.6; S.GOAL_epl=Object.assign({},S.A2_epl); S.RIM_ncaab=Object.assign({},S.N2_ncaab,{cam:S.N_ncaab.cam.replace('fov:40','fov:31')}); S.DUNK_nba=Object.assign({},S.A2_nba,{at:19.65}); S.HANG_nba=Object.assign({},S.B2_nba,{at:21.22}); S.SHOOT_ncaab=Object.assign({},S.A_ncaab,{at:3.3,d:1.6}); S.CEL_ncaab=Object.assign({},S.B_ncaab,{at:5.1}); S.RIM2_ncaab=Object.assign({},S.N2_ncaab,{cam:"const g=Math.sign(bl?bl[0]:1)||1; return {eye:[g*11.15,4.15,1.75],at:[g*12.72,2.98,0],fov:38}"}); S.HANG2_nba=Object.assign({},S.B2_nba,{at:20.95}); for(const [k,a,tm,sd] of [['P1',3.25,'Dallas',2],['P2',30.25,'Dallas',2],['P3',46.65,'Dallas',2]]){ S[k+'_nba']=Object.assign({},S.A2_nba,{at:a,t:tm,s:sd,d:2.8}) } S.DUNK1_nba=S.P1_nba; S.HANG1_nba=Object.assign({},S.B2_nba,{at:4.78}); S.DUNK5_nba=Object.assign({},S.P1_nba,{at:2.4,d:2.7,rate:[[0,1],[1.6,.75],[2.15,1]]}); S.HANG5_nba=Object.assign({},S.B2_nba,{at:4.72,d:1.7,rate:.9}); /*STR*/ }
/* second cut, 28 December 2026: the band, and a manager who reacts; the games' own cameras (full match, so the times are scout2.js's) */
add('RUN_cfb','cfb',{at:103.6,d:6.4,m:'full'});
/* the same run from in front of him, low: he comes at the camera and into the end zone */
add('RUNLOW_cfb','cfb',{at:106.5,d:3.4,m:'full',cam:H+`const d=st.d||(st.d=(M3.show&&M3.show.dir)||-1); return {eye:[P[0]+d*10,1.0,P[2]+3.0],at:[P[0],1.05,P[2]],fov:19,k:'cu'}`});
add('BAND1_cfb','cfb',{at:123.5,d:2,m:'full'});
add('BAND2_cfb','cfb',{at:125.5,d:2.6,m:'full'});
add('BANDC_cfb','cfb',{at:126.9,d:2.2,m:'full'});
add('BOSS_epl','epl',{at:204.6,d:2.6,m:'full'});
/* c: [which clip, ms into it] instead of at: see scout3.js. Z_ shots are rough looks at a whole moment */
{ const SN={g:'football-coach-pro',t:'Chicago',s:1,wk:15}, FR=(f,x,y,z)=>H+`const d=st.d||(st.d=(M3.show&&M3.show.dir)||-1); return {eye:[P[0]+d*${x},${y},P[2]+${z}],at:[P[0],1.05,P[2]],fov:${f},k:'cu'}`;
S.Z_run=Object.assign({},SN,{c:[3,3500],d:9}); S.Z_bat=Object.assign({},SN,{m:'full',c:[4,13500],d:5});
S.RUN_snow=Object.assign({},SN,{c:[3,6200],d:4,cam:FR(19,10,1.0,3)}); 
dk('Z_dunk','Dallas',2,0,'return null',5); S.Z_dunk.c=[1,300]; dk('Z_dunk2','Boston',5,0,'return null',4); S.Z_dunk2.c=[2,300];
add('Z_epl','epl',{c:[1,100],d:16}); add('Z_epl3','epl',{c:[3,100],d:12}); add('Z_nhl','nhl',{c:[2,300],d:10}); add('Z_mlb','mlb',{c:[1,100],d:14}); add('Z_ncaab','ncaab',{c:[1,600],d:6}); }
{ const EV="window.__sw=[]; { const seen=new Set(); let bp=null; const f=m3Cam; m3Cam=function(w,T,dt,men,bl){ if(window.__u>=0){ for(const e of M3.evs||[]){ const k=e.kind+(e.id||'')+Math.round(e.t*100); if(!seen.has(k)){ seen.add(k); __sw.push('u='+__u.toFixed(2)+' T='+T.toFixed(2)+' '+e.kind+' t='+(+e.t).toFixed(2)+' '+(e.id||'')+(e.shot?' shot':'')) } } if(bl&&Math.round(__u*60)%6===0)__sw.push('  ball u='+__u.toFixed(2)+' '+bl.map(v=>v.toFixed(1)).join(',')) } return f.apply(this,arguments) } }";
for(const k of ['Z_bat','Z_epl','Z_epl3','Z_nhl','Z_mlb','Z_ncaab','Z_dunk'])S['E'+k]=Object.assign({},S[k],{pre:EV}); }
/* ---- the second cut's own shots (N5_): each from the play itself ---- */
{ const SN={g:'football-coach-pro',t:'Chicago',s:1,wk:15}, was=(n,o)=>Object.assign({},S[n],{at:undefined},o), EZ="return {eye:L.ease(st,'e',c.eye,dt||1/60,5),at:L.ease(st,'a',c.at,dt||1/60,5),fov:L.ease(st,'f',[c.fov],dt||1/60,5)[0],k:c.k}";
S.N5_fly_nfl=Object.assign({},S.fly_nfl,SN);
S.N5_batS=Object.assign({},SN,{m:'full',c:[4,15400],d:2.2,cam:"return {eye:[-29.5,1.5,14],at:[-31.6,1.75,1.4],fov:19,k:'cu'}"});
S.N5_batF=Object.assign({},SN,{m:'full',c:[4,15400],d:2.2,cam:"return {eye:[-20.5,1.7,5.5],at:[-32,1.75,1.0],fov:21,k:'cu'}"});
S.N5_run=was('RUN_snow',{c:[3,6900],d:2.4}); S.N5_spike=Object.assign({},SN,{c:[3,8000],sk:1.95,d:2.2,cam:EZ});
S.N5_dunk=was('P1_nba',{c:[1,1300],d:2.6}); S.N5_hang=was('B2_nba',{c:[1,300],sk:3.2,d:1.8,rate:.9});
S.N5_kick=was('KICK_epl',{c:[1,10650],d:1.2}); add('N5_net','epl',{c:[1,11250],d:1.5,cam:"return {eye:[57.5,1.7,6.6],at:L.ease(st,'a',bl?[Math.min(52,bl[0])*.35+34,1.1,bl[2]*.6]:[46,1,0],dt,6),fov:36}"});
add('N5_joy','epl',{c:[1,11000],sk:1.55,d:2.6});
add('N5_wrist','nhl',{c:[2,2500],d:1.4,cam:H+"return {eye:[P[0]+5.2,1.0,P[2]+2.6],at:[P[0],.95,P[2]],fov:33,k:'cu'}"});
add('N5_hnet','nhl',{c:[2,2900],d:1.5,cam:"return {eye:[29.6,1.75,2.6],at:L.ease(st,'a',bl?[Math.min(26,bl[0])*.4+13,.6,bl[2]*.5]:[22,.6,0],dt,6),fov:46}"});
add('N5_hjoy','nhl',{c:[2,3000],sk:1.6,d:2.6});
S.N5_swing=was('A8_mlb',{c:[1,60],d:1.7,rate:[[0,.55],[.55,.4],[1.3,.8]]}); add('N5_hr','mlb',{c:[1,1300],d:1.8}); add('N5_trot','mlb',{c:[1,2500],sk:7.2,d:2.2});
S.N5_crun=was('RUNLOW_cfb',{c:[3,4300],d:2.6}); add('N5_band','cfb',{c:[4,1150],m:'full',d:2.2});
S.N5_three=was('SHOOT_ncaab',{c:[1,1750],d:1.6}); S.N5_rim=was('RIM2_ncaab',{c:[1,2700],d:1.6}); add('N5_cel','ncaab',{c:[1,3000],sk:1.25,d:2}); }
{ const was=(n,o)=>Object.assign({},S[n],{at:undefined},o), BN="M3.show&&M3.show.hint&&M3.show.hint.bnd&&M3.show.hint.bnd.k";
S.N6_bat=was('N5_batF',{c:[4,15900],d:1.7,rate:[[0,1],[.55,.6],[1.2,1]],cam:"return {eye:[-20.5,1.6,5.2],at:[-32,2.0,2.3],fov:15,k:'cu'}"});
add('N6_band','cfb',{c:[3,6400],m:'full',w:BN+"==='close'",d:2.2}); add('N6_bandw','cfb',{c:[3,6400],m:'full',w:BN+"==='wide'",d:1.6});
const DD=(e,f)=>`const g=st.g||(st.g=Math.sign(bl?bl[0]:1)||1); const b=bl||[g*11,2,0]; return {eye:[g*(${e[0]}),${e[1]},${e[2]}],at:L.ease(st,'a',[g*11.4*.6+b[0]*.4,1.7+Math.min(1.5,b[1]*.4),b[2]*.4],dt,8),fov:${f}}`;
[[14.4,.9,-4.5,38],[8.4,.9,-4.6,40],[8.0,1.1,3.6,42],[14.9,2.2,-1.6,50]].forEach((v,k)=>{ dk('N6_dk'+k,'Dallas',2,0,DD(v,v[3]),1.7); Object.assign(S['N6_dk'+k],{c:[1,2150],rate:[[0,1],[.55,.65]]}); dk('N6_dq'+k,'Boston',5,0,DD(v,v[3]),1.7); Object.assign(S['N6_dq'+k],{c:[3,2150],rate:[[0,1],[.55,.65]]}) });
S.N6_rim=was('RIM2_ncaab',{c:[1,3000],sk:.4,d:1.1});
add('N6_wr1','nhl',{c:[2,2500],d:1.4,cam:H+"return {eye:[P[0]+4.6,1.5,P[2]-3.4],at:[P[0],.9,P[2]],fov:36,k:'cu'}"}); add('N6_wr2','nhl',{c:[2,2500],d:1.4,cam:H+"return {eye:[P[0]-4.6,1.3,P[2]+3.0],at:[P[0]+1.2,.9,P[2]],fov:38,k:'cu'}"});
add('N6_hn1','nhl',{c:[2,3000],d:1.5,cam:"return {eye:[29.4,3.1,1.0],at:[22.5,.4,0],fov:44}"}); add('N6_hn2','nhl',{c:[2,3000],d:1.5,cam:"return {eye:[23.2,.7,-4.6],at:[26.6,.6,0],fov:46}"});
S.N6_swing=was('A8_mlb',{c:[1,330],d:1.6,rate:[[0,.7],[.45,.45],[1.0,.8]]}); }
/* the second cut as filmed at full size (cuts.json); fly_nfl is now the snow game's own ground */
S.fly_nfl=S.N5_fly_nfl; Object.assign(S.N6_dk0,{d:2.1}); Object.assign(S.N5_hang,{d:2.4}); Object.assign(S.N6_hn1,{c:[2,3600],d:1.7}); Object.assign(S.N5_hjoy,{d:2.9}); Object.assign(S.N6_swing,{c:[1,470],d:1.7});
S.N7_net=Object.assign({},S.N5_net,{d:2.2}); S.N7_rim=Object.assign({},S.N5_rim,{c:[1,2500],d:5}); /* slow motion: the ball is at the ring 3.5 s in */
/* the third cut, 28 December 2026, from Ian's notes on the second: each sport is one play told from start to finish. N8_ */
{ const was=(n,o)=>Object.assign({},S[n],{at:undefined},o), EZ="return {eye:L.ease(st,'e',c.eye,dt||1/60,5),at:L.ease(st,'a',c.at,dt||1/60,5),fov:L.ease(st,'f',[c.fov],dt||1/60,5)[0],k:c.k}";
const MOB="const h=men.find(q=>M3.mob&&q.id===M3.mob.id&&q.w); if(!h)return null; const P=L.ease(st,'p',[h.w[0],0,h.w[1]],dt||1/60,8), g=st.g||(st.g=Math.sign(P[0])||1); ", STAR="const q=men.find(z=>z.star&&z.w); if(!q)return null; const P=L.ease(st,'p',[q.w[0],0,q.w[1]],dt||1/60,9); ";
/* football: he scores, spikes it, and his team-mates get to him */
S.N8_mob=was('N5_spike',{sk:1.6,d:3.9,rate:1.2,cam:MOB+"return {eye:[P[0]+5.6,1.5,P[2]+2.6],at:[P[0],1.2,P[2]],fov:36,k:'party'}"});
/* the man who dunked it */
S.N8_dj=was('N5_hang',{c:[1,4400],sk:0,d:2.6,rate:1,cam:MOB+"return {eye:[P[0]-g*3.0,1.35,P[2]-3.6],at:[P[0]-g*.25,1.35,P[2]],fov:36,k:'party'}"});
/* baseball: the bat from the third-base side, so the ball leaves the way the next shot shows it going; then first base, and his coach's hand */
S.N8_swing=was('N6_swing',{d:1.95,rs:1,rate:[[0,.85],[.35,.6],[.65,.27],[.9,.27],[1.5,.75]],cam:"return {eye:[3.9,.85,1.3],at:[-.4,1.28,-.35],fov:26}"}); /* from the open side, so the bat is seen to meet the ball */
const FLY=(e,k,f)=>`const b=bl||st.b||[0,1,0]; st.b=b; const n=Math.hypot(b[0]-(${e[0]}),b[2]-(${e[2]})); return {eye:[${e}],at:L.ease(st,'a',[b[0]+n*.05,Math.max(1.2,b[1]-n*${k}),b[2]],dt||1/60,14),fov:${f}}`;
S.N8_fly=was('N5_hr',{c:[1,1060],d:1.4,rate:1,cam:FLY([2.2,1.7,6.5],.3,48)});
S.N8_first=was('N5_hr',{c:[1,3200],sk:.6,d:2.7,rate:1,cam:STAR+"return {eye:[25.6,1.8,-25.2],at:[P[0]+.3,1.1,P[2]],fov:23}"});
/* college football: a man dives and misses, he cuts past another, and the band is behind him when he has scored */
const OR={g:'football-coach',t:'Oregon',s:5,m:'full'}, RUN="let m=st.lk&&men.find(q=>q.id===st.lk&&q.w); if(!m){ m=L.sub(men,bl,{}); if(m)st.lk=m.id } if(!m)return null; const P=L.ease(st,'p',[m.w[0],0,m.w[1]],dt,10), d=st.d||(st.d=(M3.show&&M3.show.dir)||-1); ";
S.N8_crun=was('N5_crun',Object.assign({},OR,{c:[3,3600],d:3.2,rate:[[0,.8],[1.75,1]],cam:RUN+"return {eye:[P[0]+d*1.6,2.0,P[2]+7],at:[P[0]+d*.5,0.85,P[2]],fov:34,k:'cu'}"}));
/* football: the diving tackle that is broken, from the far side */
S.N10_crun=Object.assign({},S.N8_crun,{c:[3,2900],d:3.5,rs:1,rate:[[0,.85],[1.0,.8],[1.35,.45],[1.75,.5],[2.2,.95]],cam:"let m=st.lk&&men.find(q=>q.id===st.lk&&q.w); if(!m){ m=L.sub(men,bl,{}); if(m)st.lk=m.id } if(!m)return null; const P=L.ease(st,'p',[m.w[0],0,m.w[1]],dt,10), d=st.d||(st.d=(M3.show&&M3.show.dir)||-1); return {eye:[P[0]+d*2.4,1.5,P[2]-6],at:[P[0]+d*.45,0.85,P[2]],fov:36,k:'cu'}"});
S.N8_cparty=was('N5_crun',Object.assign({},OR,{c:[3,6700],sk:2,d:3.1,rate:1,cam:EZ}));
/* the college three from the catch to the net, one camera that stays still */
S.N8_three=was('N5_three',{c:[1,1880],d:2.95,rate:1,cam:"const z=L.sm((u-1.22)/1.0); return {eye:[-15.4,1.6,11.0],at:[-12.3-.5*z,2.7,3.8-2.5*z],fov:45-15*z}"});
S.N8_cel=was('N5_cel',{c:[1,4550],sk:0,d:1.9,rate:1.15,cam:"return {eye:[-13.1+.2*u,2.1,1.0],at:[-11.7,1.35,7.1],fov:32-1.2*u,k:'party'}"});
/* the goalie who let it in: on his knees, his head down, the men who scored going off to celebrate behind him */
S.N9_glum=was('N5_hjoy',{c:[2,3000],sk:2.6,d:1.5,cam:"return {eye:[21.6+.1*u,.95,3.0-.1*u],at:[23.6,.72,-1.2],fov:40-1.2*u,k:'cu'}"}); }
/* ---- the sixth cut, 2 January 2027: the moves and moments the games have had since (engine 60.99998). V_ are rough looks at a whole moment, from the games' own cameras ---- */
{ const R=(n,o)=>S[n]=Object.assign({cam:'return null'},o), on=k=>"M3.evs.some(e=>e.kind==='"+k+"')", at=(t,s,n,hl)=>`(()=>{ W0.start('${t}',${s},'${hl||'full'}'); const g=W0.game(); W0.go(g,${n}); W0.run(); return [g.home,g.away] })()`;
R('V_dive',{g:'baseball-coach-pro',st:at('Boston',7,7),w:on('bdive'),d:4});
R('V_head',{g:'soccer-coach',t:'Burnley',s:9,m:'goals',c:[2,8600],d:6}); R('V_slide',{g:'soccer-coach',t:'Chelsea',s:4,c:[4,7400],d:4});
R('V_hit',{g:'football-coach-pro',t:'Dallas',s:5,m:'full',c:[2,37000],d:4}); R('V_hit2',{g:'football-coach-pro',t:'Dallas',s:5,m:'full',c:[2,4300],d:4}); R('V_hit3',{g:'football-coach-pro',t:'Dallas',s:5,m:'full',c:[5,7000],d:4});
R('V_dunk',{g:'basketball-coach-pro',t:'Phoenix',s:9,c:[5,1200],d:5});
R('V_hk1',{g:'hockey-coach-pro',t:'Boston',s:7,c:[1,1500],d:7}); R('V_hk4',{g:'hockey-coach-pro',t:'Boston',s:7,c:[4,1500],d:7});
R('V_three',{g:'basketball-coach',t:'Kansas',s:5,c:[1,600],d:6}); R('V_crun',{g:'football-coach',t:'Oregon',s:5,m:'full',c:[3,2000],d:8}); R('V_snow',{g:'football-coach-pro',t:'Chicago',s:1,wk:15,c:[3,5000],d:8});
R('V_storm',{g:'football-coach',st:"(()=>{ W0.start('Virginia',26); const g=SEA.nextGame(S.myTeam), N=W0.go(g,null); W0.go(g,N-1); W0.run(); return [g.home,g.away,N] })()",w:"M3.op&&M3.op.fin&&M3.op.fin.stm",d:11});
/* first drafts of the real ones, from the same moments. c, sk, d, rate and cam are to be set by eye on the chip: each is what it should show */
const own=(n,v,o)=>S[n]=Object.assign({},S[v],o), NEAR="let m=st.lk&&men.find(q=>q.id===st.lk&&q.w); if(!m){ m=L.sub(men,bl,{}); if(m)st.lk=m.id } if(!m)return null; const P=L.ease(st,'p',[m.w[0],0,m.w[1]],dt||1/60,10); ";
own('N11_hit','V_hit',{c:[2,37700],d:1.9,rs:1,rate:[[0,.9],[.7,.45],[1.2,.5],[1.7,.9]],cam:NEAR+"return {eye:[P[0]+1.5,1.2,P[2]-6],at:[P[0],.85,P[2]],fov:36,k:'cu'}"});
own('N11_drive','V_dunk',{c:[5,2250],d:2.4});
own('N11_head','V_head',{c:[2,9500],d:2.6});
own('N11_dive','V_dive',{d:2.2});
own('N11_storm','V_storm',{d:5});
const sel="(()=>{ newDynasty('Houston',4,'Coach'); S.title=false; S.guide=false; S.watchMode='never'; let g=0; while(!SEA.field.length&&g++<200)doAdvance(); if(!selOn()){ S.sel=null; selOpen() } const M=LEAGUE.sel.mine(), P=LEAGUE.sel.parts().length; S.sel.k=M?M[0]:0; S.watchMode='ask'; render(); return [S.myTeam,M,P,S.sel.k] })()";
R('big_sel',{g:'basketball-coach',st:sel,at:20,d:6});
R('big_star',{g:'basketball-coach-pro',st:"(()=>{ W0.start(NAMES[5],7); let g=0; while(!SEA.as&&g++<300){ SEA.advance(); S.steps++ } const L=SEA.as.lead[0][0]; S.myTeam=L; U.userTeam=L; SEA.userTeam=L; asNote(); AS_PG=1; render(); asGo(false); return [L] })()",at:14,d:6});
R('big_nets',{g:'basketball-coach',st:"(()=>{ newDynasty('Houston',4,'Coach'); S.title=false; S.guide=false; S.watchMode='never'; let g=0; while(!SEA.field.length&&g++<200)doAdvance(); selClose(); while(SEA.phase!=='done'&&g++<300){ const ph=SEA.phase; doAdvance(); selClose(); const L=SEA.rounds[ph]; if(L&&L.length)S.myTeam=L[L.length-1].winner } reveal=null; render(); return [S.myTeam,netOpen()] })()",at:22,d:8});
}
return S; })()
