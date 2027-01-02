/* ============ feel: sound, touch, motion ============ */
/* Everything here is a flourish on top of the game: nothing in it changes a
   result, and every part of it fails quietly where it isn't available (no
   audio, no vibration, reduced motion, the test harness).
   Sound is made on the spot with Web Audio (no files): a crowd's roar when
   you score, a groan when they do, the sport's whistle, horn or buzzer at the
   start and the end, a short fanfare for a win. S.sound turns it off. */

let AC=null;
function soundOn(){ return !S||S.sound!==false }
function audio(){
  if(!soundOn())return null;
  try{ if(!AC){ const C=window.AudioContext||window.webkitAudioContext; if(!C)return null; AC=new C() }
    if(AC.state==="suspended"&&AC.resume)AC.resume(); return AC }catch(e){ return null }
}
function noiseBuf(ac,secs){
  const n=Math.floor(ac.sampleRate*secs), b=ac.createBuffer(1,n,ac.sampleRate), d=b.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=Math.random()*2-1; return b;
}
/* THE CROWD IS PEOPLE (Ian, 22 December 2026: "General sounds effect sounds like wind it is not good"). It was one loop of
   filtered noise, and that is what wind is. Now a dozen throats are sung once each (a pitch, a vowel, a rasp), and four stretches
   are laid down from hundreds of copies of them at their own pitch and moment: talk, a roar, a groan, and hands clapping.
   Built a throat at a time so nothing stops for it; till they are ready there is quiet. */
const CROWD={ac:null,b:null,r:22050};
const CROWD_V={ah:[730,1100,2500],eh:[560,1750,2500],oh:[480,860,2400],oo:[330,820,2300],uh:[620,1190,2400]};
function crowdVoice(r,secs,f0,vow,talk,rasp){ const n=Math.floor(r*secs), d=new Float32Array(n), F=CROWD_V[vow], bw=[90,120,180], am=[1,0.62,0.3], Y=[0,0,0,0,0,0], K=F.map((f,i)=>{ const R=Math.exp(-Math.PI*bw[i]/r), w=2*Math.PI*f/r; return [2*R*Math.cos(w),-R*R,(1-R)*Math.sqrt(1-2*R*Math.cos(2*w)+R*R)*am[i]] }); let ph=Math.random(), jt=0, sy=0, on=1, nx=0;
  for(let i=0;i<n;i++){ const t=i/r; jt+=((Math.random()-0.5)*0.06-jt)*0.002; if(t>nx){ on=talk?(Math.random()<0.76?0.45+Math.random()*0.55:0):1; nx=t+(talk?0.09+Math.random()*0.17:9) } sy+=(on-sy)*0.0035; ph+=f0(t/secs)*(1+jt*8)/r; if(ph>=1)ph-=1; const g=(ph<0.6?ph*ph*(1.8-3*ph)*4:-0.35*(1-ph))+(Math.random()-0.5)*rasp, x=g*sy; let o=0; for(let k=0;k<3;k++){ const q=K[k], y=x*q[2]+q[0]*Y[k*2]+q[1]*Y[k*2+1]; Y[k*2+1]=Y[k*2]; Y[k*2]=y; o+=y } d[i]=o }
  let m=0; for(let i=0;i<n;i++)m+=d[i]*d[i]; m=1/Math.sqrt(m/n+1e-9); const e=Math.min(n/3,r*0.12); for(let i=0;i<n;i++)d[i]*=m*Math.min(1,i/e,(n-i)/e); return d }
