/* ===== YOUR CALL, SEEN FROM WHERE THE COACH STANDS =====
   When the game stops for your call the card used to be words on a dark box. Now the picture behind it is your own team, the
   men playing today in their own kit, faces and gear, in a half circle round you at the bench (round the mound for a call on
   the pitcher), looking at you and waiting. Drawing only: it reads the line-up, and says nothing about which answer is right.
   No picture with reduced motion, "Text only", the flat view, or a device that can't draw it: the card is then as it was. */
const M3A={cv:null,x:null,raf:0,ask:null};
function m3AskCan(){ const L=typeof live!=="undefined"?live:null; return !!(L&&L.ask&&!L.done&&L.g&&typeof hlCan==="function"&&hlCan()&&hlMode()!=="off"&&typeof m3On==="function"&&m3On()&&typeof SEA!=="undefined"&&SEA&&SEA.roster) }
function m3AskReset(){ M3.st.clear(); M3.buf=[]; M3.evs=[]; M3.camS=null; M3.camK=null; M3.bst=null; M3.own=null; M3.party=null; M3.tr=[]; M3X.st={}; M3X.key=null }
function m3AskEnd(){ if(!M3.ask)return; M3.ask=null; cancelAnimationFrame(M3A.raf); m3AskReset(); const c=M3A.cv; if(c&&c.parentNode){ const b=c.parentNode; if(b.classList)b.classList.remove("hud3"); b.removeChild(c) } }
function m3AskMount(){ const box=typeof document!=="undefined"&&document.querySelector?document.querySelector(".callbox"):null; if(!box||!m3AskCan()||!box.classList){ m3AskEnd(); return }
  if(!M3A.cv){ const c=document.createElement("canvas"); if(!c||!c.getContext)return; M3A.cv=c; M3A.x=c.getContext("2d"); if(!M3A.x){ M3A.cv=null; return } c.className="hudcv"; c.setAttribute("aria-hidden","true") }
  const L=live, A=L.ask; if(!M3.ask||M3.ask.A!==A){ if(M3.rp)M3.rp=null; M3.op=null; m3AskReset(); const g=L.g, my=A.team||S.myTeam, s=g.home===my?0:1, W0=M3.world&&M3.world.W&&M3.world.key.indexOf(g.home+"|"+g.away)>0?M3.world.W:Math.min(1000,Math.max(320,window.innerWidth||800)), H0=M3.world&&W0===M3.world.W?M3.world.H:Math.round(W0*HL_SPORT.aspect);
    try{ M3.ask={A,s,W:W0,H:H0,t0:Date.now(),men:[m3AskMen(g.home,"home",A,s===0),m3AskMen(g.away,"away",A,s===1)]} }catch(e){ M3.ask=null; return } }
  box.classList.add("hud3"); if(M3A.cv.parentNode!==box)box.insertBefore(M3A.cv,box.firstChild);
  const w=box.clientWidth, h=box.clientHeight, d=Math.min(2,window.devicePixelRatio||1); if(M3A.cv.width!==Math.round(w*d)||M3A.cv.height!==Math.round(h*d)){ M3A.cv.width=Math.round(w*d); M3A.cv.height=Math.round(h*d) } M3A.w=w; M3A.h=h; M3A.d=d;
  cancelAnimationFrame(M3A.raf); m3AskDraw(); M3A.raf=requestAnimationFrame(m3AskLoop) }
function m3AskLoop(t){ if(!M3.ask)return; if(!M3A.cv||!M3A.cv.isConnected||!m3AskCan()||live.ask!==M3.ask.A){ m3AskEnd(); return } if(!M3A.t||t-M3A.t>26){ M3A.t=t; m3AskDraw() } if(M3.ask)M3A.raf=requestAnimationFrame(m3AskLoop) }
function m3AskDraw(){ const O=M3.ask; if(!O||!M3A.w||!M3A.h)return; HLK.now=Date.now(); try{ M3A.x.setTransform(M3A.d,0,0,M3A.d,0,0); m3Frame(M3A.x,M3A.w,M3A.h,M3A.d,q=>m3AskScene(q),"ask") }catch(e){ M3.err=String(e&&e.stack||e); M3.ok=false; M3.rec=false; m3AskEnd() } }
/* who gathers: the men on now; in football the side of the ball the call is about, in baseball the battery first when it's the pitcher's call */
function m3AskMen(tm,side,A,mine){ const K=m3Kind(), R=SEA.roster[tm]||[], L=m3Starters(tm,side); if(!mine)return L.slice(0,6);
  if(K==="football"){ const dp=A.dp||{}, def=/offense|stop|defend them|their run/i.test(dp.h||"")&&!/their defense/i.test(dp.h||""); if(def){ const D=[]; R.forEach((p,i)=>{ if(p&&/^(DE|DT|DL|LB|CB|S|DB|EDGE|MLB|OLB|FS|SS)$/.test(p.pos||p.p||(typeof posOf==="function"?posOf(i):"")))D.push(i) }); if(D.length>=7)return D.slice(0,11) } }
  // a man the question names stands in the middle of the front row
  const t=[(A.dp||{}).h,(A.dp||{}).q,(A.dp||{}).b].join(" "), nm=[]; R.forEach((p,i)=>{ if(p&&p.n&&t.indexOf(p.n)>=0&&nm.length<3)nm.push(i) }); return nm.concat(L.filter(i=>nm.indexOf(i)<0)).slice(0,Math.max(L.length,nm.length)) }
