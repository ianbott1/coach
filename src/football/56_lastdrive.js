/* ============ engine 60.95 (29 December 2026): the last drive is yours to call ============
   Ian: "I think the decisions in key moments is probably the best thing like the final drive of a football game". Behind by one score or level, the clock nearly gone, your ball: every snap is asked. The card is the down, the
   spot, the clock and what their defense is showing; the answers are plays. Each play has a defense it beats and one it doesn't, and what they show is what they are in about seven times in ten. No call is the best one: each,
   called every snap whatever they show, wins about as often as your assistant (tools/measure/fb-lastdrive.js), and a coach who reads them does better.
   Between the snaps the clock, the timeouts and the kick at the end are managed as they were (53_finish.js). */
const FBL={ true_:0.68, sec:150 };
function fblOn(){ return fbpOn() }
/* what they are in: bringing men, sitting on the sidelines, or one man on each receiver with a single safety behind */
const FBL_D=["rush","edge","man"];
const FBL_SAY={ rush:["They're crowding the line: six men look like coming.","A linebacker and a safety have crept up to the line."], edge:["The corners are playing outside, guarding the sidelines.","Two men are sitting by the sideline markers, and the middle looks open."], man:["Every receiver has one man on him, with a single safety deep.","The corners are up in your receivers' faces, one safety behind them."] };
/* a play: caught, how far (least, the rest of it on average, most), out of bounds after the catch, picked, sacked, a flag for interference. by: what the defense they are in does to the catch, the yards, the sack and the pick */
const FBL_P={
  out:{l:"Quick throws to the sideline",c:0.71,a:2,m:7.4,x:24,o:0.75,i:0.015,s:0.03,by:{rush:[0.03,1,0.9,1],edge:[-0.17,0.8,1.1,2],man:[0.02,1.05,1,0.9]}},
  mid:{l:"Work the middle",c:0.61,a:6,m:6.4,x:34,o:0.05,i:0.024,s:0.06,by:{rush:[-0.07,0.95,1.5,1.4],edge:[0.09,1.12,0.8,0.7],man:[-0.05,0.95,1,1.2]}},
  deep:{l:"Take a shot deep",c:0.31,a:16,m:11,x:60,o:0.3,i:0.052,s:0.09,by:{rush:[-0.06,1,1.6,1.2],edge:[-0.04,0.95,0.9,1.3],man:[0.08,1.08,0.8,0.8]}},
  scr:{l:"A screen or a draw",c:0.86,a:-1,m:7.5,x:45,o:0.28,i:0.006,s:0.015,by:{rush:[0.04,1.4,1,1],edge:[0,1,1,1],man:[-0.06,0.7,1,1.4]}} };
function fblDice(rng,D){ return mulberry32(strHash("ld|"+[rng.a,D.sec,D.yd,D.down,D.plays.length].join("|"))>>>0) }
/* is this one his to call? */
function fblAsk(D,aim){ return fblOn()&&!D.noS&&D.half===2&&D.diff<=0&&D.diff>=-8&&D.start<100&&(D.ldr||D.sec<=FBL.sec)&&D.sec>7&&aim!=="kill"&&aim!=="sit" }
function fblLook(rng,D){ const r=fblDice(rng,D), t=FBL_D[Math.floor(r()*3)], s=r()<FBL.true_?t:FBL_D.filter(k=>k!==t)[Math.floor(r()*2)]; D.lk=[t,s,Math.floor(r()*2)]; D.ldr=1 }
const fbAn=n=>(/^(8|11$|18$)/.test(String(n))?"an ":"a ")+n;   /* an 18-yard kick */
function fblCard(D){ const y=D.yd, at=y===50?"midfield":y<50?`your own ${y}`:`their ${100-y}`, need=D.diff===0?"Level":`Down ${-D.diff}`, goal=y+D.togo>=100, first=!D.ldn; D.ldn=1; const aim=fbfAim(D), n=Math.max(0,D.toO);
  const opts=Object.keys(FBL_P).map(k=>[k,FBL_P[k].l]); if(aim==="kick")opts.unshift(["set","Run the clock down and kick it"]);
  return {k:"snap",h:`${["","First","Second","Third","Fourth"][D.down]} and ${goal?"goal":D.togo} at ${at}`,b:`${first?(D.diff===0?"The last drive, and a score wins it. ":D.diff>=-3?"The last drive: a field goal ties it or wins it, and a touchdown wins it. ".replace(/a field goal ties it or wins it/,D.diff===-3?"a field goal ties it":"a field goal wins it"):"The last drive, and it has to be a touchdown. "):""}${need}, ${fbSecSay(D.sec)} left, ${fbTOSay(n)}. ${FBL_SAY[D.lk[1]][D.lk[2]]}${aim==="kick"?` It would be ${fbAn(fgDistance(y))}-yard kick from here.`:""}`,
    opts:opts.concat([["normal","Let your coordinator call the rest"]]),sec:D.sec,look:D.lk[1],first} }