/* copies of the throats laid over one another; loop: what runs off the end comes in at the start */
function crowdMix(ac,V,secs,num,lo,hi,when){ const r=CROWD.r, n=Math.floor(r*secs), b=ac.createBuffer(2,n,r), L=b.getChannelData(0), R=b.getChannelData(1); for(let c=0;c<num;c++){ const v=V[c%V.length], k=lo+(hi-lo)*Math.random(), at=Math.floor((when?when():Math.random()*secs)*r), far=0.25+0.75*Math.random()*Math.random(), p=Math.random(), gl=far*Math.sqrt(1-p), gr=far*Math.sqrt(p), m=Math.floor(v.length/k)-1; for(let i=0;i<m;i++){ let z=at+i; if(z>=n){ if(when)break; z%=n } const q=i*k, a=q|0, x=v[a]+(v[a+1]-v[a])*(q-a); L[z]+=x*gl; R[z]+=x*gr } } crowdEven(b); return b }
function crowdEven(b){ const L=b.getChannelData(0), R=b.getChannelData(1); let m=0; for(let i=0;i<L.length;i++)m+=L[i]*L[i]+R[i]*R[i]; m=0.2/Math.sqrt(m/L.length/2+1e-12); for(let i=0;i<L.length;i++){ L[i]=Math.tanh(L[i]*m); R[i]=Math.tanh(R[i]*m) } }
function crowdClaps(ac){ const r=CROWD.r, n=r*4, b=ac.createBuffer(2,n,r), D=[b.getChannelData(0),b.getChannelData(1)], one=[0,1,2,3,4].map(k=>{ const d=new Float32Array(Math.floor(r*0.03)); let y1=0,y2=0; const f=900+k*260, R=Math.exp(-Math.PI*420/r), a=2*R*Math.cos(2*Math.PI*f/r); for(let i=0;i<d.length;i++){ const y=(Math.random()*2-1)*Math.exp(-i/(r*0.0045))+a*y1-R*R*y2; y2=y1; y1=y; d[i]=y } return d });
  for(let p=0;p<70;p++){ const gap=0.19+Math.random()*0.12, pan=Math.random(), far=0.15+0.85*Math.pow(Math.random(),3), o=one[p%5]; for(let t=Math.random()*gap;t<4;t+=gap*(0.93+Math.random()*0.14)){ const at=Math.floor(t*r), g=far*(0.6+0.4*Math.random()); for(let i=0;i<o.length;i++){ const z=(at+i)%n; D[0][z]+=o[i]*g*(1-pan); D[1][z]+=o[i]*g*pan } } } crowdEven(b); return b }
/* the real thing (23 December 2026, Ian: "sound effects are still weird and sound like wind most of the time"): two recordings per sport (97_crowddata), the house between plays and a roar. Each is one microphone, so the
   right ear hears the same house from another moment; the join of a loop is faded across. Until they are read, and where a browser can't read them, nothing plays under the game but what the made voices below give */
