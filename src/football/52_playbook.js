/* 23 December 2026 (Ian: "Teams should be able to set playbooks for games if they can't already"): the playbook.
   One table of plays, read by everything that shows one: the name in the play's line, the routes and the blocking the
   picture runs, the card drawn on the team page and the walk-through there. Nothing here decides a result: the engine has
   already said who had the ball, how far it went and how it ended, and the call is chosen to be one that could have done
   that (fbConPick). A receiver's men by their place in the side: 1 the back, 2 and 3 the wide men, 4 the tight end, 5 the slot. */
const FB_FORM=[["Shotgun",["Spread","Trips right","Trips left","Empty","Bunch"]],["Under centre",["I-form","Pro set","Singleback","Ace"]],["Pistol",["Pistol","Pistol wing"]]];
/* a route: how far he goes straight before his break (as a share of the depth), which way he breaks (1 in, -1 out), how much
   ground across for each yard still to go (9: flat across), whether he comes back to the ball, and the depths it is thrown at */
const FB_RTE={
  go:{st:1,dir:1,k:0,a:[13,70]}, seam:{st:1,dir:1,k:0.05,a:[11,60]}, post:{st:0.62,dir:1,k:0.55,a:[11,60]}, corner:{st:0.64,dir:-1,k:0.7,a:[9,40]},
  wheel:{st:0.12,dir:-1,k:0.35,a:[7,45]}, slant:{st:0.34,dir:1,k:1.2,a:[2.5,11]}, hitch:{st:1,dir:1,k:0,sit:1,a:[1.5,8]}, curl:{st:1,dir:1,k:0,sit:1,a:[8,17]},
  comeback:{st:1,dir:-1,k:0,sit:1,a:[10,21]}, out:{st:0.9,dir:-1,k:9,a:[3.5,17]}, dig:{st:0.9,dir:1,k:9,a:[7,21]}, cross:{st:0.3,dir:1,k:1.9,a:[8,24]},
  drag:{st:0.25,dir:1,k:9,a:[0.5,8]}, flat:{st:0.2,dir:-1,k:9,a:[-5,6]}, bubble:{st:0,dir:-1,k:9,a:[-5,2]}, check:{st:0.6,dir:1,k:0.8,a:[0,8]},
  swing:{st:0,dir:-1,k:9,a:[-4,4]}, angle:{st:0.35,dir:1,k:1.3,a:[2,10]}, screen:{st:0,dir:-1,k:9,a:[-8,1]}, block:{st:0,dir:1,k:0,a:[99,99]}};
