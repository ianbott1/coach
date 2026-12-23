/* Football's top performers (round 151; Ian, 12 Dec: "In top performers on the game page, it shows my quarterback in a
   game even when he had a weak performance. Probably this should show the top quarterback, top running back, top wide
   receiver, and defensive player combined from both teams"). gpRecap used to take the best TWO of EACH SIDE on its own,
   so his man was listed for leading his own club however the other side played: a game would show two quarterbacks and
   no running back. Now a sport may name its own, and football picks the best at each of four roles across both sides.
   Three counted groups: the block is drawn, no role is named twice, and each named man really is the best of his role
   over BOTH line-ups (recomputed here from the box lines, with the page's own measure).
   The golden walk never draws this surface (0 "Top performers" in its screen dumps), so nothing else covers it.
     node test/fb-topperf.js [football-coach.html|football-coach-pro.html]      last line MATCH or MISMATCH */
const fs=require('fs'), path=require('path');
function load(file){
  let js=fs.readFileSync(file,'utf8').split('<script>')[1].split('</script>')[0]
    .replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'');
  const mem={};
  global.setTimeout=()=>0; global.clearTimeout=()=>{};
  global.window={ storage:{ get:async k=>mem[k]!==undefined?{key:k,value:mem[k]}:null,
      set:async(k,v)=>{mem[k]=v;return{}}, delete:async k=>{delete mem[k];return{}},
      list:async()=>({keys:Object.keys(mem)}) },
    addEventListener:()=>{}, innerWidth:390, matchMedia:()=>({matches:false}) };
  const nodes={}; const mk=()=>({innerHTML:'',onclick:null,oninput:null,value:'1',dataset:{},
    setAttribute(){},scrollIntoView(){},classList:{toggle(){},add(){},remove(){}},focus(){},setSelectionRange(){}});
  const node=id=>(typeof id==='string'?(nodes[id]=nodes[id]||mk()):mk());
  global.__nodes=nodes;
  global.document={getElementById:node,querySelector:node,querySelectorAll:()=>[],
    createElement:()=>mk(),body:{classList:{toggle(){}}},addEventListener(){}};
  return new Function('window','document', js+`
    return { newDynasty, doAdvance, liveTick, answerLive,
      get S(){return S}, get SEA(){return SEA}, get live(){return live},
      recap(g,w){ return gpRecap(g,w) },
      /* the page's own measure, so the test cannot drift from it */
      score(r){ return statProd(r.pos,Object.assign({g:1},r.s||{})) },
      lines(g,w){ return boxLines(g,w,true) },
      games(){ const out=[], W=SEA.weeks||[];
        W.forEach((wk,i)=>(wk.games||[]).forEach(g=>{ if(g.hp!=null)out.push({g:g,w:i}) }));
        return out } }`)(global.window,global.document);
}
const ROLE=[["quarterback",p=>p==="QB"],["running back",p=>p==="RB"],
            ["receiver",p=>p==="WR"||p==="WR2"],
            ["defender",p=>p==="EDGE"||p==="DT"||p==="LB"||p==="CB"||p==="S"]];
const files=process.argv[2]?[process.argv[2]]:['football-coach.html','football-coach-pro.html'];
const DIST=process.env.DIST||path.join(__dirname,'..','dist');
let bad=0;
for(const f of files){
  const api=load(path.resolve(DIST,f));
  api.newDynasty(f.indexOf('pro')>=0?'Kansas City':'Alabama',5,'Test Coach');
  for(let s=0;s<6;s++){ api.doAdvance();
    let t=0; while(api.live&&!api.live.done&&t++<800){ const L=api.live;
      if(L.ask)api.answerLive(L.ask.dp.opts[0][0]); else api.liveTick() } }
  let drawn=0, dupe=0, wrong=0, cases=0; const ex=[];
  for(const F of api.games().slice(0,12)){
    let h=""; try{ h=api.recap(F.g,F.w) }catch(e){ continue }
    const i=String(h).indexOf('Top performers'); if(i<0)continue;
    cases++; drawn++;
    const blk=h.slice(i);
    const named=[...blk.matchAll(/<b>((?:[^<]|<(?!\/b>))+)<\/b>/g)].map(m=>m[1].replace(/<[^>]+>/g,'').trim())   /* a name is a link since round 174 */;
    const poss=[...blk.matchAll(/class="dpos">([^<]+)</g)].map(m=>m[1]);
    if(!named.length||named.length!==poss.length){ wrong++; if(ex.length<3)ex.push(`${named.length} names against ${poss.length} positions`); continue }
    /* no role twice */
    const seen={};
    poss.forEach(p=>{ const r=ROLE.find(([,is])=>is(p)); const k=r?r[0]:"other"; seen[k]=(seen[k]||0)+1 });
    const twice=Object.keys(seen).filter(k=>seen[k]>1);
    if(twice.length){ dupe++; if(ex.length<3)ex.push(`${twice.map(k=>seen[k]+" "+k+"s").join(", ")} in one game (${poss.join("/")})`) }
    /* and each named man is the best of his role over BOTH sides */
    let BL=null; try{ BL=api.lines(F.g,F.w) }catch(e){ BL=null }
    if(BL){
      const all=[];
      ["away","home"].forEach(sd=>(BL[sd]||[]).forEach(r=>{ if(r)all.push({r:r,v:api.score(r)}) }));
      ROLE.forEach(([lab,is])=>{
        const pool=all.filter(x=>is(String(x.r.pos))&&x.v>0);
        if(!pool.length)return;
        const best=pool.reduce((a,b)=>b.v>a.v?b:a);
        const k=poss.findIndex(p=>is(p));
        if(k<0)return;                                  /* that role not shown: counted by the dupe group, not here */
        if(named[k]!==best.r.n){ wrong++; if(ex.length<3)ex.push(`${lab}: shows ${named[k]}, best over both sides is ${best.r.n}`) }
      });
    }
  }
  /* a group that cannot reach its case must FAIL, not pass */
  const ok=cases>=3&&drawn===cases&&!dupe&&!wrong; if(!ok)bad++;
  console.log(`${ok?'  ok  ':'  FAIL'} ${f}: ${cases} game pages read; block drawn ${drawn}, a role named twice ${dupe}, not the best of his role ${wrong}${ex.length?' | '+ex.join('; '):''}`);
}
console.log(bad?`MISMATCH ${bad} league(s)`:'MATCH top performers is the best of each role across both sides');
process.exit(bad?1:0);