const CROWD_CUT={"baseball":{"talk":[[0.2,2.45],[2.76,3.09],[7.05,7.76],[8.37,8.7],[10.61,10.94]],"roar":[[0.11,0.44],[0.97,1.61],[5.19,5.9],[6.17,6.5],[6.96,8.35]]},"basketball":{"talk":[[0.22,0.55],[0.84,1.98],[2.74,3.06],[5.47,5.79],[9.42,10.25],[10.65,11.62],[12.21,12.55]],"roar":[[1.78,4.49]]},"football":{"talk":[[0.37,0.7],[1.82,2.25],[3.17,3.83],[5.06,5.71],[6.19,8.76],[10.31,12.07]],"roar":[[1.67,2.0]]},"hockey":{"talk":[[0,0.5],[1.27,1.59],[2.14,2.53],[2.93,3.28],[3.68,4.0],[5.47,5.79],[6.24,6.56],[7.24,7.57],[9.07,9.93],[11.68,12.55]],"roar":[[0.05,1.42],[1.86,2.85],[3.21,4.3]]},"soccer":{"talk":[[2.38,2.72],[4.34,4.69],[8.33,8.74],[12.21,12.54]],"roar":[[3.72,4.05],[4.77,5.54]]}};
function crowdReal(ac){ const un=s=>{ const b=atob(s), u=new Uint8Array(b.length); for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i); return u.buffer }, dec=s=>new Promise((y,n)=>{ const p=ac.decodeAudioData(un(s),y,n); if(p&&p.then)p.then(y,n) });
  /* 27 December (Ian, 91: "very repetitive with a weird horn and voice sound effect in the background"): it was twelve seconds going round and round, a shout in it every eleven, and a horn in basketball's roar. The
     moments where one voice or one note stands out are cut (measured, in seconds), and what is left is dealt out in short pieces, never in the same order, into a bed most of a minute long, a different one for each ear */
  const cut=(b,Z)=>{ const r=b.sampleRate, S=b.getChannelData(0), x=Math.floor(0.05*r), P=[]; let at=Math.floor(0.08*r); (Z||[]).concat([[b.duration-0.12,b.duration]]).forEach(([a,z])=>{ const e=Math.min(S.length,Math.floor(a*r)); if(e-at>0.3*r)P.push(S.subarray(at,e)); at=Math.max(at,Math.floor(z*r)) });
    const o=new Float32Array(P.reduce((t,q)=>t+q.length,0)); let n=0; P.forEach((q,k)=>{ const s0=k?n-x:0; for(let i=0;i<q.length;i++){ const u=k?Math.min(1,i/x):1; if(i<x&&k)o[s0+i]=o[s0+i]*Math.sqrt(1-u)+q[i]*Math.sqrt(u); else o[s0+i]=q[i] } n=s0+q.length }); return {r,d:o.subarray(0,n),P} };
  const bed=(c,secs,lo,hi)=>{ const r=c.r, m=Math.floor(secs*r), o=ac.createBuffer(2,m,r), x=Math.floor(0.28*r), Q=c.P.filter(q=>q.length>x*2.4); let was=null; [0,1].forEach(h=>{ const D=o.getChannelData(h); let at=0; while(at<m){ let q=Q[Math.floor(Math.random()*Q.length)]; if(q===was&&Q.length>1)q=Q[(Q.indexOf(q)+1)%Q.length]; was=q; const n=Math.min(q.length,Math.floor((lo+(hi-lo)*Math.random())*r)), s0=Math.floor(Math.random()*(q.length-n)); if(m-at<x*1.5)break;
      for(let i=0;i<n;i++){ const u=i<x?Math.sqrt(i/x):n-i<x?Math.sqrt((n-i)/x):1; D[(at+i)%m]+=q[s0+i]*u } at+=n-x } }); crowdEven(o); return o };
  const Z=CROWD_CUT[(typeof SPORT!=="undefined"&&SPORT.id)||""]||{};
  const once=(c,a,dark)=>{ const r=c.r, S=c.d, i0=Math.floor(a*r), n=S.length-i0-Math.floor(0.1*r), o=ac.createBuffer(2,n,r), L=o.getChannelData(0), R=o.getChannelData(1), d=Math.floor(0.017*r); let y=0; for(let i=0;i<n;i++){ let v=S[i0+i]*Math.min(1,(n-i)/(0.8*r)); if(dark){ y+=dark*(v-y); v=y } L[i]=v } for(let i=0;i<n;i++)R[i]=i<d?0:L[i-d]*0.86; crowdEven(o); return o };
  return Promise.all([dec(CROWD_SND.talk),dec(CROWD_SND.roar)]).then(([t,g])=>{ if(CROWD.ac!==ac)return; const ct=cut(t,Z.talk), cg=cut(g,Z.roar); CROWD.b={real:1,talk:bed(ct,46,1.0,2.4),swell:bed(cg,31,0.9,2.0),roar:once(cg,0),groan:once(cg,0.7,0.11)}; CROWD.b.clap=CROWD.b.swell }) }
function crowdBuild(ac){ if(CROWD.ac===ac)return CROWD.b; CROWD.ac=ac; CROWD.b=null; if(typeof CROWD_SND!=="undefined"&&typeof atob==="function"){ crowdReal(ac).catch(e=>{ CROWD.err=String(e); if(CROWD.ac===ac)crowdMade(ac) }); return null } return crowdMade(ac) }
function crowdMade(ac){ const r=CROWD.r, B={}, T=[], Rr=[], G=[], Q=[], sh=u=>Math.min(1,u*7)*(1-0.22*u);
  for(let i=0;i<7;i++){ const w=i%3===2, f=w?205:112+i*9; Q.push(()=>T.push(crowdVoice(r,2.4,u=>f*(1+0.16*Math.sin(u*9+i)+0.07*Math.sin(u*31+i*2)),["ah","eh","uh","oh"][i%4],1,0.25))) }
  for(let i=0;i<9;i++){ const w=i%3===2, f=(w?400:235)+i*14; Q.push(()=>Rr.push(crowdVoice(r,1.5+0.12*i,u=>f*(0.8+0.3*sh(u))*(1+0.012*Math.sin(u*46+i)),["ah","eh","ah","oo","eh","ah","ah","oo","eh"][i],0,0.7))) }
  for(let i=0;i<5;i++){ const f=(i%3===2?285:165)+i*9; Q.push(()=>G.push(crowdVoice(r,1.5,u=>f*(1.12-0.42*u),i%2?"oh":"uh",0,0.35))) }
  Q.push(()=>{ B.talk=crowdMix(ac,T,6,90,0.86,1.2) },()=>{ B.roar=crowdMix(ac,Rr,5,170,0.82,1.28) },()=>{ B.groan=crowdMix(ac,G,2.3,90,0.85,1.2,()=>0.32*Math.pow(Math.random(),1.5)) },()=>{ B.clap=crowdClaps(ac) },()=>{ CROWD.b=B });
  const go=()=>{ if(CROWD.ac!==ac)return; const q=Q.shift(); if(!q)return; q(); setTimeout(go,0) }; go(); return null }
