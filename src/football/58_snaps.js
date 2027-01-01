/* ============ engine 60.97 (31 December 2026): the playbook, at the end of a close game ============
   Ian: "It might be good to have even more depth and be actually using an offensive and defensive playbook for this ... there might be more opportunity to have offensive and defensive playbooks built into some games". Before this
   the last drive (56_lastdrive.js) had four kinds of play. Now it has the plays: every pass and run of 52_playbook.js with the ball, and eight calls without it, each snap of the last minutes of a game within a score, either side ahead.
   What beats what is one table (FBK_M): how much better or worse than usual a kind of play does against a defense, 2 to -2, and it moves the catch, the yards, the sack and the pick together. The rows and the columns come to about
   nothing, so there is no play and no defense to call every time (tools/measure/fb-snaps.js calls each of them every snap). What a defense shows is what it is in about seven times in ten; what an offense lines up in says something, and
   every club leans its own way. Computer against computer is untouched, and so is a game you leave to your coordinator.
   The picture draws the play that was called, from the same tables (the row's tenth place: {o, d, fam, sub}). */
const FBK_V=60.97;
function fbkOn(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=FBK_V }
/* the kinds of play. Passes: caught, least yards, the rest on average, most, out of bounds after, picked, sacked. Runs: stuffed, yards, breakaway, out of bounds */
const FBK_K={
  qo:{l:"Quick, to the sideline",c:0.69,a:2,m:7.2,x:26,o:0.74,i:0.015,s:0.03},
  qi:{l:"Quick, over the middle",c:0.675,a:3,m:7.1,x:48,o:0.12,i:0.018,s:0.034},
  mid:{l:"Over the middle, deeper",c:0.585,a:6,m:6.8,x:36,o:0.05,i:0.024,s:0.06},
  sm:{l:"Down the sideline",c:0.48,a:9,m:6.4,x:42,o:0.55,i:0.028,s:0.065},
  dp:{l:"Deep",c:0.315,a:16,m:11,x:62,o:0.3,i:0.05,s:0.085},
  sc:{l:"Screens and draws",c:0.86,a:-1,m:7.4,x:46,o:0.28,i:0.006,s:0.015},
  ri:{l:"Runs up the middle",run:1,z:0.15,m:3.7,b:0.022,o:0.04},
  ro:{l:"Runs outside",run:1,z:0.23,m:4.7,b:0.036,o:0.3}};
/* the defenses. f: the front the picture stands them in, zn: how much of it is zone */
const FBK_D={
  c2:{l:"Cover 2",d:"Two safeties deep, corners sitting low outside",f:"cover 2 shell",zn:0.95,s:["Two safeties deep, and the corners sitting low by the sidelines.","The corners are up and looking inside, with two men deep behind them."]},
  c3:{l:"Cover 3",d:"Three deep, four underneath",f:"single-high",zn:0.95,s:["One safety in the middle, and the corners playing well off.","Three men look ready to drop deep, the middle one already back there."]},
  c4:{l:"Four deep",d:"Nothing over the top, room underneath",f:"dime",zn:0.95,s:["Four men back, and all of them deep.","Both safeties and both corners are backing off already."]},
  m1:{l:"Man to man",d:"A man on each receiver, one safety behind",f:"single-high",zn:0,s:["Every receiver has one man on him, with a single safety deep.","The corners are up in your receivers' faces, one safety behind them."]},
  zb:{l:"Zone blitz",d:"A linebacker comes, a lineman drops",f:"3-4",zn:0.8,s:["A linebacker keeps leaning toward the line.","Somebody is coming from the outside, and the rest are backing up."]},
  ab:{l:"All-out blitz",d:"Everybody who isn't covering a man comes",f:"all in",zn:0,s:["Nobody is deep. Seven men are up at the line.","They're crowding the line: it looks like everybody is coming."]},
  bx:{l:"Load the box",d:"Eight men near the line, against the run",f:"bear front",zn:0.35,s:["Eight men are near the line, and the safeties are creeping down.","They look ready for a run: five across the front, two right behind."]},
  pv:{l:"Prevent",d:"Everybody back, the short ones given away",f:"dime",zn:1,s:["They've dropped nearly everybody back and left the short ones.","Three rushers, and the rest are guarding the goal line."]}};