/* p: the first man the passer looks for. sg, uc, ps: how well it sits in the shotgun, under centre, in the pistol; pa: the back is faked to first; roll: the passer goes with it */
const FB_CON={
  "slant-flat":{p:2,r:{2:["slant",6],3:["slant",6],4:["flat",2],5:["flat",2],1:["check",3]},d:"Quick slants with a man in the flat under each."},
  "four verticals":{p:5,r:{2:["go",30],3:["go",30],4:["seam",26],5:["seam",26],1:["check",4]},uc:0.4,d:"Four men straight up the field."},
  "mesh":{p:5,r:{4:["drag",5],5:["drag",6],2:["post",16],3:["curl",12],1:["flat",1]},uc:0.4,d:"Two men cross underneath, close enough to rub the coverage off."},
  "smash":{p:4,r:{2:["hitch",5],3:["hitch",5],4:["corner",15],5:["corner",15],1:["check",3]},d:"A short hitch outside and a corner route over the top of it."},
  "curl-flat":{p:2,r:{2:["curl",12],3:["curl",12],4:["flat",2],5:["flat",2],1:["check",4]},d:"A curl behind a man in the flat: the defender can only take one."},
  "dagger":{p:2,r:{5:["seam",24],2:["dig",15],3:["comeback",15],4:["drag",5],1:["flat",1]},uc:0.6,d:"The slot clears the middle and a dig comes in behind him."},
  "Y-cross":{p:4,r:{4:["cross",17],2:["go",28],3:["dig",13],5:["hitch",6],1:["swing",0]},uc:0.6,d:"The tight end goes all the way across the field."},
  "screen":{p:1,r:{1:["screen",-3],2:["go",20],3:["go",20],4:["block",0],5:["drag",6]},only:[1],d:"Let them rush, and dump it to the back behind his blockers."},
  "play-action boot":{p:5,r:{4:["flat",3],5:["cross",10],2:["post",20],3:["comeback",14],1:["block",0]},sg:0.05,ps:0.6,pa:1,roll:1,d:"Fake the run one way and roll the passer out the other."},
  "stick":{p:4,r:{4:["hitch",6],5:["flat",2],2:["go",25],3:["slant",6],1:["swing",0]},uc:0.5,d:"The tight end sits down at six yards, a man in the flat beside him."},
  "post-wheel":{p:5,r:{2:["post",18],5:["wheel",20],3:["dig",13],4:["drag",5],1:["check",4]},d:"A post takes the coverage inside and a wheel runs up behind it."},
  "sail":{p:4,r:{3:["go",28],4:["out",12],1:["flat",1],2:["dig",13],5:["drag",6]},d:"Three men to one side at three depths."},
  "shallow cross":{p:5,r:{5:["drag",4],4:["dig",12],2:["go",26],3:["curl",12],1:["swing",0]},uc:0.6,d:"One man shallow, one man deeper, both across the middle."},
  "levels":{p:5,r:{2:["drag",5],5:["dig",11],3:["go",26],4:["seam",22],1:["check",3]},uc:0.7,d:"In-breaking routes stacked one behind the other."},
  "mills":{p:2,r:{5:["dig",12],2:["post",20],3:["comeback",15],4:["flat",3],1:["check",4]},uc:0.7,d:"A dig to pull the safety up and a post over his head."},
  "RPO glance":{p:2,r:{2:["slant",8],3:["slant",7],4:["flat",2],5:["bubble",-1],1:["block",0]},uc:0,ps:1,pa:1,d:"Hand it off or throw the slant behind the man who bites."},
  "bubble screen":{p:5,r:{5:["bubble",-1],2:["hitch",3],3:["hitch",3],4:["block",0],1:["swing",-1]},only:[2,3,5],uc:0,d:"Straight out to the slot with blockers in front of him."},
  "play-action shot":{p:2,r:{2:["post",26],3:["go",30],5:["cross",17],4:["block",0],1:["block",0]},sg:0.25,pa:1,d:"Fake the run, keep them all in to block, and go over the top."},
  "Texas":{p:1,r:{1:["angle",5],4:["corner",13],5:["seam",20],2:["go",26],3:["curl",12]},d:"The back starts out and breaks back inside the linebacker."},
  "quick out":{p:5,r:{4:["out",5],5:["out",5],2:["hitch",6],3:["hitch",6],1:["check",3]},d:"The ball is gone before the rush gets there."}};
/* the runs: how wide they hit (0 straight ahead, 2 round the end), who pulls, and the back's first steps */
const FB_RUN={
  "inside zone":{w:[1,1,0.15],d:"The line steps together and the back finds the crease."},
  "outside zone":{w:[0,0.35,1],wide:1,d:"Everybody runs sideways until a gap opens."},
  "power":{w:[0.35,1,0.6],pull:1,uc:1.3,d:"The backside guard pulls round and leads through the hole."},
  "counter":{w:[0.2,1,0.8],pull:1,jab:1,d:"A step the wrong way, then back behind a pulling guard."},
  "duo":{w:[1,0.8,0],uc:1.3,d:"Double teams straight ahead."},
  "trap":{w:[1,0.6,0],pull:1,d:"Let a lineman through and hit him from the side."},
  "toss":{w:[0,0,1.2],wide:1,toss:1,sg:0.25,d:"Pitch it wide and race them to the edge."},
  "draw":{w:[1,0.5,0],dl:0.35,uc:0.5,d:"Drop back as if to throw, then hand it off."},
  "QB sneak":{w:[0,0,0],qb:"sneak",d:"The quarterback behind his centre for a yard."},
  "read option":{w:[0,0,0],qb:"keep",uc:0.05,d:"The quarterback reads the end: hand it off or keep it."},
  "jet sweep":{w:[0,0,0],jet:1,wide:1,d:"A receiver comes across at full speed and takes it as he goes by."},
  "end-around":{w:[0,0,0],jet:2,wide:1,d:"A wide receiver turns back behind the passer, takes it and goes round the far end."},
  "reverse":{w:[0,0,0],jet:3,wide:1,d:"It starts one way with the back, and a receiver going the other way takes it off him."}};
