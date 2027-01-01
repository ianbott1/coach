/* ============ engine 60.993 (31 December 2026): play him hurt? ============
   Ian said yes to "in a big game your star is hurt, and you decide whether to send him back out at less than his best, with a risk of losing him for weeks", with a gap before anybody comes back. Now and then, in a
   big game that is still in reach, the best man of one side goes down: yours as often as theirs, so watching costs nothing that simming does not. He misses the next stretch at least, and then it is your call (the
   computer settles its own man's by the rule your assistant uses). The sport's own law on coming back holds: in basketball, hockey and football he can; in soccer and baseball a man who goes off stays off, so there
   the choice is at once, leave him on or take him off. Played hurt he is worth part of himself and it can go again, and then he is gone for weeks (Season.advance puts him on the list). Kept out of it, he is fit for the next one.
   Its dice are the game's own seed's: the same answers play the same game. Never in a simmed game, The Moment, or with two people on one device (ctx.star is set by startLive alone). */
const PH_V=60.993;
/* p: how often in a big game. at: the stretches he can go down after. gap: stretches missed before he can be back. late: the stretch "save him for the finish" means. reach: how far apart it can be. top: he comes back or stays */
const PH={ basketball:{p:0.8,run:0.1,at:[2,4,5],gap:1,late:6,reach:12},
  soccer:{p:0.8,run:0.2,at:[5,7,8,10,11],stay:1,reach:2}, baseball:{p:0.8,run:0.08,at:[4,5,6],stay:1,reach:4},
  hockey:{p:0.8,run:0.1,at:[2,3,6],gap:1,reach:2}, football:{p:0.8,run:0.6,at:[2,3,4],gap:1,reach:17} };
/* how bad it is, 0 to 2: how often, the part of his worth over the next man that he loses, how likely it goes again over what is left */
const PH_S={mix:[0.35,0.75],lose:[0.2,0.45,0.75],again:[0.08,0.2,0.4]};
const PH_WK=[1,2,2,2,3,3,4,5];
function phLive(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=PH_V }
function phDice(seed,tag){ return mulberry32(strHash("hurt|"+(seed||0)+"|"+tag)>>>0) }
/* what tonight holds, or null. n: how many stretches he could still play after coming back is worked out by the sport */
function phDeal(ctx,humans){ return phDeal0(ctx,humans)||(typeof ruDeal==="function"?ruDeal(ctx,humans):null) }
function phDeal0(ctx,humans){ const T=PH[SPORT.id], M=ctx&&ctx.star; if(!phLive()||!T||!M||ctx.mom||!humans||!!humans.home===!!humans.away)return null;
  const r=phDice(ctx.seed,"a"), x=r(), sd=r()<0.5?"home":"away", at=T.at[Math.floor(r()*T.at.length)%T.at.length], s=r(), b=r(), w=r(), u=[]; for(let i=0;i<24;i++)u.push(r()); if(!M[sd]||!(ctx.starP?x<ctx.starP:x<T.p))return null;
  const B=(typeof IJ_B!=="undefined"&&IJ_B[SPORT.id])||["knee"]; return {side:sd,at,i:M[sd].i,n:M[sd].n,bk:M[sd].bk,c:M[sd].c||25,sev:s<PH_S.mix[0]?0:s<PH_S.mix[1]?1:2,b:B[Math.floor(b*B.length)%B.length],w:PH_WK[Math.floor(w*8)%8],u,k:0,st:"",h:Math.floor(w*1e6),stay:T.stay||0,see:[]} }
