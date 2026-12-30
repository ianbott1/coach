/* ============ engine 60.95 (30 December 2026): the other ways a football game scores ============
   The realism audit (Ian: "making sure we have all of the plays"). No interception had ever been run back for a touchdown here, no punt or kickoff either; nobody had a punt blocked, nobody dropped one, and a side pinned
   on its own goal line could not be caught in the end zone outside overtime. A real game has one of these about every other week.
   A touchdown on a return is a possession of its own, with no plays in it: the side that took the ball has scored, and kicks off. So the ball goes back to the side that lost it, as it does in life.
   p: how often, of each: pros, college (Pro Football Reference and the NCAA's totals, 2021 to 2025, rounded). What it adds to the scoring comes out of the drives: td, on the chance of one */
const FBRT={int:[0.092,0.1],fum:[0.065,0.07],punt:[0.005,0.012],ko:[0.0035,0.0075],muff:[0.012,0.018],blk:[0.006,0.013],blkTD:0.3,saf:0.15,td:[0.935,0.925]};
function fbrOn(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=60.95 }
const fbrP=k=>FBRT[k][fbpCfb()?1:0];
/* a drive that died on its own goal line: now and then the last snap of it is a safety. The points go to the other side (res.saf) */
function fbrSaf(rng,res){ if(!fbrOn()||res.tp||res.cv||res.kind!=="PUNT"||!(res.stall<=14)||!(rng.r()<FBRT.saf*(res.stall<=7?2.2:1)))return res; return Object.assign({},res,{pts:0,kind:"SAF",saf:2,note:"caught in the end zone"}) }
/* what became of the ball after this drive: stamped on it (its clip shows it), and kept for the possession that follows */
function fbrAfter(st,rng,d,res){ st.rt=null; const F=st.F; if(!fbrOn()||!F||d.ot||F.sec<12||d.rv||res.stall==null)return; const k=res.kind, at=res.stall, x=rng.r();
  if(k==="INT"||k==="FUM"){ if(x<fbrP(k==="INT"?"int":"fum")&&at>=8){ const y=Math.max(4,Math.min(99,k==="INT"?at+4+rng.int(11):at)); st.rt={k:k==="INT"?"int":"fum",td:1,y}; d.rtd=1; d.ry=y; d.retTo=100 } return }
  if(k!=="PUNT")return; const a=fbrP("blk"), b=a+fbrP("muff"), c=b+fbrP("punt");
  if(x<a){ const td=rng.r()<FBRT.blkTD||at<=12, sp=Math.max(6,Math.min(96,100-at+9+rng.int(7))); st.rt={k:"blk",td:td?1:0,s:sp,y:Math.max(1,100-sp),ez:at<=20?1:0}; d.blk=1; d.retTo=td?100:sp; if(td)d.rtd=1; return }
  if(at>60)return; if(x<b){ const s=nextStart(rng,"PUNT",at), z=s===20?12:Math.max(5,Math.min(45,s)); st.rt={k:"muff",s:z}; d.muff=1; d.retTo=z; return }
  if(x<c){ const y=Math.min(96,at+40+rng.int(9)); st.rt={k:"punt",td:1,y}; d.rtd=1; d.ry=y; d.retTo=100 } }
/* the possession that follows. null: an ordinary one. {start}: an ordinary one from there. {drive}: it was over as it began */
function fbrTake(st,rng,home,q){ const F=st.F; if(!fbrOn()||!F)return null; let R=st.rt; st.rt=null;
  if(!R&&(st.prev==="TD"||st.prev==="FG")&&F.sec>15&&rng.r()<fbrP("ko"))R={k:"ko",td:1,y:93+rng.int(9)};
  if(!R)return null; if(!R.td&&R.k!=="muff")return {start:R.s};
  const sec=R.k==="ko"||R.k==="punt"?11:6; F.sec=Math.max(1,F.sec-(R.k==="muff"?5:sec));
  const d={home,q:fbfEndQ(fbfLeft(F)),start:null,pts:0,kind:R.td?"TD":"FUM",aggr:"balanced",note:null,converted:null,togo:null,rt:R.k,ry:R.y||0,secs:sec,left:fbfLeft(F),clocked:true,toH:F.toH,toA:F.toA,pf:0}; if(R.ez)d.bk=1;
  if(R.td){ const res={kind:"TD",pts:7}, m=home?st.h-st.a:st.a-st.h; fbfTry(rng,res,m,F); d.pts=res.pts; if(res.note)d.note=res.note; if(res.notry)d.notry=1; if(home)st.h+=d.pts; else st.a+=d.pts; st.prev="TD"; st.at=undefined }
  else { d.stall=R.s; d.lost=R.s; d.retTo=Math.max(4,Math.min(95,100-R.s)); st.prev="FUM"; st.at=R.s }
  d.h=st.h; d.a=st.a; d.n=st.drives.length+1; st.drives.push(d); F.k--; fbfHalf(st,fbfDone(F,home)); return {drive:d} }
/* the words */
const FBRT_W={int:["picks it off and goes all the way, {y} yards","returns the interception {y} yards for a touchdown","takes the interception {y} yards to the house"],fum:["scoops it up and scores from {y} yards out","picks up the fumble and runs it in from {y} yards out"],
  punt:["returns the punt {y} yards for a touchdown","takes the punt back {y} yards, all the way"],ko:["returns the kickoff {y} yards for a touchdown","takes the kickoff back {y} yards, all the way"],blk:["falls on the blocked punt in the end zone for a touchdown","scoops up the blocked punt and runs it in"],muff:["drops the punt, and it's lost"]};
function fbrText(d,nm){ const L=FBRT_W[d.rt]||FBRT_W.int, t=d.rt==="blk"?L[d.bk?0:1]:L[(d.n||0)%L.length]; return nm+" "+t.replace("{y} yards",d.ry===1?"1 yard":d.ry+" yards") }
/* who brings kicks back: the quickest of the reserves at receiver, back and in the secondary, as the picture has it (72_highlights fbUnits) */
function fbrMan(R,tm){ if(!R||!fbDeep(R))return R&&R[3]&&R[3].n||"The returner"; const t=tm||Object.keys(SEA.roster).find(k=>SEA.roster[k]===R), H=typeof live!=="undefined"&&live&&live.hurt0&&live.hurt0[t]||new Set(t?SEA.talent.active(t).map(x=>x.idx):[]);
  const F=POS.map((_,s)=>fbFit(R,s,H)), used=new Set(F.map(f=>f[0])), q=j=>{ const A=attrOf(R[j])||{}; return (A.spd||50)+(A.acl||50)+(A.agl||50) }, A=[...new Set([1,2,3,8,9].flatMap(s=>F[s]))].filter(j=>!used.has(j)).sort((a,b)=>q(b)-q(a)||a-b); return A.length?R[A[0]].n:R[3].n }