const FBK_DS=Object.keys(FBK_D), FBK_KS=Object.keys(FBK_K);
/*            c2  c3  c4  m1  zb  ab  bx  pv */
const FBK_M={
  qo: [-2,  1,  1, -1,  1,  0,  1,  0],
  qi: [ 0, -1,  1,  1, -1,  2,  0,  0],
  mid:[ 2, -1, -1,  0,  1, -2,  1,  0],
  sm: [ 1,  1, -1, -1,  1, -1,  1, -1],
  dp: [-1,  0, -2,  2, -1,  1,  2, -2],
  sc: [ 0,  0,  0, -2,  2,  2, -1,  1],
  ri: [ 1,  0,  2,  0, -1, -1, -2,  2],
  ro: [-1,  1,  1,  1, -1,  0, -2,  1]};
/* the plays: their kind, and where one of them does better or worse than its kind (comes to nothing across a play) */
const FBK_C={
  "quick out":["qo"],"curl-flat":["qo",{m1:-1,c3:1}],"slant-flat":["qi",{m1:1,c2:-1}],"stick":["qi",{c3:1,m1:-1}],"mesh":["qi",{m1:1,zb:-1}],"shallow cross":["qi",{m1:1,c4:-1}],"Texas":["qi",{c2:1,bx:-1}],"RPO glance":["qi",{bx:1,ab:-1}],
  "dagger":["mid",{c4:1,m1:-1}],"Y-cross":["mid",{m1:1,c2:-1}],"levels":["mid",{c3:1,zb:-1}],
  "smash":["sm",{c2:1,c3:-1}],"sail":["sm",{c3:1,zb:-1}],"play-action boot":["sm",{bx:1,ab:-1}],
  "four verticals":["dp",{c3:1,m1:-1}],"post-wheel":["dp",{c2:1,pv:-1,m1:0}],"mills":["dp",{c4:1,c3:-1}],"play-action shot":["dp",{bx:1,ab:-1}],
  "screen":["sc"],"bubble screen":["sc",{bx:1,ab:-1}],"draw":["sc",{pv:1,bx:-1}],
  "inside zone":["ri"],"power":["ri",{c3:1,zb:-1}],"duo":["ri",{ab:1,c4:-1}],"trap":["ri",{zb:1,c3:-1}],"QB sneak":["ri"],
  "outside zone":["ro"],"toss":["ro",{ab:1,c3:-1}],"counter":["ro",{zb:1,m1:-1}],"read option":["ro",{bx:1,c4:-1}]};
const FBK_PL=Object.keys(FBK_C), FBK={true_:0.68,sec:150,cat:0.05,yd:0.09,sk:0.16,it:0.17,run:0.2,stf:0.045,
  /* what each kind and each defense needs on top of the table to come out level over a drive (found by tools/measure/fb-snaps.js) */ kf:{},df:{ab:0.2}};
function fbkM(o,d){ const C=FBK_C[o], v=FBK_M[C[0]][FBK_DS.indexOf(d)]+(C[1]&&C[1][d]||0); return Math.max(-2,Math.min(2,v)) }
const fbkRun=o=>!!FB_RUN[o];
/* the numbers a defense shows are its own dice, so nothing else in the game moves */
const fbkW=(L,w,u)=>{ let t=0; w.forEach(x=>t+=x); let z=u*t; for(let i=0;i<w.length;i++){ if((z-=w[i])<0)return L[i] } return L[L.length-1] };
/* what a computer's defense calls here */
function fbkDW(D){ const L=D.sec, room=100-D.yd, far=D.diff<-3?room:Math.max(0,room-36), late=L<60, w={c2:3,c3:3,c4:2.4,m1:3,zb:2,ab:1.3,bx:1.4,pv:0.6}; if(fbeEarly(D))w.pv=0.05;
  if(D.togo<=2){ w.bx+=3; w.m1+=1; w.c4-=1.2; w.pv=0.1 } if(D.togo>=9&&D.down>=3){ w.c4+=1.5; w.c2+=1; w.zb+=0.8; w.bx=0.3 } if(room<=12){ w.pv=0; w.c4=0.6; w.bx+=1.6; w.ab+=1; w.m1+=1 }
  if(D.diff<=0&&late&&far>30){ w.pv+=2.2; w.c4+=1.6; w.bx=0.2 } if(D.diff>0&&!(fbeEarly(D)&&fbeAim(D)!=="kill")){ w.bx+=4; w.zb+=1; w.ab+=1.2; w.pv=0; w.c4=0.6 } if(D.all)fbeWise(D,w); return FBK_DS.map(k=>Math.max(0,w[k])) }
