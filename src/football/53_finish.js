/* ============ engine 60.5: the end of each half, played snap by snap ============
   Ian, 27 December 2026: "Teams should manage the clock like in real life. For example, right now a team is down one point with 30 seconds to play in field goal range. Instead of just running
   the ball and then calling a timeout with 1 second left ... they ended up passing the ball ... the defense would call time outs if they have them ... on the last play of the game, they threw
   the ball rather than going for a field goal". Also his 28 and 64 (timeouts in the engine), 43 (the sneak and the Hail Mary), 61 (use the clock when ahead, go fast when behind).
   Measured on engine 60 before this (tools/measure/fb-finish.js, 3,000 games each): a side a score down punted on its last possession in 37% of pro games nobody watched and 40% of college ones, and
   a side ahead scored a touchdown on it in 26%. A drive was dealt whole and knew neither the clock nor the score.

   Each half is 1,800 seconds. All but its last two possessions are dealt as before and share the time before the window by what they came to; the window (F.W seconds) is played a snap at a time by
   fbDrill, under one set of rules for every coach, yours included, until the seconds are gone. How many possessions that is comes out of the clock. Nobody is asked about a timeout: round 156
   built that question and it had a right answer (50_drives.js says how it was measured).
   60.5 and not 61: 61 to 63 are written and switched off, and this can be switched on without them. */
function fbFinV(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=60.5 }
const FBF={W:{nfl:+(FB14_ENV("FBF_W")||265),cfb:+(FB14_ENV("FBF_W")||275)}, spread:0.2, comp:0.635, sack:0.062, int:0.021, fum:0.009, pen:0.025, run:3.55, edge:+(FB14_ENV("FBF_E")||1.6)};
const fbfLg=o=>o[LEAGUE.id]!=null?o[LEAGUE.id]:o.cfb;
const fbfH=()=>DRIVES_PER_TEAM;                 /* possessions a half, as dealt */
function fbfNew(rng){ const w=fbfLg(FBF.W), roll=()=>Math.round(w*rng.range(1-FBF.spread,1+FBF.spread)); return {half:1,k:0,sec:1800,W:roll(),W2:roll(),toH:3,toA:3,tw:0,home:true} }
const fbfWin=F=>F.k>=fbfH()-2||!!F.all;        /* all: every play of the game is called (59_every.js), so every possession is played a snap at a time */
const fbfLeft=F=>Math.max(0,F.sec)+(F.half===1?1800:0);        /* seconds left in the game */
const fbfQ=F=>Math.min(4,(F.half-1)*2+(F.sec>900?1:2));
/* where the game stands on the old count of possessions, which the cards and the late rules read */
function fbfIdx(F){ const H=fbfH(), P=1800/H; if(F.all)return fbeIdx(F); return (F.half-1)*H+(fbfWin(F)?H-Math.max(1,Math.min(3,Math.ceil(F.sec/P))):F.k) }
/* a dealt possession's share of the time before the window: by what it came to and how far it went. The last one takes what is left */
const FBF_DUR={TD:172,FG:178,MISS:170,PUNT:128,DOWNS:150,INT:104,FUM:104};
function fbfSecs(F,kind,yds,rng,slow){ const H=fbfH(), n=H-2-F.k, R=Math.max(n*40,F.sec-F.W), raw=(FBF_DUR[kind]||140)*(0.7+0.3*Math.max(0,Math.min(2.4,(yds||0)/35)))*rng.range(0.82,1.18)*(slow||1); return n<=1?R:Math.round(Math.max(35,Math.min(R-(n-1)*45,R*raw/(raw+138*(n-1))))) }
/* a possession stopped for a question part of the way through: the seconds gone when it is asked, and what is spent when it is over (rest: it went on from there) */
function fbfPart(F,kind,yds,rng){ return Math.min(F.sec-70,Math.max(30,fbfSecs(F,kind,yds,rng)-8)) }
function fbfRest(F,part,kind,on,rng){ return Math.min(F.sec-60,Math.round(part+(on?0.6*(FBF_DUR[kind]||140)*rng.range(0.8,1.2):8))) }
/* the quarter a possession ended in, as the clock has it */
const fbfEndQ=left=>Math.min(4,Math.max(1,4-Math.floor(Math.max(0,left)/900)));
/* the possession is over: the clock, the half, whose ball it is */
function fbfDone(F,home){ F.k++; F.home=!home; if(F.sec<=0){ if(F.half===1){ F.half=2; F.k=0; F.sec=1800; F.W=F.W2; F.toH=F.toA=3; F.tw=0; F.home=false; return "half" } F.half=3; return "end" } return "" }