/* a moment of the crowd: a cheer, a groan, or hands. The old way of asking for one still works: how high says which it is */
function crowd(ac,{f=900,q=0.7,peak=0.22,up=0.12,down=1.4,type="bandpass"}){
  const B=crowdBuild(ac); if(!B)return; const kind=f<=520||type==="lowpass"?"groan":f>=2000?"clap":"roar", t=ac.currentTime, s=ac.createBufferSource(), g=ac.createGain(), b=B[kind], k=kind==="clap"?5:kind==="groan"?3.4:2.7, hold=kind==="roar"?down*0.35:0;
  s.buffer=b; s.loop=kind!=="groan"&&!(B.real&&kind==="roar"); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(peak*k,t+up); if(hold)g.gain.setValueAtTime(peak*k,t+up+hold); g.gain.exponentialRampToValueAtTime(0.0001,t+up+hold+down);
  s.connect(g); g.connect(ac.destination); s.start(t,kind==="groan"||B.real&&kind==="roar"?0:Math.random()*b.duration); s.stop(t+up+hold+down+0.1);
}
function tone(ac,{f=440,type="sine",at=0,dur=0.2,peak=0.12,glide=null,vib=0}){
  const t=ac.currentTime+at, o=ac.createOscillator(), g=ac.createGain();
  o.type=type; o.frequency.setValueAtTime(f,t); if(glide)o.frequency.exponentialRampToValueAtTime(glide,t+dur);
  if(vib){ const l=ac.createOscillator(), lg=ac.createGain(); l.frequency.value=vib; lg.gain.value=f*0.04; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t+dur) }
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(peak,t+0.015); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t+dur+0.02);
}
/* the sport's own sound for the start and the end */
function signal(ac){
  const k=(typeof SPORT!=="undefined"&&SPORT.id)||"";
  if(k==="soccer"){ tone(ac,{f:2900,type:"sine",dur:0.16,peak:0.07,vib:38}); tone(ac,{f:2900,type:"sine",at:0.22,dur:0.5,peak:0.07,vib:38}) }
  else if(k==="hockey"){ tone(ac,{f:196,type:"sawtooth",dur:1.1,peak:0.06}); tone(ac,{f:247,type:"sawtooth",dur:1.1,peak:0.05}) }
  else if(k==="basketball"){ tone(ac,{f:330,type:"square",dur:0.7,peak:0.05}) }
  else { tone(ac,{f:2600,type:"sine",dur:0.35,peak:0.06,vib:30}) }   // football: the referee's whistle
}
/* pic: the picture showed it, and the ground has had its say (97_crowd.js): only what is not the crowd is left to play */
function sfx(kind,pic){
  const ac=audio(); if(!ac)return; if(pic&&typeof crMo==="function"&&/^(score|run|against)$/.test(kind))return;
  try{
    if(kind==="score"){ crowd(ac,{f:1000,peak:0.24,up:0.1,down:1.6}); crowd(ac,{f:2400,q:1.2,peak:0.06,up:0.08,down:0.9}) }
    else if(kind==="hr"){ if(!pic){ crowd(ac,{f:1000,peak:0.28,up:0.1,down:2.4}); crowd(ac,{f:2600,q:1.2,peak:0.08,up:0.08,down:1.4}) }
      [392,523,659,784,659,784].forEach((f,i)=>tone(ac,{f:f,type:"square",at:0.25+i*0.12,dur:i===5?0.5:0.11,peak:0.045})) }   // the organ
    else if(kind==="stretch"){ let t=0.1; [[262,2],[523,1],[440,1],[392,1],[330,1],[392,3],[294,3],[262,2],[523,1],[440,1],[392,1],[330,1],[392,5]].forEach(([f,b])=>{ const d=b*0.35; tone(ac,{f:f,type:"square",at:t,dur:d*0.92,peak:0.026}); tone(ac,{f:f*2,type:"triangle",at:t,dur:d*0.92,peak:0.03}); tone(ac,{f:f/2,type:"triangle",at:t,dur:d*0.9,peak:0.03}); t+=d }) }
    else if(kind==="run"){ crowd(ac,{f:950,peak:0.15,up:0.1,down:1.0}) }
    else if(kind==="against"){ crowd(ac,{f:380,type:"lowpass",peak:0.13,up:0.18,down:0.8}) }
    else if(kind==="start"||kind==="end")signal(ac);
    else if(kind==="win"){ [523,659,784,1047].forEach((f,i)=>tone(ac,{f:f,type:"triangle",at:0.35+i*0.11,dur:i===3?0.5:0.16,peak:0.1})) }
    else if(kind==="draw"){ [523,523].forEach((f,i)=>tone(ac,{f:f,type:"triangle",at:0.35+i*0.16,dur:0.18,peak:0.08})) }
    else if(kind==="loss"){ tone(ac,{f:330,type:"triangle",at:0.35,dur:0.25,peak:0.08}); tone(ac,{f:247,type:"triangle",at:0.62,dur:0.45,peak:0.08}) }
    else if(kind==="ach"){ [784,988,1175,1568].forEach((f,i)=>tone(ac,{f:f,type:"sine",at:0.05+i*0.07,dur:i===3?0.6:0.12,peak:0.07})); tone(ac,{f:2093,type:"sine",at:0.36,dur:0.5,peak:0.03}) }
    else if(kind==="tap"){ tone(ac,{f:1200,type:"sine",dur:0.04,peak:0.03}) }
    else if(kind==="title"){ crowd(ac,{f:1100,peak:0.22,up:0.2,down:2.6}); [523,659,784,1047,1319].forEach((f,i)=>tone(ac,{f:f,type:"triangle",at:0.2+i*0.13,dur:i===4?0.9:0.2,peak:0.1})) }
  }catch(e){}
}
function buzz(pattern){ try{ if(soundOn()&&navigator.vibrate&&!prefersReduced())navigator.vibrate(pattern) }catch(e){} }

