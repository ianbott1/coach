/* Every head coach and assistant has a 3D photograph, wherever you meet him (31 December 2026, Ian): on another club's
   page, in the list under Coaches and on his own page; and a tap on his name opens that page. A tie, a shirt and trousers
   can be chosen, and the photograph changes with each.
     DIST=dist node test/coach-photos.js [page team ...]        last line: MATCH or MISMATCH. About a minute for two. */
const {chromium}=require('playwright'),path=require('path');const D=path.resolve(process.env.DIST||path.join(__dirname,'..','dist')),A=process.argv.slice(2);
const G=A.length?[[A[0],A[1]]]:[['hockey-coach-pro','Boston'],['football-coach','Duke']];let bad=0,n=0;const ok=(c,m)=>{n++;console.log((c?'  ok   ':'  FAIL ')+m);if(!c)bad++};
async function game(b,pg,team){const p=await b.newPage({viewport:{width:390,height:844}}),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+path.join(D,pg+'.html')+'?3d=soft');
 const r=await p.evaluate(async t=>{const W=ms=>new Promise(r=>setTimeout(r,ms)),o={};newDynasty(t,5,'T');S.title=false;S.guide=false;render();
  const other=NAMES.find(x=>x!==S.myTeam&&U.coach[x]),nm=U.coach[other].n,until=async(f,s)=>{for(let i=0;i<s*4;i++){if(f())return true;await W(250)}return f()};
  const shots=()=>[...document.querySelectorAll('main img, #app img')].filter(i=>/^(data:image|blob:)/.test(i.src)&&i.getBoundingClientRect().width>20).length;
  openTeam(other);await until(()=>shots()>=3,25);o.team=shots();const link=document.querySelector('[data-coach]');o.link=!!link;
  if(link){link.click();await until(()=>shots()>=1,15);const a=document.getElementById('app')||document.body;o.own=a.textContent.toUpperCase().includes(nm.toUpperCase())&&view==='dyn'&&dynTab==='coaches';o.card=shots()}
  dynCoach=null;dynTeam=null;view='dyn';dynTab='coaches';render();const rows=document.querySelectorAll('[data-coach]').length;o.rows=rows;await until(()=>shots()>=Math.min(rows,12),40);o.list=shots();
  const base=Object.assign({},youDef('zz','hockey'),{c:'suit',cc:'navy',h:0}),pic=async v=>{let u=null;await until(()=>u=youShot(Object.assign({},base,v),'#1F47A8'),8);return u};
  const P=[];for(const v of [{},{tc:'pink'},{sc:'sky'},{c:'shirt',cc:'white',tc:'green'}])P.push(await pic(v));o.pics=P.filter(Boolean).length;o.diff=new Set(P).size;o.opts=YOU_O?['tc','sc','pc'].filter(k=>YOU_O.some(x=>x.k===k)).length:0;return o},team).catch(e=>({err:e.message}));await p.close();
 console.log(pg,JSON.stringify(r));ok(r.team>=3,`${pg}: another club's page shows its head coach and assistants (${r.team})`);ok(r.own&&r.card>=1,`${pg}: his name opens his page, with his photograph (${r.own}, ${r.card})`);
 ok(r.rows>=20&&r.list>=12,`${pg}: the Coaches list has photographs (${r.list} of ${r.rows} rows, 12 waited for)`);ok(r.pics===4&&r.diff===4&&r.opts===3,`${pg}: tie, shirt and trousers can be chosen and show (${r.opts} choices, ${r.diff} of ${r.pics} pictures differ)`);ok(!r.err&&!errs.length,`${pg}: no errors ${r.err||errs[0]||''}`)}
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});await Promise.all(G.map(g=>game(b,...g)));await b.close();console.log(bad?`MISMATCH ${bad} of ${n}`:`MATCH ${n}`);process.exit(bad?1:0)})()