/* ---- one possession, a snap at a time ----
   D: {yd,down,togo,sec,half,toO,toD,tw,diff,e,tf,mode flags,plays}. Plays are kept as [type, extra, yards, down, to go, from, seconds left at the snap, what stopped the clock after it
   (0 it ran, 1 the ball, 2 the offense's timeout, 3 the defense's, 4 the two-minute warning), seconds it was live]. extra: "k" kneel, "s" spike, "q" sneak, "h" Hail Mary, "o" out of bounds. */
const fbfLgt=p=>Math.log(p/(1-p));
function fbfDrill(rng,F,home,start,diff,offE,defE,plan,dm,sm,o){ const wx=FB_WX, Z={td:0,to:0,brk:0,gain:0,sus:0}, dq=typeof dm==="string"?null:dm;
  const a=driveOdds(offE,defE,start,plan,dq,sm); FB_WX=null; const b=driveOdds(1500,1500,start,"balanced",null,Z); FB_WX=wx;
  return {yd:Math.max(1,Math.min(99,start)),down:1,togo:Math.min(10,100-start),sec:F.sec,half:F.half,toO:home?F.toH:F.toA,toD:home?F.toA:F.toH,tw:F.tw,diff,start,home,
    e:Math.max(-2.4,Math.min(2.4,FBF.edge*(fbfLgt(a.td)-fbfLgt(b.td)))),tf:a.to/b.to,dm:typeof dm==="string"?dm:null,push:!!(o&&o.push),sit:!!(o&&o.sit),plays:[],offE,defE} }
/* what the side with the ball is after */
function fbfAim(D){ const d=D.diff, L=D.sec, rg=fbfRange(D); if(fbeEarly(D))return fbeAim(D);
  if(D.half===2&&d>0)return "kill";
  if(D.half===2&&d<-3)return "td";
  if(D.half===2&&d<=0){ if(d===0&&L<=25&&D.yd<50&&!D.push)return "sit"; return d>=-2&&D.yd>=rg+4&&!D.push?"kick":"score" }
  if(L<=22&&D.yd<48||L<=70&&D.yd<22)return "sit";
  return "score" }
const fbfRange=D=>LEAGUE.id==="nfl"?64:68;       /* a try of 53 yards for the pros, 49 in college */
/* beyond saving: more scores behind than there is time for. Nobody hurries, spikes it or spends a timeout then */
const fbfGone=D=>D.half===2&&-D.diff>16+8*Math.floor(D.sec/75);
function fbfTempo(D,aim){ const L=D.sec, d=D.diff; if(fbeEarly(D)&&aim!=="kill")return fbeTempo(D); if(aim==="kill"||aim==="sit"||aim==="kick")return "milk"; if(D.sit&&d>=0)return "milk";
  if(D.half===1)return L<=120?"hurry":"normal"; if(fbfGone(D))return "normal"; return d<-8||L<=(d<0?170:110)?"hurry":"normal" }