/* ---- live games: what changed since the last spell ---- */
/* returns "mine", "theirs" or null: whose score just went up */
function scoreChange(L,prevH,prevA){
  const mineHome=L.g.home===S.myTeam, dh=L.eng.h-prevH, da=L.eng.a-prevA;
  if(!dh&&!da)return null;
  // basketball scores every stretch: only a run counts
  if(typeof SPORT!=="undefined"&&SPORT.id==="basketball"){
    const d=L.drives[L.drives.length-1]; if(!d||typeof d.seg!=="number"||Math.abs(d.h-d.a)<8)return null;
    return (d.h>d.a)===mineHome?"mine":"theirs" }
  const mine=mineHome?dh:da, theirs=mineHome?da:dh;
  return mine>0&&mine>=theirs?"mine":theirs>0?"theirs":null;
}
function feelSpell(L,prevH,prevA,quiet,shown){
  const who=scoreChange(L,prevH,prevA); if(!who)return;
  if(!shown)showFlash(L,who); if(quiet)return;   // shown: a highlight showed the score already (round 72)
  // a sport can pick its sound (round 70, baseball: a home run is a bigger moment than a run)
  const k=typeof SPORT!=="undefined"&&typeof SPORT.scoreSfx==="function"?SPORT.scoreSfx(L,who):"score";
  /* no picture of it: the ground answers all the same, by whose ground it is and not by whose side you are on */
  const cr=typeof crMo==="function"; if(cr&&!(crJust(8000)&&/^(goal|hr|run|three|and1|win)$/.test(CRM.now.what)))/* a clip of it has just been cheered */crMo(k==="run"?"run":k==="hr"?"hr":"goal",(who==="mine")===(L.g.home===S.myTeam)?0:1,"fs|"+L.eng.h+"-"+L.eng.a);
  if(who==="mine"){ sfx(k,cr?1:0); buzz([40,60,90]) } else sfx("against",cr?1:0);
}
function feelFinal(L){
  const mine=L.g.home===S.myTeam?L.eng.h:L.eng.a, theirs=L.g.home===S.myTeam?L.eng.a:L.eng.h;
  let won=mine>theirs; if(L.eng.pens)won=((L.eng.pens==="home")===(L.g.home===S.myTeam));
  sfx("end"); if(typeof crMo==="function"&&(L.eng.h!==L.eng.a||L.eng.pens))crMo("win",L.eng.pens?(L.eng.pens==="home"?0:1):L.eng.h>L.eng.a?0:1,"fin");
  if(mine===theirs&&!L.eng.pens)sfx("draw"); else if(won){ sfx("win"); buzz([60,40,60,40,140]) } else sfx("loss");
}
/* the flash over the screen when someone scores: your colours for you.
   It lives on the page, not in the game view, so redrawing doesn't restart it. */
