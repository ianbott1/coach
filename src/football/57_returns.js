/* ============ engine 60.95 (30 December 2026): the other ways a football game scores ============
   The realism audit (Ian: "making sure we have all of the plays"). No interception had ever been run back for a touchdown here, no punt or kickoff either; nobody had a punt blocked, nobody dropped one, and a side pinned
   on its own goal line could not be caught in the end zone outside overtime. A real game has one of these about every other week.
   A touchdown on a return is a possession of its own, with no plays in it: the side that took the ball has scored, and kicks off. So the ball goes back to the side that lost it, as it does in life.
   p: how often, of each: pros, college (Pro Football Reference and the NCAA's totals, 2021 to 2025, rounded). What it adds to the scoring comes out of the drives: td, on the chance of one */
const FBRT={int:[0.092,0.1],fum:[0.065,0.07],punt:[0.005,0.012],ko:[0.0035,0.0075],muff:[0.012,0.018],dbl:[0.02,0.026],blk:[0.006,0.013],blkTD:0.3,fgr:[0.02,0.035],rk:[0.008,0.009],saf:0.15,td:[0.935,0.925]};
function fbrOn(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=60.95 }
const fbrP=k=>FBRT[k][fbpCfb()?1:0];
/* a drive that died on its own goal line: now and then the last snap of it is a safety. The points go to the other side (res.saf) */
function fbrSaf(rng,res){ if(!fbrOn()||res.tp||res.cv||res.kind!=="PUNT"||!(res.stall<=14)||!(rng.r()<FBRT.saf*(res.stall<=7?2.2:1)))return res; return Object.assign({},res,{pts:0,kind:"SAF",saf:2,note:"caught in the end zone"}) }
/* roughing the kicker (30 December 2026): one punt in a hundred and twenty. He hits the punter after it has gone, fifteen yards and a first down, and the drive goes on from there. d.rk: it happened on that fourth down */
/* a drive kept alive that way must say where it ended, or its picture is drawn short of the flag */
function fbrRkKeep(d,res){ if(!d.rk)return; const at=Math.min(95,d.cv[0]+18); if(d.kind==="DOWNS"){ if(d.stall==null)d.stall=Math.max(at-3,res.stall||0) } else if((d.kind==="INT"||d.kind==="FUM")&&d.lost==null)d.lost=res.stall!=null?res.stall:at }
function fbrRough(rng,start,r,again){ if(!fbrOn()||r.kind!=="PUNT"||!(r.stall>=Math.max(8,start)&&r.stall<=60)||(strHash("rk|"+rng.a+"|"+r.stall)>>>0)%10000>=fbrP("rk")*10000)return r; const at=r.stall, tg=r.togo||6, R=again(at+15); R.cv=[at,tg,1]; R.converted=true; R.rk=1; R.note=R.note||(R.pts>0?"kept alive by roughing the kicker, then scored":"kept alive by roughing the kicker"); return fbpJoin(r,R) }
/* what became of the ball after this drive: stamped on it (its clip shows it), and kept for the possession that follows */
function fbrAfter(st,rng,d,res){ st.rt=null; const F=st.F; if(!fbrOn()||!F||d.ot||F.sec<12||d.rv||res.stall==null)return; const k=res.kind, at=res.stall, x=rng.r();
  if(k==="INT"||k==="FUM"){ if(x<fbrP(k==="INT"?"int":"fum")&&at>=8){ const y=Math.max(4,Math.min(99,k==="INT"?at+4+rng.int(11):at)); st.rt={k:k==="INT"?"int":"fum",td:1,y}; d.rtd=1; d.ry=y; d.retTo=100 }
    /* two turnovers on one play (30 December 2026, Ian): the man who took it loses it on the way back, and the side that had it has it again. s: where, from his own goal line. About one in forty of them */
    else if(at>=8&&x>1-fbrP("dbl")*(k==="INT"?1:0.6)){ const s=k==="INT"?nextStart(rng,"INT",at):100-at+5+rng.int(8), z=Math.max(6,Math.min(88,s)); st.rt={k:"dbl",s:z}; d.dbl=1; d.retTo=z; fbrSpot(st,rng,d) } return }
  /* a long field goal that never gets there: a man is waiting under it at the back of the end zone, and once in a season or two he brings it all the way back (30 December 2026) */
  if(k==="MISS"&&at<=65&&x<fbrP("fgr")){ st.rt={k:"fgr",td:1,y:101+rng.int(8)}; d.rtd=1; d.ry=st.rt.y; return }
  if(k!=="PUNT")return; const a=fbrP("blk"), b=a+fbrP("muff"), c=b+fbrP("punt")*Math.exp(0.7*FB_RD);
  if(x<a){ const td=rng.r()<FBRT.blkTD||at<=12, sp=Math.max(6,Math.min(96,100-at+9+rng.int(7))); st.rt={k:"blk",td:td?1:0,s:sp,y:Math.max(1,100-sp),ez:at<=20?1:0}; d.blk=1; d.retTo=td?100:sp; if(td)d.rtd=1; return }
  if(at>60)return; if(x<b){ const s=nextStart(rng,"PUNT",at), z=s===20?12:Math.max(5,Math.min(45,s)); st.rt={k:"muff",s:z}; d.muff=1; d.retTo=z; fbrSpot(st,rng,d); return }
  if(x<c){ const y=Math.min(96,at+40+rng.int(9)); st.rt={k:"punt",td:1,y}; d.rtd=1; d.ry=y; d.retTo=100 } }
