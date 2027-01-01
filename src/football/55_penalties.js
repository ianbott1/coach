/* ============ engine 60.95 (29 December 2026): penalties are real ============
   Ian said yes to it on 29 December, with the guards, the centre and the tight ends. Until here a flag was drawn on a play after the drive was dealt, at most two a drive, and changed nothing. Now each drive is dealt its
   flags first. They move what the drive is likely to come to and where it ends, they are kept with the drive (d.pf), and the full match shows every one of them on the play it happened on. The box score counts the same
   list. In the managed minutes of a half a flag is a snap of its own (53_finish.js).
   per: accepted, a side, a game. The totals are the leagues' own (docs/FEEDBACK-2026-12-29-reviews.md); how they split by kind is modelled on them.
   A row: name, on the side with the ball, yards (pros, college), first down with it, before the snap, per game (pros, college). A pass interference is where the foul was, in the pros. */
const FBP_V=60.95;
const FBP=[
  ["Holding",1,10,10,0,0,1.25,1.15], ["False start",1,5,5,0,1,1.3,1.4], ["Delay of game",1,5,5,0,1,0.28,0.3], ["Illegal formation",1,5,5,0,0,0.42,0.35], ["Offensive pass interference",1,10,15,0,0,0.25,0.16],
  ["Ineligible man downfield",1,5,5,0,0,0.15,0.15], ["Illegal block in the back",1,10,10,0,0,0.3,0.3],
  ["Defensive pass interference",0,0,15,1,0,0.5,0.5], ["Defensive holding",0,5,10,1,0,0.42,0.3], ["Offside",0,5,5,0,1,0.35,0.55], ["Neutral zone infraction",0,5,5,0,1,0.3,0], ["Roughing the passer",0,15,15,1,0,0.28,0.28],
  ["Unnecessary roughness",0,15,15,1,0,0.35,0.4], ["Face mask",0,15,15,1,0,0.22,0.25], ["Illegal contact",0,5,0,1,0,0.12,0], ["Illegal use of hands",0,5,10,1,0,0.16,0.1],
  /* the rest a fan would name (30 December 2026, the realism audit). After the others, so 7 and 8 stay the two that come with a pass */
  ["Illegal shift",1,5,5,0,0,0.17,0.12], ["Intentional grounding",1,10,10,0,0,0.13,0.1], ["Tripping",1,10,15,0,0,0.05,0.03], ["Chop block",1,15,15,0,0,0.03,0.04], ["Taunting",1,15,15,0,0,0.05,0.04],
  ["Horse-collar tackle",0,15,15,1,0,0.07,0.08], ["Targeting",0,0,15,1,0,0,0.2], ["Unsportsmanlike conduct",0,15,15,1,0,0.1,0.22], ["Too many men on the field",0,5,5,0,1,0.12,0.1] ];
/* n: drives a side that are dealt whole. up, dn: what one does to the chance of a touchdown, by its kind. sd: how far a club's own discipline moves its count */
const FBX={ n:{nfl:9.6,cfb:10.6}, k:{nfl:0.94,cfb:0.81}, aw:{nfl:[0.16,1.6,0,1.1],cfb:[-0.1,2.9,-0.1,3.5]}, own10:0.62, own5:0.84, auto15:1.5, auto5:1.3, def5:1.12, fg:0.4, sd:0.16, home:0.94, snapOwn:0.056, snapDef:0.024 };
function fbpOn(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=FBP_V }
const fbpCfb=()=>typeof LEAGUE!=="undefined"&&LEAGUE.id==="cfb";
const fbpBy=nm=>FBP.findIndex(r=>r[0]===nm);
const fbpDead=f=>/False|Offside|Encroach|Neutral|Delay|Too many/.test(f||"");     /* the whistle goes before the play does */
const fbpAuto=f=>/Defensive|contact|Rough|rough|Face mask|Personal|Horse|Targeting|Unsports/.test(f||"");
const fbpLift=r=>r[1]?(r[2]>=10?FBX.own10:FBX.own5):r[4]?(r[2]>=15||r[2]===0?FBX.auto15:FBX.auto5):FBX.def5;
/* ---- discipline: how a club's starters sit against the league in Awareness, for their ratings. A disciplined side gives away a flag or so less a game ---- */
function fbpDisc(t){ try{ const R=SEA.roster[t]; if(!R||typeof attrOf!=="function")return [1,1]; const f=a=>{ let s=0,n=0; a.forEach(i=>{ const p=R[i], A=p&&attrOf(p); if(A&&A.awr!=null){ s+=A.awr-p.r; n++ } }); return n?s/n:0 };
    const O=[], D=[]; POS.forEach((P,i)=>(/^(EDGE|DT|LB|CB|S)$/.test(P.p)?D:O).push(i)); const g=(v,m,s)=>Math.exp(-FBX.sd*Math.max(-2,Math.min(2,(v-m)/s))); const w=FBX.aw[fbpCfb()?"cfb":"nfl"]; return [g(f(O),w[0],w[1]),g(f(D),w[2],w[3])] }catch(e){ return [1,1] } }