/* the shape a formation lines up in: yards behind the ball and how far across (0 to 1): the passer, the back, the two outside, the tight end, the slot */
const FB_SHAPE={"Spread":[[-5,0.5],[-5.2,0.435],[-0.5,0.07],[-0.5,0.93],[-1,0.76],[-1,0.24]],"Trips right":[[-5,0.5],[-5.2,0.435],[-0.5,0.07],[-0.5,0.93],[-1.2,0.72],[-1.2,0.83]],"Trips left":[[-5,0.5],[-5.2,0.565],[-0.5,0.07],[-0.5,0.93],[-1.2,0.28],[-1.2,0.17]],
    "Empty":[[-5,0.5],[-1.2,0.32],[-0.5,0.07],[-0.5,0.93],[-1,0.76],[-1.2,0.2]],"Bunch":[[-5,0.5],[-5.2,0.435],[-0.5,0.07],[-0.6,0.8],[-1.9,0.835],[-1.9,0.765]],
    "I-form":[[-1.9,0.5],[-7.4,0.5],[-0.5,0.08],[-0.5,0.92],[-0.9,0.655],[-4.7,0.5]],"Pro set":[[-1.9,0.5],[-5.6,0.435],[-0.5,0.08],[-0.5,0.92],[-0.9,0.655],[-5.6,0.565]],"Singleback":[[-1.9,0.5],[-7,0.5],[-0.5,0.08],[-0.5,0.92],[-0.9,0.655],[-1.1,0.22]],"Ace":[[-1.9,0.5],[-7,0.5],[-0.5,0.08],[-0.5,0.92],[-0.9,0.655],[-0.9,0.345]],
    "Pistol":[[-4,0.5],[-7,0.5],[-0.5,0.07],[-0.5,0.93],[-0.9,0.655],[-1,0.23]],"Pistol wing":[[-4,0.5],[-7,0.5],[-0.5,0.07],[-0.5,0.93],[-0.9,0.655],[-2.1,0.7]]};