const m3AskMound=()=>m3Kind()==="baseball"&&/^(pull|pen|penu|ibb)$/.test((M3.ask.A.dp||{}).k||"");
/* where you stand and which way you look: [x, z, direction] */
function m3AskAt(w,s){ const K=w.K, C=w.C, Z=C.wid/2, sd=s?1:-1; if(K==="soccer")return [sd*8,-Z+0.4,Math.PI/2+sd*0.3]; if(K==="basketball")return [sd*7.4,-Z+0.2,Math.PI/2+sd*0.42]; if(K==="hockey")return [sd*7,-Z+0.8,Math.PI/2+sd*0.35];
  if(K==="football")return [s?6:-6,(s?1:-1)*(Z-0.2),(s?-1:1)*(Math.PI/2-0.3*(s?-1:1))]; if(m3AskMound())return [0.6,-20.6,Math.PI/2-0.12]; const p=m3Dug(s?-1:1,15,7.5); return [p[0],p[1],Math.atan2(-24-p[1],-p[0])] }
function m3AskScene(q){ const O=M3.ask, w=M3.world, K=w.K, C=w.C, g=live.g, tm=[g.home,g.away], k=C.men, px=X=>X/w.mx+w.W/2, py=Z=>(Z+w.oz)/w.my, P=m3AskAt(w,O.s), put=(s,ix,x,z,a)=>{ hlPlayer(q,px(x),py(z),6,w.kits[s],{num:shirtNo(tm[s],ix),dir:a}); m3Pose("hud",a) };
  const L=O.men[O.s], f=Math.min(5,L.length), row=[0,-1,1,-2,2];
  L.forEach((ix,i)=>{ const h=strHash("hud|"+tm[O.s]+"|"+ix)>>>0, bk=i>=f, n=L.length-f, sl=bk?(i-f)-(n-1)/2:row[i], a=P[2]+(bk?sl*0.186:sl*0.222+(h%7-3)*0.006), r=(bk?5.0:3.85)*k+((h>>>4)%9-4)*0.03; put(O.s,ix,P[0]+Math.cos(a)*r,P[1]+Math.sin(a)*r,a+Math.PI) });
  // the other side has its own talk, over by its own bench
  const o=1-O.s, Q=m3AskAt(w,o), c=[Q[0]+Math.cos(Q[2])*3,Q[1]+Math.sin(Q[2])*3]; if(!m3AskMound())O.men[o].forEach((ix,i)=>{ const a=i/O.men[o].length*6.283+0.4; put(o,ix,c[0]+Math.cos(a)*1.5*k,c[1]+Math.sin(a)*1.5*k,a+Math.PI) });
  m3Hint({ask:1}) }
/* how a man waits: arms folded, hands on hips, hands on his knees getting his breath, or a drink of water in his hand */
function m3AskPose(q,A,arm,s,T,K){ A.face=q.pu; const v=(s.h>>>3)%5, b=Math.sin(T*1.9+s.h); if(K==="hockey"){ A.lean=0.16+0.015*b; return } if(v===0){ arm("L",[0.23,0.1,1.17+0.008*b],1); arm("R",[0.25,-0.1,1.12+0.008*b],1); A.lean=0.02 } else if(v===1||v===3){ arm("L",[-0.02,-0.27,0.98+0.006*b],1); arm("R",[-0.02,0.27,0.98+0.006*b],1); A.lean=0.05+0.012*b } else if(v===2){ A.lean=0.5+0.03*b; A.cr=0.22; arm("L",[0.42,-0.17,0.66],1); arm("R",[0.42,0.17,0.66],1) } else { arm("L",[0.05,-0.25,0.92],1); arm("R",[-0.02,0.27,0.98],1); A.lean=0.06+0.012*b } }
function m3AskCam(w){ const O=M3.ask, C=w.C, P=m3AskAt(w,O.s), hh=C.h*C.men, e=(Date.now()-O.t0)/1000, a=P[2]+0.13*Math.sin(e*0.23), sw=0.02*Math.sin(e*0.9), eye=[P[0],hh*0.93+sw,P[1]], D=3.85*C.men, cut=M3.camK!=="ask";
  return {eye,at:[P[0]+Math.cos(a)*D,hh*0.72,P[1]+Math.sin(a)*D],fov:M3A.h>200?25.5:27,cut,k:"ask",wide:1} }
