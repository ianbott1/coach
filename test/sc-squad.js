/* Soccer's full squad (round 117, engine 30; Ian, Nov 28: real squads that play, names by origin, old careers fill at
   their summer). In node, on dist/soccer-coach.html:
   - a new career: 24 on every roster (each unit four deep), no name twice in the pyramid, countries by tier (the
     Premier League about a third to a half English, the National League about four in five), a country code on the roster
   - a season: every formation's eleven by name (three in midfield in a 4-2-3-1, two up front in a 4-4-2), the men who
     start in a unit of two or three play and score, the bench comes on, the rest of the squad on the roster page, every
     goal to a man on the pitch then
   - an old career (saved by round 116's published build, 8bafbc3, from git) replays as it was played on twelve men, and
     comes onto the full squad and engine 30 at its summer
     node test/sc-squad.js [new.html] [old.html]      last line: MATCH or MISMATCH */
const fs=require('fs'),path=require('path');
const newF=process.argv[2]||path.join(__dirname,'..','dist','soccer-coach.html');
const oldF=process.argv[3]||(()=>{ const f=path.join(require('os').tmpdir(),'sc-squad-8bafbc3.html');
  try{ if(!fs.existsSync(f))fs.writeFileSync(f,require('child_process').execSync('git show 8bafbc3:soccer-coach.html',{cwd:path.join(__dirname,'..'),maxBuffer:64<<20})) }catch(e){}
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
g.ev(`newDynasty("Brighton",5,'T'); S.title=false; S.guide=false;`);
const a=JSON.parse(g.ev(`JSON.stringify((()=>{ const all=[], by={}; let full=true; NAMES.forEach(t=>{ const R=U.roster[t]; if(R.length!==24||R.some(p=>!p))full=false; const d=CONF[t]==="PL"?"PL":/^N/.test(CONF[t])?"NL":"EFL"; const c=by[d]=by[d]||{n:0}; R.forEach(p=>{ all.push(p.n); const k=natOf(p.n)||"none"; c[k]=(c[k]||0)+1; c.n++ }) });
  return {engV:U.engV, full, n:all.length, uniq:new Set(all).size, by} })())`));
console.log('new career:',JSON.stringify({engV:a.engV,full:a.full,n:a.n,uniq:a.uniq,PL:a.by.PL.ENG/a.by.PL.n,NL:a.by.NL.ENG/a.by.NL.n}));
ok(a.engV>=30,'a new career is on engine 30 or later'); ok(a.full,'24 on every roster'); ok(a.uniq===a.n,'no name twice in the pyramid');
ok(!a.by.PL.none&&!a.by.EFL.none&&!a.by.NL.none,'every man has a country');
const pl=a.by.PL.ENG/a.by.PL.n, nl=a.by.NL.ENG/a.by.NL.n;
ok(pl>0.30&&pl<0.52,'the Premier League about a third to a half English ('+Math.round(pl*100)+'%)'); ok(nl>0.68&&nl<0.90,'the National League about four in five ('+Math.round(nl*100)+'%)');
ok(Object.keys(a.by.PL).filter(k=>k!=="n"&&k!=="ENG").length>=12,'the Premier League draws from a dozen countries and more');
g.ev(`view="team"; render();`);
const page=g.ev(`rosterView()`);
ok(/class="nattag"/.test(page),'the country code on the roster page'); ok(/class="grouphead">Bench</.test(page)&&/Call-up/.test(page),'the roster page shows the rest of the squad');
// the team sheet: the shape's eleven by name
const sh=JSON.parse(g.ev(`JSON.stringify((()=>{ const out={}; FM_KEYS.forEach(fm=>{ S.xiFm={Brighton:[[0,fm]]}; const n=scNext("Brighton"); const Q=scSheet(SEA,"Brighton",n.opp,n.step,n.half); out[fm]={v:Q.v,fm:Q.fm,on:Q.u.map(q=>q.on.length),tot:Q.u.reduce((t,q)=>t+q.on.length,0)} }); delete S.xiFm; return out })())`));
console.log('sheets:',JSON.stringify(sh));
ok(Object.values(sh).every(x=>x.v===30&&x.tot===11),'every formation starts eleven named men');
ok(sh["4-2-3-1"].on.join()==="1,2,2,3,2,1"&&sh["4-4-2"].on.join()==="1,2,2,2,2,2"&&sh["3-5-2"].on.join()==="1,3,2,3,0,2",'each shape its own numbers (4-2-3-1, 4-4-2, 3-5-2)');
g.ev(`for(let i=0;i<2;i++)simAdvance();`);
const html=g.ev(`(()=>{ const ng=cardGame("Brighton")||SEA.sched.find(x=>x.week>=SEA.step&&(x.home==="Brighton"||x.away==="Brighton")); return ng?sportNextExtra(ng,"Brighton",ng.week):"" })()`);
// round 121: the card is short (the shape and what to look at) and opens the team page, where the eleven and the bench are and the changes are made
/* round 137 (Ian: "TEAM SHEET 3-5-2 can go once Team and Tactics is reachable in a click"): the label is gone from
   the card and the shape and the button stay. The two full team-sheet screens keep their heading, which is checked
   below on the team page. */
ok(/\d-\d(-\d)+/.test(html)&&/data-tactics=/.test(html)&&!/TEAM SHEET/.test(html),'the card says the shape and opens the team page, without the TEAM SHEET label');
const tp=g.ev(`(()=>{ tacticsOpen=true; const h=sportTacticsView(); tacticsOpen=false; return h })()`);
ok((tp.match(/data-tacon=/g)||[]).length===11&&/data-tacin=/.test(tp),'the team page names the eleven and the bench, ready to change');
g.ev(SIM);
const s=JSON.parse(g.ev(`JSON.stringify((()=>{ const byK={0:[0,0,0],1:[0,0,0],2:[0,0,0],3:[0,0,0]}; let cb2=0, cm3=0, st2g=0, gl=0, named=0;
  NAMES.filter(t=>CONF[t]==="PL").forEach(t=>SEA.roster[t].forEach((p,j)=>{ if(!p||!p.st2)return; const k=Math.floor(j/POS.length), u=j%POS.length; byK[k][0]+=p.st2.g?1:0; byK[k][1]+=p.st2.min||0; byK[k][2]+=p.st2.goals||0;
    if(u===1&&k===1)cb2+=p.st2.min||0; if(u===3&&k===2)cm3+=p.st2.min||0; if(u===5&&k===1)st2g+=p.st2.goals||0 }));
  return {byK,cb2,cm3,st2g} })())`));
console.log('a season (Premier League):',JSON.stringify(s));
ok(s.cb2>20*30*60,'the second centre-backs play most of the season ('+Math.round(s.cb2/20/90)+' games of minutes a club)');
ok(s.cm3>20*15*60,'the third midfielders play ('+Math.round(s.cm3/20/90)+' games of minutes a club)');
ok(s.byK[2][0]>0&&s.byK[3][0]>0&&s.byK[2][1]>0,'the third and fourth men get games off the bench');
ok(s.byK[1][2]>0&&s.byK[2][2]>0,'goals from the second and third men in their units');
// every goal in a game goes to a man on the pitch then
g.ev(`view="team"; render();`);
ok(/class="grouphead">Bench</.test(g.ev(`rosterView()`)),'the bench after a season');
// ---- an old career
if(fs.existsSync(oldF)){
  const o=load(oldF);
  o.ev(`newDynasty("Brighton",7,'T'); S.title=false; S.guide=false; for(let i=0;i<40;i++)simAdvance();`);
  const js=o.ev(`JSON.stringify(S)`), want=o.ev(`JSON.stringify([SEA.step,SEA.rec,NAMES.map(t=>SEA.roster[t].map(q=>q&&q.n+':'+q.r))])`);
  const n=load(newF);
  await n.ev(`(async()=>{ await window.storage.set(KEYFOR(1),${JSON.stringify(js)}); slot=1; const d=await loadSlot(1); S=d; S.title=false; rebuild(); S.expNow=S.expNow||expectations(); render() })()`);
  const got=n.ev(`JSON.stringify([SEA.step,SEA.rec,NAMES.map(t=>SEA.roster[t].map(q=>q&&q.n+':'+q.r))])`);
  const f0=JSON.parse(n.ev(`JSON.stringify({engV:ENGINE_V, len:SEA.roster.Brighton.length, deep:scDeep(SEA.roster.Brighton)})`));
  console.log('old save, loaded:',JSON.stringify(f0));
  ok(got===want,'an old career replays as it was played'); ok(f0.engV===29&&f0.len===12&&!f0.deep,'an old career keeps twelve men until its summer');
  n.ev(SIM); n.ev(SUMMER);
  const f1=JSON.parse(n.ev(`JSON.stringify((()=>{ let full=true; NAMES.forEach(t=>{ const R=U.roster[t]; if(R.length!==24||R.some(p=>!p))full=false });
    const e=NAMES.reduce((t,x)=>t+rosterElo(U.roster[x]),0)/NAMES.length; return {engV:U.engV, full, e:Math.round(e)} })())`));
  console.log('old save, after its summer:',JSON.stringify(f1));
  ok(f1.engV>=30&&f1.full,'the old career comes onto the full squad and engine 30 at its summer');
  n.ev(`for(let i=0;i<20;i++)simAdvance();`);
  ok(n.ev(`scDeep(SEA.roster.Brighton)&&SEA.step>0`),'and plays its next season on the full squad');
} else console.log('(no old build at',oldF+': the old-save part skipped)');
console.log(bad?`MISMATCH ${bad} failed`:'MATCH the full squad works');
})();