/* a ball that changed hands twice (a punt dropped, a return fumbled) is drawn to where the next possession really starts, read ahead on a copy of the dice as an ordinary turnover's is (50_drives, round 80): it was
   drawn to where it came loose, and the next snap was up to twelve yards away (31 December 2026, Ian). Nothing the game draws moves: st.at stays R.s */
function fbrSpot(st,rng,d){ try{ const cp=new RNG(0); cp.a=rng.a; cp.sp=rng.sp; d.retTo=st.rt.p=100-nextStart(cp,"FUM",st.rt.s) }catch(e){} }
/* the possession that follows. null: an ordinary one. {start}: an ordinary one from there. {drive}: it was over as it began */
function fbrTake(st,rng,home,q){ const F=st.F; if(!fbrOn()||!F)return null; let R=st.rt; st.rt=null;
  if(!R&&(st.prev==="TD"||st.prev==="FG")&&F.sec>15&&rng.r()<fbrP("ko")*Math.exp(0.7*FB_RS))R={k:"ko",td:1,y:93+rng.int(9)};
  if(!R)return null; if(!R.td&&R.k!=="muff"&&R.k!=="dbl")return {start:R.s};
  const sec=R.k==="fgr"?14:R.k==="ko"||R.k==="punt"?11:6; F.sec=Math.max(1,F.sec-(R.k==="muff"||R.k==="dbl"?5:sec));
  const d={home,q:fbfEndQ(fbfLeft(F)),start:null,pts:0,kind:R.td?"TD":"FUM",aggr:"balanced",note:null,converted:null,togo:null,rt:R.k,ry:R.y||0,secs:sec,left:fbfLeft(F),clocked:true,toH:F.toH,toA:F.toA,pf:0}; if(R.ez)d.bk=1;
  if(R.td){ const res={kind:"TD",pts:7}, m=home?st.h-st.a:st.a-st.h; fbfTry(rng,res,m,F); d.pts=res.pts; if(res.note)d.note=res.note; if(res.notry)d.notry=1; if(home)st.h+=d.pts; else st.a+=d.pts; st.prev="TD"; st.at=undefined }
  else { const p=R.p==null?R.s:R.p; d.stall=p; d.lost=p; d.retTo=R.p==null?Math.max(4,Math.min(95,100-p)):100-p; st.prev="FUM"; st.at=R.s }
  d.h=st.h; d.a=st.a; d.n=st.drives.length+1; st.drives.push(d); F.k--; fbfHalf(st,fbfDone(F,home)); return {drive:d} }
/* the words */
const FBRT_W={int:["picks it off and goes all the way, {y} yards","returns the interception {y} yards for a touchdown","takes the interception {y} yards to the house"],fum:["scoops it up and scores from {y} yards out","picks up the fumble and runs it in from {y} yards out"],
  punt:["returns the punt {y} yards for a touchdown","takes the punt back {y} yards, all the way"],ko:["returns the kickoff {y} yards for a touchdown","takes the kickoff back {y} yards, all the way"],blk:["falls on the blocked punt in the end zone for a touchdown","scoops up the blocked punt and runs it in"],fgr:["catches the short field goal in the end zone and brings it all the way back, {y} yards","takes the missed field goal back {y} yards for a touchdown"],muff:["drops the punt, and it's lost"],dbl:["fumbled away on the return: the ball goes straight back"]};
