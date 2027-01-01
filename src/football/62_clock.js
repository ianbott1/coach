/* ============ the clock is yours too (31 December 2026) ============
   Part of "Call every play" (59_every.js), and only of it: with the setting off, none of this is reached. In the last five minutes of a game and the last two and a half of a half, on the side of the ball you call, your staff no longer
   spends your timeouts, spikes it or kneels for you. A play that ends with the clock running stops there (D.ck), and the next card shows the clock as he was tackled: a play lets it run on to the snap, a timeout keeps what is left of it,
   a spike costs a down. "Coordinator calls this one" does what the staff would have done with the clock as well as the play. The other bench keeps its own rules, and a side you don't call keeps your staff's.
   And college's two-point tries, from the third overtime on: your play or your defense (fbtTry). */
const FBT={burn:14,knee:37,spk:12,m:0.05,of:+(FB14_ENV("FBT_OF")||0),df:+(FB14_ENV("FBT_DF")||0)};
const fbtHeld=(D,off)=>!!D.all&&!!D.mine&&!D.noS&&!D.ot&&!fbeEarly(D)&&!!D.mo===!!off;
/* what happens to the clock after a play, by the rules every staff keeps (it was the end of fbfRun's loop). part 1: only what the defense does; 2: only the rest */
function fbfTick(D,rng,row,o,part){ const {T,A,burn,fd,knee}=o, S=D.sec, rg=fbfRange(D), K=(D.half===1||D.diff>=-3&&D.diff<=0)&&D.yd>=rg-3;
  /* the defense wants it back: behind, or about to be beaten by a kick */
  if(part!==2&&D.toD>0&&S>3&&(D.half===2&&(D.diff>0&&D.diff<=16&&S<=(D.diff>8?260:165)||A==="kick"&&S>=14&&S<=120)||D.half===1&&D.down>=3&&D.yd<50&&S>=35&&S<=105&&D.toD>1&&!fd&&!knee)){ D.toD--; row[7]=3; return 1 }
  if(part===1)return 0;
  /* running it down for the kick: all of it but three seconds, then the timeout */
  if((A==="kick"||K&&S<=20)&&S<=(A==="kick"?41:20)&&S>3){ if(D.toO>0){ const end=A==="kick"||S<=8?3:S-1; D.toO--; row[7]=2; D.sec=Math.min(S,end); if(D.sec<=8)D.kickNext=1; return 1 }
    if(D.down<4){ const at=A==="kick"?4:Math.max(3,S-11); if(at>=3&&S>4){ D.plays.push(["inc","s",0,D.down,D.togo,D.yd,Math.min(S,at),1,1]); D.sec=Math.min(S,at)-1; D.down++; D.kickNext=D.sec<=8?1:0; if(D.sec>=1)return 1 } } }
  if(T==="hurry"&&S>2){ const keep=(D.half===1||D.diff>=-3)&&S>25?1:0, slow=o.g>=12||S<60; if(D.toO>keep&&S<=(D.half===1?75:125)&&slow){ D.toO--; row[7]=2; return 1 }
    /* from this engine on a first down in the last minute, and a short gain in the last half of it, go the same way: up to the line and throw it down (Ian, 31 December 2026: "In real life you would definitely run up to the line and spike the ball") */ if(S<=(rlV()?fd?59:33:38)&&S>burn*0.6+3&&D.down<=(rlV()&&!fd?2:D.togo>5?2:3)&&(fd||rlV()&&S>12)&&D.toO<=keep){ const at=Math.max(2,S-Math.round(burn*0.8)); /* the fake spike: he shapes to throw it down, and throws it. One in thirty */ if(fbrOn()&&at>9&&(strHash("fsp|"+rng.a+"|"+S)>>>0)%30===0){ D.fk=1; row[7]=0; D.sec=at; return 1 } D.plays.push(["inc","s",0,D.down,D.togo,D.yd,at,1,1]); D.sec=at-1; D.down++; return 1 } }
  return fbtRun(D,row,S,burn) }