const phMine=(X,humans)=>!!humans[X.side];
/* is he out of it now? */
const phOut=X=>!!X&&(X.st==="down"||X.st==="off"||X.st==="wait"||X.st==="broke");
const phLose=X=>X&&X.st==="on"?X.th?0:PH_S.lose[X.sev]:0;
/* one more stretch on it (n: how many there would be in all): does it go again? */
function phAgain(X,n){ if(!X||X.st!=="on")return false; const p=1-Math.pow(1-(X.th?RU_T:PH_S).again[X.sev],1/Math.max(1,n||4)); return X.u[X.k++%24]<p }
function phEv(X,w,x){ return Object.assign({side:X.side,k:"hurt",w,n:X.n,b:X.b,bk:X.bk||null,u:X.h%100},X.th?{th:1}:null,x||{}) }
/* down he goes; dn: how many stretches there have been, for the picture */
function phDown(X,dn){ if(X.th&&X.now){ X.st="broke"; return phEv(X,"thrown") } X.st=X.stay?"ask":"down"; X.see.push({n:dn,st:X.stay?"quest":"doubt"}); return phEv(X,"down",X.stay?{stay:1}:null) }
function phBreak(X,dn){ X.st="broke"; X.see.push({n:dn,st:"out"}); return phEv(X,"broke") }
/* the rule: your assistant's, and the computer's for its own man. Close to right, he plays; short of it he plays only if the game needs him; the doctor's no is a no */
function phRule(X,L,big){ if(X.th)return ruEjRule(X,L,big); return X.sev===0?"on":X.sev===1&&Math.abs(L)<=(big||8)?"on":"off" }
function phCard(X,o){ if(X.th)return ruEjCard(X,o); const nm=X.n, sn=String(nm).split(" ").slice(-1)[0], bp=((typeof IJ_W!=="undefined"&&IJ_W[X.b])||"Knee").toLowerCase(), bk=X.bk?String(X.bk):"the next man";
  const say=X.stay?["The physio says he can run it off.","He can carry on, but he is not moving like himself.","The physio wants him off. He says he is staying on."][X.sev]:["The doctor has had a good look and is happy enough. He wants to play.","He can go, but he is not moving like himself. The doctor says it could go again.","The doctor does not like it. He says he is going back out there."][X.sev];
  const law=X.stay?(SPORT.id==="baseball"?" Once he comes out he can't come back in.":" Take him off and he can't come back on."):"";
  return {k:"hurt",sev:X.sev,n:nm,bk,part:X.b,stay:X.stay?1:0,h:`${nm} is hurt`,q:`${o.at} ${say}${law}`,b:`${o.at} ${say}${law}`,late:!!o.late,
    opts:(X.stay?[["on",`Leave ${sn} on`],["off",`Take ${sn} off`]]:[["on",`Send ${sn} back out`]].concat(o.late?[["late",`Save ${sn} for the finish`]]:[]).concat([["off",`${sn} is done for the ${SPORT.id==="hockey"||SPORT.id==="basketball"?"night":"day"}`]])).concat([typeof ASSIST!=="undefined"?ASSIST:["normal","Leave it to your assistant"]])} }
/* the answer: what he does now, and the line for the card. A name that is not one of the three is the assistant's */
function phTake(X,dp,v,L,big){ const own=v==="on"||v==="off"||v==="late"&&dp&&dp.late, w=own?v:phRule(X,L,big); X.st=w==="on"?"on":w==="late"?"wait":"off"; X.pick=w; const sn=String(X.n).split(" ").slice(-1)[0];
  if(!own)return {to:w,did:w==="on"?(X.stay?`left ${sn} on`:`sent ${sn} back out`):(X.stay?`took ${sn} off`:`kept ${sn} out of it`)};
  return {to:w,log:{h:dp.h,k:"hurt",pick:w,lab:(dp.opts.find(o=>o[0]===v)||["",""])[1],unclear:true,n:X.n,sev:X.sev,th:X.th,ref:X.ref=Math.floor(X.u[23]*1e6)}} }
/* the end of it, for the season: out how long, in the league's own steps */
function phAfter(E){ const X=E&&E.ph; if(!X||X.th||X.st!=="broke")return null; return {side:X.side,i:X.i,n:X.n,w:Math.max(1,Math.round(X.w/(typeof talentScale==="function"?talentScale():1)))} }
function phSeason(sea){ const L=sea.phHurt; if(!L)return; sea.phHurt=null; const T=sea.talent; if(!T||!T.roster)return; L.forEach(z=>{ /* he may have been moved, or traded, while the match was left: find him by name, his own club first */ if(!((T.roster[z.t]||[])[z.i]||{}).n||T.roster[z.t][z.i].n!==z.n)for(const t of [z.t].concat(Object.keys(T.roster))){ const j=(T.roster[t]||[]).findIndex(p=>p&&p.n===z.n); if(j>=0){ z=Object.assign({},z,{t,i:j}); break } }
  const R=T.roster[z.t], p=R&&R[z.i], I=T.inj[z.t]; if(!p||p.n!==z.n||!I)return; const had=I.find(e=>e.idx===z.i); if(had){ had.w=Math.max(had.w,z.w); return }
  I.push(Object.assign({m:Math.max(-injTune25().cap,injuryCost(R,z.i,I)),w:z.w,k:p.p,idx:z.i,who:p.n,rating:p.r},sea.step>=LEAGUE.weeks?{ps:sea.step-1}:null)); T.log[z.t].push({wk:sea.step,kind:"injury",what:p.p,who:p.n,mag:Math.round(injuryCost(R,z.i,I)),weeks:z.w}) }) }
