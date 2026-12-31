/* ============ engine 60.97 (31 December 2026): every pitch, the challenge, the visit to the mound ============
   Ian, 30 December: "calling each pitch, even if it isn't the default setting", "there should be call challenges in baseball like in real life", "some control of interacting with the pitcher that has some impact on the game".

   Every pitch. Off unless you turn it on (Pitch by pitch, on the match screen). An at-bat is then thrown one pitch at a time: the four things that can come of a pitch (a ball, a strike, a foul, the ball in play) are set so that an at-bat
   nobody calls comes out as the engine's own does (bpSolve), and what you called against what he was looking for moves them (BP_M). The man at the plate is looking for something on every pitch: the fastball, something soft, or
   nothing at all; his habit, the count and the last two pitches say which, and what he shows is so about six times in ten. No pitch is the best one over a game (tools/measure/bs-pitches.js).

   The challenge. As the majors play it from 2026: two to a side, kept when you are right. It is asked about on strike three looking and on ball four, when it was close. The picture is where it looked to cross from the dugout, which is
   within an inch or so of where it did. The computer's clubs challenge by the same picture.

   The visit. Four to a game (the majors' number), one to an inning before he has to come out. What he needs to hear depends on what is wrong with him, and he shows it. */
function bpOn(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=60.97 }
const BP_P=["ff","fe","bz","bo","ch"], BP_H=["fast","soft","take","prot"];
const BP_FAM={ff:"f",fe:"f",bz:"b",bo:"b",ch:"c"};
/* on the log of each: a ball, a strike, a foul, in play; then how hard it is hit */
const BP_M={
  ff:{fast:[-0.95,-0.15,0.30,0.70,0.36], soft:[-0.95,0.40,0.35,0.05,-0.10], take:[-0.95,1.00,-1.2,-1.3,-0.05], prot:[-0.95,-0.10,0.45,0.42,0.16]},
  fe:{fast:[0.05,0.08,0.30,0.12,-0.04], soft:[0.05,0.45,0.10,-0.35,-0.14], take:[0.42,0.38,-1.4,-1.5,-0.05], prot:[0.08,0.00,0.25,0.05,-0.04]},
  bz:{fast:[-0.50,0.50,0.05,-0.20,-0.14], soft:[-0.60,-0.32,0.15,0.70,0.36], take:[-0.50,0.90,-1.3,-1.4,-0.05], prot:[-0.50,-0.05,0.30,0.32,0.10]},
  bo:{fast:[-0.05,0.80,0.00,-0.50,-0.28], soft:[0.52,-0.10,-0.20,-0.50,-0.08], take:[0.85,-1.6,-2.2,-2.4,0.00], prot:[0.22,0.34,0.05,-0.40,-0.16]},
  ch:{fast:[-0.10,0.45,0.00,0.05,-0.34], soft:[0.05,-0.20,0.10,0.30,0.14], take:[0.45,0.20,-1.4,-1.5,-0.05], prot:[0.02,0.20,0.10,0.00,-0.14]}
};
const BP={ off:[0.06,-0.10,0,0.05,0.05], k:0.25, kMom:1, show:0.62, hab:0.9, visR:-0.11, visW:0.05, visN:4, visBat:5, chN:2, wrong:0.085, close:0.17, eye:0.85 };
/* the pull of one call: whole over The Moment's few, a quarter over a game of a hundred and fifty */
function bpM(pt,look,k){ const m=BP_M[pt]&&BP_M[pt][look]; return m?m.map((v,i)=>(v+BP.off[i])*k):null }
function bpAt(R,b,s){ let B=R.B*(b===3?0.82:s===2?1.06:1), S=R.S*(s===2?0.62:1), F=s===2?0.24:0.18, X=1-B-S-F; if(X<0.03){ const k=0.97/(B+S+F); B*=k; S*=k; F*=k; X=0.03 } return [B,S,F,X] }
function bpEnds(R,b0,s0){ const V={}; for(let b=3;b>=0;b--)for(let s=2;s>=0;s--){ const [B,S,F,X]=bpAt(R,b,s), nb=b===3?[0,1]:V[(b+1)+"|"+s]; let k,w; if(s===2){ const d=1-F; k=(S+B*nb[0])/d; w=B*nb[1]/d } else { const q=V[b+"|"+(s+1)]; k=B*nb[0]+(S+F)*q[0]; w=B*nb[1]+(S+F)*q[1] } V[b+"|"+s]=[k,w] } return V[(b0||0)+"|"+(s0||0)] }
/* the four chances whose at-bats strike out and walk as often as this one should */
function bpSolve(p){ const R={B:0.36,S:0.27}, K=Math.max(0.03,Math.min(0.6,p.k)), W=Math.max(0.01,Math.min(0.4,p.bb)); for(let i=0;i<14;i++){ const e=bpEnds(R); R.B=Math.max(0.1,Math.min(0.62,R.B*Math.pow(W/e[1],0.3))); R.S=Math.max(0.05,Math.min(0.6,R.S*Math.pow(K/e[0],0.5))) } R.h=p.hbp/1.4; return R }
/* one pitch: "B","S","F","X" */
function bpThrow(R,b,s,m,u){ const w=bpAt(R,b,s); if(m)for(let i=0;i<4;i++)w[i]*=Math.exp(m[i]); let t=u*(w[0]+w[1]+w[2]+w[3]); for(let i=0;i<4;i++){ if(t<w[i])return "BSFX"[i]; t-=w[i] } return "X" }
/* what comes of a ball in play, hit as hard as q says */
function bpContact(p,q,u){ const k=q||0, W=[["s1",p.s1*Math.exp(k)],["s2",p.s2*Math.exp(1.5*k)],["s3",p.s3],["hr",p.hr*Math.exp(2.4*k)]], o=Math.max(0.05,1-p.k-p.bb-p.hbp-p.s1-p.s2-p.s3-p.hr); let t=u*(o+W.reduce((a,x)=>a+x[1],0)); for(const [n,v] of W){ if(t<v)return n; t-=v } return "out" }
/* what he is looking for on this pitch, and what is coming on the next one: by the count, his habit and the last two */
function bpLooks(b,s,hab,L){ const w={fast:1,soft:0.8,take:0.75,prot:0}; if(b>s)w.fast+=0.35*(b-s); if(b===3&&s<2)w.take+=b-s>=3?2.6:0.8; if(!b&&!s)w.take+=0.5; if(hab)w[hab]+=BP.hab; if(s===2){ w.prot=1.4; w.take=hab==="take"?0.55:0.2; w.soft+=0.25 }
  const f=L.slice(-2).map(x=>BP_FAM[x]); if(f.length===2&&f[0]===f[1])w[f[0]==="f"?"fast":"soft"]+=0.8; else if(f.length&&f[f.length-1]==="f")w.soft+=0.15; return w }
