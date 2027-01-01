/* 31 December 2026: the live panel and the box score are one count (Ian's football: a receiver's jet sweep was in the live numbers and nowhere in the box; a pick went to another man; a one-play drive's score was missing live).
   Plays live games in node to the end and compares every man's line on sixteen stats; and a receiver who ran must be in the box score's rushing rows as drawn.
     node test/fb-livebox.js [football-coach.html] [games]      DIST=<dir>      last line: MATCH or MISMATCH
   One known leftover, allowed and counted: a missed tackle in the box for a man whose drawn tackles went when the recorded ones came in ("mt" alone, no tackle): taking it out changes a season stat, so it waits */
const fs=require('fs'),path=require('path'),os=require('os');
const src=fs.readFileSync(path.join(__dirname,'golden.js'),'utf8'),m={exports:{}};
new Function('require','module','__dirname',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,m,__dirname);
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist')), ONE=process.argv[2], G=+(process.argv[3]||5); let fail=0;
const F=['cmp','att','pyd','car','ryd','rec','cyd','ptd','ctd','rtd','tkl','sck','ints','int','tfl','mt'], LV={pyd:'py',ryd:'ry',cyd:'cy',tkl:'tk',int:'pint'};
for(const [pg,tm] of [['football-coach.html','Alabama'],['football-coach-pro.html','Denver']]){ if(ONE&&ONE!==pg)continue;
  const s=fs.readFileSync(path.join(DIST,pg),'utf8').split('<script>'), js=s[1].split('</script>'), t=path.join(os.tmpdir(),'fblb-'+process.pid+'.html');
  js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n'; fs.writeFileSync(t,s[0]+'<script>'+js.join('</script>')); m.exports.load(t); fs.unlinkSync(t); const ev=globalThis.__ev;
  ev(`newDynasty(${JSON.stringify(tm)},7,"T");S.watchMode="always";S.highlights="full"`); let n=0, men=0, left=0, ran=0, drawn=0; const bad=[];
  for(let i=0;i<60&&n<G;i++){ ev('try{doAdvance()}catch(e){}'); if(!ev('!!live'))continue; n++;
    ev('{let k=0;while(live&&!live.done&&k++<5000){if(live.ask){const d=live.ask.dp;answerLive(d.every?"auto":d.opts[0][0]);continue}if(live.timer){clearTimeout(live.timer);live.timer=null}live.pb=null;liveTick()}}');
    const R=JSON.parse(ev(`(function(){const g=live.g,T=HL_SPORT.liveStats(live),G={home:g.home,away:g.away,hp:live.eng.h,ap:live.eng.a},BL=boxLines(G,live.step,true);
      return JSON.stringify([["home",g.home],["away",g.away]].map(([sd,tm])=>{const A={},B={},P={};(T[tm]||[]).forEach(r=>A[r.full||r.nm]=r.r);BL[sd].forEach(x=>{B[x.n]=x.s;P[x.n]=x.pos});const out=[];try{fbBoxOff44(BL[sd],x=>'@'+x.n+'@',out)}catch(e){}return [tm,A,B,P,JSON.stringify(out)]}))})()`));
    for(const [tm2,A,B,P,H] of R)for(const nm of new Set([...Object.keys(A),...Object.keys(B)])){ const a=A[nm]||{}, b=B[nm]||{}, x=k=>k==='tfl'&&b.tfl===undefined&&B[nm]?0:a[LV[k]||k]||0; if(!F.some(k=>x(k)||b[k]))continue; men++;
      if(/^(WR2?|TE)$/.test(P[nm])&&a.car){ ran++; if(H.split('@'+nm+'@').length>2||!a.rec&&H.includes('@'+nm+'@'))drawn++ }
      const d=F.filter(k=>x(k)!==(b[k]||0)); if(d.join()==='mt'&&!b.tkl){ left++; continue } if(d.length)bad.push(`${tm2} ${nm} ${d.map(k=>`${k} live ${x(k)} box ${b[k]||0}`).join(', ')}`) }
    ev('live=null') }
  const ok=n>=G&&men>30*G&&ran>0&&drawn===ran&&!bad.length; if(!ok)fail++;
  console.log(`${ok?'ok  ':'FAIL'} ${pg}: ${n} games, ${men} men, ${bad.length} differ; receivers who ran ${ran}, in the rushing rows ${drawn}; leftover missed tackles ${left}${bad.length?'\n   '+bad.slice(0,5).join('\n   '):''}`) }
console.log(fail?'MISMATCH '+fail:'MATCH the live numbers are the box score'); process.exit(fail?1:0);
