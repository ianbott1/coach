/* ============ every play is yours (31 December 2026) ============
   Ian, 31 December: "1, 2, and 4 sound good", 2 being: call every snap on offense, defense or both, a setting that is off by default. It is an act on the match screen ("Call every play"), remembered for your next game like
   baseball's "Call every pitch" (S.snapPref).
   While it is on, every possession of the game, yours and theirs, is played a snap at a time by the engine that already played the end of each half (53_finish.js), so the clock, the downs and the box score are the plays'
   own. The plays and the defenses are the playbook's (58_snaps.js). A game that never turns it on doesn't come here at all: nothing it draws or plays is different.
   FBE.k and FBE.e hold a game played this way at the scoring of one that is not (tools/measure/fb-every.js); m is how much of the table's worth a call is over a whole game, where a coach who reads well has sixty of them. */
const FBE={ m:+(FB14_ENV("FBE_M")||0.42), wise:0.32, burn:0,
  /* burn: seconds more between snaps; run, c, it, p: a run's yards, the catch, the pick, how often it is thrown; of, dfa: called plays as a whole, with the ball and without it; kf, df: each kind of play and each defense */
  g:{nfl:{burn:8,run:1.1,c:0.05,it:0.8,y:1.03,p:0,of:-0.05,dfa:-0.1,kf:{qi:-0.12,ri:0.15,ro:0.12,dp:0.25,qo:0.08,sm:0.05},df:{ab:0.1,zb:-0.15,pv:0.15,c4:0.05}},cfb:{burn:2,run:1.7,c:0.045,it:0.9,y:1.13,p:-0.07,of:0,dfa:-0.15,kf:{qi:-0.12,ri:0.15,ro:0.12,dp:0.25,qo:0.08,sm:0.05},df:{ab:0.1,zb:-0.15,pv:0.15,c4:0.05}}} }, FBE0={burn:0,run:0,c:0,it:1,y:1,p:0,of:0,dfa:0,kf:{},df:{}};
