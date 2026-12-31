/* "Play him hurt?" (59_playhurt.js): the faults the joint test found on 31 December 2026, each with its case counted.   node test/play-hurt-faults.js   last line: MATCH or MISMATCH. Fails on 263334e3.
   MOVED   he is moved in the squad or traded before the match is recorded: still on the injury list.   PLAYS (basketball)  no late play is drawn up for a man who is off.
   BOX (hockey)  whoever scores is one of the men dressed.   GONE (soccer)  a man it went again on is off the pitch.   PICTURE (baseball)  his injury is due after the inning it happened in, not before. */
const path=require('path'), {load}=require('./harness.js'), D=process.env.DIST?path.resolve(process.env.DIST):path.join(__dirname,'../dist'); let bad=0;
const need=(k,n,f,min)=>{ const ok=!f&&n>=min; if(!ok)bad++; console.log((ok?'  ok   ':'  FAIL ')+k+': '+f+' wrong of '+n) };
for(const [p,G] of [['basketball-coach-pro',450],['hockey-coach-pro',200],['soccer-coach',250],['baseball-coach-pro',80]]){
  const A=load({file:path.join(D,p+'.html'),expose:['newDynasty','SEA','S','RNG','makeLiveGame','gameCtx','NAMES','PH_S','phStar','phOut','phSeason','phWith','impactDefault','hkGoalNames','hkDressed','HK_GW']}); A.newDynasty(A.NAMES[0],5,'T'); A.PH_S.again=[1,1,1]; const N=A.NAMES; let n=0, f=0;
  { const T=A.SEA.talent, t=N[1], u=N[2], M=T.roster[t][1], put=(a,i,q)=>{ T.roster[a][i]=q }; let w=0; T.inj[t]=[]; T.inj[u]=[]; const o=T.roster[t][2]; put(t,1,o); put(t,2,M); A.SEA.phHurt=[{t,i:1,n:M.n,w:4}]; A.phSeason(A.SEA); if(!T.inj[t].some(e=>e.idx===2&&e.who===M.n))w++; T.inj[t]=[];
    const o2=T.roster[u][2]; put(t,2,o2); put(u,2,M); A.SEA.phHurt=[{t,i:1,n:M.n,w:4}]; A.phSeason(A.SEA); if(!T.inj[u].some(e=>e.idx===2&&e.who===M.n))w++; T.inj[t]=[]; T.inj[u]=[]; put(u,2,o2); put(t,1,M); put(t,2,o); need(p+' moved or traded, still hurt',2,w,2) }
  for(let i=0;i<G;i++){ const h=N[(i*7)%N.length], a=N[(i*13+1)%N.length]; if(h===a)continue; const x=A.gameCtx(h,a,A.SEA.year,i%10,A.SEA); x.star={home:A.phStar(h,x,'home'),away:A.phStar(a,x,'away')}; x.starP=1; const e=A.makeLiveGame(new A.RNG(77+i*37),1500,1500,'balanced','balanced',{home:i%2===0,away:i%2===1},null,x); e.plog=true; let z,g=0;
    const tm=()=>e.ph.side==='home'?h:a; while(!(z=e.next()).done&&g++<3000){ const X=e.ph; if(z.ask){ const q=z.ask; if(p[2]==='s'&&X&&A.phOut(X)&&z.side===X.side&&/^(last2|bset|last)$/.test(q.k)){ n++; if(JSON.stringify(q).includes(X.n))f++ } e.reply(q.k==='hurt'?(p[2]==='s'&&i%4<2?'off':'on'):A.impactDefault(q)); continue }
      if(!X||!X.st)continue; if(p[0]==='h')(z.drive.ev||[]).filter(q=>q.k==='goal'&&q.side===X.side&&q.px&&!q.so).forEach(q=>{ n++; const L=A.phWith(null,()=>A.hkDressed(tm(),A.HK_GW,'sht')).map(o=>o.n), y=A.hkGoalNames(tm(),q); if(!L.includes(y.n)||y.a&&!L.includes(y.a)||y.n===X.n)f++ });
      if(p[0]==='b'&&p[2]==='s'&&p[4]==='b'&&p.startsWith('baseball')&&(z.drive.ev||[]).some(q=>q.k==='hurt'&&q.w==='down')){ n++; if(X.see[0].n!==e.drives.length)f++ } }
    if(p[0]==='s'&&e.ph&&e.ph.st==='broke'){ n++; if([].concat(...e.S[e.ph.side].on).includes(e.ph.i))f++ } }
  need(p,n,f,10) }
console.log(bad?'MISMATCH '+bad:'MATCH'); process.exit(bad?1:0);
