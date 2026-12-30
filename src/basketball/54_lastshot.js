/* ============ engine 60.95 (29 December 2026): the last shot is yours to draw up, and theirs is yours to stop ============
   Ian: "a basketball game that goes down to the wire where you need to draw up the final play". Until here one was asked in a game that came to it exactly two down, and the question was a three or a two. Now: level or up to
   three behind with the last possession, you see how they are set up and pick the play; level or up to three ahead without it, you are told what they like and pick what to take away, and three up you can foul first.
   Each play has a defense it beats and one that stops it. What is shown is so about seven times in ten. No answer is the best one: each, called every time, wins about as often as your assistant does
   (tools/measure/bb-lastshot.js). The odds are still the two sides' (53_finish.js); whose shot it is, is named after the play: your star, or your best shooter. */
const BBL={ show:0.7, tell:0.62, most:3,
  /* 30 December 2026, Ian: "late in a close game he can ask for the ball". ask: how often your star does. He is that bit better when he gets it, and the defense saw him ask too: hedge is how often men who would have switched stay home for him. The two are about even, so yes and no win as often */
  ask:0.55, up:1.08, hedge:0.35, w3:0.45 };
function bblOn(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=60.95 }
const BBL_D=["paint","switch","deny"];
/* w: how many are threes; by: what each defense does to the shot; the second row is for a side three down, who needs a three */
const BBL_P={
  iso:{w:0.22,by:{paint:0.72,switch:1.36,deny:0.97}, n3:{paint:0.92,switch:1.4,deny:0.72}, who:"star"},
  roll:{w:0.04,by:{paint:0.9,switch:0.72,deny:1.38}},
  shoot:{w:1,by:{paint:1.42,switch:1.05,deny:0.7}, n3:{paint:1.38,switch:0.95,deny:0.72}, one:1.16, who:"shooter"},
  kick:{w:0.5,by:{paint:1.3,switch:0.8,deny:1.0}, n3:{paint:0.98,switch:0.72,deny:1.36}},
  quick:{w:0,by:{paint:0.95,switch:1.0,deny:1.12}} };
/* a side three down, met by a defense that knows it wants a three */
const BBL_G3={iso:{paint:0.72,switch:1.36,deny:0.98},kick:{paint:1.3,switch:0.7,deny:1.05},shoot:{paint:1.3,switch:1.02,deny:0.72}};
const BBL_SAY={ paint:["They've packed the lane: nobody is getting to the rim easily.","Their big man hasn't left the paint, and the help is sitting in with him."], switch:["They're switching every screen.","Everybody out there is switching: the wrong man will end up on somebody."], deny:["They're glued to your shooters.","Their hands are in your shooters' pockets. The lane looks open."] };
const BBL_SAY3={ paint:["They've left a big man in the lane.","They're giving a step on the outside to stay at home inside."], switch:BBL_SAY.switch, deny:["Every man is up on the three-point line.","They'll let you have the lane. They're guarding the line."] };
/* what they like, in one line: only a leaning */
const BBL_THEY={ iso:["Their star has wanted the ball every time down.","Everything has gone through one man since the last timeout."], roll:["They've gone to the high screen again and again.","The screen and roll has been their bread and butter."], kick:["They've been driving and throwing it back out.","Every drive tonight has ended with a pass to the corner."], shoot:["They keep running men off screens for a three.","Their shooters are talking to the bench: something is coming for them."] };
/* the two men a play can be for: your star (or the next man, if he has fouled out) and the best shooter of the others, of the starters who can play */
function bblMen(t,out){ try{ const R=SEA.roster[t], hurt=new Set(SEA.talent?SEA.talent.active(t).map(x=>x.idx):[]), P=[0,1,2,3,4].map(i=>R[i]&&!hurt.has(i)?R[i]:null).filter(Boolean).sort((x,y)=>y.r-x.r); if(out)P.shift(); const s=P[0], h=P.slice(1).sort((x,y)=>bbNmSh(y)-bbNmSh(x))[0]||s; const mv=typeof bbSgOf==="function"?bbSgOf(s,R.indexOf(s)):null; return s?{star:s.n,shooter:h.n,mv:mv&&BBSG[mv].t?BBSG[mv].n:null,t:mv?BBSG[mv].t:0}:null }catch(e){ return null } }
function bbNmSh(p){ const A=typeof attrOf==="function"?attrOf(p):null; return A&&A.sht!=null?A.sht:A&&A.tpt!=null?A.tpt:p.r||0 }
function bblPlays(t,d3,q){ const s=t?surname(t.star):"your star", h=t?surname(t.shooter):"your best shooter", mv=t&&t.mv&&(!d3||t.t===3)?`: the ${t.mv}`:""; return d3?[["shoot",`Double screen for ${h}`],["iso",`${s} off the dribble`+mv],["kick","Drive, and kick it out"]].concat(q>=10?[["quick","A quick two, then foul"]]:[]):[["iso",`Clear out for ${s}`+mv],["roll","High screen, roll to the rim"],["shoot",`Double screen for ${h}, a three`],["kick","Drive and kick: best look"]] }
const BBL_G=[["paint","Pack the paint"],["switch","Switch every screen"],["deny","Stay home on the shooters"]];
/* the look, off the game's own dice. D: their lead over the side with the ball, as that side sees it */
function bblDice(rng,F,D){ return mulberry32(strHash("ls|"+[rng.a,F.n,Math.round(F.sec*10),D].join("|"))>>>0) }
function bblAsk(rng,F,me,opp,hum,D,s,SC,cn,ready){ if(D>0||D<-3||s>SC||!ready)return null; const r=bblDice(rng,F,D);
  if(hum[me]&&(cn.o||0)<BBL.most){ let t=BBL_D[Math.floor(r()*3)]; const ask=r()<BBL.ask; if(ask&&t==="switch"&&r()<BBL.hedge)t="paint"; const w=r()<BBL.show?t:BBL_D.filter(k=>k!==t)[Math.floor(r()*2)]; cn.o=(cn.o||0)+1; F.bl={side:me,d:t,sh:w,D,ask,i:Math.floor(r()*2)}; return {side:me,k:"last2",D,sh:w,i:F.bl.i,s,ask} }
  if(hum[opp]&&(cn.g||0)<BBL.most){ const K=["iso","roll","shoot"], K3=["iso","kick","shoot"], q=D===-3?K3:K, t=q[Math.floor(r()*q.length)], w=r()<BBL.tell?t:q.filter(k=>k!==t)[Math.floor(r()*(q.length-1))]; cn.g=(cn.g||0)+1; F.bl={side:opp,p:t,sh:w,D,i:Math.floor(r()*2)}; return {side:opp,k:"guard",D,sh:w,i:F.bl.i,s} }
  return null }
