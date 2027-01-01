/* ============ engine 60.97 (31 December 2026): the playbook, in the last minutes of a close game ============
   Ian: "It might be good to have even more depth and be actually using an offensive and defensive playbook for this ... there might be more opportunity to have offensive and defensive playbooks built into some games". Until here the last
   shot had four plays and three answers to one (54_lastshot.js). Now every trip of the last minute of a game within five is called, at both ends: eight sets with the ball, five ways to guard without it, or a foul where a foul makes
   sense. In The Moment it is the last two minutes and within eight.
   What beats what is one table (BBK_M), 2 to -2: it moves what the shot is worth and how often the ball is lost. Rows and columns come to about nothing, so no set and no defense is the one to call every time (tools/measure/bb-sets.js
   calls each of them every trip). What a defense shows is what it is in about seven times in ten; every club leans on its own sets. Computer against computer is untouched, and so is a finish you leave to your assistant.
   The picture runs the set that was called (71_sets.js, o.set), for the man it was called for: the row in d.wh is [trip, side, who, star doubled, set, defense] */
function bbkOn(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=60.97 }
/* w: how many of its shots are threes. who: whose it is. n3: runs for a three when only a three will do */
const BBK_S={
  iso:{l:"Clear out",d:"One man, one side of the floor to himself",w:0.24,who:"star",n3:1},
  pnr:{l:"High pick and roll",d:"A screen at the top, and he comes off it",w:0.16,who:"lead"},
  pop:{l:"Pick and pop",d:"The big man screens, then steps back out",w:0.8,who:"big3",n3:1},
  post:{l:"Post up",d:"Throw it in to the block and clear",w:0,who:"post"},
  pin:{l:"Double screen",d:"Your shooter comes off two screens",w:0.86,who:"shooter",n3:1},
  kick:{l:"Drive and kick",d:"Get into the lane, find the corner",w:0.68,who:"corner",n3:1},
  cut:{l:"Back cut",d:"Lift them all up, then go behind them",w:0,who:"cutter"},
  swing:{l:"Swing it round",d:"Side to side until somebody is late",w:0.78,who:"corner",n3:1}};
const BBK_D={
  drop:{l:"Protect the rim",d:"The big man stays home, everybody helps in",xs:"",s:["Their big man hasn't left the paint, and the help is sitting in with him.","They're giving up the outside to keep everyone away from the rim."]},
  sw:{l:"Switch every screen",d:"Whoever is nearest takes him",xs:"",s:["They're switching every screen.","Everybody out there is switching: the wrong man will end up on somebody."]},
  home:{l:"Up tight, no help",d:"Every man on his own, right up on him",xs:"press",s:["Every man is right up on his own, and nobody is helping.","They're in your shooters' shirts. There's a lot of room behind them."]},
  trap:{l:"Trap the ball",d:"Two at the man with it, and rotate",xs:"",s:["Two of them are edging toward the ball already.","They mean to get it out of %s's hands."]},
  zone:{l:"Two-three zone",d:"Guard the floor, not the man",xs:"pack",s:["They've dropped into a zone, two up and three back.","Nobody is following the cutters: it's a zone."]}};
const BBK_SS=Object.keys(BBK_S), BBK_DS=Object.keys(BBK_D);
/*              drop sw home trap zone */
const BBK_M={
  iso:  [-1, 2, 1,-2, 0],
  pnr:  [-1,-1, 2, 1,-1],
  pop:  [ 2,-1,-1, 1,-1],
  post: [-1, 2, 0, 0,-1],
  pin:  [ 1, 0,-2, 0, 1],
  kick: [ 0,-1,-1, 1, 1],
  cut:  [-2, 0, 2, 1,-1],
  swing:[ 0,-1,-1, 0, 2]};