/* who is off hurt just now, for the names and the pictures that ask the club's list who can play: the last stretch shown says so (d.phx: [club, place]). PH_NOW, while it is set, answers instead: null for nobody */
let PH_NOW;
function phGone(T,t){ let z=PH_NOW; if(z===undefined){ if(typeof live==="undefined"||!live||live.done||live.finished||!live.eng||!live.eng.ph||!live.drives.length)return null; const d=live.drives[live.drives.length-1]; z=d&&d.phx } if(!z||z[0]!==t||!T.roster)return null; const p=T.roster[t]&&T.roster[t][z[1]]; return p?{m:0,w:(q=>q?q.w:1)(typeof live!=="undefined"&&live&&!live.done&&live.eng?phAfter(live.eng):null),k:p.p,idx:z[1],who:p.n,rating:p.r,ph:1}:null }
function phWith(z,fn){ const k=PH_NOW; PH_NOW=z||null; try{ return fn() }finally{ PH_NOW=k } }
/* football's clips and names ask the live game who was hurt for it (hurt0): the drive being drawn says who else was off (PH_FB) */
let PH_FB=null;
function phHurt0(L){ if(!L||!L.eng||!L.eng.ph||!L.hurt0)return; const H=L.hurt0; Object.keys(H).forEach(t=>{ const own=H[t]; Object.defineProperty(H,t,{configurable:true,enumerable:true,get:()=>{ const d=L.drives[L.drives.length-1], z=PH_NOW!==undefined?PH_NOW:PH_FB!==null?PH_FB:d&&d.phx; return z&&z[0]===t?new Set([...own,z[1]]):own }}) }) }
/* a stretch he missed says so, and so does each line of it */
function phStamp(X,d,tm,out){ const z=out?[tm,X.i]:0; if(z)d.phx=z; [d.ev,d.sv].forEach(L=>(L||[]).forEach(e=>{ if(e&&typeof e==="object")e.px=z })) }
/* what he is worth over the men behind him, in the league's own points */
function phWorth(t,i){ try{ return Math.max(8,-injuryCost(SEA.roster[t],i,[])) }catch(e){ return 25 } }
/* ---- the match itself: whose man, and is it a big one ---- */
function phStar(t,ctx,sd){ const R=SEA.roster&&SEA.roster[t]; if(!R)return null; const h=new Set((SEA.talent?SEA.talent.active(t):[]).map(e=>e.idx)); return typeof phMan==="function"?(z=>z&&Object.assign(z,{c:phWorth(t,z.i)}))(phMan(t,R,h,ctx,sd)):null }
/* the biggest games: the postseason, a rivalry with a name, two of the best against each other, a cup tie from the last eight. Then the run in, when both of you are still in it: how likely by how many such
   games the sport plays (late). The odds that a star goes down in it, or 0. Two such nights a season at most, and four with theirs */
function phBig(g,step){ const T=PH[SPORT.id], p=T.p; if(SEA.phase!=="week")return LEAGUE.weeks>60||/basketball|hockey|baseball/.test(SPORT.id)&&NAMES.length<60?0.3:p; /* a series is many nights */ const o=opponentOf(g); if(typeof rivalryName==="function"&&rivalryName(S.myTeam,o))return p; if(typeof rivTop==="function"){ try{ if(rivTop(o))return p }catch(e){} }
  let M=null; try{ M=SEA.rankMap() }catch(e){} const top=Math.max(4,Math.round(NAMES.length*0.13)); if(!M)return 0; const a=M[S.myTeam]||999, b=M[o]||999, n=NAMES.length; if(a<=top&&b<=top&&step>=LEAGUE.weeks*0.2)return p;
  return step>=LEAGUE.weeks*0.6&&a<=n*0.5&&b<=n*0.5?T.run*(NAMES.length>100&&SPORT.id==="basketball"?3:1):0 }
function phSet(ctx,g,step,key){ if(typeof ruSet==="function")ruSet(ctx,g); if(!ctx||ctx.mom||!phLive()||!PH[SPORT.id])return; const Q=S.phn&&S.phn.y===SEA.year?S.phn:{k:[]}, A=Q.all||Q.k; if((Q.k.length>=2||A.length>=4)&&A.indexOf(key)<0)return; const p=+phBig(g,step); if(!p)return; const h=phStar(g.home,ctx,"home"), a=phStar(g.away,ctx,"away"); if(h&&a){ ctx.star={home:h,away:a}; ctx.starP=p } }
function phKeep(L){ const X=L&&L.eng&&L.eng.ph; if(!X||!X.st||X.th)return; const Q=S.phn&&S.phn.y===SEA.year?S.phn:(S.phn={y:SEA.year,k:[],all:[]}); if(X.asked&&Q.k.indexOf(L.ckey)<0)Q.k.push(L.ckey); if((Q.all=Q.all||[]).indexOf(L.ckey)<0)Q.all.push(L.ckey) }
/* ---- on the screen ---- */
function phSay(e){ if(e.th)return ruEjSay(e); const p=((typeof IJ_W!=="undefined"&&IJ_W[e.b])||"Knee").toLowerCase(), n=e.n, night=SPORT.id==="hockey"||SPORT.id==="basketball"?"night":"day";
  return e.w==="down"?(e.stay?`${n} is down, and it's his ${p}. They're having a look at him`:`${n} is down (${p}) and has to be helped off: doubtful to return`):e.w==="back"?`${n} is back out there, and he is feeling it`:e.w==="stay"?`${n} is staying on. He is feeling it`:e.w==="wait"?`${n} is on the bench. They are saving him for the finish`:e.w==="off"?(e.stay?`${n} comes off hurt${e.bk?`, and ${e.bk} is on for him`:""}`:`${n} is done for the ${night}${e.bk?`. ${e.bk} takes his place`:""}`):e.w==="broke"?`${n} is down again, the same ${p}, and this time he is not coming back`:"" }