/* can he simply kneel it out? two seconds a kneel and the play clock after it, less what they can stop */
function fbfKneels(D){ const n=5-D.down, tw=D.tw||D.sec<=120?0:1; if(D.half===1)return D.sec<=(n-1)*38+4||D.sec<=25; return D.sec<=n*3+Math.max(0,n-1-D.toD-tw)*38 }
/* the fourth down his staff would call */
function fbf4th(D,rng){ const d=D.diff, L=D.sec, y=D.yd, g=D.togo, rg=fbfRange(D), aim=fbfAim(D), late=D.half===2&&d<0&&(L<=150||d<-8&&L<=300);
  if(D.ot)return fbeOT4(D,rng);
  if(D.all&&fbeGamble(D))return "go";
  if(D.half===2&&d>0&&L<=5)return "go";
  if(L<=9&&(D.half===1||d>=-3&&d<=0))return y>=rg-4?"kick":D.half===1&&y<45||d===0&&y<45?"go":"go";
  if(late){ if(d>=-3)return y>=rg-3?"kick":"go"; if(d<-8&&d>=-11&&y>=rg&&L>20)return "kick"; return "go" }
  if(y>=rg)return D.half===2&&d<=-4&&d>=-8&&L<=260&&g<=4?"go":g<=1&&y>=96&&rng.r()<0.5?"go":"kick";
  if(y>=50&&g<=1&&rng.r()<0.6||y>=58&&g<=3&&rng.r()<0.55)return "go"; return "punt" }
/* one snap: what he calls and what came of it */
function fbfSnap(D,rng,aim){ const L=D.sec, y=D.yd, room=100-y, d=D.diff, hur=fbfTempo(D,aim)==="hurry", P={from:y,down:D.down,togo:D.togo,sec:L,x:"",g:0}, G9=fbeG(D);
  const run=()=>{ P.t="run"; const u=rng.r(); let g=u<0.17?-Math.round(rng.range(0,3)):Math.round(0.6-Math.log(1-rng.r()*0.999)*(FBF.run+G9.run+0.75*D.e)); if(u>0.975)g+=Math.round(rng.range(8,34)); if(D.togo<=1&&D.down>=3&&y<99||room<=1){ P.x="q"; g=rng.r()<0.8+0.05*D.e?Math.max(1,Math.min(3,Math.round(rng.range(0.6,2.4)))):0 } P.g=g; P.live=4.5+Math.min(6,Math.max(0,g)/8); if(rng.r()<FBF.fum*D.tf)P.t="fum" };
  const pass=deep=>{ const u=rng.r(), sk=FBF.sack*Math.exp(-0.22*D.e)*(D.dm==="pressure"?1.6:D.dm==="prevent"?0.6:1), it=FBF.int*G9.it*D.tf*(deep?1.9:1)*(D.dm==="pressure"?1.35:1); P.live=5.5;
    if(u<sk){ P.t="sack"; P.g=-Math.round(rng.range(3,10)); P.live=5; if(rng.r()<0.09*D.tf)P.t="fum"; return } if(u<sk+it){ P.t="int"; P.g=Math.min(room-1,Math.round(rng.range(4,deep?38:22))); return }
    if(u<sk+it+FBF.pen){ P.t="pen"; const pi=rng.r()<0.5&&room>14; P.g=pi?Math.min(room-1,Math.round(LEAGUE.id==="nfl"?rng.range(9,30):15)):Math.min(5,room-1); P.x=pi?"Defensive pass interference":"Defensive holding"; P.live=5; return }
    const tight=room<12?0.09:0, c=FBF.comp+G9.c+0.05*D.e-(deep?0.2:0)-tight+(D.dm==="prevent"?0.06:0); if(rng.r()>c){ P.t="inc"; return }
    P.t="pass"; const v=rng.r(), q=(1+0.09*D.e)*G9.y, big=D.dm==="prevent"?0.35:D.dm==="pressure"?1.4:1, long=deep?0.42:0.07*big, mid=deep?0.45:0.27; let g=v<long?rng.range(24,50):v<long+mid?rng.range(12,25):1-Math.log(1-rng.r()*0.999)*5.2; g=Math.round(g*q); P.g=Math.max(-2,g); P.live=5.5+Math.min(7,Math.max(0,g)/7);
    if(rng.r()<(hur?0.36:0.14))P.x="o"; if(rng.r()<FBF.fum*0.6*D.tf)P.t="fum" };
  if((aim==="kill"||aim==="sit")&&fbfKneels(D)){ P.t="run"; P.x="k"; P.g=y>1?-1:0; P.live=2; return P }
  if(D.half===1&&aim==="sit"){ run(); return P }
  if(aim!=="kill"&&L<=7&&room>14&&(aim==="td"||y<fbfRange(D)-4)){ /* the last heave */ P.x="h"; P.live=7; const reach=room<=62; if(!reach&&fbrOn()){ /* too far for a heave: caught short, and from hand to hand until somebody is brought down (30 December 2026, the hook and lateral). Once in ninety he gets there */ const u=rng.r(); P.x="l"; P.live=Math.max(7,L); if(u<0.06){ P.t="sack"; P.x=""; P.g=-7 } else if(u<0.071){ P.t="pass"; P.g=room } else if(u<0.2)P.t="inc",P.x=""; else { P.t="pass"; P.g=Math.min(room-6,Math.round(rng.range(16,38))) } return P } const u=rng.r(); if(u<0.05){ P.t="sack"; P.x=""; P.g=-7 } else if(reach&&u<0.05+(room<=35?0.11:room<=50?0.07:0.035)*Math.exp(0.3*D.e)){ P.t="pass"; P.g=room } else if(u<0.38){ P.t="int"; P.g=Math.min(room-1,45) } else P.t="inc"; return P }
  if(aim==="kill"||aim==="kick"||aim==="sit"){ const need=D.togo>=(D.down>=3?4:9); (aim==="kill"&&need&&D.down>=3&&(L>75||D.toD>0)&&D.togo<12&&rng.r()<0.55)||(D.down<3&&aim==="kill"&&L>150&&rng.r()<0.2)?pass():run(); return P }
  const p=(D.push?0.12:0)+G9.p+(D.atk&&!hur?FBA_T[D.atk].pp*0.8:0)+(hur?(room<=5?0.62:L<45?0.97:0.84):D.togo<=2?0.42:D.down===3&&D.togo>4?0.9:0.58); if(D.togo<=1&&D.down>=3&&!(hur&&L<20)&&rng.r()<0.72){ run(); return P } if(rng.r()<p)pass(D.push&&rng.r()<0.4||D.atk==="deep"&&rng.r()<0.2||hur&&aim==="td"&&L<40&&room>30&&rng.r()<0.45); else run(); return P }
