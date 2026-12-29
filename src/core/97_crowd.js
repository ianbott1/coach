/* ===== WHAT THE CROWD DOES WHEN SOMETHING HAPPENS =====
   Ian, 27 December 2026 (his notes 31, 58, 59, 67, 76, 86): "there should be big cheers", "if it misses the crowd should make noise like 'oooooh'", "maybe there is some groaning if away team scores",
   "crowd should cheer or boo more at appropriate times". Until now the stands knew one thing, how loud, and the noise went by your side and not by whose ground it was.
   A sport says what has happened and which side it is good for (or whose shot it was): crMo("goal",1,key). The home crowd and the visitors' corner each have their own answer, seen in the stands and heard, at the
   moment the picture shows it: in the 3D view the call waits with the words on the screen (M3.hud), and a replay never sets it off again. Drawing and sound only. */
const CR_KIND={cheer:1,clap:2,ooh:3,boo:4,groan:5};
const CR_ON={   /* what: [the side it is good for, or whose shot it was; the other side] */
  goal:[["cheer",1],["groan",0.95]], win:[["cheer",1],["groan",0.85]], big:[["cheer",0.8],["groan",0.5]], good:[["cheer",0.55],["groan",0.3]], nice:[["clap",0.4],null], stop:[["cheer",0.6],["groan",0.4]],
  hr:[["cheer",1],["groan",0.9]], take:[["cheer",0.95],["groan",0.85]], run:[["cheer",0.75],["groan",0.5]], hit:[["cheer",0.5],["groan",0.25]], walk:[["clap",0.35],["groan",0.2]], k:[["cheer",0.6],["groan",0.35]], out:[["clap",0.3],null], gem:[["cheer",0.8],["groan",0.55]],
  two:[["clap",0.3],null], three:[["cheer",0.75],["groan",0.35]], dunk:[["cheer",0.95],["ooh",0.5]], oop:[["cheer",1],["ooh",0.6]], and1:[["cheer",0.85],["groan",0.4]], rim:[["ooh",0.85],["ooh",0.55]], short:[["groan",0.3],null],
  block:[["cheer",0.85],["ooh",0.55]], steal:[["cheer",0.7],["groan",0.4]],
  save:[["cheer",0.65],["ooh",0.8]], post:[["ooh",1],["ooh",0.65]], wide:[["ooh",0.7],["clap",0.35]], line:[["cheer",0.75],["ooh",0.9]],
  hurt:[["ooh",0.55],["boo",0.4]], card:[["cheer",0.45],["boo",0.8]], red:[["cheer",0.9],["boo",1]], pen:[["cheer",0.9],["boo",1]], flag:[["clap",0.35],["boo",0.6]], offs:[["clap",0.3],["groan",0.35]], pp:[["cheer",0.6],["boo",0.75]],
  check:[["cheer",0.45],["ooh",0.35]], fight:[["cheer",0.85],["cheer",0.7]], fgno:[["groan",0.8],["cheer",0.8]], fg:[["cheer",0.65],["groan",0.35]] };
/* what is riding on it, 0 to 1 (29 December 2026: "March should feel different"). A league that has knockouts worth it says so itself (college basketball: 87_march.js); nobody else's ground changes */
function marchLv(g){ return g&&typeof LEAGUE!=="undefined"&&typeof LEAGUE.stakesLoud==="function"?LEAGUE.stakesLoud(g):0 }
const marchOn=g=>marchLv(g)>0;
const CRM={k:new Map(),now:null,n:0};
function crMo(what,side,key,x){ if(typeof HL!=="undefined"&&HL.dry||!CR_ON[what])return; if(typeof M3!=="undefined"&&M3.rec){ M3.hud.push(()=>crMo(what,side,key,x)); return }
  if(typeof M3!=="undefined"&&M3.rp&&M3.rp.on)return; if((what==="two"||what==="short")&&!/ of \d/.test(key)/* a free throw is not a dunk, however he went up to earn it */&&typeof M3!=="undefined"&&M3.evs&&typeof HLK!=="undefined"&&M3.evs.some(e=>e.dk===true&&HLK.now/1000-e.t<2.8))what=what==="two"?"dunk":"rim";   /* who throws it down and who lays it in is the picture's to say */
  const t=mNow(), k=what+"|"+key, was=CRM.k.get(k); if(CRM.k.size>600)CRM.k.clear(); CRM.k.set(k,t); if(was!=null&&t-was<30000&&t>=was)return;
  const R=CR_ON[what], hm=R[side===0?0:1], aw=R[side===1?0:1], bl=typeof M3!=="undefined"&&M3.bst&&M3.bst.p?M3.bst.p[0]:0, F=crFlat()*(x||1), s=Math.max(hm?hm[1]:0,aw?aw[1]*0.6:0)*F, C=CRM.now;
  if(C&&t>=C.t&&t-C.t<1700&&C.s>=s*0.92)return;   /* one thing at a time: the bigger of two that come together is the one they answer */
  if(typeof bndMo==="function")bndMo(what,side,k); if(typeof chlMo==="function")chlMo(what,side,k); CRM.n++; CRM.now={what,side,t,s,x:bl||0,h:hm?[CR_KIND[hm[0]],hm[1]*F]:null,a:aw?[CR_KIND[aw[0]],aw[1]*F]:null,key:k}; if(CRM.tap)CRM.tap(CRM.now); crHear(hm,aw,F) }