const bblStar=(t,i,d3)=>{ const n=surname(t.star), m=t.mv&&(!d3||t.t===3)?t.mv:null; return i?`Everything has gone through ${n} since the last timeout.${m?` You know the ${m} is coming.`:""}`:`${n} has wanted the ball every time down${m?`, and you know what is coming: the ${m}`:""}.` };
/* the card. left: timeouts in hand; adv: one has just been taken; t: your two men */
function bblCard(c,left,adv,t){ const s=Math.max(1,Math.round(c.s)), d=-c.D, mine=c.k==="last2", sec=s+(s===1?" second":" seconds"), stop=adv?"Timeout. ":left===0?"No timeouts left: you call it from the bench. ":"";
  if(mine){ const need=d===0?"A basket wins it.":d===1?"Any basket wins it.":d===2?"A two ties it, a three wins it.":"You need a three to tie it."; return {k:"last2",h:`${d?"Down "+d:"Tied"}, ${sec} left`,b:`${stop}${need} ${(d===3?BBL_SAY3:BBL_SAY)[c.sh][c.i]}${c.ask&&t?` ${surname(t.star)} wants the ball.`:""}`,opts:bblPlays(t,d===3,s).concat([ASSIST]),look:c.sh,down:d} }
  return {k:"guard",h:`${d?"Up "+d:"Tied"}, ${sec} left, their ball`,b:`${stop}${d===0?"A basket beats you.":d===1?"Any basket beats you.":d===2?"A two ties it, a three beats you.":"Only a three ties it."} ${c.sh==="iso"&&t?bblStar(t,c.i,d===3):BBL_THEY[c.sh][c.i]} What do you take away?`,opts:(d===3?[["paint",`Send two at ${t?surname(t.star):"their star"}`]].concat(BBL_G.slice(1)):BBL_G).concat(d===3&&s>=3&&s<=12?[["foul3","Foul before they can shoot"]]:[]).concat([ASSIST]),look:c.sh,down:d} }
/* what the two calls do to the shot: [the play, its share of threes, times what it is worth] */
function bblMeet(F,v){ const B=F.bl; F.bl=null; if(!B)return null; const g=B.p!==undefined, p=g?B.p:BBL_P[v]?v:null, d=g?(BBL_D.indexOf(v)>=0?v:null):B.d; if(g&&!d||!p)return null; const K=BBL_P[p], m=(g&&B.D===-3?BBL_G3[p]:B.D===-3&&K.n3||K.by)[d]*(B.D>=-1&&K.one||1); return {p,w:B.D===-3&&p!=="quick"?1:p==="iso"&&B.nm&&B.nm.t===3?BBL.w3:K.w,m:p==="iso"&&B.ask?m*BBL.up:m,who:K.who&&B.nm?B.nm[K.who]:null,quick:p==="quick"} }
/* after the game: was it the play for what they were in, or the thing they went to */
const BBL_BEST={ last2:{paint:["shoot","kick"],switch:["iso"],deny:["roll"]}, last3:{paint:["shoot"],switch:["iso"],deny:["kick","quick"]}, guard:{iso:"paint",roll:"switch",kick:"switch",shoot:"deny"} };
function bblLog(F,dp,v){ const B=F&&F.bl; if(!B||v==="foul3"||!(BBL_P[v]||BBL_D.indexOf(v)>=0))return null; const g=dp.k==="guard", T=dp.down===3?BBL_BEST.last3:BBL_BEST.last2, truth=g?B.p:B.d, right=g?BBL_BEST.guard[truth]===v:T[truth].indexOf(v)>=0, seen=g?BBL_BEST.guard[B.sh]===v:T[B.sh].indexOf(v)>=0; return Object.assign({h:dp.h,k:dp.k,pick:v,lab:(dp.opts.find(o=>o[0]===v)||[])[1],truth,right},B.sh!==truth&&!right&&seen?{unclear:true}:null) }
const BBL_WERE={paint:"packing the paint",switch:"switching everything",deny:"guarding your shooters",iso:"went to their star, one on one",roll:"ran the screen and roll",shoot:"ran one for a shooter",kick:"drove and kicked it out"};
function bblRead(e){ const l=`"${e.lab}"`, g=e.k==="guard"; return e.unclear?`${l} was for what they showed. They ${g?"":"were "}${BBL_WERE[e.truth]}: not graded.`:`${l}, and they ${g?"":"were "}${BBL_WERE[e.truth]}: ${e.right?"the right call for it":"it wasn't the call for that"}.` }