/* the clock runs on to the next snap, short of the two-minute warning */
function fbtRun(D,row,S,burn){ const nx=S-burn; if(!D.tw&&S>120&&nx<120){ D.tw=1; D.sec=120; row[7]=4; return 1 } row[7]=0; D.sec=Math.max(0,nx); return 0 }
/* a play of a side you call is over and the clock is moving. True when this has dealt with it, or is waiting for you */
function fbtWait(D,rng,row,o,off){ if(!fbtHeld(D,off)||D.sec<=2)return false; const aim=fbfAim(D);
  if(off){ if(fbfTick(D,rng,row,o,1))return true; if(D.knA&&D.down<4){ fbtRun(D,row,D.sec,FBT.knee); return true } if(aim==="kill"&&fbfKneels(D))return false }
  else { if(D.toD<=0||aim==="kill"&&fbfKneels(D))return false;
    /* they stop it themselves, or throw it down: nothing to ask */ const Z=Object.assign({},D,{plays:D.plays.slice()}), r=row.slice(); fbfTick(Z,rng,r,o,2); if(Z.plays.length>D.plays.length||r[7]===2&&Z.sec>=D.sec-1)return !!fbfTick(D,rng,row,o,2)||true }
  D.ck={row,o,off:!!off}; return true }
const fbtTo=D=>D.ck?(D.ck.off?D.toO:D.toD):0;
/* no time for another snap unless it is stopped */
const fbtShort=D=>!!D.ck&&D.ck.off&&D.sec<=FBT.burn;
const fbtSpike=D=>!!D.ck&&D.ck.off&&D.down<4&&D.sec<=120&&D.sec>=8&&(D.half===1||D.diff<=0);
const fbtKneeOk=D=>D.down<4&&!D.ot&&!fbeEarly(D)&&(D.half===1?D.sec<=75:D.diff>0?D.sec<=180:D.diff===0&&D.sec<=45);
const fbtKick=D=>!D.ot&&D.down<4&&D.sec<=25&&(D.half===1||D.diff>=-3&&D.diff<=0)&&D.yd>=fbfRange(D)-3&&(!D.ck||D.sec>FBT.burn);
/* how much will go before the next snap if it is left alone */
const fbtGoes=(D,v)=>{ const o=D.ck.o, A=o.A; return v==="knee"?FBT.knee:D.ck.off&&A!=="kill"&&D.sec-o.burn<10?Math.min(o.burn,FBT.burn):o.burn };
/* back in the loop with the clock still to be settled: "ask" for the card, otherwise it has been dealt with. True: go round again */
function fbtTurn(D,rng){ const C=D.ck, row=C.row, S=D.sec, n=D.plays.length; let v=C.v;
  if(!v&&!C.seen){ C.seen=1; const short=fbtShort(D); if(C.off?!short||D.toO>0||fbtSpike(D):S>7){ if(C.off&&D.down===4&&!short)D.c4=fbf4th(D,rng); fbkSet(rng,D,C.off); return "ask" } v="staff" }
  D.ck=null; const again=()=>{ D.lk=null; D.doS=null; D.c4=null; return true };
  if(v==="to"){ if(C.off)D.toO--; else D.toD--; row[7]=C.off?2:3; return again() }
  if(v==="spike"){ const at=Math.max(2,S-FBT.spk); row[7]=0; D.plays.push(["inc","s",0,D.down,D.togo,D.yd,at,1,1]); D.sec=at-1; D.down++; return again() }
  if(v==="run"){ fbtRun(D,row,S,C.o.burn); return again() }
  if(v==="set"&&S<=41){ fbfTick(D,rng,row,C.o,2); return again() }
  if(v==="staff"){ fbfTick(D,rng,row,C.o,0); if(D.plays.length>n){ D.auto=0; D.do4=null; again() } return true }
  if(!C.off){ fbfTick(D,rng,row,C.o,2); if(D.plays.length>n)again(); return true }
  { const g=fbtGoes({ck:C,sec:S},v); fbtRun(D,row,S,v==="kick"||v==="punt"?Math.min(g,S-4):g) } /* a kick you order gets off */ if(v==="kick"&&D.kNow)D.kickNext=1; return true }