const FB_PASS=Object.keys(FB_CON), FB_RUNS=Object.keys(FB_RUN).filter(n=>!FB_RUN[n].jet), FB_FRONT=["4-3","3-4","nickel","dime","bear front","cover 2 shell","single-high"];
/* the books. f: shotgun, under centre, pistol; s: the formations in each, in FB_FORM's order; r and p: how often each call comes up (1 where not named) */
const FB_BOOKS={
  book:{l:"Playbook", q:"What does your offense run?", idx:3, opts:{
    own:{l:"Your coordinator's", d:"The plays your staff has always called."},
    west:{l:"West Coast",f:[45,45,10],s:[[4,3,3,1,4],[2,5,4,3],[1,1]],r:{"outside zone":7,"inside zone":6,"counter":3,"power":3,"draw":3},p:{"slant-flat":9,"stick":7,"shallow cross":8,"Texas":6,"curl-flat":6,"quick out":7,"sail":4,"screen":5},
      pp:0.04,td:-0.006,fg:0.013,to:-0.008,w:"Long drives and few mistakes, and not many quick scores.",d:"Short and on time. The ball comes out quickly and the receivers do the rest."},
    air:{l:"Air Raid",f:[90,1,9],s:[[6,4,4,5,1],[1,1,1,1],[1,1]],r:{"inside zone":7,"draw":6,"outside zone":3},p:{"mesh":9,"four verticals":8,"Y-cross":8,"shallow cross":7,"stick":6,"smash":5,"bubble screen":5,"screen":3},
      pp:0.08,td:0.013,fg:-0.021,to:0.017,w:"More touchdowns, more thrown to the other side, and the clock stops.",d:"Four wide in the shotgun: crossing routes, verticals, and a run when they forget about it."},
    spread:{l:"Spread option",f:[76,1,23],s:[[7,4,4,1,2],[1,1,1,1],[2,1]],r:{"inside zone":8,"counter":6,"power":4,"outside zone":5},p:{"RPO glance":10,"bubble screen":8,"four verticals":5,"smash":4,"slant-flat":4,"play-action shot":4},
      pp:-0.02,td:0.005,fg:-0.008,to:0.006,w:"A few more big plays and a few more on the ground.",d:"Spread them out and make one man wrong: hand it, keep it or throw it."},
    zone:{l:"Wide zone",f:[14,70,16],s:[[3,2,2,1,4],[2,2,7,5],[4,3]],r:{"outside zone":10,"toss":4,"inside zone":4,"counter":2},p:{"play-action boot":10,"play-action shot":6,"sail":6,"levels":4,"Y-cross":4,"slant-flat":3},
      pp:-0.05,td:-0.005,fg:0.011,to:-0.006,w:"Steady gains and the clock running.",d:"The same run sideways all day, and the bootleg off the back of it."},
    power:{l:"Ground and pound",f:[8,84,8],s:[[2,2,2,1,4],[8,4,3,5],[3,4]],r:{"power":10,"duo":8,"counter":6,"trap":5,"toss":3,"inside zone":3},p:{"play-action shot":8,"play-action boot":6,"curl-flat":4,"slant-flat":4,"smash":3},
      pp:-0.08,td:-0.009,fg:0.019,to:-0.010,w:"It keeps the ball and the clock, and settles for three more often.",d:"Two backs, pulling guards, and a shot over the top when they crowd the line."},
    vert:{l:"The long ball",f:[52,38,10],s:[[5,4,4,3,1],[1,2,6,4],[2,1]],r:{"inside zone":5,"draw":7,"outside zone":4,"duo":3},p:{"four verticals":9,"post-wheel":7,"mills":7,"dagger":7,"play-action shot":8,"sail":4,"Y-cross":4},
      pp:0.03,td:0.014,fg:-0.023,to:0.017,w:"Touchdowns or nothing: more long ones, more interceptions.",d:"Hold it, let the routes develop, and throw it down the field."},
    pro:{l:"Pro style",f:[42,48,10],s:[[4,3,3,1,3],[3,3,5,4],[2,2]],r:{"inside zone":5,"outside zone":5,"power":5,"duo":4,"counter":4,"toss":2,"draw":3},p:{"curl-flat":5,"dagger":5,"play-action boot":5,"stick":5,"slant-flat":5,"levels":4,"sail":4,"mills":4,"screen":4,"Y-cross":4,"play-action shot":3},
      pp:0,td:0,fg:0,to:0,w:"",d:"A bit of everything, from every formation."}}},
  dbook:{l:"Defensive book", q:"How does your defense line up?", idx:4, opts:{
    own:{l:"Your coordinator's", d:"The fronts your staff has always called."},
    four:{l:"Four-three",w:[12,0,5,2,1,3,2],z:0.45,d:"Four down linemen and three linebackers behind them."},
    three:{l:"Three-four",w:[0,12,4,2,3,2,2],z:0.45,d:"Three down, four linebackers, and any of them can come."},
    nick:{l:"Nickel and dime",w:[1,1,11,7,0,3,1],z:0.55,d:"An extra back for a linebacker, sometimes two."},
    bear:{l:"Load the box",w:[3,2,1,0,10,0,7],z:0.15,d:"Eight men near the line and the corners on their own."},
    two:{l:"Two deep",w:[2,1,3,3,0,12,0],z:0.85,d:"Two safeties back, corners up, zones in front of them."}}}};
/* from engine 59.5 a book is a trade as well as a look, in the same units and read by the same code as the three axes (14_tactics.js) */
function fbBookTrade(sea,team){ if(typeof ENGINE_V==="undefined"||ENGINE_V<59.5)return null; const O=FB_BOOKS.book.opts[fbBookOf(sea,team).book]; return O&&O.to!=null?O:null }
/* where the eleven stand in each front, over the usual spots z: [yards off the ball, how far across]. The match (72_highlights.js) and the cards on the team page (76_playbook.js) both read it */
function fbFrontAt(d,z,lean,slot,wk){ if(d==="4-3"){ z[4][1]=0.39+lean; z[6][1]=0.61+lean } else if(d==="3-4"){ z[0]=[1,0.44]; z[1]=[1,0.5]; z[2]=[1,0.56]; z[3]=[1,0.635]; z[4]=[1.3,0.365]; z[5]=[4.4,0.46+lean]; z[6]=[4.4,0.55+lean] }
  else if(d==="nickel"){ z[6]=[4.6,slot[1]]; z[4][1]=0.44; z[5][1]=0.56 } else if(d==="dime"){ z[6]=[4.8,slot[1]]; z[4]=wk?[6,wk[1]]:[6,0.4]; z[5][1]=0.5 }
  else if(d==="bear front"){ z[0]=[1,0.45]; z[1]=[1,0.5]; z[2]=[1,0.55]; z[3]=[1,0.62]; z[4]=[1.2,0.38]; z[5]=[3.6,0.47]; z[6]=[3.6,0.56] } else if(d==="cover 2 shell"){ z[7][0]=4.6; z[8][0]=4.6; z[9]=[14,0.27]; z[10]=[14,0.73] } else if(d==="all in"){ z[4]=[1.7,0.375]; z[5]=[1.9,0.5]; z[6]=[1.7,0.625]; z[7][0]=2.2; z[8][0]=2.2; z[9]=[5.5,0.36]; z[10]=[5.5,0.64] } else if(d==="single-high"){ z[9]=[15,0.5]; z[10]=[6.2,0.64] }
  return z }