/* plays on until the possession is over (its result) or a fourth down somebody is to be asked about ({ask4}). do4: his answer */
function fbfRun(D,rng,ask4,askS,askD){ const out=(kind,pts,o)=>Object.assign({kind,pts,stall:D.yd,togo:D.togo},o||{});
  for(let n=0;n<60;n++){ if(D.sec<=0)return out("END",0); const aim=fbfAim(D), L=D.sec, rg=fbfRange(D);
    /* the kick at the end: on any down, when the seconds only allow that */
    const wantK=(D.half===1||D.diff>=-3&&D.diff<=0)&&D.yd>=rg-3, kickNow=wantK&&(L<=8||D.kickNext); let c=null;
    if(kickNow)c="kick"; else if(D.down===4){ if(D.all&&D.do4){ c=D.do4; D.do4=null } else if(D.lk)c="go"; /* he has gone for it, and called the play */ else if(D.do4){ c=D.do4; D.do4=null } else { const kn=(aim==="kill"||aim==="sit")&&fbfKneels(D); c=kn?"go":fbf4th(D,rng); if(askS&&fbeAsks(D,aim)){ D.c4=c; fbkSet(rng,D,true); return {askS:true} } if(!kn&&ask4&&L>9&&ask4(D,c))return {ask4:true,rolled:c} } }
    if(c==="kick"){ const at=D.yd, g=rng.r()<fgOdds(at); D.plays.push(["fg","",0,D.down,D.togo,D.yd,L,1,Math.min(L,4)]); D.sec=Math.max(0,L-Math.min(L,4)); return g?out("FG",3):out("MISS",0) }
    if(c==="punt"){ D.sec=Math.max(0,L-9); return out("PUNT",0) }
    /* 60.95: the last drive, a snap at a time (56_lastdrive.js) */ if(!fbkOn()&&askS&&!D.doS&&!D.lk&&fblAsk(D,aim)){ fblLook(rng,D); return {askS:true} }
    /* 60.97: the playbook, with the ball or without it (58_snaps.js) */ if((askS||askD)&&!D.doS&&!D.lk&&!D.auto&&fbkAsk(D,aim)){ fbkSet(rng,D,!!askS); return askS?{askS:true}:{askD:true} }
    const myS=D.doS; D.doS=null; D.auto=0;
    if(fbpOn()){ const q=fbpSnap(D,rng,aim); if(q){ const live=Math.min(L,q.pre?1:5); D.lk=null; D.plays.push(["pen",q.nm,q.g,D.down,D.togo,D.yd,L,1,live]); D.sec=L-live; D.yd+=q.g; D.togo-=q.g; if(q.first||D.togo<=0){ D.down=1; D.togo=10 } D.togo=Math.min(D.togo,100-D.yd); continue } }
    const P=myS&&myS!=="set"?(FBK_C[myS]||FBK_D[myS]?fbkPlay(D,rng,myS):fblSnap(D,rng,myS)):fbfSnap(D,rng,aim); if(D.fk){ D.fk=0; if((P.t==="pass"||P.t==="inc")&&!P.x)P.x="f" } const room=100-D.yd, g4=D.down===4; D.kickNext=0; if(P.t!=="int"&&P.t!=="inc")P.g=Math.max(1-D.yd,Math.min(room,P.g)); const td=(P.t==="run"||P.t==="pass")&&P.g>=room, live=Math.min(L,Math.max(1,Math.round(P.live)));
    D.lk=null; const row=[P.t,P.x,P.g,P.down,P.togo,P.from,L,1,live]; if(P.call)row[9]=P.call; D.plays.push(row); D.sec=L-live; D.last=row;
    if(g4)D.cv=[D.yd,D.togo];
    if(td)return out("TD",7,{stall:100,los:D.yd,cv:D.cv&&!g4?D.cv:undefined});
    if(P.t==="int"||P.t==="fum"){ const at=Math.max(1,Math.min(97,D.yd+P.g)); return out(P.t==="int"?"INT":"FUM",0,{stall:at,los:D.yd}) }
    if(P.t!=="inc")D.yd+=P.g; const fd=P.t==="pen"||P.t!=="inc"&&P.g>=D.togo; if(fd){ D.down=1; D.togo=Math.min(10,100-D.yd) } else { D.down++; if(P.t!=="inc")D.togo-=P.g; if(D.down>4){ if(D.sec<=0)return out("END",0); return Object.assign(out("DOWNS",0),{togo:P.togo,stall:D.yd}) } }
    if(D.sec<=0)return out("END",0);
    /* the clock between plays */
    if(P.t==="inc"||P.t==="pen")continue; const oob=P.x==="o"&&(D.half===1?D.sec<=120:D.sec<=300); if(oob){ continue }
    const A=fbfAim(D), T=fbfTempo(D,A), knee=P.x==="k"; let burn=T==="milk"?Math.round(rng.range(35,39)):T==="hurry"?Math.round(rng.range(11,16)+Math.max(0,P.g)*0.16):Math.round(rng.range(24,33))+fbeG(D).burn; if(fd&&LEAGUE.id!=="nfl"&&D.sec<=120)burn=Math.max(2,burn-(T==="hurry"?8:5));
    const S=D.sec, K=(D.half===1||D.diff>=-3&&D.diff<=0)&&D.yd>=rg-3;
    /* the defense wants it back: behind, or about to be beaten by a kick */
    if(D.toD>0&&S>3&&(D.half===2&&(D.diff>0&&D.diff<=16&&S<=(D.diff>8?260:165)||A==="kick"&&S>=14&&S<=120)||D.half===1&&D.down>=3&&D.yd<50&&S>=35&&S<=105&&D.toD>1&&!fd&&!knee)){ D.toD--; row[7]=3; continue }
    /* running it down for the kick: all of it but three seconds, then the timeout */
    if((A==="kick"||K&&S<=20)&&S<=(A==="kick"?41:20)&&S>3){ if(D.toO>0){ const end=A==="kick"||S<=8?3:S-1; D.toO--; row[7]=2; D.sec=Math.min(S,end); if(D.sec<=8)D.kickNext=1; continue }
      if(D.down<4){ const at=A==="kick"?4:Math.max(3,S-11); if(at>=3&&S>4){ D.plays.push(["inc","s",0,D.down,D.togo,D.yd,Math.min(S,at),1,1]); D.sec=Math.min(S,at)-1; D.down++; D.kickNext=D.sec<=8?1:0; if(D.sec>=1)continue } } }
    if(T==="hurry"&&S>2){ const keep=(D.half===1||D.diff>=-3)&&S>25?1:0, slow=P.g>=12||S<60; if(D.toO>keep&&S<=(D.half===1?75:125)&&slow){ D.toO--; row[7]=2; continue }
      if(S<=38&&S>burn*0.6+3&&D.down<=(D.togo>5?2:3)&&fd&&D.toO<=keep){ const at=Math.max(2,S-Math.round(burn*0.8)); /* the fake spike: he shapes to throw it down, and throws it. One in thirty */ if(fbrOn()&&at>9&&(strHash("fsp|"+rng.a+"|"+S)>>>0)%30===0){ D.fk=1; row[7]=0; D.sec=at; continue } D.plays.push(["inc","s",0,D.down,D.togo,D.yd,at,1,1]); D.sec=at-1; D.down++; continue } }
    const nx=S-burn; if(!D.tw&&S>120&&nx<120){ D.tw=1; D.sec=120; row[7]=4; continue }
    row[7]=0; D.sec=Math.max(0,nx) }
  return out("END",0) }
