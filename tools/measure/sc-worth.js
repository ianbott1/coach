/* soccer: each attribute's worth per point through the rosters (the real path: team sheets, shapes, the chains).
   Two copies of one club, every man flat (each attribute his rating); one side leans every man +D in key k, the rest
   down (rating held); league points a game against a rating point's. node worth.js file N keys(comma) [D]
   Prints, per key: worth per point / (SC12.a rating points) — engine 42 should read ~1 for its eight. */
const {load}=require(require('path').join(__dirname,'..','..','test','harness.js'));
const F=process.argv[2], N=+process.argv[3]||20000, KEYS=(process.argv[4]||'').split(',').filter(Boolean), Dz=+(process.argv[5]||2);
const A=load({file:F,expose:['SEA','newDynasty','makeLiveGame','RNG','gameCtx','ATTRS','attrGrp','attrKeys','attrScale','ATTR_SPREAD','R_SLOPE','POS','ENGINE_V','SC12','LEAGUE','scShapeOf']});
A.newDynasty('Arsenal',7,'T'); const H='Arsenal', W='Chelsea', S=A.SEA;
const sd=A.attrScale().s*A.ATTR_SPREAD, D=Dz*sd;
const flat=R=>R.map(p=>{ if(!p)return p; const g=A.attrGrp(p), K=A.attrKeys(g); return Object.assign({},p,{at:K.map(()=>p.r),ar:p.r}) });
const base=flat(S.roster[H]);
const lean=(R,k,d)=>R.map(p=>{ if(!p)return p; const g=A.attrGrp(p), K=A.attrKeys(g), Wt=A.ATTRS.w[g], j=K.indexOf(k); if(j<0||!Wt[k])return p;
  const down=process.env.COMP?d*Wt[k]/(1-Wt[k]):0; return Object.assign({},p,{at:p.at.map((v,q)=>q===j?v+d:v-down)}) });
const shift=(R,x)=>R.map(p=>p?Object.assign({},p,{r:p.r+x,ar:p.r+x,at:p.at.map(v=>v+x)}):p);
const tal=S.talent; if(tal&&tal.inj){ tal.inj[H]=[]; tal.inj[W]=[] }
function pts(RH,n,seed0,eloX){ eloX=eloX||0; S.roster[H]=RH; S.roster[W]=base.map(p=>p&&Object.assign({},p,{at:p.at.slice()})); let m=0;
  for(let i=0;i<n;i++){ const home=i%2===0, th=home?H:W, ta=home?W:H; const ctx=A.gameCtx(th,ta,S.year,i%38,S);
    const e=A.makeLiveGame(new A.RNG(seed0+i*7919),1500+(home?eloX:0),1500+(home?0:eloX),'balanced','balanced',{home:false,away:false},false,ctx); let x,k=0; while(!(x=e.next()).done&&k++<5000){ if(x.ask)e.reply(x.ask.opts[x.ask.opts.length-1][0]) }
    const g1=home?x.h:x.a, g2=home?x.a:x.h; m+=g1>g2?3:g1===g2?1:0 } return m/n }
const t0=Date.now();
const rp=(pts(base,N,11,A.R_SLOPE*4)-pts(base,N,11,-A.R_SLOPE*4))/8;
const out=[`engine ${A.ENGINE_V} N ${N} a rating point ${rp.toFixed(4)} league points a game (SC12.a ${A.SC12.a})`];
KEYS.forEach(k=>{ const Rp=lean(base,k,D), Rm=lean(base,k,-D), Sp=A.scShapeOf(Rp,null), Sm=A.scShapeOf(Rm,null), dT=Object.keys(Sp).reduce((t,q)=>t+Sp[q]-Sm[q],0);
  const v=(pts(Rp,N,23)-pts(Rm,N,23)); out.push(`${k} ${dT?(v/dT/rp/A.SC12.a).toFixed(2):'-'} per point of the team's term (its term moved ${dT.toFixed(2)}; ${(v/2).toFixed(4)} league points a game each way)`) });
console.log(out.join('\n')+`\n${((Date.now()-t0)/1000).toFixed(0)}s`);
