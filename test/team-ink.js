/* round 137 (Ian, three times: "team names in their colour everywhere: scores, polls, top performers"). In a browser,
   on all seven games, three screens each (Scores, the ranking tab, Standings then Leaders):
     seen      each screen draws team names through TL or tNm, counted, so a screen that stopped drawing them fails
     ink       every such name's rendered colour is its own club's ink (teamInk), matched by the name on the element
               where it carries one and against the league's full set of inks where it does not
     legible   the colour as it actually lands, the score row's dimming included, is at least 4.5 against the page's
               background for a full-strength name and 3.0 for a dimmed one (WCAG's large-text floor is 3.0)
   Fails on the published build, which writes no coloured team name at all.
     node test/team-ink.js [dist]      last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||path.join(__dirname,'..','dist');
const G=[['football-coach.html','Alabama'],['football-coach-pro.html','San Francisco'],['basketball-coach.html','Duke'],
         ['basketball-coach-pro.html','Orlando'],['hockey-coach-pro.html','Winnipeg'],['soccer-coach.html','Arsenal'],
         ['baseball-coach-pro.html','Houston']];
const C={}; let bad=0;
const ok=(g,c,m)=>{ C[g]=C[g]||[0,0]; C[g][0]++; if(!c){ C[g][1]++; bad++ } console.log(`  ${c?'ok  ':'FAIL'} [${g}] ${m}`) };
(async()=>{ const b=await chromium.launch();
 for(const [f,t] of G){
  const p=await (await b.newContext({viewport:{width:1280,height:1000}})).newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(250);
  await p.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty(t,11,'T'); S.title=false; S.guide=false; S.highlights='off'; render() },t);
  // a few weeks of results, so the scores, the poll and the leaders all have something in them
  await p.evaluate(()=>{ let n=0; while(SEA.step<8&&n++<40){ SEA.userTeam=null; SEA.advance() } save(); render() });
  const r=await p.evaluate(()=>{
    const bg=[0x10,0x13,0x1c];                       // the page's own ink (--ink)
    const lum=c=>{ const f=v=>{ v/=255; return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4) }; return 0.2126*f(c[0])+0.7152*f(c[1])+0.0722*f(c[2]) };
    const ratio=(a,b2)=>{ const L=lum(a), M=lum(b2); return (Math.max(L,M)+0.05)/(Math.min(L,M)+0.05) };
    const rgb=s=>{ const m=/rgba?\(([^)]+)\)/.exec(s||''); if(!m)return null; const v=m[1].split(',').map(x=>parseFloat(x)); return [v[0],v[1],v[2]] };
    const hex=s=>{ const m=/^#?([0-9a-f]{6})$/i.exec(String(s||'')); return m?[0,2,4].map(i=>parseInt(m[1].slice(i,i+2),16)):null };
    const inks={}; NAMES.forEach(n=>{ const c=hex(teamInk(n)); if(c)inks[n]=c });
    const all=Object.values(inks).map(c=>c.join(','));
    const look=()=>{ const out={n:0,wrongInk:0,dim:0,low:0,worst:99,ex:[]};
      document.querySelectorAll('.tnm').forEach(e=>{ out.n++;
        const st=getComputedStyle(e), col=rgb(st.color), op=parseFloat(st.opacity||'1');
        if(!col){ out.wrongInk++; return }
        const want=e.dataset.team&&inks[e.dataset.team];
        if(want){ if(want.join(',')!==col.map(Math.round).join(','))      { out.wrongInk++; if(out.ex.length<3)out.ex.push(`${e.dataset.team} ${st.color} not ${want}`) } }
        else if(all.indexOf(col.map(Math.round).join(','))<0){ out.wrongInk++; if(out.ex.length<3)out.ex.push(`${e.textContent.trim()} ${st.color} is no club's ink`) }
        const eff=col.map((v,i)=>v*op+bg[i]*(1-op)), rr=ratio(eff,bg);
        if(op<0.99)out.dim++;
        out.worst=Math.min(out.worst,rr);
        if(rr<(op<0.99?3.0:4.5)){ out.low++; if(out.ex.length<3)out.ex.push(`${e.textContent.trim()} contrast ${rr.toFixed(2)} at opacity ${op}`) } });
      return out };
    const o={};
    view='scores'; render(); o.scores=look();
    view='poll'; render(); o.poll=look();
    view='stand'; standTab='leaders'; render(); o.leaders=look();
    view='team'; render(); o.team=look();
    return o });
  const tot=['scores','poll','leaders','team'].reduce((s,k)=>s+r[k].n,0);
  ok('seen',r.scores.n>=4&&r.poll.n>=10&&r.leaders.n>=5,`${f}: coloured names drawn, scores ${r.scores.n}, ranking tab ${r.poll.n}, leaders ${r.leaders.n}, your team's page ${r.team.n}`);
  const wrong=['scores','poll','leaders','team'].reduce((s,k)=>s+r[k].wrongInk,0);
  ok('ink',tot>0&&wrong===0,`${f}: all ${tot} of them in their own club's ink (${wrong} not)`);
  const low=['scores','poll','leaders','team'].reduce((s,k)=>s+r[k].low,0), dim=['scores','poll','leaders','team'].reduce((s,k)=>s+r[k].dim,0);
  const worst=Math.min(...['scores','poll','leaders','team'].map(k=>r[k].n?r[k].worst:99));
  ok('legible',tot>0&&low===0,`${f}: none under the contrast floor (${low} of ${tot}, ${dim} of them dimmed in a score row); worst ${worst===99?'n/a':worst.toFixed(2)}`);
  ok('reach',!errs.length,`${f}: no page errors${errs.length?' | '+errs[0]:''}`);
  const ex=['scores','poll','leaders','team'].flatMap(k=>r[k].ex); if(ex.length)console.log('       '+ex.slice(0,4).join(' | '));
  await p.close() }
 console.log('groups: '+Object.keys(C).map(g=>`${g} ${C[g][0]-C[g][1]}/${C[g][0]}`).join(', '));
 console.log(bad?`MISMATCH ${bad}`:'MATCH team names carry their club colour');
 await b.close(); process.exit(bad?1:0) })();