const FB_BOOKC=new Map();
/* a club's book. No key: the one drawn from its name (round 121), which is what every club had before there was a choice */
function fbBook(tm,key){ const id=(key||"own")+"|"+tm; if(FB_BOOKC.has(id))return FB_BOOKC.get(id); const O=key&&FB_BOOKS.book.opts[key], h=k=>strHash("book|"+tm+"|"+k)>>>0;
  const B=O&&O.f?{fw:O.f,sub:O.s,rw:FB_RUNS.map(n=>O.r[n]||0.6),pw:FB_PASS.map(n=>O.p[n]||0.5)}:{fw:[10+h(1)%60,8+h(2)%45,h(3)%25],rw:FB_RUNS.map((x,i)=>1+h(10+i)%9),pw:FB_PASS.map((x,i)=>1+h(30+i)%9),sub:FB_FORM.map((f,i)=>f[1].map((x,j)=>1+h(60+i*9+j)%7))};
  FB_BOOKC.set(id,B); return B }
function fbDBook(tm,key){ const O=key&&FB_BOOKS.dbook.opts[key]; return O&&O.w?{w:O.w,z:O.z}:{w:FB_FRONT.map((x,i)=>1+(strHash("dbook|"+(tm||"")+"|"+i)>>>0)%9),z:0.4} }
/* what a club has in its hand this game: yours is your own choice (kept and replayed with the rest of your tactics) */
function fbBookOf(sea,team){ const o={book:"own",dbook:"own"}; if(!sea||!team||typeof fbTacOn!=="function"||!fbTacOn())return o;
  if(sea.userTeam===team){ const T=sea.tac||{}; ["book","dbook"].forEach(k=>{ if(FB_BOOKS[k].opts[T[k]])o[k]=T[k] }) } return o }
const fbPickW=(w,u)=>{ const t=w.reduce((a,b)=>a+b,0); let z=u*t, i=0; while(i<w.length-1&&z>=w[i]){ z-=w[i]; i++ } return i };
/* the route a man has in a call, from where he stands: a man in the backfield cannot run a wide man's, nor a wide man a back's */
function fbRteOf(con,k,back,flip){ const C=FB_CON[con]; if(!C)return null; const q=flip&&k===2?3:flip&&k===3?2:k, r=C.r[q]; if(!r)return null; const T=r[0];
  if(back&&k!==1&&!{flat:1,drag:1,check:1,block:1,wheel:1,seam:1,angle:1}[T])return ["flat",2];
  if(!back&&k===1)return {swing:["flat",2],screen:["bubble",-1],check:["hitch",5],angle:["slant",6],block:["hitch",5]}[T]||r; return r }
/* how well a depth sits with a route: 1 in its range, falling away outside it */
const fbRteFit=(T,a)=>{ const R=FB_RTE[T].a; return a<R[0]?Math.exp(-(R[0]-a)/1.1):a>R[1]?Math.exp(-(a-R[1])/2.2):1 };
/* the call: by the book, among those that could have gone where this one went. j: who it went to (0 nobody), air: how deep it was thrown */
function fbConPick(B,fam,O,j,air,u){ const F=["sg","uc","ps"][fam]||"sg", L=[]; FB_PASS.forEach((n,i)=>{ const C=FB_CON[n], f=C[F]==null?1:C[F]; if(!(f>0)||j&&C.only&&C.only.indexOf(j)<0)return;
    (j===2||j===3||!j?[0,1]:[0]).forEach(fl=>{ let q=1; if(j){ const r=fbRteOf(n,j,O[j][0]<-3,fl); q=r?fbRteFit(r[0],air):0 } L.push({n,fl,w:B.pw[i]*f*(j===2||j===3||!j?0.5:1)*q*q*q*q}) }) });
  const e=L[fbPickW(L.map(x=>x.w+1e-12),u)]; return {n:e.n,fl:e.fl} }
