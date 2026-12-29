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
function fbChOn(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=FB_CH_V }
const fbcCollege=()=>typeof LEAGUE!=="undefined"&&LEAGUE.id==="cfb";
/* the dice on one side: nothing drawn here moves the game's, and a replay that throws other dice from here on gets other close calls */
function fbcDice(rng,F,start,res){ return mulberry32(strHash("rv|"+[rng.a,F.half,F.sec,F.W,F.k,start,res.kind,res.stall].join("|"))>>>0) }
/* a close call on this drive, or none. at: where the ball is, from their own goal */
function fbcRoll(rng,F,start,res){ if(!F||F.half>2||fbfWin(F)||start==null||!res)return null; const cp=fbcDice(rng,F,start,res), u=cp(), v=cp(), w=cp(), fum=res.kind==="FUM", end=res.kind==="TD"?100:res.stall, room=end==null?0:end-start, mid=()=>Math.min(95,Math.round(start+10+(room-13)*0.8*v)); /* a run of ten or more is always there to be drawn, and the drive has somewhere left to go */ let R=null;
  if(fum){ if(room>=10&&end<97){ if(u<FBC.miss)R={k:"down",at:end,wrong:true}; else if(fbcCollege()&&u<FBC.miss+FBC.close)R={k:"fum",at:end,wrong:false} } }
  else if(room>=20){ if(u<FBC.late)R={k:"down",at:mid(),wrong:false}; else if(fbcCollege()&&u<FBC.late+FBC.called)R={k:"fum",at:mid(),wrong:true} }
  if(R)R.eye=w<(R.wrong?FBC.sure:FBC.wild); return R }
/* whose flag it is, and whether they have one to throw */
const fbcSide=(R,home)=>(R.k==="down")===!!home?"away":"home";
function fbcLeft(st,sd){ const c=(st.ch||{})[sd]||{n:0,w:0}; return Math.max(0,(c.w?3:2)-c.n) }
function fbcCan(st,sd){ return fbcLeft(st,sd)>0&&(sd==="home"?st.F.toH:st.F.toA)>0 }
/* the call is settled: thrown or not, and what the drive comes to. on(): the drive goes on from there, on the game's own dice */
function fbcSettle(st,home,res,R,flag,on){ const sd=fbcSide(R,home); if(flag){ st.ch=st.ch||{}; const c=st.ch[sd]=st.ch[sd]||{n:0,w:0}; c.n++; if(R.wrong)c.w++; else if(sd==="home")st.F.toH--; else st.F.toA-- }
  let out=res; if(R.wrong&&!flag)out=R.k==="fum"?{pts:0,kind:"FUM",stall:R.at}:on(R.at);
  st.rvK={k:R.k,at:R.at,wrong:R.wrong?1:0,by:sd,flag:flag?1:0};
  return Object.assign({},out,{rv:{k:R.k,at:R.at,wrong:R.wrong?1:0,by:sd,flag:flag?1:0}}) }
/* did the drive end on it: the other side's ball there */
const fbcOver=v=>v.k==="down"?!!(v.flag&&v.wrong):!(v.flag&&v.wrong);
/* the referee, when he comes back. tm: whose ball it was, op: the other side */
function fbcSay(v,tm,op){ return v.k==="down"?(v.wrong?`OVERTURNED! It was out first: ${op} ball`:"CALL STANDS, he was down. Timeout lost"):(v.wrong?`OVERTURNED! He was down: ${tm} ball`:"CALL STANDS, it was out. Timeout lost") }
/* the computer's coach, and any side in a game nobody is coaching */
function fbcAuto(st,home,res,R,on){ return fbcSettle(st,home,res,R,R.eye&&fbcCan(st,fbcSide(R,home)),on) }
/* what you are asked. It says what was called and what it is worth, never which it was */
function fbcAsk(st,home,R){ const sd=fbcSide(R,home), t=sd==="home"?st.F.toH:st.F.toA, n=fbcLeft(st,sd), y=R.at, own=R.k==="fum", yd=own?y:100-y, at=yd===50?"midfield":yd<50?`your own ${Math.max(1,yd)}`:`their ${Math.max(1,100-yd)}`;
  return {k:"review",h:own?"Ruled a fumble, their ball":"Ruled down, and the ball is out",
    b:(own?`The officials say the ball was out before he was down. If he was down first, you keep it at ${at}.`:`The officials say he was down before the ball came out. If it was out first, it's your ball at ${at}.`)
      +` A lost challenge costs a timeout: you have ${t} left this half, and ${n===1?"one challenge":n===2?"two challenges":n+" challenges"}.`,
    opts:[["chal","Challenge it"],["let","Let it stand"],["normal","Leave it to your assistant"]],rv:{k:R.k,at:R.at}} }