const FBK_HIDE={c2:["c4","c3"],c3:["m1","c2"],c4:["c2","pv"],m1:["ab","c3"],zb:["ab","bx"],ab:["m1","zb"],bx:["zb","ab"],pv:["c4","c2"]};
function fbkLook(D,r,shown){ const w=fbkDW(D);
  if(shown){ /* looked at again from where you stood: what they may be in, given what they show (98_moment grades a call on what could be known) */ return fbkW(FBK_DS,FBK_DS.map((t,i)=>w[i]*(t===shown?FBK.true_:FBK_HIDE[t].indexOf(shown)>=0?(1-FBK.true_)/2:0)),r()) }
  const t=fbkW(FBK_DS,w,r()), s=r()<FBK.true_?t:FBK_HIDE[t][Math.floor(r()*2)]; return [t,s] }
/* what a computer's offense calls, and what it lines up in. Every club leans its own way (lean) */
const fbkLean=(tm,k)=>0.55+1.2*((strHash("lean|"+(tm||"")+"|"+k)>>>0)%997)/997;
function fbkOff(D,r){ const L=D.sec, room=100-D.yd, aim=fbfAim(D), hur=fbfTempo(D,aim)==="hurry", w=aim==="kill"||aim==="kick"?{qo:0.5,qi:1,mid:0.35,sm:0.3,dp:0.12,sc:0.9,ri:4.2,ro:2.6}:hur?{qo:3,qi:2.4,mid:2.4,sm:2.4,dp:1.5,sc:0.9,ri:0.25,ro:0.2}:{qo:1.8,qi:2.2,mid:1.6,sm:1.3,dp:0.9,sc:1,ri:2.4,ro:1.7};
  if(D.togo<=2){ w.ri*=hur?4:2; w.qi*=1.3; w.dp*=0.6 } if(D.togo>=8&&D.down>=3){ w.mid*=1.6; w.sm*=1.5; w.dp*=1.4; w.qo*=0.7; w.ri*=0.2; w.ro*=0.3; if(aim==="kill"){ w.mid*=2.2; w.sm*=2; w.sc*=1.6 } } if(room<=12){ w.dp=0; w.sm*=0.6; w.ri*=2.2; w.ro*=1.4; w.sc*=0.6 } if(hur&&L<35&&room>45){ w.dp*=1.8; w.qo*=0.7; w.sc*=0.4 }
  if(D.atk)fbaOffW(D,w);   /* 60.995 */
  const B=fbBook(D.tm||"",null), k=fbkW(FBK_KS,FBK_KS.map(x=>w[x]*fbkLean(D.tm,x)),r()), P=FBK_PL.filter(o=>FBK_C[o][0]===k&&(o!=="QB sneak"||D.togo<=1)), o=fbkW(P,P.map(n=>{ const i=FB_PASS.indexOf(n), j=FB_RUNS.indexOf(n); return i>=0?B.pw[i]:j>=0?B.rw[j]:3 }),r());
  return [o,...fbkForm(D.tm,o,r)] }