/* a match that is long over is answered with less: read off the score the page shows, never off the engine's, which is ahead of the picture */
function crFlat(){ const L=typeof live!=="undefined"?live:null, H=L&&(L.hold||L.eng); if(!H||H.h==null)return 1; const K=(typeof M3!=="undefined"&&M3.kind0)||(typeof SPORT!=="undefined"&&SPORT.id)||"", big={soccer:3,hockey:4,baseball:7,football:22,basketball:22}[K]||9; return Math.abs(H.h-H.a)>=big?0.75:1 }
function crHear(hm,aw,F){ if(typeof audio!=="function"||typeof document!=="undefined"&&document.hidden||typeof soundOn==="function"&&!soundOn())return; const L=typeof live!=="undefined"?live:null, r=typeof mRate==="function"?mRate():1, top=Math.max(hm?hm[1]:0,aw?aw[1]:0);
  if(r>1.2&&top<0.45||r>2.6&&top<0.8)return; const ac=audio(); if(!ac)return; try{ const nt=L&&L.g&&L.g.neutral, mv=L&&L.g?marchLv(L.g):0; if(hm)crFx(ac,hm[0],Math.min(1,hm[1]*F*(1+0.25*mv)),mv?(nt?0.95:1)+0.4*mv:nt?0.8:1); if(aw&&(aw[0]==="cheer"||nt)&&aw[1]>=(mv?0.35:0.45))crFx(ac,aw[0],Math.min(1,aw[1]*F*(1+0.25*mv)),mv&&nt?0.95+0.4*mv:nt?0.75:0.34) }catch(e){ CRM.err=String(e&&e.stack||e) } }
/* one of the recordings (97_crowdfx.js, and the ground's own roar in 97_crowddata.js), never quite the same twice; v how much of the ground it is */
function crFx(ac,kind,s,v){ if(kind==="cheer"){ /* the shout as it breaks, then the roar that goes on: measured, a goal used to be over in a second and lifted a loud ground by 3 dB */
    const B=crowdBuild(ac), w=B&&B.real&&B.swell; crowd(ac,{f:1000,peak:0.24*s*v,up:0.07+0.05*(1-s),down:0.7+1.5*s}); if(w)crBuf(ac,w,(0.12+0.88*s*s)*v,0.9+5.2*s*s,0.12+0.1*(1-s),0.3,1); if(s>0.6)crPlay(ac,"app",0.3*s*v,2+3.2*s,0.8); return }
  if(kind==="clap"){ crPlay(ac,"app",0.34*(0.4+s)*v,1+2.4*s,0.12); return }
  const k=kind==="groan"?"aww":kind; if(!crPlay(ac,k,(k==="boo"?0.62:k==="ooh"?0.5:0.58)*(0.2+0.8*s)*v,k==="boo"?1.6+3.2*s:9,k==="boo"?0.35:0.03))crowd(ac,{f:kind==="ooh"?900:380,peak:0.13*s*v,up:0.16,down:0.9}) }
/* everything the ground shouts goes through one ceiling, so a goal on top of a loud house never tears */
function crOut(ac){ if(CRM.oc===ac)return CRM.out; const c=ac.createDynamicsCompressor(); c.threshold.value=-13; c.ratio.value=7; c.attack.value=0.012; c.release.value=0.3; c.connect(ac.destination); CRM.oc=ac; return CRM.out=c }
/* b: the recording; g0 how loud; d seconds in all, up seconds to get there, hold the share of it at the top */
function crBuf(ac,b,g0,d,up,hold,loop,off){ const t=ac.currentTime, s=ac.createBufferSource(), g=ac.createGain(); s.buffer=b; s.loop=!!loop; s.playbackRate.value=0.95+0.1*Math.random(); g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(g0,t+up); g.gain.setValueAtTime(g0,t+Math.max(up,d*hold)); if(loop)g.gain.exponentialRampToValueAtTime(g0*0.03,t+d); g.gain.linearRampToValueAtTime(0.0001,t+d+(loop?0.1:0));
  s.connect(g); g.connect(crOut(ac)); s.start(t,loop?Math.random()*b.duration:off||0); s.stop(t+d+0.15) }
function crPlay(ac,k,g0,secs,up){ const B=CRM.ac===ac?CRM.b:null; if(!B){ crLoad(ac); return false } const b=B[k]; if(!b)return false; const d=Math.min(secs,b.duration/1.05); crBuf(ac,b,g0,d,up,0.55,0,k==="app"||k==="boo"?Math.random()*Math.max(0,b.duration-d*1.05)*0.8:0); return true }
function crLoad(ac){ if(CRM.ac===ac)return; CRM.ac=ac; CRM.b=null; if(typeof CROWD_FX==="undefined"||typeof atob!=="function")return; const B={}; Promise.all(Object.keys(CROWD_FX).map(k=>new Promise(y=>{ const q=atob(CROWD_FX[k]), u=new Uint8Array(q.length); for(let i=0;i<q.length;i++)u[i]=q.charCodeAt(i); const p=ac.decodeAudioData(u.buffer,b=>{ B[k]=b; y() },()=>y()); if(p&&p.catch)p.catch(()=>y()) }))).then(()=>{ if(CRM.ac===ac)CRM.b=B }) }
/* has the ground just answered something? The old sounds for a score stand back when it has */
function crJust(ms){ const C=CRM.now, t=mNow(); return !!(C&&t>=C.t&&t-C.t<(ms||2600)) }
/* what the stands are told: [which answer, seconds since, how much, where along the ground it was], the home crowd's and the visitors' */
function crMood(){ const C=CRM.now, rp=typeof M3!=="undefined"&&M3.rp&&M3.rp.on, d=C?(mNow()-C.t)/1000:99; if(!C||rp||d<0||d>9)return [[0,0,0,0],[0,0,0,0]]; return [C.h?[C.h[0],d,C.h[1],C.x]:[0,0,0,0],C.a?[C.a[0],d,C.a[1],C.x]:[0,0,0,0]] }
