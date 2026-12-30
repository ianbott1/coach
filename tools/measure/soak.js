/* A player who presses anything: a career of many seasons in a real browser, driven by the page's own buttons, chosen
   at random. After every press it reads the page. It reports: errors thrown; an error a screen swallowed (S.selErr,
   S.off.meet.err and friends); undefined, NaN, null or [object Object] on the page; an empty page; a season that
   stopped moving; men or clubs in an impossible state at each season's end; the save's size and whether it opens again
   to the same place; and every sentence it saw, counted, for tools/measure/soak-lines.py.
     node tools/measure/soak.js <dist> <lg> <seed> <seasons> <out.json> [watch=0.04] [secs=540]
   watch is the share of matches followed with calls answered; the rest are simmed. */
const {chromium}=require('playwright'), path=require('path'), fs=require('fs');
const F={nfl:'football-coach-pro',cfb:'football-coach',nba:'basketball-coach-pro',ncaab:'basketball-coach',nhl:'hockey-coach-pro',epl:'soccer-coach',mlb:'baseball-coach-pro'};
const [,,dist,lg,seedS,seasonsS,out,watchS,secsS]=process.argv; const seed=+seedS, SEASONS=+seasonsS, WATCH=watchS==null?0.04:+watchS, SECS=+(secsS||540);
function inpage(o){
  const W=window.__SK={errs:{},lines:{},probs:{},seasons:[],presses:{},n:0,steps:0,r:o.seed*7919+1,stuck:0,last:'',log:[]};
  const rnd=W.rnd=n=>{ W.r=(W.r*1103515245+12345)%2147483648; return Math.floor(W.r/2147483648*n) };
  const note=W.note=(k,d)=>{ const p=W.probs[k]=W.probs[k]||{n:0,eg:[]}; p.n++; if(p.eg.length<4)p.eg.push(String(d||'').slice(0,260)+' @'+(SEA?SEA.year+'/'+SEA.step+'/'+SEA.phase:'')+' after: '+W.log.slice(-3).join(' > ')) };
  window.confirm=()=>true; window.alert=()=>{}; window.prompt=()=>null; window.print=()=>{};
  window.addEventListener('error',e=>note('ERROR '+String(e.message).slice(0,140),(e.error&&e.error.stack||'').split('\n').slice(1,4).join(' ').replace(/file:\S*\//g,'')));
  window.addEventListener('unhandledrejection',e=>note('REJECT '+String(e.reason&&e.reason.message||e.reason).slice(0,140),(e.reason&&e.reason.stack||'').split('\n').slice(1,4).join(' ').replace(/file:\S*\//g,'')));
  URL.createObjectURL=()=>'#'; HTMLAnchorElement.prototype.click=function(){}; 
  const BAD=/reset|erase|delete|backup|download|offbk|savefail|stalego|cshare|ccopy|title|lgpost|postlg|import|export|wsave/i;
  const BADT=/start over|erase|delete|main menu|title screen|download|back ?up|restore|share|copy|retire|resign|step down|all games|new career|leave the job|add a coach|post your season/i;
  W.read=()=>{ const app=document.getElementById('app'); if(!app)return; const T=(typeof usSp==='function'?(app.innerText||'').split('\n').map(usSp).join('\n'):app.innerText)||''; if(T.trim().length<30)note('EMPTY PAGE',W.last);
    { const uk=o.lg==='epl'?T.match(/.{0,50}\b(defense|offense|favorites?|center|colors?|honors?|soccer|season series|tied at|shutout|roster spot|standings|locker room|rookie|draft pick)\b.{0,30}/i):T.match(/.{0,50}\b(defence|offence|favourites?|centre|colours?|honours?|kick-off|pitch side|league table|fixtures?|dressing room|gaffer|the pitch)\b.{0,30}/i); if(uk)note('DIALECT '+uk[1].toLowerCase(),uk[0].replace(/\s+/g,' ')) }
    const m=T.match(/.{0,60}(\bundefined\b|\bNaN\b|\[object Object\]|\bnull\b|\bInfinity\b|\$\{).{0,40}/); if(m)note('BAD TEXT '+m[1],m[0].replace(/\s+/g,' '));
    const d=T.match(/.{0,50}(\b(the the|a a|an an|to to|of of|in in|and and|is is|was was)\b|  ,| \.(?=\s)|\.\.(?!\.)(?<!\.\.\.)|,,|''s|s's's).{0,40}/i); if(d&&!/\.\.\./.test(d[0]))note('ODD TEXT '+d[1].trim().toLowerCase(),d[0].replace(/\s+/g,' '));
    const g=T.match(/.{0,60}\b(a [aeio][a-z]{3,}|an [bcdfgjklmnpqrstvwxyz][a-z]{2,})\b.{0,30}/); if(g&&!/\ba (one|once|eu|uni|use|uku|ou)/i.test(g[1]))note('A/AN '+g[1],g[0].replace(/\s+/g,' '));
    const one=T.match(/.{0,40}\b1 (games|wins|points|goals|years|seasons|yards|runs|hits|assists|matches|days|weeks|times|titles|saves|losses|players|men|picks)\b.{0,30}/); if(one&&!/[\d.,:\-–]1 /.test(one[0]))note('ONE '+one[1],one[0].replace(/\s+/g,' '));
    ['selErr'].forEach(k=>{ if(S&&S[k]){ note('SWALLOWED '+k+' '+S[k]); delete S[k] } }); if(S&&S.off){ if(S.off.meet&&S.off.meet.err){ note('SWALLOWED meet '+S.off.meet.err); delete S.off.meet.err } if(S.off.pntErr){ note('SWALLOWED portal '+S.off.pntErr); delete S.off.pntErr } }
    if(typeof DL_MEMO!=='undefined'&&DL_MEMO&&DL_MEMO.err){ note('SWALLOWED deadline '+DL_MEMO.err); delete DL_MEMO.err }
    const seen=new Set(); T.split('\n').forEach(l=>{ l=l.trim(); if(l.length<28||!/[a-z] [a-z]/.test(l)||seen.has(l))return; seen.add(l); });
    const key=SEA?SEA.year+'/'+SEA.step:''; seen.forEach(l=>{ const L=W.lines[l]=W.lines[l]||{n:0,k:''}; if(L.k!==key){ L.k=key; L.n++; (L.w=L.w||[]).length<12&&L.w.push(key) } }) };
  W.press=()=>{ const app=document.getElementById('app'); const el=[...app.querySelectorAll('button,[data-player],[data-coach],[data-go],[data-preview],[data-gamepage],.tab,.subtab,select')].filter(x=>!x.disabled&&(x.onclick||x.onpointerdown||x.tagName==='SELECT')&&!BAD.test(x.id+' '+x.className+' '+Object.keys(x.dataset).join(' '))&&!BADT.test(x.textContent)&&x.offsetParent!==null);
    if(!el.length)return null;
    /* by kind first, so a page with 60 names still has its one button pressed */
    const K={}; el.forEach(x=>{ const k=x.tagName+'|'+(x.id||Object.keys(x.dataset)[0]||x.className); (K[k]=K[k]||[]).push(x) }); const ks=Object.keys(K), k=ks[rnd(ks.length)], x=K[k][rnd(K[k].length)];
    W.presses[k]=(W.presses[k]||0)+1; W.last=k+' "'+x.textContent.trim().slice(0,30)+'"'; W.log.push(W.last); if(W.log.length>8)W.log.shift();
    if(x.tagName==='SELECT'){ x.selectedIndex=rnd(x.options.length); if(x.onchange)x.onchange({target:x}); return k }
    if(x.onclick)x.click(); else x.onpointerdown({button:0,target:x,preventDefault(){},stopPropagation(){},timeStamp:performance.now()});
    return k };
  W.check=()=>{ const Y=SEA.year, N=NAMES, info={y:Y,team:S.myTeam,rec:SEA.rec&&SEA.rec[S.myTeam]?SEA.rec[S.myTeam].slice(0,3).join('-'):'',champ:SEA.champion}; const all={}; let dup=0;
    N.forEach(t=>{ const R=U.roster[t]||[]; R.forEach((p,i)=>{ if(!p){ note('HOLE in a roster',t+' '+i); return } if(!(p.r>=15&&p.r<=99))note('RATING off the scale',t+' '+p.n+' '+p.r); if(p.pot!=null&&p.pot<p.r-.5)note('CEILING under rating',t+' '+p.n+' '+p.r+'/'+p.pot); if(!p.n||/undefined|null/.test(p.n))note('NO NAME',t+' '+i);
        if(p.age!=null&&(p.age<15||p.age>47||p.age!==Math.floor(p.age)))note('AGE '+p.age,t+' '+p.n+' '+p.p); if(p.sal!=null&&(p.sal<0||isNaN(p.sal)))note('PAY',t+' '+p.n+' '+p.sal);
        const id=p.n+'|'+p.p+'|'+(p.age||p.cl||p.y||''); if(all[id]!==undefined&&(p.r===all[id].r))note('SAME MAN twice',id+' '+t+' and '+all[id].t); all[id]={t,r:p.r} }); if(U.program&&!isFinite(U.program[t]))note('PROGRAM not a number',t) });
    try{ const js=JSON.stringify(S); info.kb=Math.round(js.length/1024); info.pack=Math.round(lzwPack(saveText(S)).length/1024); if(/:null[,}]/.test(js)){} info.top=Object.keys(S).map(k=>[k,Math.round(JSON.stringify(S[k]||'').length/1024)]).sort((a,b)=>b[1]-a[1]).slice(0,5).map(x=>x.join(' ')).join(', ') }catch(e){ note('SAVE fails '+e.message) }
    info.presses=W.n; info.secs=Math.round((performance.now())/1000); W.seasons.push(info) };
  /* one turn of the crank */
  W.turn=(budget)=>{ const t0=performance.now(); while(performance.now()-t0<budget){ W.n++;
      try{ if(!S||!S.myTeam){ note('NO CAREER on the page',W.last); return 'lost' }
        if(live&&!live.done&&!liveAway){ let n=0; const watchIt=live.__w||(live.__w=rnd(100)<o.watch*100+20?1:2); while(live&&!live.done&&n++<(watchIt===1?40:9000)){ if(live.ask){ if(watchIt===1&&rnd(3)===0)W.read(); const op=live.ask.dp.opts; live.ask.wait=0; W.calls=(W.calls||0)+1; answerLive(op[rnd(op.length)][0]) } else liveTick() } if(watchIt===1){ render(); W.read() } if(live&&!live.done&&n>=9000)note('MATCH never ends',''); continue }
        const y0=SEA.year, s0=SEA.step+'|'+SEA.phase+'|'+y0+'|'+(SEA.half||0)+'|'+!!S.off;
        const big=(typeof mtOn==='function'&&mtOn())||(typeof dlOn==='function'&&dlOn())||(typeof pntOn==='function'&&S.off&&S.off.pnt&&pntOn())||(typeof signingOn==='function'&&signingOn())||(typeof selOn==='function'&&selOn());
        const wasOff=!!S.off;
        if(rnd(100)<(big?88:S.off?82:o.press)){ W.press(); W.read() }
        else if(wasOff){ if(!W.offN)W.offN=0; if(++W.offN>6||rnd(3)===0){ W.offN=0; W.last='commitOffseason'; W.log.push('SUMMER DONE'); if(typeof mtSkip==='function'&&mtOn())mtSkip(false); if(S.off.act&&S.off.act.userOpen&&S.off.move===null&&S.off.jobs&&S.off.jobs.length)S.off.move=S.off.jobs[rnd(S.off.jobs.length)];
              if(typeof S.off.move==='string'&&S.off.move==='retire'){ S.off.move=S.off.jobs&&S.off.jobs.length?S.off.jobs[0]:null } const b=LEAGUE.ui.offseasonBlock?LEAGUE.ui.offseasonBlock():null; commitOffseason(); render(); W.read(); if(S.retired){ note('RETIRED by accident',''); return 'lost' } if(SEA.year===y0&&!(S.coaches&&S.coaches.length>1)){ W.noSummer=(W.noSummer||0)+1; if(W.noSummer>25){ note('SUMMER STUCK '+b,''); return 'lost' } } else W.noSummer=0 } }
        else { const was=SEA.phase; W.last='advance'; W.log.push('ADV'); if(rnd(100)<o.watch*100)doAdvance(); else simAdvance(); W.read(); if(SEA.phase==='done'&&W.chk!==SEA.year){ W.chk=SEA.year; W.check() } }
        const s1=SEA.step+'|'+SEA.phase+'|'+SEA.year+'|'+(SEA.half||0)+'|'+!!S.off; W.stuck=s0===s1?W.stuck+1:0; if(W.stuck===1500)note('NOTHING MOVES for 1500 presses',s1+' open: '+[view,!!live,!!S.off,big].join(' '));
      }catch(e){ note('THROWN '+String(e.message).slice(0,140),(e.stack||'').split('\n').slice(1,5).join(' ').replace(/file:\S*\//g,'')); try{ render() }catch(e2){} }
    } return SEA?SEA.year:'?' };
}
(async()=>{ const b=await chromium.launch({args:['--disable-gpu','--js-flags=--max-old-space-size=3000']}); const ctx=await b.newContext({viewport:{width:390,height:844}}); const p=await ctx.newPage(); const cons=[]; p.on('console',m=>{ if(m.type()==='error')cons.push(m.text().slice(0,200)) });
  const t0=Date.now(); await p.addInitScript(()=>{ try{ localStorage.setItem('coach_view','flat') }catch(e){} }); await p.goto('file://'+path.join(path.resolve(dist),F[lg]+'.html')); await p.waitForFunction(()=>typeof newDynasty==='function'&&typeof S!=='undefined',{timeout:60000}); await p.waitForTimeout(500);
  await p.evaluate(inpage,{seed,watch:WATCH,press:55,lg}); const team=await p.evaluate(sd=>{ const t=NAMES[(sd*37+5)%NAMES.length]; newDynasty(t,100+sd*13,'Pat Lowe'); S.title=false; S.highlights='off'; S.guide=false; S.sound=false; S.music=false; S.caller=false; render(); window.__y0=SEA.year; return t },seed);
  let st='',reload=0; while((Date.now()-t0)/1000<SECS){ const r=await p.evaluate(()=>window.__SK.turn(700)); await p.waitForTimeout(15); const n=await p.evaluate(()=>window.__SK.seasons.length); if(r==='lost'){ st='lost'; break } if(n>=SEASONS){ st='done'; break } }
  const R=await p.evaluate(()=>{ const W=window.__SK; return {probs:W.probs,lines:W.lines,seasons:W.seasons,presses:W.presses,n:W.n,calls:W.calls||0} }); R.st=st||'time'; R.team=team; R.lg=lg; R.cons=[...new Set(cons)].slice(0,10); R.secs=Math.round((Date.now()-t0)/1000);
  /* the save opens again to the same place */
  try{ const a=await p.evaluate(async()=>{ save(); await new Promise(r=>setTimeout(r,1500)); const t=saveText(S); return {ok:saveOK,y:SEA.year,s:SEA.step,ph:SEA.phase,rec:JSON.stringify(SEA.rec&&SEA.rec[S.myTeam]),h:(S.history||[]).length,t} }); 
    const c=await p.evaluate(async t=>{ const d=await loadSlot(slot); S=d; S.title=false; rebuild(); render(); return {y:SEA.year,s:SEA.step,ph:SEA.phase,rec:JSON.stringify(SEA.rec&&SEA.rec[S.myTeam]),h:(S.history||[]).length} }); 
    R.reload=['y','s','ph','rec','h'].filter(k=>a[k]!==c[k]).map(k=>k+' '+a[k]+' to '+c[k]).join('; ')||'same'; R.saveOK=a.ok }catch(e){ R.reload='THREW '+e.message.slice(0,200) }
  fs.writeFileSync(out,JSON.stringify(R)); await b.close();
  console.log(`== ${lg} ${team} seed ${seed}: ${R.seasons.length} seasons, ${R.n} presses, ${R.calls} calls, ${R.secs}s, ${R.st}; reload ${R.reload}; saved ${R.saveOK}`); if(R.seasons.length)console.log('   last: '+JSON.stringify(R.seasons[R.seasons.length-1]));
  Object.entries(R.probs).sort((x,y)=>y[1].n-x[1].n).forEach(([k,v])=>console.log(`  ${String(v.n).padStart(5)}x ${k}\n         ${v.eg[0]}`)); R.cons.forEach(c=>console.log('  console: '+c)); })().catch(e=>{ console.log('SOAK FAILED '+lg+' '+e.message.slice(0,300)); process.exit(1) });
