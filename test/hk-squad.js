/* Hockey's full squad (round 115, engine 28; Ian, Nov 28: real squads that play, names by origin, old careers fill at
   their summer). In node, on dist/hockey-coach-pro.html:
   - a new career: 24 on every roster (four lines, four each side of the pairs, four goalies), no name twice in the
     league, countries in about the NHL's mix (Canada, the United States, Sweden...), a country code on the roster page
   - a season (statsum.js checks every goal goes to a man): the third and fourth lines and the third pair score and play,
     the lines view shows four lines and three pairs, the roster page the rest of the squad
   - an old career (saved by round 114's published build, 77d1f04, from git) replays as it was played on twelve men,
     and comes onto the full squad and engine 28 at its summer
     node test/hk-squad.js [new.html] [old.html]      last line: MATCH or MISMATCH */
const fs=require('fs'),path=require('path');
const newF=process.argv[2]||path.join(__dirname,'..','dist','hockey-coach-pro.html');
const oldF=process.argv[3]||(()=>{ const f=path.join(require('os').tmpdir(),'hk-squad-77d1f04.html');
  try{ if(!fs.existsSync(f))fs.writeFileSync(f,require('child_process').execSync('git show 77d1f04:hockey-coach-pro.html',{cwd:path.join(__dirname,'..'),maxBuffer:64<<20})) }catch(e){}
  return f })();
function load(file){
  const js=fs.readFileSync(file,'utf8').split('<script>')[1].split('</script>')[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'');
  const mem={}; global.setTimeout=()=>0; global.clearTimeout=()=>{};
  const win={storage:{get:async k=>mem[k]!==undefined?{key:k,value:mem[k]}:null,set:async(k,v)=>{mem[k]=v;return{}},delete:async k=>{delete mem[k];return{}},list:async()=>({keys:Object.keys(mem)})},addEventListener:()=>{},innerWidth:390,matchMedia:()=>({matches:false})};
  const nodes={}; const mk=()=>({innerHTML:'',onclick:null,oninput:null,value:'1',dataset:{},setAttribute(){},scrollIntoView(){},classList:{toggle(){},add(){},remove(){}},focus(){},setSelectionRange(){}});
  const node=id=>(typeof id==='string'?(nodes[id]=nodes[id]||mk()):mk());
  const doc={getElementById:node,querySelector:node,querySelectorAll:()=>[],createElement:()=>mk(),body:{classList:{toggle(){}}},addEventListener(){}};
  global.window=win; global.document=doc;
  const g=new Function('window','document',js+`; return {ev:s=>eval(s)}`)(win,doc); g.nodes=nodes; return g }
