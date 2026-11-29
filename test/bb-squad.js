/* Basketball's full squads (round 116, engine 29; Ian, Nov 28: real squads that play, names by origin, old careers
   fill at their summer). In node, for the pros and college:
   - a new career: fifteen on every roster, no full name twice on a roster, countries in about the league's mix (the
     NBA about three in four American; Division I about five in six), a country code on the roster page, the end of the
     bench on it
   - a season: the third man at each spot plays (minutes and points), less than the backup
   - an old career (saved by round 115's build, dc4c993, from git) replays as it was played and comes onto fifteen and
     engine 29 at its summer, nobody missing
     node test/bb-squad.js [nba|ncaab]      last line: MATCH or MISMATCH */
const fs=require('fs'),path=require('path'),os=require('os');
const LGS=process.argv[2]?[process.argv[2]]:['nba','ncaab'], FILE={nba:'basketball-coach-pro.html',ncaab:'basketball-coach.html'};
const oldOf=f=>{ const o=path.join(os.tmpdir(),'bb-squad-dc4c993-'+f); try{ if(!fs.existsSync(o))fs.writeFileSync(o,require('child_process').execSync('git show dc4c993:'+f,{cwd:path.join(__dirname,'..'),maxBuffer:64<<20})) }catch(e){} return o };
function load(file){
  const js=fs.readFileSync(file,'utf8').split('<script>')[1].split('</script>')[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'');
  const mem={}; global.setTimeout=()=>0; global.clearTimeout=()=>{};
  const win={storage:{get:async k=>mem[k]!==undefined?{key:k,value:mem[k]}:null,set:async(k,v)=>{mem[k]=v;return{}},delete:async k=>{delete mem[k];return{}},list:async()=>({keys:Object.keys(mem)})},addEventListener:()=>{},innerWidth:390,matchMedia:()=>({matches:false})};
  const nodes={}; const mk=()=>({innerHTML:'',onclick:null,oninput:null,value:'1',dataset:{},setAttribute(){},scrollIntoView(){},classList:{toggle(){},add(){},remove(){}},focus(){},setSelectionRange(){}});
  const node=id=>(typeof id==='string'?(nodes[id]=nodes[id]||mk()):mk());
  const doc={getElementById:node,querySelector:node,querySelectorAll:()=>[],createElement:()=>mk(),body:{classList:{toggle(){}}},addEventListener(){}};
  global.window=win; global.document=doc;
  return new Function('window','document',js+`; return {ev:s=>eval(s)}`)(win,doc) }
