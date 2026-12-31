/* run inside a page by tools/openings.js and test/opening.js */
/* one playing of the game: the assistant's to `at`, then pick(ask) */
globalThis.opnPlayOut=function(args,seed,at,pick){ const e=makeLiveGame(new RNG(seed),...args), o={n:0,D:0,all:[]}; e.plog=true; let r,g=0;
  while(g++<4000){ r=e.next(); if(r.done)break;
    if(r.ask){ const yours=o.D>=at&&!neverAsk(r.ask.k); if(yours&&!o.n)o.first={mine:r.mine,theirs:r.theirs,D:o.D,k:r.ask.k}; e.reply(yours&&pick?pick(r.ask):impactDefault(r.ask)); if(yours)o.n++; continue }
    o.D++; const s=liveScore(r.drive); o.all.push([...s,r.drive.left,r.drive.q]) }
  o.v=resultVal(r,true); return o };
/* the real way in, without a screen: false, or the first call it stops at */
globalThis.opnTry=function(team,seed,at){ live=null; MOM=null; OPN_TRY=1; slot=1; S={myTeam:null}; OPN_NEXT={at:at}; try{ newDynasty(team,seed>>>0,"") }finally{ OPN_NEXT=null } return opnBegin()&&live&&live.ask?{mine:live.ask.mine,theirs:live.ask.theirs,D:live.drives.length,left:opnLeft(),bar:+(/(\d+)% to win/.exec(liveWPHTML(true))||[])[1]||null,args:live.args,seed:liveSeed(live.step),opp:opponentOf(live.g)}:false };
/* the win chance on the first card: 99% or 7% is no close game, whatever these dice do */
globalThis.opnClose=f=>f.bar==null||f.bar>=12&&f.bar<=88;
globalThis.opnFind=function(WANT,LIMIT,SALT){ const rnd=mulberry32(strHash("opening|"+LEAGUE.id+(SALT||""))), int=n=>Math.floor(rnd()*n), S0=SPORT.id, N=NAMES.length, order=NAMES.slice().sort((a,b)=>PRE_RANK[a]-PRE_RANK[b]);
  /* clubs people know, good enough to be a fair first job */ const band=new Set(order.slice(0,LEAGUE.id==="epl"?26:N>100?Math.floor(N*0.3):N)), rows=[], used={}; let worlds=0, tried=0; const LO=/hockey|soccer/.test(S0)?3:4; const t0=Date.now();
  const spots=D=>{ const out=[]; D.forEach((d,i)=>{ const at=i+1, m=d[0]-d[1], ok=S0==="football"?d[3]===4&&d[2]>=150&&d[2]<=420:S0==="basketball"?at===SEGS-1:S0==="hockey"?at>=6&&at<=9:S0==="soccer"?at>=11&&at<=14:at===6; if(ok&&Math.abs(m)<=({football:6,basketball:4,hockey:1,soccer:1,baseball:1})[S0])out.push(at) }); return out };
  while(rows.length<WANT&&Date.now()-t0<LIMIT*1000){ const seed=100000+int(899999); worlds++; live=null; MOM=null; OPN_TRY=1; slot=1; S={myTeam:null}; const t=order[int(band.size)]; newDynasty(t,seed,"");
    const c=(()=>{ const F={}; SEA.sched.forEach(g=>[g.home,g.away].forEach(t=>{ if(!F[t]||g.week<F[t].week)F[t]=g })); return [...new Set(Object.values(F))].filter(g=>F[g.home]===g&&!g.cup&&!g.neutral&&band.has(g.home)&&!used[g.home]) })().filter(g=>{ const w=planFree(()=>winProb(g.home,g.away,true,false)); return w>0.35&&w<0.72 }).slice(0,6);
    for(const g of c){ if(rows.length>=WANT)break; tried++; if(g.home!==S.myTeam){ live=null; S={myTeam:null}; newDynasty(g.home,seed,"") } skipIdleDays();
      const st=SEA.step, ng=SEA.nextGame(g.home); if(!ng||ng.home!==g.home||ng.week!==st)continue; const tick=liveTick; let A; plan=S.plans&&PLANS[S.plans[st]]?S.plans[st]:"balanced"; try{ liveTick=()=>{}; startLive(ng,st,0); A=live.args }finally{ liveTick=tick; live=null } const sd=liveSeed(st), B=opnPlayOut(A,sd,1e9,null);
      const L=spots(B.all); if(!L.length)continue; let at=L[int(L.length)];
      /* on to the stretch his first call comes in, so that there is nothing to sit through */ const F=opnPlayOut(A,sd,at,null).first; if(!F||/^(timeout|fouls|rest|gstart|hurt)$/.test(F.k)||F.D>at+2||Math.abs(F.mine-F.theirs)>OPN_LIM[S0])continue; at=F.D; let w=0,n=0; const M=40; for(let q=0;q<M;q++){ const z=opnPlayOut(A,sd,at,a=>{ const O=a.opts.filter(o=>o[0]!=="normal"), P=O.length>1?O:a.opts; return P[int(P.length)][0] }); w+=z.v===1?1:0; n+=z.n; if(q===9&&(n<LO*8||n>140))break } const nc=Math.round(n/M), odds=Math.round(w/M*100); if(odds<40||odds>85||nc<LO||nc>13)continue;   /* a good first night: more often won than lost, and never a gift */
      const f=opnTry(g.home,seed,at); if(!f||f.D!==at||f.opp!==g.away||!opnClose(f))continue; used[g.home]=1; rows.push([NAMES.indexOf(g.home),seed,at,f.mine,f.theirs,S0==="football"?f.left:0,NAMES.indexOf(g.away),odds,nc]) } }
  live=null; return JSON.stringify({e:String(ENGINE_NOW),rows,worlds,tried}) };
/* the rows that are still the game they were, for KEEP=1 */
globalThis.opnKeep=function(){ const L=OPENINGS.rows.filter(r=>{ const f=opnTry(NAMES[r[0]],r[1],r[2]); return f&&opnClose(f)&&(f.mine===r[3]&&f.theirs===r[4]&&f.D===r[2]&&f.opp===NAMES[r[6]]&&f.left===r[5]||f&&SPORT.id!=="football"&&f.mine===r[3]&&f.theirs===r[4]&&f.D===r[2]) }); live=null; return JSON.stringify({e:String(ENGINE_NOW),rows:L,worlds:0,tried:OPENINGS.rows.length}) };