const BBKS={true_:0.68, sh:0.12, to:0.022, s:60, d:5, most:9, ms:120, md:8, mmost:16, up:1.05, trapTo:0.05, /* what a set or a defense needs on top of the table to come out level (tools/measure/bb-sets.js) */ kf:{}, df:{}};
const bbkM=(o,d)=>BBK_M[o][BBK_DS.indexOf(d)];
const bbkW=(L,w,u)=>{ let t=0; w.forEach(x=>t+=x); let z=u*t; for(let i=0;i<w.length;i++){ if((z-=w[i])<0)return L[i] } return L[L.length-1] };
const bbkLean=(tm,k)=>0.55+1.3*((strHash("bblean|"+(tm||"")+"|"+k)>>>0)%997)/997;
/* only a three will do: three down with the last shot */
const bbkN3=(D,s,SC)=>D===-3&&s<=SC;
function bbkDW(D,s,SC,ask){ const w={drop:3,sw:2.6,home:2.2,trap:ask?2.4:1.3,zone:1.6}; if(bbkN3(D,s,SC)){ w.home+=2.4; w.sw+=1.6; w.drop=0.7; w.zone=0.7 } else if(D<=-4){ w.home+=0.8; w.zone*=0.7 } else if(D>=0||s<=SC){ w.drop+=0.8 } return BBK_DS.map(k=>w[k]) }
const BBK_HIDE={drop:["zone","sw"],sw:["home","drop"],home:["trap","sw"],trap:["home","sw"],zone:["drop","trap"]};
function bbkLook(D,s,SC,ask,r,shown){ const w=bbkDW(D,s,SC,ask); if(shown)return [bbkW(BBK_DS,BBK_DS.map((t,i)=>w[i]*(t===shown?BBKS.true_:BBK_HIDE[t].indexOf(shown)>=0?(1-BBKS.true_)/2:0)),r()),shown]; const t=bbkW(BBK_DS,w,r()); return [t,r()<BBKS.true_?t:BBK_HIDE[t][Math.floor(r()*2)]] }
/* what a computer's side runs here; w: how many of its shots here are threes by the record (53_finish BBT.w) */
function bbkRun(tm,D,s,SC,w3,r){ const n3=bbkN3(D,s,SC), b={iso:3,pnr:4,pop:1.6,post:1.6,pin:1.9,kick:2.6,cut:1.1,swing:1.7}; return bbkW(BBK_SS,BBK_SS.map(k=>{ const S=BBK_S[k]; if(n3&&!S.n3)return 0; const x=S.w>0.5?w3/0.42:(1-w3)/0.58; return b[k]*bbkLean(tm,k)*Math.max(0.15,x)*(k==="iso"&&s<=SC?1.5:1) }),r()) }
/* the men: your star, who brings it up, the best shooter, the big who can shoot, the one to throw it in to, and one who can run the baseline. Starters who can play; names only */
function bbkMen(t,out){ try{ const R=SEA.roster[t], hurt=new Set(SEA.talent?SEA.talent.active(t).map(x=>x.idx):[]), A=[0,1,2,3,4].filter(i=>R[i]&&!hurt.has(i)); if(!A.length)return null; let P=A.slice().sort((x,y)=>R[y].r-R[x].r); if(out&&P.length>1)P=P.slice(1); const best=(L,f)=>(L.length?L:P).slice().sort((x,y)=>f(R[y])-f(R[x]))[0], sh=p=>bbNmSh(p), at=(p,k)=>{ const a=typeof attrOf==="function"?attrOf(p):null; return a&&a[k]!=null?a[k]:p.r||0 };
  const s=P[0], G=P.filter(i=>i<=2&&i>0), B=P.filter(i=>i>=3), h=best(P.filter(i=>i!==s&&i>0),sh), o={star:s,lead:P.indexOf(0)>=0?0:s,shooter:h,corner:best(P.filter(i=>i>0&&i!==h&&i!==s),sh),big3:best(B,sh),post:B.indexOf(s)>=0?s:best(B,p=>at(p,"pst")),cutter:best(P.filter(i=>i>0&&i!==s),p=>at(p,"fin")),roll:best(B,p=>p.r)}; const n={i:o}; Object.keys(o).forEach(k=>n[k]=R[o[k]].n);
  const mv=typeof bbSgOf==="function"?bbSgOf(R[s],s):null; n.mv=mv&&BBSG[mv].t?BBSG[mv].n:null; n.t=mv?BBSG[mv].t:0; return n }catch(e){ return null } }