const fbeG=D=>fbeEarly(D)?FBE.g[LEAGUE.id]||FBE.g.cfb:FBE0;
function fbeOn(){ return fbkOn()&&fbFinV() }
/* where the game stands, on the old count of possessions, read off the clock */
function fbeIdx(F){ const H=fbfH(); return (F.half-1)*H+(H-Math.max(1,Math.min(H,Math.ceil(F.sec/(1800/H))))) }
/* the last minutes keep the rules they had; before them nobody sits on a lead or lines up a kick to win it */
const fbeEnd=F=>F.all?F.k>0&&F.sec<=F.W:fbfWin(F);
const fbeEarly=D=>!!D.all&&(D.half===2?D.sec>300:D.sec>150);
function fbeAim(D){ const d=D.diff, L=D.sec; return D.half===2&&(d>=17&&L<=900||d>=9&&L<=480)?"kill":"score" }
function fbeTempo(D){ const d=D.diff, L=D.sec; return D.half===2&&(d<-16&&L<=900||d<-8&&L<=540)?"hurry":"normal" }
function fbeGamble(D){ const d=D.diff; return D.half===2&&D.sec>300&&(d<=-9&&D.sec<=480||d<=-17&&D.sec<=900)&&D.togo<=5&&D.yd>=40&&!(d>=-11&&D.yd>=fbfRange(D)) }
const fbeQ=(D,q)=>D.ot?5:D.all?(D.half-1)*2+(D.sec>900?1:2):q;
/* whose snaps you call */
const fbeSide=(st,off)=>off?/off|both/.test(st.evAll||""):/def|both/.test(st.evAll||"");
function fbeCovers(st,home){ return !!(st.F&&st.F.all)&&(home?st.humans.home:st.humans.away)&&fbeSide(st,true) }
/* the setting takes hold with the next possession. Turned off again, the count of possessions is taken off the clock */
function fbeLatch(st){ const F=st.F, on=st.evAll&&F.half<3?1:0; if(on===(F.all||0))return; if(on){ F.all=1; return } F.all=0; const H=fbfH(); F.k=F.sec<=F.W+90?H-2:Math.max(0,Math.min(H-3,Math.round((1800-F.sec)/(1800/H)))) }
function fbeDrive(st,D,home){ D.all=1; const h=st.humans, my=home?h.home:h.away, th=home?h.away:h.home; D.mine=my?fbeSide(st,true):th?fbeSide(st,false):false; D.mo=my?1:0; D.hist=(st.evH=st.evH||{home:[],away:[]})[home?"home":"away"]; if(D.ldn===undefined&&st.evSeen)D.ldn=1; return fbeQ(D,1) }
/* is this one asked? Everything but a kneel, a heave at the gun, and a possession you have handed over */
function fbeAsks(D,aim){ return !!D.all&&!!D.mine&&!D.noS&&D.sec>7&&!((aim==="kill"||aim==="sit"&&D.half===2&&!D.mo)&&fbfKneels(D)) }
const fbeLate=D=>D.half===2&&Math.abs(D.diff)<=8&&D.sec<=FBK.sec;
/* a defense that has seen the same thing all day looks for it: what you have called on your last twelve snaps leans what they call */
function fbeWise(D,w){ const H=D.hist; if(!H||H.length<4)return; const n=H.length; FBK_DS.forEach(d=>{ let m=0; H.forEach(o=>m+=fbkM(o,d)); w[d]*=Math.exp(-FBE.wise*m/n*Math.min(1,n/8)) }) }
function fbeSeen(D){ const H=D.hist; if(!H||H.length<6)return ""; const c={}; H.forEach(o=>{ const k=FBK_C[o][0]; c[k]=(c[k]||0)+1 }); const b=Object.keys(c).sort((x,y)=>c[y]-c[x])[0]; return c[b]>=5&&c[b]/H.length>=0.5?` ${FBK_K[b].l} on ${c[b]} of your last ${H.length} calls: they'll be looking for it.`:"" }
/* the card. On fourth down the kicking team is among the choices, and a play means going for it */
function fbeCard(D,off){ const y=D.yd, goal=y+D.togo>=100, d=off?D.diff:-D.diff, q=fbeQ(D,1), left=D.sec>900?D.sec-900:D.sec, n=Math.max(0,off?D.toO:D.toD), first=!D.ldn; D.ldn=1;
  const at=y===50?"midfield":off?(y<50?`your own ${y}`:`their ${100-y}`):(y<50?`their own ${y}`:`your ${100-y}`), need=d===0?"Level":d<0?`Down ${-d}`:`Up ${d}`, tight=D.half===2&&Math.abs(d)<=8&&D.sec<=300;
  const col=LEAGUE.id==="cfb", when=D.ot?`${need} in overtime. ${fbeOTSay(D,off)}`:`${need}, ${fbSecSay(left)} left in the ${["first","second","third","fourth"][q-1]} quarter${tight||D.ck||D.sec<=120?`, ${fbTOSay(n)}`:""}.${fbtSay(D,off)}`;
  const see=off?FBK_D[D.lk[1]].s[D.lk[2]]:`They line up ${["in the shotgun","under center","in the pistol"][D.oc[1]]}, ${FBK_LOOK[D.oc[2]]||""}.`, four=off&&D.down===4, dist=fgDistance(y), lost=D.ot&&fbeOTKind(D.ot)==="last"&&D.diff<0, kick=four&&dist<=68&&!(lost&&D.diff<-3), aim=fbfAim(D);
  const base={k:off?"snap":"snapd",v97:1,every:1,h:`${off?"":"They have "}${off?FBK_ORD(D.down):FBK_ORD(D.down).toLowerCase()} and ${goal?"goal":D.togo} at ${at}`,
    b:`${when} ${see}${off?fbeSeen(D):fbaTold(D)+fbkPast(D)}${four&&(kick||y<=70&&!(D.ot&&col)&&!lost)?" Call a play to go for it, or send the kicking team on.":""}`,sec:D.ot?undefined:D.sec+(D.half===1?1800:0),first};
  if(D.try2){ base.h=off?"Your two-point try":"Their two-point try"; base.b=`${need} in overtime. ${fbtTrySay(D,off)} One play from the 3. ${see}` } if(fbtShort(D))return fbtCard(D,base,need); const clk=fbtOpts(D,off);
  const end=D.try2?[["auto","Coordinator calls it"]]:[["auto",four?"Do what your coordinator would":"Coordinator calls this one"],["normal","Coordinator calls this drive"],["quit","Coordinator calls the rest of the game"]];
  if(!off)return Object.assign(base,{form:D.oc.slice(1),opts:FBK_DS.map(k=>[k,FBK_D[k].l]).concat(clk,end)});
  const S=D.try2?fbtSheet(D):fbkSheet(D), rest=FBK_PL.filter(o=>S.indexOf(o)<0&&(o!=="QB sneak"||D.togo<=1));
  return Object.assign(base,{look:D.lk[1],sheet:S,opts:S.concat(rest).map(o=>[o,fbkName(o)]).concat(kick?[["kick",`Kick it \u00b7 ${dist} yds \u00b7 ${Math.round(fgOdds(y)*100)}% to make`]]:[],four&&y<=70&&!(D.ot&&col)&&!lost?[["punt","Punt it away"]]:[],fbtKick(D)?[["kick",`Kick it now \u00b7 ${dist} yds \u00b7 ${Math.round(fgOdds(y)*100)}% to make`]]:[],clk,aim==="kick"&&!four?[["set","Run the clock down and kick it"]]:[],end)}) }