/* the possession back into the game: its clock, its timeouts, what it is remembered by */
function fbfClose(F,D,home,r){ F.sec=D.sec; F.tw=D.tw||(D.sec<=120?1:0); if(home){ F.toH=D.toO; F.toA=D.toD } else { F.toA=D.toO; F.toH=D.toD } }
/* a side that has scored and still trails, with no time to win it back: the onside kick */
function fbfOnside(F,d){ if(F.half!==2||!fbfWin(F)||d>=0||d<-16)return false; const to=F.home?F.toA:F.toH; return F.sec<=(d<-8?200:55+to*32) }
/* a possession dealt whole, or the window's: what every simmed game goes through (playGame), by the rules a coached one keeps */
const fbfPlan=(aggr,base)=>aggr==="sit"||aggr==="chase"||aggr==="force"||aggr==="urgent"?(base||"balanced"):aggr;
function fbfNote(D,res){ const L=D.plays[D.plays.length-1]; if(res.kind==="END"&&!res.note)res.note=D.plays.length&&D.plays.every(p=>p[1]==="k")?"knelt it out":L&&L[1]==="h"?"the last heave came down incomplete":L&&L[1]==="l"?"threw it from hand to hand on the last play and was brought down":D.half===1?"ran out of time before the break":D.diff>0?"ran out the clock":"ran out of time"; else if(res.kind==="TD"&&L&&L[1]==="h")res.note="scored on a Hail Mary"; else if(res.kind==="TD"&&L&&L[1]==="l")res.note="scored on the last play, thrown from hand to hand all the way down the field"; else if((res.kind==="FG"||res.kind==="MISS")&&D.sec<=0)res.note=(res.kind==="FG"?"kicked a ":"missed a ")+fgDistance(res.stall)+"-yard field goal as time ran out" }
/* no try when the clock has run out and it could not change who wins */
function fbfTry(rng,res,d,F){ if(res.kind!=="TD"||res.pts!==7)return; if(F.all&&F.half===2&&F.sec>900&&d+6!==-2)return; if(F.half===2&&F.sec<=0&&(d+6>0||d+6<-2)){ res.pts=6; res.notry=1; return } if(F.half===2&&twoChart(d+6,true)){ const ok=rng.r()<0.47; res.pts=ok?8:6; res.note=(res.note?res.note+"; ":"")+(ok?"went for two and got it":"went for two and was stopped") } }
/* what an onside kick takes off the clock, and the ball back to the side that kicked it */
function fbfOns(st,home,q){ const F=st.F, d=st.drives[st.drives.length-1]; F.sec=Math.max(1,F.sec-3); d.secs=3; d.left=fbfLeft(F); d.clocked=true; d.toH=F.toH; d.toA=F.toA; fbfHalf(st,fbfDone(F,home)) }
/* a new half opens with a kickoff */
function fbfHalf(st,e){ if(e==="half"){ st.prev="TD"; st.at=undefined } }
function fbfGame(st,rng,eloH,eloA,M,opts){ const F=st.F=fbfNew(rng);
  while(F.half<3&&st.drives.length<80){ const home=F.home, i=fbfIdx(F), d=home?st.h-st.a:st.a-st.h, q=fbfQ(F), offE=home?eloH:eloA, defE=home?eloA:eloH, sm=home?M.home:M.away, base=home?st.baseH:st.baseA; fbSpecSet(opts.ctx,home); st.total0=st.total;
    if((st.prev==="TD"||st.prev==="FG")&&fbfOnside(F,-d)){ if(rng.r()<ONSIDE_P){ st.drives.push({home,q,start:null,pts:0,kind:"ONSIDE",h:st.h,a:st.a,n:st.drives.length+1,aggr:"balanced",note:"never had it: the onside kick was recovered"}); fbfOns(st,home,q); st.prev="ONSIDE"; st.at=undefined; continue } st.prev="ONSIDEX"; st.at=undefined }
    const R9=fbrTake(st,rng,home,q); if(R9&&R9.drive)continue;
    const start=R9?R9.start:nextStart(rng,st.prev,st.at), aggr=situational(home?st.aggrH:st.aggrA,i,st.total,home?st.h:st.a,home?st.a:st.h), t0=F.sec; let res;
    if(fbfWin(F)){ const D=fbfDrill(rng,F,home,start,d,offE,defE,fbfPlan(aggr,base),null,sm); res=fbfRun(D,rng); fbfClose(F,D,home); res.tp=D.plays; if(D.cv&&res.kind!=="DOWNS")res.cv=[D.cv[0],D.cv[1],1]; fbfNote(D,res); fbfTry(rng,res,d,F) }
    else { res=rollDrive(rng,offE,defE,start,aggr,null,sm); if(fbChOn()){ const R=fbcRoll(rng,F,start,res); if(R)res=fbcAuto(st,home,res,R,(at,tg)=>tg?fbcFourth(rng,at,tg):rollDrive(rng,offE,defE,Math.max(1,Math.min(95,at)),aggr,null,sm)) } F.sec-=fbfSecs(F,res.kind,res.kind==="TD"?100-start:res.stall!=null?res.stall-start:20,rng,aggr==="sit"?1.2:1) }
    res=fbrSaf(rng,res); if(home)st.h+=res.pts; else st.a+=res.pts; if(res.saf){ if(home)st.a+=res.saf; else st.h+=res.saf }
    const dr={home,q:fbfEndQ(fbfLeft(F)),start,pts:res.pts,kind:res.kind,h:st.h,a:st.a,n:st.drives.length+1,aggr,secs:t0-F.sec,left:fbfLeft(F),clocked:true,toH:F.toH,toA:F.toA};
    if(res.kind==="FG"||res.kind==="MISS"||res.kind==="DOWNS"&&res.tp)dr.stall=res.stall; if(res.tp){ dr.tp=res.tp; if(res.los!=null)dr.los=res.los; if(res.note)dr.note=res.note; if(res.notry)dr.notry=1; if(res.cv)dr.cv=res.cv; if(res.togo)dr.togo=res.togo; if((res.kind==="INT"||res.kind==="FUM"||res.kind==="PUNT"||res.kind==="END")&&res.stall!=null){ dr.stall=res.stall; dr.lost=res.stall } }
    if(res.rk&&res.cv){ dr.cv=res.cv; dr.rk=1; fbrRkKeep(dr,res); if(res.note)dr.note=res.note } if(res.rv)dr.rv=res.rv; st.rvK=null; fbpKeep(dr,res); if(res.saf){ dr.saf=res.saf; dr.stall=res.stall } fbrAfter(st,rng,dr,res); if(dr.retTo!=null)dr.lost=dr.stall=res.stall; st.drives.push(dr); st.prev=res.kind; st.at=res.stall; fbfHalf(st,fbfDone(F,home)) } }
