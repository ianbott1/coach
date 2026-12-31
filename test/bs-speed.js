/* Baseball goes at the speed of life (31 December 2026). Whole games played, and every ball put in play measured from the places the picture is drawn from:
   - on Normal in 3D the last pitch, the hit, the run and the throw take as long as they would (they ran 24 to 41% fast, so a 95 mph pitch crossed at 120);
   - nobody in the field runs faster than a man can (under a pop-up he went at up to 11 m/s), and no throw goes higher than a real one (one home went 24 metres up).
     DIST=<dir> node test/bs-speed.js [games 4]     last line: MATCH or MISMATCH */
const fs=require('fs'), path=require('path'); const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist')), NG=+process.argv[2]||4;
const js=fs.readFileSync(path.join(DIST,'baseball-coach-pro.html'),'utf8').split('<script>')[1].split('</script>')[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'');
global.setTimeout=()=>0; global.clearTimeout=()=>{}; const nodes={}, mk=()=>({innerHTML:'',value:'1',dataset:{},style:{},setAttribute(){},scrollIntoView(){},classList:{toggle(){},add(){},remove(){}},focus(){},setSelectionRange(){}}), node=id=>typeof id==='string'?(nodes[id]=nodes[id]||mk()):mk();
const W={storage:{get:async()=>null,set:async()=>({}),delete:async()=>({}),list:async()=>({keys:[]})},addEventListener(){},innerWidth:390,matchMedia:()=>({matches:false})}, D={getElementById:node,querySelector:node,querySelectorAll:()=>[],createElement:()=>mk(),body:{classList:{toggle(){}}},addEventListener(){}};
global.window=W; global.document=D; const ev=new Function('window','document',js+'\nreturn s=>eval(s)')(W,D);
ev(`newDynasty('Seattle',7,'T'); S.title=false; S.guide=false; hlReelOn=()=>true; fullRT=()=>0.5`);
let bad=0; const ok=(c,s)=>{ console.log((c?'  ok   ':'  FAIL ')+s); if(!c)bad++ }; const rate=[], men=[], top=[]; let old=0, now=0;
for(let g=0;g<NG;g++){ const R=ev(`(()=>{ let k=0; for(;k<12&&!live;k++)doAdvance(); let n=0; while(live&&!live.done&&n++<9000){ if(live.ask){ answerLive(live.ask.dp.opts[0][0]); continue } liveTick() } const L=live, at=HL_SPORT.park.at, dist=(a,b)=>{ a=at(a[0],a[1]); b=at(b[0],b[1]); return Math.hypot(a[0]-b[0],a[1]-b[1]) }, O={rate:[],men:[],top:[],old:0,now:0};
    L.drives.forEach(d=>{ if(!Array.isArray(d.pl)||!d.pl.length)return; HL_SPORT.bsWhen({d,from:0,to:d.pl.length,ms:1},0); const it=d._pb, w=it.wp, ms=HL_SPORT.playback(L,d,0,d.pl.length)/1000; O.old+=it.tot*0.5; O.now+=ms;
      const u=T=>{ const P=w.P; let b=1; while(b<P.length-1&&P[b][1]<T)b++; const n=P[b][1]-P[b-1][1]; return (n>0?P[b-1][0]+(P[b][0]-P[b-1][0])*(T-P[b-1][1])/n:P[b][0])/w.u*ms };
      it.P.forEach(C=>{ if(!C.G)return; const G=C.G, T=C.at+C.tc, a=T-0.35, b=T+Math.min(G.tEnd,3); O.rate.push((b-a)/(u(b)-u(a))); G.legs.forEach((l,i)=>{ if(i&&!l[5]&&!l[6]&&!G.hop)O.top.push(l[4]*167) });
        for(const i in G.fl)G.fl[i].forEach(([t0,t1,p,q,v,st])=>{ const D=dist(p,q), c=v*v/12+(st?v*v/14:0); if(D>1)O.men.push(D>=c?v:st?Math.sqrt(2*D/(1/6+1/7)):Math.sqrt(12*D)) }) }) }); live=null; reveal=null; watch=null; return O })()`); rate.push(...R.rate); men.push(...R.men); top.push(...R.top); old+=R.old; now+=R.now }
const mx=a=>a.reduce((m,v)=>Math.max(m,v),-1), slow=rate.reduce((m,v)=>Math.min(m,v),9);
ok(rate.length>NG*50&&men.length>NG*50&&top.length>NG*20,`looked at ${rate.length} times at bat, ${men.length} runs in the field and ${top.length} throws`);
ok(mx(rate)<1.03&&slow>0.9,`Normal shows the play at ${slow.toFixed(2)} to ${mx(rate).toFixed(2)} of life speed (0.9 to 1.03)`);
ok(mx(men)<9.4,`the fastest man in the field ${mx(men).toFixed(1)} m/s (9.4 at most)`); ok(mx(top)<12.5,`the highest throw ${mx(top).toFixed(1)} m (12.5 at most)`);
ok(now<old*1.2,`an inning takes ${(100*(now/old-1)).toFixed(0)}% longer than half its length (20 at most)`);
console.log(bad?'MISMATCH '+bad:'MATCH baseball goes at the speed of life'); process.exit(bad?1:0);