function bpMix(b,s,hab,L){ const w={ff:1,fe:1,bz:0.8,bo:0.8,ch:0.8}; if(b>s){ w.ff+=0.5*(b-s); w.bo*=0.6; w.ch*=0.85 } if(b===3)w.bo*=0.4; if(s===2&&b<3){ w.bo+=0.9; w.ff*=0.6; w.ch+=0.2 } if(hab){ if(hab==="f"){ w.ff+=0.7; w.fe+=0.6 } else if(hab==="b"){ w.bz+=0.7; w.bo+=0.6 } else { w.fe+=0.5; w.bo+=0.5; w.ch+=0.4 } } return w }
function bpPick(W,u){ let t=0; for(const k in W)t+=W[k]; t*=u; for(const k in W){ if(t<W[k])return k; t-=W[k] } return Object.keys(W)[0] }
const BP_HH=["fast","soft","take",""], BP_PH=["f","b","e",""];
/* a man's habit today, the same all game */
function bpHabit(seed,nm,pit){ const r=strHash("habit|"+(seed||0)+"|"+nm)>>>0, A=pit?BP_PH:BP_HH; return A[r%4] }
function bpDeal(seed,key,H,att){ const r=mulberry32(strHash("pitch|"+[seed||0,key].join("|"))>>>0), W=att?bpMix(H.b,H.s,H.hab,H.pt):bpLooks(H.b,H.s,H.hab,H.pt), T=bpPick(W,r()), g=k=>att?BP_FAM[k]:k; let sh=T; if(r()>=BP.show){ const O=(att?["ff","bz","ch","bo","fe"]:Object.keys(W).filter(k=>W[k]>0)).filter(k=>g(k)!==g(T)); sh=O[Math.floor(r()*O.length)]||T } return {t:T,sh,i:r()<0.5?0:1} }
const BP_SAY={ fast:["He's crept up in the box.","His hands are already moving."], soft:["He's moved back in the box.","He's sitting back on his heels."], take:["The bat is on his shoulder.","He looked down for the sign and nodded."], prot:["He's choked up on the bat.","He's spread out, just trying to touch it."],
  f:["The catcher's glove is up.","He shook off twice and nodded at the third."], b:["The catcher's glove is down by the dirt.","He's digging for a grip in the glove."], c:["He's holding it deep in his hand.","He took a long time over the grip."] };