let bad=0; const ok=(c,m)=>{ if(!c){bad++;console.log('  FAIL',m)} else console.log('  ok  ',m) };
const SIM=`(()=>{ let n=0; while(SEA.phase!=="done"&&n++<3000)simAdvance() })()`;
const SUMMER=`(()=>{ openOffseason(); for(let c=0;c<6&&S.off;c++){ if(S.off.act&&S.off.act.userOpen&&S.off.move===null)S.off.move=S.myTeam; commitOffseason() } })()`;
(async()=>{
const g=load(newF);
g.ev(`newDynasty("Toronto",5,'T'); S.title=false; S.guide=false;`);
const a=JSON.parse(g.ev(`JSON.stringify((()=>{ const all=[], c={}; let full=true; NAMES.forEach(t=>{ const R=U.roster[t]; if(R.length!==24||R.some(p=>!p))full=false; R.forEach(p=>{ all.push(p.n); const k=natOf(p.n)||"none"; c[k]=(c[k]||0)+1 }) });
  return {engV:U.engV, full, n:all.length, uniq:new Set(all).size, c} })())`));
console.log('new career:',JSON.stringify(a));
ok(a.engV>=28,'a new career is on engine 28 or later'); ok(a.full,'24 on every roster'); ok(a.uniq===a.n,'no name twice in the league');
const sh=k=>(a.c[k]||0)/a.n;
ok(!a.c.none,'every man has a country'); ok(sh('CAN')>0.34&&sh('CAN')<0.50,'Canada about 42% ('+Math.round(sh('CAN')*100)+'%)'); ok(sh('USA')>0.20&&sh('USA')<0.34,'the United States about 28% ('+Math.round(sh('USA')*100)+'%)');
ok(sh('SWE')>0.05&&sh('SWE')<0.15,'Sweden about 10% ('+Math.round(sh('SWE')*100)+'%)'); ok((a.c.RUS||0)+(a.c.FIN||0)+(a.c.CZE||0)>a.n*0.08,'Russia, Finland and Czechia between them');
g.ev(`view="team"; render();`);
const page=g.ev(`rosterView()`);
ok(/class="nattag"/.test(page),'the country code on the roster page'); ok(/class="grouphead">Bench</.test(page)&&/Fourth line/.test(page)&&/Third pair/.test(page),'the roster page shows the rest of the squad');
ok(/Line 4 \(/.test(page)&&/Pair 3 \(/.test(page),'the lines view shows four lines and three pairs');
g.ev(SIM);
const s=JSON.parse(g.ev(`JSON.stringify((()=>{ const by={0:0,1:0,2:0,3:0}, gp={0:0,1:0,2:0,3:0}, dpair3=[0,0];
  NAMES.forEach(t=>SEA.roster[t].forEach((p,j)=>{ if(!p||!p.st2||p.p==="G")return; const k=Math.floor(j/POS.length); if(j%POS.length<3){ by[k]+=p.st2.goals||0; gp[k]+=p.st2.g?1:0 } else if(k===2){ dpair3[0]+=p.st2.pts||0; dpair3[1]+=p.st2.g?1:0 } }));
  return {by, gp, dpair3} })())`));
console.log('a season:',JSON.stringify(s));
ok(s.by[2]>0&&s.by[3]>0&&s.by[3]<s.by[2]&&s.by[2]<s.by[1]&&s.by[1]<s.by[0],'goals by line, first to fourth: '+[0,1,2,3].map(k=>s.by[k]).join(', '));
ok(s.gp[3]>=80,'the fourth-line forwards played ('+s.gp[3]+' of 96)'); ok(s.dpair3[0]>0&&s.dpair3[1]>=50,'the third pair played and scored');
// ---- an old career
if(fs.existsSync(oldF)){
  const o=load(oldF);
  o.ev(`newDynasty("Toronto",7,'T'); S.title=false; S.guide=false; for(let i=0;i<40;i++)simAdvance();`);
  const js=o.ev(`JSON.stringify(S)`), want=o.ev(`JSON.stringify([SEA.step,SEA.rec,NAMES.map(t=>SEA.roster[t].map(q=>q&&q.n+':'+q.r))])`);
  const n=load(newF);
  await n.ev(`(async()=>{ await window.storage.set(KEYFOR(1),${JSON.stringify(js)}); slot=1; const d=await loadSlot(1); S=d; S.title=false; rebuild(); S.expNow=S.expNow||expectations(); render() })()`);
  const got=n.ev(`JSON.stringify([SEA.step,SEA.rec,NAMES.map(t=>SEA.roster[t].map(q=>q&&q.n+':'+q.r))])`);
  const f0=JSON.parse(n.ev(`JSON.stringify({engV:ENGINE_V, len:SEA.roster.Toronto.length, deep:hkDeep(SEA.roster.Toronto)})`));
  console.log('old save, loaded:',JSON.stringify(f0));
  ok(got===want,'an old career replays as it was played'); ok(f0.engV===27&&f0.len===12&&!f0.deep,'an old career keeps twelve men until its summer');
  n.ev(SIM); n.ev(SUMMER);
  const f1=JSON.parse(n.ev(`JSON.stringify((()=>{ let full=true; NAMES.forEach(t=>{ const R=U.roster[t]; if(R.length!==24||R.some(p=>!p))full=false });
    const pays=NAMES.map(t=>payroll(U.roster[t])).sort((x,y)=>x-y); return {engV:U.engV, full, med:Math.round(pays[16]), over:pays.filter(x=>x>LEAGUE.cap+0.05).length} })())`));
  console.log('old save, after its summer:',JSON.stringify(f1));
  ok(f1.engV>=28&&f1.full,'the old career comes onto the full squad and engine 28 at its summer'); ok(f1.over===0,'nobody over the cap after it');
  n.ev(`for(let i=0;i<20;i++)simAdvance();`);
  ok(n.ev(`hkDeep(SEA.roster.Toronto)&&SEA.step>0`),'and plays its next season on the full squad');
} else console.log('(no old build at',oldF+': the old-save part skipped)');
console.log(bad?`MISMATCH ${bad} failed`:'MATCH the full squad works');
})();