function fblAnswer(D,v){ if(FBL_P[v]||v==="set")D.doS=v; else D.noS=1 }
/* the snap he called */
function fblSnap(D,rng,k){ const L=D.sec, room=100-D.yd, P={from:D.yd,down:D.down,togo:D.togo,sec:L,x:"",g:0}, K=FBL_P[k], B=K.by[D.lk?D.lk[0]:"man"], u=rng.r(), sk=K.s*B[2]*Math.exp(-0.22*D.e), it=K.i*B[3]*D.tf, pf=k==="scr"?0.004:k==="deep"?0.06:0.022; P._k=k;
  P.live=5.5; if(u<sk){ P.t="sack"; P.g=-Math.round(rng.range(3,10)); P.live=5; if(rng.r()<0.09*D.tf)P.t="fum"; return P }
  if(u<sk+it){ P.t="int"; P.g=Math.min(room-1,Math.round(rng.range(4,k==="deep"?38:20))); return P }
  if(u<sk+it+pf){ P.t="pen"; const pi=k==="deep"&&room>14||rng.r()<0.4&&room>14; P.g=pi?Math.min(room-1,Math.round(LEAGUE.id==="nfl"?(k==="deep"?rng.range(14,36):rng.range(6,18)):15)):Math.min(5,room-1); P.x=pi?"Defensive pass interference":"Defensive holding"; P.live=5; return P }
  const run=k==="scr"&&rng.r()<0.42, short=room<K.a+8?(room<8?0.13:0.07)*(k==="deep"?1.6:1):0; if(!run&&rng.r()>K.c+B[0]+0.05*D.e-short){ P.t="inc"; return P }
  P.t=run?"run":"pass"; let g=K.a-Math.log(1-rng.r()*0.998)*K.m*B[1]*(1+0.09*D.e); P.g=Math.max(-4,Math.round(Math.min(K.x,g))); P.live=(run?4.8:5.5)+Math.min(7,Math.max(0,P.g)/7); if(P.g<room&&rng.r()<K.o)P.x="o"; if(rng.r()<FBF.fum*0.6*D.tf)P.t="fum"; return P }
/* how it is remembered: was it a play for the defense they were in. When they showed one thing and played another, and he answered what he saw, nobody holds it against him */
const FBL_GOOD={rush:["scr","out"],edge:["mid","scr"],man:["deep","out"]}, FBL_WERE={rush:"bringing extra men",edge:"guarding the sidelines",man:"man to man with one safety deep"};
function fblLog(D,v){ if(!FBL_P[v]||!D.lk)return null; const [t,s]=D.lk, right=FBL_GOOD[t].indexOf(v)>=0; return Object.assign({h:`${["","First","Second","Third","Fourth"][D.down]} and ${D.yd+D.togo>=100?"goal":D.togo}, ${fbSecSay(D.sec)} left`,k:"snap",pick:v,truth:t,right},t!==s?{sh:s}:null,!right&&FBL_GOOD[s].indexOf(v)>=0?{unclear:true}:null) }
function fblRead(e){ const l=FBL_P[e.pick]?`"${FBL_P[e.pick].l}"`:"Your call"; return e.unclear?`${l} was for what they showed. They were ${FBL_WERE[e.truth]}: a good disguise, and not graded.`:e.right?`${l}, and they were ${FBL_WERE[e.truth]}: a good play for it${e.sh?", though they had shown something else":""}.`:`${l}, and they were ${FBL_WERE[e.truth]}: the wrong night for it.` }