/* a formation the play goes in, by the club's own habits: [family, which] */
function fbkForm(tm,o,r){ if(o==="QB sneak")return [1,"I-form"]; const B=fbBook(tm||"",null), C=FB_CON[o]||FB_RUN[o], f=fbkW([0,1,2],["sg","uc","ps"].map((q,i)=>(B.fw[i]+3)*(C[q]==null?1:C[q])+1e-9),r()); let S=FB_FORM[f][1], W=B.sub[f]; if(FB_RUN[o]||C.only&&C.only[0]===1||FBK_C[o][0]==="sc"&&o!=="bubble screen"){ W=W.map((x,i)=>S[i]==="Empty"?0:x) } return [f,fbkW(S,W,r())] }
const FBK_LOOK={Spread:"four receivers spread out","Trips right":"three receivers to the right","Trips left":"three receivers to the left",Empty:"nobody beside the quarterback","Bunch":"three receivers bunched together","I-form":"two backs in a line behind him","Pro set":"two backs split behind him",Singleback:"one back behind him",Ace:"two tight ends and one back",Pistol:"the back right behind him","Pistol wing":"the back behind him and a man on the wing"};
/* is this snap one to be asked about? off: the ball is yours */
function fbkAsk(D,aim){ if(D.all&&fbeAsks(D,aim))return true; if(!fbkOn()||D.noS||D.half!==2||Math.abs(D.diff)>8||!(D.start<100)||D.sec<=7||aim==="sit"||!D.ldr&&D.sec>(D.mom?400:FBK.sec))return false; if(fbfGone(D))return false; return !((aim==="kill"||D.diff>0)&&fbfKneels(D)) }
function fbkSet(rng,D,off){ const r=fblDice(rng,D); D.ldr=1; if(off){ const [t,s]=fbkLook(D,r); D.lk=[t,s,Math.floor(r()*2)] } else { const c=fbkOff(D,r); D.lk=["off",c,Math.floor(r()*2)]; D.oc=c } }
/* the same place seen again, with what you could not know dealt again */
function fbkAgain(D,rng){ if(!D||!D.lk)return; const r=()=>rng.r(); if(D.lk[0]!=="off"){ if(FBK_D[D.lk[1]])D.lk=[fbkLook(D,r,D.lk[1]),D.lk[1],D.lk[2]] } else { const f=D.lk[1][2]; let c=null; for(let i=0;i<60;i++){ c=fbkOff(D,r); if(c[2]===f)break; c=null } if(c){ D.oc=c; D.lk=["off",c,D.lk[2]] } } }
/* the plays put in front of you first: one of each kind that has a place here, from your own book, and not the last one again if there is another */
function fbkSheet(D){ const aim=fbfAim(D), E9=fbeEarly(D)&&aim!=="kill", room=100-D.yd, u=k=>((strHash("sheet|"+(D.tm||"")+"|"+D.yd+"|"+D.down+"|"+D.togo+"|"+D.plays.length+"|"+k)>>>0)%997)/997, B=fbBook(D.tm||"",D.bk||null), last=D.plays.filter(p=>p[9]).map(p=>p[9].o);
  const K=aim==="kill"||aim==="kick"?["ri","ro","qi","qo","sc","mid"]:room<=12?["ri","qi","qo","sm","mid","ro"]:D.togo<=2?(E9?["ri","ro","qi","qo","sm","dp"]:["qo","qi","ri","sm","dp","mid"]):E9&&(D.down<3&&D.togo<=12||D.togo<=4)?["ri","ro","qi",["qo","sc"][(D.yd+D.togo+D.down)%2],["mid","sm"][(D.yd+D.down)%2],"dp"]:["qo","qi","mid","sm","dp","sc"];
  return K.map(k=>{ const P=FBK_PL.filter(o=>FBK_C[o][0]===k&&(o!=="QB sneak"||D.togo<=1)), w=P.map(n=>{ if(n==="QB sneak")return 12; const i=FB_PASS.indexOf(n), j=FB_RUNS.indexOf(n); return ((i>=0?B.pw[i]:j>=0?B.rw[j]:3)+1.5)*(last.slice(-1)[0]===n?0.15:last.indexOf(n)>=0?0.6:1) }); return fbkW(P,w,u(k)) }) }
const FBK_ORD=n=>["","First","Second","Third","Fourth"][n];
function fbkCard(D,off){ if(D.all&&D.mine)return fbeCard(D,off); const y=D.yd, goal=y+D.togo>=100, first=!D.ldn, n=Math.max(0,off?D.toO:D.toD), aim=fbfAim(D), d=off?D.diff:-D.diff; D.ldn=1;
  const need=d===0?"Level":d<0?`Down ${-d}`:`Up ${d}`, at=y===50?"midfield":off?(y<50?`your own ${y}`:`their ${100-y}`):(y<50?`their own ${y}`:`your ${100-y}`), long=D.sec>150;
  const lead=!first?"":off?(d>0?"Your ball, and a lead to keep. First downs run the clock out. ":long?"Your ball. ":d===0?"A score wins it. ":d>=-3?(d===-3?"A field goal ties it, and a touchdown wins it. ":"A field goal wins it. "):"It has to be a touchdown. "):(d<0?"Their ball, and you need it back. ":long?"Their ball. ":d===0?"One score beats you. One stop, and it's yours. ":d<=3?"A field goal hurts you. ".replace("hurts you",d===3?"ties it":"beats you"):"Keep them out of the end zone. ");
  const see=off?FBK_D[D.lk[1]].s[D.lk[2]]:`They line up ${["in the shotgun","under center","in the pistol"][D.oc[1]]}, ${FBK_LOOK[D.oc[2]]||""}.`, past=off?"":fbkPast(D);
  const base={k:off?"snap":"snapd",v97:1,h:`${off?"":"They have "}${off?FBK_ORD(D.down):FBK_ORD(D.down).toLowerCase()} and ${goal?"goal":D.togo} at ${at}`,b:`${lead}${need}, ${fbSecSay(D.sec)} left, ${fbTOSay(n)}. ${see}${past}${off&&aim==="kick"?` It would be ${fbAn(fgDistance(y))}-yard kick from here.`:""}`,sec:D.sec,first};
  if(!off)return Object.assign(base,{form:D.oc.slice(1),opts:FBK_DS.map(k=>[k,FBK_D[k].l]).concat([["normal","Let your coordinator call the rest"]])});
  const S=fbkSheet(D), rest=FBK_PL.filter(o=>S.indexOf(o)<0&&(o!=="QB sneak"||D.togo<=1));
  return Object.assign(base,{look:D.lk[1],sheet:S,opts:S.concat(rest).map(o=>[o,fbkName(o)]).concat(aim==="kick"?[["set","Run the clock down and kick it"]]:[],[["normal","Let your coordinator call the rest"]])}) }
