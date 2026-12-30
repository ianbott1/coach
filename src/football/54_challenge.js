/* ============ engine 60.8 (28 December 2026): the coach's challenge ============
   Ian: "We should add coaches challenges for things like turnovers and coaches that may or may not be in bounds and then you can watch the replay to see". docs/PLAN-CHALLENGES.md.
   What the drive rolled is what happened. The officials' call is laid over it, from a copy of the dice, and is right or wrong; the game's own dice move only when a wrong call is left to stand.
     "down"  they rule the runner down and the ball is out: the side without the ball may challenge. Wrong: it was a fumble, and theirs.
     "fum"   they rule a fumble: the side that had it may challenge, in college. In the pros a coach may not (2026 rulebook, 15-1-2: a fumble recovered by an opponent, an interception, a score, and all after the
             two-minute warning are looked at from upstairs), so there the call is always put right and nothing is asked.
   Two challenges a game and a third if one is won; each needs a timeout in hand and a lost one costs it (15-1-1, and the same in college from 2026). Not in the managed last minutes of a half, nor in overtime. */
const FB_CH_V=60.8;
const FBC={ miss:0.32, late:0.036,      /* of their fumbles lost, how many are ruled down; of their other drives, how many have a ball come loose after the knee */
  close:0.36, called:0.014,             /* college: of the fumbles called, how many are close; of the other drives, how many have one called that was not */
  sure:0.62, wild:0.28 };               /* how often a coach throws the flag when the call is wrong, and when it is right: he sees it once, at full speed */
/* ---- 60.9 (29 December 2026): a catch at the sideline, in or out (Ian, note 44: "coaches that may or may not be in bounds") ----
     "out"  third down, ruled incomplete: the side with the ball may challenge. Wrong: he was in, and the drive goes on from there. Let stand, it is fourth down where the play began.
     "in"   third down, ruled a catch: the other side may challenge. Wrong: he was out, and it is fourth down. Let stand, the drive goes on from there.
   Both feet in the pros, one in college. Rolled only on a drive 60.8 made no call on, from dice drawn after its own. */
const FB_SL_V=60.9;
const FBS={ outW:0.009, inR:0.017,       /* of the drives that went on, how many have a catch ruled out that was good, and one ruled good that was, by an inch */
  inW:0.021, outR:0.029 };               /* of the drives that died on a third down, how many have it ruled a catch, and how many were close */
const fbSlOn=()=>typeof ENGINE_V!=="undefined"&&ENGINE_V>=FB_SL_V, fbcSl=v=>v.k==="in"||v.k==="out";
function fbChOn(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=FB_CH_V }
const fbcCollege=()=>typeof LEAGUE!=="undefined"&&LEAGUE.id==="cfb";
/* the dice on one side: nothing drawn here moves the game's, and a replay that throws other dice from here on gets other close calls */
function fbcDice(rng,F,start,res){ return mulberry32(strHash("rv|"+[rng.a,F.half,F.sec,F.W,F.k,start,res.kind,res.stall].join("|"))>>>0) }
/* a close call on this drive, or none. at: where the ball is, from their own goal */
function fbcRoll(rng,F,start,res){ if(!F||F.half>2||fbfWin(F)||start==null||!res||res.rk)return null; const cp=fbcDice(rng,F,start,res), u=cp(), v=cp(), w=cp(), fum=res.kind==="FUM", end=res.kind==="TD"?100:res.stall, room=end==null?0:end-start, mid=()=>Math.min(95,Math.round(start+10+(room-13)*0.8*v)); /* a run of ten or more is always there to be drawn, and the drive has somewhere left to go */ let R=null;
  if(fum){ if(room>=10&&end<97){ if(u<FBC.miss)R={k:"down",at:end,wrong:true}; else if(fbcCollege()&&u<FBC.miss+FBC.close)R={k:"fum",at:end,wrong:false} } }
  else if(room>=20){ if(u<FBC.late)R={k:"down",at:mid(),wrong:false}; else if(fbcCollege()&&u<FBC.late+FBC.called)R={k:"fum",at:mid(),wrong:true} }
  if(!R&&fbSlOn())R=fbcSline(cp,start,res); if(R)R.eye=w<(R.wrong?FBC.sure:FBC.wild); return R }
/* the third down it was thrown on: where the ball was, what was needed, where he came down with it. Only one the plays before it can lead up to: a fresh first down at fd, two downs, and this */
function fbcSline(cp,start,res){ const u=cp(), v=cp(), k=res.kind, died=(k==="PUNT"||k==="DOWNS"||k==="FG"||k==="MISS")&&res.stall!=null&&res.togo>0, from=fd=>fd===start||fd-start>=10;
  if(died&&u<FBS.inW+FBS.outR){ const los=res.stall, tg=res.togo, at=los+Math.max(tg,5)+Math.floor(v*6); if(tg<=12&&los>=2&&at<=95&&from(los+tg-10)){ const w=u<FBS.inW; if(w&&at>74)return null; /* let stand it goes on from there, and from closer in a drive that ends in a kick would go backwards */ return {k:w?"in":"out",at,los,togo:tg,wrong:w} } return null }
  const u2=died?cp():u; if(u2>=FBS.outW+FBS.inR)return null; const end=k==="TD"?100:res.stall, C=[]; if(end==null)return null;
  for(let fd=start;fd<=85;fd=fd===start?start+10:fd+1)for(let g=-2;g<=8;g++)for(let e=0;e<3;e++){ const tg=10-g, los=fd+g, at=los+Math.max(tg,5)+e*2, Y=end-at; if(los<2||at>90||Y<0)continue; if(died&&end+res.togo<100&&!(Y-10+res.togo===0||Y-10+res.togo>=10))continue; C.push([los,tg,at]) }
  if(!C.length)return null; const c=C[Math.floor(v*C.length)], w=u2<FBS.outW; return {k:w?"out":"in",at:c[2],los:c[0],togo:c[1],wrong:w} }