const BP_HAB={ fast:"He hunts fastballs", soft:"He hits the breaking ball", take:"He takes a lot of pitches", f:"He goes to the fastball", b:"He lives on the breaking ball", e:"He works the edges", "":"" };
const BP_L={ff:"Fastball, over the plate",fe:"Fastball, on the edge",bz:"Breaking ball for a strike",bo:"Breaking ball off the plate",ch:"Changeup",fast:"Sit on the fastball",soft:"Look for something soft",take:"Take the pitch",prot:"Protect the plate"};
const BP_THREW={ff:"fastball over the plate",fe:"fastball on the edge",bz:"breaking ball for a strike",bo:"breaking ball off the plate",ch:"changeup"}, BP_WAS={fast:"was sitting on the fastball",soft:"was looking for something soft",take:"was taking all the way",prot:"was just protecting the plate"};
/* the right answer for what is so: the pitcher's best two against each look, the hitter's best against each pitch */
const BP_GOODP={fast:["bo","bz","ch"],soft:["ff","fe"],take:["ff","bz"],prot:["bo","ch","fe"]}, BP_GOODH={ff:["fast"],fe:["fast","take"],bz:["soft"],bo:["take","soft"],ch:["soft"]};
function bpWords(c){ return c==="B"?"ball":c==="C"?"strike looking":c==="W"?"swing and a miss":c==="F"?"foul":"in play" }
function bpCard(H,o){ const D=H.deal, C=o.att, opts=(C?(H.s===2?["fast","soft","take","prot"]:["fast","soft","take"]):BP_P).map(k=>[k,BP_L[k]]).concat([["normal",C?"Let him hit: his at-bat":"Catcher calls this hitter"],["rest","The rest of the inning, on their own"]]);
  const sn=n=>String(n||"").split(" ").slice(-1)[0], tell=BP_SAY[C?BP_FAM[D.sh]:D.sh][D.i], hab=BP_HAB[H.hab||""];
  return {k:C?"swing":"pitch",inn:o.inn,h:`${sn(H.nm)} up, ${H.b}-${H.s}`,q:`${o.on}. ${hab?(C?hab.replace(/^He/,sn(o.pn)):hab)+". ":""}${tell}`,look:C?BP_FAM[D.sh]:D.sh,hab:H.hab,b:H.b,s:H.s,pt:H.pt.slice(),sq:H.sq.slice(),zz:H.zz,bats:o.bats,outs:o.outs,on3:o.on3,opts} }
function bpLog(H,dp,v){ const T=H.deal.t, att=dp.k==="swing", G=(att?BP_GOODH:BP_GOODP)[T], g=k=>att?BP_FAM[k]:k, right=G.indexOf(v)>=0, B=att?null:BP_GOODP[H.deal.sh]; return {h:dp.h,k:dp.k,pick:v,lab:BP_L[v],truth:T,right,unclear:!right&&g(H.deal.sh)!==g(T)&&(att?({f:"fast",b:"soft",c:"soft"})[dp.look]===v:B.indexOf(v)>=0)||undefined} }
function bpRead(e){ const w=e.k==="swing"?`it was a ${BP_THREW[e.truth]}`:`he ${BP_WAS[e.truth]}`; return e.unclear?`"${e.lab}" was for what he'd shown, but ${w}: not graded.`:`"${e.lab}", and ${w}: ${e.right?"the right idea":"not the one for that"}.` }

/* ---- the challenge ---- d: how many inches outside the strike zone it crossed (less than none: inside it); see: where it looked from the dugout */
function absBall(seed,key,called){ const r=mulberry32(strHash("abs|"+[seed||0,key,called].join("|"))>>>0), u=r(), side=called==="K"?1:-1; let d; if(u<BP.wrong)d=0.15+1.9*Math.pow(r(),1.5); else if(u<BP.wrong+BP.close)d=-0.1-2.2*r(); else return null;
  const n=Math.sqrt(-2*Math.log(1-r()))*Math.cos(6.283185*r())*BP.eye; return {d:side*d,see:side*(d+n),wrong:d>0,e:Math.floor(r()*4),al:r()} }
