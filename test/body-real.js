/* The 3D men hold themselves as real ones do (26 December 2026): soccer's men against SkillCorner's open body tracking of two real matches (docs/REAL-MOVEMENT-DATA.md). Two games on their own clock, two minutes
   of picture each: every man drawn in numbers; how far his chest is off the ball when he is slow; how often he backs off with the ball near; his head never cranked to its stop; his lean and his stride at a run.
     node test/body-real.js [dist folder]     last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path'), {body}=require('../tools/measure/body-track.js');
const dist=process.argv[2]||process.env.DIST||path.join(__dirname,'..','dist'), K=1.22, D=57.29578, wr=a=>Math.atan2(Math.sin(a),Math.cos(a)), md=(a,q=0.5)=>{ a=a.slice().sort((x,y)=>x-y); return a.length?a[Math.min(a.length-1,Math.floor(q*a.length))]:NaN };
(async()=>{ const b=await chromium.launch({args:['--use-angle=metal']}); const R=(await Promise.all([['Arsenal',11],['Liverpool',12]].map(([t,s])=>body(b,dist,'soccer-coach',t,120,s,40).then(r=>r.map(x=>[t+x[0],...x.slice(1)]))))).flat(); await b.close();
  let bad=0; const ok=(n,v,a,z,real)=>{ const g=v>=a&&v<=z; if(!g)bad++; console.log((g?'  ok   ':'  FAIL ')+n+': '+(+v.toFixed(2))+' (wanted '+a+' to '+z+'; real '+real+')') };
  ok('rows with a body that is not a number',R.filter(r=>r[8]==null||r.slice(14,20).some(j=>!j||j.some(v=>v==null))).length,0,0,0); ok('rows',R.length,60000,1e9,'any');
  const Q=R.filter(r=>r[10]!=null&&r[7]!=null&&!r[12]&&r[13]===''&&r[8]!=null).map(r=>({sp:Math.hypot(r[4],r[5])/K,way:Math.abs(wr(Math.atan2(r[5],r[4])-r[6]))*D,hb:Math.abs(r[7])*D,off:Math.abs(wr(Math.atan2(r[11]-r[3],r[10]-r[2])-r[6]))*D,bd:Math.hypot(r[10]-r[2],r[11]-r[3]),le:r[8]*D}));
  const at=(a,z,f=()=>1)=>Q.filter(q=>q.sp>=a&&q.sp<z&&f(q)), sh=(a,f)=>100*a.filter(f).length/a.length;
  ok('chest off the ball, slow, degrees (middle man)',md(at(0.4,1.2).map(q=>q.off)),15,40,'22 to 30');
  ok('chest dead on the ball (within 3 degrees), slow, % of the time',sh(at(0.4,1.2),q=>q.off<3),0,15,'about 7');
  ok('backing off with the ball within 12 m, 1.2 to 3.3 m/s, % of the time',sh(at(1.2,3.3,q=>q.bd<12),q=>q.way>120),4,20,'9');
  ok('facing the way he runs, 4.5 m/s and up, % within 45 degrees',sh(at(4.5,9.5),q=>q.way<45),85,100,'97');
  ok('head turned on his chest at a run, degrees (middle man)',md(at(3.3,9.5).map(q=>q.hb)),10,28,'18');
  ok('head turned over 50 degrees at a run, % of the time',sh(at(3.3,9.5),q=>q.hb>50),0,6,'2');
  ok('lean at 3.3 to 6 m/s, degrees (middle man)',md(at(3.3,6).map(q=>q.le)),5,13,'9 to 10');
  /* the kick-off after a goal: they are in their places when the picture comes back to the pitch, and spread out from there */
  const kb=new Map(); R.forEach(r=>{ if(r[20]==='kickoff'){ const k=r[0].slice(0,4)+Math.round(r[1]*25); (kb.get(k)||kb.set(k,[]).get(k)).push(Math.hypot(r[4],r[5])) } }); const kv=[...kb.values()].flat(); ok('pictures with a kick-off after a goal in them',kv.length,100,1e9,'any');
  if(kv.length)ok('men over 7 m/s from a goal to the second touch after it, % of the time',100*kv.filter(v=>v>7).length/kv.length,0,12,'about 0 (live 42 to 49)');
  /* strides a second: how often the left ankle passes the right along the way he goes, in steady second-long pieces */
  const by=new Map(); R.forEach(r=>{ if(r[13]===''&&r[8]!=null&&r[18]&&r[18][0]!=null)(by.get(r[0])||by.set(r[0],[]).get(r[0])).push(r) }); const F=[];
  by.forEach(a=>{ for(let i=0;i+40<a.length;i+=20){ const w=a.slice(i,i+40); if(w[39][1]-w[0][1]>1.65)continue; const sp=w.map(r=>Math.hypot(r[4],r[5])/K), m=sp.reduce((x,y)=>x+y)/40; if(m<2||Math.max(...sp)-Math.min(...sp)>0.25*m||w.some(r=>Math.abs(wr(Math.atan2(r[5],r[4])-r[6]))>0.6))continue;
    const d=w.map(r=>{ const c=Math.atan2(r[5],r[4]); return (r[18][0]-r[19][0])*Math.cos(c)+(r[18][2]-r[19][2])*Math.sin(c) }), z=[]; for(let j=1;j<40;j++)if(d[j-1]<0&&d[j]>=0)z.push(j-d[j]/(d[j]-d[j-1])); if(z.length>1)F.push([m,25*(z.length-1)/(z[z.length-1]-z[0])]) } });
  for(const [a,z,x,y,r] of [[2,2.8,1.05,1.5,1.37],[2.8,3.6,1.25,1.6,1.46],[3.6,4.6,1.32,1.72,1.46],[4.6,6,1.5,1.85,1.66]])ok('strides a second at '+a+' to '+z+' m/s',md(F.filter(f=>f[0]>=a&&f[0]<z).map(f=>f[1])),x,y,r);
  console.log(bad?'MISMATCH '+bad:'MATCH') })();