/* your answer, where it is about the clock. True when that is all of it */
function fbtAnswer(D,v){ const C=D.ck; if(v==="kick"&&D.down<4){ D.kNow=1; D.lk=null; if(C)C.v="kick"; else D.kickNext=1; return true }
  if(v==="to"||v==="spike"||v==="run"){ if(C)C.v=v; D.c4=null; return true }
  if(v==="knee"){ if(C)C.v=v; D.doS="knee"; D.c4=null; if(D.half===1||D.diff===0)D.knA=1; return true }
  if(C)C.v=FBK_C[v]||FBK_D[v]||v==="kick"||v==="punt"||v==="set"?v:"staff"; return false }
const fbtKneel=D=>({from:D.yd,down:D.down,togo:D.togo,sec:D.sec,t:"run",x:"k",g:D.yd>1?-1:0,live:2});
/* the words and the buttons */
function fbtSay(D,off){ if(D.ot||fbeEarly(D))return ""; if(!D.ck){ const p=D.plays[D.plays.length-1]; return !p?"":p[7]===4?` ${LEAGUE.id==="nfl"?"The two-minute warning":"The two-minute timeout"}.`:p[7]===2||p[7]===3?((p[7]===2)===off?" You called timeout.":" They called timeout."):p[1]==="s"?(off?" You spiked it.":" They spiked it."):p[7]===1?" The clock is stopped.":"" } const g=Math.min(D.sec,fbtGoes(D)); return ` The clock is running: about ${g} seconds to the next snap.` }
function fbtOpts(D,off){ const n=fbtTo(D), R=[]; if(n>0)R.push(["to",`Timeout \u00b7 ${n} left`]); if(off&&fbtSpike(D))R.push(["spike","Spike it"]); if(off&&fbtKneeOk(D))R.push(["knee","Take a knee"]); return R }
/* too late for another snap: stop it or let it go */
function fbtCard(D,base,need){ const n=D.toO, R=fbtOpts(D,true).filter(o=>o[0]!=="knee"); return Object.assign(base,{clk:1,b:`${need}, ${fbSecSay(D.sec)} left in the ${D.half===1?"half":"game"}, ${fbTOSay(n)}. The clock is running, and there is no time for another play unless you stop it.`,opts:R.concat([["run","Let it run"],["auto","Do what your coordinator would"]])}) }

/* ---- college, the third overtime on: one two-point try each, your play or your defense ---- */
function fbtTryOn(st,n){ return !!st.evAll&&fbeOn()&&FB_OT_STYLE!=="pro"&&n>4&&!!(fbOTHome(n)?(st.humans.home&&fbeSide(st,true)||st.humans.away&&fbeSide(st,false)):(st.humans.away&&fbeSide(st,true)||st.humans.home&&fbeSide(st,false))) }
function fbtTryNew(st,rng,n,offE,defE,sm){ const D=fbeOTNew(st,rng,n,fbOTHome(n)?offE:defE,fbOTHome(n)?defE:offE,sm); D.yd=97; D.togo=3; D.start=97; D.try2=1; D.p2=fbTwoOdds(offE,defE); Object.assign(D.od,{kind:"TWO",start:97,stall:97}); return D }
function fbtTry(D,rng,v){ const off=D.lk&&D.lk[0]!=="off", o=off?(FBK_C[v]?v:null):D.oc&&D.oc[0], d=off?D.lk[0]:FBK_D[v]?v:null, p=o&&d?D.p2+FBT.m*fbkM(o,d)+(off?FBT.of:FBT.df):D.p2, good=rng.r()<Math.max(0.12,Math.min(0.82,p)); Object.assign(D.od,{pts:good?2:0,two:good}); if(o&&d)D.od.tc=[o,d]; return D.od }
function fbtTrySay(D,off){ const d=D.diff; if(D.ot%2)return off?"They get their try after this.":"You get your try after this."; return d<-2?"":d===-2?(off?"Miss, and it's over.":"Stop them and you win."):(off?"Make it and you win.":"Make a stop, or it's over.") }
function fbtSheet(D){ const u=k=>((strHash("try|"+(D.tm||"")+"|"+D.ot+"|"+k)>>>0)%997)/997; return ["ri","ro","qi","qo","sm","sc"].map(k=>{ const P=FBK_PL.filter(o=>FBK_C[o][0]===k&&o!=="QB sneak"); return P[Math.floor(u(k)*P.length)] }) }