const fbkName=o=>o[0].toUpperCase()+o.slice(1);
/* what they have been doing, on this drive: in words, once there is something to say */
function fbkPast(D){ const P=D.plays.filter(p=>p[9]&&p[1]!=="k"&&p[1]!=="s"); if(P.length<3)return ""; const c={}; P.forEach(p=>{ const k=FBK_C[p[9].o][0]; const g=k==="ri"||k==="ro"?"run it":k==="dp"||k==="sm"||k==="mid"?"thrown it down the field":"thrown it short"; c[g]=(c[g]||0)+1 }); const b=Object.keys(c).sort((x,y)=>c[y]-c[x])[0]; return ` They've ${b} on ${c[b]===P.length?`all ${c[b]}`:`${c[b]} of ${P.length}`} so far.` }
function fbkAnswer(D,v){ if(D.all&&fbeAnswer(D,v))return; if(FBK_C[v]||FBK_D[v]||v==="set")D.doS=v; else D.noS=1 }
/* one snap with both calls known */
function fbkSnap(D,rng,o,d,f){ const L=D.sec, room=100-D.yd, k=FBK_C[o][0], K=FBK_K[k], M=fbkM(o,d)*(D.all?FBE.m:1), P={from:D.yd,down:D.down,togo:D.togo,sec:L,x:"",g:0}, G9=fbeG(D), e=D.e+(D.all?(G9.kf[k]||0)+(G9.df[d]||0)+(D.lk&&D.lk[0]!=="off"?G9.of:G9.dfa):(FBK.kf[k]||0)+(FBK.df[d]||0)); P.call={o,d,fam:f?f[0]:0,sub:f?f[1]:"Spread"};
  if(K.run||o==="draw"){ const R=K.run?K:{z:0.14,m:4.6,b:0.03,o:0.1}, u=rng.r(), st=Math.max(0.03,R.z-FBK.stf*M-0.02*D.e); P.t="run";
    if(o==="QB sneak"){ P.x="q"; P.g=rng.r()<0.8+0.05*D.e+0.03*M?Math.max(1,Math.min(3,Math.round(rng.range(0.6,2.4)))):0 }
    else { let g=u<st?-Math.round(rng.range(0,3)):Math.round(0.6-Math.log(1-rng.r()*0.999)*(R.m+G9.run+0.75*e)*(1+FBK.run*M)); if(rng.r()<R.b*(1+0.4*M))g+=Math.round(rng.range(8,34)); if(D.togo<=1&&D.down>=3&&g<1&&rng.r()<0.4)g=1; P.g=Math.max(-5,g); if(P.g<room&&P.g>0&&rng.r()<R.o)P.x="o" }
    P.live=4.6+Math.min(6,Math.max(0,P.g)/8); if(rng.r()<FBF.fum*D.tf)P.t="fum"; return P }
  P.live=5.5; const hot=d==="ab"?1.5:d==="zb"?1.25:d==="pv"?0.45:d==="c4"?0.85:1, u=rng.r(), sk=K.s*hot*Math.exp(-0.22*e)*(1-FBK.sk*M), it=K.i*G9.it*D.tf*(1-FBK.it*M);
  if(u<sk){ P.t="sack"; P.g=-Math.round(rng.range(3,10)); P.live=5; if(rng.r()<0.09*D.tf)P.t="fum"; return P }
  if(u<sk+it){ P.t="int"; P.g=Math.min(room-1,Math.round(rng.range(4,k==="dp"?38:20))); return P }
  const pf=k==="sc"?0.004:k==="dp"?0.05:0.022; if(u<sk+it+pf){ P.t="pen"; const pi=k==="dp"&&room>14||rng.r()<0.4&&room>14; P.g=pi?Math.min(room-1,Math.round(LEAGUE.id==="nfl"?(k==="dp"?rng.range(14,36):rng.range(6,18)):15)):Math.min(5,room-1); P.x=pi?"Defensive pass interference":"Defensive holding"; P.live=5; return P }
  const short=room<K.a+8?(room<8?0.12:0.06)*(k==="dp"?1.7:1):0; if(rng.r()>K.c+FBK.cat*M+0.05*e-short){ P.t="inc"; return P }
  P.t="pass"; const g=K.a-Math.log(1-rng.r()*0.998)*K.m*(1+FBK.yd*M)*(1+0.09*e)*G9.y; P.g=Math.max(-4,Math.round(Math.min(K.x,g))); P.live=5.5+Math.min(7,Math.max(0,P.g)/7); if(P.g<room&&rng.r()<(rlV()&&fbfTempo(D,fbfAim(D))==="hurry"?Math.min(0.9,K.o*1.7):K.o))P.x="o"; if(rng.r()<FBF.fum*0.6*D.tf)P.t="fum"; return P } /* in a hurry he gets to the sideline if he can (Ian, 31 December 2026) */