/* and of the runs: lane 0 to 2, straight ahead to round the end */
function fbRunPick(B,fam,lane,qb,u){ if(qb)return {n:qb==="sneak"?"QB sneak":"read option"}; const F=["sg","uc","ps"][fam]||"sg", w=FB_RUNS.map((n,i)=>{ const R=FB_RUN[n]; return R.qb?0:B.rw[i]*R.w[lane]*(R[F]==null?1:R[F]) }); return {n:FB_RUNS[fbPickW(w.map(x=>x+1e-12),u)]} }
/* a man's path when the ball goes elsewhere, in yards: down the field from the line, across from the near side. s: where he stands */
function fbRtePath(T,d,s,W){ const inn=s[1]<W/2?1:-1, R=FB_RTE[T], back=s[0]<-3, dir=(back&&Math.abs(s[1]-W/2)<1.2?1:back?-inn*(R.dir<0?1:-1):inn*R.dir), ck=y=>Math.max(2,Math.min(W-2,y)), P=[s.slice()], at=(x,y)=>P.push([x,ck(y)]);
  if(T==="block")return [s,[s[0]+(back?0.8:-0.5),s[1]+(back?inn*0.8:0)]];
  if(T==="go"||T==="seam"){ at(d,s[1]+(T==="seam"?inn*0.8:-inn*0.6)); at(d+14,s[1]+(T==="seam"?inn*1.4:-inn*0.8)); return P }
  if(R.sit){ at(d+1.4,s[1]+(T==="comeback"?0:inn*0.3)); at(d,s[1]+(T==="comeback"?-inn*1.4:inn*0.9)); return P }
  if(T==="wheel"){ at(Math.min(1.5,s[0]+3),s[1]+dir*5.5); at(6,s[1]+dir*7); at(d+10,s[1]+dir*7.5); return P }
  if(T==="flat"){ at(s[0]+(back?1.5:1),s[1]+dir*(back?2.5:0.8)); at(d,s[1]+dir*9); at(d+0.6,s[1]+dir*17); return P }
  if(T==="swing"||T==="screen"||T==="bubble"){ at(s[0]-(T==="bubble"?0.8:-0.4),s[1]+dir*4); at(d,s[1]+dir*(T==="screen"?8:10)); if(T!=="screen")at(d+2,s[1]+dir*15); return P }
  if(T==="check"){ at(1.2,s[1]+dir*1.2); at(d,s[1]+dir*1.8); return P } if(T==="angle"){ at(0.6,s[1]+dir*3.5*-1); at(d+3,s[1]+dir*5); return P }
  if(T==="slant"){ at(2.6,s[1]); at(d+4,s[1]+dir*11); return P } if(T==="drag"){ at(Math.min(2,d*0.6),s[1]+dir*0.8); at(d,s[1]+dir*8); at(d+0.8,s[1]+dir*30); return P }
  if(T==="cross"){ at(4,s[1]); at(d-2,s[1]+dir*13); at(d+2,s[1]+dir*30); return P } if(T==="out"||T==="dig"){ at(d,s[1]); at(d+0.4,s[1]+dir*(T==="dig"?24:12)); return P }
  /* post, corner */ at(d*0.72,s[1]); at(d*0.72+14,s[1]+dir*(T==="post"?7:10)); return P }
function fbBookLine(tm,key){ /* the book in words: where they line up and what comes up most. For the scouting of the other side as well as your own */
  const B=fbBook(tm,key), top=(w,N,n)=>w.map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]).slice(0,n).map(e=>N[e[1]]), f=top(B.fw,FB_FORM.map(x=>x[0]),1)[0], rw=B.rw.map((v,i)=>FB_RUN[FB_RUNS[i]].qb?0:v); return {form:f,runs:top(rw,FB_RUNS,2),pass:top(B.pw.map((v,i)=>{ const C=FB_CON[FB_PASS[i]], F=["sg","uc","ps"][FB_FORM.findIndex(x=>x[0]===f)]; return v*(C[F]==null?1:C[F]) }),FB_PASS,3)} }