function fbeAnswer(D,v){ if(!D.mine)return false; if(fbtAnswer(D,v))return true; const four=D.down===4&&D.c4&&D.lk&&D.lk[0]!=="off"; if(four&&(v==="kick"||v==="punt")){ D.do4=v; D.lk=null; D.c4=null; return true }
  if(FBK_C[v]||FBK_D[v]||v==="set"){ D.c4=null; if(FBK_C[v]&&D.hist){ D.hist.push(v); while(D.hist.length>12)D.hist.shift() } return false }
  D.auto=1; if(v!=="auto")D.noS=1; if(four){ D.do4=D.c4; D.lk=null } D.c4=null; return true }
/* what came of the calls, for the page after the match: counted, not graded one by one. The last minutes of a close game are graded as they were */
function fbeTell(st,P,v){ st.evSeen=1; const D=P.D, off=D.lk&&D.lk[0]!=="off"; if(v==="quit")st.evAll=""; if(!D.lk||!(FBK_C[v]||FBK_D[v]))return; const T=st.evN=st.evN||{off:[0,0,0],def:[0,0,0]}, R=T[off?"off":"def"], m=off?fbkM(v,D.lk[0]):-fbkM(D.oc[0],v); R[0]++; if(m>0)R[1]++; else if(m<0)R[2]++ }
function fbeSum(st){ const T=st.evN; if(!T||st.evDone)return; st.evDone=1; ["home","away"].forEach(sd=>{ if(st.humans[sd])st.log.push({side:sd,h:"The plays you called",k:"every",unclear:true,n:T}) }) }
function fbeText(e){ const p=(R,w,x)=>R[0]?`${w}: ${R[0]} call${R[0]===1?"":"s"}, ${R[1]} good for ${x}, ${R[2]} the wrong night for ${R[2]===1?"it":"them"}, the rest neither.`:""; return [p(e.n.off,"With the ball","the defense they were in"),p(e.n.def,"Without it","the play they ran")].filter(Boolean).join(" ") }
/* the buttons on the match screen */
function fbeActs(st,humans,ctx){ if(!st.F||!fbeOn()||ctx&&ctx.mom||humans.home&&humans.away)return;
  st.actsFor=side=>!humans[side]?[]:[["","Off"],["off","Your offense"],["def","Your defense"],["both","Both"]].map(([k,l])=>({id:"snaps:"+(k||"none"),l,grp:"Call every play",on:(st.evAll||"")===k,pend:l+": from the next possession"}));
  st.act=(side,id)=>{ if(!humans[side]||id.indexOf("snaps:")!==0)return false; const v=id.slice(6); st.evAll=v==="none"?"":v; return true } }