/* the snap somebody has called. your: your answer (a play of yours, or a defense of yours against theirs) */
function fbkPlay(D,rng,your){ const r=fblDice(rng,D); if(FBK_C[your]){ const f=fbkForm(D.tm,your,r); return fbkSnap(D,rng,your,D.lk[0],f) } return fbkSnap(D,rng,D.oc[0],your,D.oc.slice(1)) }
/* how a call is remembered: was it a play for the defense they were in, a defense for the play they ran */
function fbkLog(D,v){ if(!D.lk)return null; const off=D.lk[0]!=="off", h=`${off?"":"Their "}${off?FBK_ORD(D.down):FBK_ORD(D.down).toLowerCase()} and ${D.yd+D.togo>=100?"goal":D.togo}, ${fbSecSay(D.sec)} left`;
  if(off){ if(!FBK_C[v])return null; const m=fbkM(v,D.lk[0]), s=fbkM(v,D.lk[1]), slow=fbkRun(v)&&D.diff<0&&D.sec<75&&D.togo>3&&D.yd<90; return Object.assign({h,k:"snap",v97:1,pick:v,truth:D.lk[0],right:m>0&&!slow},D.lk[0]!==D.lk[1]?{sh:D.lk[1]}:null,m===0||m<0&&s>0||slow&&m>0?{unclear:true}:null,m<=0&&s>0&&!slow?{fl:1} /* right for what they showed */:null) }
  if(!FBK_D[v])return null; const m=-fbkM(D.oc[0],v); return Object.assign({h,k:"snapd",v97:1,pick:v,truth:D.oc[0],right:m>0},m===0||m===-1?{unclear:true}:null) }
function fbkRead(e){ if(e.k==="snapd"){ const l=`"${FBK_D[e.pick]?FBK_D[e.pick].l:e.pick}" against their ${e.truth}`; return e.right?`${l}: a good defense for it.`:e.unclear?`${l}: neither helped nor hurt, and not graded.`:`${l}: the wrong night for it.` }
  const l=`"${fbkName(e.pick)}"`, T=FBK_D[e.truth], were=`they were in ${T?T.l.toLowerCase().replace("cover","Cover"):e.truth}`; return e.unclear?(e.sh&&FBK_D[e.sh]&&fbkM(e.pick,e.sh)>0&&fbkM(e.pick,e.truth)<0?`${l} was for what they showed, and ${were}: a good disguise, and not graded.`:`${l}, and ${were}: neither helped nor hurt, and not graded.`):e.right?`${l}, and ${were}: a good play for it${e.sh?", though they had shown something else":""}.`:`${l}, and ${were}: the wrong night for it.` }
