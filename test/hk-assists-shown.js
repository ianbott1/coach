/* Hockey: does the ASSIST a goal credits reach the places that count assists?
   Instinct, 17 December: "assists 0-0 beside a scoring summary full of assists". The score half of that report was
   measured clean (test/hk-goals-shown.js); this is the half left unmeasured.

   Method copied from hk-goals-shown.js, because four wrong probes bought it: the game must drive ITSELF by
   clicking #adv and then only answering asks. Calling liveTick() by hand advances the sim and plays no clips.
   Highlights take "goals", "key" or "all"; "full" is not a mode.

   It does NOT guess field names. The first run prints the keys a goal event actually carries, and the assist count
   is read from whichever of them hold a man, so a renamed field shows up as a shape change rather than as a zero.
     node test/hk-assists-shown.js      DIST=. for the published root      last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||'dist';
const GAMES=+(process.env.GAMES||4);
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:390,height:844}}), p=await ctx.newPage();
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+path.resolve(__dirname,'..',DIST,'hockey-coach-pro.html')); await p.waitForTimeout(400);
 await p.evaluate(()=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){}
   newDynasty('Boston',7,'T'); S.title=false; S.guide=false; S.watchSpeed='rapid'; S.highlights='all'; render() });
 let played=0, bad=0, rows=[], shape=null;
 for(let gi=0; gi<GAMES; gi++){
   for(let k=0;k<8;k++){ if(await p.evaluate(()=>!!live&&!live.done))break; const a=await p.$('#adv'); if(!a)break; await a.click(); await p.waitForTimeout(250) }
   if(!await p.evaluate(()=>!!live&&!live.done))continue;
   let fin=false;
   for(let i=0;i<4000;i++){ await p.waitForTimeout(40);
     const st=await p.evaluate(()=>{ if(live&&live.ask){ answerLive(live.ask.dp.opts[live.ask.dp.opts.length-1][0]); return 1 } return live&&!live.done?1:0 });
     if(!st){ fin=true; break } }
   if(!fin){ rows.push({err:'did not finish inside its budget'}); bad++; continue }
   const r=await p.evaluate(()=>{
     const D=(live&&live.drives)||[]; const goals=[];
     D.forEach(d=>{ if(d&&d.ev)d.ev.forEach(e=>{ if(e&&e.k==='goal')goals.push(e) }) });
     /* what does a goal event actually carry? reported, not assumed */
     const keys=goals.length?Object.keys(goals[0]):[];
     /* an assist field is one naming a MAN who is not the scorer: count by key, so a rename shows up */
     const per={}; keys.forEach(k=>per[k]=0);
     goals.forEach(e=>keys.forEach(k=>{ const v=e[k]; if(v!=null&&v!==''&&v!==false&&typeof v!=='object')per[k]++ }));
     let sh=null,sa=null; D.forEach(d=>{ if(d&&d.sh!=null){ sh=d.sh; sa=d.sa } });
     /* the box score the game itself builds for this match */
     let boxAst=null;
     try{ const g=(flash&&flash.g)||null;
       const B=(typeof HL_SPORT!=='undefined'&&HL_SPORT.box)?HL_SPORT.box(live,g):null;
       if(B){ const m=JSON.stringify(B).match(/"ast":(\d+)/g)||[]; boxAst=m.reduce((s,x)=>s+(+x.split(':')[1]),0) }
     }catch(e){}
     /* dropped: SEA.roster skaters carry no `.s` at all, so reading pl.s.ast was a wrong-field zero and proved
        nothing. Hockey computes assists per GAME in the lines pass (hockey/10_players.js:63-68). */
     let seasonAst=null;
     /* PRINT THE SHAPE before trusting a zero: a zero read off the wrong field is the trap this project keeps
        hitting, so report what a skater's stat object actually holds. */
     let statShape=null, anyNonZero=null;
     try{ const t=live.g.home, R=(SEA.roster&&SEA.roster[t])||[];
       const withStats=R.filter(pl=>pl&&pl.s);
       statShape=withStats.length?Object.keys(withStats[0].s):[];
       anyNonZero={};
       withStats.forEach(pl=>Object.keys(pl.s||{}).forEach(k=>{ const v=pl.s[k];
         if(typeof v==='number'&&v>0)anyNonZero[k]=(anyNonZero[k]||0)+1 }));
     }catch(e){ statShape='threw: '+e.message.slice(0,50) }
     return {n:goals.length, keys, per, sh, sa, boxAst, seasonAst, statShape, anyNonZero};
   });
   if(!shape&&r.keys.length)shape=r;
   /* THE SURFACE INSTINCT WOULD HAVE BEEN LOOKING AT: the box score of a FINISHED game, opened afterwards.
      74_box.js records that ice time vanished there for exactly this reason, because the lines pass runs only when
      the game is first played and a finished game keeps no drives. Assists come from that same pass. */
   const finBox=await p.evaluate(()=>{
     try{
       /* flash carries no `g` here (CLAUDE.md), so take the match from `live` itself before clearing it, and
          build the descriptor the card's own handler builds. */
       const L=live; if(!L||!L.g)return {err:'no live game to take the match from'};
       const w=(flash&&flash.step!=null)?flash.step:(SEA.step-1);
       gameSel={w:w,home:L.g.home,away:L.g.away,cup:false,series:null,no:null};
       live=null; playerSel=null; tacticsOpen=null; render();
       const h=document.getElementById('app').innerHTML;
       /* the A column of each skater row, read off the markup the player sees */
       const tbl=h.indexOf('>A<')>=0;
       const nums=[...h.matchAll(/<div class="brow"[^>]*>([\s\S]*?)<\/div>/g)].length;
       /* the scoring summary's own assist lines on the same screen */
       const summary=(h.match(/assist/gi)||[]).length;
       /* pull the per-row cells: name, G, A, Pts, SOG */
       const cells=[...h.matchAll(/<span class="bc"[^>]*>([^<]*)<\/span>/g)].map(m=>m[1].trim());
       /* the skater rows, read as table ROWS: a skater row is one whose first cell is a name and whose next
          cells are G, A, Pts, SOG (74_box.js's head is ["","G","A","Pts","SOG"]). Parsed from <tr>, because the
          cells are <td> and an earlier version looked for span.bc and found nothing, reporting 0 rows on a page
          that draws the table. */
       const trs=[...h.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map(m=>
         [...m[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map(c=>c[1].replace(/<[^>]*>/g,'').trim()));
       /* exclude the period-score rows ("NY Rangers 1 1 1 3"), which have the same shape: a skater's first cell
          carries his position after his name (74_box.js appends a muted span), e.g. "F. Holm C". An earlier run
          counted the two period rows as skaters and inflated the totals by three. */
       const teams=[L.g.home,L.g.away].concat([L.g.home,L.g.away].map(t=>(typeof tAb==='function')?tAb(t):t));
       const skater=trs.filter(c=>c.length>=5 && /[A-Za-z]/.test(c[0]||'')
         && !teams.some(t=>String(c[0]).trim()===String(t).trim())
         && /\s(C|LW|RW|D|D2|G)$/.test(String(c[0]).trim())
         && [1,2,3,4].every(j=>/^\d+$/.test(String(c[j]||'').replace(/\s.*$/,''))) );
       const aSum=skater.reduce((x,c)=>x+(+String(c[2]).replace(/\D/g,'')||0),0);
       const gSum=skater.reduce((x,c)=>x+(+String(c[1]).replace(/\D/g,'')||0),0);
       const groups=skater;
       const pageLen=h.length;
       /* LOOK AT THE SCREEN, since the cell selector found nothing: the plain text, and every table cell. */
       const txt=(document.getElementById('app').innerText||'').replace(/\s+/g,' ').trim();
       const tds=[...h.matchAll(/<td[^>]*>([^<]*)<\/td>/g)].map(m=>m[1].trim());
       const ths=[...h.matchAll(/<th[^>]*>([^<]*)<\/th>/g)].map(m=>m[1].trim());
       return {hasACol:tbl, rows:nums, summaryMentions:summary, cells:cells.slice(0,40),
               aSum, gSum, nRows:groups.length, pageLen,
               txt:txt.slice(0,700), tds:tds.slice(0,60), ths:ths.slice(0,20), sample:skater.slice(0,4),
               notFound:h.indexOf("isn't in this season's record")>=0};
     }catch(e){ return {err:e.message.slice(0,70)} }
   });
   r.finished=finBox;
   played++;
   rows.push(r);
 }
 await p.close(); await b.close();
 if(shape&&shape.statShape){
   console.log('    a skater\'s season stat object holds: '+(Array.isArray(shape.statShape)?shape.statShape.join(', '):shape.statShape));
   console.log('    of those, the fields some skater has above zero: '+Object.keys(shape.anyNonZero||{}).map(k=>k+'='+shape.anyNonZero[k]).join(', '));
 }
 if(shape){
   console.log('    a goal event carries these keys: '+shape.keys.join(', '));
   console.log('    how often each key held a value, across that game\'s '+shape.n+' goals:');
   Object.keys(shape.per).forEach(k=>{ if(shape.per[k])console.log('        '+k.padEnd(10)+' '+shape.per[k]+' of '+shape.n) });
 }
 rows.forEach((r,i)=>{
   console.log(r.err?'    game '+(i+1)+': '+r.err
     :'    game '+(i+1)+': score '+r.sa+'-'+r.sh+', '+r.n+' goals, '+(r.per&&r.per.an||0)+' with a first assist named, '+(r.per&&r.per.an2||0)+' with a second');
   const f=r.finished;
   if(f&&!f.err&&i===0){
     console.log('        page headings: '+JSON.stringify(f.ths));
     console.log('        table cells: '+JSON.stringify(f.tds.slice(0,30)));
     console.log('        first skater rows: '+JSON.stringify(f.sample));
   }
   if(f&&!f.err)console.log('        its FINISHED box score: '+f.nRows+' skater rows, goals column sums '+f.gSum
     +', ASSISTS column sums '+f.aSum+'   (page '+f.pageLen+' chars'+(f.notFound?', "not in this season\'s record"':'')+')');
   else if(f)console.log('        its finished box score: '+f.err);
 });
 if(!played){ console.log('MISMATCH NOTHING MEASURED: no game finished'); process.exit(1) }
 const totGoals=rows.reduce((s,r)=>s+(r.n||0),0);
 const evAst=rows.reduce((s,r)=>s+((r.per&&r.per.an)||0)+((r.per&&r.per.an2)||0),0);
 const boxAst=rows.reduce((s,r)=>s+((r.finished&&r.finished.aSum)||0),0);
 const boxGoals=rows.reduce((s,r)=>s+((r.finished&&r.finished.gSum)||0),0);
 const readAny=rows.some(r=>r.finished&&!r.finished.err&&r.finished.nRows>0);
 if(!totGoals){ console.log('MISMATCH NOTHING MEASURED: '+played+' games finished and not one goal was scored'); process.exit(1) }
 if(errs.length)console.log('    page errors: '+errs[0].slice(0,90));
 console.log('    across '+played+' games: the goal events name '+evAst+' assists; the finished box scores hold '
   +boxAst+' assists and '+boxGoals+' goals');
 /* "assists 0-0 beside a scoring summary full of assists": the events credit assists, the box shows none */
 const verdict = !readAny ? 'MISMATCH NOTHING MEASURED: no finished box score could be read, so this says nothing about assists'
   : (evAst>0 && boxAst===0) ? 'MISMATCH the goal events name '+evAst+' assists and the finished box score holds 0'
   : (boxGoals===0) ? 'MISMATCH NOTHING MEASURED: the box score holds 0 goals too, so the rows were not read'
   : 'MATCH the finished box score holds '+boxAst+' assists against '+evAst+' named by the events';
 console.log(verdict);
 process.exit(verdict.indexOf('MISMATCH')===0?1:0);
})().catch(e=>{ console.log('MISMATCH threw: '+e.message.slice(0,120)); process.exit(1) });