/* whose it is, by the set. Two men can finish a pick and roll */
function bbkWho(M,set,r){ if(!M)return null; const k=BBK_S[set].who; return set==="pnr"?(r()<0.55?M.lead:M.roll):set==="kick"?(r()<0.5?M.shooter:M.corner):set==="swing"?(r()<0.5?M.shooter:M.corner):M[k]||null }
const bbkSay=(o,M)=>{ const n=k=>M?surname(M[k]):null; return o==="iso"&&M?`Clear out for ${n("star")}`:o==="post"&&M?`Post up ${n("post")}`:o==="pin"&&M?`Double screen for ${n("shooter")}`:o==="pop"&&M?`Pick and pop, ${n("big3")}`:BBK_S[o].l };
/* is this trip somebody's to call? D: how far the side with the ball is ahead */
function bbkAsk(rng,F,side,off,D,s,SC,st,o,ready){ const C=st.bkC=st.bkC||{}, mom=!!o.mom, c=C[side]||(C[side]={n:0}); if(c.no||!ready||s>(mom?BBKS.ms:BBKS.s)||Math.abs(D)>(mom?BBKS.md:BBKS.d)||c.n>=(mom?BBKS.mmost:BBKS.most))return null;
  const r=mulberry32(strHash("bk|"+[rng.a,F.n,Math.round(s*10),D,off?1:0].join("|"))>>>0), i=Math.floor(r()*2); c.n++;
  const B=F.bk={side,off,D,s,SC,i}; if(!off&&ibV()&&D>0&&(F.dead||F.adv)&&s<=BBI.s)B.dn=1; if(off){ B.ask=r()<BBL.ask&&s<=SC+8; const [t,w]=bbkLook(D,s,SC,B.ask,r); B.d=t; B.sh=w } else { const R=st.bkR=st.bkR||{}; B.tm=(o.tm||[])[side==="home"?1:0]||""; B.o=bbkRun(B.tm,D,s,SC,o.w3?o.w3(D,s):0.4,r); B.past=(R[side]||[]).slice() }
  B.r=Math.floor(r()*4294967296); return {side,k:off?"bset":"bsetd",D,s} }
/* the same trip seen again, with what could not be known dealt again (a call is graded on what there was to see) */
function bbkAgain(F,rng,w3){ const B=F&&F.bk; if(!B||B.v)return; const r=()=>rng.r(); if(B.off)B.d=bbkLook(B.D,B.s,B.SC,B.ask,r,B.sh)[0]; else B.o=bbkRun(B.tm,B.D,B.s,B.SC,w3==null?0.4:w3,r) }
const BBK_DID={iso:"cleared out for one man",pnr:"run the pick and roll",pop:"screened and popped",post:"thrown it in to the post",pin:"run a man off screens",kick:"driven and kicked it out",cut:"cut behind you",swing:"swung it round"};
function bbkCard(c,B,left,adv,M){ const s=Math.max(1,Math.round(c.s)), D=c.D, d=c.k==="bset"?D:-D, sec=s>=60?`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`:s+(s===1?" second":" seconds"), stop=adv?"Timeout. ":left===0?"No timeouts left. ":"", last=s<=c.SC, at=d===0?"Tied":d<0?"Down "+-d:"Up "+d;
  if(c.k==="bset"){ const n3=bbkN3(D,c.s,c.SC), need=D>0?(last?"":"Score here and they are nearly out of time. "):last?(D===0?"A basket wins it. ":D===-1?"Any basket puts you in front. ":D===-2?"A two ties it, a three puts you in front. ":D===-3?"You need a three to tie it. ":"You need it quickly. "):"", ss=BBK_D[B.sh].s[B.i].replace("%s",M?surname(M.star):"your star");
    const L=BBK_SS.filter(k=>!n3||BBK_S[k].n3); return {k:"bset",v97:1,h:`${at}, ${sec} left`,b:`${stop}${need}${ss}${B.ask&&M?` ${surname(M.star)} wants the ball.`:""}`,sheet:L,look:B.sh,down:-D,opts:L.map(k=>[k,bbkSay(k,M)]).concat(n3&&s>=10?[["quick","A quick two, then foul"]]:[]).concat([["normal","Let your assistant call the rest"]])} }
  const P=B.past||[], cnt={}; P.forEach(x=>cnt[x]=(cnt[x]||0)+1); const top=Object.keys(cnt).sort((x,y)=>cnt[y]-cnt[x])[0], fav=BBK_SS.slice().sort((x,y)=>bbkLean(B.tm,y)-bbkLean(B.tm,x)).slice(0,2);
  const say=P.length>=2&&cnt[top]>=2?`They've ${BBK_DID[top]} ${cnt[top]===2?"twice":cnt[top]+" times"} already.`:P.length?`Last time down they'd ${BBK_DID[P[P.length-1]]}.`:`On film they have ${BBK_DID[fav[0]]} and ${BBK_DID[fav[1]]} more than most.`;
  const need=d<0?"You need it back. ":last?(d===0?"A basket beats you. ":d===1?"Any basket beats you. ":d===2?"A two ties it, a three beats you. ":d===3?"Only a three ties it. ":""):"", f3=d===3&&s>=3&&s<=12, foul=d<0&&s<=c.SC+16;
  return {k:"bsetd",v97:1,h:`${at}, ${sec} left, their ball`,b:`${left===0&&!f3?"":""}${need}${say}`,down:-d,opts:BBK_DS.map(k=>[k,BBK_D[k].l]).concat(B.dn?[["deny","Deny the pass in, go for the steal"]]:[]).concat(foul?[["foul","Foul now and stop the clock"]]:[]).concat(f3?[["foul3","Foul before they can shoot"]]:[]).concat([["normal","Let your assistant call the rest"]])} }