/* fourth down where a play began, after a call that was wrong and left standing: from their 35 in it is a kick, as it would be; short of that, the drive's own rules */
function fbcFourth(rng,los,togo){ if(los>=65){ const ok=rng.r()<fgOdds(los); return {pts:ok?3:0,kind:ok?"FG":"MISS",stall:los,togo,att:fgDistance(los)} } return fbStall(rng,99,los,togo,null) }
/* whose flag it is, and whether they have one to throw */
const fbcSide=(R,home)=>(R.k==="down"||R.k==="in")===!!home?"away":"home";
function fbcLeft(st,sd){ const c=(st.ch||{})[sd]||{n:0,w:0}; return Math.max(0,(c.w?3:2)-c.n) }
function fbcCan(st,sd){ return fbcLeft(st,sd)>0&&(sd==="home"?st.F.toH:st.F.toA)>0 }
/* the call is settled: thrown or not, and what the drive comes to. on(): the drive goes on from there, on the game's own dice */
function fbcSettle(st,home,res,R,flag,on){ const sd=fbcSide(R,home); if(flag){ st.ch=st.ch||{}; const c=st.ch[sd]=st.ch[sd]||{n:0,w:0}; c.n++; if(R.wrong)c.w++; else if(sd==="home")st.F.toH--; else st.F.toA-- }
  let out=res; if(R.wrong&&!flag)out=R.k==="fum"?{pts:0,kind:"FUM",stall:R.at}:R.k==="out"?on(R.los,R.togo):on(R.at); else if(R.k==="in"&&R.wrong||R.k==="out"&&!R.wrong)out=res;
  const v=fbcRec(R,sd,flag); st.rvK=v; return Object.assign({},out,{rv:Object.assign({},v)}) }
/* what the drive keeps of it */
const fbcRec=(R,sd,flag)=>Object.assign({k:R.k,at:R.at,wrong:R.wrong?1:0,by:sd,flag:flag?1:0},R.los!=null?{los:R.los,togo:R.togo}:null);
/* did the drive end on it: the other side's ball there, or, at the sideline, fourth down where the play began (fbcLost: only the first) */
const fbcOver=v=>v.k==="down"||v.k==="in"?!!(v.flag&&v.wrong):!(v.flag&&v.wrong);
const fbcLost=v=>!fbcSl(v)&&fbcOver(v), fbcFeet=()=>fbcCollege()?"a foot":"both feet";
/* the referee, when he comes back. tm: whose ball it was, op: the other side */
function fbcSay(v,tm,op){ if(fbcSl(v))return v.k==="out"?(v.wrong?`OVERTURNED! He got ${fbcFeet()} down in bounds: ${tm} first down`:"CALL STANDS, he was out of bounds. Timeout lost"):(v.wrong?"OVERTURNED! He was out of bounds: incomplete, fourth down":"CALL STANDS, he was in. Timeout lost"); return v.k==="down"?(v.wrong?`OVERTURNED! It was out first: ${op} ball`:"CALL STANDS, he was down. Timeout lost"):(v.wrong?`OVERTURNED! He was down: ${tm} ball`:"CALL STANDS, it was out. Timeout lost") }
/* the computer's coach, and any side in a game nobody is coaching */
function fbcAuto(st,home,res,R,on){ return fbcSettle(st,home,res,R,R.eye&&fbcCan(st,fbcSide(R,home)),on) }
/* what you are asked. It says what was called and what it is worth, never which it was */
function fbcAsk(st,home,R){ const sd=fbcSide(R,home), t=sd==="home"?st.F.toH:st.F.toA, n=fbcLeft(st,sd), sl=fbcSl(R), y=R.k==="in"?R.los:R.at, own=R.k==="fum"||R.k==="out", yd=own?y:100-y, at=yd===50?"midfield":yd<50?`your own ${Math.max(1,yd)}`:`their ${Math.max(1,100-yd)}`;
  return {k:"review",h:sl?(own?"Ruled out of bounds, incomplete":"Ruled a catch at the sideline"):own?"Ruled a fumble, their ball":"Ruled down, and the ball is out",
    b:(sl?(own?`Third and ${R.togo}, and the officials say your man was out of bounds when he came down with it. If he got ${fbcFeet()} down first, it's a catch and your first down at ${at}.`:`Third and ${R.togo}, and the officials say he got ${fbcFeet()} down before he went out. If he didn't, it's no catch, and fourth down at ${at}.`):own?`The officials say the ball was out before he was down. If he was down first, you keep it at ${at}.`:`The officials say he was down before the ball came out. If it was out first, it's your ball at ${at}.`)
      +` A lost challenge costs a timeout: you have ${t} left this half, and ${n===1?"one challenge":n===2?"two challenges":n+" challenges"}.`,
    opts:[["chal","Challenge it"],["let","Let it stand"],["normal","Leave it to your assistant"]],rv:{k:R.k,at:R.at}} }