const PH_LOOK=["Close to right","A step short","Well short of his best"], PH_RISK=["It should hold up","It could go again, and that is weeks out","It may well go again, and that is weeks out"];
function phTop(dp){ if(!dp||dp.k!=="hurt")return ""; if(dp.th)return ruTop({top:dp.n,rows:ruEjRows(dp)}); const r=(a,b)=>`<div class="evr"><span class="evk">${esc(a)}</span><span class="evv">${esc(b)}</span></div>`;
  return `<div class="evid phev"><div class="evh">${esc(dp.n)}: ${esc(((typeof IJ_W!=="undefined"&&IJ_W[dp.part])||"Knee").toLowerCase())}</div>${r("How he looks",PH_LOOK[dp.sev])}${r("If he plays",PH_RISK[dp.sev])}${r("If he doesn't",`${dp.bk==="the next man"?"The next man":dp.bk} plays, and he is fit for the next one`)}</div>` }
function phDesc(dp,o){ if(dp.th)return ruEjDesc(dp,o); return {on:["Close to his best","Most of what he gives you, for the risk","Some of what he gives you, for a big risk"][dp.sev],late:"Rest it now, and have him when it matters",off:"No risk. You finish without him"}[o]||"" }
function phRead(e){ if(e.th)return ruEjRead(e); const E=e.end, n=e.n; return e.pick==="off"?`You kept ${n} out of it, and he is fit for the next one.`:E==="broke"?`You played ${n} hurt, and it went again: he is out for a while.`:E==="gone"?`You were saving ${n} for a finish that never needed him.`:e.pick==="late"?`You saved ${n} for the finish, and he came through it.`:`You played ${n} hurt, and he came through it.` }
/* once it is over, the card's line knows how it went */
function phEnd(L){ const X=L&&L.eng&&L.eng.ph; if(!X||!L.eng.log)return; L.eng.log.forEach(e=>{ if(e.k==="hurt")e.end=X.st==="broke"?"broke":X.st==="wait"?"gone":"ok" }) }
function phStaff(dp,seed){ if(dp.th)return ruEjStaff(dp,seed); const i=Math.abs(seed||0), sn=String(dp.n).split(" ").slice(-1)[0], say=typeof pearlSay==="function"?t=>pearlSay(t,seed):t=>t, cp=dp.sev===0?"on":dp.sev===2?"off":dp.late?"late":i%2?"on":"off";
  return [{who:"bears",pick:"on",line:["PAIN IS INFORMATION. IGNORE IT.",`${sn.toUpperCase()} HAS ANOTHER ONE OF THOSE. SEND HIM.`][i%2]},
    {who:"pearl",pick:dp.sev===2?"off":"on",line:say(dp.sev===2?`Look at his face! Give ${sn} a rest!`:`${sn} says he's fine! He told me so twice!`)},
    {who:"capy",pick:cp,line:{on:`He looks all right to me. The doctor thinks so too, more or less.`,late:`There's a while to go yet. I'd keep him warm.`,off:`There will be other games. There is only one ${sn}.`}[cp]}] }
/* the picture (97_hurt's own): null when nobody is hurt in this match, so its own knocks go on; else how long it takes. While this one is on, no other knock is made up */
function phPic(){ const X=live&&live.eng&&live.eng.ph; if(X&&X.th)return ejPic(); if(!X)return null; const n=live.drives.length, z=X.see.find(q=>!q.done&&q.n<=n); if(!z)return X.st?0:null; z.done=1; if(z.n<n)return 0;
  const s=X.side==="home"?0:1, p=SEA.roster[ijTm(s)][X.i]; if(!p||p.n!==X.n)return 0; return ijShow({s,ix:X.i,st:z.st,b:X.b,h:X.h,wk:X.w},p,z.st) }