function showFlash(L,who){
  if(prefersReduced()||L.closed)return;   /* closed: the ending is on, and no word goes across it */
  try{
    const mine=who==="mine", tm=mine?S.myTeam:(L.g.home===S.myTeam?L.g.away:L.g.home);
    // a sport can choose which scores earn the flash (round 56, baseball: home runs and late lead changes, not every run: Muse)
    let word=(typeof SPORT!=="undefined"&&SPORT.scoreWord)||"SCORE";
    if(typeof SPORT!=="undefined"&&typeof SPORT.flashWord==="function"){ const w=SPORT.flashWord(L,who); if(!w)return; word=w }
    const d=document.createElement("div"); if(!d||!document.body||!document.body.appendChild)return;
    d.className="goalflash "+(mine?"mine":"theirs"); d.style.setProperty("--fc",teamInk(tm));
    d.innerHTML=`<span>${mine?esc(word)+"!":esc(tm)}</span>`;
    /* round 140: over the pitch, not over the middle of the phone. The layer is position:fixed;inset:0, so it centres
       on the VIEWPORT; at 390px the field sits in the top third and the word landed across the run of play below it
       (round 138's phone read: nfl "DENVER SCORE!", nba's run banner, mlb "HOME RUN!"). Given a drawn field it takes
       the field's own rect; with none on screen it stays full-screen as before. */
    try{ let R=null;   /* the field the player is looking at: the biggest canvas on screen, which is the sport's own
         field where it draws one (hockey's rink, football's drive chart) and the highlights pitch (#hlpitch) otherwise */
      document.querySelectorAll("#app canvas").forEach(c=>{ const b=c.getBoundingClientRect();
        if(b.height>80&&b.bottom>0&&b.top<window.innerHeight&&(!R||b.height*b.width>R.height*R.width))R=b });
      if(!R){ const fb=document.getElementById("hlpitch"), b=fb&&fb.getBoundingClientRect&&fb.getBoundingClientRect();
        if(b&&b.height>80&&b.bottom>0&&b.top<window.innerHeight)R=b }
      if(R){ d.style.top=R.top+"px"; d.style.left=R.left+"px";
        d.style.width=R.width+"px"; d.style.height=R.height+"px"; d.style.right="auto"; d.style.bottom="auto" } }catch(e){}
    document.body.appendChild(d); setTimeout(()=>{try{d.remove()}catch(e){}},1500);
  }catch(e){}
}