/* and on the team page, with your standing order: the setting your next game starts on */
function fbeRow(){ if(!fbeOn()||typeof isHotSeat==="function"&&isHotSeat())return ""; const v=S.snapPref||"none", on=typeof live!=="undefined"&&live&&!live.done;
  return `<div class="grouphead">Call every play</div><div class="fnote">Pick the play yourself on every snap, from the first one: about 70 calls a game on offense and 70 on defense. Off, you are asked at the big moments and your coordinators call the rest.${on?" This is for your next game: for the one being played, use the buttons under it.":""}</div>`
    +`<div class="setrow">${[["none","Off"],["off","Offense"],["def","Defense"],["both","Both"]].map(([k,l])=>`<button class="skip small${v===k?" on":""}" data-snaps="${k}" aria-pressed="${v===k}">${l}</button>`).join("")}</div>` }
/* overtime. A series is played on the same snaps with no clock; college's third overtime on is one two-point try each, which the staff still calls */
function fbeOT(st,n){ return !!st.evAll&&fbeOn()&&!(FB_OT_STYLE!=="pro"&&n>4) }
function fbeOTNew(st,rng,n,eloH,eloA,sm){ const pro=FB_OT_STYLE==="pro", home=fbOTHome(n), start=pro?(n===1?nextStart(rng,"TD"):nextStart(rng,st.prev,st.at)):75, D=fbfDrill(rng,st.F,home,start,home?st.h-st.a:st.a-st.h,home?eloH:eloA,home?eloA:eloH,"balanced",null,sm);
  Object.assign(D,{sec:9000,half:2,tw:1,toO:2,toD:2,ot:n}); fbeDrive(st,D,home); D.od={home,q:5,start,pts:0,kind:"PUNT",n:st.total+n,aggr:"aggressive",note:"overtime",ot:true,converted:null,togo:null,otn:n}; if(pro&&n===1)D.od.ko=true; return D }
/* what this series can come to: "last" when it is the answer to theirs, "next" when any score ends it */
const fbeOTKind=n=>FB_OT_STYLE==="pro"?(n===1?"first":n===2?"last":"next"):n%2?"first":"last";
function fbeOT4(D,rng){ const d=D.diff, y=D.yd, g=D.togo, rg=fbfRange(D), col=FB_OT_STYLE!=="pro", ans=fbeOTKind(D.ot)==="last"; if(ans&&d<-3)return "go"; if(ans&&d<0)return y>=rg-3?"kick":"go"; if(y>=rg)return "kick"; if(col)return "go"; return y>=58&&g<=2&&rng.r()<0.5?"go":"punt" }
function fbeOTSay(D,off){ const d=D.diff, k=fbeOTKind(D.ot), col=FB_OT_STYLE!=="pro"; if(k==="next"||k==="last"&&d===0)return off?"Any score wins it.":"Any score beats you.";
  if(k==="first")return off?"They get the ball after this.":"You get the ball after this."; const td=d<-3, seven=d<-7;
  return seven?(off?"It takes a touchdown and the two points after it.":"Only a touchdown and the two points after it keeps them alive."):td?(off?"It has to be a touchdown.":"Only a touchdown keeps them alive."):d===-3?(off?"A field goal ties it, a touchdown wins it.":"A field goal ties it, a touchdown beats you."):(off?"A field goal wins it.":"A field goal beats you.") }
