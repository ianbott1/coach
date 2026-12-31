/* Each club's park is its own (71_parks.js): the fence stands where its data says, a ball that was a home run goes over it and nothing else does, and no result moves with it.
     DIST=<dir> node test/bs-parks.js */
const fs=require('fs'), path=require('path'); const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
const src=fs.readFileSync(path.join(__dirname,'golden.js'),'utf8'); let js=fs.readFileSync(path.join(DIST,'baseball-coach-pro.html'),'utf8').split('<script>')[1].split('</script>')[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'');
global.setTimeout=()=>0; global.clearTimeout=()=>{}; const nodes={}, mk=()=>({innerHTML:'',value:'1',dataset:{},style:{},setAttribute(){},scrollIntoView(){},classList:{toggle(){},add(){},remove(){}},focus(){},setSelectionRange(){}}), node=id=>typeof id==='string'?(nodes[id]=nodes[id]||mk()):mk();
const W={storage:{get:async()=>null,set:async()=>({}),delete:async()=>({}),list:async()=>({keys:[]})},addEventListener(){},innerWidth:390,matchMedia:()=>({matches:false})}, D={getElementById:node,querySelector:node,querySelectorAll:()=>[],createElement:()=>mk(),body:{classList:{toggle(){}}},addEventListener(){}};
global.window=W; global.document=D; const ev=new Function('window','document',js+'\nreturn s=>eval(s)')(W,D);
let bad=0; const N={}, ok=(g,c,m)=>{ N[g]=(N[g]||0)+1; if(!c){ bad++; if(bad<25)console.log('  FAIL',g,m) } };
if(ev('typeof BS_PARKS')==='undefined'){ console.log('no parks in this build'); console.log('MISMATCH'); process.exit(1) }
ev('newDynasty("Boston",5,"T")'); const names=ev('NAMES'), P=ev('BS_PARKS');
names.forEach(t=>ok('every club has one',!!P[t],t)); ok('no strays',Object.keys(P).length===names.length,Object.keys(P).length);
names.forEach((t,ti)=>{ const r=ev(`(()=>{ const away=NAMES[${(ti+7)%30}], g={home:${JSON.stringify(t)},away}, o=live; watch=null; live={g,drives:[]}; const T=bsPark(), F=BS_PARKS[g.home].f, out={d:[],hr:[],map:0,seat:0,x:[]};
    F.forEach(q=>out.d.push([q[1],bsWall(q[0]/45*BSP.L)/0.3048]));
    for(let i=0;i<=60;i++){ const a=-0.8+1.6*i/60; for(const r of [30,60,95,bsWall(a)-1,bsWall(a)+5]){ const p=HL_SPORT.park.at(...HL_SPORT.park.pt(Math.sin(a)*r,Math.cos(a)*r)); out.map=Math.max(out.map,Math.hypot(p[0]-Math.sin(a)*r,p[1]-Math.cos(a)*r)) } if(bsSeats(a)<bsWall(a)+1.5)out.seat++; const m=bsMapR(a); if(0.9-Math.cos(a)*m/103.5<0.012)out.seat+=100 }
    const R=SEA.roster[g.home], pl=[]; for(let k=0;k<260;k++){ const o=k%13<6?"hr":k%13<9?"s2":k%13<10?"s3":"out", p=R[k%9]; pl.push({t:"pa",s:0,nm:p.n,o,runs:o==="hr"?1:0,outs:o==="out"?1:0,out0:0,h:k%9,a:k%7,p:SEA.roster[away][9].n,pre:[null,null,null],post:o==="s2"?[null,p.n,null]:o==="s3"?[null,null,p.n]:[null,null,null]}) }
    const d={seg:2,pl}; live.drives=[d]; HL_SPORT.geoms(d).forEach(C=>{ const q=C.q, G=C.G; if(q.o==="hr"&&!G.itp){ const F1=G.legs[0][6], L=G.legs[0][3], p=HL_SPORT.park.at(L[0],L[1]), a=Math.atan2(p[0],p[1]), w=bsWall(a); let i=0; while(i<F1.X.length-1&&F1.X[i]<w)i++; out.hr.push([a,w,F1.X[i]>=w?F1.Y[i]-bsWallH(a):-9,Math.hypot(p[0],p[1]),G.ft,bsBats(q.nm)]) } else if(q.o!=="hr"&&!G.hop)G.legs.forEach(l=>{ const p=HL_SPORT.park.at(l[3][0],l[3][1]), a=Math.atan2(p[0],p[1]), r=Math.hypot(p[0],p[1]); if(Math.abs(a)<0.8)out.x.push(r-bsWall(a)) }) });
    live=o; return out })()`);
  r.d.forEach(([a,b])=>ok('the fence is where it should be',Math.abs(a-b)<4,t+' '+a+' '+b.toFixed(1))); ok('the map and the ground agree',r.map<0.02,t+' '+r.map); ok('seats behind the fence, fence on the map',r.seat===0,t+' '+r.seat);
  r.hr.forEach(q=>{ ok('home runs clear the fence',q[2]>0&&q[3]>q[1],t+' '+q.map(v=>v.toFixed?v.toFixed(2):v)); }); r.x.forEach(v=>ok('nothing else does',v<0.6,t+' '+v.toFixed(2)));
  if(process.env.V)console.log(t.padEnd(18),'hr',r.hr.length,'mean ft',Math.round(r.hr.reduce((s,q)=>s+q[4],0)/r.hr.length),'max',Math.max(...r.hr.map(q=>q[4])),'L right',r.hr.filter(q=>q[5]==='L'&&q[0]>0).length+'/'+r.hr.filter(q=>q[5]==='L').length,'R left',r.hr.filter(q=>q[5]==='R'&&q[0]<0).length+'/'+r.hr.filter(q=>q[5]==='R').length) });
Object.entries(N).forEach(([k,v])=>console.log(' ',k,v)); if(Object.values(N).some(v=>!v)||Object.keys(N).length<7)bad++;
console.log(bad?'MISMATCH '+bad:'MATCH'); process.exit(bad?1:0);