function absWorth(A,late){ return A&&(A.see*(A.k==="K"?1:-1))>(late?0.35:0.8) }
function absCard(A,o){ const K=A.k==="K", v=A.see*(K?1:-1), w=v>1.3?"It looked wrong from the dugout.":v>0.35?"It looked a little off from the dugout.":v>-0.6?"Too close to tell from the dugout.":"From the dugout it looked like the right call.", sn=n=>String(n||"").split(" ").slice(-1)[0];
  return {k:"abs",inn:o.inn,h:K?`${sn(o.up)}: called strike three`:`Ball four to ${sn(o.up)}`,q:`${o.on}. ${w} ${K?`${sn(o.up)} is tapping his helmet.`:"Your catcher is tapping his mask."} You have ${o.left===1?"one challenge":o.left+" challenges"} left.`,call:A.k,see:A.see,e:A.e,al:A.al,left:o.left,opts:[["chal","Challenge it"],["let","Save it"],ASSIST]} }
function absLog(A,dp,v){ return {h:dp.h,k:"abs",pick:v,lab:v==="chal"?"Challenge it":"Save it",truth:A.wrong?"wrong":"right",right:(v==="chal")===!!A.wrong,unclear:(v==="chal")!==!!A.wrong&&(v==="chal"?absWorth(A,1):!absWorth(A,1))||undefined} }
function absRead(e){ const w=e.truth==="wrong"?"the umpire had missed it":"the umpire had it right"; return e.unclear?`"${e.lab}" fitted what could be seen, but ${w}: not graded.`:`"${e.lab}", and ${w}: ${e.right?"good call":"not this time"}.` }

/* ---- the visit ---- */
const VIS=["wild","hit","mad","flat"], VIS_BEST={wild:"calm",hit:"plan",mad:"calm",flat:"fire"}, VIS_OK={wild:"plan",hit:"calm",mad:"fire",flat:"plan"};
const VIS_SAY={ wild:["He's rushing, and missing up with everything.","He can't find the plate, and he's working faster and faster."], hit:["They're on his fastball, first pitch, every man.","They've seen this mix before and they're waiting for it."], mad:["He's barking at the umpire about the strike zone.","He's kicked the rubber twice since that last call."], flat:["His shoulders have dropped. He's just throwing it in there.","There's nothing on it. He looks like he's somewhere else."] };
const VIS_L={calm:"Slow him down: breathe, one pitch at a time",plan:"Change the plan: go over the next hitters",fire:"Get after him: this is your inning",let:"Stay in the dugout"};
const VIS_WAS={wild:"he was rushing and needed slowing down",hit:"they had his pitches worked out",mad:"it was the umpire he was thinking about",flat:"he needed waking up"};
function visDeal(seed,key){ const r=mulberry32(strHash("visit|"+[seed||0,key].join("|"))>>>0), t=VIS[Math.floor(r()*4)]; let sh=t; if(r()>=0.72)sh=VIS[(VIS.indexOf(t)+1+Math.floor(r()*3))%4]; return {t,sh,i:r()<0.5?0:1} }
function visCard(D,o){ const sn=n=>String(n||"").split(" ").slice(-1)[0]; return {k:"visit",inn:o.inn,look:D.sh,np:o.np,h:o.score,q:`${o.on}. ${sn(o.pn)} has thrown ${o.np} pitches. ${VIS_SAY[D.sh][D.i]} ${o.mine?"What do you tell him?":"Go out and see him?"} (${o.left} visit${o.left===1?"":"s"} left)`,opts:["calm","plan","fire"].map(k=>[k,VIS_L[k]]).concat([["let",VIS_L.let]]).concat([ASSIST])} }
function visEdge(D,v){ return v===VIS_BEST[D.t]?BP.visR:v===VIS_OK[D.t]?BP.visR*0.35:v==="let"?0:BP.visW }
function visLog(D,dp,v){ return {h:dp.h,k:"visit",pick:v,lab:VIS_L[v].split(":")[0],truth:D.t,right:v===VIS_BEST[D.t],unclear:v!==VIS_BEST[D.t]&&v===VIS_BEST[D.sh]||undefined} }
function visRead(e){ const w=VIS_WAS[e.truth]; return e.unclear?`"${e.lab}" was for what he showed, but ${w}: not graded.`:`"${e.lab}": ${w}. ${e.right?"It was what he needed to hear.":"He needed to hear something else."}` }
