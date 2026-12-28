/* Pro football four deep (round 119, engine 32; Ian, Nov 28-29: real squads that play, "we should really have all games
   done"). In node, on dist/football-coach-pro.html:
   - a new career: forty men at every club (each spot four deep), no name twice in the league, every club under the cap
   - a season: injuries about as often as the NFL's (a starter misses about 12% of his games), the backups hurt too, the
     third men play (for a hurt backup, or with the starter and backup both out), their lines in the box, the league's
     points where they were (NFL 2015-24: 21-23.5 a team a game)
   - the roster page shows the third and fourth men with Move up; Move up swaps a man with the one ahead of him
   - the summer: forty again, in order (best first at each spot), payroll under the cap
   - an old career (saved by round 118's build, from git) replays as it was played on twenty, and has forty from the
     summer that starts its engine 32 season
     node test/fb-squad.js [new.html] [old.html]      last line: MATCH or MISMATCH */
const fs=require('fs'),path=require('path');
const newF=process.argv[2]||path.join((process.env.DIST?path.resolve(process.env.DIST):path.join(__dirname,'..','dist')),'football-coach-pro.html');
const oldF=process.argv[3]||(()=>{ const f=path.join(require('os').tmpdir(),'fb-squad-r118.html');
  try{ if(!fs.existsSync(f))fs.writeFileSync(f,require('child_process').execSync('git show '+(process.env.OLDREV||'89c9f8b')+':football-coach-pro.html',{cwd:path.join(__dirname,'..'),maxBuffer:64<<20})) }catch(e){}
  return f })();
