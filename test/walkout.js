/* The man to watch: before the match one starter of each side walks out with one line about him. Every line for every club is checked against his record, counted here on its own.
   DIST=<dir> node test/walkout.js */
const {chromium}=require('playwright'),path=require('path');const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
const T=[['football-coach-pro','Dallas'],['football-coach','Alabama'],['basketball-coach-pro','Boston'],['basketball-coach','Duke'],['hockey-coach-pro','Boston'],['soccer-coach','Arsenal'],['baseball-coach-pro','Boston']];
(async()=>{ const b=await chromium.launch(); let bad=0; await Promise.all([0,1,2].map(async k=>{ for(let i=k;i<T.length;i+=3){ const [pg,t]=T[i], p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); await p.goto('file://'+path.join(DIST,pg+'.html'));
  const r=await p.evaluate(t=>{ newDynasty(t,5,'T'); S.guide=false; S.highlights='off'; S.watchMode='never'; for(let i=0;i<7&&SEA.phase==='week';i++){ doAdvance(); let q=0; while(live&&!live.done&&q++<6)endLive() }
    if(typeof woTales!=='function')return {none:1}; const W="no one two three four five six seven eight nine ten eleven twelve".split(" "), num=w=>{ const i=W.indexOf(w.toLowerCase()); return i>=0?i:+w }, kinds={}, wrong=[]; let n=0, empty=0; const tms=Object.keys(SEA.roster), nn=POS.length, all=[]; tms.forEach(x=>SEA.roster[x].forEach(p=>(p.hist||[]).forEach(h=>all.push(h.y)))); const y0=Math.min(...all);
    tms.forEach((x,ti)=>{ const opp=tms[(ti*7+3)%tms.length]; if(opp===x)return; const L=[...Array(nn).keys()], z=woStar(L,x,opp); if(!z||!z.why)empty++;
      L.forEach(ix=>{ const p=SEA.roster[x][ix]; if(!p)return; const H=(p.hist||[]).filter(h=>h.y<SEA.year), last=H[H.length-1]; woTales(x,opp,ix).forEach(([w,s])=>{ n++; let m, k='?', ok=false;
        if(m=/^(\w+) (.+) from ([\d,]+) in his career$/.exec(s)){ k='mark'; const q=nextMilestone(p,POS[ix].p); ok=q&&num(m[1])===Math.ceil(q.at-q.v)&&+m[3].replace(/,/g,'')===q.at }
        else if(m=/^Played (\w+) seasons? for (.+)$/.exec(s)){ k='old club'; ok=m[2]===opp&&new Set(H.filter(h=>h.t===opp).map(h=>h.y)).size===num(m[1]) }
        else if(/last three games|Three games running/.test(s)){ k='form'; const f=(p.fm||[]).slice(-3); ok=f.length===3&&f.reduce((a,c)=>a+c,0)/3>=1.35*statProd(POS[ix].p,p.st2)/p.st2.g-1e-9 }
        else if(m=/^His first season here\. He was with (.+) last year$/.exec(s)){ k='new'; ok=last.t===m[1]&&m[1]!==x&&last.y===SEA.year-1 }
        else if(m=/^(\w+) seasons in the league, every one of them for (.+)$/.exec(s)){ k='one club'; ok=m[2]===x&&H.length===num(m[1])&&H.every(h=>h.t===x)&&H[0].y>y0 }
        else if(m=/^With (.+) since (\d+) or before$/.exec(s)){ k='since'; ok=m[1]===x&&H.every(h=>h.t===x)&&H[0].y===+m[2] }
        else if(m=/^(\d+) years old/.exec(s)){ k='young'; ok=+m[1]===p.age&&(!/first season/.test(s)||!H.length) }
        else if(m=/^Still going at (\d+)$/.exec(s)){ k='old'; ok=+m[1]===p.age }
        else if(/^In the last year of his contract$/.test(s)){ k='deal'; ok=p.k.yrs<=1 } else if(/^A senior/.test(s)){ k='senior'; ok=p.c>=LEAGUE.classes.length-1 }
        else if(/^(This|Last) season: \S/.test(s)){ k='line'; ok=/^This/.test(s)?p.st2.g>=2:last.y===SEA.year-1 }
        kinds[k]=(kinds[k]||0)+1; if(!ok||/undefined|NaN|null|<|—/.test(s))wrong.push(x+' '+p.n+': '+s) }) }) }); return {n,kinds,wrong:wrong.slice(0,5),nw:wrong.length,empty,clubs:tms.length} },t);
  const ok=!r.none&&r.n>100&&!r.nw&&!r.empty&&Object.keys(r.kinds).length>=3&&!errs.length; if(!ok)bad++; console.log(ok?'  ok  ':'  FAIL',pg,r.none?'no walk-out in this build':`${r.n} lines for ${r.clubs} clubs, ${r.nw} untrue, ${r.empty} clubs with nothing to say; ${JSON.stringify(r.kinds)}`,(r.wrong||[]).join(' | '),errs.slice(0,2).join(';')); await p.close() } }));
 console.log(bad?`MISMATCH ${bad}`:'MATCH everything said of the man to watch is in his record'); await b.close(); process.exit(bad?1:0) })();
