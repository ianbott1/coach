/* 31 December 2026: "Call every pitch" changed while a call is waiting, in the middle of an inning: the match finishes, is recorded as it was seen, and played again from what is saved (a reload) it is the same match.
     DIST=<dir> node test/bs-every-press.js [games each 2]     last line: MATCH or MISMATCH */
const fs=require('fs'), path=require('path'); const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
const js=fs.readFileSync(path.join(DIST,'baseball-coach-pro.html'),'utf8').split('<script>')[1].split('</script>')[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'');
global.setTimeout=()=>0; global.clearTimeout=()=>{}; const nodes={}, mk=()=>({innerHTML:'',value:'1',dataset:{},style:{},setAttribute(){},scrollIntoView(){},classList:{toggle(){},add(){},remove(){}},focus(){},setSelectionRange(){}}), node=id=>typeof id==='string'?(nodes[id]=nodes[id]||mk()):mk();
const W={storage:{get:async()=>null,set:async()=>({}),delete:async()=>({}),list:async()=>({keys:[]})},addEventListener(){},innerWidth:390,matchMedia:()=>({matches:false})}, D={getElementById:node,querySelector:node,querySelectorAll:()=>[],createElement:()=>mk(),body:{classList:{toggle(){}}},addEventListener(){}};
global.window=W; global.document=D; const ev=new Function('window','document',js+'\nreturn s=>eval(s)')(W,D);
let fail=0; const G=+process.argv[2]||2;
for(const [from,to] of [['off','both'],['both','off'],['pit','hit'],['hit','pit']]){ ev(`newDynasty('Boston',5,'T');S.watchMode='always';S.highlights='full';S.guide=false`); let n=0, good=0; const ex=[];
 for(let i=0;i<30&&n<G;i++){ ev(`S.pbpPref=${JSON.stringify(from)};try{doAdvance()}catch(e){}`); if(!ev('!!live'))continue; n++;
  const r=JSON.parse(ev(`(function(){ const at=${from==='off'?1+n%2:6+n*5}; let k=0,q=0,p=0; const o={};
   try{ while(live&&!live.done&&k++<5000){ if(live.ask){ if(!p&&++q>=at){ const A=live.ask; live.ask=null; live.askPend={r:{ask:A}}; const b=live.pm.length; setActMidGame('pbp:${to}'); p=live.pm.length>b?1:0; o.row=live.pm[live.pm.length-1]; o.inn=live.drives.length; live.askPend=null; live.ask=A } const d=live.ask.dp; answerLive(d.opts[k%d.opts.length][0]); continue }
     if(live.timer){clearTimeout(live.timer);live.timer=null} live.pb=null; liveTick() } }catch(e){ o.err=String(e) }
   o.p=p; if(!live||!live.done&&!o.err)o.err='never finished'; if(!live)return JSON.stringify(o);
   const C=(S.calls[live.ckey]||[]).slice(), pm=((S.planMid||{})[live.ckey]||[]).map(x=>x.slice()), a=live.args.slice(); a[a.length-1]=pm; const sig=D=>D.map(d=>d.h+'-'+d.a+'/'+(d.pl||[]).map(q=>q.nm+q.o).join()).join('|'), sc=D=>D.length?D[D.length-1].sa+'-'+D[D.length-1].sh:''; const L0=sig(live.drives); o.live=sc(live.drives); const gg=live.g, wk=SEA.weeks[live.step]; const rec=wk&&(wk.games||[]).find(x=>x.home===gg.home&&x.away===gg.away); o.rec=rec?rec.ap+'-'+rec.hp:'not recorded';
   try{ const e=makeLiveGame(new RNG(liveSeed(live.step)),...a); e.plog=true; const D=[]; let ri=0,z=0,r; while(z++<5000){ r=e.next(); if(r.done){ (r.drives||[]).slice(D.length).forEach(d=>D.push(d)); break } if(r.ask){ if(ri>=C.length){ o.more=1; break } e.reply(C[ri++]); continue } if(r.drive)D.push(r.drive) } o.again=sc(D); o.same=sig(D)===L0; o.left=C.length-ri }catch(e){ o.err2=String(e) } return JSON.stringify(o) })()`));
  if(r.p&&!r.err&&!r.err2&&!r.more&&!r.left&&r.same&&r.live===r.rec)good++; else ex.push(JSON.stringify(r)); ev('try{live=null;reveal=null;watch=null}catch(e){}') }
 const ok=n===G&&good===n; if(!ok)fail++; console.log(`${ok?'ok  ':'FAIL'} ${from} to ${to}: ${n} games, the same again ${good} ${ex[0]||''}`) }
console.log(fail?'MISMATCH '+fail:'MATCH the change is kept as it was played'); process.exit(fail?1:0);
