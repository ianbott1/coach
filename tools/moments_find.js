/* run inside a page by tools/moments.js and test/moment.js */
globalThis.momArgs=function(m){ const keep=liveTick; MOM={scr:"live",m:m,calls:[]}; plan="balanced"; try{ liveTick=()=>{}; startLive(m.g,SEA.step,0); return live.args }finally{ liveTick=keep; live=null } };
/* one playing of it: the assistant's to `at`, then pick(ask, i); what it was at the moment, how it ended, how many calls there were */
globalThis.momPlayOut=function(args,seed,at,pick){ const e=makeLiveGame(new RNG(seed),...args), o={n:0,D:0}; e.plog=true; let r,last=null,g=0;
  while(g++<4000){ r=e.next(); if(r.done)break;
    if(r.ask){ const yours=o.D>=at&&!neverAsk(r.ask.k); e.reply(yours&&pick?pick(r.ask,o.n):impactDefault(r.ask)); if(yours)o.n++; continue }
    o.D++; if(at&&o.D===at+1)o.next=r.drive; last=r.drive; if(o.D===at){ const s=liveScore(last); o.h=s[0]; o.a=s[1]; o.left=last.left; o.q=last.q } if(!at)(o.all=o.all||[]).push([...liveScore(last),last.left,last.q,last.home]) }
  o.fh=r.h; o.fa=r.a; o.v=me=>resultVal(r,me); return o };
/* somebody who guesses at every call and never hands one back */
globalThis.momRand=function(a,int){ const O=a.opts.filter(o=>o[0]!=="normal"), P=O.length>1?O:a.opts; return P[int(P.length)][0] };
globalThis.momFind=function(DAYS,LIMIT){ MOMENTS.e=String(ENGINE_NOW); const W=2026, rnd=mulberry32(strHash("moment|"+LEAGUE.id)), TOP=NAMES.map((x,i)=>i).sort((a,b)=>PRE_RANK[NAMES[a]]-PRE_RANK[NAMES[b]]).slice(0,40), int=n=>Math.floor(rnd()*n), T=Math.min(NAMES.length,LEAGUE.id==="epl"?40:1e3), S0=SPORT.id, pickT=()=>LEAGUE.id==="epl"?TOP[int(TOP.length)]:int(T) /* soccer: the forty strongest clubs, the names people know */, found=[], cap={}; let tried=0, looked=0, calls=0; const WANT=DAYS, t0=Date.now();
  const late=(D,meH)=>{ /* where you could take over: the last few minutes, close */ const ok=[], lim={football:8,basketball:7,hockey:2,soccer:1,baseball:2}[S0];
    D.forEach((d,i)=>{ const m=meH?d[0]-d[1]:d[1]-d[0], at=i+1; if(m<-lim||m>(S0==="football"?6:S0==="basketball"?4:1))return;
      if(S0==="football"?(d[3]===4&&d[2]>=70&&d[2]<=330):S0==="basketball"?at===SEGS-1:S0==="hockey"?at===6:S0==="soccer"?at===12:at===6)ok.push([at,m]) }); return ok };
  while(found.length<WANT&&Date.now()-t0<LIMIT*1000){ const h0=pickT(); MOM={scr:"live",m:null,calls:[]}; newDynasty(NAMES[h0],W,"You");
    const mineN={}; for(let k=0;k<60&&found.length<WANT&&(mineN[0]||0)<Math.ceil(WANT/T*1.6);k++){ let o=pickT(); if(o===h0)continue; const side=int(2), home=side?o:h0, away=side?h0:o, seed=(1+int(2147483000))>>>0, g={home:NAMES[home],away:NAMES[away],w:0}, m={g:g,seed:seed,at:1e9,id:{k:"d",n:0}}, meH=!side;
      const A=momArgs(m); tried++; const base=momPlayOut(A,seed,0,null); if(base.v(meH)!==0)continue;   /* lost if it is left alone */
      const L=late(base.all,meH); if(!L.length)continue; let [at,mg]=L[int(L.length)];
      const kind=mg<0?"d":mg>0?"u":"l", share={d:0.62,l:0.24,u:0.24}[kind]; if((cap[kind]||0)>=WANT*share)continue;
      const B=momPlayOut(A,seed,at,null); if(B.n<1||B.v(meH)!==0)continue; looked++;
      let w=0,c=0; const N=48; for(let q=0;q<N;q++){ const z=momPlayOut(A,seed,at,a=>momRand(a,int)); w+=z.v(meH)===1?1:0; c+=z.n; if(q===11&&(!w||w===12||c<12*6)){ w=-1; break } } if(w<0)continue; const odds=Math.round(w/N*100), nc=Math.round(c/N); if(odds<20||odds>65||nc<7||nc>18)continue;   /* neither a gift nor out of reach, and seven calls to eighteen */
      const D=momPlayOut(A,seed,at,null); cap[kind]=(cap[kind]||0)+1; mineN[0]=(mineN[0]||0)+1; calls+=c/N;
      found.push([home,away,side,seed,at,D.h,D.a,S0==="football"?D.left:0,S0==="football"?(D.next&&D.next.home===meH?1:0):0,odds,meH?D.fh:D.fa,meH?D.fa:D.fh,nc]) } }
  /* the days, in the order they came, no club two days running */
  const day=[], left=found.slice(); while(left.length){ const p=day.length?day[day.length-1]:null, me=r=>r[2]?r[1]:r[0]; let j=left.findIndex(r=>!p||me(r)!==me(p)); if(j<0)j=0; day.push(left.splice(j,1)[0]) } MOM=null; return JSON.stringify({e:String(ENGINE_NOW),w:W,day:day,tried:tried,looked:looked,calls:calls/found.length}) };
/* momPlay without the world being made again */
globalThis.momPlayBare=function(m){ live=null; MOM={id:m.id,m:m,calls:[],scr:"live",res:null,counts:true}; S.calls={}; S.callAuto={}; S.planMid={}; S.played={}; plan="balanced"; startLive(m.g,SEA.step,0) };