function fbpCtx(h,a){ return fbpOn()?{home:fbpDisc(h),away:fbpDisc(a)}:undefined }
/* the side with the ball, set with the kicker at every drive (fbSpecSet): how often it is flagged, and how often the other side is */
let FBP_M=[1,1], FBP_NOW=null;
function fbpSet(ctx,home){ const P=ctx&&ctx.pd; if(!P){ FBP_M=[1,1]; return } const o=P[home?"home":"away"], d=P[home?"away":"home"]; FBP_M=[o[0]*(home?FBX.home:2-FBX.home),d[1]] }
/* how often each kind comes on one dealt drive */
function fbpRates(){ const c=fbpCfb(), n=FBX.n[c?"cfb":"nfl"], k=FBX.k[c?"cfb":"nfl"]; return FBP.map(r=>r[c?7:6]*k/n) }
/* the flags on one drive, from dice of its own: [kind, yards (to the side with the ball, or away from it)] */
function fbpRoll(rng,start){ const cp=mulberry32(strHash("pf|"+rng.a+"|"+start)>>>0), L=fbpRates(), c=fbpCfb(), out=[];
  FBP.forEach((r,i)=>{ let u=cp(); const l=L[i]*FBP_M[r[1]?0:1]; let p=Math.exp(-l), n=0, q=p; while(u>q&&n<2){ n++; p*=l/n; q+=p } while(n-->0&&out.length<4)out.push([i,r[1]?-r[c?3:2]:r[c?3:2]||Math.min(48,Math.round(5-Math.log(1-cp()*0.999)*11))]) });
  for(let i=out.length-1;i>0;i--){ const j=Math.floor(cp()*(i+1)), t=out[i]; out[i]=out[j]; out[j]=t } return out }
/* what they do to the drive. Held to the league's own level: with everybody's discipline the same, the mean over all drives is 1 */
function fbpOdds(F){ const L=fbpRates(); let e=0, v=1; FBP.forEach((r,i)=>e+=L[i]*(fbpLift(r)-1)); F.forEach(q=>v*=fbpLift(FBP[q[0]])); return v/Math.exp(e) }
function fbpGain(F){ const L=fbpRates(), c=fbpCfb(); let e=0, v=0; const y=(r,g)=>(r[1]?-1:1)*Math.abs(g)*0.55; FBP.forEach((r,i)=>e+=L[i]*y(r,r[c?3:2]||16)); F.forEach(q=>v+=y(FBP[q[0]],q[1])); return v-e }
const fbpAutos=F=>(F||[]).reduce((a,q)=>a+(FBP[q[0]][4]?q[1]:0),0);
/* only the ones that could have happened on it: the field a first down by flag takes has to be there, and ten yards back needs ten yards behind him. No room: interference is shorter, any other is not called */
function fbpFit(F,start,end){ let room=end-start+4; const far=Math.max(start,end); return F.filter(q=>{ const r=FBP[q[0]]; if(r[4]){ if(q[1]>room){ if(q[0]===7&&!fbpCfb()&&room>=4)q[1]=Math.max(3,Math.min(room,Math.floor(room*0.7))); else return false } room-=q[1]; return true } if(r[1])return far+q[1]>=6; return start<=88 }) }
/* a drive that went on after a fourth down: what was called before it, and since */
function fbpJoin(a,b){ if(!fbpOn()||!b||b===a)return b; const A=a&&a.pf||[], B=b.pf||[]; if(b.cv||b.converted){ b.pf=A.concat(B); b.pfn=A.length } else if(!b.pf){ b.pf=A; if(a&&a.pfn!=null)b.pfn=a.pfn } return b }
function fbpKeep(dr,res){ if(!fbpOn()||dr.ot)return dr; const F=!res.tp&&!dr.rv&&res.pf||[]; dr.pf=F.length?F:0; if(F.length){ if(res.pfn!=null)dr.pfn=res.pfn; if(dr.lost==null&&res.stall!=null&&/^(PUNT|INT|FUM)$/.test(res.kind)){ dr.stall=res.stall; dr.lost=res.stall } /* a game nobody watched keeps where such a drive ended, so its plays have the yards the flags moved */ } return dr }
/* the managed minutes: a flag before the snap or on the play. Interference and holding by the defense come with the pass, as they did */
function fbpSnap(D,rng,aim){ if((aim==="kill"||aim==="sit")&&fbfKneels(D)||D.sec<=7)return null; const u=rng.r(), a=FBX.snapOwn*FBP_M[0], b=FBX.snapDef*FBP_M[1]; if(u>=a+b)return null; const own=u<a?1:0, c=fbpCfb(), w=FBP.map((r,i)=>r[1]!==own||i===7||i===8||r[0]==="Targeting"&&ruV()?0:r[c?7:6]); let x=(own?u/a:(u-a)/b)*w.reduce((p,q)=>p+q,0), i=0; while(i<w.length-1&&(x-=w[i])>=0)i++;
  const r=FBP[i], room=own?D.yd:100-D.yd; let g=r[c?3:2]; if(g>=room/2)g=Math.max(1,Math.floor(room/2)); return {nm:r[0],g:own?-g:g,first:!!r[4],pre:!!r[5]} }
/* ---- the count, for the box score: [flags, yards] against the away side and the home side ---- */
function fbpTally(D){ if(!(D||[]).some(d=>d&&d.pf!==undefined))return null; const T=[[0,0],[0,0]]; D.forEach(d=>{ const add=(own,g)=>{ const t=T[own===!!d.home?1:0]; t[0]++; t[1]+=Math.abs(g) };
    if(d.rk)add(false,15); if(Array.isArray(d.pf))d.pf.forEach(q=>add(!!FBP[q[0]][1],q[1])); if(Array.isArray(d.tp)&&d.pf!==undefined)d.tp.forEach(q=>{ if(q[0]==="pen")add(q[2]<0,q[2]) }) }); return T }