function fbrText(d,nm){ if(d.rt==="dbl")return FBRT_W.dbl[0]; const L=FBRT_W[d.rt]||FBRT_W.int, t=d.rt==="blk"?L[d.bk?0:1]:L[(d.n||0)%L.length]; return nm+" "+t.replace("{y} yards",d.ry===1?"1 yard":d.ry+" yards") }
/* how good he is at it: his speed, his first step and his feet against the men who do it elsewhere (the league's own average and spread, measured), two spreads either way at most */
const FBRT_Q={nfl:[63,4.8],cfb:[55,10.5]}, FBRT_C=new WeakMap();
function fbrQ(t){ const R=typeof SEA!=="undefined"&&SEA&&SEA.roster&&SEA.roster[t]; if(!R||!fbDeep(R))return 0; /* kept for as long as the squad is the same, not for the week: and who is out comes from the season, never from a match still open on screen (now): with last week's match there its injuries were used, and a career opened again came out another way (1 January 2027; live from 60.9995) */ let k=SEA.step+"|"+SEA.talent.active(t).map(x=>x.idx).join()+"|"; for(const p of R)k+=p?p.n+p.r+",":"-"; const c=FBRT_C.get(R); if(c&&c[0]===k)return c[1]; let q=0; try{ const n=fbrMan(R,t,1), p=R.find(p=>p&&p.n===n), A=p&&attrOf(p), z=FBRT_Q[LEAGUE.id]; if(A&&z)q=Math.round(Math.max(-2,Math.min(2,((A.spd+A.acl+A.agl)/3-z[0])/z[1]))*1000)/1000 }catch(e){} FBRT_C.set(R,[k,q]); return q }
function fbrKp(K,h,a){ return K&&typeof rlV==="function"&&rlV()?{home:K.home.concat(fbrQ(h)),away:K.away.concat(fbrQ(a))}:K }
/* the season's returns (1 January 2027, Ian): who brought each club's kicks back in every game and what he made of them, off the figures the box score has. Kept on the season, which a save plays again, so nothing is saved
   and no result moves. R: club -> man -> [kickoffs, yards, longest, touchdowns, punts, yards, longest, touchdowns]; W: game -> who it was */
function sportGameExtra(sea,a,b,drives){ if(ENGINE_V<60||!drives||!drives.length||typeof HL_SPORT==="undefined"||!HL_SPORT.kickStats)return; let K=null; try{ K=HL_SPORT.kickStats({g:{home:a,away:b},drives}) }catch(e){ return } const X=sea.ret9=sea.ret9||{R:{},W:{}};
  [[a,"home"],[b,"away"]].forEach(([t,sd])=>{ const k=K[sd], R=sea.roster&&sea.roster[t]; if(!R||!(k.kr+k.pr))return; let n=null; try{ n=fbrMan(R,t,1) }catch(e){} if(!n)return; X.W[sea.step+"|"+t]=n; const T=X.R[t]=X.R[t]||{}, o=T[n]=T[n]||[0,0,0,0,0,0,0,0];
    o[0]+=k.kr; o[1]+=k.kry; o[2]=Math.max(o[2],k.krl); o[3]+=k.rtk||0; o[4]+=k.pr; o[5]+=k.pry; o[6]=Math.max(o[6],k.prl); o[7]+=k.rtp||0 }) }
function fbRetOf(t,n){ const X=typeof SEA!=="undefined"&&SEA&&SEA.ret9, T=X&&X.R[t]; return T&&T[n]||null }
/* his season's returns in words, for the lines that say what he has done */
function sportLineExtra(t,n){ const o=fbRetOf(t,n); if(!o)return ""; const f=(c,y,l,d,w)=>c?`${c} ${w} return${c===1?"":"s"}, ${y} yds (${(y/c).toFixed(1)} each, longest ${l})${d?`, ${d} TD`:""}`:""; return [f(o[0],o[1],o[2],o[3],"kick"),f(o[4],o[5],o[6],o[7],"punt")].filter(Boolean).join("; ") }
/* who brings kicks back: the quickest of the reserves at receiver, back and in the secondary, as the picture has it (72_highlights fbUnits) */
function fbrMan(R,tm,now){ if(!R||!fbDeep(R))return R&&R[3]&&R[3].n||"The returner"; const t=tm||Object.keys(SEA.roster).find(k=>SEA.roster[k]===R), H=!now&&typeof live!=="undefined"&&live&&live.hurt0&&live.hurt0[t]||new Set(t?SEA.talent.active(t).map(x=>x.idx):[]);
  const F=POS.map((_,s)=>fbFit(R,s,H)), used=new Set(F.map(f=>f[0])), q=j=>{ const A=attrOf(R[j])||{}; return (A.spd||50)+(A.acl||50)+(A.agl||50) }, A=[...new Set([1,2,3,8,9].flatMap(s=>F[s]))].filter(j=>!used.has(j)).sort((a,b)=>q(b)-q(a)||a-b); return A.length?R[A[0]].n:R[3].n }