function load(file){
  const js=fs.readFileSync(file,'utf8').split('<script>')[1].split('</script>')[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'');
  const mem={}; global.setTimeout=()=>0; global.clearTimeout=()=>{};
  const win={storage:{get:async k=>mem[k]!==undefined?{key:k,value:mem[k]}:null,set:async(k,v)=>{mem[k]=v;return{}},delete:async k=>{delete mem[k];return{}},list:async()=>({keys:Object.keys(mem)})},addEventListener:()=>{},innerWidth:390,matchMedia:()=>({matches:false,addEventListener(){}}),location:{href:'',search:''},localStorage:{getItem:()=>null,setItem(){},removeItem(){}},scrollTo(){},requestAnimationFrame:()=>0,cancelAnimationFrame(){},navigator:{}};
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
g.ev(`newDynasty("Denver",5,'T'); S.title=false; S.guide=false;`);
const a=JSON.parse(g.ev(`JSON.stringify((()=>{ const all=[]; let forty=true, over=0; NAMES.forEach(t=>{ const R=U.roster[t]; if(R.length!==4*POS.length||R.some(p=>!p))forty=false; R.forEach(p=>p&&all.push(p.n)); if(payroll(R)>nflCapRoom(U,t))over++ });
  return {engV:U.engV, forty, n:all.length, uniq:new Set(all).size, over} })())`));
console.log('new career:',JSON.stringify(a));
ok(a.engV>=32,'a new career is on engine 32 or later'); ok(a.forty,'forty men at every club, four at each spot'); ok(a.uniq===a.n,'no name twice in the league ('+(a.n-a.uniq)+' repeated)');
ok(a.over===0,'every club under the cap ('+a.over+' over)');
g.ev(SIM);
const s=JSON.parse(g.ev(`JSON.stringify((()=>{ let inj=[0,0,0,0], gp=[0,0,0,0], third=0, pts=0, G=0, missed=0;
  NAMES.forEach(t=>{ const R=SEA.roster[t]; (SEA.talent.log[t]||[]).forEach(e=>{ if(e.kind!=="injury")return; const i=R.findIndex(p=>p&&p.n===e.who); if(i>=0){ inj[Math.floor(i/POS.length)]++; if(i<POS.length)missed+=e.weeks } });
    R.forEach((p,j)=>{ const k=Math.floor(j/POS.length), n=(p&&p.st2&&p.st2.g)||0; gp[k]+=n; if(k>=2&&n>0)third++ }) });
  SEA.weeks.slice(0,LEAGUE.weeks).forEach(W=>(W.games||[]).forEach(x=>{ if(x.hp==null)return; G++; pts+=x.hp+x.ap }));
  return {inj, gp, third, pts:pts/G/2, missed:missed/(32*POS.length*LEAGUE.weeks)} })())`));
console.log('a season:',JSON.stringify(s));
ok(s.inj[0]/32>=3&&s.inj[0]/32<=7,'starters hurt about four or five times a club a season ('+(s.inj[0]/32).toFixed(1)+')');
ok(s.missed>0.07&&s.missed<0.18,'a starter misses about 12% of his games ('+(100*s.missed).toFixed(1)+'%, an estimate of the NFL\'s)');
ok(s.inj[1]>s.inj[0]*0.2,'backups get hurt too ('+s.inj[1]+' against '+s.inj[0]+' starters)');
ok(s.gp[2]/32>=4,'the third men play: '+(s.gp[2]/32).toFixed(1)+' games a club, '+s.third+' of them with a game');
ok(s.pts>20.5&&s.pts<24.5,'points a team a game '+s.pts.toFixed(1)+' (NFL 2015-24: 21-23.5)');
g.ev(`view="team"; render();`);
const page=g.ev(`rosterView()`);
ok(/class="grouphead">Bench</.test(page)&&/Move up/.test(page),'the roster page shows the third and fourth men with Move up');
const sw=JSON.parse(g.ev(`JSON.stringify((()=>{ const R=SEA.roster[S.myTeam], j=3+POS.length, k=j+POS.length, a=R[j]&&R[j].n, b=R[k]&&R[k].n; swapDepth(SEA,j); return {ok:R[j].n===b&&R[k].n===a} })())`));
ok(sw.ok,'Move up swaps the third man with the backup');
g.ev(SUMMER);
const f=JSON.parse(g.ev(`JSON.stringify((()=>{ let forty=true, order=true, over=0; NAMES.forEach(t=>{ const R=U.roster[t]; if(R.length!==4*POS.length||R.some(p=>!p))forty=false;
    if(t!==S.myTeam)for(let i=0;i<POS.length;i++){ const r=[0,1,2,3].map(k=>R[i+POS.length*k].r); for(let k=1;k<4;k++)if(r[k]>r[k-1]+3){ order=false; (globalThis.__ord=globalThis.__ord||[]).push(t+":"+i+":"+r.join("/")) } } if(payroll(R)>nflCapRoom(U,t)+0.1)over++ });
  return {year:U.year, forty, order, over} })())`));
console.log('the summer:',JSON.stringify(f), (g.ev('JSON.stringify((globalThis.__ord||[]).slice(0,8))')));
ok(f.forty,'forty again at every club after the summer'); ok(f.order,'best first at each spot, within 3 (ratings move a little after the order is set; the computer\'s clubs: yours keeps the order you set)'); ok(f.over===0,'every club under the cap ('+f.over+' over)');
// ---- an old career
if(fs.existsSync(oldF)){
  const o=load(oldF);
  o.ev(`newDynasty("Denver",7,'T'); S.title=false; S.guide=false; for(let i=0;i<8;i++)simAdvance();`);
  const js=o.ev(`JSON.stringify(S)`), want=o.ev(`JSON.stringify([SEA.step,SEA.rec,NAMES.map(t=>SEA.roster[t].map(q=>q&&q.n+':'+q.r))])`);
  const n=load(newF);
  await n.ev(`(async()=>{ await window.storage.set(KEYFOR(1),${JSON.stringify(js)}); slot=1; const d=await loadSlot(1); S=d; S.title=false; rebuild(); S.expNow=S.expNow||expectations(); render() })()`);
  const got=n.ev(`JSON.stringify([SEA.step,SEA.rec,NAMES.map(t=>SEA.roster[t].map(q=>q&&q.n+':'+q.r))])`);
  const f0=JSON.parse(n.ev(`JSON.stringify({engV:ENGINE_V, len:SEA.roster.Denver.length})`));
  console.log('old save, loaded:',JSON.stringify(f0));
  ok(got===want,'an old career replays as it was played'); ok(f0.engV<32&&f0.len===20,'an old career keeps twenty until its summer');
  n.ev(SIM); n.ev(SUMMER);
  const f1=JSON.parse(n.ev(`JSON.stringify((()=>{ let forty=true, over=0; NAMES.forEach(t=>{ const R=U.roster[t]; if(R.length!==4*POS.length||R.some(p=>!p))forty=false; if(payroll(R)>nflCapRoom(U,t)+0.1)over++ }); return {engV:U.engV, forty, over} })())`));
  console.log('old save, after its summer:',JSON.stringify(f1));
  ok(f1.engV>=32&&f1.forty,'the old career has forty and engine 32 from its summer'); ok(f1.over===0,'every club under the cap ('+f1.over+' over)');
  n.ev(SIM);
  ok(n.ev(`NAMES.some(t=>SEA.roster[t].slice(20).some(p=>p&&p.st2&&p.st2.g>0))`),'and its depth plays its next season');
} else console.log('(no old build at',oldF+': the old-save part skipped)');
console.log(bad?`MISMATCH ${bad} failed`:'MATCH pro football carries forty and they play');
})();