let bad=0; const ok=(c,m)=>{ if(!c){bad++;console.log('  FAIL',m)} else console.log('  ok  ',m) };
const SIM=`(()=>{ let n=0; while(SEA.phase!=="done"&&n++<5000)simAdvance() })()`;
const SUMMER=`(()=>{ openOffseason(); for(let c=0;c<8&&S.off;c++){ if(S.off.act&&S.off.act.userOpen&&S.off.move===null)S.off.move=S.myTeam; commitOffseason() } })()`;
(async()=>{ for(const lg of LGS){ const F=path.join(__dirname,'..','dist',FILE[lg]); console.log('== '+lg);
  const g=load(F); g.ev(`newDynasty(NAMES[0],5,'T'); S.title=false; S.guide=false;`);
  const a=JSON.parse(g.ev(`JSON.stringify((()=>{ let full=true, dupR=0; const c={}; let n=0; NAMES.forEach(t=>{ const R=U.roster[t]; if(R.length!==15||R.some(p=>!p))full=false;
    const s=new Set(R.map(p=>p.n)); if(s.size<R.length)dupR++; R.forEach(p=>{ n++; const k=natOf(p.n)||"none"; c[k]=(c[k]||0)+1 }) });
    return {engV:U.engV, full, dupR, n, c} })())`));
  const sh=k=>(a.c[k]||0)/a.n; console.log('  new career:',JSON.stringify({engV:a.engV,full:a.full,dupR:a.dupR,USA:sh('USA').toFixed(3),none:a.c.none||0}));
  ok(a.engV===29,'a new career is on engine 29'); ok(a.full,'fifteen on every roster'); ok(a.dupR===0,'no name twice on a roster'); ok(!a.c.none,'every man has a country');
  if(lg==='nba')ok(sh('USA')>0.66&&sh('USA')<0.82,'about three in four American ('+Math.round(sh('USA')*100)+'%)'); else ok(sh('USA')>0.76&&sh('USA')<0.90,'about five in six American ('+Math.round(sh('USA')*100)+'%)');
  ok(sh('CAN')>0.01,'Canadians'); ok(Object.keys(a.c).length>=10,'ten or more countries ('+Object.keys(a.c).length+')');
  g.ev(`view="team"; render();`); const page=g.ev(`rosterView()`);
  ok(/class="nattag"/.test(page),'the country code on the roster page'); ok(/The end of the bench|The rest of the fifteen/.test(page)&&/data-promo="5"/.test(page),'the roster page shows the end of the bench with Move up');
  g.ev(SIM);
  const s=JSON.parse(g.ev(`JSON.stringify((()=>{ const m=[0,0,0], p=[0,0,0], gp=[0,0,0]; NAMES.forEach(t=>SEA.roster[t].forEach((q,j)=>{ if(!q||!q.st2)return; const k=Math.floor(j/POS.length); m[k]+=q.st2.min||0; p[k]+=q.st2.pts||0; gp[k]+=q.st2.g||0 })); return {m,p,gp} })())`));
  const T=s.m[0]+s.m[1]+s.m[2]; console.log('  a season, minutes by place:',s.m.map(x=>(x/T).toFixed(3)).join(' '),'points',s.p.join(' '));
  ok(s.m[2]>0.02*T&&s.m[2]<s.m[1]&&s.p[2]>0&&s.p[2]<s.p[1],'the end of the bench plays and scores, less than the backups');
  // an old career
  const OF=oldOf(FILE[lg]);
  if(fs.existsSync(OF)&&fs.statSync(OF).size>1000){ const o=load(OF);
    o.ev(`newDynasty(NAMES[0],7,'T'); S.title=false; S.guide=false; for(let i=0;i<25;i++)simAdvance();`);
    const js=o.ev(`JSON.stringify(S)`), want=o.ev(`JSON.stringify([SEA.step,NAMES.map(t=>SEA.rec[t]),NAMES.slice(0,40).map(t=>SEA.roster[t].map(q=>q&&q.n+':'+q.r))])`), oldLen=o.ev(`SEA.roster[NAMES[0]].length`);
    const n=load(F);
    await n.ev(`(async()=>{ await window.storage.set(KEYFOR(1),${JSON.stringify(js)}); slot=1; const d=await loadSlot(1); S=d; S.title=false; rebuild(); S.expNow=S.expNow||expectations(); render() })()`);
    const got=n.ev(`JSON.stringify([SEA.step,NAMES.map(t=>SEA.rec[t]),NAMES.slice(0,40).map(t=>SEA.roster[t].map(q=>q&&q.n+':'+q.r))])`);
    ok(got===want,'an old career replays as it was played'); ok(n.ev(`ENGINE_V`)===28,'it keeps engine 28 until its summer ('+oldLen+' men)');
    n.ev(SIM); n.ev(SUMMER);
    const f1=JSON.parse(n.ev(`JSON.stringify((()=>{ let full=true; NAMES.forEach(t=>{ const R=U.roster[t]; if(R.length!==15||R.some(p=>!p))full=false }); return {engV:U.engV, full} })())`));
    ok(f1.engV===29&&f1.full,'the old career comes onto fifteen and engine 29 at its summer');
    n.ev(`for(let i=0;i<10;i++)simAdvance();`); ok(n.ev(`bbDeep(SEA.roster[NAMES[0]])&&SEA.step>0`),'and plays its next season three deep');
  } else console.log('  (no old build: the old-career part skipped)'); }
  console.log(bad?`MISMATCH ${bad} failed`:'MATCH basketball\'s full squads work'); })();