/* what the two calls make of the trip: the set, its share of threes, what the shot is worth against an ordinary one, and what it does to the chance of losing the ball */
function bbkMeet(F,o){ const B=F.bk; if(!B||!B.v)return null; const r=mulberry32(B.r>>>0), quick=B.v==="quick", set=B.off?(quick?"pnr":B.v):B.o, d=B.off?B.d:B.v; if(!BBK_S[set]||!BBK_D[d])return null; const S=BBK_S[set], n3=!quick&&bbkN3(B.D,B.s,B.SC), M=quick?0:bbkM(set,d);
  return {set,d,w:quick?0:n3?1:S.w,m:(1+BBKS.sh*M)*(1+(BBKS.kf[set]||0)+(BBKS.df[d]||0))*(B.ask&&S.who==="star"?BBKS.up:1),to:-BBKS.to*M+(d==="trap"?BBKS.trapTo:d==="home"?0.015:0),who:bbkWho(o.men?o.men(B.off?B.side:B.side==="home"?"away":"home"):null,set,r),db:d==="trap"&&set==="iso"?1:0,quick} }
function bbkLog(F,dp,v){ const B=F&&F.bk; if(!B||!(BBK_S[v]&&B.off||BBK_D[v]&&!B.off))return null; const lab=(dp.opts.find(o=>o[0]===v)||[])[1]; if(B.off){ const m=bbkM(v,B.d), s=bbkM(v,B.sh); return Object.assign({h:dp.h,k:"bset",v97:1,pick:v,lab,truth:B.d,right:m>0},B.sh!==B.d?{sh:B.sh}:null,m===0||m<0&&s>0?{unclear:true}:null,m<=0&&s>0?{fl:1}:null) } const m=-bbkM(B.o,v); return Object.assign({h:dp.h,k:"bsetd",v97:1,pick:v,lab,truth:B.o,right:m>0},m===0||m===-1?{unclear:true}:null) }
const BBK_WERE={drop:"protecting the rim",sw:"switching everything",home:"up tight with no help",trap:"trapping the ball",zone:"in a zone"}, BBK_RAN={iso:"cleared out for one man",pnr:"ran the pick and roll",pop:"screened and popped",post:"posted up",pin:"ran a man off a double screen",kick:"drove and kicked it out",cut:"cut behind you",swing:"swung it round"};
function bbkRead(e){ const l=`"${e.lab}"`, off=e.k==="bset", t=off?`they were ${BBK_WERE[e.truth]}`:`they ${BBK_RAN[e.truth]}`; return e.unclear?(e.sh&&bbkM(e.pick,e.truth)<0?`${l} was for what they showed, and ${t}: a good disguise, and not graded.`:`${l}, and ${t}: neither helped nor hurt, and not graded.`):`${l}, and ${t}: ${e.right?(off?"a good call for it":"the right way to guard it")+(e.sh?", though they had shown something else":""):off?"it wasn't the call for that":"the wrong way to guard it"}.` }