/* ---- confetti: a title, a promotion ---- */
function confetti(colors){
  if(prefersReduced())return;
  try{
    const c=document.createElement("canvas"); if(!c||!c.getContext)return;
    const W=window.innerWidth, H=window.innerHeight, x=c.getContext("2d"); if(!x)return;
    c.width=W; c.height=H; c.className="confetti"; document.body.appendChild(c);
    const P=Array.from({length:170},()=>({x:Math.random()*W, y:-20-Math.random()*H*0.5, vx:(Math.random()-0.5)*2.4, vy:2+Math.random()*3.2,
      r:Math.random()*Math.PI, vr:(Math.random()-0.5)*0.3, w:6+Math.random()*6, h:3+Math.random()*4, c:colors[Math.floor(Math.random()*colors.length)]}));
    const t0=Date.now();
    const step=()=>{ const t=Date.now()-t0; x.clearRect(0,0,W,H);
      P.forEach(p=>{ p.x+=p.vx; p.y+=p.vy; p.vy+=0.03; p.r+=p.vr; x.save(); x.translate(p.x,p.y); x.rotate(p.r);
        x.globalAlpha=Math.max(0,1-Math.max(0,t-2600)/900); x.fillStyle=p.c; x.fillRect(-p.w/2,-p.h/2,p.w,p.h); x.restore() });
      if(t<3500)requestAnimationFrame(step); else c.remove() };
    requestAnimationFrame(step);
  }catch(e){}
}
/* once per season, when it ends in a title or a promotion */
const celebrated={};                 // this session: a reload may celebrate again, which is fine
function celebrateIfDue(){
  if(!SEA||!S.myTeam)return;
  // a trophy won mid-season (soccer's FA Cup): the moment it's won
  const tn=LEAGUE.trophyNow&&LEAGUE.trophyNow(SEA,S.myTeam);
  if(tn){ const k2=SEA.year+":"+tn.key+":"+S.myTeam; if(!celebrated[k2]){ celebrated[k2]=true;
    sfx("title"); buzz([80,50,80,50,200]); confetti([teamInk(S.myTeam),teamColor(S.myTeam),"#C9A227","#E9E5DA"]) } }
  if(SEA.phase!=="done")return;
  const k=SEA.year+":"+S.myTeam; if(celebrated[k])return;
  const res=SEA.seasonResult(S.myTeam)||"";
  const big=SEA.champion===S.myTeam||/CHAMPIONS|[Pp]romoted/.test(res);
  celebrated[k]=true; if(!big)return;
  sfx("title"); buzz([80,50,80,50,200]);
  confetti([teamInk(S.myTeam),teamColor(S.myTeam),"#F4A63A","#E9E5DA"]);
}

/* ---- music: made on the spot, like the sound (no files) ----
   A loop of four chords with a bass line and a plucked figure over it,
   quiet under everything else. Calm between games; during a live game it
   picks up: a beat, a busier figure, and a lift when you're ahead late.
   Each sport has its own key and pace. S.music turns it on (off to begin
   with); it never changes a result. */
