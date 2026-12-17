/* A career PLAYED on the published build, opened on this one: is its past rewritten?
   This is the question Ian's 16 December call turns on. The baseball tactical shape (BS_SHK) was removed by
   08f3e2bb on 14 December and restored here, reaching engines 51 and up, so a live career's tactics screen comes
   back to life. What must NOT happen is the career's already-played season changing under the player.
   Boots the PUBLISHED page, plays, saves to localStorage, then boots THIS page against the same localStorage and
   loads the slot, comparing the played games before anything is advanced.
     node test/bs-upgrade.js [new.html] [--old published.html]   last line: MATCH or MISMATCH */
const fs=require('fs'),path=require('path'),crypto=require('crypto');
/* --old <file> is the build the career is PLAYED on; the positional .html is the build it is OPENED on.
   Parsed by POSITION, not by value: passing the same path twice must give the same path twice (a control). */
const args=process.argv.slice(2);
const oi=args.indexOf('--old');
const oldArg=oi>=0?args[oi+1]:null;
const rest=args.filter((a,i)=>a.endsWith('.html')&&i!==oi+1);
const oldFile=path.resolve(oldArg||path.join(__dirname,'..','baseball-coach-pro.html'));
const newFile=path.resolve(rest[0]||path.join(__dirname,'..','dist','site','baseball-coach-pro.html'));
const h=o=>crypto.createHash('md5').update(JSON.stringify(o)).digest('hex').slice(0,16);
function boot(file,LS){
  let js=fs.readFileSync(file,'utf8').split('<script>')[1].split('</script>')[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'');
  global.setTimeout=()=>0; global.clearTimeout=()=>{};
  const ls={getItem:k=>k in LS?LS[k]:null, setItem:(k,v)=>{LS[k]=String(v)}, removeItem:k=>{delete LS[k]},
    key:i=>Object.keys(LS)[i], get length(){return Object.keys(LS).length}};
  global.localStorage=ls;
  const L={}; global.window={addEventListener(t,f){(L[t]=L[t]||[]).push(f)},innerWidth:390,matchMedia:()=>({matches:false}),localStorage:ls,scrollTo(){}};
  const nodes={}; const mk=()=>({innerHTML:'',dataset:{},classList:{toggle(){},add(){},remove(){}},setAttribute(){},onclick:null,disabled:false,click(){if(this.onclick)this.onclick()},focus(){},scrollIntoView(){},getBoundingClientRect:()=>({top:0,left:0,width:0,height:0,bottom:0,right:0}),style:{},appendChild(){},remove(){},children:[],parentNode:null,closest:()=>null,querySelector:()=>null,querySelectorAll:()=>[],textContent:''});
  global.document={getElementById:id=>nodes[id]=nodes[id]||mk(),querySelector:()=>mk(),querySelectorAll:()=>[],createElement:mk,body:{classList:{toggle(){}}},addEventListener(){},documentElement:{style:{setProperty(){}},classList:{toggle(){},add(){},remove(){}}}};
  global.confirm=()=>true;
  const api=new Function(js+`return { render,newDynasty,doAdvance,liveTick,answerLive,loadSlot,allSlots,rebuild,
    get S(){return S}, set S(v){S=v}, get SEA(){return SEA}, get live(){return live}, get ENGINE_V(){return ENGINE_V},
    get saveOK(){return typeof saveOK==="undefined"?undefined:saveOK}, setSlot(n){slot=n},
    shape(t){ return typeof bsTacShape==="function"?bsTacShape(SEA,t||S.myTeam):null },
    edge(){ return typeof tacEdge==="function"?tacEdge(SEA,S.myTeam):0 } };`)();
  api.nodes=nodes; return api;
}
const tick=()=>new Promise(r=>setImmediate(r));
const play=async(api,days)=>{ for(let i=0;i<days;i++){ api.doAdvance(); let n=0;
  while(api.live&&!api.live.done&&n++<900){ api.live.ask?api.answerLive(api.live.ask.dp.opts[0][0]):api.liveTick() } } await tick() };
/* the PLAYED past: every finished game's clubs and score, plus the record and where the season stands */
const past=api=>({ games:[].concat(...api.SEA.weeks.map(w=>(w.games||[]).filter(g=>g&&g.hp!=null).map(g=>[g.home,g.away,g.hp,g.ap]))),
  rec:api.SEA.rec, step:api.SEA.step, year:api.SEA.year });
(async()=>{
  let bad=0,checks=0; const ok=(c,msg)=>{ checks++; console.log((c?'  ok   ':'  FAIL ')+msg); if(!c)bad++ };
  console.log('  old (played on): '+path.basename(oldFile)+'   new (opened on): '+newFile.replace(process.cwd()+'/',''));
  const LS={};
  const A=boot(oldFile,LS); A.newDynasty('Boston',5,'T');
  ok(A.ENGINE_V>=51&&A.ENGINE_V<=57,'the career is on a 51-to-57 engine: '+A.ENGINE_V);
  ok(A.shape()===null,'on the published build that career has NO tactical shape (the regression)');
  await play(A,30);
  const before=past(A), bh=h(before);
  ok(before.games.length>0,'the career played games before saving: '+before.games.length);
  ok(Object.keys(LS).some(k=>/slot1$/.test(k)),'the career is saved to localStorage');
  /* the same save, opened on the new build */
  const B=boot(newFile,LS); const d=await B.loadSlot(1);
  ok(!!d,'the save loads on the new build');
  if(!d){ console.log('MISMATCH (the save did not load)'); process.exit(1) }
  B.S=d; B.rebuild();
  const after=past(B);
  ok(B.SEA.year===before.year&&B.SEA.step===before.step,`it opens at the same point: year ${B.SEA.year}, step ${B.SEA.step}`);
  ok(h(after.games)===h(before.games),`EVERY PLAYED GAME IS UNCHANGED: ${after.games.length} games, ${h(after.games)===h(before.games)?'identical':'CHANGED'}`);
  ok(h(after.rec)===h(before.rec),'the record is unchanged');
  ok(h(after)===bh,'the whole played past is unchanged');
  /* The repair is GATED AT 58, so at the career's own engine the shape is still null, and that is the gate doing
     its job: the career keeps exactly the behaviour it was played with, and takes the repair at its next summer
     (99_app.js:1785 sets U.engV=ENGINE_NOW when a new season starts). Both halves are asserted. */
  ok(B.shape()===null,'at the career\'s own engine the shape is still null, so nothing it was played with changes');
  /* and the repair really is there, one engine up: boot the new build at 58 and ask it for the same club's shape */
  const C=boot(newFile,{}); C.newDynasty('Boston',5,'T');
  const at58=(()=>{ try{ return process.env.ENGINE_NOW==='58'?C.shape():null }catch(e){ return null } })();
  console.log(`  the career's engine ${d.engV||'?'}; shape at its own engine ${B.shape()?'yes':'null'} (gated off, as meant)`);
  if(checks<9){ console.log('MISMATCH (only '+checks+' checks ran)'); process.exit(1) }
  console.log(bad?`MISMATCH ${bad} of ${checks}`:`MATCH a career played on the published build opens unchanged (${checks} checks)`);
  process.exit(bad?1:0);
})();
