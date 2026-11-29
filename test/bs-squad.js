/* Baseball's bullpen made real (round 118, engine 31; Ian, Nov 29: "Six real relievers"). In node, on
   dist/baseball-coach-pro.html:
   - a new career: every club's six relievers are its own men (a second set-up man, a left-handed specialist, three
     middle men, a mop-up man), no name twice in the league with the roster's, countries in about MLB's mix (the United
     States about 72%, the Dominican Republic about 10%, Venezuela about 7%), a country code on the roster
   - a season: the six pitch by name (the busiest about 60-85 games, as MLB's busiest), the bullpen card shows their ages
     and contracts, the league's runs where they were
   - the summer: a year older, careers banked, contracts kept or let go, the places filled, the roles in order
   - an old career (saved by round 117's build, from git) replays as it was played with the invented arms, and its six
     become its own men at the summer that starts its engine 31 season
     node test/bs-squad.js [new.html] [old.html]      last line: MATCH or MISMATCH */
const fs=require('fs'),path=require('path');
const newF=process.argv[2]||path.join(__dirname,'..','dist','baseball-coach-pro.html');
const oldF=process.argv[3]||(()=>{ const f=path.join(require('os').tmpdir(),'bs-squad-r117.html');
  try{ if(!fs.existsSync(f))fs.writeFileSync(f,require('child_process').execSync('git show '+(process.env.OLDREV||'r117')+':baseball-coach-pro.html',{cwd:path.join(__dirname,'..'),maxBuffer:64<<20})) }catch(e){}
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
const SIM=`(()=>{ let n=0; while(SEA.phase!=="done"&&n++<5000)simAdvance() })()`;
const SUMMER=`(()=>{ openOffseason(); for(let c=0;c<6&&S.off;c++){ if(S.off.act&&S.off.act.userOpen&&S.off.move===null)S.off.move=S.myTeam; commitOffseason() } })()`;
(async()=>{
const g=load(newF);
g.ev(`newDynasty("Seattle",5,'T'); S.title=false; S.guide=false;`);
const a=JSON.parse(g.ev(`JSON.stringify((()=>{ const all=[], c={}; let six=true, lefty=0, roles=true; NAMES.forEach(t=>{ const P=U.pen&&U.pen[t]; if(!P||P.length!==6||P.some(p=>!p))six=false;
    else { if(P.join&&P.map(p=>p.role).sort().join()!=="lefty,mid,mid,mid,mop,su2")roles=false; if(P.some(p=>p.role==="lefty"&&bsThrows(p.n)==="L"))lefty++; P.forEach(p=>all.push(p.n)) }
    U.roster[t].forEach(p=>{ if(!p)return; all.push(p.n); const k=natOf(p.n)||"none"; c[k]=(c[k]||0)+1 }) });
  const n=Object.values(c).reduce((x,y)=>x+y,0); return {engV:U.engV, six, roles, lefty, n:all.length, uniq:new Set(all).size, c, nr:n} })())`));
console.log('new career:',JSON.stringify({engV:a.engV,six:a.six,roles:a.roles,lefty:a.lefty,n:a.n,uniq:a.uniq}));
ok(a.engV>=31,'a new career is on engine 31 or later'); ok(a.six,'every club has six relievers of its own'); ok(a.roles,'in their roles: a second set-up man, a lefty, three middle men, a mop-up man');
ok(a.lefty===30,'every club\'s lefty specialist throws left ('+a.lefty+' of 30)'); ok(a.uniq===a.n,'no name twice in the league, the bullpens with the rosters');
const sh=k=>(a.c[k]||0)/a.nr; ok(!a.c.none,'every man has a country');
ok(sh('USA')>0.62&&sh('USA')<0.82,'the United States about 72% ('+Math.round(sh('USA')*100)+'%)'); ok(sh('DOM')>0.05&&sh('DOM')<0.16,'the Dominican Republic about 10% ('+Math.round(sh('DOM')*100)+'%)');
ok(sh('VEN')>0.03&&sh('VEN')<0.12,'Venezuela about 7% ('+Math.round(sh('VEN')*100)+'%)');
g.ev(SIM);
const s=JSON.parse(g.ev(`JSON.stringify((()=>{ const busy=[], own=[]; let runs=0,G=0; NAMES.forEach(t=>{ const R=bsRelief(t), P=U.pen[t].map(p=>p.n); P.forEach(n=>{ own.push(R[n]?R[n].g:0) }); busy.push(Math.max(...P.map(n=>R[n]?R[n].g:0))) });
  SEA.weeks.slice(0,LEAGUE.weeks).forEach(W=>W.games.forEach(x=>{ if(x.hp==null)return; G++; runs+=x.hp+x.ap }));
  return {busyMax:Math.max(...busy), busyMed:busy.sort((x,y)=>x-y)[15], idle:own.filter(x=>x<10).length, runs:runs/G/2} })())`));
console.log('a season:',JSON.stringify(s));
ok(s.busyMed>=55&&s.busyMax<=95,'the busiest of each club\'s six: median '+s.busyMed+' games, most '+s.busyMax+' (MLB\'s busiest about 80)');
ok(s.idle<=20,'nearly every man pitches ('+s.idle+' of 180 under ten games)');
ok(s.runs>4.0&&s.runs<4.8,'runs a side '+s.runs.toFixed(2)+' (4.39 in 2024)');
g.ev(`view="team"; render();`);
const page=g.ev(`rosterView()`);
ok(/Bullpen today/.test(page)&&/a year, \d year/.test(page),'the bullpen card shows the six with their ages and contracts');
ok(/class="nattag"/.test(page),'the country code on the roster page');
const before=JSON.parse(g.ev(`JSON.stringify(U.pen.Seattle.map(p=>({n:p.n,age:p.age})))`));
g.ev(SUMMER);
const f=JSON.parse(g.ev(`JSON.stringify((()=>{ const P=U.pen.Seattle; let six=true; NAMES.forEach(t=>{ if(!U.pen[t]||U.pen[t].length!==6)six=false }); const R=S.lastNbaRep&&S.lastNbaRep.rep;
  return {year:U.year, six, pen:P.map(p=>({n:p.n,age:p.age,g:p.car?p.car.g:0,role:p.role})), out:R&&R.penOut?Object.values(R.penOut).reduce((x,y)=>x+y.length,0):-1, inn:R&&R.penIn?Object.values(R.penIn).reduce((x,y)=>x+y.length,0):-1} })())`));
console.log('the summer:',JSON.stringify({six:f.six,out:f.out,inn:f.inn,pen:f.pen.map(p=>p.n+'/'+p.age+'/'+p.g)}));
const kept=f.pen.filter(p=>before.some(b=>b.n===p.n));
ok(f.six,'six in every bullpen after the summer'); ok(kept.length>=2&&kept.every(p=>before.find(b=>b.n===p.n).age+1===p.age),'the men kept are a year older ('+kept.length+' kept)');
ok(kept.some(p=>p.g>0),'their season is banked in their careers'); ok(f.out>0&&f.out===f.inn,'men let go and retired, the places filled ('+f.out+' out, '+f.inn+' in)');
// ---- an old career
if(fs.existsSync(oldF)){
  const o=load(oldF);
  o.ev(`newDynasty("Seattle",7,'T'); S.title=false; S.guide=false; for(let i=0;i<60;i++)simAdvance();`);
  const js=o.ev(`JSON.stringify(S)`), want=o.ev(`JSON.stringify([SEA.step,SEA.rec,NAMES.map(t=>SEA.roster[t].map(q=>q&&q.n+':'+q.r))])`);
  const n=load(newF);
  await n.ev(`(async()=>{ await window.storage.set(KEYFOR(1),${JSON.stringify(js)}); slot=1; const d=await loadSlot(1); S=d; S.title=false; rebuild(); S.expNow=S.expNow||expectations(); render() })()`);
  const got=n.ev(`JSON.stringify([SEA.step,SEA.rec,NAMES.map(t=>SEA.roster[t].map(q=>q&&q.n+':'+q.r))])`);
  const f0=JSON.parse(n.ev(`JSON.stringify({engV:ENGINE_V, pen:!!U.pen, own:!!bsPenOf("Seattle")})`));
  console.log('old save, loaded:',JSON.stringify(f0));
  ok(got===want,'an old career replays as it was played'); ok(f0.engV<31&&!f0.pen&&!f0.own,'an old career keeps its invented arms until its summer');
  n.ev(SIM); n.ev(SUMMER);
  const f1=JSON.parse(n.ev(`JSON.stringify((()=>{ let six=true; NAMES.forEach(t=>{ if(!U.pen||!U.pen[t]||U.pen[t].length!==6)six=false }); return {engV:U.engV, six} })())`));
  console.log('old save, after its summer:',JSON.stringify(f1));
  ok(f1.engV>=31&&f1.six,'the old career has its own six and engine 31 from its summer');
  n.ev(`for(let i=0;i<20;i++)simAdvance();`);
  ok(n.ev(`!!bsPenOf("Seattle")&&SEA.step>0&&Object.keys(bsRelief("Seattle")).some(nm=>U.pen.Seattle.some(p=>p.n===nm))`),'and its six pitch its next season');
} else console.log('(no old build at',oldF+': the old-save part skipped)');
console.log(bad?`MISMATCH ${bad} failed`:'MATCH the bullpen is the club\'s own');
})();