const MUSIC={
  football:{root:50, bpm:104, prog:[0,7,9,5]},   // D: I V vi IV
  basketball:{root:53, bpm:112, prog:[0,9,5,7]}, // F: I vi IV V
  hockey:{root:52, bpm:100, prog:[0,5,7,5]},     // E: I IV V IV
  soccer:{root:55, bpm:96, prog:[0,9,5,7]}       // G: I vi IV V
};
let musicT=null, musicBar=0, musicNext=0, musicGain=null;
function musicOn(){ return !!(S&&S.music) }
const mtof=m=>440*Math.pow(2,(m-69)/12);
function musicSpec(){ return MUSIC[(typeof SPORT!=="undefined"&&SPORT.id)||"football"]||MUSIC.football }
function mNote(ac,dest,{m,type="triangle",at,dur,peak,attack=0.01}){
  const o=ac.createOscillator(), g=ac.createGain();
  o.type=type; o.frequency.setValueAtTime(mtof(m),at);
  g.gain.setValueAtTime(0.0001,at); g.gain.exponentialRampToValueAtTime(peak,at+attack); g.gain.exponentialRampToValueAtTime(0.0001,at+dur);
  o.connect(g); g.connect(dest); o.start(at); o.stop(at+dur+0.05);
}
function mHit(ac,dest,{at,f,dur,peak,type="highpass"}){
  const s=ac.createBufferSource(), fl=ac.createBiquadFilter(), g=ac.createGain();
  s.buffer=noiseBuf(ac,dur+0.05); fl.type=type; fl.frequency.value=f;
  g.gain.setValueAtTime(peak,at); g.gain.exponentialRampToValueAtTime(0.0001,at+dur);
  s.connect(fl); fl.connect(g); g.connect(dest); s.start(at); s.stop(at+dur+0.05);
}
function mKick(ac,dest,at,peak){
  const o=ac.createOscillator(), g=ac.createGain();
  o.frequency.setValueAtTime(140,at); o.frequency.exponentialRampToValueAtTime(45,at+0.14);
  g.gain.setValueAtTime(peak,at); g.gain.exponentialRampToValueAtTime(0.0001,at+0.22);
  o.connect(g); g.connect(dest); o.start(at); o.stop(at+0.25);
}
/* one bar, scheduled ahead of time */
function musicBarAt(ac,t0){
  const M=musicSpec(), inGame=!!(typeof live!=="undefined"&&live&&!live.done);
  const beat=60/(M.bpm*(inGame?1.08:1)), bar=beat*4, deg=M.prog[musicBar%4], root=M.root+deg;
  const minor=deg===9||deg===4, third=root+(minor?3:4), fifth=root+7;
  let lead=0; if(inGame){ const me=live.g.home===S.myTeam; lead=me?live.eng.h-live.eng.a:live.eng.a-live.eng.h }
  const D=musicGain;
  // the pad: the chord, held
  [root,third,fifth].forEach(m=>mNote(ac,D,{m:m+12,type:"triangle",at:t0,dur:bar*0.98,peak:0.05,attack:0.25}));
  // the bass: root on one and three (and the fifth on four in a game)
  mNote(ac,D,{m:root-12,type:"sine",at:t0,dur:beat*1.6,peak:0.16});
  mNote(ac,D,{m:root-12,type:"sine",at:t0+beat*2,dur:beat*1.4,peak:0.13});
  if(inGame)mNote(ac,D,{m:fifth-12,type:"sine",at:t0+beat*3.5,dur:beat*0.5,peak:0.1});
  // the figure: eighth notes through the chord, a different shape each bar
  const shapes=[[0,1,2,1,0,2,1,2],[2,1,0,1,2,1,0,1],[0,2,1,2,0,2,1,0],[1,2,0,2,1,0,2,1]];
  const tones=[root+24,third+24,fifth+24], sh=shapes[musicBar%4];
  const n=inGame?8:4;
  for(let i=0;i<n;i++){ const k=inGame?i:i*2;
    mNote(ac,D,{m:tones[sh[k]]+(inGame&&lead>0&&musicBar%8>=4?12:0),type:"square",at:t0+k*beat/2,dur:beat*0.35,peak:inGame?0.022:0.018}) }
  // the beat, in a game: kick on one and three, a snap on two and four, ticks between
  if(inGame){
    mKick(ac,D,t0,0.22); mKick(ac,D,t0+beat*2,0.2);
    mHit(ac,D,{at:t0+beat,f:1800,dur:0.12,peak:0.07,type:"bandpass"}); mHit(ac,D,{at:t0+beat*3,f:1800,dur:0.12,peak:0.07,type:"bandpass"});
    for(let i=0;i<8;i++)mHit(ac,D,{at:t0+i*beat/2,f:7000,dur:0.03,peak:0.025});
  }
  musicBar++;
  return bar;
}
function musicTick(){
  const ac=audio(); if(!ac||!musicOn()){ musicStop(); return }
  if(!musicGain){ musicGain=ac.createGain(); musicGain.gain.value=0.55; const lp=ac.createBiquadFilter(); lp.type="lowpass"; lp.frequency.value=3200;
    musicGain.connect(lp); lp.connect(ac.destination) }
  if(musicNext<ac.currentTime)musicNext=ac.currentTime+0.1;
  while(musicNext<ac.currentTime+1.2){ try{ musicNext+=musicBarAt(ac,musicNext) }catch(e){ musicStop(); return } }
}
function musicStart(){
  if(!musicOn()||musicT)return; if(typeof mzStart==="function"&&mzStart())return;
  try{ const ac=audio(); if(!ac)return; musicNext=ac.currentTime+0.1; musicTick(); musicT=setInterval(musicTick,400) }catch(e){}
}
function musicStop(){
  if(typeof mzStop==="function")mzStop();
  if(musicT){clearInterval(musicT); musicT=null}
  try{ if(musicGain){ const g=musicGain; musicGain=null; g.gain.setTargetAtTime(0.0001,AC.currentTime,0.15); setTimeout(()=>{try{g.disconnect()}catch(e){}},800) } }catch(e){}
}
/* a browser starts sound only after a tap: music that was on last time waits for the first one */
try{ if(typeof document!=="undefined"&&document.addEventListener)
  document.addEventListener("pointerdown",()=>{ if(musicOn()&&soundOn()&&!musicT&&!(typeof MZ!=="undefined"&&MZ.t))musicStart() },{passive:true}) }catch(e){}
